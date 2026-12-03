#!/usr/bin/env node
'use strict';
// QA sweep NOGA-02, lane A (2026-12-03). One test per field finding:
//   Q-01 room_create offers a blueprint choice, shows the filing table, and
//        says that the blueprint is fixed at birth (archive and create again).
//   Q-05 a "Status:" style metadata line is never the claim text of a filed note.
//   Q-12 the artifact_file receipt says whether any written link leaves the room.
//   Q-03 a Part 8 egress refusal names the category that tripped it, never the content.
// Run: node --test tests/test-qa-noga02-lane-a.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');

// ---------------------------------------------------------------- helpers
function bornRoom(blueprintFamily) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-noga02-a-'));
  const prior = process.env.MINDRIAN_ROOMS_HOME;
  process.env.MINDRIAN_ROOMS_HOME = home;
  const { birthRoom } = require(path.join(REPO, 'lib/core/navigation/room-birth.cjs'));
  const roomDir = path.join(home, 'lane-a');
  const r = birthRoom({ slug: 'lane-a', roomDir, sessionId: 's-lane-a', ventureText: 'x', jtbd: 'x',
    blueprintFamily: blueprintFamily || 'venture', approvedBy: 'test' });
  assert.equal(r.ok, true, JSON.stringify(r).slice(0, 400));
  return { home, roomDir, restore() { if (prior === undefined) delete process.env.MINDRIAN_ROOMS_HOME; else process.env.MINDRIAN_ROOMS_HOME = prior; fs.rmSync(home, { recursive: true, force: true }); } };
}
function fileInto(roomDir, params) {
  const navigation = require(path.join(REPO, 'lib/core/navigation.cjs'));
  const { _internal } = require(path.join(REPO, 'lib/mcp/tools/views.cjs'));
  const db = navigation.openRoomDbForCaller(roomDir);
  assert(db, 'room db opens');
  try {
    const result = _internal.fileArtifact(db, roomDir, params);
    const nodeText = result.reasoning_node && result.reasoning_node.node_id
      ? JSON.parse(db.prepare('SELECT properties FROM nodes WHERE id = ?').get(result.reasoning_node.node_id).properties).text
      : null;
    return { result, nodeText };
  } finally { navigation.closeRoomDbForCaller(db); }
}

// ---------------------------------------------------------------- Q-01
test('Q-01 the scaffold lists every blueprint family with its filing table', () => {
  const scaffold = require(path.join(REPO, 'lib/core/room-skeleton-scaffold.cjs'));
  assert.equal(typeof scaffold.listBlueprintFamilies, 'function');
  const fams = scaffold.listBlueprintFamilies();
  const names = fams.map(f => f.family);
  for (const n of ['venture', 'exploration', 'hypothesis', 'program']) assert(names.includes(n), n);
  assert(!names.some(n => n.startsWith('_')), 'no comment or schema keys');
  const exploration = fams.find(f => f.family === 'exploration');
  assert.deepEqual(exploration.sections, ['problem-definition', 'opportunity-bank', 'market-analysis', 'competitive-analysis']);
  // Only sections the scaffold can create are listed (hypothesis names "assumptions", which is not one).
  assert(!fams.find(f => f.family === 'hypothesis').sections.includes('assumptions'));
  assert(exploration.description.length > 0);
});

