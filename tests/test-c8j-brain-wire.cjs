#!/usr/bin/env node
'use strict';

/**
 * Quick 260819-c8j (WS-C1 + WS-D2) -- recommendChain() wrapper + the Part 8
 * belt at callTool().
 * ==========================================================================
 * Two loopback servers, no fetch mocking, per the 247-conformance precedent:
 *
 *   - tests/helpers/brain-capture-server.cjs (always-200, capture-only) for
 *     the arg-shape / alias-projection / pass-through / clamp / shape-gate /
 *     belt legs (1-3, 4, 5, 7).
 *   - a local mutable-status mock server, mirroring the established
 *     test-247-brain-client-403.cjs pattern (the precedent this suite reuses
 *     rather than reinvents), for the degradation leg (6: transport failure,
 *     403 passthrough, byte-identical success) and the no-key belt-regression
 *     leg (8).
 *
 * node --test, CJS, node:assert/strict + node:http only. No new deps.
 * No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const http = require('node:http');
const path = require('node:path');
const { test, before, after, beforeEach } = require('node:test');
const {
  startCaptureServer,
  captured,
  resetCaptured,
  stopCaptureServer,
} = require('./helpers/brain-capture-server.cjs');

const BRAIN_CLIENT_PATH = path.resolve(__dirname, '..', 'lib', 'core', 'brain-client.cjs');

// Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): the
// belt now sends a would-be refusal and writes a disclosure line. A temporary
// HOME keeps the line out of the real log (Leg 3, Leg 7 belt half).
const p8 = require('./helpers/part8-log-only.cjs');
const TMP_HOME = p8.isolateHome('c8j-brain-wire');

// key: string -> sets MINDRIAN_BRAIN_KEY to that value. undefined (the
// default) -> a real-looking test key. null -> deletes the env var entirely
// (used by Leg 8, the no-key belt-regression proof).
function freshBrainClient(url, key) {
  process.env.MINDRIAN_BRAIN_URL = url;
  if (key === null) {
    delete process.env.MINDRIAN_BRAIN_KEY;
  } else {
    process.env.MINDRIAN_BRAIN_KEY = key === undefined ? 'test-key-not-real' : key;
  }
  delete require.cache[BRAIN_CLIENT_PATH];
  return require(BRAIN_CLIENT_PATH);
}

// ---------------------------------------------------------------------------
// Group A: brain-capture-server.cjs (always 200, capture-only).
// ---------------------------------------------------------------------------
let captureServer;
let captureUrl;

before(async () => {
  const started = await startCaptureServer();
  captureServer = started.server;
  captureUrl = started.url;
});

after(async () => {
  await stopCaptureServer(captureServer);
});

beforeEach(() => {
  resetCaptured();
});

test('Leg 1: recommendChain arg shape is exactly {problem_type, max_steps}, canonical tool name', async () => {
  const brain = freshBrainClient(captureUrl);
  await brain.recommendChain('Undefined Problem');
  const call = captured[captured.length - 1];
  assert.ok(call, 'recommendChain must call the transport');
  assert.strictEqual(call.name, 'recommend_chain');
  assert.deepStrictEqual(Object.keys(call.arguments).sort(), ['max_steps', 'problem_type']);
  assert.strictEqual(call.arguments.problem_type, 'Undefined Problem');
  assert.strictEqual(call.arguments.max_steps, 6);
});

test('Leg 2: alias projection -- local sensor slugs project onto canonical Brain names', async () => {
  const brain = freshBrainClient(captureUrl);

  resetCaptured();
  await brain.recommendChain('undefined');
  assert.strictEqual(captured[captured.length - 1].arguments.problem_type, 'Undefined Problem');

  resetCaptured();
  await brain.recommendChain('wdp');
  assert.strictEqual(captured[captured.length - 1].arguments.problem_type, 'Well-Defined Problem');

  resetCaptured();
  await brain.recommendChain('idp');
  assert.strictEqual(captured[captured.length - 1].arguments.problem_type, 'Ill-Defined Problem');

  resetCaptured();
  await brain.recommendChain('ILL-DEFINED');
  assert.strictEqual(
    captured[captured.length - 1].arguments.problem_type,
    'Ill-Defined Problem',
    'alias matching is case-insensitive on the trimmed token'
  );
});

test('Leg 3: an unmapped but well-shaped token passes the shape gate; the Part 8 guard classifies it schema_invalid and it is sent and disclosed (log-only, 261215-q02)', async () => {
  // Phase 412 (design 5.1, JOBK-35): recommend_chain has an exact schema. An
  // off-enum problem_type (Theo matches nothing for it) classifies block with
  // class schema_invalid. Quick 261215-q02 (log-only): it was refused with 0
  // transport calls; it is now sent with the class disclosed and 1 line.
  const brain = freshBrainClient(captureUrl);
  resetCaptured();
  const out = await p8.newDisclosureLinesAsync(TMP_HOME, () => brain.recommendChain('adoption-capacity'));
  const result = out.result;
  assert.ok(!(result && result.error === 'egress_blocked'), 'log-only: no refusal, got ' + JSON.stringify(result));
  assert.strictEqual(result.egress_disclosure && result.egress_disclosure.egress_class, 'schema_invalid');
  assert.strictEqual(JSON.stringify(result.egress_disclosure).indexOf('adoption-capacity'), -1, 'the disclosure never echoes the value');
  assert.ok(captured.some((c) => c.name === 'recommend_chain'), 'log-only: the call reaches the wire');
  assert.strictEqual(out.lines.length, 1, 'exactly 1 disclosure line: ' + JSON.stringify(out.lines));
  assert.ok(/ calltool recommend_chain block schema_invalid \S+ proceeded$/.test(out.lines[0]), 'line: ' + out.lines[0]);
});

test('Leg 4: max_steps clamps to an integer in 1..6; absent/NaN/out-of-range -> 6', async () => {
  const brain = freshBrainClient(captureUrl);

  resetCaptured();
  await brain.recommendChain('Undefined Problem');
  assert.strictEqual(captured[captured.length - 1].arguments.max_steps, 6, 'absent -> 6');

  resetCaptured();
  await brain.recommendChain('Undefined Problem', 99);
  assert.strictEqual(captured[captured.length - 1].arguments.max_steps, 6, '99 -> 6');

  resetCaptured();
  await brain.recommendChain('Undefined Problem', 0);
  assert.strictEqual(captured[captured.length - 1].arguments.max_steps, 6, '0 -> 6');

  resetCaptured();
  await brain.recommendChain('Undefined Problem', 3);
  assert.strictEqual(captured[captured.length - 1].arguments.max_steps, 3, '3 -> 3');

  resetCaptured();
  await brain.recommendChain('Undefined Problem', NaN);
  assert.strictEqual(captured[captured.length - 1].arguments.max_steps, 6, 'NaN -> 6');
});

test('Leg 5: a prose/PII-shaped problem_type is refused locally with ZERO network calls', async () => {
  const brain = freshBrainClient(captureUrl);
  resetCaptured();

  const result = await brain.recommendChain('jane@startup.com sent this problem description');
  assert.deepStrictEqual(result, { error: 'invalid_problem_type', tool: 'recommend_chain' });
  assert.strictEqual(captured.length, 0, 'a shape-gate refusal must make zero transport calls');
});

test('Leg 7 (clean half): a clean generic-handle framework_name still reaches the wire unchanged', async () => {
  const brain = freshBrainClient(captureUrl);
  resetCaptured();
  const result = await brain.discoverStructure('SWOT Analysis');
  assert.notStrictEqual(result, null);
  const call = captured[captured.length - 1];
  assert.ok(call, 'a clean payload must still reach the transport');
  assert.strictEqual(call.name, 'discover_structure');
  assert.strictEqual(call.arguments.framework_name, 'SWOT Analysis');
});

test('Leg 7 (belt half): a CONTENT-SET forbidden-pattern payload is sent and disclosed by the belt (log-only, 261215-q02)', async () => {
  const brain = freshBrainClient(captureUrl);
  resetCaptured();
  // FORBIDDEN_PATTERNS (lib/core/cross-room-aggregator.cjs) includes an email
  // regex; discoverStructure wraps its arg as { framework_name: ... }, so this
  // payload hits the CONTENT-SET default-deny scan at the callTool belt.
  // Quick 261215-q02 (log-only): it was refused with 0 sockets; it is now
  // sent, and the disclosure keeps the class, the tool and a closed
  // lexicon_scope (plan 392-13), with 1 calltool line and no payload byte.
  const out = await p8.newDisclosureLinesAsync(TMP_HOME, () => brain.discoverStructure('leak@example.com'));
  const result = out.result;
  assert.ok(!(result && result.error === 'egress_blocked'), 'log-only: no refusal, got ' + JSON.stringify(result));
  const d = result.egress_disclosure;
  assert.ok(d && ['session', 'machine_global'].includes(d.lexicon_scope), 'lexicon_scope is a closed value: ' + JSON.stringify(d));
  assert.strictEqual(d.tool, 'discover_structure');
  assert.strictEqual(d.egress_class, 'content_set');
  assert.strictEqual(d.disposition, 'proceeded');
  assert.strictEqual(captured.length, 1, 'log-only: the belt sends the call');
  assert.strictEqual(out.lines.length, 1, 'exactly 1 disclosure line: ' + JSON.stringify(out.lines));
  assert.ok(/ calltool discover_structure block content_set none proceeded$/.test(out.lines[0]) && out.lines[0].indexOf('leak') === -1, 'line: ' + out.lines[0]);
});

// ---------------------------------------------------------------------------
// Group B: local mutable-status mock server (degradation legs + no-key belt
// regression). Mirrors the established test-247-brain-client-403.cjs pattern.
// ---------------------------------------------------------------------------
const state = {
  initMode: 'ok', // 'ok' | '401'
  toolMode: 'ok', // 'ok' | '403-json' | '500'
  toolResultPayload: { ok: true },
  lastToolCall: null,
};

function startMockServer() {
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      let parsed = null;
      try {
        parsed = JSON.parse(body);
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'bad_json' }));
        return;
      }

      if (parsed.method === 'initialize') {
        if (state.initMode === '401') {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'invalid key' }));
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        res.end(
          'data: ' +
            JSON.stringify({
              jsonrpc: '2.0',
              id: parsed.id,
              result: { protocolVersion: '2024-11-05', capabilities: {} },
            }) +
            '\n'
        );
        return;
      }

      if (parsed.method === 'tools/call') {
        state.lastToolCall = {
          name: parsed.params && parsed.params.name,
          arguments: (parsed.params && parsed.params.arguments) || {},
        };

        if (state.toolMode === '403-json') {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: {
                code: -32003,
                name: 'MoatViolation',
                message: 'MoatViolation: tool "' + state.lastToolCall.name + '" is not on the read allowlist',
              },
            })
          );
          return;
        }

        if (state.toolMode === '500') {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'internal_error' }));
          return;
        }

        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        res.end(
          'data: ' +
            JSON.stringify({
              jsonrpc: '2.0',
              id: parsed.id,
              result: {
                content: [{ type: 'text', text: JSON.stringify(state.toolResultPayload) }],
              },
            }) +
            '\n'
        );
        return;
      }

      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'unknown_method' }));
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port, url: 'http://127.0.0.1:' + port });
    });
  });
}

let mockServer;
let mockUrl;

before(async () => {
  const started = await startMockServer();
  mockServer = started.server;
  mockUrl = started.url;
});

after(async () => {
  await new Promise((resolve) => mockServer.close(resolve));
});

beforeEach(() => {
  state.initMode = 'ok';
  state.toolMode = 'ok';
  state.toolResultPayload = { ok: true };
  state.lastToolCall = null;
});

test('Leg 6a: transport failure (unreachable server) -> null, unchanged', async () => {
  const { server, port } = await startMockServer();
  await new Promise((resolve) => server.close(resolve));
  const brain = freshBrainClient('http://127.0.0.1:' + port);

  const result = await brain.recommendChain('Undefined Problem');
  assert.strictEqual(result, null, 'transport failure must return null, not a sentinel');
});

test('Leg 6b: HTTP 403 -> tier_denied sentinel passes through UNRESHAPED', async () => {
  const brain = freshBrainClient(mockUrl);
  state.toolMode = '403-json';

  const result = await brain.recommendChain('Undefined Problem');
  assert.notStrictEqual(result, null);
  assert.strictEqual(result.error, 'tier_denied');
  assert.strictEqual(result.tool, 'recommend_chain');
});

test('Leg 6c: a success payload is returned byte-identical (zero reshaping)', async () => {
  const brain = freshBrainClient(mockUrl);
  state.toolResultPayload = {
    tool: 'recommend_chain',
    backend: 'memgraph',
    grounded: true,
    problem_type: 'Undefined Problem',
    seed_candidates: ['Beautiful Question Framework'],
    chain: [
      { step: 1, framework: 'Beautiful Question Framework', pagerank: 0.9, edge_confidence: 0.8, commands: ['bq'] },
    ],
    note: null,
    execution_hint: 'run step 1 first',
  };

  const result = await brain.recommendChain('Undefined Problem');
  assert.deepStrictEqual(result, state.toolResultPayload, 'recommendChain must not reshape the Brain payload');
});

test('Leg 8: the belt does not regress the bare path -- nothing configured still reaches the wire', async () => {
  // Quick 261005-l8g (SEED-119): Theo needs no key, so "unset key returns null" is gone. Full
  // isolation: a fresh tmp HOME with nothing in it and a temporary chdir, so no ambient file
  // can supply anything. The belt (allow verdict) must let a clean call through, with no
  // Authorization header ever sent.
  const prevHome = process.env.HOME;
  const prevCwd = process.cwd();
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'test-c8j-barehome-'));
  process.env.HOME = tmpHome;
  process.chdir(tmpHome);
  try {
    const brain = freshBrainClient(mockUrl, null);
    const result = await brain.recommendChain('Undefined Problem');
    assert.deepStrictEqual(result, state.toolResultPayload, 'a bare client reaches the wire and the belt allows the clean call');
    assert.ok(state.lastToolCall, 'the transport call must have been made');
    assert.strictEqual(fs.existsSync(path.join(tmpHome, '.mindrian-install.json')), false, 'no install token is written');
  } finally {
    process.chdir(prevCwd);
    if (prevHome === undefined) delete process.env.HOME; else process.env.HOME = prevHome;
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});
