#!/usr/bin/env node
'use strict';

/**
 * Quick 261224-bkw, part B: one true sentence when the Eureka engine could not read a request.
 *
 * Why: the engine answers -32700 or -32600 for a request that it could not read. The plugin said "The engine did
 * not start." and named a repair, but the engine runs and there is nothing to repair.
 *
 * Arms U1 to U6 and U8 use an in-process fake client. U7 uses the real client and a small child script in a temp
 * folder. No engine, no network. One line each at column 1: "ok - U<n> ..." or "FAIL - U<n> ...".
 *   U1  each one-shot route and a generic start give the exact answer, for both codes
 *   U2  the rejected call was sent 1 time, no other call followed, the client was closed
 *   U3  a rejected connect gives the same answer
 *   U4  the tool answer holds the sentence and no repair, no cause and no engine state
 *   U5  a discovery signal gives the same reason and the same sentence
 *   U6  the limits: other codes, a plain error, a timeout and a status call keep their answers
 *   U7  the client matches an error reply to a call by its id; an error reply with id null settles no call
 *   U8  no Eureka client file reads the tool list (that keeps the client-made -32600 out)
 * The pair-screen start is covered by tests/test-374-pair-screen-approval.cjs (U9 and U10).
 *
 * CJS. Hyphens only.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 't374-bkw-unreadable-'));
const HOME = path.join(TMP, 'home');
const ENGINE = path.join(TMP, 'engine');
fs.mkdirSync(HOME);
fs.mkdirSync(ENGINE);
fs.writeFileSync(path.join(ENGINE, 'pyproject.toml'), '[project]\nname = "mindrian-eureka"\n\n[project.scripts]\neureka-mcp = "fixture:main"\n');
Object.assign(process.env, { HOME, USERPROFILE: HOME, MINDRIAN_EUREKA_ROOT: ENGINE });
delete process.env.MINDRIAN_EUREKA_WORKFLOW_TIMEOUT_MS;
delete process.env.MINDRIAN_EUREKA_SCOUT_TIMEOUT_MS;

const { Client, ProtocolError, SdkErrorCode } = require('@modelcontextprotocol/client');
const { StdioClientTransport } = require('@modelcontextprotocol/client/stdio');
const contract = require(path.join(REPO, 'lib', 'mcp', 'eureka-tool-contract.cjs'));
const run = require(path.join(REPO, 'lib', 'mcp', 'tools', 'eureka-capability-run.cjs'));
const jobs = require(path.join(REPO, 'lib', 'mcp', 'tools', 'eureka-capability-jobs.cjs'));
const analyze = require(path.join(REPO, 'lib', 'mcp', 'tools', 'eureka-graph-analyze.cjs'));
const signals = require(path.join(REPO, 'lib', 'mcp', 'tools', 'eureka-graph-discovery-signals.cjs'));
const pairScreen = require(path.join(REPO, 'lib', 'mcp', 'eureka-pair-screen.cjs'));

const SENTENCE = 'The request could not be read. Nothing was started.';
// The invalid-request code gets the short sentence: no run shows yet that nothing is started for it.
const SHORT = 'The request could not be read.';
const sentenceOf = (code) => (code === -32600 ? SHORT : SENTENCE);
const EXPECTED = { ok: false, reason: 'engine_request_unreadable', message: SENTENCE };
// A run name ends with its code.
const codeOf = (name) => Number(String(name).split(' ').pop());
const expectedOf = (name) => ({ ...EXPECTED, message: sentenceOf(codeOf(name)) });
const CODES = [-32700, -32600];
const GENERIC = 'opportunity.find_cross_domain_pairs';
const PAIR = pairScreen.PAIR_SCREEN_CAPABILITY_ID;
const MARK = 'PLANTU-7e02';
const sc = (payload) => ({ structuredContent: payload, content: [{ type: 'text', text: JSON.stringify(payload) }] });

// fail: { on: a tool name or 'connect', error }
function makeWorld(fail) {
  const log = { calls: [], clients: [] };
  class FakeTransport { constructor() { this.stderr = null; } }
  class FakeClient {
    constructor() { this.closed = 0; log.clients.push(this); }
    async connect() { if (fail && fail.on === 'connect') throw fail.error; }
    async close() { this.closed += 1; }
    async callTool({ name, arguments: args }) {
      log.calls.push(name);
      if (fail && fail.on === name) throw fail.error;
      switch (name) {
        case 'scout_capabilities':
          return sc({ capabilities: [
            { id: GENERIC, status: 'experimental', routes: { mcp: { tool: 'scout_start' } } },
            { id: PAIR, status: 'experimental', routes: { mcp: { tool: 'scout_start_pair_screen', plan_tool: 'scout_plan_pair_screen' } } },
          ] });
        case 'scout_capability_contract':
          return sc({ capability: { id: args.capability_id }, schemas: { input: { type: 'object' }, output: { type: 'object' } } });
        case 'scout_start': return sc({ job_id: 'job-u-1', status: 'queued' });
        case 'scout_status': return sc({ status: 'running', progress: 'working', events: [] });
        default: throw new Error('unexpected call ' + name);
      }
    }
  }
  const deps = { env: { MINDRIAN_EUREKA_ROOT: ENGINE, HOME }, ctx: { surface: 'cli' }, Client: FakeClient, StdioClientTransport: FakeTransport,
    callerIdentity: () => ({ sessionKeyHash: 'a'.repeat(64), roomId: 'room-u' }) };
  return { log, deps };
}

const REQUEST = Object.freeze({ scope_id: 'room:u', snapshot_id: 'snap-u' });
const startGeneric = (deps) => jobs.startCapability({ capability_id: GENERIC, request: { ...REQUEST } }, {}, deps);
const workflow = (deps) => analyze.callEurekaWorkflow('graph.explore_local_relationships', { snapshot: {} }, deps.env, undefined, deps);
const ROUTES = [
  { name: 'callEurekaCapability', on: 'scout_start', go: (deps) => run.callEurekaCapability(GENERIC, { ...REQUEST }, deps.env, undefined, deps) },
  { name: 'callEurekaWorkflow', on: 'scout_run_workflow', go: workflow },
  { name: 'callEurekaOpportunityScout', on: 'scout_start_opportunity_signal_scout',
    go: (deps) => analyze.callEurekaOpportunityScout({}, deps.env, undefined, deps) },
  { name: 'startCapability', on: 'scout_start', go: startGeneric },
  { name: 'planPairScreen', on: 'scout_plan_pair_screen',
    go: (deps) => pairScreen.planPairScreen({ request: { ...REQUEST }, root: ENGINE, env: deps.env, deps }) },
];
const protocolError = (code) => new ProtocolError(code, 'refused line ' + ENGINE + ' ' + MARK);

let failed = 0;
async function chk(id, label, fn) {
  for (const session of jobs.sessions.values()) clearTimeout(session.timer);
  jobs.sessions.clear();
  run.clearCatalogCache();
  try {
    await fn();
    process.stdout.write('ok - ' + id + ' ' + label + '\n');
  } catch (err) {
    failed += 1;
    process.stdout.write('FAIL - ' + id + ' ' + label + ' :: ' + String((err && err.message) || err).split('\n').slice(0, 1).join(' ') + '\n');
  }
}

// Run fn for every route and code. Each run gets a fresh world and a cold catalog cache.
async function eachRoute(onOf, fn) {
  for (const route of ROUTES) {
    for (const code of CODES) {
      run.clearCatalogCache();
      const w = makeWorld({ on: onOf(route), error: protocolError(code) });
      await fn(await route.go(w.deps), w.log, route, route.name + ' ' + code);
    }
  }
}

const CHILD = [
  "'use strict';",
  "const rl = require('node:readline').createInterface({ input: process.stdin });",
  "const send = (m) => process.stdout.write(JSON.stringify(Object.assign({ jsonrpc: '2.0' }, m)) + '\\n');",
  "rl.on('line', (line) => {",
  '  const m = JSON.parse(line);',
  '  if (m.id === undefined) return;',
  "  if (m.method === 'initialize') return send({ id: m.id, result: { protocolVersion: m.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: 'child', version: '1' } } });",
  "  if (m.method !== 'tools/call') return send({ id: m.id, error: { code: -32601, message: 'no such method' } });",
  '  const code = m.params.arguments.code;',
  "  if (m.params.name === 'own_id') return send({ id: m.id, error: { code, message: 'unreadable' } });",
  "  send({ id: null, error: { code, message: 'unreadable' } });",
  "  setTimeout(() => send({ id: m.id, result: { content: [{ type: 'text', text: 'true reply' }] } }), 300);",
  '});',
  '',
].join('\n');

async function main() {
  await chk('U1', 'every one-shot route and a generic start give the exact answer', () =>
    eachRoute((r) => r.on, (out, _log, _route, name) => assert.deepEqual(out, expectedOf(name), name + ' answered ' + JSON.stringify(out).slice(0, 160))));

  await chk('U2', 'the rejected call is sent 1 time, nothing follows it and the client is closed', () =>
    eachRoute((r) => r.on, (out, log, route, name) => {
      assert.equal(out.reason, EXPECTED.reason, name + ' reason ' + out.reason);
      assert.equal(log.calls.filter((c) => c === route.on).length, 1, name);
      assert.equal(log.calls.at(-1), route.on, name + ' made a later call');
      assert.equal(log.clients.length, 1, name + ' opened a second client');
      assert.equal(log.clients[0].closed, 1, name + ' did not close the client');
    }));

  await chk('U3', 'a rejected connect gives the same answer', () =>
    eachRoute(() => 'connect', (out, log, _route, name) => {
      assert.deepEqual(out, expectedOf(name), name + ' answered ' + JSON.stringify(out).slice(0, 160));
      assert.deepEqual(log.calls, [], name);
    }));

  await chk('U4', 'the tool answer holds the sentence and no repair', () =>
    eachRoute((r) => r.on, (out, _log, _route, name) => {
      const answer = contract.response(out, true);
      const text = answer.content[0].text;
      assert.equal(answer.isError, true);
      assert.ok(text.includes(sentenceOf(codeOf(name))), name + ' has no sentence');
      if (codeOf(name) === -32600) assert.equal(text.includes('Nothing was started'), false, name + ' claims that nothing was started');
      for (const part of ['The engine did not start.', '/mos:eureka', MARK, ENGINE]) {
        assert.equal(JSON.stringify(answer).includes(part), false, name + ' holds: ' + part);
      }
      for (const body of [JSON.parse(text), answer.structuredContent]) {
        for (const key of ['fix', 'cause', 'engine_state', 'engine_start_line']) assert.equal(key in body, false, name + ' has the key ' + key);
      }
    }));

  await chk('U5', 'a discovery signal gives the same reason and sentence', async () => {
    const spec = signals.TOOLS.find((t) => t.capability_id === 'graph.find_structural_gaps');
    const host = { ok: true, scope_id: 'room:u', snapshot_id: 'snap-u', snapshot: { nodes: [], edges: [], meta: { complete: true, omissions: {} } } };
    for (const code of CODES) {
      const w = makeWorld({ on: 'scout_run_workflow', error: protocolError(code) });
      const out = await signals.runDiscoverySignal(spec, { node_ids: ['a'] }, {}, {}, { project: () => host,
        callEurekaWorkflow: (id, request, _env, signal) => analyze.callEurekaWorkflow(id, request, w.deps.env, signal, w.deps) });
      assert.equal(out.ok, false);
      assert.equal(out.reason, EXPECTED.reason);
      assert.equal(out.message, sentenceOf(code));
      for (const key of ['fix', 'cause', 'engine_state']) assert.equal(key in out, false, 'the key ' + key);
      assert.equal(w.log.calls.length, 1);
    }
  });

  await chk('U6', 'other failures keep their answers', async () => {
    for (const error of [protocolError(-32603), protocolError(-32602), new Error('plain ' + MARK)]) {
      for (const route of ROUTES) {
        run.clearCatalogCache();
        const out = await route.go(makeWorld({ on: route.on, error }).deps);
        assert.equal(out.reason, 'engine_unavailable', route.name + ' ' + error.code);
        assert.equal(out.cause, 'engine_start_failed', route.name + ' ' + error.code);
      }
    }
    const timeout = Object.assign(new Error('timed out'), { code: SdkErrorCode.RequestTimeout });
    for (const route of ROUTES) {
      run.clearCatalogCache();
      assert.equal((await route.go(makeWorld({ on: route.on, error: timeout }).deps)).reason, 'engine_timeout', route.name);
    }
    for (const code of CODES) {
      run.clearCatalogCache();
      const { deps } = makeWorld({ on: 'scout_status', error: protocolError(code) });
      const started = await startGeneric(deps);
      assert.equal(started.ok, true, started.reason);
      const out = await jobs.jobStatus({ job_id: started.job_id }, {}, deps);
      assert.equal(out.reason, 'engine_status_error');
      assert.equal(/Nothing was started/.test(JSON.stringify(out)), false);
      await jobs.closeSession(started.job_id);
    }
  });

  await chk('U7', 'the client matches an error reply by its id', async () => {
    const script = path.join(TMP, 'child.cjs');
    fs.writeFileSync(script, CHILD);
    const client = new Client({ name: 'bkw-u7', version: '1.0.0' }, { capabilities: {} });
    const seen = [];
    try {
      await client.connect(new StdioClientTransport({ command: process.execPath, args: [script], stderr: 'pipe' }));
      client.onerror = (error) => seen.push(error);
      for (const code of CODES) {
        await assert.rejects(client.callTool({ name: 'own_id', arguments: { code } }, { timeout: 10000 }),
          (error) => ProtocolError.isInstance(error) && error.code === code, 'code ' + code);
        assert.equal(seen.length, 0, 'a matched reply must not reach onerror');
        let settled = false;
        const pending = client.callTool({ name: 'null_id', arguments: { code } }, { timeout: 10000 }).finally(() => { settled = true; });
        while (!seen.length && !settled) await new Promise((resolve) => setTimeout(resolve, 10));
        assert.equal(settled, false, 'the reply with id null settled the call');
        assert.equal((await pending).content[0].text, 'true reply');
        assert.equal(seen.length, 1);
        seen.length = 0;
      }
    } finally { await client.close(); }
  });

  await chk('U8', 'no Eureka client file reads the tool list', () => {
    const files = [];
    for (const dir of ['lib/mcp', 'lib/mcp/tools']) {
      for (const name of fs.readdirSync(path.join(REPO, dir))) if (/^eureka-.*\.cjs$/.test(name)) files.push(path.join(REPO, dir, name));
    }
    assert.ok(files.length >= 10, 'the scan found ' + files.length + ' files');
    for (const file of files) assert.equal(/\blistTools\s*\(|\btoolDefinition\s*:/.test(fs.readFileSync(file, 'utf8')), false, path.basename(file));
  });

  fs.rmSync(TMP, { recursive: true, force: true });
  process.stdout.write(failed ? '\n' + failed + ' arm(s) failed\n' : '\nall arms passed\n');
  process.exit(failed ? 1 : 0);
}
main().catch((error) => { console.error(error); process.exit(1); });
