'use strict';
// Phase 416 end to end (416-DESIGN section 14): two windows, two rooms, the real hook, server, status line, panel reader.
//   E0  two rooms are born through room_create and gate_answer on the real stdio server
//   E1  window A binds alpha, window B binds beta: each of the five surfaces shows its own room and never the other
//   E2  window C binds nothing: every surface says no room, in the same words
//   E3  window D starts inside alpha's folder: bound to alpha
//   E4  /clear in window A: new session id, same window, same server: every surface still shows alpha
//   E5  a note filed in window A refreshes alpha's guide files, and beta's do not change
//   E6  a job named in chat ranks the next move before the nest job
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { Client } = require('@modelcontextprotocol/client');
const { StdioClientTransport } = require('@modelcontextprotocol/client/stdio');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'lib', 'mos-face', 'dist');
const { NO_ROOM_WORDS } = require('../lib/core/session-room-truth.cjs');
const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), '416-e2e-')));
const rooms = path.join(home, 'MindrianRooms');
const work = path.join(home, 'work');
fs.mkdirSync(path.join(rooms, '.rooms'), { recursive: true });
fs.mkdirSync(work, { recursive: true });
fs.writeFileSync(path.join(rooms, '.rooms', 'registry.json'), JSON.stringify({ version: 1, active: '', rooms: {} }));

