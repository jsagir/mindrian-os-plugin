#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 382 Plan 02 (NS382-3, T-382-13): parity of "doctor.cjs --all" between the base tree and HEAD.
 *
 * The OLD side is a full git archive of BASE_SHA_382 (main just before the 382-02 fix landed). The NEW side is this working tree
 * (set DOCTOR_PARITY_NEW_TREE to a path to compare another tree). Each side runs on its own fresh copy of the
 * same fixture (HOME copy plus rooms home copy), so a write of one side cannot change the other.
 *
 *   P1 clean fixture (K = 3): the JSON of doctor --all --json is equal after normalization.
 *   P2 drift fixture (K = 3, one room without .room-root): the JSON is equal, and the drift is real
 *      (the cascade-rooms check warns on both sides, and the clean fixture does not warn).
 *   P3 the text output (doctor --all, ANSI removed, normalized) is equal for P1 and P2.
 *   P4 the exit codes are equal for P1 and P2.
 *   P5 the set of files written (relative to the sandbox, from the probe log) is equal for P1 and P2.
 *   P6 prove-fail: the comparator reports a difference when one extra finding is injected into the NEW JSON,
 *      and when one exit code differs.
 *
 * Normalization: the sandbox root and the tree root become tokens; the values of keys that match
 * /(^ms$|_ms|_at|timestamp|pid|duration|elapsed)$/ are dropped (the key "ms" is the per-layer timing of the Brain
 * smoke); ANSI codes are removed. In the set of files written, the random part of a temp name (process id of a
 * ".tmp-" file, the six random characters of an mkdtemp directory) becomes a token. No finding, status, id or
 * count is dropped. The Brain URL points at a closed loopback port (Canon Part 8: no network).
 *
 * Run it under the shared lock: flock -w 7200 "$HOME/.cache/mos-perf-382.lock" node tests/test-382-doctor-all-parity.cjs
 * Prints "doctor-all-parity: ALL PASS" on success. Hyphens only.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const BASE_SHA_382 = 'd56d36937af20deb28dfb6291abf946a6f3dd62f';
const bench = require(path.join(REPO, 'tests', 'helpers', 'doctor-bench-382.cjs'));

let pass = 0;
let fail = 0;
function check(cond, msg) {
  if (cond) { pass += 1; process.stdout.write('PASS: ' + msg + '\n'); } else { fail += 1; process.stdout.write('FAIL: ' + msg + '\n'); }
}

