#!/usr/bin/env node
'use strict';
/**
 * tests/test-415-doctor-hub.cjs
 *
 * Phase 415 plan 09 (design slice S3 bullet "Doctor", R2-M3): the room-hub doctor module reports hub drift and
 * repairs it through ensureRoomHub (trigger doctor_fix). Five findings: missing, stale, hand_edit, over_cap,
 * claude_md_no_import. Two findings were cut as duplicates (Z-m3): undeclared edge type and person-kind term.
 *
 *   D1  a fresh born room after ensureRoomHub: check status ok.
 *   D2  a room with no hub files: warn; drift missing for AGENTS.md and ONTOLOGY.md, and claude_md_no_import.
 *   D3  a new section job declared after the hub was written: drift stale for AGENTS.md.
 *   D4  one word changed inside the AGENTS.md generated block: drift hand_edit.
 *   D5  a very long synthetic governing question (rendered AGENTS.md block above the cap (3584 bytes since Phase 416)): drift over_cap.
 *   D6  fix() on the D2, D3 and D4 rooms, then check: ok; the hand block bytes are unchanged by fix.
 *   D7  a sealed room (GUARDRAIL.md): skip with a non-empty detail; fix() writes nothing in it.
 *   D8  data/doctor-modules.json holds exactly one row id room-hub: cadence always, flag null, fix_supported true,
 *       and its runner file exists.
 *   D9  a bare `node scripts/doctor.cjs` (HOME and MINDRIAN_ROOMS_HOME on an isolated home whose registry names a
 *       scratch room as active) prints a line that names room-hub and is not a failure.
 *
 * Every room is a temp room born in an isolated mkdtemp HOME (tests/fixtures/415/hub-fixtures.cjs); never a real
 * room. All text is synthetic. No em or en dashes in this file.
 */

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const F = require('./fixtures/415/hub-fixtures.cjs');
const ROOT = F.ROOT;
const MODULE_PATH = path.join(ROOT, 'lib', 'core', 'doctor', 'room-hub-module.cjs');
const REGISTRY_PATH = path.join(ROOT, 'data', 'doctor-modules.json');

let passed = 0;
let failed = 0;
const failedNames = [];
function leg(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('PASS: ' + name);
  } catch (e) {
    failed += 1;
    failedNames.push(name);
    console.log('FAIL: ' + name + '\n    ' + String((e && e.stack) || e).split('\n').slice(0, 6).join('\n    '));
  }
}
function check(cond, msg) { if (!cond) throw new Error(msg); }
function eq(a, b, msg) {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x !== y) throw new Error(msg + ' (expected ' + y + ', got ' + x + ')');
}

function mod() { return require(MODULE_PATH); }
function hub() { return require(path.join(ROOT, 'lib', 'core', 'room-hub.cjs')); }
function sentinel() { return require(path.join(ROOT, 'lib', 'core', 'sentinel-block.cjs')); }
function hubPaths(roomDir) { return ['AGENTS.md', 'ONTOLOGY.md', 'CLAUDE.md'].map((n) => path.join(roomDir, n)); }
function kinds(res) { return (res && Array.isArray(res.drift) ? res.drift : []).map((d) => d.kind + ':' + (d.file || '')).sort(); }
function hasDrift(res, kind, file) { return kinds(res).includes(kind + ':' + (file || '')); }

// A born room with its hub written by ensureRoomHub.
function hubRoom(tag) {
  const r = F.bornRoom(tag);
  const res = hub().ensureRoomHub(r.roomDir, { trigger: 'doctor_fix' });
  check(res.status === 'written', 'hub setup for ' + tag + ': ' + JSON.stringify(res));
  return r;
}

// The hand block text of a hub file (null when absent).
function handBlock(roomDir, name, pair) {
  return sentinel().readBlock(fs.readFileSync(path.join(roomDir, name), 'utf8'), pair);
}

// Change one word inside the AGENTS.md generated block (the meta line keeps the old fingerprint).
function editGenerated(roomDir) {
  const p = path.join(roomDir, 'AGENTS.md');
  const text = fs.readFileSync(p, 'utf8');
  const s = sentinel();
  const block = s.readBlock(text, s.HUB_GENERATED);
  check(block && block.indexOf('Stage:') !== -1, 'the generated block holds Stage:');
  const edited = text.replace('Stage:', 'Phase:');
  check(edited !== text, 'edit applied');
  fs.writeFileSync(p, edited, 'utf8');
}

