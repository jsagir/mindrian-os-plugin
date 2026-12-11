#!/usr/bin/env node
'use strict';

/**
 * Phase 407 plan 09 (design task T10, PDF half) -- the commitment licence on scripts/render-pdf.
 * ==========================================================================
 * Owner ruling R-E: a render-pdf run without --commitment is never refused, keeps its exit code
 * and output path, prints `commitment-licence: exploration` first and carries the exploration
 * footer in the PDF. Only a run that names a commitment needs the licence (design 4.7): every
 * named id is a door commitment with commit_status committed and audit_record_id or override,
 * read through Python's sqlite3 in read-only mode. A refused flagged run exits 3 with one stderr
 * line and writes no PDF (design 4.7, 4.10).
 *
 * Legs P1 to P6 (task 1): stamp line, licence check, commitment output path, refusals.
 * Legs P7 and P8 (task 2): predicate parity with navigation.isLicensedCommitment, PDF footer text.
 *
 * Every leg runs on hermetic fixture rooms under a temp HOME (tests/helpers/fixture-room-369.cjs).
 * Fixture writes go through the door core and lib/core/node-insert.cjs only (Canon Part 9).
 * No network, no Brain (Canon Part 8). Every render-pdf run passes --no-open.
 *
 * ENV GAP: when a Python module of render-pdf is missing, the file prints one SKIPPED line that
 * names the module and exits 77 (the run-all convention).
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

const REPO = path.resolve(__dirname, '..');
const RENDER_PDF = path.join(REPO, 'scripts', 'render-pdf');
const PY_MODULES = ['weasyprint', 'markdown2', 'yaml', 'jinja2', 'fitz'];

// The Python modules can live in the user site (~/.local), which depends on HOME. The legs run
// under a temp HOME, so pin the real user base before HOME changes.
const userBase = spawnSync('python3', ['-c', 'import site; print(site.getuserbase())'], { encoding: 'utf8' });
if (!process.env.PYTHONUSERBASE && userBase.status === 0 && String(userBase.stdout).trim()) {
  process.env.PYTHONUSERBASE = String(userBase.stdout).trim();
}

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos407-09-'));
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

// -- ENV GAP probe (with the same environment as the legs) ----------------------------
for (const mod of PY_MODULES) {
  const probe = spawnSync('python3', ['-c', 'import ' + mod], { encoding: 'utf8', env: process.env, cwd: TMP });
  if (probe.error || probe.status !== 0) {
    console.log('SKIPPED: python3 module ' + mod + ' is not importable (ENV GAP); render-pdf cannot run here.');
    try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* tolerant */ }
    process.exit(77);
  }
}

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

function lines(text) {
  return String(text || '').split('\n').filter((l) => l.trim().length > 0);
}

function firstLine(text) {
  return String(text || '').split('\n')[0];
}

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function runPdf(args) {
  const env = Object.assign({}, process.env);
  delete env.NODE_OPTIONS;
  return spawnSync('python3', [RENDER_PDF].concat(args).concat(['--no-open']), {
    encoding: 'utf8', timeout: 180000, env: env, cwd: TMP,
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

/** One filled section so a summary PDF renders. */
function writeSection(roomDir) {
  const dir = path.join(roomDir, 'problem-definition');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'fixture-problem.md'), [
    '---',
    'title: Fixture problem statement',
    '---',
    '',
    '# Fixture problem statement',
    '',
    'Synthetic fixture text for the render-pdf licence test. No real content.',
    '',
    'The second paragraph gives the page some body so the footer has content above it.',
    '',
  ].join('\n'));
}

let roomSeq = 0;
/**
 * A temp room with one filled section, a door commitment A (audited), a door commitment B
 * (override), a proposed draft C, a draft D marked committed with no audit and no override,
 * and the routine decision node decision:gate:g1.
 */
function licenceRoom() {
  roomSeq += 1;
  const slug = 'pdf' + roomSeq;
  const seed = [];
  for (let i = 0; i < 4; i += 1) {
    seed.push({ kind: 'claim', text: 'Export licence 407-09 claim ' + roomSeq + '-' + i + ' stays in this room.', variant: roomSeq + '-' + i });
  }
  const built = buildRoom369({ tmpDir: path.join(TMP, 'rooms', slug), slug: slug, variant: 'wide', migrate: true, seed: seed });
  const roomDir = built.roomDir;
  writeSection(roomDir);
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
    const d = da.openCommitDraft(db, roomDir, { aboutNodeId: claims[3], commitVerb: 'pursue', statement: 'We pursue the fourth fixture opportunity.' });
    if (!d || d.ok !== true) throw new Error('openCommitDraft D failed: ' + JSON.stringify(d));
    da.updateDoorProps(db, d.draft_id, { commit_status: 'committed' });
    nodeInsert.insertNode(db, 'decision:gate:g1', 'decision', JSON.stringify({ text: 'A routine gate answer.' }), {
      epistemic_type: 'recommendation', review_status: 'confirmed',
    });
    return { roomDir: roomDir, cmtA: a.commit_id, cmtB: b.commit_id, cmtC: c.commit_id, cmtD: d.commit_id };
  });
}

