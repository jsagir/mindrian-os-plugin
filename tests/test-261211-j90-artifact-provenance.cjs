#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-j90 (handoff item 4, "claims born unconnected"): artifact_file legs.
 *
 * artifact_file writes a claim:artifact:<id> reasoning node. Before this task
 * that node linked only to its job anchor and to caller evidence ids, never to
 * the Artifact node the same filing indexes. Now it gets one SOURCED_FROM edge
 * to its own Artifact node (the id graph_index.node_id returns), in the same
 * write unit as the claim node, and the receipt's links block lists it.
 *
 * HARNESS. The tests/test-36925-an01.cjs fake-server seam (isolated home,
 * birthFixtureRoom, room_bind, the registered handlers called directly).
 *
 * Legs:
 *   A1  linked via filed_artifact to graph_index.node_id; 1 row; the Artifact node exists
 *   A2  a resolved section job gives exactly 2 SOURCED_FROM rows (jtbd and the Artifact)
 *   A3  links.written lists the filed_artifact link; leaves_room false
 *   A4  atomic: a refused edge write rolls the claim node back; the file stays
 *   A5  edges_written is 0 with no evidence ids and no canon handle
 *   A6  a re-file keeps exactly 1 SOURCED_FROM row to the Artifact node
 *
 * No em or en dashes.
 */
const fs = require('node:fs');
const path = require('node:path');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-j90-artifact-provenance.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + detail : '')); }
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
function parse(res) {
  const text = res && res.content && res.content[0] && res.content[0].text;
  if (!text) return null;
  const marker = text.indexOf('\n\n## Suggested Next');
  try { return JSON.parse(marker === -1 ? text : text.slice(0, marker)); } catch (_e) { return null; }
}

const iso = H.mkIsolatedHome('j90art');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) SAVED[k] = process.env[k];
function restoreEnv() { for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; } }

