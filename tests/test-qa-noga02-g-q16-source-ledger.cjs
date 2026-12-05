'use strict';
// QA NOGA-02 Q-16: an evidence source ledger visible while working. claim_read shows, for each claim in view,
// the plain list of sources behind it: an outside source that was retrieved, a note in this room, a recorded
// check, or none. Synthetic temp rooms only. No em-dashes.
process.env.MINDRIAN_MCP_FIRST = 'all';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q16-home-'));
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q16-rooms-'));
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_BRAIN_KEY;

const REPO = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
const { registerRouterTools } = require(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs'));
const { registerCoreTools } = require(path.join(REPO, 'lib', 'mcp', 'register-core-tools.cjs'));

let passed = 0;
let failed = 0;
async function check(label, fn) {
  try { await fn(); passed += 1; process.stdout.write('ok - ' + label + '\n'); }
  catch (e) { failed += 1; process.stdout.write('FAIL - ' + label + '\n  ' + (e && e.message) + '\n'); }
}

const roomDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q16-room-'));
closeRoomDb(openRoomDb(roomDir));
const ids = {};
{
  const db = navigation.openRoomDbForCaller(roomDir);
  try {
    const claim = (text, sid) => navigation.writeClaimNode(db, { knowledge_type: 'fact', text, sessionId: sid }).node_id;
    ids.retrieved = claim('Onset order differs by site in the registry.', 'q16-a');
    ids.ownNote = claim('Our notes pair visit timing with decline.', 'q16-b');
    ids.bare = claim('The order looks stable.', 'q16-c');
    ids.note = claim('A filed note in this room about visit timing.', 'q16-d');
    ids.supported = claim('Visit timing predicts decline in the cohort.', 'q16-e');
    ids.supporter = claim('A cohort note that backs the timing claim.', 'q16-f');
    const ev = navigation.writeEvidenceClaim(db, { topic: 'registry', source: 'fixture', url: 'https://example.org/registry-paper',
      retrieved_at: '2026-12-03', evidence_tier: 'Academic', summary: 'registry paper', sessionId: 'q16-src' });
    ids.evidence = ev.node_id || ev.id;
    assert.equal(navigation.writeEdge(db, { source_id: ids.retrieved, target_id: ids.evidence, edge_type: 'SOURCED_FROM', properties: {} }).ok, true);
    assert.equal(navigation.writeEdge(db, { source_id: ids.ownNote, target_id: ids.note, edge_type: 'SOURCED_FROM', properties: {} }).ok, true);
    assert.equal(navigation.recordClaimVerification(db, { claim_id: ids.ownNote, against_id: 'person:study-lead', against_kind: 'person',
      method: 'ask', result: 'inconclusive', rung: 5, checked_by: 'user', checked_at: '2026-12-04T00:00:00.000Z' }).ok, true);
    // SUPPORTS points from the evidence to the claim it backs (the direction findUnsupportedClaims reads).
    assert.equal(navigation.writeEdge(db, { source_id: ids.supporter, target_id: ids.supported, edge_type: 'SUPPORTS', properties: {} }).ok, true);
  } finally { navigation.closeRoomDbForCaller(db); }
}

function claimRead() {
  const captured = new Map();
  const server = {
    tool: (name, d, s, handler) => captured.set(name, { description: d, handler }),
    registerTool: (name, cfg, handler) => captured.set(name, { description: (cfg || {}).description, handler }),
  };
  registerRouterTools(server, roomDir, REPO, { full: '' }, 'cli');
  registerCoreTools(server, { fallbackRoomDir: roomDir, pluginRoot: REPO, surface: 'cli' });
  return captured.get('claim_read');
}
function payloadOf(raw) { return JSON.parse((raw && raw.content && raw.content[0] && raw.content[0].text) || '{}'); }

(async () => {
  const tool = claimRead();
  const listed = payloadOf(await tool.handler({ limit: 20 }, { sessionId: 's-q16' }));
  const byId = new Map((listed.claims || []).map((c) => [c.claim_id, c]));

  await check('a claim with a retrieved outside source lists it with its address and retrieval date', async () => {
    const c = byId.get(ids.retrieved);
    assert.ok(c && Array.isArray(c.sources), JSON.stringify(c));
    const s = c.sources.find((x) => x.kind === 'outside_source');
    assert.ok(s, JSON.stringify(c.sources));
    assert.equal(s.url, 'https://example.org/registry-paper');
    assert.equal(s.retrieved_at, '2026-12-03');
  });

  await check('a claim resting on a note in this room says so, apart from outside sources', async () => {
    const c = byId.get(ids.ownNote);
    assert.ok(c.sources.some((x) => x.kind === 'room_note' && x.node_id === ids.note), JSON.stringify(c.sources));
    assert.ok(!c.sources.some((x) => x.kind === 'outside_source'));
    assert.ok(c.sources.some((x) => x.kind === 'recorded_check' && x.against_kind === 'person'), JSON.stringify(c.sources));
  });

  await check('a claim with no source says none recorded', async () => {
    const c = byId.get(ids.bare);
    assert.deepEqual(c.sources, []);
    assert.match(c.sources_plain, /No source recorded/);
  });

  await check('a note that SUPPORTS a claim is listed as a source of that claim (inbound edge)', async () => {
    const c = byId.get(ids.supported);
    assert.ok(c.sources.some((x) => x.kind === 'room_note' && x.node_id === ids.supporter && x.via === 'SUPPORTS'), JSON.stringify(c.sources));
  });

  await check('a claim that SUPPORTS another claim does not list the claim it backs as its own source', async () => {
    const c = byId.get(ids.supporter);
    assert.ok(!c.sources.some((x) => x.node_id === ids.supported), JSON.stringify(c.sources));
  });

  await check('the rendered list shows a plain sources line under each claim', async () => {
    const text = listed.rendered && listed.rendered.claims;
    assert.match(text, /sources: 1 outside source \(example\.org, retrieved 2026-12-03\)/);
    assert.match(text, /sources: 1 note in this room; 1 recorded check \(person, inconclusive\)/);
    assert.match(text, /sources: No source recorded/);
  });

  await check('reopening one claim shows its sources list', async () => {
    const one = payloadOf(await tool.handler({ claim_id: ids.retrieved }, { sessionId: 's-q16' }));
    assert.ok(Array.isArray(one.claim.sources) && one.claim.sources.length === 1, JSON.stringify(one.claim));
    assert.match(one.rendered.claim, /Sources:/);
    assert.match(one.rendered.claim, /outside source: https:\/\/example\.org\/registry-paper \(retrieved 2026-12-03\)/);
  });

  process.stdout.write('\n' + passed + ' passed, ' + failed + ' failed\n');
  process.exit(failed === 0 ? 0 : 1);
})();
