#!/usr/bin/env node
'use strict';

/**
 * Phase 408 plan 06 (design tests T13 part and T23 part) -- Canon Part 8 and the no-third-writer
 * proof for lib/core/opportunity-pyramid.cjs and scripts/opportunity-pyramid-run.cjs.
 * Design docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md revision 4, section 10, CTO-1.
 *
 * P1 (T23 static): the module and the script hold no call of writeOpportunityNode,
 *    linkOpportunityEvidence or writeEdge, no .writeEdge property reference, no require of a
 *    Brain, Theo or network module (brain-client, mindrian-brain, theo, http, https, net, tls,
 *    dns, child_process, each also with the node: prefix) and no fetch( call.
 * P2 (T13 canary): MINDRIAN_BRAIN_URL points at 127.0.0.1:1; globalThis.fetch is replaced by a
 *    stub that records and rejects; net, tls, http, https, dns and child_process functions and
 *    every function export of lib/core/brain-client.cjs are wrapped with spies BEFORE the script
 *    loads. A canary CANARY408<16 hex> sits in the record topic and in the text of the room
 *    source file. Every read subcommand (sources, check, card, render) runs through run(argv)
 *    and returns code 0; every spy records zero calls.
 * P4 (plan 408-07, T13 file): with the same spies, a full in-process flow on a bound fixture room
 *    (sources, check, card 1 and card 2, gate_render and gate_answer on a capture server, file)
 *    returns code 0 for file and writes the candidates; every spy records zero calls; the canary is
 *    in the filed artifact on disk and in no spy argument.
 * P5: SUBCOMMANDS lists the five subcommands, P2 and P4 together run each of them, and the P1
 *    static scan covers the final script.
 * P3: every spied function is restored in a finally; afterwards globalThis.fetch and each
 *    wrapped function are the originals.
 *
 * Positive controls prove the spies record (P0). Hermetic HOME and rooms home; fixture room only.
 * Output: one "ok" line per passing leg, one "FAIL" line per failing leg, then passed= failed=.
 * Exit 0 when every leg passes, 1 otherwise. Hyphens only, no em or en dash. CJS.
 */

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const https = require('node:https');
const net = require('node:net');
const tls = require('node:tls');
const dns = require('node:dns');
const childProcess = require('node:child_process');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos408-06-p8-'));
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
process.env.MINDRIAN_BRAIN_TIMEOUT_MS = '500';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_TEST_MODE;

const REPO = path.resolve(__dirname, '..');
const CANARY = 'CANARY408' + crypto.randomBytes(8).toString('hex');

// The subcommands this canary covers: P2 runs the read four, P4 runs file (plan 408-07).
const SUBCOMMANDS = ['sources', 'check', 'card', 'render', 'file'];
const READ_SUBCOMMANDS = SUBCOMMANDS.filter((x) => x !== 'file');
const covered = new Set();
// The files of the mode that must not be a third writer and must hold no network code.
const STATIC_FILES = ['lib/core/opportunity-pyramid.cjs', 'scripts/opportunity-pyramid-run.cjs'];

let passed = 0;
let failed = 0;
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('ok   ' + name);
  } catch (err) {
    failed += 1;
    const msg = err && err.message ? err.message : String(err);
    console.log('FAIL ' + name);
    console.log('    ' + msg.split('\n').slice(0, 10).join('\n    '));
  }
}

// -- P1 static helpers ---------------------------------------------------------------
const WRITER_CALL_RX = /\b(writeOpportunityNode|linkOpportunityEvidence|writeEdge)\s*\(/;
const WRITER_PROP_RX = /\.writeEdge\b/;
const FORBIDDEN_LITERAL_RX = /brain-client|mindrian-brain|theo/i;
const FORBIDDEN_BUILTIN_RX = /^(node:)?(https?|net|tls|dns|child_process)$/;

function requireArgs(src) {
  const outList = [];
  const rx = /require\s*\(([^)]*(?:\([^)]*\)[^)]*)*)\)/g;
  let mt;
  while ((mt = rx.exec(src)) !== null) outList.push(mt[1]);
  return outList;
}