async function main() {
  const SLUG = 'j90-art-room';
  const SESSION = 'sess-j90-art';
  const room = H.birthFixtureRoom({ iso, slug: SLUG, sessionId: 'j90art-birth' });
  check('fixture room born under the isolated rooms home', room && room.ok !== false && fs.existsSync(room.roomDir), JSON.stringify(room && { ok: room.ok, roomDir: room.roomDir }));
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;

  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const views = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'views.cjs'));
  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));

  const server = makeFakeServer();
  const ctx = { fallbackRoomDir: null, surface: 'cli' };
  toolRouter.registerRouterTools(server, path.join(iso.home, 'boot-fallback'), ROOT, { compact: '' }, 'cli');
  views.register(server, ctx);
  const bound = parse(await server.tools.room_bind({ room: SLUG }, { sessionId: SESSION }));
  check('room_bind binds the session to the fixture room', !!bound && bound.ok === true && bound.effective === true, JSON.stringify(bound));
  const extra = { sessionId: SESSION };
  const call = async (name, args) => parse(await server.tools[name](args, extra));

  function sourcedFrom(nodeId) {
    const db = navigation.openRoomDbReadOnlyForCaller(room.roomDir);
    try {
      return db.prepare("SELECT target, properties FROM edges WHERE source = ? AND type = 'SOURCED_FROM' ORDER BY target").all(nodeId);
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }
  function nodeExists(id) {
    const db = navigation.openRoomDbReadOnlyForCaller(room.roomDir);
    try {
      return !!db.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(id);
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }

  // ---- A1 / A2 / A3 / A5 ----------------------------------------------------------------------------------------
  const content = '---\ntitle: j90 a1\n---\n\nThe labs lose samples at hand-off.\n';
  const a1 = await call('artifact_file', { section: 'problem-definition', filename: 'j90-a1', content: content });
  check('A1 setup artifact_file ok, reasoning_node ok, graph_index ok', !!a1 && a1.ok === true && !!a1.reasoning_node && a1.reasoning_node.ok === true && !!a1.graph_index && a1.graph_index.ok === true,
    JSON.stringify(a1 && { rn: a1.reasoning_node, gi: a1.graph_index }));
  const artifactNodeId = a1 && a1.graph_index && a1.graph_index.node_id;
  const claimId = a1 && a1.reasoning_node && a1.reasoning_node.node_id;
  const prov = a1 && a1.reasoning_node && a1.reasoning_node.provenance;
  check('A1 reasoning_node.provenance is linked via filed_artifact to graph_index.node_id',
    !!prov && prov.status === 'linked' && prov.via === 'filed_artifact' && prov.edge_type === 'SOURCED_FROM' && typeof artifactNodeId === 'string' && prov.target_id === artifactNodeId,
    JSON.stringify({ prov, artifactNodeId }));
  const rows = claimId ? sourcedFrom(claimId) : [];
  const toArtifact = rows.filter((r) => r.target === artifactNodeId);
  check('A1 exactly 1 SOURCED_FROM row from claim:artifact:<id> to the Artifact node', toArtifact.length === 1, JSON.stringify(rows));
  check('A1 the Artifact node row exists after the call', typeof artifactNodeId === 'string' && nodeExists(artifactNodeId), String(artifactNodeId));
  check('A2 a resolved section job gives exactly 2 SOURCED_FROM rows: jtbd:<job> and the Artifact node',
    rows.length === 2 && rows.some((r) => /^jtbd:/.test(r.target)) && toArtifact.length === 1, JSON.stringify(rows));
  const links = a1 && a1.links;
  const listed = links && Array.isArray(links.written)
    ? links.written.find((l) => l.role === 'filed_artifact')
    : null;
  check('A3 links.written holds the filed_artifact room_node link',
    !!listed && listed.edge_type === 'SOURCED_FROM' && listed.target_kind === 'room_node' && listed.target_id === artifactNodeId && listed.stays_in_room === true,
    JSON.stringify(links && links.written));
  check('A3 links.leaves_room stays false', !!links && links.leaves_room === false, JSON.stringify(links));
  check('A5 edges_written is 0 with no evidence ids and no canon handle (the provenance link is not counted)',
    !!a1 && a1.reasoning_node && a1.reasoning_node.edges_written === 0 && a1.canon_handle === null,
    JSON.stringify(a1 && { ew: a1.reasoning_node && a1.reasoning_node.edges_written, canon: a1.canon_handle }));

  // ---- A6 -------------------------------------------------------------------------------------------------------
  const a6 = await call('artifact_file', { section: 'problem-definition', filename: 'j90-a1', content: content });
  const a6claim = a6 && a6.reasoning_node && a6.reasoning_node.node_id;
  const a6rows = a6claim ? sourcedFrom(a6claim).filter((r) => r.target === artifactNodeId) : [];
  check('A6 a re-file keeps exactly 1 SOURCED_FROM row to the Artifact node', !!a6 && a6.ok === true && a6claim === claimId && a6rows.length === 1,
    JSON.stringify({ a6claim, claimId, a6rows }));

  // ---- A4 -------------------------------------------------------------------------------------------------------
  const db = navigation.openRoomDbForCaller(room.roomDir);
  check('A4 room.db opens through the navigation door', !!db);
  let a4 = null;
  try {
    db.exec("CREATE TRIGGER j90_fail_edges BEFORE INSERT ON edges BEGIN SELECT RAISE(ABORT, 'j90 edge refused'); END;");
    a4 = views._internal.fileArtifact(db, room.roomDir, {
      section: 'problem-definition', filename: 'j90-a4', content: '---\ntitle: j90 a4\n---\n\nA refused link.\n',
    });
  } finally {
    try { db.exec('DROP TRIGGER IF EXISTS j90_fail_edges'); } catch (_e) { /* best effort */ }
    navigation.closeRoomDbForCaller(db);
  }
  check('A4 the file is on disk', !!a4 && a4.ok === true && typeof a4.file_path === 'string' && fs.existsSync(path.join(room.roomDir, a4.file_path)), JSON.stringify(a4 && a4.file_path));
  check('A4 reasoning_node is {ok:false, reason:claim_provenance_write_failed}',
    !!a4 && !!a4.reasoning_node && a4.reasoning_node.ok === false && a4.reasoning_node.reason === 'claim_provenance_write_failed',
    JSON.stringify(a4 && a4.reasoning_node));
  const a4claim = a4 && a4.artifact_id ? navigation.REASONING_NODE_ID('claim:artifact', a4.artifact_id) : null;
  check('A4 no claim:artifact row exists for the refused filing', !!a4claim && !nodeExists(a4claim), String(a4claim));
  check('A4 anchor_edge reason no_filed_node', !!a4 && !!a4.anchor_edge && a4.anchor_edge.ok === false && a4.anchor_edge.reason === 'no_filed_node', JSON.stringify(a4 && a4.anchor_edge));

  const dashHits = H.dashGuard([__filename]);
  check('dash guard: no em or en dash in this test', dashHits.length === 0, dashHits.join(','));
}

main().then(() => {
  restoreEnv();
  iso.cleanup();
  console.log('');
  console.log('PASS=' + passed + ' FAIL=' + failed);
  process.exit(failed === 0 ? 0 : 1);
}).catch((e) => {
  restoreEnv();
  try { iso.cleanup(); } catch (_e) { /* best effort */ }
  console.log('FAIL: test crashed :: ' + String((e && e.stack) || e));
  process.exit(1);
});
