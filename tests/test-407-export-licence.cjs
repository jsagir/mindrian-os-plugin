#!/usr/bin/env node
'use strict';

/**
 * Phase 407 plan 08 (design task T10, node and bash half) -- the commitment licence on exports.
 * ==========================================================================
 * Owner ruling R-E: an export without --commitment is never refused, keeps its exit code and
 * is stamped exploration. Only a run that names a commitment needs the licence (design 4.7):
 * every named id is a door commitment with commit_status committed and audit_record_id or
 * override, as written at its transition. A refused flagged run exits 3 with one stderr line.
 *
 * Legs X1 to X9 (task 1): scripts/generate-deck.cjs and scripts/generate-presentation.cjs.
 * Legs X10 to X14 (task 2): scripts/publish-ops deploy, the regenerator guard, the Q7 exemption.
 *
 * Every leg runs on hermetic fixture rooms under a temp HOME (tests/helpers/fixture-room-369.cjs).
 * Fixture writes go through the door core and lib/core/node-insert.cjs only (Canon Part 9).
 * No network, no Brain (Canon Part 8).
 *
 * Output: one "ok <leg>" line per passing leg, one "FAIL <leg>" line per failing leg.
 * Exit 0 when every leg passes, 1 otherwise. Hyphens only, no em or en dash. CJS.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos407-08-'));
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
process.env.MINDRIAN_BRAIN_TIMEOUT_MS = '500';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_TEST_MODE;
delete process.env.NODE_OPTIONS;
process.chdir(TMP);

const REPO = path.resolve(__dirname, '..');
const DECK = path.join(REPO, 'scripts', 'generate-deck.cjs');
const PRES = path.join(REPO, 'scripts', 'generate-presentation.cjs');
const LICENCE_CLI = path.join(REPO, 'scripts', 'commitment-licence.cjs');
const PUBLISH_OPS = path.join(REPO, 'scripts', 'publish-ops');
const BASE_SHA = 'fc2192ec1';
const VIEWS = ['index.html', 'wiki.html', 'deck.html', 'insights.html', 'diagrams.html', 'graph.html'];
const EXPLORATION_TEXT = 'exploration: no commitment behind this';

const roomDbMod = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const nodeInsert = require(path.join(REPO, 'lib', 'core', 'node-insert.cjs'));
const da = require(path.join(REPO, 'lib', 'core', 'navigation', 'decision-audit.cjs'));
const { buildRoom369 } = require(path.join(__dirname, 'helpers', 'fixture-room-369.cjs'));

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('ok ' + name);
  } catch (err) {
    failed += 1;
    const msg = err && err.message ? err.message : String(err);
    console.log('FAIL ' + name);
    console.log('    ' + msg.split('\n').slice(0, 8).join('\n    '));
  }
}

// -- helpers ---------------------------------------------------------------------

function refusal(id) {
  return 'Commitment ' + id + ' is not a recorded door commitment. Record it with the commit step, or export without --commitment as exploration.';
}

/** Drop the Node runtime warning lines; the "one stderr line" rule is about the script's own output. */
function ownStderr(text) {
  return String(text || '').split('\n')
    .filter((l) => !l.startsWith('(node:') && !l.startsWith('(Use `node --trace-warnings'))
    .filter((l) => l.trim().length > 0)
    .join('\n');
}

function firstLine(text) {
  return String(text || '').split('\n')[0];
}

function childEnv(extra) {
  const env = Object.assign({}, process.env, extra || {});
  delete env.NODE_OPTIONS;
  return env;
}

function runNode(script, args, extraEnv) {
  return spawnSync(process.execPath, [script].concat(args), {
    encoding: 'utf8', timeout: 120000, env: childEnv(extraEnv), cwd: TMP,
  });
}

function withDb(roomDir, fn) {
  const db = roomDbMod.openRoomDb(roomDir);
  try { return fn(db); } finally { roomDbMod.closeRoomDb(db); }
}

function validRecord(runId, hash) {
  return {
    run_id: runId,
    packet_hash: hash,
    fresh_context_claimed: true,
    constraints: { items: [{ text: 'Budget is fixed', source_node_id: 'claim:x', gap: null }] },
    headline: { low: 1, base: 2, high: '3 units' },
    alternative: { text: 'Do nothing', tested_on: 'the same budget' },
    failure: { driver: 'adoption rate', threshold: 'below 10 percent' },
    consistency: { holds: true, fix: null },
    gates: [
      { metric: 'pilot users', threshold: 20, when: 'week 4', action: 'stop' },
      { metric: 'cost per unit', threshold: 'under 5', when: 'month 2', action: 'rescope' },
    ],
    findings: [],
  };
}

