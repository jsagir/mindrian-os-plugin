#!/usr/bin/env node
'use strict';
/**
 * tests/test-415-ensure-room-hub.cjs
 *
 * Phase 415 plan 07 (design slice S3): ensureRoomHub, the per-room CLAUDE.md line writer and the one seal rule.
 * Helper legs E1 to E9 (plan 415-08 appends call-site legs C).
 *
 *   E1  a born room: status written; AGENTS.md, ONTOLOGY.md and CLAUDE.md exist; CLAUDE.md equals the template.
 *   E2  a GUARDRAIL.md room: status sealed; none of the three files exists; writeRoomClaudeMd writes nothing.
 *   E3  a registry-sealed room (slug passed): status sealed; no file written.
 *   E4  a registry-archived room that is not sealed: status written.
 *   E5  a mindrianOS-shaped CLAUDE.md (3,898 bytes, no @AGENTS.md line) gains one first line; the rest is the
 *       original bytes; a second call leaves it unchanged. A CRLF file gets a CRLF line.
 *   E6  a CLAUDE.md with @AGENTS.md on its fifth line is not changed.
 *   E7  writeHubFiles stubbed to throw: status failed with a reason, no throw.
 *   E8  no slug passed: the directory basename is the registry key (sealed true gives sealed).
 *   E9  cross-room-aggregator isRoomSealed(path, slug) equals room-seal isRoomSealed(path, slug) for a
 *       GUARDRAIL room, a registry-sealed room and an open room; the eureka projection still refuses a
 *       GUARDRAIL room and a registry-archived room.
 *
 * Call-site legs C1 to C9 and M1 (plan 415-08, design slice S3 "Call sites"):
 *   C1  birthRoom of a top-level room: ok true, result.hub.status written, the three files exist.
 *   C2  a born-wired child birth: ok true, bornResult.hub set, the child holds the three files.
 *   C3  a child birth with _faultInject s3: born_wired_incomplete; the child dir and its hub files do not exist.
 *   C4  the hub call is recorded after the STEP 4 registry commit (an order spy on ensureRoomHub reads the
 *       registry when it is called; no new fault seam, R-m8).
 *   C5  room_bind (in process, fake server): effective true and hub.status written; a second bind gives
 *       unchanged; a slug with no room on disk gives effective false, no hub key and no file.
 *   C6  openRoom with a session id: ok true, session_bound true, hub.status written.
 *   C7  room_bind of a GUARDRAIL.md room: hub.status sealed, no hub file.
 *   C8  ensureRoomHub stubbed to throw: room_bind stays ok and effective; birthRoom stays ok.
 *   C9  graph-catchup --trigger session_start writes AGENTS.md; --trigger stop does not.
 *       Phase 416 L4 (416-DESIGN 6.4): the hub step runs only in the room the session is bound to. With no
 *       --session neither trigger writes AGENTS.md; session_start with --session bound to the room writes it.
 *   M1  (D-m10) a motj-shaped hand AGENTS.md of 6,705 bytes: prints "M1 bytes <n>" after ensureRoomHub; n > 6,705.
 *
 * Every room lives in an isolated mkdtemp HOME (tests/fixtures/415/hub-fixtures.cjs). All text is synthetic.
 * No em or en dashes in this file.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const F = require('./fixtures/415/hub-fixtures.cjs');
const ROOT = F.ROOT;
const HUB_PATH = path.join(ROOT, 'lib', 'core', 'room-hub.cjs');
const TEMPLATE_PATH = path.join(ROOT, 'templates', 'room-hub', 'CLAUDE.md.tmpl');

let passed = 0;
let failed = 0;
const failedNames = [];
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('PASS: ' + name);
  } catch (e) {
    failed += 1;
    failedNames.push(name);
    console.log('FAIL: ' + name + '\n    ' + String((e && e.stack) || e).split('\n').slice(0, 6).join('\n    '));
  }
}
function check(cond, msg) { if (!cond) throw new Error(msg); }
function eq(a, b, msg) {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x !== y) throw new Error(msg + ' (expected ' + y + ', got ' + x + ')');
}

function hub() { return require(HUB_PATH); }
function seal() { return require(path.join(ROOT, 'lib', 'core', 'room-seal.cjs')); }
function aggregator() { return require(path.join(ROOT, 'lib', 'core', 'cross-room-aggregator.cjs')); }
function hubPaths(roomDir) {
  return ['AGENTS.md', 'ONTOLOGY.md', 'CLAUDE.md'].map((n) => path.join(roomDir, n));
}
function regPath() { return path.join(process.env.MINDRIAN_ROOMS_HOME, '.rooms', 'registry.json'); }
function setRegistry(slug, patch) {
  const p = regPath();
  const reg = JSON.parse(fs.readFileSync(p, 'utf8'));
  check(reg.rooms && reg.rooms[slug], 'registry entry for ' + slug);
  Object.assign(reg.rooms[slug], patch);
  fs.writeFileSync(p, JSON.stringify(reg, null, 2) + '\n', 'utf8');
}
// A synthetic mindrianOS-shaped hand CLAUDE.md of exactly n bytes, without an @AGENTS.md line.
function handClaude(n, eol) {
  const e = eol || '\n';
  let s = '# Room instructions (hand written)' + e + e + 'Read ROOM.md first. Agents live in AGENTS.md (no import line).' + e + e;
  let k = 0;
  while (Buffer.byteLength(s, 'utf8') < n - 90) { k += 1; s += 'Rule ' + k + ': keep the synthetic notes short and file them in the right nest.' + e; }
  s += 'z'.repeat(n - Buffer.byteLength(s, 'utf8') - e.length) + e;
  return s;
}

// ---- call-site legs (plan 415-08) -----------------------------------------------------------------------------------

const BIRTH_PATH = path.join(ROOT, 'lib', 'core', 'navigation', 'room-birth.cjs');
const OPEN_PATH = path.join(ROOT, 'lib', 'core', 'room-open.cjs');
const ROUTER_PATH = path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs');
const RUNNER_PATH = path.join(ROOT, 'scripts', 'graph-catchup.cjs');

function birthMod() { return require(BIRTH_PATH); }

// A top-level birth in its own isolated home; returns the birth result plus iso, roomDir and slug.
function bornTop(tag, extra) {
  const iso = F.H.mkIsolatedHome('415c-' + tag);
  const slug = 'c-' + tag;
  const b = F.H.birthFixtureRoom(Object.assign({ iso, slug, ventureText: 'A synthetic venture for the 415 call-site legs' }, extra || {}));
  return Object.assign({ iso }, b);
}

// A born-wired child under parent (same isolated home as the parent).
function bornChild(parent, slug, extra) {
  const roomDir = path.join(parent.iso.roomsHome, slug);
  const res = birthMod().birthRoom(Object.assign({
    slug,
    roomDir,
    sessionId: 'birth-' + slug,
    ventureText: 'A synthetic child venture',
    approvedBy: 'test-415',
    vname: slug,
    vstage: 'Pre-Opportunity',
    parent: parent.slug,
    parentRoomDir: parent.roomDir,
    bornWired: true,
    birthGate: { approved: true, canonical_verb: 'Approve' },
  }, extra || {}));
  return Object.assign({ roomDir }, res);
}

// Remove the three hub files (a room born before plan 415-08 has none).
function stripHub(roomDir) {
  for (const p of hubPaths(roomDir)) { try { fs.unlinkSync(p); } catch (_e) { /* absent */ } }
}