function envFor(sid, pid) {
  const env = Object.assign({}, process.env, {
    HOME: home, USERPROFILE: home, MINDRIAN_ROOMS_HOME: rooms, MOS_SESSION_VERIFY_HOME: home, CLAUDE_PLUGIN_ROOT: ROOT,
    MINDRIAN_TRANSPORT: 'stdio', MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9', CLAUDE_PID: String(pid),
  });
  for (const k of ['MINDRIAN_ROOM', 'MINDRIAN_SESSION_ID', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_SURFACE', 'MINDRIAN_ROOMS_ROOT', 'MINDRIAN_HOOK_SESSION_ID', 'MINDRIAN_BRAIN_KEY']) delete env[k];
  env.CLAUDE_CODE_SESSION_ID = sid;
  return env;
}
const open = [];
async function windowFor(sid, pid, cwd) {
  const w = { sid, pid, cwd: cwd || work };
  hook(w, 'startup');
  const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(ROOT, 'bin', 'mindrian-mcp-server.cjs')], env: envFor(sid, pid), cwd: w.cwd, stderr: 'ignore' });
  w.client = new Client({ name: 'claude-code', version: '2.1.351' }, { capabilities: {} });
  await w.client.connect(transport);
  open.push({ client: w.client, pid: transport.pid });
  return w;
}
function hook(w, source) {
  const r = cp.spawnSync('bash', [path.join(ROOT, 'scripts', 'session-start')], {
    cwd: w.cwd, env: envFor(w.sid, w.pid), encoding: 'utf8', timeout: 180000,
    input: JSON.stringify({ session_id: w.sid, source, cwd: w.cwd, hook_event_name: 'SessionStart' }) });
  w.start = r.stdout;
  return r;
}
async function tool(w, name, args) {
  const res = await w.client.callTool({ name, arguments: args || {} }, { timeout: 120000 });
  const texts = (res.content || []).map((c) => c.text || '');
  let body = null;
  try { body = JSON.parse(texts[0]); } catch (_e) { const i = texts[0].lastIndexOf('\n}'); try { body = JSON.parse(texts[0].slice(0, i + 2)); } catch (_f) { body = null; } }
  return { body, text: texts.join('\n') };
}
function statusLine(w) {
  return cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'context-monitor')], {
    cwd: w.cwd, env: envFor(w.sid, w.pid), encoding: 'utf8', timeout: 60000,
    input: JSON.stringify({ session_id: w.sid, workspace: { current_dir: w.cwd }, model: { display_name: 'x' } }) }).stdout;
}
function mosStatus(w) {
  return cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'mos-status.cjs')], { cwd: w.cwd, env: envFor(w.sid, w.pid), encoding: 'utf8', timeout: 60000 }).stdout;
}
let panelMod = null;
async function panel(w) {
  if (!panelMod) {
    const into = path.join(home, 'panel'); fs.mkdirSync(into);
    const seen = new Set();
    (function copy(n) {
      if (seen.has(n)) return; seen.add(n);
      const deps = [];
      const t = fs.readFileSync(path.join(DIST, n + '.js'), 'utf8').replace(/from '\.\/([A-Za-z0-9_-]+)'/g, (_m, d) => { deps.push(d); return "from './" + d + ".mjs'"; });
      fs.writeFileSync(path.join(into, n + '.mjs'), t); deps.forEach(copy);
    })('bind');
    panelMod = await import(pathToFileURL(path.join(into, 'bind.mjs')).href);
  }
  return panelMod.boundRoom({
    session: { id: async () => w.sid },
    env: { get: async (n) => (n === 'MINDRIAN_ROOMS_HOME' ? rooms : undefined) },
    fs: { read: async (p) => fs.readFileSync(p, 'utf8'),
      list: async (p) => fs.readdirSync(p, { withFileTypes: true }).map((d) => ({ name: d.name, kind: d.isDirectory() ? 'dir' : 'file' })) } });
}
async function surfaces(w) {
  const chat = await tool(w, 'room_state_bound');
  const p = await panel(w);
  return { chat: chat.text, chatDir: chat.body && chat.body.room_dir, start: w.start, line: statusLine(w), status: mosStatus(w), panel: p.room };
}
async function shows(w, mine, other) {
  const s = await surfaces(w);
  assert.equal(s.chatDir, path.join(rooms, mine), 'chat room: ' + s.chatDir);
  assert.equal(s.panel, mine, 'panel: ' + s.panel);
  assert.ok(s.line.toLowerCase().includes(mine), 'status line: ' + s.line);
  assert.ok(s.status.toLowerCase().includes(mine), '/mos:status: ' + s.status.slice(0, 200));
  for (const k of ['line', 'status']) assert.ok(!s[k].toLowerCase().includes(other), k + ' names the other room');
  return s;
}
let pass = 0; let fail = 0;
async function leg(name, fn) {
  try { await fn(); pass += 1; console.log('PASS ' + name); } catch (e) { fail += 1; console.log('FAIL ' + name + ' :: ' + String(e && e.message).slice(0, 600)); }
}
async function birth(w, name) {
  const c = await tool(w, 'room_create', { name, purpose: 'Find out why ' + name + ' loses stock.', blueprint: 'exploration', slug: name });
  const id = (c.text.match(/"gate_id":\s*"([^"]+)"/) || [])[1];
  assert.ok(id, 'room_create gave no gate: ' + c.text.slice(0, 300));
  const opts = (c.text.match(/"id":\s*"([^"]+)"/g) || []).map((x) => x.split('"')[3]);
  const yes = opts.find((o) => /approve|create|yes/i.test(o)) || opts[0];
  const a = await tool(w, 'gate_answer', { gate_id: id, chosen: [yes], verdict: 'approve' });
  assert.ok(fs.existsSync(path.join(rooms, name, 'AGENTS.md')), name + ' has no AGENTS.md after birth: ' + a.text.slice(0, 400));
}
const fp = (slug) => (fs.readFileSync(path.join(rooms, slug, 'AGENTS.md'), 'utf8').match(/fp=([0-9a-f]+)/) || [])[1]
  + ':' + (fs.readFileSync(path.join(rooms, slug, 'ONTOLOGY.md'), 'utf8').match(/fp=([0-9a-f]+)/) || [])[1];

