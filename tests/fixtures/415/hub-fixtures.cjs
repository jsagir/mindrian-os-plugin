'use strict';
/*
 * tests/fixtures/415/hub-fixtures.cjs
 *
 * Phase 415 plan 05: fixture builders for the AGENTS.md and ONTOLOGY.md render legs
 * (tests/test-415-room-hub-render.cjs; plan 415-06 adds its writer legs to the same file).
 *
 * Every room is born through birthRoom in an isolated mkdtemp HOME and rooms home
 * (tests/helpers/isolated-home-36925.cjs), so nothing is written under ~/MindrianRooms or
 * ~/.mindrian. A born room has the 11 standard sections ("the 11-section fixture").
 *
 * Records are seeded after birth through the chokepoints only: nodes through insertNode
 * (lib/core/node-insert.cjs), declared edges through writeEdge (lib/core/navigation/edges.cjs).
 * An undeclared edge type (one that writeEdge refuses) goes through the lazygraph upsertEdge
 * primitive, the one writer that knows the legacy types. This file holds no raw SQL write.
 *
 * All text is synthetic. No fleet room text, no real names. Hyphens only; no long dashes.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const H = require(path.join(ROOT, 'tests', 'helpers', 'isolated-home-36925.cjs'));

function nav() { return require(path.join(ROOT, 'lib', 'core', 'navigation.cjs')); }
function nodeInsert() { return require(path.join(ROOT, 'lib', 'core', 'node-insert.cjs')); }
function edgesMod() { return require(path.join(ROOT, 'lib', 'core', 'navigation', 'edges.cjs')); }
function lazy() { return require(path.join(ROOT, 'lib', 'core', 'lazygraph-ops.cjs')); }
function frames() { return require(path.join(ROOT, 'lib', 'core', 'frame-provenance.cjs')); }

// The eleven standard sections a born room holds.
const STANDARD_SECTIONS = Object.freeze([
  'business-model', 'competitive-analysis', 'financial-model', 'funding', 'legal-ip', 'market-analysis',
  'opportunity-bank', 'problem-definition', 'solution-design', 'strategy', 'team-execution',
]);

// The USER.md stub: the room-skeleton template text, no frontmatter, no role.
const STUB_USER_MD = [
  '# User Context',
  '',
  '## Identity',
  '',
  '*(unknown; will be inferred from conversation per Phase 115 dual-path detector)*',
  '',
].join('\n');

let counter = 0;

// The three hub files. Since plan 415-08 birthRoom writes them; bornRoom removes them by default so a fixture
// room models a room born before 415-08 (the backfill case the writer and helper legs test). Pass
// { keepHub: true } to keep what birth wrote.
const HUB_FILE_NAMES = Object.freeze(['AGENTS.md', 'ONTOLOGY.md', 'CLAUDE.md']);

// bornRoom(tag, opts?) -> { iso, roomDir, slug, room_id, hub }: one 11-section room in its own isolated home.
function bornRoom(tag, opts) {
  const o = opts || {};
  counter += 1;
  const t = String(tag || 'hub') + '-' + counter;
  const iso = H.mkIsolatedHome('415hub-' + t);
  const slug = 'hub-' + t;
  const b = H.birthFixtureRoom({ iso, slug, ventureText: 'A synthetic venture for the 415 hub render legs' });
  if (!b || b.ok !== true) throw new Error('hub fixture birth failed for ' + slug + ': ' + JSON.stringify(b));
  const roomDir = fs.realpathSync(b.roomDir);
  if (o.keepHub !== true) {
    for (const n of HUB_FILE_NAMES) { try { fs.unlinkSync(path.join(roomDir, n)); } catch (_e) { /* absent */ } }
  }
  return { iso, roomDir, slug, room_id: b.room_id, hub: b.hub || null };
}

// withDb(roomDir, fn): a writable handle through the chokepoint opener, always closed.
function withDb(roomDir, fn) {
  const db = nav().openRoomDbForCaller(roomDir);
  if (!db) throw new Error('hub fixture: room.db did not open for ' + roomDir);
  try { return fn(db); } finally { nav().closeRoomDbForCaller(db); }
}

function seedNode(roomDir, id, type, props, opts) {
  const o = opts || {};
  withDb(roomDir, (db) => {
    const overrides = { epistemic_type: o.epistemic_type || 'observation' };
    if (o.review_status) overrides.review_status = o.review_status;
    nodeInsert().insertNode(db, id, type, JSON.stringify(props || {}), overrides);
  });
}

function seedEdge(roomDir, source, target, type, props) {
  return withDb(roomDir, (db) => {
    const r = edgesMod().writeEdge(db, { source_id: source, target_id: target, edge_type: type, properties: props || {} });
    if (!r || r.ok !== true) throw new Error('hub fixture: writeEdge ' + type + ' refused: ' + JSON.stringify(r));
    return r;
  });
}

// An edge type outside ALLOWED_EDGE_TYPES, written by the lazygraph primitive (writeEdge refuses it).
function seedUndeclaredEdge(roomDir, source, target, type) {
  return withDb(roomDir, (db) => {
    const r = lazy().upsertEdge(db, { type, source, target, properties: {} });
    if (!r || r.ok !== true) throw new Error('hub fixture: upsertEdge ' + type + ' refused: ' + JSON.stringify(r));
    return r;
  });
}

