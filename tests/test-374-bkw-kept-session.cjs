#!/usr/bin/env node
'use strict';

/**
 * Quick 261224-bkw, part C: a running Eureka job stays held after a reply that cannot be read.
 *
 * Why: the client calls onerror for a reply that it cannot match to a request or cannot parse. The plugin closed
 * the session on every onerror, so one such reply ended a running job. A process that ends calls onclose. A write
 * to a dead pipe calls onerror with a Node code and may never call onclose.
 *
 * Arms K1 to K5 use an in-process fake client. K6 and K7 use the fake engine fixture as a real child. No engine,
 * no network. One line each at column 1: "ok - K<n> ...", "skip - K<n> ..." or "FAIL - K<n> ...".
 *   K1  onerror with a plain error or a client code: the job stays held and its status can be read
 *   K2  onclose: the job is dropped and the client is closed 1 time
 *   K3  K1 and then onclose: held between the 2 calls, dropped after the second
 *   K4  onerror with the code of a dead pipe: the job is dropped
 *   K5  after K1 the busy guard still answers engine_busy
 *   K6  a real child writes an error reply with id null: the job stays held, on the same child
 *   K7  a child that wrote the same reply is ended: the job is dropped within 5 seconds
 *
 * CJS. Hyphens only.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const FIXTURE = path.join(REPO, 'tests', 'fixtures', 'eureka-fake-engine-387');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 't374-bkw-kept-'));
const HOME = path.join(TMP, 'home');
const ENGINE = path.join(TMP, 'engine');
fs.mkdirSync(HOME);
fs.cpSync(FIXTURE, ENGINE, { recursive: true });
fs.chmodSync(path.join(ENGINE, 'fake-uv.cjs'), 0o755);
fs.writeFileSync(path.join(ENGINE, 'repo-root.txt'), REPO + '\n');
Object.assign(process.env, { HOME, USERPROFILE: HOME, MINDRIAN_EUREKA_ROOT: ENGINE });
delete process.env.MINDRIAN_EUREKA_WORKFLOW_TIMEOUT_MS;

const { SdkErrorCode } = require('@modelcontextprotocol/client');
const contract = require(path.join(REPO, 'lib', 'mcp', 'eureka-tool-contract.cjs'));
const run = require(path.join(REPO, 'lib', 'mcp', 'tools', 'eureka-capability-run.cjs'));
const jobs = require(path.join(REPO, 'lib', 'mcp', 'tools', 'eureka-capability-jobs.cjs'));

const GENERIC = 'opportunity.find_cross_domain_pairs';
const REAL = 'opportunity.synthesize_discovery_signals';
const REQUEST = Object.freeze({ scope_id: 'room:k', snapshot_id: 'snap-k' });
const callerIdentity = () => ({ sessionKeyHash: 'b'.repeat(64), roomId: 'room-k' });
const sc = (payload) => ({ structuredContent: payload, content: [{ type: 'text', text: JSON.stringify(payload) }] });
const coded = (code) => Object.assign(new Error('fixture error'), { code });
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function until(predicate, limitMs) {
  const end = Date.now() + limitMs;
  while (!predicate()) {
    if (Date.now() > end) return false;
    await pause(20);
  }
  return true;
}

async function closeAll() {
  for (const id of [...jobs.sessions.keys()]) await jobs.closeSession(id);
}

// Start one held job with an in-process fake client.
async function held() {
  class FakeTransport { constructor() { this.stderr = null; } }
  class FakeClient {
    constructor() { this.closed = 0; }
    async connect() { /* nothing */ }
    async close() { this.closed += 1; }
    async callTool({ name, arguments: args }) {
      switch (name) {
        case 'scout_capabilities': return sc({ capabilities: [{ id: GENERIC, status: 'experimental', routes: { mcp: { tool: 'scout_start' } } }] });
        case 'scout_capability_contract': return sc({ capability: { id: args.capability_id }, schemas: { input: { type: 'object' }, output: { type: 'object' } } });
        case 'scout_start': return sc({ job_id: 'job-k-1', status: 'queued' });
        case 'scout_status': return sc({ status: 'running', progress: 'working', events: [] });
        default: throw new Error('unexpected call ' + name);
      }
    }
  }
  const deps = { env: { MINDRIAN_EUREKA_ROOT: ENGINE, HOME }, ctx: { surface: 'cli' }, Client: FakeClient, StdioClientTransport: FakeTransport, callerIdentity };
  const started = await jobs.startCapability({ capability_id: GENERIC, request: { ...REQUEST } }, {}, deps);
  assert.equal(started.ok, true, started.reason);
  const id = started.job_id;
  const client = jobs.sessions.get(id).client;
  return { id, client, deps, isHeld: () => jobs.sessions.has(id) };
}

// Errors that say nothing about the pipe or the process.
const UNREADABLE = [new Error('no code'), coded(undefined), coded(SdkErrorCode.RequestTimeout), coded(-32700)];

let failed = 0;
async function chk(id, label, fn) {
  try {
    run.clearCatalogCache();
    await fn();
    process.stdout.write('ok - ' + id + ' ' + label + '\n');
  } catch (err) {
    failed += 1;
    process.stdout.write('FAIL - ' + id + ' ' + label + ' :: ' + String((err && err.message) || err).split('\n')[0] + '\n');
  } finally { await closeAll(); }
}