function longQuestion() {
  const words = 'should the pilot expand along the coast before the inland market opens and which channel carries the first orders';
  let q = '';
  while (q.length < 700) q += (q ? ' ' : '') + words;
  return q.slice(0, 700).trim() + '?';
}

const rooms = {};

leg('D1 a fresh born room after ensureRoomHub gives ok', () => {
  const r = hubRoom('d1');
  const res = mod().check({ roomPath: r.roomDir });
  eq(res.status, 'ok', 'status: ' + JSON.stringify(res));
  check(typeof res.detail === 'string' && res.detail.length > 0, 'detail');
});

leg('D2 a room with no hub files gives warn: missing AGENTS.md, missing ONTOLOGY.md, claude_md_no_import', () => {
  const r = F.bornRoom('d2');
  rooms.d2 = r;
  const res = mod().check({ roomPath: r.roomDir });
  eq(res.status, 'warn', 'status: ' + JSON.stringify(res));
  check(hasDrift(res, 'missing', 'AGENTS.md'), 'missing AGENTS.md: ' + JSON.stringify(kinds(res)));
  check(hasDrift(res, 'missing', 'ONTOLOGY.md'), 'missing ONTOLOGY.md: ' + JSON.stringify(kinds(res)));
  check(hasDrift(res, 'claude_md_no_import', 'CLAUDE.md'), 'claude_md_no_import: ' + JSON.stringify(kinds(res)));
  eq(res.recoverable, true, 'recoverable');
  eq(fs.realpathSync(res.roomPath), r.roomDir, 'roomPath');
  check(typeof res.detail === 'string' && res.detail.length > 0, 'detail');
  for (const p of hubPaths(r.roomDir)) check(!fs.existsSync(p), 'check wrote ' + path.basename(p));
});

leg('D3 a section job declared after the hub was written gives stale for AGENTS.md', () => {
  const r = hubRoom('d3');
  rooms.d3 = r;
  F.declareCustomNest(r.roomDir, 'field-notes', 'validate-idea');
  const before = fs.readFileSync(path.join(r.roomDir, 'AGENTS.md'));
  const res = mod().check({ roomPath: r.roomDir });
  eq(res.status, 'warn', 'status: ' + JSON.stringify(res));
  check(hasDrift(res, 'stale', 'AGENTS.md'), 'stale AGENTS.md: ' + JSON.stringify(kinds(res)));
  check(!hasDrift(res, 'hand_edit', 'AGENTS.md'), 'no hand_edit: ' + JSON.stringify(kinds(res)));
  check(fs.readFileSync(path.join(r.roomDir, 'AGENTS.md')).equals(before), 'check changed AGENTS.md');
});

leg('D4 one word changed inside the AGENTS.md generated block gives hand_edit', () => {
  const r = hubRoom('d4');
  rooms.d4 = r;
  editGenerated(r.roomDir);
  const res = mod().check({ roomPath: r.roomDir });
  eq(res.status, 'warn', 'status: ' + JSON.stringify(res));
  check(hasDrift(res, 'hand_edit', 'AGENTS.md'), 'hand_edit AGENTS.md: ' + JSON.stringify(kinds(res)));
  check(!hasDrift(res, 'stale', 'AGENTS.md'), 'not stale: ' + JSON.stringify(kinds(res)));
});

leg('D5 a rendered AGENTS.md block above the cap (3584 bytes since Phase 416) gives over_cap', () => {
  const r = F.bornRoom('d5');
  F.setQuestion(r.roomDir, longQuestion());
  hub().ensureRoomHub(r.roomDir, { trigger: 'doctor_fix' });
  const res = mod().check({ roomPath: r.roomDir });
  eq(res.status, 'warn', 'status: ' + JSON.stringify(res));
  check(hasDrift(res, 'over_cap', 'AGENTS.md'), 'over_cap: ' + JSON.stringify(kinds(res)));
  const small = hubRoom('d5b');
  check(!hasDrift(mod().check({ roomPath: small.roomDir }), 'over_cap', 'AGENTS.md'), 'a small block is not over the cap');
});