function makeFakeServer() {
  const tools = {};
  return {
    tools,
    tool(name, _d, _s, handler) { tools[name] = handler; },
    registerTool(name, _config, handler) { tools[name] = handler; },
    server: { getClientVersion() { return { name: 'claude-code', version: '2.1.0' }; }, getClientCapabilities() { return {}; } },
  };
}
function parseTool(res) {
  const text = res && res.content && res.content[0] && res.content[0].text;
  if (!text) return null;
  const marker = text.indexOf('\n\n## Suggested Next');
  try { return JSON.parse(marker === -1 ? text : text.slice(0, marker)); } catch (_e) { return null; }
}
let SERVER = null;
function bindServer() {
  if (SERVER) return SERVER;
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;
  const server = makeFakeServer();
  require(ROUTER_PATH).registerRouterTools(server, path.join(os.tmpdir(), 'no-such-boot-room-415'), ROOT, { compact: '' }, 'cli');
  if (typeof server.tools.room_bind !== 'function') throw new Error('room_bind not registered');
  SERVER = server;
  return server;
}
async function roomBind(room, sessionId) {
  return parseTool(await bindServer().tools.room_bind({ room }, { sessionId }));
}

// Run fn with process.cwd() in dir (outside the repository), always restored.
async function inDir(dir, fn) {
  const saved = process.cwd();
  process.chdir(dir);
  try { return await fn(); } finally { process.chdir(saved); }
}

