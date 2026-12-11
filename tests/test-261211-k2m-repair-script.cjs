#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-k2m (handoff item 4, existing rooms): the claim provenance repair command.
 *
 *   node scripts/repair-claim-provenance.cjs <room-dir> [<room-dir> ...] [--apply] [--json]
 *
 * A dry run by default. --apply writes the listed links in one write unit per room. The report prints ids and
 * reasons only, never claim text (Canon Part 8).
 *
 * Legs:
 *   S1  dry run: "Dry run", a would-link line, the unresolved reason with its sentence, the final
 *       "Run again with --apply to write 1 link(s)."; no claim text; nodes and edges unchanged
 *   S2  --apply writes the link and rechecks to 0; a second --apply writes 0
 *   S3  --json parses; rooms[0].plan.linkable has length 1
 *   S4  a folder with no .mindrian/room.db: exit 1, room_db_missing, still no room.db
 *   S5  no room argument or an unknown flag: exit 2 with a usage line
 *   S6  two rooms, the first with no room.db: the second is still repaired; exit 1
 *   S7  the repair command that commands/file-meeting.md names exists
 *
 * Node built-ins only. No em or en dashes.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-k2m-repair-script.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');
const SCRIPT = path.join(ROOT, 'scripts', 'repair-claim-provenance.cjs');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + String(detail).slice(0, 800) : '')); }
}

const iso = H.mkIsolatedHome('k2mscript');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) SAVED[k] = process.env[k];
function restoreEnv() { for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; } }

function run(args) {
  const r = cp.spawnSync(process.execPath, [SCRIPT].concat(args), { env: iso.env, encoding: 'utf8', timeout: 60000 });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}

const TEXT_LINK = 'k2m s1 the pilots closed in March.';
const TEXT_DONE = 'k2m s1 the pilots were renewed.';
const TEXT_OPEN = 'k2m s1 a roundtable claim with no transcript.';