test('Q-01 room_create takes a blueprint, previews the filing table, and births that shape', async () => {
  const { Client } = require('@modelcontextprotocol/client');
  const { StdioClientTransport } = require('@modelcontextprotocol/client/stdio');
  const { hermeticEnv, LOCAL_SERVER } = require('./helpers/mcp-wire-267.cjs');
  const fixture = hermeticEnv();
  const transport = new StdioClientTransport({ command: process.execPath, args: [LOCAL_SERVER], env: fixture.env, stderr: 'pipe' });
  const client = new Client({ name: 'lane-a-test', version: '1' }, { capabilities: {} });
  const unpack = r => r.structuredContent || JSON.parse(r.content.find(i => i.type === 'text').text);
  try {
    await client.connect(transport);
    const listed = await client.listTools();
    const tool = listed.tools.find(t => t.name === 'room_create');
    const bp = tool.inputSchema.properties.blueprint;
    assert(bp, 'room_create declares a blueprint input');
    assert(Array.isArray(bp.enum) && bp.enum.includes('exploration') && bp.enum.includes('venture'), JSON.stringify(bp));
    assert.match(tool.description, /fixed at birth/i, 'the description says the blueprint is fixed at birth');

    // Default: venture, with the other choices listed.
    const plain = unpack(await client.callTool({ name: 'room_create', arguments: { name: 'Plain room', purpose: 'p', slug: 'plain-room' } }));
    assert.equal(plain.ok, true, JSON.stringify(plain));
    assert.equal(plain.preview.blueprint, 'venture');
    assert(plain.preview.blueprint_choices.some(c => c.family === 'exploration' && c.description));
    assert.equal(plain.preview.filing_table.length, 11);

    // Chosen: exploration.
    const prev = unpack(await client.callTool({ name: 'room_create', arguments: { name: 'Research room', purpose: 'Study a cell pathway', slug: 'research-room', blueprint: 'exploration' } }));
    assert.equal(prev.ok, true, JSON.stringify(prev));
    assert.equal(prev.preview.blueprint, 'exploration');
    assert.deepEqual(prev.preview.filing_table.map(r => r.section), ['problem-definition', 'opportunity-bank', 'market-analysis', 'competitive-analysis']);
    assert(prev.preview.filing_table.every(r => typeof r.holds === 'string' && r.holds.length > 0), 'each row says what the section holds');
    assert.match(prev.preview.blueprint_note, /archive/i);
    const approve = prev.gate.card.options.find(o => o.id === 'approve');
    assert.match(approve.preview, /exploration/);
    assert.match(approve.preview, /problem-definition/);

    const made = unpack(await client.callTool({ name: 'gate_answer', arguments: { gate_id: prev.gate.gate_id, chosen: ['approve'], verdict: 'approve' } }));
    assert.equal(made.room_creation.created, true, JSON.stringify(made).slice(0, 600));
    assert.equal(made.room_creation.blueprint, 'exploration');
    const dir = path.join(fixture.dirs.roomsHome, 'research-room');
    assert(fs.existsSync(path.join(dir, 'problem-definition')));
    assert(!fs.existsSync(path.join(dir, 'legal-ip')), 'a research room is not born venture-shaped');
    assert(!fs.existsSync(path.join(dir, 'financial-model')));
  } finally {
    try { await client.close(); } catch (_e) { /* closed */ }
    try { await transport.close(); } catch (_e) { /* closed */ }
    fixture.cleanup();
  }
});

// ---------------------------------------------------------------- Q-05
test('Q-05 a Status: line is never the claim text of a filed note', () => {
  const room = bornRoom();
  try {
    const content = '---\ntitle: pathway note\n---\n# Pathway note\n\nStatus: draft\nDate: 2026-12-01\nAuthor: navigator\n\nThe kinase blocks the second step of the pathway.\n';
    const { result, nodeText } = fileInto(room.roomDir, { section: 'problem-definition', filename: 'pathway-note', content });
    assert.equal(result.ok, true, JSON.stringify(result).slice(0, 400));
    assert.equal(nodeText, 'The kinase blocks the second step of the pathway.');

    const onlyMeta = '# Pathway open question\n\nStatus: open\n**Owner:** navigator\n';
    const second = fileInto(room.roomDir, { section: 'problem-definition', filename: 'open-question', content: onlyMeta });
    assert.equal(second.nodeText, 'Pathway open question', 'with no prose line, the heading is the text, not a metadata line');

    // A real sentence with a colon is still prose.
    const prose = '# N\n\nKey finding: the kinase blocks the second step in three of four assays.\n';
    const third = fileInto(room.roomDir, { section: 'problem-definition', filename: 'finding', content: prose });
    assert.equal(third.nodeText, 'Key finding: the kinase blocks the second step in three of four assays.');
  } finally { room.restore(); }
});

// ---------------------------------------------------------------- Q-12
test('Q-12 the filing receipt says whether any link leaves the room', () => {
  const room = bornRoom();
  try {
    const content = '---\nmethodology: Lean Canvas\n---\n# Canvas\n\nThe segment is hospital labs.\n';
    const { result } = fileInto(room.roomDir, { section: 'problem-definition', filename: 'canvas', content });
    assert.equal(result.ok, true);
    const links = result.links;
    assert(links && typeof links === 'object', 'receipt carries a links block');
    assert.equal(links.leaves_room, false);
    assert.equal(links.scope, 'room_local');
    assert(Array.isArray(links.written));
    assert(links.written.length >= 1, JSON.stringify(links));
    for (const l of links.written) {
      assert.equal(l.stays_in_room, true, JSON.stringify(l));
      assert(['job_anchor', 'methodology_framework', 'room_node'].includes(l.target_kind), l.target_kind);
    }
    const anchor = links.written.find(l => l.target_kind === 'job_anchor');
    assert(anchor, 'the job anchor link is listed: ' + JSON.stringify(links.written));
    assert.match(links.plain, /stay(s)? in this room/i);
    assert.match(links.plain, /nothing was sent/i);
  } finally { room.restore(); }
});

