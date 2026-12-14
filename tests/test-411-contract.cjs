#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), design 3.2, 9.2 and 10: the live contract replay (MEAN-18).
 *
 * Replays the 3 live fixtures of design 10, captured by hand from a local Theo with the hybrid flag on:
 *   tests/fixtures/411/live-confident.json, live-unsure.json, live-fallback.json
 * Each file is {question, captured_at, theo_build_stamp, reply}; reply is the parsed JSON of the brain_ask tool
 * result text (plan 411-02, A4).
 *
 * Each present file runs through bc._test._composeTheoAsk (deps depsChain2, opts {rung: 'IllDefined',
 * meaningDirective: true}) and through the real brain_ask shim over stdio with MINDRIAN_BRAIN_URL at the shared
 * capture server (tests/helpers/brain-capture-server.cjs). No byte goes to a real Brain.
 *
 * Checks on both outputs:
 *   confident: grounding.meaning.search_mode 'hybrid' and pick.confident true.
 *   unsure:    grounding.meaning.pick with confident false.
 *   fallback:  grounding.meaning deep-equals {search_mode: 'lexical'}.
 *   every block: keys within [search_mode, pick, choices, next_methods]; names at most 128 characters; choices 2 or
 *   3 items when present; next_methods 1 to 5 items when present; JSON at most 1,700 bytes; none of the 8 hybrid
 *   keys of design 6 at the top level.
 *
 * Exit codes (plan 411-02, A5): 1 when a present fixture fails a check; else 77 (SKIPPED) when 1 or more of the 3
 * files is absent, with "SKIPPED: live fixture absent: NAME" for each; else 0. So a partial set never gives a PASS.
 *
 * Optional argument: a folder that holds the live fixtures (default tests/fixtures/411). Used only to check this
 * script on invented copies.
 *
 * A plain CJS script (not node:test), so it can exit 77. No em-dashes.
 */

const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const SHIM = path.join(REPO, 'scripts', 'mindrian-brain-mcp-client.cjs');
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const FIXTURE_DIR = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, 'fixtures', '411');

const LIVE = [
  { file: 'live-confident.json', kind: 'confident' },
  { file: 'live-unsure.json', kind: 'unsure' },
  { file: 'live-fallback.json', kind: 'fallback' },
];
const HYBRID_KEYS = ['encoder', 'vector_unavailable', 'fusion', 'candidates', 'neighbours', 'neighbours_status', 'query_truncated', 'encoder_coverage'];
const BLOCK_KEYS = ['search_mode', 'pick', 'choices', 'next_methods'];
const NAME_MAX = 128;
const BLOCK_MAX_BYTES = 1700;
const BRAIN_KEY = 'synthetic-411-contract-key';

const has = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function sse(payload) {
  return 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } }) + '\n';
}
const ERR_BODY = 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, error: { code: -32602, message: 'Unknown tool' } }) + '\n';

// ---- checks -----------------------------------------------------------------------------------------------------

function checkName(n, label) {
  assert.ok(typeof n === 'string' && n.length >= 1 && n.length <= NAME_MAX, label + ' name is 1 to 128 characters: ' + JSON.stringify(n));
}

// Design 3.2 on one envelope; throws on the first failed check.
function checkShape(env, label) {
  assert.ok(isObj(env), label + ': the output is an object');
  for (const k of HYBRID_KEYS) assert.ok(!has(env, k), label + ': top-level hybrid key ' + k + ' is absent');
  const block = env.grounding && env.grounding.meaning;
  assert.ok(isObj(block), label + ': grounding.meaning is an object: ' + JSON.stringify(block));
  for (const k of Object.keys(block)) assert.ok(BLOCK_KEYS.indexOf(k) !== -1, label + ': grounding.meaning key ' + k + ' is allowed');
  if (isObj(block.pick)) checkName(block.pick.name, label + ' pick');
  if (has(block, 'choices')) {
    assert.ok(Array.isArray(block.choices) && block.choices.length >= 2 && block.choices.length <= 3, label + ': choices has 2 or 3 items');
    for (const c of block.choices) checkName(c && c.name, label + ' choice');
  }
  if (has(block, 'next_methods')) {
    assert.ok(Array.isArray(block.next_methods) && block.next_methods.length >= 1 && block.next_methods.length <= 5, label + ': next_methods has 1 to 5 items');
    for (const n of block.next_methods) checkName(n, label + ' next method');
  }
  const bytes = Buffer.byteLength(JSON.stringify(block), 'utf8');
  assert.ok(bytes <= BLOCK_MAX_BYTES, label + ': grounding.meaning is ' + bytes + ' bytes, at most ' + BLOCK_MAX_BYTES);
  return block;
}

function checkKind(env, kind, label) {
  const block = checkShape(env, label);
  if (kind === 'confident') {
    assert.equal(block.search_mode, 'hybrid', label + ': search_mode hybrid');
    assert.ok(isObj(block.pick) && block.pick.confident === true, label + ': pick.confident true: ' + JSON.stringify(block.pick));
  } else if (kind === 'unsure') {
    assert.ok(isObj(block.pick) && block.pick.confident === false, label + ': pick with confident false: ' + JSON.stringify(block.pick));
  } else {
    assert.deepEqual(block, { search_mode: 'lexical' }, label + ': fallback block');
  }
}

function readFixture(p) {
  const doc = JSON.parse(fs.readFileSync(p, 'utf8'));
  assert.ok(isObj(doc), 'the fixture is an object');
  assert.ok(typeof doc.question === 'string' && doc.question.length > 0, 'the fixture has a question');
  assert.ok(typeof doc.captured_at === 'string', 'the fixture has captured_at');
  assert.ok(has(doc, 'theo_build_stamp'), 'the fixture has theo_build_stamp');
  assert.ok(isObj(doc.reply), 'the fixture reply is an object');
  return doc;
}