// A synthetic motj-shaped hand AGENTS.md of exactly n bytes (no sentinel lines).
function handAgents(n) {
  let s = '# Agents for this room (hand written)\n\n## Who works here\n\n';
  let k = 0;
  while (Buffer.byteLength(s, 'utf8') < n - 120) {
    k += 1;
    s += '- Agent ' + k + ': reads the synthetic nest ' + (k % 11) + ', files notes, and never writes outside its lane.\n';
  }
  s += 'z'.repeat(n - Buffer.byteLength(s, 'utf8') - 1) + '\n';
  return s;
}

async function callSiteLegs() {
  await leg('C1 a top-level birth returns hub written and the three files exist', () => {
    const b = bornTop('c1');
    eq(b.ok, true, 'birth ok: ' + JSON.stringify(b && b.reason));
    check(b.hub && b.hub.status === 'written', 'result.hub: ' + JSON.stringify(b.hub));
    eq(b.hub.trigger, 'birth', 'hub trigger');
    for (const p of hubPaths(b.roomDir)) check(fs.existsSync(p), 'missing ' + path.basename(p));
  });

  await leg('C2 a born-wired child birth returns hub set and the child holds the three files', () => {
    const parent = bornTop('c2p');
    eq(parent.ok, true, 'parent birth');
    const child = bornChild(parent, 'c2-child');
    eq([child.ok, child.born_wired], [true, true], 'child birth: ' + JSON.stringify(child.reason));
    check(child.hub && (child.hub.status === 'written' || child.hub.status === 'unchanged'), 'bornResult.hub: ' + JSON.stringify(child.hub));
    for (const p of hubPaths(child.roomDir)) check(fs.existsSync(p), 'child missing ' + path.basename(p));
  });

  await leg('C3 a rolled-back child (fault s3) leaves no child dir and no hub files', () => {
    const parent = bornTop('c3p');
    eq(parent.ok, true, 'parent birth');
    const child = bornChild(parent, 'c3-child', { _faultInject: 's3' });
    eq([child.ok, child.reason], [false, 'born_wired_incomplete'], 'child result');
    check(!fs.existsSync(child.roomDir), 'child dir still exists');
    for (const p of hubPaths(child.roomDir)) check(!fs.existsSync(p), path.basename(p) + ' left behind');
  });

  await leg('C4 the birth hub call runs after the STEP 4 registry commit', () => {
    const h = hub();
    const orig = h.ensureRoomHub;
    const calls = [];
    let b;
    try {
      h.ensureRoomHub = function spy(roomDir, opts) {
        let registered = false;
        try {
          const reg = JSON.parse(fs.readFileSync(regPath(), 'utf8'));
          registered = Boolean(reg.rooms && reg.rooms[path.basename(roomDir)]);
        } catch (_e) { registered = false; }
        calls.push({ trigger: opts && opts.trigger, registered });
        return orig.call(this, roomDir, opts);
      };
      b = bornTop('c4');
    } finally {
      h.ensureRoomHub = orig;
    }
    eq(b.ok, true, 'birth ok');
    const birthCalls = calls.filter((c) => c.trigger === 'birth');
    eq(birthCalls.length, 1, 'one birth hub call: ' + JSON.stringify(calls));
    eq(birthCalls[0].registered, true, 'registry held the room when the hub ran');
  });

  await leg('C5 room_bind: effective gives hub written, then unchanged; a room not on disk gives no hub key and no file', async () => {
    const b = bornTop('c5');
    eq(b.ok, true, 'birth ok');
    stripHub(b.roomDir);
    await inDir(b.iso.home, async () => {
      const r1 = await roomBind(b.slug, 'c5-session');
      check(r1 && r1.ok === true && r1.effective === true, 'first bind: ' + JSON.stringify(r1));
      check(r1.hub && r1.hub.status === 'written', 'first bind hub: ' + JSON.stringify(r1.hub));
      eq(r1.hub.trigger, 'room_bind', 'hub trigger');
      for (const p of hubPaths(b.roomDir)) check(fs.existsSync(p), 'missing ' + path.basename(p));
      const r2 = await roomBind(b.slug, 'c5-session');
      check(r2 && r2.effective === true && r2.hub && r2.hub.status === 'unchanged', 'second bind: ' + JSON.stringify(r2 && r2.hub));
      const ghost = 'c5-ghost-room';
      const r3 = await roomBind(ghost, 'c5-session-ghost');
      check(r3 && r3.effective === false, 'ghost bind effective: ' + JSON.stringify(r3));
      check(!('hub' in r3), 'ghost bind has a hub key');
      for (const p of hubPaths(path.join(b.iso.roomsHome, ghost))) check(!fs.existsSync(p), 'ghost wrote ' + p);
    });
  });

  await leg('C6 openRoom with a session id gives ok, session_bound and hub written', () => {
    const b = bornTop('c6');
    eq(b.ok, true, 'birth ok');
    stripHub(b.roomDir);
    const opened = require(OPEN_PATH).openRoom({ room: b.slug, sessionId: 'c6-session', home: b.iso.roomsHome });
    eq([opened.ok, opened.session_bound], [true, true], 'openRoom: ' + JSON.stringify(opened));
    check(opened.hub && opened.hub.status === 'written', 'openRoom hub: ' + JSON.stringify(opened.hub));
    eq(opened.hub.trigger, 'open_room', 'hub trigger');
    for (const p of hubPaths(b.roomDir)) check(fs.existsSync(p), 'missing ' + path.basename(p));
  });

  await leg('C7 room_bind of a GUARDRAIL.md room gives hub sealed and no hub file', async () => {
    const b = bornTop('c7');
    eq(b.ok, true, 'birth ok');
    stripHub(b.roomDir);
    fs.writeFileSync(path.join(b.roomDir, 'GUARDRAIL.md'), '# Sealed\n', 'utf8');
    await inDir(b.iso.home, async () => {
      const r = await roomBind(b.slug, 'c7-session');
      check(r && r.ok === true, 'bind: ' + JSON.stringify(r));
      check(r.hub && r.hub.status === 'sealed', 'hub: ' + JSON.stringify(r.hub));
    });
    for (const p of hubPaths(b.roomDir)) check(!fs.existsSync(p), path.basename(p) + ' written in a sealed room');
  });

  await leg('C8 a throwing ensureRoomHub never changes ok: room_bind and birthRoom stay ok', async () => {
    const b = bornTop('c8');
    eq(b.ok, true, 'birth ok');
    const h = hub();
    const orig = h.ensureRoomHub;
    try {
      h.ensureRoomHub = () => { throw new Error('synthetic hub failure'); };
      await inDir(b.iso.home, async () => {
        const r = await roomBind(b.slug, 'c8-session');
        check(r && r.ok === true && r.effective === true, 'bind with a throwing hub: ' + JSON.stringify(r));
      });
      const b2 = bornTop('c8b');
      eq(b2.ok, true, 'birth with a throwing hub: ' + JSON.stringify(b2.reason));
    } finally {
      h.ensureRoomHub = orig;
    }
  });

  await leg('C9 graph-catchup: no bound session writes no AGENTS.md; session_start for the bound room writes it', () => {
    const b = bornTop('c9');
    eq(b.ok, true, 'birth ok');
    stripHub(b.roomDir);
    const env = Object.assign({}, b.iso.env);
    delete env.MOS_NO_GRAPH_CATCHUP;
    const agents = path.join(b.roomDir, 'AGENTS.md');
    const run = (trigger, session) => spawnSync(process.execPath, [RUNNER_PATH, '--cwd', b.roomDir, '--room', b.roomDir]
      .concat(session ? ['--session', session] : []).concat(['--trigger', trigger]),
      { cwd: b.iso.home, env, encoding: 'utf8', timeout: 120000 });
    const r1 = run('stop');
    eq(r1.status, 0, 'stop run exit: ' + r1.stderr);
    check(!fs.existsSync(agents), 'the stop trigger wrote AGENTS.md without a session');
    const r2 = run('session_start');
    eq(r2.status, 0, 'session_start run exit: ' + r2.stderr);
    check(!fs.existsSync(agents), 'the session_start trigger wrote AGENTS.md without a session');
    const bound = require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs')).addSessionRoom('c9-session', b.slug, { home: b.iso.roomsHome });
    check(bound && bound.effective === true, 'binding: ' + JSON.stringify(bound));
    const r3 = run('session_start', 'c9-session');
    eq(r3.status, 0, 'session_start run exit: ' + r3.stderr);
    check(fs.existsSync(agents), 'the session_start trigger did not write AGENTS.md for the bound room; stderr: ' + r3.stderr);
  });

  await leg('M1 (D-m10) a motj-shaped hand AGENTS.md of 6,705 bytes grows by the generated block', () => {
    const b = bornTop('m1');
    eq(b.ok, true, 'birth ok');
    stripHub(b.roomDir);
    const agents = path.join(b.roomDir, 'AGENTS.md');
    const hand = handAgents(6705);
    eq(Buffer.byteLength(hand, 'utf8'), 6705, 'synthetic size');
    fs.writeFileSync(agents, hand, 'utf8');
    const res = hub().ensureRoomHub(b.roomDir, { trigger: 'open_room' });
    eq(res.status, 'written', 'status');
    const n = fs.statSync(agents).size;
    console.log('M1 bytes ' + n);
    check(n > 6705, 'AGENTS.md size ' + n);
  });
}

