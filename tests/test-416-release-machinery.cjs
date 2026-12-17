#!/usr/bin/env node
'use strict';
/*
 * Phase 416 lane L8 -- the release machinery.
 *
 * Arms:
 *   R1  8a  openalexReachable sends a GET with search=test&per-page=1&select=id; 2xx -> reachable;
 *           401, 403, 429 -> refused (<status>); any other status or a throw -> unreachable; offline -> not checked.
 *   R2  count  a quick run with no completion record counts 0 executed searches, never the planned number
 *              (real-room-run.cjs jobQuick set executed = planned before completion was read).
 *   R3  count  a quick run with a completion record counts executed_with_results + executed_empty.
 *   R4  count  a deep state counts only searches that came back (ok, cache_hit, empty_valid), never an unavailable one.
 *   R5  8b  a receipt with 0 web searches passes the gate with the exact WARNING line (binding change: warn, not refuse),
 *           also under the dry-run prefix.
 *   R6  8b  a receipt with web searches passes with the line 'web searches: quick <q>, deep <d>' and no WARNING.
 *   R7  8b  a receipt with searches recorded only in the first room block still reads them from perspectives.
 *
 * Isolation: HOME, USERPROFILE and the receipt dir are temp dirs (tests/helpers/isolated-home-36925.cjs).
 * globalThis.fetch is stubbed: nothing here touches the network, ~/.mindrian or ~/MindrianRooms.
 */
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const { mkIsolatedHome, dashGuard } = require('./helpers/isolated-home-36925.cjs');

const ROOT = path.resolve(__dirname, '..');
const GATE_LIB = path.join(ROOT, 'scripts', 'release-lib', 'real-room-gate.sh');
const RUN_SCRIPT = path.join(ROOT, 'scripts', 'real-room-run.cjs');
const WARNING = 'WARNING: this receipt holds 0 live web searches; live research was not tested.';

let passed = 0;
let failed = 0;
const pending = [];
function arm(name, fn) {
  pending.push(Promise.resolve().then(fn).then(
    () => { passed += 1; console.log('PASS: ' + name); },
    (e) => { failed += 1; console.log('FAIL: ' + name + '\n    ' + String((e && e.message) || e).split('\n').join('\n    ')); },
  ));
  return pending[pending.length - 1];
}
function check(cond, msg) { if (!cond) throw new Error(msg); }