let roomSeq = 0;
/**
 * A temp room with a door commitment A (audited), a door commitment B (override), a proposed
 * draft C, and the routine decision node decision:gate:g1.
 */
function licenceRoom() {
  roomSeq += 1;
  const slug = 'lic' + roomSeq;
  const seed = [];
  for (let i = 0; i < 3; i += 1) {
    seed.push({ kind: 'claim', text: 'Export licence 407-08 claim ' + roomSeq + '-' + i + ' stays in this room.', variant: roomSeq + '-' + i });
  }
  const built = buildRoom369({ tmpDir: path.join(TMP, 'rooms', slug), slug: slug, variant: 'wide', migrate: true, seed: seed });
  const roomDir = built.roomDir;
  return withDb(roomDir, (db) => {
    const claims = db.prepare("SELECT id FROM nodes WHERE id LIKE 'claim:%' ORDER BY rowid").all().map((r) => r.id);
    const a = da.openCommitDraft(db, roomDir, { aboutNodeId: claims[0], commitVerb: 'pursue', statement: 'We pursue the first fixture opportunity.' });
    if (!a || a.ok !== true) throw new Error('openCommitDraft A failed: ' + JSON.stringify(a));
    const ar = a.audit_request;
    const filed = da.fileAuditRecord(db, { runId: ar.run_id, record: validRecord(ar.run_id, ar.packet_hash) });
    if (!filed || filed.ok !== true) throw new Error('fileAuditRecord A failed: ' + JSON.stringify(filed));
    da.updateDoorProps(db, a.draft_id, { commit_status: 'committed', audit_record_id: 'audit:decision:' + ar.run_id });
    const b = da.openCommitDraft(db, roomDir, { aboutNodeId: claims[1], commitVerb: 'adopt', statement: 'We adopt the second fixture opportunity.' });
    if (!b || b.ok !== true) throw new Error('openCommitDraft B failed: ' + JSON.stringify(b));
    da.updateDoorProps(db, b.draft_id, { commit_status: 'committed', override: 'no_audit' });
    const c = da.openCommitDraft(db, roomDir, { aboutNodeId: claims[2], commitVerb: 'recommend', statement: 'We recommend the third fixture opportunity.' });
    if (!c || c.ok !== true) throw new Error('openCommitDraft C failed: ' + JSON.stringify(c));
    nodeInsert.insertNode(db, 'decision:gate:g1', 'decision', JSON.stringify({ text: 'A routine gate answer.' }), {
      epistemic_type: 'recommendation', review_status: 'confirmed',
    });
    return { roomDir: roomDir, claims: claims, cmtA: a.commit_id, cmtB: b.commit_id, cmtC: c.commit_id };
  });
}

function countOf(text, needle) {
  let n = 0;
  let i = text.indexOf(needle);
  while (i !== -1) { n += 1; i = text.indexOf(needle, i + needle.length); }
  return n;
}

function listFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.push(p);
    }
  })(dir);
  return out.sort();
}

function hashTree(dir) {
  const map = {};
  for (const f of listFiles(dir)) {
    map[path.relative(dir, f)] = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  }
  return map;
}

// ================================================================================
// Task 1: X1 to X9
// ================================================================================

const R = licenceRoom();

leg('X1 generate-deck unflagged: exit 0, exploration stamp first, deck.html as before with the exploration footer', () => {
  const r = runNode(DECK, [R.roomDir]);
  assert.equal(r.status, 0, 'exit 0: ' + ownStderr(r.stderr).slice(0, 300));
  assert.equal(firstLine(r.stdout), 'commitment-licence: exploration');
  const out = path.join(R.roomDir, 'exports', 'deck.html');
  assert.ok(fs.existsSync(out), 'exports/deck.html written');
  const html = fs.readFileSync(out, 'utf8');
  assert.equal(countOf(html, 'data-mos-licence="exploration"'), 1, 'one exploration footer element');
  assert.equal(countOf(html, 'data-mos-licence='), 1, 'no other licence element');
  assert.ok(html.indexOf(EXPLORATION_TEXT) !== -1, 'exploration text present');
  assert.ok(/Deck generated: /.test(r.stdout), 'the old summary line is kept');
});