function listPdfs(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.pdf')) out.push(p);
    }
  })(dir);
  return out.sort();
}

function removeExports(roomDir) {
  fs.rmSync(path.join(roomDir, 'exports'), { recursive: true, force: true });
}

/** Assert a refused flagged run: exit 3, empty stdout, the line once, other lines carry Warning. */
function assertRefused(r, id, roomDir, label) {
  assert.equal(r.status, 3, label + ': exit 3 (got ' + r.status + '); stderr: ' + String(r.stderr).slice(0, 400));
  assert.equal(String(r.stdout), '', label + ': nothing on stdout (got ' + JSON.stringify(String(r.stdout).slice(0, 200)) + ')');
  const errLines = lines(r.stderr);
  const want = refusal(id);
  assert.equal(errLines.filter((l) => l === want).length, 1, label + ': the stated line exactly once in ' + JSON.stringify(errLines));
  for (const l of errLines) {
    if (l === want) continue;
    assert.ok(l.includes('Warning'), label + ': an extra stderr line without Warning: ' + JSON.stringify(l));
  }
  assert.deepEqual(listPdfs(roomDir), [], label + ': no PDF written');
}

const R = licenceRoom();
const DATE = today();
const DEFAULT_PDF = path.join(R.roomDir, 'exports', 'summary-' + DATE + '.pdf');

// ================================================================================
// Task 1: P1 to P6
// ================================================================================

leg('P1 unflagged: exit 0, exploration stamp first, PDF at the default path', () => {
  removeExports(R.roomDir);
  const r = runPdf(['summary', '--room', R.roomDir]);
  assert.equal(r.status, 0, 'exit 0: ' + String(r.stderr).slice(0, 400));
  assert.equal(firstLine(r.stdout), 'commitment-licence: exploration');
  assert.ok(fs.existsSync(DEFAULT_PDF), 'PDF at ' + DEFAULT_PDF);
  assert.ok(String(r.stdout).includes('Generated: '), 'the old success line stays');
});

leg('P2 --commitment A: exit 0, stamp names A, PDF under exports/commitment/A/, none at the default path', () => {
  removeExports(R.roomDir);
  const r = runPdf(['summary', '--room', R.roomDir, '--commitment', R.cmtA]);
  assert.equal(r.status, 0, 'exit 0: ' + String(r.stderr).slice(0, 400));
  assert.equal(firstLine(r.stdout), 'commitment-licence: ' + R.cmtA);
  const want = path.join(R.roomDir, 'exports', 'commitment', R.cmtA, 'summary-' + DATE + '.pdf');
  assert.ok(fs.existsSync(want), 'PDF at ' + want);
  assert.ok(!fs.existsSync(DEFAULT_PDF), 'no PDF at the default path');
  assert.deepEqual(listPdfs(R.roomDir), [want], 'exactly one PDF written');
});

leg('P3 --commitment B --commitment A: the folder key is the sorted ids joined by +', () => {
  removeExports(R.roomDir);
  const r = runPdf(['summary', '--room', R.roomDir, '--commitment', R.cmtB, '--commitment', R.cmtA]);
  assert.equal(r.status, 0, 'exit 0: ' + String(r.stderr).slice(0, 400));
  assert.ok(firstLine(r.stdout).startsWith('commitment-licence: '), 'stamp first: ' + firstLine(r.stdout));
  const key = [R.cmtA, R.cmtB].sort().join('+');
  const want = path.join(R.roomDir, 'exports', 'commitment', key, 'summary-' + DATE + '.pdf');
  assert.ok(fs.existsSync(want), 'PDF at ' + want);
  assert.deepEqual(listPdfs(R.roomDir), [want], 'exactly one PDF written');
});

leg('P4 refusals: a proposed draft, an unknown id and a malformed id each exit 3 with the stated line', () => {
  const unknown = 'cmt_' + crypto.randomBytes(8).toString('hex');
  const cases = [
    ['proposed draft C', R.cmtC],
    ['unknown id', unknown],
    ['malformed id', 'not-a-commitment'],
    ['path-like id', '../../etc'],
  ];
  for (const [label, id] of cases) {
    removeExports(R.roomDir);
    const r = runPdf(['summary', '--room', R.roomDir, '--commitment', id]);
    assertRefused(r, id, R.roomDir, label);
  }
  removeExports(R.roomDir);
  const mixed = runPdf(['summary', '--room', R.roomDir, '--commitment', R.cmtA, '--commitment', R.cmtC]);
  assertRefused(mixed, R.cmtC, R.roomDir, 'licensed A with proposed C');
});