function literalsOf(arg) {
  const outList = [];
  const rx = /['"`]([^'"`]+)['"`]/g;
  let mt;
  while ((mt = rx.exec(arg)) !== null) outList.push(mt[1]);
  return outList;
}

// -- spies ---------------------------------------------------------------------------
const restores = [];
const originals = []; // { obj, key, orig, label }
const spyLog = [];

function safeString(v) {
  try {
    const seen = new WeakSet();
    return JSON.stringify(v, (k, x) => {
      if (typeof x === 'function') return '[fn]';
      if (x && typeof x === 'object') {
        if (seen.has(x)) return '[circular]';
        seen.add(x);
      }
      return x;
    });
  } catch (_e) {
    return String(v);
  }
}

function install(obj, key, label, impl) {
  const orig = obj[key];
  if (typeof orig !== 'function') return false;
  const spy = function () {
    spyLog.push({ target: label, args: safeString(Array.prototype.slice.call(arguments)), stack: new Error('spy').stack });
    return impl ? impl.apply(this, arguments) : orig.apply(this, arguments);
  };
  obj[key] = spy;
  originals.push({ obj, key, orig, label });
  restores.push(() => { obj[key] = orig; });
  return true;
}

function restoreAll() {
  while (restores.length > 0) {
    const r = restores.pop();
    try { r(); } catch (_e) { /* keep restoring */ }
  }
}

function callsSummary() {
  return spyLog.map((c) => c.target + ' ' + c.args.slice(0, 160) + '\n' + String(c.stack).split('\n').slice(2, 7).join('\n')).join('\n');
}

async function main() {
  await leg('P1 the module and the script call no node or edge writer and require no Brain, Theo or network module (T23)', async () => {
    const problems = [];
    for (const rel of STATIC_FILES) {
      const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
      const lines = src.split('\n');
      lines.forEach((line, i) => {
        if (WRITER_CALL_RX.test(line)) problems.push(rel + ':' + (i + 1) + ' writer call: ' + line.trim());
        if (WRITER_PROP_RX.test(line)) problems.push(rel + ':' + (i + 1) + ' .writeEdge reference: ' + line.trim());
        if (line.indexOf('fetch(') !== -1) problems.push(rel + ':' + (i + 1) + ' fetch( call');
      });
      const args = requireArgs(src);
      assert.ok(args.length >= 1, rel + ': at least one require was scanned');
      for (const arg of args) {
        for (const lit of literalsOf(arg)) {
          const base = lit.split('/').pop();
          if (FORBIDDEN_LITERAL_RX.test(lit) || FORBIDDEN_BUILTIN_RX.test(lit) || FORBIDDEN_BUILTIN_RX.test(base)) {
            problems.push(rel + ': require of ' + lit);
          }
        }
      }
    }
    assert.deepEqual(problems, []);
  });

  // Install the spies BEFORE the script and its requires load, so destructured bindings are spied too.
  const origFetch = globalThis.fetch;
  const brainClient = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
  const brainNames = [];
  for (const k of Object.keys(brainClient)) {
    if (install(brainClient, k, 'brain-client.' + k)) brainNames.push(k);
  }
  if (brainClient._test && typeof brainClient._test === 'object') {
    for (const k of Object.keys(brainClient._test)) {
      if (install(brainClient._test, k, 'brain-client._test.' + k)) brainNames.push('_test.' + k);
    }
  }
  if (typeof globalThis.fetch === 'function') {
    install(globalThis, 'fetch', 'globalThis.fetch', function () { return Promise.reject(new Error('fetch stubbed by test-408-part8')); });
  }
  install(net, 'connect', 'net.connect');
  install(net, 'createConnection', 'net.createConnection');
  install(tls, 'connect', 'tls.connect');
  install(http, 'request', 'http.request');
  install(http, 'get', 'http.get');
  install(https, 'request', 'https.request');
  install(https, 'get', 'https.get');
  install(dns, 'lookup', 'dns.lookup');
  install(dns, 'resolve', 'dns.resolve');
  for (const k of ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork']) {
    install(childProcess, k, 'child_process.' + k);
  }

  try {
    await leg('P0 control: the spies record a brain-client call and a fetch call, then reset', async () => {
      assert.ok(brainNames.length >= 20, 'brain-client function exports wrapped: ' + brainNames.length);
      brainClient._inferRungFromQuestion('control question');
      assert.equal(spyLog.filter((c) => c.target === 'brain-client._inferRungFromQuestion').length, 1);
      assert.equal(typeof globalThis.fetch, 'function');
      try { await globalThis.fetch('http://127.0.0.1:1/'); } catch (_e) { /* stubbed */ }
      assert.equal(spyLog.filter((c) => c.target === 'globalThis.fetch').length, 1);
      spyLog.length = 0;
    });

    // Fixture: a room with one indexed source file that holds the canary, and a record whose
    // topic holds the canary. Setup calls are cleared before the subcommands run.
    const { buildRoom369 } = require(path.join(__dirname, 'helpers', 'fixture-room-369.cjs'));
    const views = require(path.join(REPO, 'lib', 'mcp', 'tools', 'views.cjs'));
    const built = buildRoom369({ tmpDir: path.join(TMP, 'rooms'), slug: 'opp-p8-408', variant: 'wide', migrate: true });
    const room = fs.realpathSync(built.roomDir);
    fs.mkdirSync(path.join(room, 'research'), { recursive: true });
    const srcFile = path.join(room, 'research', 'absence-log.md');
    fs.writeFileSync(srcFile, '# Absence log\n\nFixture text with the canary ' + CANARY + ' in it.\n');
    const idx = await views._internal.indexFiledArtifact(room, srcFile);
    assert.ok(idx && idx.ok === true, 'fixture source indexed: ' + JSON.stringify(idx));

    const record = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', '408', 'record-3.json'), 'utf8'));
    record.topic = record.topic + ' ' + CANARY;
    const recordFile = path.join(TMP, 'record-canary.json');
    fs.writeFileSync(recordFile, JSON.stringify(record, null, 2));

    const script = require(path.join(REPO, 'scripts', 'opportunity-pyramid-run.cjs'));
    spyLog.length = 0;

    const RUNS = {
      sources: [['sources', '--room', room, '--files', 'research/absence-log.md']],
      check: [['check', '--record', recordFile]],
      card: [
        ['card', '--record', recordFile, '--card', '1', '--attempt', '1'],
        ['card', '--record', recordFile, '--card', '2', '--attempt', '1'],
      ],
      render: [['render', '--record', recordFile]],
    };

    await leg('P2 ' + READ_SUBCOMMANDS.join(', ') + ' with the canary each return code 0 and every spy records zero calls (T13, CTO-1)', async () => {
      const results = [];
      for (const sub of READ_SUBCOMMANDS) {
        assert.ok(Array.isArray(RUNS[sub]) && RUNS[sub].length > 0, 'a run is defined for ' + sub);
        for (const args of RUNS[sub]) {
          const res = await script.run(args);
          if (res.code === 0) covered.add(sub);
          results.push({ args: args.slice(0, 1).concat(args.slice(-2)), code: res.code, reason: res.json && res.json.reason });
        }
      }
      assert.ok(results.every((r) => r.code === 0), 'every run returns code 0: ' + JSON.stringify(results));
      assert.equal(spyLog.length, 0, 'spy calls during the subcommands:\n' + callsSummary());
    });

    await leg('P2 control: the canary reached the subcommands (topic in render, source in sources)', async () => {
      const r = await script.run(['render', '--record', recordFile]);
      assert.ok(r.json && typeof r.json.markdown === 'string' && r.json.markdown.indexOf(CANARY) !== -1, 'render holds the canary topic');
      const s = await script.run(['sources', '--room', room, '--files', 'research/absence-log.md']);
      assert.deepEqual(s.json.room_sources, [{ node_id: 'research/absence-log', label: 'research/absence-log.md' }]);
      assert.ok(fs.readFileSync(srcFile, 'utf8').indexOf(CANARY) !== -1, 'the source file holds the canary');
      assert.equal(spyLog.length, 0, 'spy calls during the control runs:\n' + callsSummary());
    });

    await leg('P4 a full in-process flow ending in file makes zero spied calls; the canary is in the filed artifact and in no spy argument (T13, CTO-1)', async () => {
      const gateModule = require(path.join(REPO, 'lib', 'mcp', 'tools', 'gate.cjs'));
      const { writeRegistry } = require(path.join(__dirname, 'helpers', 'fixture-room-369.cjs'));
      const { writeSessionBinding } = require(path.join(REPO, 'lib', 'core', 'session-binding.cjs'));
      const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
      const op = require(path.join(REPO, 'lib', 'core', 'opportunity-pyramid.cjs'));
      writeRegistry(process.env.MINDRIAN_ROOMS_HOME, [{ slug: 'opp-p8-408', abs_path: room }], 'opp-p8-408');
      const sid = 'sess-408-p4';
      writeSessionBinding(sid, { bound: ['opp-p8-408'], primary: 'opp-p8-408', sticky: false }, { home: process.env.MINDRIAN_ROOMS_HOME });
      const captured = new Map();
      gateModule.register({
        registerTool: (name, _config, handler) => captured.set(name, handler),
        server: { getClientCapabilities: () => ({}) },
      }, { fallbackRoomDir: room });
      const call = async (tool, input) => {
        const raw = await captured.get(tool)(input, { sessionId: sid });
        return JSON.parse(raw.content[0].text);
      };
      spyLog.length = 0;

      const s = await script.run(['sources', '--room', room, '--files', 'research/absence-log.md']);
      assert.equal(s.code, 0);
      const c = await script.run(['check', '--record', recordFile]);
      assert.equal(c.code, 0);
      assert.equal(c.json.cards_needed, 2);
      const card1 = await script.run(['card', '--record', recordFile, '--card', '1', '--attempt', '1']);
      const r1 = await call('gate_render', card1.json.gate_render);
      assert.equal(r1.ok, true, JSON.stringify(r1).slice(0, 200));
      const cand1 = card1.json.gate_render.options[0].id;
      const a1 = await call('gate_answer', { gate_id: card1.json.gate_render.gate_id, chosen: [cand1, 'pyramid-only'], verdict: 'approve' });
      assert.equal(a1.ok, true, JSON.stringify(a1).slice(0, 200));
      await new Promise((r) => setTimeout(r, 5));
      const card2 = await script.run(['card', '--record', recordFile, '--card', '2', '--attempt', '1']);
      const r2 = await call('gate_render', card2.json.gate_render);
      assert.equal(r2.ok, true);
      const cand3 = card2.json.gate_render.options[0].id;
      const a2 = await call('gate_answer', { gate_id: card2.json.gate_render.gate_id, chosen: [cand3], verdict: 'approve' });
      assert.equal(a2.ok, true);
      const f = await script.run(['file', '--room', room, '--record', recordFile,
        '--gate', card1.json.gate_render.gate_id, '--gate', card2.json.gate_render.gate_id]);
      assert.equal(f.code, 0, 'file: ' + JSON.stringify(f.json).slice(0, 400));
      covered.add('file');
      assert.equal(f.json.candidates.length, 2);
      assert.ok(f.json.candidates.every((x) => x.review_status === 'proposed' && x.lifecycle === 'candidate'));
      const filed = fs.readFileSync(path.join(room, op.identity(record).rel_path), 'utf8');
      assert.ok(filed.indexOf(CANARY) !== -1, 'the canary is in the filed artifact');
      const ro = navigation.openRoomDbReadOnlyForCaller(room);
      try {
        const n = ro.prepare("SELECT COUNT(*) AS n FROM nodes WHERE type = 'opportunity'").get().n;
        assert.equal(n, 2, 'two candidate nodes written');
      } finally {
        navigation.closeRoomDbForCaller(ro);
      }
      assert.equal(spyLog.length, 0, 'spy calls during the flow:\n' + callsSummary());
      assert.ok(spyLog.every((x) => x.args.indexOf(CANARY) === -1), 'no spy argument holds the canary');
    });

    await leg('P5 SUBCOMMANDS lists the five subcommands, each ran with code 0, and P1 scans the final script', async () => {
      assert.deepEqual(SUBCOMMANDS, ['sources', 'check', 'card', 'render', 'file']);
      assert.deepEqual(Array.from(covered).sort(), SUBCOMMANDS.slice().sort());
      assert.ok(STATIC_FILES.includes('scripts/opportunity-pyramid-run.cjs'));
      const src = fs.readFileSync(path.join(REPO, 'scripts', 'opportunity-pyramid-run.cjs'), 'utf8');
      assert.ok(src.indexOf("case 'file':") !== -1 && src.indexOf('opportunity_pyramid_filed:') !== -1, 'P1 read the script with the file step');
    });
  } finally {
    restoreAll();
  }

  await leg('P3 every spied function is restored: globalThis.fetch and each wrapped function are the originals', async () => {
    assert.equal(restores.length, 0);
    assert.ok(originals.length >= 40, 'wrapped functions: ' + originals.length);
    assert.equal(globalThis.fetch, origFetch);
    const notRestored = originals.filter((o) => o.obj[o.key] !== o.orig).map((o) => o.label);
    assert.deepEqual(notRestored, []);
  });

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  console.log('passed=' + passed + ' failed=' + failed);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  restoreAll();
  console.log('FAIL main ' + (err && err.stack ? err.stack : String(err)));
  process.exit(1);
});