// ---------------------------------------------------------------- Q-03
test('Q-03 the guard names the tripping category from a closed set, never content', () => {
  const guard = require(path.join(REPO, 'lib/core/part8-egress-guard.cjs'));
  assert.equal(typeof guard.trippedBy, 'function');
  const cases = [
    [{ verdict: 'block', class: 'room_content', token_class: 'person', reason: 'x' }, 'person'],
    [{ verdict: 'block', class: 'content_set', token_class: null, reason: 'string_over_cap', leaf_path: 'question' }, 'string_over_cap'],
    [{ verdict: 'block', class: 'content_set', reason: 'forbidden pattern hit: SECRET-PATTERN-SOURCE' }, 'forbidden_pattern'],
    [{ verdict: 'ambiguous', class: 'freeform_unproven' }, 'unproven_free_text'],
    [{ verdict: 'block', class: 'room_check_unavailable' }, 'room_check_unavailable'],
    [{ verdict: 'block', class: 'content_set', token_class: null, reason: 'over_budget', over_budget: 'depth' }, 'over_budget'],
    [{ verdict: 'block', class: 'content_set', token_class: null, reason: 'the string carries a credential-shaped token' }, 'credential_token'],
  ];
  for (const [verdict, code] of cases) {
    const t = guard.trippedBy(verdict);
    assert.equal(t.code, code, JSON.stringify(verdict));
    assert(typeof t.label === 'string' && t.label.length > 0);
    assert(!t.label.includes('SECRET-PATTERN-SOURCE'));
    assert(Object.prototype.hasOwnProperty.call(guard.TRIP_CATEGORIES, t.code));
  }
});

test('Q-03 the refusal names the category in its reason and a typed field', () => {
  const rm = require(path.join(REPO, 'lib/core/refusal-messaging.cjs'));
  const guard = require(path.join(REPO, 'lib/core/part8-egress-guard.cjs'));
  const unproven = rm.refusalResponse('egress_blocked', { tool: 'brain_ask', egress_class: 'freeform_unproven' });
  assert.equal(unproven.tripped_by, 'unproven_free_text');
  assert(unproven.reason.includes(guard.TRIP_CATEGORIES.unproven_free_text), unproven.reason);
  const person = rm.refusalResponse('egress_blocked', { tool: 'brain_ask', egress_class: 'room_content', token_class: 'person' });
  assert.equal(person.tripped_by, 'person');
  assert(person.reason.includes(guard.TRIP_CATEGORIES.person), person.reason);
  // A caller string in tripped_by is dropped; only a closed code rides.
  const forged = rm.refusalResponse('egress_blocked', { tool: 'brain_ask', egress_class: 'content_set', tripped_by: 'Acme Labs secret' });
  assert.notEqual(forged.tripped_by, 'Acme Labs secret');
  assert(!forged.reason.includes('Acme'));
  assert(rm.renderRefusal('egress_blocked', { tool: 'brain_ask', egress_class: 'freeform_unproven' }).includes(guard.TRIP_CATEGORIES.unproven_free_text));
});

test('Q-03 the brain-client sentinel carries the category and a true reason line', () => {
  const bc = require(path.join(REPO, 'lib/core/brain-client.cjs'));
  assert.equal(typeof bc._egressBlockedSentinel, 'function');
  const s = bc._egressBlockedSentinel('brain_ask', { verdict: 'ambiguous', class: 'freeform_unproven', reason: 'free-form string not proven' });
  assert.equal(s.tripped_by, 'unproven_free_text');
  assert(!/names something from this room/.test(s.reason), 'an unproven question is not called room content: ' + s.reason);
  const p = bc._egressBlockedSentinel('brain_ask', { verdict: 'block', class: 'room_content', token_class: 'person', reason: 'r' });
  assert.equal(p.tripped_by, 'person');
});