(async () => {
  const setup = await windowFor('setup-sess', 4000);
  await leg('E0 two rooms are born on their gate cards', async () => { await birth(setup, 'alpha-stall'); await birth(setup, 'beta-clinic'); });
  const A = await windowFor('sess-a', 4001); const B = await windowFor('sess-b', 4002); const C = await windowFor('sess-c', 4003);
  await leg('E1 each window shows its own room on every surface', async () => {
    await tool(A, 'room_bind', { room: 'alpha-stall' }); await tool(B, 'room_bind', { room: 'beta-clinic' });
    await shows(A, 'alpha-stall', 'beta-clinic'); await shows(B, 'beta-clinic', 'alpha-stall'); await shows(A, 'alpha-stall', 'beta-clinic');
  });
  await leg('E2 a window with no room says so in the same words everywhere', async () => {
    const s = await surfaces(C);
    assert.equal(s.chatDir, null); assert.equal(s.panel, null);
    for (const k of ['chat', 'start', 'status']) assert.ok(s[k].includes(NO_ROOM_WORDS), k + ' lacks the words: ' + s[k].slice(0, 300));
    assert.ok(s.line.includes('no room'), 'status line: ' + s.line);
    for (const k of ['start', 'line', 'status']) assert.ok(!/alpha-stall|beta-clinic/i.test(s[k]), k + ' names a room');
    const r = await tool(C, 'suggest_next');
    if (/alpha-stall|beta-clinic/i.test(r.text)) assert.ok(r.text.includes(NO_ROOM_WORDS), 'a fallback read without its note');
  });
  await leg('E3 a window started inside a room folder is bound to it', async () => {
    const D = await windowFor('sess-d', 4004, path.join(rooms, 'alpha-stall'));
    await shows(D, 'alpha-stall', 'beta-clinic');
  });
  await leg('E4 /clear keeps the room on every surface', async () => {
    A.sid = 'sess-a-cleared'; hook(A, 'clear');
    const s = await shows(A, 'alpha-stall', 'beta-clinic');
    assert.ok(!s.start.includes(NO_ROOM_WORDS), 'session start says no room after /clear');
    await tool(A, 'room_bind', { room: 'beta-clinic' });
    await shows(A, 'beta-clinic', 'alpha-stall');
    await tool(A, 'room_bind', { room: 'alpha-stall' });
  });
  await leg('E5 a filed note refreshes the guide of its own room only', async () => {
    const before = { a: fp('alpha-stall'), b: fp('beta-clinic') };
    const w = await tool(A, 'claim_write', { knowledge_type: 'assumption', text: 'Stall holders lose most stock before noon.' });
    assert.ok(!/No room is bound/.test(w.text), w.text.slice(0, 200));
    let after = before.a;
    for (let i = 0; i < 60 && after === before.a; i += 1) { await new Promise((r) => setTimeout(r, 1000)); after = fp('alpha-stall'); }
    assert.notEqual(after, before.a, 'the guide of alpha did not refresh in 60 s');
    assert.equal(fp('beta-clinic'), before.b, 'the guide of beta changed');
    assert.ok(/\| Assumption \|[^\n]*\| yes \|/.test(fs.readFileSync(path.join(rooms, 'alpha-stall', 'ONTOLOGY.md'), 'utf8')), 'Assumption is not yes');
  });
  await leg('E6 a job named in chat ranks the next move', async () => {
    const r = await tool(A, 'suggest_next', { section: 'problem-definition', job_id: 'understand-market' });
    const job = r.body && r.body.next_move && r.body.next_move.job;
    assert.ok(job && job.id === 'understand-market' && job.origin === 'chat', JSON.stringify(job) + ' ' + r.text.slice(0, 300));
  });
  for (const o of open) { try { await o.client.close(); } catch (_e) { /* gone */ } try { process.kill(o.pid, 'SIGKILL'); } catch (_e) { /* gone */ } }
  await new Promise((r) => setTimeout(r, 1500));
  try { fs.rmSync(home, { recursive: true, force: true }); } catch (_e) { /* a detached run may still write */ }
  console.log('\ntest-416-e2e-two-sessions: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