// The launcher starts the fake engine. When the control file appears, it writes one line that no request matches.
function writeLauncher(control) {
  const file = path.join(TMP, 'fake-uv-null-id.cjs');
  fs.writeFileSync(file, [
    '#!/usr/bin/env node',
    "const fs = require('node:fs');",
    'const control = ' + JSON.stringify(control) + ';',
    'setInterval(() => {',
    '  if (!fs.existsSync(control)) return;',
    "  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'unreadable' } }) + '\\n');",
    '  fs.unlinkSync(control);',
    '}, 20).unref();',
    'require(' + JSON.stringify(path.join(ENGINE, 'fake-uv.cjs')) + ');',
    '',
  ].join('\n'));
  fs.chmodSync(file, 0o755);
  return file;
}

async function main() {
  contract.setProbeDeps({
    needsForCall: () => ({}),
    extrasInstalled: () => ({ venv_present: true, located: false, installed: {} }),
    nodeStatus: () => ({ ok: true }),
  });

  await chk('K1', 'an error with no dead-pipe code keeps the job', async () => {
    for (const error of UNREADABLE) {
      const w = await held();
      w.client.onerror(error);
      await pause(0);
      assert.equal(w.isHeld(), true, 'the job was dropped for code ' + error.code);
      assert.equal(w.client.closed, 0);
      const status = await jobs.jobStatus({ job_id: w.id }, {}, w.deps);
      assert.equal(status.ok, true, status.reason);
      assert.equal(status.status, 'running');
      await closeAll();
    }
  });

  await chk('K2', 'onclose drops the job and closes the client 1 time', async () => {
    const w = await held();
    w.client.onclose();
    await pause(0);
    assert.equal(w.isHeld(), false);
    assert.equal(w.client.closed, 1);
    w.client.onclose();
    await pause(0);
    assert.equal(w.client.closed, 1);
  });

  await chk('K3', 'an unreadable reply and then onclose: held, then dropped', async () => {
    const w = await held();
    w.client.onerror(new Error('no code'));
    await pause(0);
    assert.equal(w.isHeld(), true, 'the job was dropped before onclose');
    w.client.onclose();
    await pause(0);
    assert.equal(w.isHeld(), false);
    assert.equal(w.client.closed, 1);
  });

  await chk('K4', 'a dead pipe drops the job', async () => {
    for (const code of ['EPIPE', 'ECONNRESET', 'ERR_STREAM_DESTROYED', 'ERR_STREAM_WRITE_AFTER_END']) {
      const w = await held();
      w.client.onerror(coded(code));
      await pause(0);
      assert.equal(w.isHeld(), false, code);
      assert.equal(w.client.closed, 1, code);
    }
  });

  await chk('K5', 'the busy guard stays on after an unreadable reply', async () => {
    const w = await held();
    w.client.onerror(new Error('no code'));
    await pause(0);
    const busy = contract.engineBusyRefusal();
    assert.equal(busy && busy.reason, 'engine_busy');
    assert.equal(busy.job_id, w.id);
    const second = await jobs.startCapability({ capability_id: GENERIC, request: { ...REQUEST } }, {}, w.deps);
    assert.equal(second.reason, 'engine_busy');
  });

  if (process.platform === 'win32') {
    process.stdout.write('skip - K6 the fake engine is an executable script\nskip - K7 the fake engine is an executable script\n');
  } else {
    const control = path.join(TMP, 'write-null-id');
    const env = { PATH: process.env.PATH, HOME, TMPDIR: TMP, MINDRIAN_EUREKA_ROOT: ENGINE, MINDRIAN_EUREKA_UV: writeLauncher(control) };
    const deps = { env, ctx: { surface: 'cli' }, callerIdentity };
    const starts = () => fs.readFileSync(path.join(ENGINE, 'observed.jsonl'), 'utf8').split('\n').filter(Boolean)
      .map((line) => JSON.parse(line)).filter((row) => row.kind === 'start').length;
    const begin = async () => {
      fs.rmSync(path.join(ENGINE, 'observed.jsonl'), { force: true });
      const started = await jobs.startCapability({ capability_id: REAL, request: { ...REQUEST } }, {}, deps);
      assert.equal(started.ok, true, started.reason + ' ' + started.message);
      fs.writeFileSync(control, 'now');
      assert.equal(await until(() => !fs.existsSync(control), 5000), true, 'the child did not write the line');
      await pause(200);
      return started.job_id;
    };

    await chk('K6', 'a real child writes a reply with id null and the job stays held', async () => {
      const id = await begin();
      assert.equal(jobs.sessions.has(id), true, 'the job was dropped');
      const status = await jobs.jobStatus({ job_id: id }, {}, deps);
      assert.equal(status.ok, true, status.reason);
      assert.equal(starts(), 1);
    });

    await chk('K7', 'a child that wrote the same reply is ended and the job is dropped', async () => {
      const id = await begin();
      assert.equal(jobs.sessions.has(id), true, 'the job was dropped before the child ended');
      const pid = jobs.sessions.get(id).client.transport.pid;
      assert.equal(Number.isInteger(pid), true, 'no process id');
      process.kill(pid, 'SIGKILL');
      assert.equal(await until(() => !jobs.sessions.has(id), 5000), true, 'the job is still held');
    });
  }

  await closeAll();
  fs.rmSync(TMP, { recursive: true, force: true });
  process.stdout.write(failed ? '\n' + failed + ' arm(s) failed\n' : '\nall arms passed\n');
  process.exit(failed ? 1 : 0);
}
main().catch(async (error) => { console.error(error); await closeAll(); process.exit(1); });
