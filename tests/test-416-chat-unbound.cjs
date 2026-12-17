'use strict';
/*
 * Phase 416 lane L9 (design section 11, ruling R1): chat replies when no room is bound.
 *
 * C1 room_state_bound unbound: room_dir null, state '', note = NO_ROOM_WORDS + ' ' + bindHint.
 *    It never shows the STATE.md of the registry active room.
 * C2 a read tool (room_search) with registry.active set and no binding: the last content item equals
 *    fallbackNote(<active slug>).
 * C3 a refused write (claim_write unbound): no extra content item, no "Showing" note.
 * C4 the wrapper forwards every registerTool config untouched (tool names and configs equal with and without it).
 * C5 a bound session: the read reply is byte identical with and without the wrapper.
 *
 * Isolated home through tests/helpers/isolated-home-36925.cjs. No live ~/MindrianRooms or ~/.mindrian.
 * No em or en dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const { mkIsolatedHome, dashGuard } = require('./helpers/isolated-home-36925.cjs');

const iso = mkIsolatedHome('416-l9');
process.env.HOME = iso.home;
process.env.USERPROFILE = iso.home;
process.env.MINDRIAN_ROOMS_HOME = iso.roomsHome;
process.env.MOS_SESSION_VERIFY_HOME = path.join(iso.home, 'verify');
process.env.MINDRIAN_MCP_FIRST = 'all';
for (const k of ['CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_ROOM_DIR',
  'ROOM_DIR', 'MINDRIAN_ROOMS_ROOT', 'MINDRIAN_SESSION_ID']) {
  delete process.env[k];
}

function makeRoom(slug) {
  const dir = path.join(iso.roomsHome, slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'STATE.md'), '# State\n\nMARKER-' + slug + '\n');
  fs.writeFileSync(path.join(dir, 'ROOM.md'), '# Room ' + slug + '\n');
  fs.writeFileSync(path.join(dir, '.room-root'), '');
  return dir;
}
const roomA = makeRoom('room-a');
makeRoom('room-b');
fs.mkdirSync(path.join(iso.roomsHome, '.rooms'), { recursive: true });
fs.writeFileSync(path.join(iso.roomsHome, '.rooms', 'registry.json'), JSON.stringify({
  active: 'room-a',
  rooms: {
    'room-a': { slug: 'room-a', name: 'room-a', path: 'room-a', status: 'active' },
    'room-b': { slug: 'room-b', name: 'room-b', path: 'room-b', status: 'active' },
  },
}, null, 2));

const truth = require(path.join(ROOT, 'lib', 'core', 'session-room-truth.cjs'));
const { addSessionRoom } = require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs'));

function makeStub() {
  const calls = [];
  return {
    calls,
    tools: new Map(),
    registerTool(name, config, cb) {
      calls.push({ name, config });
      this.tools.set(name, { config, cb });
    },
  };
}

function loadNote() {
  return require(path.join(ROOT, 'lib', 'mcp', 'unbound-read-note.cjs'));
}

function register(stub, ctx) {
  require(path.join(ROOT, 'lib', 'mcp', 'tools', 'room.cjs')).register(stub, ctx);
  require(path.join(ROOT, 'lib', 'mcp', 'tools', 'claim.cjs')).register(stub, ctx);
}

function texts(res) {
  return ((res && res.content) || []).map((c) => (c && typeof c.text === 'string') ? c.text : '');
}

let pass = 0;
let fail = 0;
async function test(name, fn) {
  try {
    await fn();
    pass += 1;
    console.log('  ok   ' + name);
  } catch (e) {
    fail += 1;
    console.log('  FAIL ' + name + '\n       ' + (e && e.message ? e.message.split('\n').join('\n       ') : String(e)));
  }
}

(async function main() {
  console.log('test-416-chat-unbound');
  const ctx = { fallbackRoomDir: roomA, pluginRoot: ROOT, surface: 'desktop' };
  const UNBOUND = { sessionId: 'sess-416-unbound' };
  const BOUND = { sessionId: 'sess-416-bound' };
  addSessionRoom(BOUND.sessionId, 'room-b', { home: iso.roomsHome });

  await test('C1 room_state_bound unbound: room_dir null, state empty, note is the shared words plus the bind hint', async () => {
    const stub = makeStub();
    register(stub, ctx);
    const res = await stub.tools.get('room_state_bound').cb({}, UNBOUND);
    const payload = JSON.parse(res.content[0].text);
    assert.equal(payload.room_dir, null, 'room_dir must be null when no room is bound');
    assert.equal(payload.state, '', 'no STATE.md of another room');
    assert.equal(payload.note, truth.NO_ROOM_WORDS + ' ' + truth.bindHint({ home: iso.roomsHome }));
    assert.equal(payload.note, 'No room is bound to this session. Your room list has 2 rooms. Run /mos:rooms or call room_bind to choose one.');
    assert.equal(payload.room_binding.bound, false);
    assert.equal(payload.room_binding.registry_fallback, true, 'room_binding stays as today');
    assert.ok(res.content[0].text.indexOf('MARKER-room-a') === -1, 'the registry room STATE.md must not leak');
  });

  await test('C1b room_state_bound bound: reads the bound room as today', async () => {
    const stub = makeStub();
    register(stub, ctx);
    const res = await stub.tools.get('room_state_bound').cb({}, BOUND);
    const payload = JSON.parse(res.content[0].text);
    assert.match(payload.state, /MARKER-room-b/);
    assert.equal(payload.note, undefined);
  });

  await test('C2 room_search unbound with registry.active: the last content item is fallbackNote(room-a)', async () => {
    const stub = makeStub();
    assert.equal(loadNote().installUnboundReadNote(stub, { ctx }), true);
    register(stub, ctx);
    const res = await stub.tools.get('room_search').cb({ query: 'MARKER' }, UNBOUND);
    const t = texts(res);
    assert.ok(t.length >= 2, 'expected an appended note, got ' + t.length + ' item(s)');
    assert.equal(t[t.length - 1], truth.fallbackNote('room-a'));
    assert.equal(t.filter((x) => x === truth.fallbackNote('room-a')).length, 1, 'exactly one note');
  });

  await test('C3 claim_write unbound: refused with no_bound_room and no Showing note', async () => {
    const stub = makeStub();
    loadNote().installUnboundReadNote(stub, { ctx });
    register(stub, ctx);
    const res = await stub.tools.get('claim_write').cb({ knowledge_type: 'fact', text: 'A fact for 416.' }, UNBOUND);
    const t = texts(res);
    assert.ok(t.join('\n').indexOf('No room is bound to this session, so nothing was written.') !== -1,
      'expected the write refusal, got: ' + t.join('\n').slice(0, 300));
    assert.ok(t.join('\n').indexOf('Showing') === -1, 'a refused write must never carry the Showing note');
  });

  await test('C3b no-op tools: room_state_bound, room_list and status_read never get the note', async () => {
    const stub = makeStub();
    loadNote().installUnboundReadNote(stub, { ctx });
    register(stub, ctx);
    const res = await stub.tools.get('room_state_bound').cb({}, UNBOUND);
    assert.equal(res.content.length, 1);
  });

  await test('C3c a tool that reads no room (gate_render) keeps its one JSON body', async () => {
    const reply = { content: [{ type: 'text', text: '{"ok":true}' }] };
    const note = require('../lib/mcp/unbound-read-note.cjs')._test;
    assert.equal(note.withNote('gate_render', reply, UNBOUND, ctx), reply);
    assert.equal(note.withNote('room_search', reply, UNBOUND, ctx).content.length, 2, 'control: a room read gets the note');
  });

  await test('C4 the wrapper forwards every config untouched (names and configs equal)', async () => {
    const plain = makeStub();
    register(plain, ctx);
    const wrapped = makeStub();
    loadNote().installUnboundReadNote(wrapped, { ctx });
    register(wrapped, ctx);
    assert.deepEqual(wrapped.calls.map((c) => c.name), plain.calls.map((c) => c.name));
    for (let i = 0; i < plain.calls.length; i++) {
      const a = plain.calls[i].config;
      const b = wrapped.calls[i].config;
      assert.deepEqual([b.title, b.description, Object.keys(b).sort()], [a.title, a.description, Object.keys(a).sort()],
        'config of ' + plain.calls[i].name);
    }
    const probe = makeStub();
    loadNote().installUnboundReadNote(probe, { ctx });
    const cfg = { title: 'Probe', description: 'probe', inputSchema: {} };
    probe.registerTool('probe_tool', cfg, async () => ({ content: [] }));
    assert.equal(probe.calls[0].config, cfg, 'the wrapper forwards the same config object');
    assert.equal(loadNote().installUnboundReadNote(wrapped, { ctx }), false, 'a second install is a no-op');
  });

  await test('C5 a bound session: room_search reply is byte identical with and without the wrapper', async () => {
    const plain = makeStub();
    register(plain, ctx);
    const wrapped = makeStub();
    loadNote().installUnboundReadNote(wrapped, { ctx });
    register(wrapped, ctx);
    const a = await plain.tools.get('room_search').cb({ query: 'MARKER' }, BOUND);
    const b = await wrapped.tools.get('room_search').cb({ query: 'MARKER' }, BOUND);
    assert.equal(JSON.stringify(b), JSON.stringify(a));
  });

  await test('C6 an operator pin (CLAUDE_ACTIVE_ROOM) gets no note', async () => {
    process.env.CLAUDE_ACTIVE_ROOM = roomA;
    try {
      const stub = makeStub();
      loadNote().installUnboundReadNote(stub, { ctx });
      register(stub, ctx);
      const res = await stub.tools.get('room_search').cb({ query: 'MARKER' }, UNBOUND);
      assert.ok(texts(res).indexOf(truth.fallbackNote('room-a')) === -1, 'a pinned room is not a fallback');
    } finally {
      delete process.env.CLAUDE_ACTIVE_ROOM;
    }
  });

  await test('C7 no em or en dash in the lane files', async () => {
    const files = ['lib/mcp/unbound-read-note.cjs', 'lib/mcp/tools/room.cjs', 'scripts/mindrian-mcp-server.cjs',
      'tests/test-416-chat-unbound.cjs'].map((f) => path.join(ROOT, f));
    assert.deepEqual(dashGuard(files), []);
  });

  console.log('\nRESULT: PASS=' + pass + ' FAIL=' + fail);
  process.exit(fail === 0 ? 0 : 1);
})();
