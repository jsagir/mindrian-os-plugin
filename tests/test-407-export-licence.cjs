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
// Task 2: X10 to X14
// ================================================================================

const STUB_BIN = path.join(TMP, 'stub-bin');
const VERCEL_LOG = path.join(TMP, 'vercel-calls.log');
fs.mkdirSync(STUB_BIN, { recursive: true });
fs.writeFileSync(path.join(STUB_BIN, 'vercel'), [
  '#!/usr/bin/env bash',
  'printf "ARGS=%s\\n" "$*" >> "$VERCEL_LOG"',
  'printf "PWD=%s\\n" "$PWD" >> "$VERCEL_LOG"',
  'echo "Deployed https://stub-407-08.vercel.app"',
  '',
].join('\n'), { mode: 0o755 });

function runDeploy(script, args) {
  return spawnSync('bash', [script, 'deploy'].concat(args), {
    encoding: 'utf8', timeout: 120000, cwd: TMP,
    env: childEnv({ PATH: STUB_BIN + path.delimiter + process.env.PATH, VERCEL_LOG: VERCEL_LOG }),
  });
}

function vercelCalls() {
  return fs.existsSync(VERCEL_LOG) ? fs.readFileSync(VERCEL_LOG, 'utf8') : '';
}

function resetVercelLog() {
  try { fs.rmSync(VERCEL_LOG, { force: true }); } catch (_e) { /* ignore */ }
}

/**
 * The publish-ops of BASE_SHA, rebuilt in a temp plugin folder whose lib and git-ops point at
 * this checkout, so the BEFORE exit code is measured on the same fixture. Null when git or the
 * base commit is not available.
 */
function baseDeployScript() {
  const show = spawnSync('git', ['-C', REPO, 'show', BASE_SHA + ':scripts/publish-ops'], { encoding: 'utf8' });
  if (show.status !== 0 || !show.stdout) return null;
  const root = path.join(TMP, 'base-plugin');
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  const script = path.join(root, 'scripts', 'publish-ops');
  fs.writeFileSync(script, show.stdout, { mode: 0o755 });
  try {
    fs.symlinkSync(path.join(REPO, 'lib'), path.join(root, 'lib'), 'dir');
    fs.symlinkSync(path.join(REPO, 'scripts', 'git-ops'), path.join(root, 'scripts', 'git-ops'));
  } catch (_e) {
    return null;
  }
  return script;
}

leg('X10 publish-ops deploy --commitment A ships exports/commitment/A/presentation and prints its stamp first', () => {
  const gen = runNode(PRES, [R.roomDir, '--commitment', R.cmtA]);
  assert.equal(gen.status, 0, 'licensed presentation for A: ' + ownStderr(gen.stderr).slice(0, 200));
  resetVercelLog();
  const r = runDeploy(PUBLISH_OPS, [R.roomDir, '--commitment', R.cmtA]);
  assert.equal(r.status, 0, 'deploy exits 0: ' + ownStderr(r.stderr).slice(0, 300));
  assert.equal(firstLine(r.stdout), 'commitment-licence: ' + R.cmtA);
  const want = path.join(R.roomDir, 'exports', 'commitment', R.cmtA, 'presentation');
  assert.ok(vercelCalls().indexOf('--cwd ' + want) !== -1, 'the stub saw the commitment folder: ' + vercelCalls());
  assert.ok(/DEPLOY_COMPLETE/.test(r.stdout), 'deploy completed');
});

leg('X11 publish-ops deploy without a flag ships exports/presentation as exploration with the BEFORE exit code', () => {
  const base = baseDeployScript();
  let beforeStatus = 0;
  if (base) {
    resetVercelLog();
    const b = runDeploy(base, [R.roomDir]);
    beforeStatus = b.status;
    assert.equal(b.stdout.split('\n').some((l) => l.startsWith('commitment-licence:')), false, 'the BEFORE copy prints no stamp');
  } else {
    console.log('    note: base copy of publish-ops not available; BEFORE exit code taken as 0');
  }
  resetVercelLog();
  const r = runDeploy(PUBLISH_OPS, [R.roomDir]);
  assert.equal(r.status, beforeStatus, 'exit code equals BEFORE (' + beforeStatus + '): ' + ownStderr(r.stderr).slice(0, 300));
  assert.equal(firstLine(r.stdout), 'commitment-licence: exploration');
  const want = path.join(R.roomDir, 'exports', 'presentation');
  assert.ok(vercelCalls().indexOf('--cwd ' + want + '\n') !== -1, 'the stub saw exports/presentation: ' + vercelCalls());
  // --sections still works on the chosen folder.
  resetVercelLog();
  const s = runDeploy(PUBLISH_OPS, [R.roomDir, '--sections', 'problem-definition']);
  assert.equal(s.status, beforeStatus);
  assert.equal(firstLine(s.stdout), 'commitment-licence: exploration');
  assert.ok(/ARGS=--yes --cwd /.test(vercelCalls()), 'the stub was called with --sections');
});

