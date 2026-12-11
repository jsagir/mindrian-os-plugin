'use strict';
// Claim writer integrity: the three callers of writeClaimNode refuse a busy room.db typed.
//
// writeClaimNode throws WriteUnitBusyError when the write lock stays busy (quick 261202-ijz). A caller that lets
// the throw escape turns a held lock into an untyped failure. This test holds BEGIN IMMEDIATE from a second
// connection, caps the busy wait with setHookBusyCap(40), and asserts for each caller:
//   ok:false, reason 'room_db_busy', no user value in the refusal, node/edge/room_change_log counts unchanged.
// Callers: unknowns edge-writer (writeFinding, writeFindings), the router file-meeting branch, claim_write.
//
// Hermetic: HOME and MINDRIAN_ROOMS_HOME point at a scratch folder. No network. No em-dashes.
// SKIP 77 if node:sqlite is unavailable.

const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');

const HERMETIC = fs.mkdtempSync(path.join(os.tmpdir(), 'test-claim-caller-busy-'));
process.env.HOME = HERMETIC;
process.env.USERPROFILE = HERMETIC;
process.env.MINDRIAN_ROOMS_HOME = path.join(HERMETIC, 'rooms');
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

let DatabaseSync;
try {
  ({ DatabaseSync } = require('node:sqlite'));
} catch (_e) {
  process.stdout.write('SKIP test-claim-caller-busy.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const REPO = path.resolve(__dirname, '..');
const { openRoomDb, closeRoomDb } = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const { setHookBusyCap } = require(path.join(REPO, 'lib', 'core', 'hook-busy-cap.cjs'));
const edgeWriter = require(path.join(REPO, 'lib', 'core', 'unknowns', 'edge-writer.cjs'));
const { registerRouterTools } = require(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs'));
const { registerCoreTools } = require(path.join(REPO, 'lib', 'mcp', 'register-core-tools.cjs'));

let pass = 0;
let fail = 0;
function check(label, cond, detail) {
  if (cond) {
    pass += 1;
    console.log('  ok - ' + label);
  } else {
    fail += 1;
    console.log('  FAIL - ' + label + (detail ? '\n    ' + String(detail).slice(0, 400) : ''));
  }
}

// A value that must never appear in any refusal.
const SECRET = 'SECRETVALUE-claim-busy-7731';
const SESSION = 'test-session-claim-caller-busy';

function counts(db) {
  const one = (sql) => {
    try { return db.prepare(sql).get().n; } catch (_e) { return -1; }
  };
  return {
    nodes: one('SELECT COUNT(*) AS n FROM nodes'),
    edges: one('SELECT COUNT(*) AS n FROM edges'),
    log: one('SELECT COUNT(*) AS n FROM room_change_log'),
  };
}

function textOf(raw) {
  return (raw && raw.content && raw.content[0] && raw.content[0].text) || '';
}
function parse(text) {
  try { return JSON.parse(text); } catch (_e) { return null; }
}

function newRoom() {
  const dir = fs.mkdtempSync(path.join(HERMETIC, 'room-'));
  const db = openRoomDb(dir);
  closeRoomDb(db);
  return { dir: dir, dbPath: path.join(dir, '.mindrian', 'room.db') };
}

function registerAll(roomDir) {
  const captured = new Map();
  const stub = {
    tool: (name, description, schema, handler) => { captured.set(name, { handler }); },
    registerTool: (name, config, handler) => { captured.set(name, { handler }); },
  };
  registerRouterTools(stub, roomDir, REPO, { full: '' }, 'cli');
  registerCoreTools(stub, { fallbackRoomDir: roomDir, pluginRoot: REPO, surface: 'cli' });
  return captured;
}

async function main() {
  const room = newRoom();
  const tools = registerAll(room.dir);
  check('meeting and claim_write handlers registered', !!tools.get('meeting') && !!tools.get('claim_write'));

  // The holder: a second connection that owns the write lock for the whole run.
  const holder = new DatabaseSync(room.dbPath);
  holder.exec('BEGIN IMMEDIATE');
  setHookBusyCap(40);
  const before = counts(holder);

  // [1] edge-writer writeFinding / writeFindings (a caller handle from the room opener).
  {
    const db = openRoomDb(room.dir, { busyMs: 40 });
    let threw = null;
    let res = null;
    try {
      res = edgeWriter.writeFinding(db, { source: 'src-' + SECRET, target: 'tgt-' + SECRET, edge_type: 'ROOT_CAUSES', reason: SECRET });
    } catch (e) { threw = e; }
    check('[edge-writer] writeFinding does not throw on a busy room', threw === null, threw && threw.message);
    check('[edge-writer] writeFinding returns ok:false reason room_db_busy',
      !!res && res.ok === false && res.reason === 'room_db_busy', JSON.stringify(res));
    check('[edge-writer] writeFinding marks the refusal retryable', !!res && res.retryable === true, JSON.stringify(res));
    check('[edge-writer] writeFinding refusal holds no user value', JSON.stringify(res || {}).indexOf(SECRET) === -1);

    const cands = [1, 2, 3].map((i) => ({ source: 'a' + i + SECRET, target: 'b' + i + SECRET, edge_type: 'ENABLES', reason: SECRET }));
    let many = null;
    threw = null;
    try { many = edgeWriter.writeFindings(db, cands); } catch (e) { threw = e; }
    check('[edge-writer] writeFindings does not throw on a busy room', threw === null, threw && threw.message);
    check('[edge-writer] writeFindings carries refusal room_db_busy',
      !!many && !!many.refusal && many.refusal.ok === false && many.refusal.reason === 'room_db_busy', JSON.stringify(many));
    check('[edge-writer] writeFindings stops at the first refusal and counts all as rejected',
      !!many && many.written === 0 && many.rejected === 3 && many.nodes.length === 0 && many.edges.length === 0, JSON.stringify(many));
    check('[edge-writer] writeFindings refusal holds no user value', JSON.stringify(many && many.refusal || {}).indexOf(SECRET) === -1);
    closeRoomDb(db);
  }

  // [2] router file-meeting branch.
  // Quick 261211-m7q (D14): the meeting claim write now has the claim_write write-path gate. This leg relied on
  // the ungated write on an unknown host, so this one call declares the claude-code host in the request
  // envelope (isWritePathEnabled case 2); the claim_write leg below keeps its own harness unchanged.
  {
    let raw = null;
    let threw = null;
    try {
      raw = await tools.get('meeting').handler(
        { command: 'file-meeting', knowledge_type: 'fact', claim_text: 'claim ' + SECRET },
        { sessionId: SESSION, mcpReq: { envelope: { 'io.modelcontextprotocol/clientInfo': { name: 'claude-code', version: '2.1.0' } } } }
      );
    } catch (e) { threw = e; }
    check('[file-meeting] does not throw on a busy room', threw === null, threw && threw.message);
    const text = textOf(raw);
    const body = parse(text);
    check('[file-meeting] returns ok:false reason room_db_busy',
      !!body && body.ok === false && body.reason === 'room_db_busy', text);
    check('[file-meeting] marks the refusal retryable and is an error response', !!body && body.retryable === true && !!raw && raw.isError === true, text);
    check('[file-meeting] refusal holds no user value', text.indexOf(SECRET) === -1, text);
  }

  // [3] claim_write.
  {
    let raw = null;
    let threw = null;
    try {
      raw = await tools.get('claim_write').handler(
        { knowledge_type: 'fact', text: 'claim ' + SECRET },
        { sessionId: SESSION }
      );
    } catch (e) { threw = e; }
    check('[claim_write] does not throw on a busy room', threw === null, threw && threw.message);
    const text = textOf(raw);
    const body = parse(text);
    check('[claim_write] returns ok:false reason room_db_busy',
      !!body && body.ok === false && body.reason === 'room_db_busy', text);
    check('[claim_write] marks the refusal retryable and is an error response', !!body && body.retryable === true && !!raw && raw.isError === true, text);
    check('[claim_write] refusal holds no user value', text.indexOf(SECRET) === -1, text);
  }

  const after = counts(holder);
  check('node count unchanged', after.nodes === before.nodes, JSON.stringify({ before, after }));
  check('edge count unchanged', after.edges === before.edges, JSON.stringify({ before, after }));
  check('room_change_log count unchanged', after.log === before.log, JSON.stringify({ before, after }));

  try { holder.exec('ROLLBACK'); } catch (_e) { /* best effort */ }
  holder.close();
}

main().then(() => {
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail === 0 ? 0 : 1);
}).catch((e) => {
  console.log('  FAIL - harness error: ' + String((e && e.stack) || e).slice(0, 600));
  process.exit(1);
});