leg('X2 generate-presentation unflagged: exit 0, exploration stamp first, 6 views each with one footer', () => {
  const r = runNode(PRES, [R.roomDir]);
  assert.equal(r.status, 0, 'exit 0: ' + ownStderr(r.stderr).slice(0, 300));
  assert.equal(firstLine(r.stdout), 'commitment-licence: exploration');
  const dir = path.join(R.roomDir, 'exports', 'presentation');
  for (const v of VIEWS) {
    const p = path.join(dir, v);
    assert.ok(fs.existsSync(p), v + ' written');
    const html = fs.readFileSync(p, 'utf8');
    assert.equal(countOf(html, 'data-mos-licence="exploration"'), 1, v + ' holds one exploration footer');
    assert.equal(countOf(html, 'data-mos-licence='), 1, v + ' holds no other licence element');
    assert.ok(html.indexOf(EXPLORATION_TEXT) !== -1, v + ' holds the exploration text');
  }
});

leg('X3 generate-deck --commitment A: licensed, stamp names A, writes exports/commitment/A/deck.html only', () => {
  const room = licenceRoom();
  const r = runNode(DECK, [room.roomDir, '--commitment', room.cmtA]);
  assert.equal(r.status, 0, 'exit 0: ' + ownStderr(r.stderr).slice(0, 300));
  assert.equal(firstLine(r.stdout), 'commitment-licence: ' + room.cmtA);
  const out = path.join(room.roomDir, 'exports', 'commitment', room.cmtA, 'deck.html');
  assert.ok(fs.existsSync(out), 'commitment deck written');
  const html = fs.readFileSync(out, 'utf8');
  assert.equal(countOf(html, 'data-mos-licence="commitment"'), 1, 'one commitment footer');
  assert.equal(countOf(html, 'data-mos-licence='), 1);
  assert.ok(html.indexOf(room.cmtA) !== -1, 'footer names the commitment');
  assert.equal(html.indexOf(EXPLORATION_TEXT), -1, 'no exploration label on a licensed export');
  assert.equal(fs.existsSync(path.join(room.roomDir, 'exports', 'deck.html')), false, 'exports/deck.html not written');
  // --output is ignored by a flagged run.
  const elsewhere = path.join(TMP, 'x3-elsewhere.html');
  const r2 = runNode(DECK, [room.roomDir, '--commitment', room.cmtA, '--output', elsewhere]);
  assert.equal(r2.status, 0);
  assert.equal(fs.existsSync(elsewhere), false, '--output ignored when flagged');
});

leg('X4 generate-presentation with two commitments: sorted key folder, stamp lists both ids', () => {
  const r = runNode(PRES, [R.roomDir, '--commitment', R.cmtB, '--commitment', R.cmtA]);
  assert.equal(r.status, 0, 'exit 0: ' + ownStderr(r.stderr).slice(0, 300));
  const line = firstLine(r.stdout);
  assert.ok(line.startsWith('commitment-licence: '), 'stamp first: ' + line);
  assert.ok(line.indexOf(R.cmtA) !== -1 && line.indexOf(R.cmtB) !== -1, 'stamp lists both ids: ' + line);
  const key = [R.cmtA, R.cmtB].sort().join('+');
  const dir = path.join(R.roomDir, 'exports', 'commitment', key, 'presentation');
  for (const v of VIEWS) {
    const p = path.join(dir, v);
    assert.ok(fs.existsSync(p), v + ' written under ' + key);
    const html = fs.readFileSync(p, 'utf8');
    assert.equal(countOf(html, 'data-mos-licence="commitment"'), 1, v + ' holds one commitment footer');
    assert.equal(countOf(html, 'data-mos-licence='), 1);
  }
});

leg('X5 a flagged run with a proposed, routine, unknown or malformed id exits 3 with the one line and writes nothing', () => {
  const room = licenceRoom();
  const exportsDir = path.join(room.roomDir, 'exports');
  const cases = [room.cmtC, 'decision:gate:g1', 'cmt_0123456789abcdef', 'cmt_NOTHEX', ''];
  for (const script of [DECK, PRES]) {
    for (const id of cases) {
      const r = runNode(script, [room.roomDir, '--commitment', id]);
      const tag = path.basename(script) + ' id=' + JSON.stringify(id);
      assert.equal(r.status, 3, tag + ' exits 3; stdout=' + r.stdout.slice(0, 200));
      assert.equal(r.stdout, '', tag + ' prints nothing on stdout');
      assert.equal(ownStderr(r.stderr), refusal(id), tag + ' stderr is the one line');
    }
    // A flag with no value at the end of argv refuses as the empty id.
    const bare = runNode(script, [room.roomDir, '--commitment']);
    assert.equal(bare.status, 3, path.basename(script) + ' bare flag exits 3');
    assert.equal(ownStderr(bare.stderr), refusal(''));
    // A licensed id beside a refused one still refuses, on the refused id.
    const mixed = runNode(script, [room.roomDir, '--commitment', room.cmtA, '--commitment', room.cmtC]);
    assert.equal(mixed.status, 3);
    assert.equal(ownStderr(mixed.stderr), refusal(room.cmtC));
  }
  assert.equal(fs.existsSync(exportsDir), false, 'nothing written under exports/');
  assert.equal(fs.existsSync(path.join(room.roomDir, '.tmp-pres-graphexport.js')), false, 'no temp script left');
});