// ---- the shim over stdio (the harness of tests/test-411-shim.cjs S1) -------------------------------------------

function spawnShim(url, home, rooms) {
  const env = {
    HOME: home,
    USERPROFILE: home,
    PATH: process.env.PATH || '',
    MINDRIAN_BRAIN_URL: url,
    MINDRIAN_BRAIN_KEY: BRAIN_KEY,
    MINDRIAN_ROOMS_HOME: rooms,
  };
  const proc = cp.spawn(process.execPath, [SHIM], { stdio: ['pipe', 'pipe', 'pipe'], env, cwd: REPO });
  let buf = '';
  let errBuf = '';
  const pending = new Map();
  let nextId = 1;
  proc.stdout.on('data', (c) => {
    buf += c.toString('utf8');
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let obj;
      try { obj = JSON.parse(line); } catch (_e) { continue; }
      if (obj && pending.has(obj.id)) { const p = pending.get(obj.id); pending.delete(obj.id); clearTimeout(p.t); p.resolve(obj); }
    }
  });
  proc.stderr.on('data', (c) => { errBuf += c.toString('utf8'); });
  function request(method, params) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { pending.delete(id); reject(new Error('timeout ' + method + '; stderr: ' + errBuf.slice(-400))); }, 30000);
      pending.set(id, { resolve, reject, t });
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }
  async function init() {
    await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test-411-contract', version: '1.0.0' } });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  }
  return { proc, request, init };
}

// ---- main -------------------------------------------------------------------------------------------------------

async function main() {
  const present = [];
  const absent = [];
  for (const l of LIVE) {
    const p = path.join(FIXTURE_DIR, l.file);
    if (fs.existsSync(p)) present.push(Object.assign({ path: p }, l));
    else absent.push(l.file);
  }

  let failed = 0;
  if (present.length > 0) {
    // Isolate HOME and the rooms home before any plugin module loads.
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-contract-'));
    const home = path.join(tmp, 'home');
    const rooms = path.join(tmp, 'rooms');
    fs.mkdirSync(home);
    fs.mkdirSync(rooms);
    process.env.HOME = home;
    process.env.USERPROFILE = home;
    process.env.MINDRIAN_ROOMS_HOME = rooms;
    delete process.env.CLAUDE_ACTIVE_ROOM;
    delete process.env.CLAUDE_CODE_SESSION_ID;
    delete process.env.MINDRIAN_BRAIN_SHAPE;
    delete process.env.MINDRIAN_MEANING_DIRECTIVE;

    const capture = require('./helpers/brain-capture-server.cjs');
    const F = require('./fixtures/411/fixtures.cjs');
    const started = await capture.startCaptureServer();
    process.env.MINDRIAN_BRAIN_URL = started.url;
    process.env.MINDRIAN_BRAIN_KEY = BRAIN_KEY;
    delete require.cache[BRAIN_CLIENT_PATH];
    const bc = require(BRAIN_CLIENT_PATH);

    const setReplies = (reply) => {
      capture.resetCaptured();
      capture.resetToolScript();
      capture.resetToolList();
      capture.setToolReplies({
        brain_ask: { body: sse(reply) },
        recommend_chain: { body: sse(F.CHAIN_2) },
        brain_query: { body: sse({ records: F.COMMAND_RECORDS }) },
        theo_health: { body: sse({ ok: true }) },
        method_claims: { body: ERR_BODY },
        method_biases: { body: ERR_BODY },
        method_recipe: { body: ERR_BODY },
      });
    };

    setReplies({ answer_mode: 'structured_rows', rows: [] });
    const shim = spawnShim(started.url, home, rooms);
    try {
      await shim.init();
      await wait(300); // the shim's start-up pre-warm lands before the first replay
      for (const l of present) {
        try {
          const doc = readFixture(l.path);
          const composed = await bc._test._composeTheoAsk(
            JSON.parse(JSON.stringify(doc.reply)), doc.question, F.depsChain2(), { rung: 'IllDefined', meaningDirective: true },
          );
          checkKind(composed, l.kind, l.file + ' (compose)');
          setReplies(doc.reply);
          const resp = await shim.request('tools/call', { name: 'brain_ask', arguments: { question: doc.question } });
          const content = resp && resp.result && resp.result.content && resp.result.content[0];
          assert.ok(content && content.type === 'text', l.file + ' (shim): the tool output is one text item');
          checkKind(JSON.parse(content.text), l.kind, l.file + ' (shim)');
          process.stdout.write('ok   ' + l.file + ' (' + l.kind + ')\n');
        } catch (e) {
          failed += 1;
          process.stdout.write('FAIL ' + l.file + ' (' + l.kind + '): ' + String(e && e.message ? e.message : e).split('\n')[0] + '\n');
        }
      }
    } finally {
      try { shim.proc.kill('SIGKILL'); } catch (_e) { /* gone */ }
      await capture.stopCaptureServer(started.server);
      try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
    }
  }

  for (const name of absent) process.stdout.write('SKIPPED: live fixture absent: ' + name + '\n');
  if (failed > 0) {
    process.stdout.write('test-411-contract: FAIL (' + failed + ' of ' + present.length + ' present fixtures)\n');
    return 1;
  }
  if (absent.length > 0) {
    process.stdout.write('test-411-contract: SKIPPED (' + absent.length + ' of ' + LIVE.length + ' live fixtures absent)\n');
    return 77;
  }
  process.stdout.write('test-411-contract: PASS (' + present.length + ' live fixtures)\n');
  return 0;
}

main().then((code) => process.exit(code), (e) => {
  process.stdout.write('FATAL ' + (e && e.stack ? e.stack : e) + '\n');
  process.exit(1);
});
