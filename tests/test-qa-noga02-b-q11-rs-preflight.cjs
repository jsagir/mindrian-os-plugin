#!/usr/bin/env node
'use strict';
/*
 * QA noga02 Lane B, Q-11: the reverse-salient run had no preflight. A missing
 * Python, a missing Python package or a missing embedding package showed up
 * only as a crash tail (python backend) or as a silent identity fallback (cjs
 * backend, where the "semantic" leg then measures nothing).
 *
 * Root cause: runRsEngine (lib/agents/reverse-salient-agent.cjs) spawned
 * scripts/rs-engine.py or ran rs-engine.cjs directly, and checked nothing first.
 *
 * Legs:
 *   F1 cjs backend, embedding package absent: preflight names it, says what the
 *      run loses, gives the fix, and says no GPU is needed.
 *   F2 cjs backend, embedding package present: ok, nothing missing.
 *   F3 python backend, the interpreter is absent: not ok, names Python.
 *   F4 python backend, numpy absent (stub interpreter): not ok, names numpy;
 *      sentence-transformers absent is listed as optional.
 *   F5 runRsEngine with the python backend and no interpreter refuses before it
 *      spawns anything: reason rs_engine_preflight_failed, missing names Python.
 *   F6 the CLI door `node lib/core/rs-engine.cjs --preflight` prints JSON and
 *      exits 0 when ok.
 *   F7 no dash characters in any preflight message.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const rsEngine = require(path.join(ROOT, 'lib/core/rs-engine.cjs'));
const agent = require(path.join(ROOT, 'lib/agents/reverse-salient-agent.cjs'));

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-noga02-q11-'));
function stubPython(report) {
  // A fake interpreter that answers the import probe with a fixed report.
  const p = path.join(TMP, 'python-stub-' + Object.keys(report).filter(function (k) { return !report[k]; }).join('-'));
  fs.writeFileSync(p, '#!/bin/sh\necho \'' + JSON.stringify(report) + '\'\n');
  fs.chmodSync(p, 0o755);
  return p;
}
const NO_PY = path.join(TMP, 'no-such-python');

const results = [];
async function leg(name, fn) {
  let res;
  try { res = await fn(); } catch (e) { res = 'threw ' + ((e && e.stack) || e); }
  results.push([name, res === true, res]);
}
const allText = [];

(async function main() {
  await leg('F1 cjs, embedding package absent: named, effect, fix, no GPU', async function () {
    const r = rsEngine.preflight({ backend: 'cjs', depInstalled: function () { return { installed: false }; } });
    allText.push(r.message);
    const miss = r.missing.map(function (m) { return m.name; }).join(' ');
    if (miss.indexOf('@huggingface/transformers') === -1) return 'embedding package not named: ' + JSON.stringify(r.missing);
    if (!/\/mos:eureka enable/.test(r.message)) return 'fix not given: ' + r.message;
    if (!/word overlap|identity/i.test(r.message)) return 'effect not said: ' + r.message;
    if (!/No GPU/i.test(r.message)) return 'GPU line missing: ' + r.message;
    return true;
  });

  await leg('F2 cjs, embedding package present: ok', async function () {
    const r = rsEngine.preflight({ backend: 'cjs', depInstalled: function () { return { installed: true }; } });
    allText.push(r.message);
    if (r.ok !== true || r.missing.length !== 0) return JSON.stringify(r);
    return true;
  });

  await leg('F3 python backend, no interpreter: not ok, names Python', async function () {
    const r = rsEngine.preflight({ backend: 'python', python: NO_PY });
    allText.push(r.message);
    if (r.ok !== false) return 'ok was ' + r.ok;
    if (!r.missing.some(function (m) { return /python/i.test(m.name) && m.required; })) return JSON.stringify(r.missing);
    return true;
  });

  await leg('F4 python backend, numpy absent: names numpy, optional sentence-transformers', async function () {
    const py = stubPython({ numpy: false, requests: true, sentence_transformers: false });
    const r = rsEngine.preflight({ backend: 'python', python: py });
    allText.push(r.message);
    if (r.ok !== false) return 'ok was ' + r.ok;
    const np = r.missing.filter(function (m) { return m.name === 'numpy'; })[0];
    if (!np || np.required !== true) return 'numpy not named as required ' + JSON.stringify(r.missing);
    const st = r.missing.filter(function (m) { return m.name === 'sentence-transformers'; })[0];
    if (!st || st.required !== false) return 'sentence-transformers not optional ' + JSON.stringify(r.missing);
    if (!/pip install/.test(r.message)) return 'no install line: ' + r.message;
    return true;
  });

  await leg('F5 runRsEngine refuses before spawning when Python is absent', async function () {
    const prevB = process.env.MINDRIAN_RS_BACKEND; const prevP = process.env.MINDRIAN_PYTHON;
    process.env.MINDRIAN_RS_BACKEND = 'python'; process.env.MINDRIAN_PYTHON = NO_PY;
    try {
      const room = fs.mkdtempSync(path.join(TMP, 'room-'));
      const r = await agent.runRsEngine({ roomDir: room });
      if (r.ok !== false || r.reason !== 'rs_engine_preflight_failed') return JSON.stringify(r).slice(0, 400);
      if (!Array.isArray(r.missing) || !r.missing.some(function (m) { return /python/i.test(m.name); })) return 'missing ' + JSON.stringify(r.missing);
      if (fs.existsSync(path.join(room, '.rs-engine-results.json'))) return 'the engine ran anyway';
      return true;
    } finally {
      if (prevB === undefined) delete process.env.MINDRIAN_RS_BACKEND; else process.env.MINDRIAN_RS_BACKEND = prevB;
      if (prevP === undefined) delete process.env.MINDRIAN_PYTHON; else process.env.MINDRIAN_PYTHON = prevP;
    }
  });

  await leg('F6 the CLI door prints JSON', async function () {
    const py = stubPython({ numpy: true, requests: true, sentence_transformers: true });
    const r = spawnSync(process.execPath, [path.join(ROOT, 'lib/core/rs-engine.cjs'), '--preflight', '--backend', 'python'], { env: Object.assign({}, process.env, { MINDRIAN_PYTHON: py }), encoding: 'utf8' });
    if (r.status !== 0) return 'exit ' + r.status + ' ' + r.stderr;
    let j;
    try { j = JSON.parse(r.stdout); } catch (_e) { return 'not JSON: ' + r.stdout.slice(0, 200); }
    if (j.ok !== true || j.backend !== 'python') return JSON.stringify(j);
    return true;
  });

  await leg('F7 no dash characters in the messages', async function () {
    const bad = allText.filter(function (t) { return /[\u2013\u2014]/.test(String(t)); });
    return bad.length === 0 ? true : 'dash in ' + bad[0];
  });

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  let failed = 0;
  for (const [name, ok, res] of results) {
    process.stdout.write((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' :: ' + String(res).slice(0, 600)) + '\n');
    if (!ok) failed += 1;
  }
  process.stdout.write('\nqa-noga02 Q-11 rs preflight: ' + (results.length - failed) + '/' + results.length + ' passed\n');
  process.exit(failed === 0 ? 0 : 1);
})();