leg('P5 flagged run on a room with no .mindrian/room.db exits 3 with the stated line', () => {
  const bare = path.join(TMP, 'rooms', 'bare-room');
  fs.mkdirSync(bare, { recursive: true });
  writeSection(bare);
  assert.ok(!fs.existsSync(path.join(bare, '.mindrian', 'room.db')), 'fixture has no room.db');
  const r = runPdf(['summary', '--room', bare, '--commitment', R.cmtA]);
  assertRefused(r, R.cmtA, bare, 'no room.db');
  assert.ok(!fs.existsSync(path.join(bare, '.mindrian', 'room.db')), 'the read-only check created no room.db');
  const u = runPdf(['summary', '--room', bare]);
  assert.equal(u.status, 0, 'the unflagged run on the same room is not refused: ' + String(u.stderr).slice(0, 300));
  assert.equal(firstLine(u.stdout), 'commitment-licence: exploration');
});

leg('P6 flagged run with --output still writes into the commitment folder', () => {
  removeExports(R.roomDir);
  const other = path.join(TMP, 'elsewhere', 'given.pdf');
  const r = runPdf(['summary', '--room', R.roomDir, '--output', other, '--commitment', R.cmtB]);
  assert.equal(r.status, 0, 'exit 0: ' + String(r.stderr).slice(0, 400));
  assert.equal(firstLine(r.stdout), 'commitment-licence: ' + R.cmtB);
  const want = path.join(R.roomDir, 'exports', 'commitment', R.cmtB, 'summary-' + DATE + '.pdf');
  assert.ok(fs.existsSync(want), 'PDF at ' + want);
  assert.ok(!fs.existsSync(other), '--output is ignored for a flagged run');
});

// ================================================================================
// Task 2: P7 and P8
// ================================================================================

/** The node core's licence answer for one id, through the read-only navigation door. */
function nodeLicensed(roomDir, id) {
  const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
  const handle = navigation.openRoomDbReadOnlyForCaller(roomDir);
  if (!handle) throw new Error('openRoomDbReadOnlyForCaller returned no handle');
  try {
    return navigation.isLicensedCommitment(navigation.readCommitment(handle, id)) === true;
  } finally {
    navigation.closeRoomDbForCaller(handle);
  }
}

/** The text of the last page of a PDF (PyMuPDF). */
function lastPageText(pdfPath) {
  const code = 'import fitz,sys\nd=fitz.open(sys.argv[1])\nsys.stdout.write(d[d.page_count-1].get_text())\n';
  const r = spawnSync('python3', ['-c', code, pdfPath], { encoding: 'utf8', env: process.env, cwd: TMP });
  if (r.status !== 0) throw new Error('fitz text extraction failed: ' + String(r.stderr).slice(0, 300));
  return String(r.stdout).replace(/\s+/g, ' ');
}

leg('P7 parity: the render-pdf licence result equals navigation.isLicensedCommitment on every fixture case', () => {
  const unknown = 'cmt_' + crypto.randomBytes(8).toString('hex');
  const cases = [
    ['A audited', R.cmtA, true],
    ['B override', R.cmtB, true],
    ['C proposed draft', R.cmtC, false],
    ['unknown id', unknown, false],
    ['D committed with no audit and no override', R.cmtD, false],
  ];
  for (const [label, id, expected] of cases) {
    const nodeSays = nodeLicensed(R.roomDir, id);
    assert.equal(nodeSays, expected, label + ': the fixture gives the node core the expected answer');
    removeExports(R.roomDir);
    const r = runPdf(['summary', '--room', R.roomDir, '--commitment', id]);
    const pySays = r.status === 0;
    assert.ok(r.status === 0 || r.status === 3, label + ': exit 0 or 3 (got ' + r.status + '): ' + String(r.stderr).slice(0, 300));
    assert.equal(pySays, nodeSays, label + ': render-pdf (exit ' + r.status + ') agrees with the node core (' + nodeSays + ')');
  }
});

leg('P8 the PDF footer: exploration text on the unflagged PDF, the commitment id on the licensed PDF', () => {
  removeExports(R.roomDir);
  const u = runPdf(['summary', '--room', R.roomDir]);
  assert.equal(u.status, 0, 'unflagged exit 0: ' + String(u.stderr).slice(0, 300));
  const uText = lastPageText(DEFAULT_PDF);
  assert.ok(uText.includes(EXPLORATION_TEXT), 'exploration footer text in the last page: ' + uText.slice(-300));
  assert.ok(!uText.includes('commitment: cmt_'), 'no commitment text in the exploration PDF');
  removeExports(R.roomDir);
  const c = runPdf(['summary', '--room', R.roomDir, '--commitment', R.cmtA]);
  assert.equal(c.status, 0, 'flagged exit 0: ' + String(c.stderr).slice(0, 300));
  const cPdf = path.join(R.roomDir, 'exports', 'commitment', R.cmtA, 'summary-' + DATE + '.pdf');
  const cText = lastPageText(cPdf);
  assert.ok(cText.includes('commitment: ' + R.cmtA), 'commitment footer text in the last page: ' + cText.slice(-300));
  assert.ok(!cText.includes(EXPLORATION_TEXT), 'no exploration text in the licensed PDF');
});

// ================================================================================

console.log('\n' + passed + ' passed, ' + failed + ' failed');
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* tolerant */ }
process.exit(failed === 0 ? 0 : 1);