leg('X6 a flagged run on a room whose room.db is missing or unreadable exits 3 with the line', () => {
  const missing = path.join(TMP, 'rooms', 'x6-missing');
  fs.mkdirSync(missing, { recursive: true });
  fs.writeFileSync(path.join(missing, 'STATE.md'), '---\nroom_name: x6\n---\n# x6\n');
  const broken = path.join(TMP, 'rooms', 'x6-broken');
  fs.mkdirSync(path.join(broken, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(broken, '.mindrian', 'room.db'), 'this is not a sqlite database, it is plain text\n'.repeat(200));
  const id = 'cmt_00000000000000aa';
  for (const roomDir of [missing, broken]) {
    for (const script of [DECK, PRES]) {
      const r = runNode(script, [roomDir, '--commitment', id]);
      const tag = path.basename(script) + ' ' + path.basename(roomDir);
      assert.equal(r.status, 3, tag + ' exits 3: ' + ownStderr(r.stderr).slice(0, 200));
      assert.equal(r.stdout, '', tag + ' prints nothing on stdout');
      assert.equal(ownStderr(r.stderr), refusal(id), tag);
    }
    assert.equal(fs.existsSync(path.join(roomDir, 'exports')), false, 'nothing written');
    // The unflagged run on the same room is unchanged: exit 0, exploration.
    const u = runNode(DECK, [roomDir]);
    assert.equal(u.status, 0, 'unflagged run is never refused');
    assert.equal(firstLine(u.stdout), 'commitment-licence: exploration');
  }
});

leg('X7 a licence survives a later rewrite of the about node (licence by transition)', () => {
  const room = licenceRoom();
  withDb(room.roomDir, (db) => {
    const about = room.claims[0];
    const row = db.prepare('SELECT type, properties FROM nodes WHERE id = ?').get(about);
    const p = JSON.parse(row.properties);
    p.text = 'Rewritten after the commitment (X7).';
    nodeInsert.insertNode(db, about, row.type, JSON.stringify(p), { epistemic_type: p.epistemic_type });
    const after = JSON.parse(db.prepare('SELECT properties FROM nodes WHERE id = ?').get(about).properties);
    assert.equal(after.text, 'Rewritten after the commitment (X7).', 'the about node was rewritten');
  });
  const r = runNode(DECK, [room.roomDir, '--commitment', room.cmtA]);
  assert.equal(r.status, 0, 'still licensed: ' + ownStderr(r.stderr).slice(0, 300));
  assert.equal(firstLine(r.stdout), 'commitment-licence: ' + room.cmtA);
});

leg('X8 an unflagged run never loads node:sqlite (no SQLite ExperimentalWarning on stderr)', () => {
  for (const script of [DECK, PRES]) {
    const r = runNode(script, [R.roomDir, '--output', path.join(TMP, 'x8-' + path.basename(script, '.cjs') + (script === DECK ? '.html' : ''))]);
    assert.equal(r.status, 0, path.basename(script) + ' exit 0');
    assert.equal(/ExperimentalWarning: SQLite/.test(String(r.stderr)), false, path.basename(script) + ' loaded node:sqlite: ' + String(r.stderr).slice(0, 200));
  }
});

leg('X9 generate-presentation --help prints usage and no stamp line', () => {
  const r = runNode(PRES, ['--help']);
  assert.equal(r.status, 0);
  assert.ok(firstLine(r.stdout).startsWith('Usage: '), 'usage first');
  assert.equal(r.stdout.split('\n').some((l) => l.startsWith('commitment-licence:')), false, 'no stamp line');
});

leg('X9b the CLI key subcommand sorts and joins the ids', () => {
  const r = runNode(LICENCE_CLI, ['key', '--commitment', 'cmt_bbbbbbbbbbbbbbbb', '--commitment', 'cmt_aaaaaaaaaaaaaaaa']);
  assert.equal(r.status, 0);
  assert.equal(r.stdout.trim(), 'cmt_aaaaaaaaaaaaaaaa+cmt_bbbbbbbbbbbbbbbb');
});

// ================================================================================

console.log('');
console.log(passed + ' passed, ' + failed + ' failed');
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* ignore */ }
process.exit(failed === 0 ? 0 : 1);
