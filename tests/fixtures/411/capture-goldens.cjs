#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (design 9.1): one-time capture of the 9 base goldens of today's brain_ask envelope.
 *
 * Not a test file. Run by hand once, at base 272d8dbdb, before any 411 code change:
 *   node tests/fixtures/411/capture-goldens.cjs
 *
 * Guards:
 *  - Base guard: the run refuses (exit 1) when lib/core/brain-client.cjs, lib/brain/method-context-reader.cjs,
 *    lib/core/directive-envelope.cjs or scripts/mindrian-brain-mcp-client.cjs differs from 272d8dbdb.
 *    So a golden can never come from changed code (threat T-411-02).
 *  - Determinism: every seam runs twice; a value that differs between the runs stops the capture with no write.
 *
 * Seams (fixtures in tests/fixtures/411/fixtures.cjs, all invented):
 *  compose-chunk, compose-named, compose-alias, compose-shaped, compose-catch, compose-unreachable
 *    through bc._test._composeTheoAsk(payload, QUESTION, deps, opts);
 *  ask-incumbent, ask-lexical through bc.ask(QUESTION) against tests/helpers/brain-capture-server.cjs;
 *  shim-lexical through the brain_ask MCP tool of scripts/mindrian-brain-mcp-client.cjs over stdio.
 *
 * Golden format (plan 411-01, A7): JSON.stringify(value, null, 2) plus one final newline.
 * HOME, USERPROFILE and MINDRIAN_ROOMS_HOME point at a temp folder; no real room is read (T-411-03).
 * No em-dashes.
 */

const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HERE = __dirname;
const REPO = path.resolve(HERE, '..', '..', '..');
const BASE = '272d8dbdb';
const GUARDED = [
  'lib/core/brain-client.cjs',
  'lib/brain/method-context-reader.cjs',
  'lib/core/directive-envelope.cjs',
  'scripts/mindrian-brain-mcp-client.cjs',
];

// (1) Base guard.
const diff = cp.spawnSync('git', ['diff', '--quiet', BASE, '--'].concat(GUARDED), { cwd: REPO, encoding: 'utf8' });
if (diff.status !== 0) {
  console.error('capture refused: 411 code differs from base ' + BASE);
  process.exit(1);
}

// (2) Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-capture-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_BRAIN_SHAPE;
delete process.env.MINDRIAN_MEANING_DIRECTIVE;

const F = require('./fixtures.cjs');
const capture = require(path.join(REPO, 'tests', 'helpers', 'brain-capture-server.cjs'));
const BRAIN_CLIENT_PATH = path.join(REPO, 'lib', 'core', 'brain-client.cjs');
const SHIM = path.join(REPO, 'scripts', 'mindrian-brain-mcp-client.cjs');
const BRAIN_KEY = 'synthetic-411-capture-key';

const NAMES = [
  'compose-chunk',
  'compose-named',
  'compose-alias',
  'compose-shaped',
  'compose-catch',
  'compose-unreachable',
  'ask-incumbent',
  'ask-lexical',
  'shim-lexical',
];

function sse(payload) {
  return 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } }) + '\n';
}
// The error reply of tests/test-tr-shim.cjs: every method read ends at once.
const ERR_BODY = 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, error: { code: -32602, message: 'Unknown tool' } }) + '\n';

function setReplies(brainAskReply) {
  capture.resetCaptured();
  capture.resetToolScript();
  // A tool list without the shape field: the wire is {question}.
  capture.resetToolList();
  capture.setToolReplies({
    brain_ask: { body: sse(brainAskReply) },
    recommend_chain: { body: sse(F.CHAIN_2) },
    brain_query: { body: sse({ records: F.COMMAND_RECORDS }) },
    theo_health: { body: sse({ ok: true }) },
    method_claims: { body: ERR_BODY },
    method_biases: { body: ERR_BODY },
    method_recipe: { body: ERR_BODY },
  });
}

