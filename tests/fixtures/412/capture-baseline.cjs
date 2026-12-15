#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 08 (JOBK-08 no-job half, L10): one-time capture of the tools/call request bodies
 * of 8 unscoped Brain reads, from the code at commit 0ac2c2c81.
 *
 * Not a test file. Run by hand once:
 *   node tests/fixtures/412/capture-baseline.cjs
 *
 * Steps:
 *  1. Extract `git archive 0ac2c2c81 lib data scripts package.json` into a temp folder and link the
 *     repo node_modules into it, so the captured bytes come from the old code path only (plans 02 and
 *     05 cannot leak into the baseline).
 *  2. Isolate HOME and the rooms home; no room is bound.
 *  3. Start the shared capture server, set MINDRIAN_BRAIN_URL to it, then require the archive copy of
 *     lib/core/brain-client.cjs (ordering contract of tests/helpers/brain-capture-server.cjs).
 *  4. Wrap globalThis.fetch to record the exact body string of every tools/call request.
 *  5. Make the CALLS below and write tests/fixtures/412/baseline-requests.json as
 *     { _base, <tool>: <body string> } (tools/call requests only, no session init).
 *
 * The CALLS list is exported, so tests/test-412-byte-identity.cjs makes the same calls at HEAD.
 * Fixtures are invented. No em-dashes.
 */

const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const BASE = '0ac2c2c81';
const REPO = path.resolve(__dirname, '..', '..', '..');
const OUT = path.join(__dirname, 'baseline-requests.json');

// B1: the three job-bearing reads. B2: 5 other tools (normalize_framework_name is the executor's
// pick from TYPED_READ_TOOLS).
const CALLS = [
  { key: 'recommend_chain', run: (bc) => bc.recommendChain('IllDefined', 6) },
  { key: 'commands_for_problem_type', run: (bc) => bc.callTool('commands_for_problem_type', { problem_type: 'IllDefined' }) },
  { key: 'find_frameworks_for_problem_type', run: (bc) => bc.callTool('find_frameworks_for_problem_type', { problem_type: 'IllDefined' }) },
  { key: 'theo_health', run: (bc) => bc.callTool('theo_health', {}) },
  { key: 'vocabulary_snapshot', run: (bc) => bc.callTool('vocabulary_snapshot', {}) },
  { key: 'method_recipe', run: (bc) => bc.callTool('method_recipe', { recipe_id: 'file-a-source' }) },
  { key: 'brain_ask', run: (bc) => bc.callTool('brain_ask', { question: 'how do I validate a problem worth solving' }) },
  { key: 'normalize_framework_name', run: (bc) => bc.callTool('normalize_framework_name', { raw: 'Reverse Salient' }) },
];

// Record the body string of every tools/call request sent through globalThis.fetch.
// Returns { bodies, inits, restore }.
function recordFetch() {
  const original = globalThis.fetch;
  const rec = { bodies: [], inits: 0 };
  globalThis.fetch = function (url, init) {
    try {
      const body = init && typeof init.body === 'string' ? init.body : null;
      if (body !== null) {
        const m = JSON.parse(body).method;
        if (m === 'tools/call') rec.bodies.push(body);
        else if (m === 'initialize') rec.inits += 1;
      }
    } catch (_e) { /* not JSON: not recorded */ }
    return original.apply(this, arguments);
  };
  rec.restore = () => { globalThis.fetch = original; };
  return rec;
}

async function main() {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-baseline-'));
  const HOME = path.join(TMP, 'home');
  const ROOMS = path.join(TMP, 'rooms');
  const SRC = path.join(TMP, 'src');
  fs.mkdirSync(HOME);
  fs.mkdirSync(ROOMS);
  fs.mkdirSync(SRC);
  process.env.HOME = HOME;
  process.env.USERPROFILE = HOME;
  process.env.MINDRIAN_ROOMS_HOME = ROOMS;
  delete process.env.CLAUDE_ACTIVE_ROOM;
  delete process.env.CLAUDE_CODE_SESSION_ID;
  delete process.env.MINDRIAN_BRAIN_SHAPE;
  delete process.env.MINDRIAN_MEANING_DIRECTIVE;

  // (1) The archive copy of the base commit.
  const tar = cp.spawnSync('bash', ['-c', 'git archive ' + BASE + ' lib data scripts package.json | tar -x -C "$1"', '_', SRC], { cwd: REPO, encoding: 'utf8' });
  if (tar.status !== 0) throw new Error('git archive failed: ' + tar.stderr);
  fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(SRC, 'node_modules'), 'dir');

  // (3) Capture server first, then the archive brain-client.
  const capture = require(path.join(REPO, 'tests', 'helpers', 'brain-capture-server.cjs'));
  const started = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = started.url;
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-412-capture-key';
  const bcPath = path.join(SRC, 'lib', 'core', 'brain-client.cjs');
  delete require.cache[bcPath];
  const bc = require(bcPath);

  const out = { _base: BASE };
  try {
    for (const c of CALLS) {
      const rec = recordFetch();
      try {
        await c.run(bc);
      } finally {
        rec.restore();
      }
      if (rec.bodies.length !== 1) throw new Error(c.key + ': expected 1 tools/call body, got ' + rec.bodies.length);
      out[c.key] = rec.bodies[0];
    }
  } finally {
    await capture.stopCaptureServer(started.server);
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  console.log('wrote ' + path.relative(REPO, OUT) + ' (' + (Object.keys(out).length - 1) + ' bodies, base ' + BASE + ')');
}

module.exports = { BASE, CALLS, recordFetch };

if (require.main === module) {
  main().then(() => process.exit(0), (e) => { console.error(e && e.stack || e); process.exit(1); });
}