const KT_TO_EPISTEMIC = Object.freeze({
  fact: 'extracted_fact', causal: 'derived_fact', assumption: 'assumption', heuristic: 'interpretation',
});

function seedClaim(roomDir, id, knowledgeType) {
  seedNode(roomDir, id, 'claim', { text: 'Synthetic claim body for ' + id, knowledge_type: knowledgeType, section: 'problem-definition' },
    { epistemic_type: KT_TO_EPISTEMIC[knowledgeType] || 'observation' });
}

function seedAssumptionNode(roomDir, id) {
  seedNode(roomDir, id, 'assumption', { text: 'Synthetic assumption body' }, { epistemic_type: 'assumption' });
}

function seedPerson(roomDir, id, name) {
  seedNode(roomDir, id, 'person', { name });
}

function seedBias(roomDir, id, name) {
  seedNode(roomDir, id, 'bias', { name: name || 'anchoring on the first estimate', text: 'May fix the room on its first number.' },
    { epistemic_type: 'interpretation' });
}

function seedDecision(roomDir, id) {
  seedNode(roomDir, id, 'decision', { text: 'Synthetic decision body' }, { epistemic_type: 'decision', review_status: 'confirmed' });
}

// seedConcept(roomDir, {id, name, aliases, means, kind, from, home, broader, review_status})
function seedConcept(roomDir, c) {
  const props = { name: c.name, aliases: c.aliases || [], means: c.means || '', kind: c.kind || 'thing', from: c.from || 'owner' };
  seedNode(roomDir, c.id, 'concept', props, { review_status: c.review_status || 'proposed' });
  if (c.home) seedEdge(roomDir, c.id, c.home, 'MAPS_TO_SECTION', { relation: 'home' });
  if (c.broader) seedEdge(roomDir, c.id, c.broader, 'PART_OF', { relation: 'broader_term' });
}

function seedSupersedes(roomDir, newId, oldId) {
  return seedEdge(roomDir, newId, oldId, 'SUPERSEDES', { relation: 'replaces_term' });
}

// The governing question through the one write door (origin 'chosen').
function setQuestion(roomDir, text) {
  return withDb(roomDir, (db) => {
    const r = frames().setGoverningQuestion(db, roomDir, { text, origin: 'chosen' });
    if (!r || r.ok !== true) throw new Error('hub fixture: setGoverningQuestion refused: ' + JSON.stringify(r));
    return r;
  });
}

// A goal job in .mindrian/jtbd-state.json. Written as a file so an undeclared id can be seeded too.
function setGoalJob(roomDir, jtbd) {
  const p = path.join(roomDir, '.mindrian', 'jtbd-state.json');
  const state = {
    version: 1,
    current: null,
    history: [],
    goal: { jtbd, words: 'synthetic goal words', set_at: '2026-12-16T00:00:00.000Z', goal_version: 1 },
    goal_history: [],
  };
  fs.writeFileSync(p, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

// A custom nest with a declared job (.mindrian/section-jobs.json, schema mos.room-section-jobs/1).
function declareCustomNest(roomDir, slug, jobId, faces) {
  const dir = path.join(roomDir, slug);
  fs.mkdirSync(dir, { recursive: true });
  (faces || ['FEYNMAN.md']).forEach((f) => fs.writeFileSync(path.join(dir, f), '# ' + slug + ' ' + f + '\n', 'utf8'));
  const p = path.join(roomDir, '.mindrian', 'section-jobs.json');
  let doc = { schema: 'mos.room-section-jobs/1', sections: {} };
  try { doc = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_e) { /* new file */ }
  doc.sections[slug] = { job_id: jobId, ratified_by: 'owner', ratified_at: '2026-12-16' };
  fs.writeFileSync(p, JSON.stringify(doc, null, 2) + '\n', 'utf8');
}

function writeBrief(roomDir, section) {
  fs.writeFileSync(path.join(roomDir, section, 'BRIEF.md'), '# Brief\n\nSynthetic brief.\n', 'utf8');
}

function writeStubUserMd(roomDir) {
  fs.writeFileSync(path.join(roomDir, 'USER.md'), STUB_USER_MD, 'utf8');
}

function writeRoleUserMd(roomDir, role) {
  fs.writeFileSync(path.join(roomDir, 'USER.md'), '---\nschema_version: 1\ncanonical_role: ' + role + '\n---\n\n# USER.md\n', 'utf8');
}

module.exports = {
  ROOT,
  H,
  STANDARD_SECTIONS,
  STUB_USER_MD,
  HUB_FILE_NAMES,
  bornRoom,
  withDb,
  seedNode,
  seedEdge,
  seedUndeclaredEdge,
  seedClaim,
  seedAssumptionNode,
  seedPerson,
  seedBias,
  seedDecision,
  seedConcept,
  seedSupersedes,
  setQuestion,
  setGoalJob,
  declareCustomNest,
  writeBrief,
  writeStubUserMd,
  writeRoleUserMd,
};