function main() {
  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  const { insertNode } = require(path.join(ROOT, 'lib', 'core', 'node-insert.cjs'));

  function seedRoom(slug) {
    const room = H.birthFixtureRoom({ iso, slug: slug, sessionId: 'k2m-birth' });
    const db = navigation.openRoomDbForCaller(room.roomDir);
    try {
      insertNode(db, 'meetings/mtg-s1/transcript', 'Artifact', JSON.stringify({ section: 'meetings', title: 'transcript' }), {
        source_path: 'meetings/mtg-s1/transcript.md', created_by: 'system', confidence: 1.0, review_status: 'proposed', epistemic_type: 'observation',
      });
      // One linkable claim: written before the link existed (no inferSource), properties name the meeting.
      const a = navigation.writeClaimNode(db, { knowledge_type: 'fact', text: TEXT_LINK, sessionId: 'sess-s1', sourceSegment: 'mtg-s1#ts01', extraProps: { meeting_id: 'mtg-s1' } });
      // One already linked at birth.
      const b = navigation.writeClaimNode(db, { knowledge_type: 'fact', text: TEXT_DONE, sessionId: 'sess-s1', sourceSegment: 'mtg-s1#ts02', meetingId: 'mtg-s1', inferSource: true, provenanceOrigin: 'file_meeting' });
      // One meeting claim whose meeting has no transcript node.
      const c = navigation.writeClaimNode(db, { knowledge_type: 'fact', text: TEXT_OPEN, sessionId: 'sess-s1', sourceSegment: '2026-12-09-s1-roundtable#t00:13:37' });
      return { roomDir: room.roomDir, ids: { link: a.node_id, done: b.node_id, open: c.node_id }, okSeed: a.ok && b.ok && c.ok && b.provenance.status === 'linked' };
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }
  function hashes(roomDir) {
    const db = navigation.openRoomDbReadOnlyForCaller(roomDir);
    try {
      const h = (rows) => crypto.createHash('sha256').update(JSON.stringify(rows)).digest('hex');
      return {
        nodes: h(db.prepare('SELECT * FROM nodes ORDER BY id').all()),
        edges: h(db.prepare('SELECT * FROM edges ORDER BY source, target, type').all()),
      };
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }
  function sourcedFrom(roomDir, id) {
    const db = navigation.openRoomDbReadOnlyForCaller(roomDir);
    try {
      return db.prepare("SELECT target, properties FROM edges WHERE source = ? AND type = 'SOURCED_FROM'").all(id);
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }

  const R = seedRoom('k2m-script-room');
  check('setup: three claims seeded, one linked at birth', R.okSeed === true, JSON.stringify(R.ids));

  // ---- S1 ----------------------------------------------------------------------------------------------------
  const before = hashes(R.roomDir);
  const s1 = run([R.roomDir]);
  const lines = s1.stdout.trim().split('\n');
  check('S1 dry run exits 0', s1.status === 0, s1.stdout + s1.stderr);
  check('S1 stdout holds "Dry run"', s1.stdout.indexOf('Dry run') !== -1, s1.stdout);
  check('S1 a would-link line names the claim id and the target id',
    lines.some((l) => l.indexOf(R.ids.link) !== -1 && l.indexOf('meetings/mtg-s1/transcript') !== -1) && /would link/i.test(s1.stdout), s1.stdout);
  const repair = require(path.join(ROOT, 'lib', 'core', 'claim-provenance-repair.cjs'));
  const sentence = repair.reasonText('meeting_artifact_not_found', { meeting_id: '2026-12-09-s1-roundtable' });
  check('S1 the unresolved reason meeting_artifact_not_found and its sentence are printed',
    s1.stdout.indexOf('meeting_artifact_not_found') !== -1 && s1.stdout.indexOf(sentence) !== -1 && s1.stdout.indexOf(R.ids.open) !== -1, s1.stdout);
  check('S1 the final line is "Run again with --apply to write 1 link(s)."', lines[lines.length - 1] === 'Run again with --apply to write 1 link(s).', lines[lines.length - 1]);
  check('S1 no claim text is printed', [TEXT_LINK, TEXT_DONE, TEXT_OPEN].every((t) => s1.stdout.indexOf(t) === -1 && s1.stderr.indexOf(t) === -1));
  const afterDry = hashes(R.roomDir);
  check('S1 the nodes and edges tables are unchanged', afterDry.nodes === before.nodes && afterDry.edges === before.edges);

  // ---- S3 ----------------------------------------------------------------------------------------------------
  const s3 = run([R.roomDir, '--json']);
  let j = null;
  try { j = JSON.parse(s3.stdout); } catch (_e) { j = null; }
  check('S3 --json parses and rooms[0].plan.linkable has length 1',
    s3.status === 0 && !!j && Array.isArray(j.rooms) && j.rooms[0].ok === true && j.rooms[0].plan && j.rooms[0].plan.linkable.length === 1,
    s3.stdout.slice(0, 600));

  // ---- S2 ----------------------------------------------------------------------------------------------------
  const s2 = run([R.roomDir, '--apply']);
  check('S2 --apply exits 0 and prints "Wrote 1 link(s)" and "Recheck: 0 left to link"',
    s2.status === 0 && s2.stdout.indexOf('Wrote 1 link(s)') !== -1 && s2.stdout.indexOf('Recheck: 0 left to link') !== -1, s2.stdout + s2.stderr);
  const rows = sourcedFrom(R.roomDir, R.ids.link);
  check('S2 room.db has the edge with the repair origin',
    rows.length === 1 && rows[0].target === 'meetings/mtg-s1/transcript' && JSON.parse(rows[0].properties).origin === 'claim_provenance_repair', JSON.stringify(rows));
  check('S2 no claim text is printed on apply', [TEXT_LINK, TEXT_DONE, TEXT_OPEN].every((t) => s2.stdout.indexOf(t) === -1));
  const s2b = run([R.roomDir, '--apply']);
  check('S2 a second --apply prints "Wrote 0 link(s)" and exits 0', s2b.status === 0 && s2b.stdout.indexOf('Wrote 0 link(s)') !== -1, s2b.stdout + s2b.stderr);

  // ---- S4 ----------------------------------------------------------------------------------------------------
  const bare = path.join(iso.home, 'bare-room');
  fs.mkdirSync(bare, { recursive: true });
  const s4 = run([bare, '--apply']);
  check('S4 a folder with no room.db: exit 1 and room_db_missing', s4.status === 1 && (s4.stdout + s4.stderr).indexOf('room_db_missing') !== -1, JSON.stringify(s4));
  check('S4 the folder still has no .mindrian/room.db', !fs.existsSync(path.join(bare, '.mindrian', 'room.db')));

  // ---- S5 ----------------------------------------------------------------------------------------------------
  const s5a = run([]);
  check('S5 no room argument: exit 2 with a usage line', s5a.status === 2 && /usage/i.test(s5a.stdout + s5a.stderr), JSON.stringify(s5a));
  const s5b = run([R.roomDir, '--force']);
  check('S5 an unknown flag: exit 2 with a usage line', s5b.status === 2 && /usage/i.test(s5b.stdout + s5b.stderr), JSON.stringify(s5b));

  // ---- S6 ----------------------------------------------------------------------------------------------------
  const R2 = seedRoom('k2m-script-room-2');
  const s6 = run([bare, R2.roomDir, '--apply']);
  const r2rows = sourcedFrom(R2.roomDir, R2.ids.link);
  check('S6 the second room is still repaired after the first fails', r2rows.length === 1 && r2rows[0].target === 'meetings/mtg-s1/transcript', JSON.stringify(r2rows));
  check('S6 the exit code is 1', s6.status === 1, JSON.stringify({ status: s6.status }));

  // ---- S7 ----------------------------------------------------------------------------------------------------
  const cmd = fs.readFileSync(path.join(ROOT, 'commands', 'file-meeting.md'), 'utf8');
  check('S7 commands/file-meeting.md names scripts/repair-claim-provenance.cjs and the script exists',
    cmd.indexOf('scripts/repair-claim-provenance.cjs') !== -1 && fs.existsSync(SCRIPT));

  const dashHits = H.dashGuard([__filename, SCRIPT]);
  check('dash guard: no em or en dash in this test or the script', dashHits.length === 0, dashHits.join(','));
}

try {
  main();
} catch (e) {
  failed += 1;
  console.log('FAIL: test crashed :: ' + String((e && e.stack) || e));
}
restoreEnv();
iso.cleanup();
console.log('');
console.log('PASS=' + passed + ' FAIL=' + failed);
process.exit(failed === 0 ? 0 : 1);