async function main() {
  await leg('E1 a born room: status written; three files; CLAUDE.md equals the template bytes', () => {
    const r = F.bornRoom('e1');
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room' });
    eq([res.status, res.trigger], ['written', 'open_room'], 'result');
    for (const p of hubPaths(r.roomDir)) check(fs.existsSync(p), 'missing ' + path.basename(p));
    check(fs.readFileSync(path.join(r.roomDir, 'CLAUDE.md')).equals(fs.readFileSync(TEMPLATE_PATH)), 'CLAUDE.md is not the template');
    eq(res.claude_md && res.claude_md.created, true, 'claude_md.created');
    check(res.files && res.files.agents && res.files.ontology, 'files entries');
    eq(typeof res.over_cap, 'boolean', 'over_cap reported at the top level');
    const again = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room' });
    eq(again.status, 'unchanged', 'second call');
  });

  await leg('E2 a GUARDRAIL.md room: sealed, no file created, writeRoomClaudeMd writes nothing', () => {
    const r = F.bornRoom('e2');
    fs.writeFileSync(path.join(r.roomDir, 'GUARDRAIL.md'), '# Sealed\n', 'utf8');
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'room_bind' });
    eq([res.status, res.trigger], ['sealed', 'room_bind'], 'result');
    for (const p of hubPaths(r.roomDir)) check(!fs.existsSync(p), path.basename(p) + ' written in a sealed room');
    const c = hub().writeRoomClaudeMd(r.roomDir);
    eq(c.changed, false, 'writeRoomClaudeMd changed a sealed room');
    check(!fs.existsSync(path.join(r.roomDir, 'CLAUDE.md')), 'CLAUDE.md created in a sealed room');
  });

  await leg('E3 a registry-sealed room (slug passed): sealed, no file written', () => {
    const r = F.bornRoom('e3');
    setRegistry(r.slug, { sealed: true });
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'session_start', slug: r.slug });
    eq(res.status, 'sealed', 'status');
    for (const p of hubPaths(r.roomDir)) check(!fs.existsSync(p), path.basename(p) + ' written in a sealed room');
  });

  await leg('E4 a registry-archived room that is not sealed gets its hub', () => {
    const r = F.bornRoom('e4');
    setRegistry(r.slug, { status: 'archived' });
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room', slug: r.slug });
    eq(res.status, 'written', 'status');
    for (const p of hubPaths(r.roomDir)) check(fs.existsSync(p), 'missing ' + path.basename(p));
  });

  await leg('E5 a hand CLAUDE.md gains one @AGENTS.md first line, every other byte kept; second call no change', () => {
    const r = F.bornRoom('e5');
    const cp = path.join(r.roomDir, 'CLAUDE.md');
    const orig = handClaude(3898);
    eq(Buffer.byteLength(orig, 'utf8'), 3898, 'synthetic size');
    fs.writeFileSync(cp, orig, 'utf8');
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room' });
    eq(res.status, 'written', 'status');
    eq(res.claude_md && res.claude_md.inserted_line, true, 'inserted_line');
    const after = fs.readFileSync(cp);
    const first = Buffer.from('@AGENTS.md\n', 'utf8');
    check(after.subarray(0, first.length).equals(first), 'first line is not @AGENTS.md');
    check(after.subarray(first.length).equals(Buffer.from(orig, 'utf8')), 'bytes after the first line differ from the original');
    const mtime = fs.statSync(cp).mtimeMs;
    const res2 = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room' });
    eq(res2.claude_md && res2.claude_md.changed, false, 'second call changed CLAUDE.md');
    check(fs.readFileSync(cp).equals(after), 'second call bytes');
    eq(fs.statSync(cp).mtimeMs, mtime, 'second call mtime');
    // A CRLF file gets a CRLF line.
    const r2 = F.bornRoom('e5crlf');
    const cp2 = path.join(r2.roomDir, 'CLAUDE.md');
    const crlf = handClaude(1200, '\r\n');
    fs.writeFileSync(cp2, crlf, 'utf8');
    hub().writeRoomClaudeMd(r2.roomDir);
    check(fs.readFileSync(cp2).equals(Buffer.from('@AGENTS.md\r\n' + crlf, 'utf8')), 'CRLF insert');
  });

  await leg('E6 a CLAUDE.md with @AGENTS.md on its fifth line is not changed', () => {
    const r = F.bornRoom('e6');
    const cp = path.join(r.roomDir, 'CLAUDE.md');
    const text = '# Notes\n\nline three\nline four\n  @AGENTS.md  \r\nline six\n';
    fs.writeFileSync(cp, text, 'utf8');
    const mtime = fs.statSync(cp).mtimeMs;
    const res = hub().writeRoomClaudeMd(r.roomDir);
    eq(res.changed, false, 'changed');
    eq(fs.readFileSync(cp, 'utf8'), text, 'bytes');
    eq(fs.statSync(cp).mtimeMs, mtime, 'mtime');
  });

  await leg('E7 writeHubFiles stubbed to throw: status failed with a reason, no throw', () => {
    const r = F.bornRoom('e7');
    const h = hub();
    const orig = h.writeHubFiles;
    let res;
    try {
      h.writeHubFiles = () => { throw new Error('synthetic writer failure'); };
      res = h.ensureRoomHub(r.roomDir, { trigger: 'birth' });
    } finally {
      h.writeHubFiles = orig;
    }
    eq([res.status, res.trigger], ['failed', 'birth'], 'result');
    check(typeof res.reason === 'string' && res.reason.length > 0, 'reason: ' + JSON.stringify(res));
  });

  await leg('E8 no slug passed: the directory basename is the registry key', () => {
    const r = F.bornRoom('e8');
    eq(path.basename(r.roomDir), r.slug, 'fixture basename equals slug');
    setRegistry(r.slug, { sealed: true });
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'doctor_fix' });
    eq(res.status, 'sealed', 'status');
    for (const p of hubPaths(r.roomDir)) check(!fs.existsSync(p), path.basename(p) + ' written in a sealed room');
  });

  await leg('E9 one seal rule: aggregator equals room-seal; eureka projection still refuses GUARDRAIL and archived', () => {
    const r = F.bornRoom('e9');
    const home = process.env.MINDRIAN_ROOMS_HOME;
    const dirs = {};
    for (const s of ['e9-guard', 'e9-sealed', 'e9-open']) {
      dirs[s] = path.join(home, s);
      fs.mkdirSync(dirs[s], { recursive: true });
    }
    fs.writeFileSync(path.join(dirs['e9-guard'], 'GUARDRAIL.md'), '# Sealed\n', 'utf8');
    const reg = JSON.parse(fs.readFileSync(regPath(), 'utf8'));
    reg.rooms['e9-sealed'] = { abs_path: dirs['e9-sealed'], sealed: true };
    reg.rooms['e9-open'] = { abs_path: dirs['e9-open'], status: 'parked' };
    fs.writeFileSync(regPath(), JSON.stringify(reg, null, 2) + '\n', 'utf8');
    const got = {};
    for (const s of Object.keys(dirs)) {
      got[s] = [aggregator().isRoomSealed(dirs[s], s), seal().isRoomSealed(dirs[s], s)];
    }
    eq(got, { 'e9-guard': [true, true], 'e9-sealed': [true, true], 'e9-open': [false, false] }, 'aggregator vs room-seal');

    // Eureka projection (the 373-02 setup): a bound, ready room with one claim.
    const nav = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
    const sessionId = 'e9-415-session';
    const db = nav.openRoomDbForCaller(r.roomDir);
    let nodeId;
    try {
      const claim = nav.writeClaimNode(db, { knowledge_type: 'fact', text: 'Synthetic sensors detect a synthetic signal.', sessionId, sourceSegment: 'e9-415' });
      check(claim.ok === true, JSON.stringify(claim));
      nodeId = claim.node_id;
    } finally { nav.closeRoomDbForCaller(db); }
    require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs')).writeSessionBinding(sessionId, { bound: [r.slug], primary: r.slug, sticky: true }, { home });
    delete process.env.CLAUDE_ACTIVE_ROOM;
    const { project } = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'eureka-graph-projection.cjs'));
    eq(project({ node_ids: [nodeId] }, {}, { sessionId }).ok, true, 'control: an open room projects');
    const guard = path.join(r.roomDir, 'GUARDRAIL.md');
    fs.writeFileSync(guard, '# Sealed\n', 'utf8');
    eq(project({ node_ids: [nodeId] }, {}, { sessionId }).reason, 'room_sealed', 'GUARDRAIL room refused');
    fs.rmSync(guard);
    setRegistry(r.slug, { status: 'archived' });
    eq(project({ node_ids: [nodeId] }, {}, { sessionId }).reason, 'room_sealed', 'archived room refused');
  });

  await callSiteLegs();

  console.log('\ntest-415-ensure-room-hub: ' + passed + ' passed, ' + failed + ' failed');
  if (failed > 0) {
    console.log('failed: ' + failedNames.join(' | '));
    process.exit(1);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