const iso = mkIsolatedHome('416-l8');
const HEAD = cp.spawnSync('git', ['-C', ROOT, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
const rr = require(RUN_SCRIPT);

// -- R1: the OpenAlex probe, fetch stubbed -----------------------------------------------------------
async function probe(status, opts) {
  const seen = [];
  const real = globalThis.fetch;
  globalThis.fetch = async function (url, init) {
    seen.push({ url: String(url), method: (init && init.method) || 'GET' });
    if (opts && opts.throws) throw new Error('network down');
    return { status: status, ok: status >= 200 && status < 300 };
  };
  try {
    const v = await rr.openalexReachable(!!(opts && opts.offline));
    return { v: v, seen: seen };
  } finally { globalThis.fetch = real; }
}

async function run() {
  await arm('R1 openalexReachable: GET search=test, 2xx reachable, 401/403/429 refused (<status>), else unreachable', async () => {
    check(typeof rr.openalexReachable === 'function', 'openalexReachable is not exported');
    const ok = await probe(200);
    check(ok.v === 'reachable', '200 gave ' + ok.v);
    check(ok.seen.length === 1 && ok.seen[0].method === 'GET', 'not one GET: ' + JSON.stringify(ok.seen));
    check(ok.seen[0].url === 'https://api.openalex.org/works?search=test&per-page=1&select=id', 'url ' + ok.seen[0].url);
    for (const s of [401, 403, 429]) {
      const r = await probe(s);
      check(r.v === 'refused (' + s + ')', s + ' gave ' + r.v);
    }
    const five = await probe(500);
    check(five.v === 'unreachable', '500 gave ' + five.v);
    const thr = await probe(0, { throws: true });
    check(thr.v === 'unreachable', 'throw gave ' + thr.v);
    const off = await probe(200, { offline: true });
    check(off.v === 'not checked (offline)' && off.seen.length === 0, 'offline sent a request or gave ' + off.v);
  });

  // -- R2 to R4: the true number of executed searches ------------------------------------------------
  function quickOut(planned) {
    return Object.assign({ searches_planned: planned, searches_executed: 0, rows: 0, lane_lines: [], lanes_ran: 0, lanes_empty: 0 }, rr.emptyCounts());
  }
  await arm('R2 quick run with no completion record: searches_executed is 0, not the planned number', () => {
    check(typeof rr.quickRunCounts === 'function', 'quickRunCounts is not exported');
    const out = quickOut(3);
    rr.quickRunCounts(out, { rows: [{ lane: 'openalex' }] });
    check(out.searches_executed === 0, 'executed ' + out.searches_executed + ' with no completion (planned 3)');
    check(out.rows === 1 && out.lanes_ran === 1, 'rows or lanes wrong: ' + JSON.stringify(out));
  });
  await arm('R3 quick run with a completion record: searches_executed = executed_with_results + executed_empty', () => {
    const out = quickOut(5);
    rr.quickRunCounts(out, { rows: [], completion: { complete: false, open: [], incomplete: [], by_state: { executed_with_results: 2, executed_empty: 1, refused_before_fetch: 1, not_executed: 1 } } });
    check(out.searches_executed === 3, 'executed ' + out.searches_executed + ', want 3');
  });
  await arm('R4 deep state: only searches that came back count (ok, cache_hit, empty_valid)', () => {
    check(typeof rr.countLiveSearches === 'function', 'countLiveSearches is not exported');
    const n = rr.countLiveSearches([{ lane: 'A', outcome: 'ok' }, { lane: 'A', outcome: 'empty_valid' }, { lane: 'B', outcome: 'provider_error', failure_class: 'http_503' }, { lane: 'C', outcome: 'no_key' }]);
    check(n === 2, 'counted ' + n + ', want 2');
  });

  // -- R5 to R7: the gate ------------------------------------------------------------------------------
  function receipt(q, d) {
    const neg = (reason) => { const j = {}; ['quick', 'deep', 'eureka', 'analogies'].forEach((k) => { j[k] = { refused: true, not_ready_reason: reason }; }); return j; };
    return {
      schema: 'mos.real-room-receipt/1', sha: HEAD, version: 'test', room: 'release-fixture', reader: 'Test Reader',
      read_at: '2026-12-17T12:00:00.000Z', offline: false,
      perspectives: {
        quick: { status: 'ran', counts: { searches_planned: 3, searches_executed: q, rows: 1 } },
        deep: { status: 'ran', counts: { searches_planned: 6, searches_executed: d, rows: 2 } },
        eureka: { status: 'ran', counts: { candidates: 4 } },
        analogies: { status: 'ran', counts: { pairs: 2 } },
      },
      negative_leg: { fixture: 'never-ready', all_refused: true, rooms: [
        { injection: 'room_db_missing', jobs: neg('room_db_missing') },
        { injection: 'room_db_corrupted', jobs: neg('room_db_unreadable') },
        { injection: 'room_db_reminted', jobs: neg('room_graph_lost') },
      ] },
      large_room_leg: { ok: true, status: 'ok', smoke: false, artifact_count: 2105, drain: {}, scout: {}, scope: {} },
      desktop_verified: { mac: 'ok', win: null },
    };
  }
  function gate(q, d, dry) {
    const dir = fs.mkdtempSync(path.join(iso.home, 'receipts-'));
    fs.writeFileSync(path.join(dir, HEAD + '.json'), JSON.stringify(receipt(q, d), null, 2));
    const env = Object.assign({}, iso.env, { LIB: GATE_LIB, ROOT: ROOT, MINDRIAN_REAL_ROOM_RECEIPT_DIR: dir });
    const r = cp.spawnSync('bash', ['-c', '. "$LIB" && mos_real_room_gate "$ROOT" ' + (dry ? 1 : 0) + ' 0'], { env: env, encoding: 'utf8', timeout: 60000 });
    return { code: r.status, out: String(r.stdout || '') + String(r.stderr || '') };
  }
  await arm('R5 a receipt with 0 web searches passes with the exact WARNING line (real and dry run)', () => {
    const g = gate(0, 0, false);
    check(g.code === 0 && /PASS/.test(g.out), 'not a pass: ' + g.out);
    check(g.out.split('\n').indexOf(WARNING) !== -1, 'no exact WARNING line in: ' + g.out);
    check(/web searches: quick 0, deep 0/.test(g.out), 'no web searches line: ' + g.out);
    const dry = gate(0, 0, true);
    check(dry.code === 0 && dry.out.split('\n').indexOf(WARNING) !== -1, 'dry run lacks the WARNING line: ' + dry.out);
  });
  await arm('R6 a receipt with web searches passes with the counts line and no WARNING', () => {
    const g = gate(2, 5, false);
    check(g.code === 0 && /PASS/.test(g.out), 'not a pass: ' + g.out);
    check(/web searches: quick 2, deep 5/.test(g.out), 'no web searches line: ' + g.out);
    check(g.out.indexOf('WARNING: this receipt holds 0') === -1, 'WARNING printed with searches: ' + g.out);
  });
  await arm('R7 one side with searches is not a 0-search receipt', () => {
    const g = gate(0, 4, false);
    check(g.code === 0 && g.out.indexOf(WARNING) === -1 && /web searches: quick 0, deep 4/.test(g.out), 'wrong: ' + g.out);
  });
  await arm('R9 the dry run names a stale ICM eval against the NEW version', () => {
    const fs = require('node:fs'); const os = require('node:os'); const path2 = require('node:path');
    const text = fs.readFileSync(path2.join(ROOT, 'scripts', 'release.sh'), 'utf8');
    const m = /node -e '\n(\s+const rule = require\("\.\/lib\/core\/icm-eval-freshness\.cjs"\)[\s\S]*?)\n  ' "\$NEW_VERSION"\)/.exec(text);
    check(m, 'the icm-eval block is missing from release.sh');
    check(text.indexOf(m[0]) < text.indexOf('=== DRY-RUN COMPLETE'), 'the block must run inside the dry run');
    const dir = fs.mkdtempSync(path2.join(os.tmpdir(), 'm416-icm-'));
    fs.mkdirSync(path2.join(dir, 'lib', 'core'), { recursive: true });
    fs.mkdirSync(path2.join(dir, 'evals', 'icm'), { recursive: true });
    fs.copyFileSync(path2.join(ROOT, 'lib', 'core', 'icm-eval-freshness.cjs'), path2.join(dir, 'lib', 'core', 'icm-eval-freshness.cjs'));
    const run1 = (saved) => {
      fs.writeFileSync(path2.join(dir, 'evals', 'icm', 'last-run.json'), JSON.stringify({ plugin_version: saved }));
      return require('node:child_process').spawnSync(process.execPath, ['-e', m[1], '2.0.0-beta.113'], { cwd: dir, encoding: 'utf8' }).stdout;
    };
    check(/icm-eval: STALE/.test(run1('2.0.0-beta.110')), 'beta.110 eval for a beta.113 cut must read STALE');
    check(/icm-eval: PASS/.test(run1('2.0.0-beta.112')), 'beta.112 eval for a beta.113 cut must read PASS');
    fs.rmSync(dir, { recursive: true, force: true });
  });
  await arm('R8 no em or en dash in the L8 files', () => {
    const bad = dashGuard([__filename, RUN_SCRIPT, GATE_LIB, path.join(ROOT, 'scripts', 'release.sh'), path.join(ROOT, 'tests', 'test-muy-real-room-rule.cjs')]);
    check(bad.length === 0, 'dash found in: ' + bad.join(', '));
  });

  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exitCode = failed ? 1 : 0;
}
run();