// ---------------------------------------------------------------------------
// normalization and comparison (pure)
// ---------------------------------------------------------------------------
const DROP_KEY = /(^ms$|_ms|_at|timestamp|pid|duration|elapsed)$/i;
const ANSI = /\x1b\[[0-9;?]*[A-Za-z]/g;

function replaceRoots(s, roots) {
  let out = s;
  // longest root first, so a nested root is not half replaced
  roots.slice().sort((a, b) => b.token.length - a.token.length || b.root.length - a.root.length).forEach((r) => {
    out = out.split(r.root).join(r.token);
  });
  return out;
}

function normalizeValue(v, roots) {
  if (typeof v === 'string') return replaceRoots(v, roots);
  if (Array.isArray(v)) return v.map((x) => normalizeValue(x, roots));
  if (v && typeof v === 'object') {
    const o = {};
    Object.keys(v).forEach((k) => {
      o[k] = DROP_KEY.test(k) ? '<dropped>' : normalizeValue(v[k], roots);
    });
    return o;
  }
  return v;
}

function normalizeText(t, roots) {
  return replaceRoots(String(t).replace(ANSI, ''), roots).replace(/\r\n/g, '\n');
}

function stableStringify(v) {
  if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
  return JSON.stringify(v);
}

// Returns a list of difference descriptions (empty when equal). Never prints room data (fixture only).
function diffValues(a, b, p, out) {
  if (a === b) return out;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') { out.push(p + ': value differs'); return out; }
  if (Array.isArray(a) !== Array.isArray(b)) { out.push(p + ': kind differs'); return out; }
  const keys = new Set(Object.keys(a).concat(Object.keys(b)));
  keys.forEach((k) => {
    if (!(k in a)) out.push(p + '.' + k + ': only in NEW');
    else if (!(k in b)) out.push(p + '.' + k + ': only in OLD');
    else diffValues(a[k], b[k], p + '.' + k, out);
  });
  return out;
}

// compareRuns(oldRun, newRun) -> list of differences across exit code, JSON, text, written files.
function compareRuns(o, n) {
  const diffs = [];
  if (o.json.exit !== n.json.exit) diffs.push('json exit code: ' + o.json.exit + ' vs ' + n.json.exit);
  if (o.text.exit !== n.text.exit) diffs.push('text exit code: ' + o.text.exit + ' vs ' + n.text.exit);
  diffValues(o.json.value, n.json.value, 'json', diffs);
  if (o.text.norm !== n.text.norm) diffs.push('text output differs');
  const wo = o.writes.slice().sort();
  const wn = n.writes.slice().sort();
  if (stableStringify(wo) !== stableStringify(wn)) {
    diffs.push('files written differ (old ' + wo.length + ', new ' + wn.length + ')');
  }
  return diffs;
}

// The random part of a temp name is not behavior: ".tmp-<pid>[-<hex>]" files and mkdtemp directories.
function normalizeWritePath(rel) {
  return rel
    .replace(/\.tmp[.-][0-9]+(-[0-9a-f]+)?/g, '.tmp-<N>')
    .replace(/(mindrian-mcp-surface(?:-room)?-|mindrian-write-path-|room-identity-|bench-run-)[A-Za-z0-9]{6}/g, '$1<RAND>')
    .replace(/(mos-cascade-surface-e2e-)[a-z0-9]+(-live-cascade)/g, '$1<RAND>$2');
}

// ---------------------------------------------------------------------------
// running
// ---------------------------------------------------------------------------
function readProbeWrites(logFile, sandboxRoot) {
  const out = new Set();
  let text = '';
  try { text = fs.readFileSync(logFile, 'utf8'); } catch (_e) { return []; }
  text.split('\n').forEach((line) => {
    if (!line) return;
    let j;
    try { j = JSON.parse(line); } catch (_e) { return; }
    if (j.k !== 'write' || j.cls !== 'sandbox') return;
    const rel = path.relative(sandboxRoot, j.target);
    // the probe log and the bench scratch are not product writes
    if (rel.startsWith('..') || rel.startsWith('tmp' + path.sep + 'bench-run-') || rel.endsWith('.probe.log')) return;
    out.add(normalizeWritePath(rel.split(path.sep).join('/')));
  });
  return Array.from(out);
}

async function runSide(tree, fixtureDir, sideDir, label) {
  bench.copyDir(fixtureDir, sideDir);
  const home = path.join(sideDir, 'home');
  const roomsHome = path.join(sideDir, 'rooms-home');
  const tmp = path.join(sideDir, 'tmp');
  const common = { tree, home, roomsHome, tmp, cap: 2, timeoutMs: 600000, offlineBrain: true, probe: true, probeReads: false, sandboxRoot: sideDir, realRooms: [path.join(os.homedir(), 'MindrianRooms')], realHome: os.homedir() };
  const jsonLog = path.join(sideDir, label + '-json.probe.log');
  const textLog = path.join(sideDir, label + '-text.probe.log');
  const jr = await bench.runDoctor(Object.assign({}, common, { doctorArgs: ['--all', '--json'], probeLog: jsonLog, keepStdoutDir: path.join(sideDir, 'out'), runLabel: 'json' }));
  const tr = await bench.runDoctor(Object.assign({}, common, { doctorArgs: ['--all'], probeLog: textLog, keepStdoutDir: path.join(sideDir, 'out'), runLabel: 'text' }));
  const roots = [{ root: sideDir, token: '<SANDBOX>' }, { root: tree, token: '<TREE>' }];
  const jtext = fs.readFileSync(jr.stdout_kept, 'utf8');
  const parsed = bench.parseDoctorJson(jtext);
  return {
    json: { exit: jr.exit, timed_out: jr.timed_out, value: parsed === null ? { unparsed: true } : normalizeValue(parsed, roots), raw: parsed },
    text: { exit: tr.exit, timed_out: tr.timed_out, norm: normalizeText(fs.readFileSync(tr.stdout_kept, 'utf8'), roots) },
    writes: readProbeWrites(jsonLog, sideDir).concat(readProbeWrites(textLog, sideDir)),
  };
}

function checkStatus(run, id) {
  const c = run.json.raw && run.json.raw.checks && run.json.raw.checks[id];
  return c ? c.status : null;
}

async function main() {
  // pure comparator arm first (fast): P6 prove-fail needs no doctor run, but it runs on real outputs below too
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-382-parity-'));
  const cleanup = () => { try { fs.rmSync(tmpRoot, { recursive: true, force: true }); } catch (_e) { /* best effort */ } };
  process.on('exit', cleanup);
  try {
    const oldTree = path.join(tmpRoot, 'old-tree');
    bench.buildTree(BASE_SHA_382, oldTree);
    const newTree = process.env.DOCTOR_PARITY_NEW_TREE ? path.resolve(process.env.DOCTOR_PARITY_NEW_TREE) : REPO;

    const cleanFx = path.join(tmpRoot, 'fx-clean');
    const driftFx = path.join(tmpRoot, 'fx-drift');
    bench.buildHome({ out: cleanFx, rooms: 3 });
    bench.buildHome({ out: driftFx, rooms: 3, drift: 'sentinel' });

    const jobs = [
      ['old-clean', oldTree, cleanFx], ['new-clean', newTree, cleanFx],
      ['old-drift', oldTree, driftFx], ['new-drift', newTree, driftFx],
    ];
    const results = {};
    // two jobs at a time keep the load low and the wall short
    for (let i = 0; i < jobs.length; i += 2) {
      const pair = jobs.slice(i, i + 2);
      const done = await Promise.all(pair.map((j) => runSide(j[1], j[2], path.join(tmpRoot, j[0]), j[0])));
      pair.forEach((j, k) => { results[j[0]] = done[k]; });
    }

    ['clean', 'drift'].forEach((c) => {
      const o = results['old-' + c];
      const n = results['new-' + c];
      check(!o.json.timed_out && !n.json.timed_out && !o.text.timed_out && !n.text.timed_out, c + ': no run timed out');
      check(o.json.raw !== null && n.json.raw !== null, c + ': both JSON outputs parse');
      const jd = diffValues(o.json.value, n.json.value, 'json', []);
      check(jd.length === 0, (c === 'clean' ? 'P1' : 'P2') + ' ' + c + ' fixture: doctor --all --json equal after normalization (' + jd.length + ' differences)');
      if (jd.length) process.stdout.write('  json differences (fixture only): ' + jd.slice(0, 10).join('; ') + '\n');
      check(o.text.norm === n.text.norm && o.text.norm.length > 0, 'P3 ' + c + ' fixture: text output equal after normalization');
      check(o.json.exit === n.json.exit && o.text.exit === n.text.exit && o.json.exit === 0, 'P4 ' + c + ' fixture: exit codes equal (json ' + o.json.exit + '/' + n.json.exit + ', text ' + o.text.exit + '/' + n.text.exit + ')');
      const wo = o.writes.slice().sort();
      const wn = n.writes.slice().sort();
      check(stableStringify(wo) === stableStringify(wn) && wo.length > 0, 'P5 ' + c + ' fixture: set of files written is equal (' + wo.length + ' vs ' + wn.length + ' paths)');
      if (stableStringify(wo) !== stableStringify(wn)) {
        const so = new Set(wo); const sn = new Set(wn);
        process.stdout.write('  only OLD: ' + wo.filter((x) => !sn.has(x)).slice(0, 8).join(', ') + '\n  only NEW: ' + wn.filter((x) => !so.has(x)).slice(0, 8).join(', ') + '\n');
      }
    });

    // the drift is real: class B (cascade-rooms) warns on the drift fixture on both sides and not on the clean one
    check(checkStatus(results['old-clean'], 'cascade-rooms') === 'ok' && checkStatus(results['new-clean'], 'cascade-rooms') === 'ok', 'P2 the clean fixture has no cascade-rooms drift on either side');
    check(checkStatus(results['old-drift'], 'cascade-rooms') === 'warn' && checkStatus(results['new-drift'], 'cascade-rooms') === 'warn', 'P2 the drift fixture is detected (cascade-rooms warns) on both sides');

    // P6 prove-fail arms: the comparator must see a difference
    const base = { json: results['new-clean'].json, text: results['new-clean'].text, writes: results['new-clean'].writes };
    check(compareRuns(base, base).length === 0, 'P6 control: the comparator finds no difference between a run and itself');
    const injected = JSON.parse(JSON.stringify(base.json.value));
    injected.checks = injected.checks || {};
    injected.checks['injected-finding-382'] = { status: 'warn', detail: 'one extra finding' };
    const withExtra = { json: { exit: base.json.exit, value: injected }, text: base.text, writes: base.writes };
    check(compareRuns(base, withExtra).length >= 1, 'P6 prove-fail: one extra finding in the NEW JSON is reported as a difference');
    const withExit = { json: { exit: 1, value: base.json.value }, text: base.text, writes: base.writes };
    check(compareRuns(base, withExit).length >= 1, 'P6 prove-fail: one different exit code is reported as a difference');
    const withWrite = { json: base.json, text: base.text, writes: base.writes.concat(['extra-file-382.txt']) };
    check(compareRuns(base, withWrite).length >= 1, 'P6 prove-fail: one extra written file is reported as a difference');
  } finally {
    cleanup();
  }
  if (fail === 0) {
    process.stdout.write('doctor-all-parity: ALL PASS (' + pass + ' checks)\n');
    return 0;
  }
  process.stdout.write('doctor-all-parity: FAILED (' + fail + ' of ' + (pass + fail) + ' checks)\n');
  return 1;
}

module.exports = { normalizeValue, normalizeText, diffValues, compareRuns, stableStringify };

if (require.main === module) {
  main().then((c) => { process.exitCode = c; }, (e) => { process.stderr.write('parity test error: ' + (e && e.stack || e) + '\n'); process.exitCode = 1; });
}
// spawnSync is kept for symmetry with sibling tests
void spawnSync;
