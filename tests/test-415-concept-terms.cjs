'use strict';
/*
 * Phase 415 plan 16 (ROOMHUB-22; owner ruling 8; design 415 slice S6 bullets 1, 2, 3
 * and 7; rows D-M9, R-M8, D-m6, D-m7, Z-M2) - room terms as proposed concept records.
 *
 *   N1 writeConceptNode writes type concept, proposed, epistemic observation, the five
 *      props, MAPS_TO_SECTION to an existing Section, PART_OF {relation:'broader_term'}
 *      to an existing concept and SOURCED_FROM to an existing node.
 *   N2 a kind or from outside its enum, an empty name and 11 aliases are refused;
 *      nothing is written.
 *   N3 a second write with the same name returns the same id, existed true, props unchanged.
 *   N4 writeEntityNode for company, technology and market also writes concept:<slug>
 *      with from framework_run.
 *   N5 an entity from sourcePath 'team/roles.md' writes no concept.
 *   N6 an entity whose name equals a person node's name (other case) writes no concept;
 *      the entity is still written.
 *   N7 the Part 8 lexicon holds the concept name and each alias as room_term.
 *   N8 the corpus-adapter domain read ignores a PART_OF edge with relation broader_term.
 *   N9 with writeConceptNode stubbed to throw, writeEntityNode still returns ok true.
 *
 * All names are synthetic. Canon Part 8: no Brain, no network. Hyphens only.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO_ROOT, 'lib', 'core', 'navigation.cjs'));
const nodeInsert = require(path.join(REPO_ROOT, 'lib', 'core', 'node-insert.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO_ROOT, 'lib', 'core', 'room-db.cjs'));
const lexicon = require(path.join(REPO_ROOT, 'lib', 'core', 'part8-room-lexicon.cjs'));

let passed = 0;
let failed = 0;
const pending = [];
function check(name, fn) { pending.push({ name, fn }); }
async function runAll() {
  for (const { name, fn } of pending) {
    try {
      await fn();
      console.log('  ok - ' + name);
      passed += 1;
    } catch (e) {
      console.log('  FAIL - ' + name + ' :: ' + String((e && e.message) || e).split('\n')[0]);
      failed += 1;
    }
  }
}

function makeRoom() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-415-concept-'));
  fs.mkdirSync(path.join(tmp, '.mindrian'), { recursive: true });
  return { tmp, db: openRoomDb(tmp) };
}
function cleanup(tmp, db) {
  try { if (db) closeRoomDb(db); } catch (_) { /* ignore */ }
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) { /* ignore */ }
}
function seed(db, id, type, props, opts) {
  const o = Object.assign({ epistemic_type: 'observation' }, opts || {});
  nodeInsert.insertNode(db, id, type, JSON.stringify(props || {}), o);
}
function node(db, id) {
  const r = db.prepare('SELECT type, review_status, properties FROM nodes WHERE id = ?').get(id);
  if (!r) return null;
  const props = JSON.parse(r.properties || '{}');
  return Object.assign({}, r, { props: props, epistemic_type: props.epistemic_type });
}
function edgeProps(db, source, target, type) {
  const r = db.prepare('SELECT properties FROM edges WHERE source = ? AND target = ? AND type = ?').get(source, target, type);
  return r ? JSON.parse(r.properties || '{}') : null;
}
function count(db, sql) { return db.prepare(sql).get().n; }

const VALID = {
  name: 'Signal loop',
  aliases: ['feedback loop', 'user signal path'],
  means: 'The path a user signal takes back to the team.',
  kind: 'thing',
  from: 'owner',
};

console.log('test-415-concept-terms');

check('N0 navigation exports the concept writer and its enums', () => {
  assert.equal(typeof navigation.writeConceptNode, 'function');
  assert.deepEqual([...navigation.CONCEPT_KINDS], ['thing', 'actor-role', 'method', 'measure', 'place', 'event', 'other']);
  assert.deepEqual([...navigation.CONCEPT_FROM], ['framework_run', 'owner']);
  assert.equal(navigation.CONCEPT_NODE_ID('  Signal Loop: v2! '), 'concept:signal-loop-v2');
});