leg('X12 publish-ops deploy refuses an unlicensed id (exit 3, no deploy) and a licensed id with no folder (exit 1)', () => {
  resetVercelLog();
  const r = runDeploy(PUBLISH_OPS, [R.roomDir, '--commitment', R.cmtC]);
  assert.equal(r.status, 3, 'exit 3: ' + r.stdout.slice(0, 200));
  assert.equal(r.stdout, '', 'nothing on stdout');
  assert.equal(ownStderr(r.stderr), refusal(R.cmtC));
  assert.equal(vercelCalls(), '', 'the stub was never called');
  const bare = runDeploy(PUBLISH_OPS, [R.roomDir, '--commitment']);
  assert.equal(bare.status, 3, 'a bare flag refuses');
  assert.equal(ownStderr(bare.stderr), refusal(''));
  assert.equal(vercelCalls(), '', 'the stub was never called');
  // B is licensed, but no presentation was generated for B alone.
  const m = runDeploy(PUBLISH_OPS, [R.roomDir, '--commitment', R.cmtB]);
  assert.equal(m.status, 1, 'exit 1 for a missing folder');
  assert.ok(ownStderr(m.stderr).indexOf('No exports/commitment/' + R.cmtB + '/presentation directory found') !== -1, ownStderr(m.stderr));
  assert.equal(vercelCalls(), '', 'the stub was never called');
});

const REGENERATORS = [
  'lib/core/intelligence-cascade.cjs',
  'lib/presentation/presentation-watcher.cjs',
  'scripts/serve-presentation',
  'scripts/serve-dashboard-live',
];
const Q7_VIEWS = ['scripts/generate-hub.cjs', 'scripts/generate-standalone'];

function unchangedSinceBase(files) {
  const d = spawnSync('git', ['-C', REPO, 'diff', '--quiet', BASE_SHA, '--'].concat(files), { encoding: 'utf8' });
  return d.status;
}

leg('X13 the regenerators never name the commitment path, and an unflagged regeneration leaves it byte-identical', () => {
  for (const rel of REGENERATORS) {
    const text = fs.readFileSync(path.join(REPO, rel), 'utf8');
    assert.equal(text.indexOf('exports/commitment'), -1, rel + ' names exports/commitment');
    assert.equal(text.indexOf('--commitment'), -1, rel + ' names --commitment');
  }
  const st = unchangedSinceBase(REGENERATORS);
  if (st !== 128) assert.equal(st, 0, 'the regenerators are unchanged since ' + BASE_SHA);
  const commitDir = path.join(R.roomDir, 'exports', 'commitment');
  const before = hashTree(commitDir);
  assert.ok(Object.keys(before).length >= 12, 'licensed exports exist before the regeneration');
  const r = runNode(PRES, [R.roomDir, '--output', path.join(R.roomDir, 'exports', 'presentation')]);
  assert.equal(r.status, 0);
  assert.equal(firstLine(r.stdout), 'commitment-licence: exploration');
  assert.deepEqual(hashTree(commitDir), before, 'every licensed export is byte-identical');
});

leg('X14 the hub and standalone views are unchanged since the base and hold no licence string (Q7)', () => {
  for (const rel of Q7_VIEWS) {
    const text = fs.readFileSync(path.join(REPO, rel), 'utf8');
    assert.equal(text.indexOf('commitment-licence'), -1, rel + ' holds commitment-licence');
  }
  const st = unchangedSinceBase(Q7_VIEWS);
  if (st === 128) {
    console.log('    note: base commit ' + BASE_SHA + ' not available; byte check skipped');
  } else {
    assert.equal(st, 0, 'the hub and standalone views are unchanged since ' + BASE_SHA);
  }
});

// ================================================================================

console.log('');
console.log(passed + ' passed, ' + failed + ' failed');
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* ignore */ }
process.exit(failed === 0 ? 0 : 1);