async function shimAsk(url) {
  const { Client } = require(require.resolve('@modelcontextprotocol/client', { paths: [REPO] }));
  const { StdioClientTransport } = require(require.resolve('@modelcontextprotocol/client/stdio', { paths: [REPO] }));
  const env = {
    HOME: HOME,
    USERPROFILE: HOME,
    PATH: process.env.PATH || '',
    MINDRIAN_BRAIN_URL: url,
    MINDRIAN_BRAIN_KEY: BRAIN_KEY,
    MINDRIAN_ROOMS_HOME: ROOMS,
  };
  const transport = new StdioClientTransport({ command: process.execPath, args: [SHIM], env: env, stderr: 'pipe', cwd: REPO });
  const client = new Client({ name: 'capture-411-goldens', version: '1.0.0' }, { capabilities: {} });
  try {
    await client.connect(transport);
    const resp = await client.callTool({ name: 'brain_ask', arguments: { question: F.QUESTION } });
    const content = resp && resp.content && resp.content[0];
    assert.ok(content && content.type === 'text', 'shim-lexical: the tool output is one text item');
    return JSON.parse(content.text);
  } finally {
    try { await client.close(); } catch (_e) { /* best-effort teardown */ }
  }
}

async function runOnce(bc, url) {
  const out = {};
  const compose = (payload, deps, opts) => bc._test._composeTheoAsk(payload, F.QUESTION, deps, opts);
  // (4) Compose seams.
  out['compose-chunk'] = await compose(F.chunkPayload(), F.depsChain2(), { rung: 'IllDefined' });
  out['compose-named'] = await compose(F.namedPayload(), F.depsChain2(), { rung: 'IllDefined' });
  out['compose-alias'] = await compose(F.aliasPayload(), F.depsChain2(), { rung: 'IllDefined' });
  out['compose-shaped'] = await compose(F.shapedPayload(), F.depsChain2(), {
    rung: 'IllDefined', shape: F.SHAPE_FIXTURE, shapeOnWire: true, shapeSource: 'room', lexiconScope: 'session',
  });
  out['compose-catch'] = await compose(F.chunkPayload(), F.depsCatch(), { rung: 'IllDefined' });
  out['compose-unreachable'] = await compose(F.chunkPayload(), F.depsUnreachable(), { rung: 'IllDefined' });
  // (5) ask seams.
  setReplies(F.INCUMBENT_REPLY);
  out['ask-incumbent'] = await bc.ask(F.QUESTION);
  setReplies(F.namedPayload());
  out['ask-lexical'] = await bc.ask(F.QUESTION);
  // (6) The shim over stdio, same replies as ask-lexical.
  setReplies(F.namedPayload());
  out['shim-lexical'] = await shimAsk(url);
  return out;
}

async function main() {
  // (3) Capture server first, then a fresh brain-client (the ordering contract of the capture server).
  const started = await capture.startCaptureServer();
  let code = 0;
  try {
    process.env.MINDRIAN_BRAIN_URL = started.url;
    process.env.MINDRIAN_BRAIN_KEY = BRAIN_KEY;
    delete require.cache[BRAIN_CLIENT_PATH];
    const bc = require(BRAIN_CLIENT_PATH);

    // (7) Two runs; every value must give the same text.
    const a = await runOnce(bc, started.url);
    const b = await runOnce(bc, started.url);
    const texts = {};
    for (const name of NAMES) {
      const ta = JSON.stringify(a[name], null, 2);
      const tb = JSON.stringify(b[name], null, 2);
      if (ta === undefined || ta !== tb) {
        console.error('capture refused: golden ' + name + ' differs between two runs');
        code = 1;
      }
      texts[name] = ta;
    }
    if (code === 0) {
      // (8) Write the goldens.
      for (const name of NAMES) {
        fs.writeFileSync(path.join(HERE, 'golden-' + name + '.json'), texts[name] + '\n');
      }
      console.log('captured ' + NAMES.length + ' goldens at base ' + BASE);
    }
  } finally {
    await capture.stopCaptureServer(started.server);
    fs.rmSync(TMP, { recursive: true, force: true });
  }
  return code;
}

main().then((code) => process.exit(code), (err) => {
  console.error('capture failed: ' + (err && err.stack ? err.stack : String(err)));
  process.exit(1);
});