check('N1 a valid write lands a proposed concept with its three edges', () => {
  const { tmp, db } = makeRoom();
  try {
    seed(db, 'problem-definition', 'Section', { name: 'problem-definition' });
    seed(db, 'concept:feedback', 'concept', { name: 'feedback', aliases: [], means: '', kind: 'thing', from: 'owner' });
    seed(db, 'claim:first-use', 'claim', { text: 'Synthetic first use' }, { epistemic_type: 'extracted_fact' });
    const r = navigation.writeConceptNode(db, Object.assign({}, VALID, {
      homeSectionId: 'problem-definition', broaderConceptId: 'concept:feedback', sourcedFrom: 'claim:first-use',
    }));
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.equal(r.node_id, 'concept:signal-loop');
    const n = node(db, r.node_id);
    assert.equal(n.type, 'concept');
    assert.equal(n.review_status, 'proposed');
    assert.equal(n.epistemic_type, 'observation');
    assert.deepEqual(n.props, { name: VALID.name, aliases: VALID.aliases, means: VALID.means, kind: 'thing', from: 'owner', epistemic_type: 'observation' });
    assert.ok(edgeProps(db, r.node_id, 'problem-definition', 'MAPS_TO_SECTION'), 'MAPS_TO_SECTION');
    assert.equal((edgeProps(db, r.node_id, 'concept:feedback', 'PART_OF') || {}).relation, 'broader_term');
    assert.equal((edgeProps(db, r.node_id, 'claim:first-use', 'SOURCED_FROM') || {}).relation, 'sourced_from');
    const r2 = navigation.writeConceptNode(db, { name: 'Lonely term', kind: 'other', from: 'owner', homeSectionId: 'no-such-section' });
    assert.equal(r2.ok, true, JSON.stringify(r2));
    assert.equal(count(db, "SELECT COUNT(*) AS n FROM edges WHERE source = '" + r2.node_id + "'"), 0, 'no edge to a missing node');
  } finally {
    cleanup(tmp, db);
  }
});

check('N2 refusals write nothing', () => {
  const { tmp, db } = makeRoom();
  try {
    const cases = [
      Object.assign({}, VALID, { kind: 'person' }),
      Object.assign({}, VALID, { from: 'brain' }),
      Object.assign({}, VALID, { name: '' }),
      Object.assign({}, VALID, { name: '   ' }),
      Object.assign({}, VALID, { name: 'n'.repeat(81) }),
      Object.assign({}, VALID, { aliases: Array.from({ length: 11 }, (_v, i) => 'alias ' + i) }),
      Object.assign({}, VALID, { aliases: ['a'.repeat(81)] }),
      Object.assign({}, VALID, { means: 'm'.repeat(301) }),
      null,
    ];
    for (const params of cases) {
      let r;
      assert.doesNotThrow(() => { r = navigation.writeConceptNode(db, params); });
      assert.equal(r.ok, false, 'must refuse ' + JSON.stringify(params && Object.keys(params)));
    }
    assert.equal(count(db, "SELECT COUNT(*) AS n FROM nodes WHERE type = 'concept'"), 0);
  } finally {
    cleanup(tmp, db);
  }
});

check('N3 a second write with the same name is idempotent and keeps the props', () => {
  const { tmp, db } = makeRoom();
  try {
    const a = navigation.writeConceptNode(db, VALID);
    const b = navigation.writeConceptNode(db, Object.assign({}, VALID, { name: 'signal LOOP', means: 'A different meaning', kind: 'method' }));
    assert.equal(a.ok && b.ok, true);
    assert.equal(a.node_id, b.node_id);
    assert.equal(b.existed, true);
    assert.deepEqual(node(db, a.node_id).props.means, VALID.means);
    assert.deepEqual(node(db, a.node_id).props.kind, 'thing');
  } finally {
    cleanup(tmp, db);
  }
});

check('N4 company, technology and market entities grow framework_run concepts', () => {
  const { tmp, db } = makeRoom();
  try {
    seed(db, 'competitive-analysis', 'Section', { name: 'competitive-analysis' });
    const want = { company: 'actor-role', technology: 'thing', market: 'other' };
    const names = { company: 'Acme Fixture Labs', technology: 'Fixture Mesh Radio', market: 'Fixture Clinic Market' };
    for (const t of Object.keys(want)) {
      const r = navigation.writeEntityNode(db, { entityType: t, name: names[t], sessionId: 's-n4', sourcePath: 'competitive-analysis/landscape.md' });
      assert.equal(r.ok, true, JSON.stringify(r));
      const cid = navigation.CONCEPT_NODE_ID(names[t]);
      const c = node(db, cid);
      assert.ok(c, 'concept for ' + t);
      assert.equal(c.props.from, 'framework_run');
      assert.equal(c.props.kind, want[t]);
      assert.equal(c.review_status, 'proposed');
      assert.ok(edgeProps(db, cid, r.node_id, 'SOURCED_FROM'), 'SOURCED_FROM the entity');
      assert.ok(edgeProps(db, cid, 'competitive-analysis', 'MAPS_TO_SECTION'), 'home section');
    }
    const again = navigation.writeEntityNode(db, { entityType: 'company', name: names.company, sessionId: 's-n4', sourcePath: 'competitive-analysis/landscape.md' });
    assert.equal(again.ok, true);
    assert.equal(count(db, "SELECT COUNT(*) AS n FROM nodes WHERE type = 'concept'"), 3, 'idempotent');
  } finally {
    cleanup(tmp, db);
  }
});

