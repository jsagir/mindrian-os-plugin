#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 * Quick 261206-1jc D1: recall ignores the house preamble.
 *
 * Room notes often start with house boilerplate lines ("Status: proposed.
 * Read with ... OBSERVED = ...; GUESS = ...", "Labels. ..."). Recall paired
 * notes on those words, not on their content. One shared helper in
 * perspectives/shared.cjs strips the leading preamble lines and one frozen set
 * stops the house label words, so every perspective gets the fix.
 *
 *   H1  heading kept, preamble and blank lines after it removed
 *   H2  no heading: preamble lines removed, body returned
 *   H3  case-insensitive, both Labels. and Labels: forms
 *   H4  stops at the first content line (a late Status: line stays)
 *   H5  no false match (Status report, Labelsmith)
 *   H6  preamble only gives "" (or the heading alone)
 *   H7  keepFirstLine keeps line 1 (the engine title line); non-string gives ""
 *   H8  HOUSE_STOPWORDS frozen, exactly the 11 words, tokenize skips them, STOPWORDS unchanged
 *   H9  textOfProps, titleOfProps and isPreambleOnly
 *   H10 fixture room, eureka recall: preamble-only claims kept by id, never paired on boilerplate
 *   H11 fixture room, rs recall: the lag pick never prefers a preamble-only claim
 *
 * Isolation: HOME, USERPROFILE and MINDRIAN_ROOMS_HOME point at temp dirs and
 * the session env is cleared BEFORE any repo module loads. Zero network. Exit
 * 77 when node:sqlite is missing. Hyphens only.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-261206-home-'));
process.env.HOME = TMP_HOME;
process.env.USERPROFILE = TMP_HOME;
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-261206-roomshome-'));
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_MCP_FIRST;

try { require('node:sqlite'); } catch (_e) {
  process.stdout.write('ENV GAP: node:sqlite unavailable (node ' + process.version + '); need node >= 22\n');
  process.exit(77);
}

const REPO_ROOT = path.resolve(__dirname, '..');
const hygiene = require(path.join(REPO_ROOT, 'tests/helpers/hygiene-355.cjs'));
hygiene.scrubVendorKey && hygiene.scrubVendorKey();
delete process.env.ANTHROPIC_API_KEY;
const net = hygiene.installNetGuard ? hygiene.installNetGuard() : { attempts: function () { return 0; }, restore: function () {} };
const C = hygiene.makeChecker('test-261206-recall-house-preamble');

const PERSP = path.join(REPO_ROOT, 'lib/core/research-planner/perspectives');
const shared = require(path.join(PERSP, 'shared.cjs'));
const eurekaRecall = require(path.join(PERSP, 'eureka-recall.cjs'));
const rs = require(path.join(PERSP, 'rs-recall.cjs'));
const fixture = require(path.join(REPO_ROOT, 'tests/helpers/fixture-366.cjs'));
const roomDb = require(path.join(REPO_ROOT, 'lib/core/room-db.cjs'));
const { insertNode } = require(path.join(REPO_ROOT, 'lib/core/node-insert.cjs'));

const TAG = '20261206T000000Z';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-261206-'));
const ALS_PREAMBLE = 'Status: proposed. Read with analogy-asknature-probe-onset-estimation. OBSERVED = excerpt the researcher read; GUESS = the researcher\'s inference. Nothing is an opportunity; the bank is unchanged.';
const PREAMBLE_RE = /^\s*(status:|labels[.:])/i;
const HOUSE_WORDS = ['observed', 'claimed', 'guess', 'guessed', 'proposed', 'status', 'labels', 'researcher', 'excerpt', 'confirmed', 'placeholder'];

function leg(name, fn) {
  return Promise.resolve().then(fn).then(function (ok) {
    C.check(name, ok === true, ok === true ? '' : String(ok));
  }, function (e) {
    C.check(name, false, 'threw: ' + String(e && e.stack ? e.stack : e).slice(0, 500));
  });
}
function strip(t, o) {
  if (typeof shared.stripHousePreamble !== 'function') throw new Error('shared.stripHousePreamble is missing');
  return shared.stripHousePreamble(t, o);
}
function eq(got, want, label) { return got === want ? true : (label + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); }
function addNodes(roomDir, rows) {
  const db = roomDb.openRoomDb(roomDir);
  try {
    rows.forEach(function (r) { insertNode(db, r[0], r[1], JSON.stringify(r[2]), { source_path: 'test:261206', epistemic_type: 'observation' }); });
  } finally {
    roomDb.closeRoomDb(db);
  }
}

(async function main() {
  await leg('H1 heading kept, preamble and blank lines removed', function () {
    return eq(strip('# T\n\nStatus: proposed. Read with x.\nLabels. OBSERVED: y.\n\nReal body'), '# T\n\nReal body', 'H1');
  });

  await leg('H2 no heading: body returned', function () {
    return eq(strip('Status: a\nLabels: b\nBody line\nmore'), 'Body line\nmore', 'H2');
  });

  await leg('H3 case-insensitive, both Labels forms', function () {
    return eq(strip('STATUS: a\nlabels. b\nZ'), 'Z', 'H3');
  });

  await leg('H4 stops at the first content line', function () {
    const s = 'Body\nStatus: late';
    return strip(s) === s ? true : 'H4 changed: ' + JSON.stringify(strip(s));
  });

  await leg('H5 no false match', function () {
    const a = 'Status report for Q3\nx'; const b = 'Labelsmith notes';
    if (strip(a) !== a) return 'H5a changed: ' + JSON.stringify(strip(a));
    if (strip(b) !== b) return 'H5b changed: ' + JSON.stringify(strip(b));
    return true;
  });

  await leg('H6 preamble only', function () {
    const r1 = eq(strip('Status: proposed. Read with a. OBSERVED = b; GUESS = c.'), '', 'H6a');
    if (r1 !== true) return r1;
    return eq(strip('# H\nStatus: x'), '# H', 'H6b');
  });

  await leg('H7 keepFirstLine keeps the title line; non-string gives ""', function () {
    const r1 = eq(strip('Title line\nStatus: proposed.\nLabels. x\nBody', { keepFirstLine: true }), 'Title line\n\nBody', 'H7a');
    if (r1 !== true) return r1;
    if (strip(null) !== '' || strip(42) !== '' || strip(undefined) !== '') return 'H7b non-string did not give ""';
    return true;
  });

  await leg('H8 HOUSE_STOPWORDS frozen and exact; tokenize skips them; STOPWORDS unchanged', function () {
    const H = shared.HOUSE_STOPWORDS;
    if (!(H instanceof Set)) return 'HOUSE_STOPWORDS is not a Set';
    if (!Object.isFrozen(H)) return 'HOUSE_STOPWORDS not frozen';
    if (H.size !== 11) return 'size ' + H.size;
    for (const w of HOUSE_WORDS) if (!H.has(w)) return 'missing ' + w;
    const toks = Array.from(shared.tokenize(HOUSE_WORDS.join(' ') + ' mechanism'));
    if (JSON.stringify(toks) !== '["mechanism"]') return 'tokens ' + JSON.stringify(toks);
    if (shared.STOPWORDS.size !== 124) return 'STOPWORDS size ' + shared.STOPWORDS.size;
    for (const w of HOUSE_WORDS) if (shared.STOPWORDS.has(w)) return 'STOPWORDS gained ' + w;
    return true;
  });

  await leg('H9 textOfProps, titleOfProps, isPreambleOnly', function () {
    let r;
    r = eq(shared.textOfProps({ text: 'Status: proposed.\nmotor neuron decline' }, 2000), 'motor neuron decline', 'text strip'); if (r !== true) return r;
    r = eq(shared.textOfProps({ title: 'T', text: 'plain body' }, 2000), 'T\nplain body', 'text plain'); if (r !== true) return r;
    r = eq(shared.titleOfProps({ text: 'Status: x\nFirst content line' }, 'id/1'), 'First content line', 'title strip'); if (r !== true) return r;
    r = eq(shared.titleOfProps({ text: 'Status: only' }, 'id/2'), 'id/2', 'title id'); if (r !== true) return r;
    r = eq(shared.titleOfProps({ title: 'Field', text: 'Status: x' }, 'id/3'), 'Field', 'title field'); if (r !== true) return r;
    if (typeof shared.isPreambleOnly !== 'function') return 'isPreambleOnly missing';
    if (shared.isPreambleOnly({ text: 'Status: only' }) !== true) return 'isPreambleOnly(only) not true';
    if (shared.isPreambleOnly({ title: 'T', text: 'Status: only' }) !== false) return 'isPreambleOnly(titled) not false';
    if (shared.isPreambleOnly({ text: 'body' }) !== false) return 'isPreambleOnly(body) not false';
    if (shared.isPreambleOnly({}) !== false) return 'isPreambleOnly({}) not false';
    return true;
  });

  await leg('H10 eureka recall: preamble-only claims kept by id, never paired on boilerplate', function () {
    const room = fixture.buildPerspectiveRoom(root, { name: 'h10-room' });
    addNodes(room.roomDir, [
      ['claim/h10-pre-a', 'claim', { section: 'solution-design', text: ALS_PREAMBLE }],
      ['claim/h10-pre-b', 'claim', { section: 'competitive-analysis', text: ALS_PREAMBLE }],
      ['pd/h10-motor', 'Artifact', { section: 'problem-definition', title: 'Motor neuron decline slope', text: 'Status: proposed.\nMotor neuron decline slope curve across patient cohorts and averages.' }],
      ['ma/h10-curve', 'Artifact', { section: 'market-analysis', title: 'Decline curve of motor neuron loss', text: 'Status: proposed.\nMotor neuron decline slope curve hidden behind cohort averages.' }],
    ]);
    const rec = eurekaRecall.runRecall(room.roomDir, { tag: TAG });
    const things = shared.readJsonl(path.join(rec.run_dir, '01_substrate', 'output', 'things.jsonl')) || [];
    for (const id of ['claim/h10-pre-a', 'claim/h10-pre-b']) {
      const t = things.filter(function (x) { return x.id === id; })[0];
      if (!t) return id + ' missing from things.jsonl';
      if (t.title !== id) return id + ' title ' + JSON.stringify(t.title);
      if (t.chars !== 0) return id + ' chars ' + t.chars;
    }
    const c = rec.candidates;
    const pre = c.filter(function (r) { return [r.a, r.b].sort().join('|') === 'claim/h10-pre-a|claim/h10-pre-b'; });
    if (pre.length) return 'the two preamble-only claims were paired: ' + JSON.stringify(pre[0]);
    const content = c.filter(function (r) { return [r.a, r.b].sort().join('|') === 'ma/h10-curve|pd/h10-motor'; })[0];
    if (!content) return 'the two content notes did not form a candidate';
    const titles = [content.title_a, content.title_b].sort().join('|');
    if (titles !== 'Decline curve of motor neuron loss|Motor neuron decline slope') return 'content titles ' + titles;
    const bad = c.filter(function (r) { return PREAMBLE_RE.test(String(r.title_a)) || PREAMBLE_RE.test(String(r.title_b)); });
    if (bad.length) return 'a candidate title starts with the preamble: ' + JSON.stringify(bad[0]);
    return true;
  });

  await leg('H11 rs recall: the lag pick never prefers a preamble-only claim', function () {
    const room = fixture.buildPerspectiveRoom(root, { name: 'h11-room' });
    const target = room.ids.rs_target;
    addNodes(room.roomDir, [['claim/h11-pre', 'claim', { section: 'solution-design', text: ALS_PREAMBLE }]]);
    const rec = rs.runRecall(room.roomDir, { tag: TAG, budgets: { pairs_per_boundary: 1 } });
    const c = rec.candidates;
    if (c.some(function (r) { return r.a === 'claim/h11-pre' || r.b === 'claim/h11-pre'; })) return 'rs paired the preamble-only claim';
    if (!c.some(function (r) { return r.a === target || r.b === target; })) return 'rs target ' + target + ' is not a side: ' + JSON.stringify(c.map(function (r) { return [r.a, r.b]; }));
    return true;
  });

  const attemptCount = (net && typeof net.attempts === 'function') ? net.attempts() : ((net && Array.isArray(net.attempts)) ? net.attempts.length : 0);
  C.check('zero network attempts', attemptCount === 0, String(attemptCount));
  net.restore();
  try { fs.rmSync(root, { recursive: true, force: true }); } catch (_e) { /* tmp */ }
  process.exit(C.summary());
})().catch(function (err) {
  process.stderr.write('test-261206-recall-house-preamble THREW: ' + String(err && err.stack ? err.stack : err) + '\n');
  process.exit(1);
});