leg('D6 fix() on the D2, D3 and D4 rooms then check gives ok; the hand block bytes are unchanged', () => {
  for (const key of ['d2', 'd3', 'd4']) {
    const r = rooms[key];
    check(r, 'room ' + key + ' from an earlier leg');
    const s = sentinel();
    const handBefore = fs.existsSync(path.join(r.roomDir, 'AGENTS.md')) ? handBlock(r.roomDir, 'AGENTS.md', s.HUB_HAND) : null;
    const ontoBefore = fs.existsSync(path.join(r.roomDir, 'ONTOLOGY.md')) ? handBlock(r.roomDir, 'ONTOLOGY.md', s.ONTOLOGY_HAND) : null;
    const before = mod().check({ roomPath: r.roomDir });
    eq(before.status, 'warn', key + ' before fix');
    const fx = mod().fix({ check_result: before });
    check(fx && (fx.status === 'ok'), key + ' fix: ' + JSON.stringify(fx));
    check(typeof fx.detail === 'string' && fx.detail.length > 0, key + ' fix detail');
    const after = mod().check({ roomPath: r.roomDir });
    eq(after.status, 'ok', key + ' after fix: ' + JSON.stringify(after));
    if (handBefore !== null) eq(handBlock(r.roomDir, 'AGENTS.md', s.HUB_HAND), handBefore, key + ' AGENTS.md hand block');
    if (ontoBefore !== null) eq(handBlock(r.roomDir, 'ONTOLOGY.md', s.ONTOLOGY_HAND), ontoBefore, key + ' ONTOLOGY.md hand block');
  }
  // A hand block with owner text survives a fix of a stale generated block byte for byte.
  const r = hubRoom('d6hand');
  const p = path.join(r.roomDir, 'AGENTS.md');
  const s = sentinel();
  const ownerText = 'Owner note: read the synthetic field notes first.\nSecond owner line.';
  fs.writeFileSync(p, s.spliceBlock(fs.readFileSync(p, 'utf8'), s.HUB_HAND, ownerText), 'utf8');
  F.declareCustomNest(r.roomDir, 'lab-notes', 'validate-idea');
  const c = mod().check({ roomPath: r.roomDir });
  check(hasDrift(c, 'stale', 'AGENTS.md'), 'd6hand stale: ' + JSON.stringify(kinds(c)));
  const fx = mod().fix({ check_result: c });
  eq(fx.status, 'ok', 'd6hand fix: ' + JSON.stringify(fx));
  eq(handBlock(r.roomDir, 'AGENTS.md', s.HUB_HAND), ownerText, 'd6hand owner text');
});

leg('D7 a sealed room gives skip with a detail, and fix() writes nothing in it', () => {
  const r = F.bornRoom('d7');
  fs.writeFileSync(path.join(r.roomDir, 'GUARDRAIL.md'), '# Sealed\n', 'utf8');
  const res = mod().check({ roomPath: r.roomDir });
  eq(res.status, 'skip', 'status: ' + JSON.stringify(res));
  check(typeof res.detail === 'string' && res.detail.length > 0, 'detail');
  const fx = mod().fix({ check_result: { status: 'warn', roomPath: r.roomDir, drift: [{ kind: 'missing', file: 'AGENTS.md' }], recoverable: true } });
  check(fx && fx.status !== 'ok', 'fix of a sealed room reports ok: ' + JSON.stringify(fx));
  check(typeof fx.detail === 'string' && fx.detail.length > 0, 'fix detail');
  for (const p of hubPaths(r.roomDir)) check(!fs.existsSync(p), 'fix wrote ' + path.basename(p) + ' in a sealed room');
});

leg('D8 data/doctor-modules.json has one room-hub row: always, flag null, fix_supported true, runner exists', () => {
  const reg = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  const rows = reg.modules.filter((m) => m.id === 'room-hub');
  eq(rows.length, 1, 'row count');
  const row = rows[0];
  eq([row.cadence, row.flag, row.fix_supported], ['always', null, true], 'row fields');
  check(typeof row.runner === 'string' && fs.existsSync(path.join(ROOT, row.runner)), 'runner file: ' + row.runner);
  check(typeof row.introduced_version === 'string' && row.introduced_version.length > 0, 'introduced_version');
  check(typeof row.description === 'string' && row.description.length > 0, 'description');
});

leg('D9 a bare node scripts/doctor.cjs names room-hub on a line that is not a failure', () => {
  const r = hubRoom('d9');
  const out = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'doctor.cjs')],
    { env: r.iso.env, cwd: r.iso.home, encoding: 'utf8', timeout: 300000 });
  const lines = String(out.stdout || '').split('\n').filter((l) => /\broom-hub\b/.test(l));
  check(lines.length > 0, 'no line names room-hub; exit ' + out.status + '; stderr ' + String(out.stderr || '').slice(-300));
  for (const l of lines) check(!/✗|\berror\b|\bfail/i.test(l), 'failure line: ' + l);
});

console.log('\ntest-415-doctor-hub: ' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) {
  console.log('failed: ' + failedNames.join(' | '));
  process.exit(1);
}