check('N5 an entity from a team/ source writes no concept', () => {
  const { tmp, db } = makeRoom();
  try {
    const r = navigation.writeEntityNode(db, { entityType: 'company', name: 'Fixture Staffing Co', sessionId: 's-n5', sourcePath: 'team/roles.md' });
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.equal(node(db, navigation.CONCEPT_NODE_ID('Fixture Staffing Co')), null);
  } finally {
    cleanup(tmp, db);
  }
});

check('N6 an entity named like a person node writes no concept; the entity is written', () => {
  const { tmp, db } = makeRoom();
  try {
    seed(db, 'person:p1', 'person', { name: 'Rowan Fixture' });
    const r = navigation.writeEntityNode(db, { entityType: 'company', name: 'rowan FIXTURE', sessionId: 's-n6', sourcePath: 'market/notes.md' });
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.ok(node(db, r.node_id), 'entity written');
    assert.equal(count(db, "SELECT COUNT(*) AS n FROM nodes WHERE type = 'concept'"), 0);
  } finally {
    cleanup(tmp, db);
  }
});

check('N7 the Part 8 lexicon holds the concept name and each alias as room_term', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-415-concept-lex-'));
  fs.mkdirSync(path.join(tmp, '.mindrian'), { recursive: true });
  let db = openRoomDb(tmp);
  try {
    const r = navigation.writeConceptNode(db, Object.assign({}, VALID, { name: 'Quillfern cadence', aliases: ['quill beat', 'fern rhythm'] }));
    assert.equal(r.ok, true);
    closeRoomDb(db);
    db = null;
    lexicon._resetLexiconCache();
    const lex = lexicon.loadRoomLexicon(tmp, { slug: 'concept-lex-room' });
    assert.equal(lex.ok, true, JSON.stringify(lex));
    const terms = lex.entries.filter((e) => e.kind === 'room_term').map((e) => e.text);
    for (const t of ['Quillfern cadence', 'quill beat', 'fern rhythm']) assert.ok(terms.includes(t), t + ' in ' + JSON.stringify(terms));
  } finally {
    cleanup(tmp, db);
  }
});

check('N8 the corpus-adapter domain read ignores a broader_term PART_OF edge', () => {
  const { findConfidentClaims } = require(path.join(REPO_ROOT, 'lib', 'core', 'unknowns', 'corpus-adapter.cjs'));
  const { tmp, db } = makeRoom();
  try {
    const props = { text: 'Synthetic graded claim', evidence_tier: 'Academic', knowledge_type: 'fact' };
    seed(db, 'claim:n8a', 'claim', props, { epistemic_type: 'extracted_fact', review_status: 'confirmed' });
    seed(db, 'claim:n8b', 'claim', props, { epistemic_type: 'extracted_fact', review_status: 'confirmed' });
    seed(db, 'concept:n8', 'concept', { name: 'n8 term' });
    seed(db, 'domain:n8', 'domain', { name: 'n8 domain' });
    navigation.writeEdge(db, { source_id: 'claim:n8a', target_id: 'concept:n8', edge_type: 'PART_OF', properties: { relation: 'broader_term' } });
    navigation.writeEdge(db, { source_id: 'claim:n8b', target_id: 'domain:n8', edge_type: 'PART_OF', properties: {} });
    const rows = findConfidentClaims(db, { now: Date.now() });
    const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
    assert.ok(byId['claim:n8a'] && byId['claim:n8b'], 'both claims read: ' + JSON.stringify(rows.map((r) => r.id)));
    assert.equal(byId['claim:n8a'].domain, 'unknown');
    assert.equal(byId['claim:n8b'].domain, 'domain:n8', 'control: a plain PART_OF still names the domain');
  } finally {
    cleanup(tmp, db);
  }
});

check('N9 a concept hook fault never fails the entity write', () => {
  const typedConceptPath = path.join(REPO_ROOT, 'lib', 'core', 'navigation', 'typed-concept.cjs');
  const mod = require(typedConceptPath);
  const saved = mod.writeConceptNode;
  mod.writeConceptNode = () => { throw new Error('stubbed concept fault'); };
  const { tmp, db } = makeRoom();
  try {
    const r = navigation.writeEntityNode(db, { entityType: 'technology', name: 'Fixture Fault Tech', sessionId: 's-n9', sourcePath: 'market/x.md' });
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.ok(node(db, r.node_id), 'entity written');
  } finally {
    mod.writeConceptNode = saved;
    cleanup(tmp, db);
  }
});

runAll().then(() => {
  console.log('');
  console.log('test-415-concept-terms: ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed > 0 ? 1 : 0);
});
