#!/usr/bin/env node
'use strict';
/*
 * Phase 416 lane L5 (design section 7.2): the room_startup briefing offers the term card.
 *
 *   O1  a room with a proposed concept: briefing.terms is the exact sentence, and room_startup still returns one
 *       F.1 next-move card (no term card is drawn here).
 *   O2  a room with no proposed concept: briefing has no terms key.
 *
 * Harness: one stdio MindrianOS server under an isolated HOME (tests/helpers/isolated-home-36925.cjs), the
 * test-startup-flows.cjs call shape. The concept is written through navigation.writeConceptNode. Synthetic text only.
 * Hyphens only.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

try { require('node:sqlite'); } catch (_e) {
  process.stdout.write('SKIP test-416-startup-offers.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const { Client } = require('@modelcontextprotocol/client');
const { StdioClientTransport } = require('@modelcontextprotocol/client/stdio');
const { LOCAL_SERVER } = require('./helpers/mcp-wire-267.cjs');
const { mkIsolatedHome } = require('./helpers/isolated-home-36925.cjs');

const TERMS_LINE = 'Some room terms wait for a yes or no. Ask for the term card to settle them.';

const unpack = (result) => {
  if (result.structuredContent) return result.structuredContent;
  const text = result.content.find((item) => item.type === 'text').text;
  try { return JSON.parse(text); } catch (_) { return { ok: false, detail: text }; }
};

function isolatedEnv(label) {
  const iso = mkIsolatedHome('416-l5-' + label);
  const env = Object.assign({}, iso.env);
  delete env.MINDRIAN_BRAIN_KEY;
  delete env.MINDRIAN_MCP_FIRST;
  delete env.MINDRIAN_MCP_DAEMON;
  delete env.MINDRIAN_ROOM;
  delete env.CLAUDE_ACTIVE_ROOM;
  env.MOS_SESSION_VERIFY_HOME = path.join(iso.home, 'verify');
  fs.mkdirSync(env.MOS_SESSION_VERIFY_HOME, { recursive: true });
  env.MINDRIAN_TRANSPORT = 'stdio';
  env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
  return { iso, env };
}

async function openSession(env) {
  const transport = new StdioClientTransport({ command: process.execPath, args: [LOCAL_SERVER], env, stderr: 'pipe' });
  const client = new Client({ name: 'ChatGPT', version: 'startup-416' }, { capabilities: { extensions: { 'io.modelcontextprotocol/ui': {} } } });
  await client.connect(transport);
  return {
    async call(name, args = {}) {
      const result = await client.callTool({ name, arguments: args });
      assert(!result.isError, JSON.stringify(result).slice(0, 600));
      return unpack(result);
    },
    async close() { await client.close(); await transport.close(); },
  };
}

async function roomWithStartup(label, seed) {
  const { iso, env } = isolatedEnv(label);
  let session;
  try {
    session = await openSession(env);
    const slug = 'room-416-' + label;
    const preview = await session.call('room_create', { name: 'Room ' + label, purpose: 'Synthetic purpose for the startup offer test', slug });
    const created = await session.call('gate_answer', { gate_id: preview.gate.gate_id, chosen: ['approve'], verdict: 'approve' });
    assert.equal(created.room_creation.created, true, JSON.stringify(created).slice(0, 400));
    const dir = path.join(iso.roomsHome, slug);
    assert.equal((await session.call('room_bind', { room: slug })).bound, true);
    if (seed) {
      process.env.HOME = iso.home;
      process.env.MINDRIAN_ROOMS_HOME = iso.roomsHome;
      const nav = require('../lib/core/navigation.cjs');
      const db = nav.openRoomDbForCaller(dir);
      assert(db, 'room db opens for the test writer');
      try {
        const r = nav.writeConceptNode(db, { name: 'alder term', kind: 'thing', from: 'framework_run' });
        assert(r && r.ok === true, JSON.stringify(r));
      } finally { nav.closeRoomDbForCaller(db); }
    }
    return await session.call('room_startup');
  } finally {
    if (session) await session.close();
    iso.cleanup();
  }
}

let passed = 0;
let failed = 0;
async function leg(name, fn) {
  try { await fn(); console.log('  ok - ' + name); passed += 1; }
  catch (e) { console.log('  FAIL - ' + name + ' :: ' + String((e && e.message) || e).split('\n')[0].slice(0, 400)); failed += 1; }
}

(async () => {
  console.log('test-416-startup-offers');
  await leg('O1 a proposed concept puts the term line in the briefing; one F.1 card stays', async () => {
    const out = await roomWithStartup('o1', true);
    assert.equal(out.ok, true, JSON.stringify(out).slice(0, 400));
    assert.equal(out.briefing.terms, TERMS_LINE, 'briefing.terms: ' + JSON.stringify(out.briefing.terms));
    assert.ok(out.briefing.next_move, 'the next-move card is still there');
  });
  await leg('O2 no proposed concept: the briefing has no terms key', async () => {
    const out = await roomWithStartup('o2', false);
    assert.equal(out.ok, true, JSON.stringify(out).slice(0, 400));
    assert.equal(Object.prototype.hasOwnProperty.call(out.briefing, 'terms'), false, 'terms key absent');
  });
  console.log('');
  console.log('test-416-startup-offers: ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed > 0 ? 1 : 0);
})();
