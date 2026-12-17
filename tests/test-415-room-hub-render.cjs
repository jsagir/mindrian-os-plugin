#!/usr/bin/env node
'use strict';
/*
 * Phase 415 plan 05 (design slice S2): the deterministic renderer of AGENTS.md and
 * ONTOLOGY.md from the room's own records (lib/core/room-hub.cjs).
 *
 * Render legs (P) and isolation legs (I). Plan 415-06 appends the writer legs (W).
 *   P1  renderAgentsMd and renderOntologyMd give the same bytes and fingerprint on two calls;
 *       the fingerprint is hubFingerprint(body) and the meta line is inside the block.
 *   P2  one job row per declared job; two nests on one job share one row (canon pair and a
 *       custom pair declared in .mindrian/section-jobs.json).
 *   P3  a nest with FEYNMAN.md and no BRIEF.md routes to FEYNMAN.md; with BRIEF.md to BRIEF.md.
 *   P4  goal job explore and an undeclared goal render "Goal job: not set"; a declared goal
 *       renders its id and its jobOffer label.
 *   P5  a stub USER.md renders no role line; a USER.md with a role renders "Owner role: <role>".
 *   P6  each of the eight kinds renders yes or none yet (unknown with no room.db); no digit
 *       follows a kind name in either file.
 *   P7  an undeclared edge type renders "undeclared"; EVIDENCES renders "declared" and its gloss.
 *   P8  a bias node makes kind Bias yes; the AGENTS.md block holds no bias row (Phase 416 L4: the 416
 *       template routes kinds of knowledge, Bias included, to ONTOLOGY.md section 1).
 *   (Phase 416 L4: ONTOLOGY.md terms are section 3 and relations section 4; section 2 is the glossary.)
 *   P9  concept nodes render in two tables (confirmed, proposed); a superseded term names the
 *       replacing term after "use instead"; readHubTerms lists them.
 *   P10 a governing question that holds a word of a person node's name renders
 *       "Governing question: set; see question_read" and none of its words.
 *   P13 writer-made concepts (navigation.writeConceptNode) render in ONTOLOGY.md section 2 (plan 415-16).
 *   P12 a bias node leaves the AGENTS.md block unchanged (Phase 416 L4 replaced the 415-14 bias pointer row).
 *   P11 no em dash, no en dash and not the word expired in either file.
 *   I1  readHubInputs never reads part8-lexicon-cache.json, no SQL string holds $.text or
 *       $.statement, and with sockets stubbed to throw the read and both renders complete.
 *   I2  the generated AGENTS.md block of the 11-section fixture is at most 3584 bytes (Phase 416: was 3072).
 *   I3  a child process that requires room-hub.cjs and renders loads no lib/mcp module and no zod.
 *
 * Writer legs (W, plan 415-06): writeHubFiles(roomDir).
 *   W1  a born room gets both files, generated block first, empty hand pair.
 *   W2  an owner note in the hand block stays byte-identical across three input changes.
 *   W3  a 6,705-byte hand AGENTS.md without sentinels is adopted byte for byte.
 *   W4  a 3,898-byte hand CLAUDE.md stays byte-identical.
 *   W5  a hand block that quotes sentinels in code spans survives two renders.
 *   W6  unchanged inputs: changed false, bytes and mtime kept.
 *   W7  GUARDRAIL.md and registry-sealed rooms: status sealed, no read for write, no write.
 *   W8  a hand edit in the generated block keeps one previous copy and reports it.
 *   W9  a start line without an end line: not written, reason sentinel_unbalanced.
 *   W10 an AGENTS.md block over the cap (3584 bytes since Phase 416) is written whole and reported (over_cap).
 *
 * Every room is born in an isolated mkdtemp HOME (tests/fixtures/415/hub-fixtures.cjs).
 * All text is synthetic. No em or en dashes in this file.
 */

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const F = require('./fixtures/415/hub-fixtures.cjs');
const ROOT = F.ROOT;
const HUB_PATH = path.join(ROOT, 'lib', 'core', 'room-hub.cjs');
const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);
const DIGIT_AFTER_KIND = /(claim|fact|assumption|bias|job|decision|term)[^\n]{0,40}\d/i;

let passed = 0;
let failed = 0;
const failedNames = [];
function leg(name, fn) {
  try {
    fn();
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
function sb() { return require(path.join(ROOT, 'lib', 'core', 'sentinel-block.cjs')); }
function registry() { return require(path.join(ROOT, 'lib', 'core', 'section-registry.cjs')); }
function nav() { return require(path.join(ROOT, 'lib', 'core', 'navigation.cjs')); }

function renderBoth(roomDir) {
  const inputs = hub().readHubInputs(roomDir);
  return { inputs, agents: hub().renderAgentsMd(inputs), ontology: hub().renderOntologyMd(inputs) };
}

// The lines of one "## " section of a rendered block, heading excluded.
function section(text, headingStart) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => l.startsWith('## ') && l.slice(3).startsWith(headingStart));
  if (i === -1) return null;
  const out = [];
  for (let k = i + 1; k < lines.length; k += 1) {
    if (lines[k].startsWith('## ') || lines[k].startsWith('<!-- mos:')) break;
    out.push(lines[k]);
  }
  return out;
}
// Body rows of every table in some lines (header and separator rows dropped).
function tableRows(lines) {
  const rows = [];
  let inTable = false;
  let headerSeen = false;
  for (const l of lines || []) {
    if (!l.startsWith('|')) { inTable = false; headerSeen = false; continue; }
    if (!inTable) { inTable = true; headerSeen = true; continue; }
    if (headerSeen && /^\|[\s:|-]+\|$/.test(l)) { headerSeen = false; continue; }
    rows.push(l.split('|').slice(1, -1).map((c) => c.trim()));
  }
  return rows;
}
// The lines between a "### " heading and the next heading.
function subsection(lines, headingStart) {
  const i = (lines || []).findIndex((l) => l.startsWith('### ' + headingStart));
  if (i === -1) return null;
  const out = [];
  for (let k = i + 1; k < lines.length; k += 1) {
    if (lines[k].startsWith('#')) break;
    out.push(lines[k]);
  }
  return out;
}
function kindRows(ontologyBlock) {
  const rows = tableRows(section(ontologyBlock, '1.'));
  const out = {};
  rows.forEach((r) => { out[r[0]] = r[r.length - 1]; });
  return out;
}
const KIND_NAMES = ['Claim', 'Fact', 'Assumption', 'Bias', 'Job', 'Decision', 'Assumption to change', 'Room term'];

// ---- P legs ----------------------------------------------------------------------------------------------

leg('P1 both renders are pure: same bytes and same fingerprint on two calls, meta line inside the block', () => {
  const r = F.bornRoom('p1');
  F.setQuestion(r.roomDir, 'Should the pilot expand to the coast?');
  const a1 = renderBoth(r.roomDir);
  const a2 = renderBoth(r.roomDir);
  const h = hub();
  const S = sb();
  for (const k of ['agents', 'ontology']) {
    const x = h[k === 'agents' ? 'renderAgentsMd' : 'renderOntologyMd'](a1.inputs);
    eq(x.block, a1[k].block, k + ' block differs on a second call with the same inputs');
    eq(x.fingerprint, a1[k].fingerprint, k + ' fingerprint differs on a second call');
    eq(a2[k].block, a1[k].block, k + ' block differs after a second readHubInputs');
    eq(a1[k].fingerprint, h.hubFingerprint(a1[k].body), k + ' fingerprint is not hubFingerprint(body)');
    check(/^[0-9a-f]{64}$/.test(a1[k].fingerprint), k + ' fingerprint is not sha256 hex');
    const pair = k === 'agents' ? S.HUB_GENERATED : S.ONTOLOGY_GENERATED;
    const lines = a1[k].block.split('\n');
    eq(lines[0], pair.start, k + ' first line');
    eq(lines[lines.length - 1], pair.end, k + ' last line');
    eq(lines[lines.length - 2], S.metaLine(h.HUB_GENERATOR_VERSION, a1[k].fingerprint), k + ' meta line');
  }
  check(Number.isInteger(hub().HUB_GENERATOR_VERSION) && hub().HUB_GENERATOR_VERSION >= 1, 'HUB_GENERATOR_VERSION integer');
  check(a1.agents.block.includes('It holds no findings.'), 'AGENTS purpose statement');
  check(a1.ontology.block.includes('It defines; it holds no claims.'), 'ONTOLOGY purpose statement');
});

leg('P2 one job row per declared job; two nests on one job share one row', () => {
  const r = F.bornRoom('p2');
  F.declareCustomNest(r.roomDir, 'field-notes', 'validate-idea');
  F.declareCustomNest(r.roomDir, 'lab-notes', 'validate-idea');
  const { agents, inputs } = renderBoth(r.roomDir);
  const expected = new Set();
  F.STANDARD_SECTIONS.forEach((s) => { const j = registry().getSectionJob(s, r.roomDir).job_id; if (j) expected.add(j); });
  expected.add('validate-idea');
  const rows = tableRows(section(agents.block, 'Find your job'));
  eq(rows.length, expected.size, 'job rows');
  eq(inputs.jobs.map((j) => j.id).sort(), Array.from(expected).sort(), 'inputs.jobs ids');
  const market = rows.filter((row) => row[1].includes('market-analysis'));
  eq(market.length, 1, 'one row names market-analysis');
  check(market[0][1].includes('competitive-analysis'), 'market row names both nests: ' + market[0][1]);
  const custom = rows.filter((row) => row[1].includes('field-notes'));
  eq(custom.length, 1, 'one row names field-notes');
  check(custom[0][1].includes('lab-notes'), 'custom row names both nests: ' + custom[0][1]);
});

leg('P3 a nest without BRIEF.md routes to FEYNMAN.md; with BRIEF.md to BRIEF.md', () => {
  const r = F.bornRoom('p3');
  check(!fs.existsSync(path.join(r.roomDir, 'problem-definition', 'BRIEF.md')), 'fixture has no BRIEF.md');
  const rowOf = () => tableRows(section(renderBoth(r.roomDir).agents.block, 'Find your job'))
    .find((row) => row[1] === 'problem-definition');
  const before = rowOf();
  check(before, 'problem-definition row');
  check(before[2].includes('FEYNMAN.md') && !before[2].includes('BRIEF.md'), 'read first is FEYNMAN.md: ' + before[2]);
  F.writeBrief(r.roomDir, 'problem-definition');
  const after = rowOf();
  check(after[2].includes('BRIEF.md') && !after[2].includes('FEYNMAN.md'), 'read first is BRIEF.md: ' + after[2]);
});

leg('P4 goal job explore and undeclared render not set; a declared goal renders id and label', () => {
  const r = F.bornRoom('p4');
  const goalLine = () => renderBoth(r.roomDir).agents.block.split('\n').filter((l) => l.startsWith('Goal job:'));
  eq(goalLine(), ['Goal job: not set'], 'no goal');
  F.setGoalJob(r.roomDir, 'explore');
  eq(goalLine(), ['Goal job: not set'], 'goal explore');
  F.setGoalJob(r.roomDir, 'not-a-real-job');
  eq(goalLine(), ['Goal job: not set'], 'goal not in the vocabulary');
  F.setGoalJob(r.roomDir, 'validate-idea');
  const label = registry().jobOffer('validate-idea').label;
  const lines = goalLine();
  eq(lines.length, 1, 'one goal line');
  check(lines[0].includes('validate-idea') && lines[0].includes(label), 'declared goal line: ' + lines[0]);
  const inputs = hub().readHubInputs(r.roomDir);
  eq(inputs.goalJob, { id: 'validate-idea', label }, 'inputs.goalJob');
});

leg('P5 a stub USER.md renders no role line; a set role renders Owner role', () => {
  const r = F.bornRoom('p5');
  F.writeStubUserMd(r.roomDir);
  check(!renderBoth(r.roomDir).agents.block.includes('Owner role:'), 'stub USER.md rendered a role line');
  F.writeRoleUserMd(r.roomDir, 'navigator');
  check(renderBoth(r.roomDir).agents.block.split('\n').includes('Owner role: navigator'), 'role line missing');
});

leg('P6 the eight kinds render yes or none yet (unknown without room.db); no digit follows a kind name', () => {
  const r = F.bornRoom('p6');
  const before = kindRows(renderBoth(r.roomDir).ontology.block);
  KIND_NAMES.forEach((k) => check(before[k] === 'yes' || before[k] === 'none yet', 'kind ' + k + ' before: ' + before[k]));
  eq(before['Assumption to change'], 'none yet', 'assumption to change before');
  eq(before.Decision, 'none yet', 'decision before');
  eq(before['Room term'], 'none yet', 'room term before');
  F.seedClaim(r.roomDir, 'claim:p6-fact', 'fact');
  F.seedAssumptionNode(r.roomDir, 'assumption:p6');
  F.seedClaim(r.roomDir, 'claim:p6-challenger', 'heuristic');
  F.seedEdge(r.roomDir, 'claim:p6-challenger', 'assumption:p6', 'CONTRADICTS', { relation: 'challenge' });
  F.seedDecision(r.roomDir, 'decision:p6');
  const out = renderBoth(r.roomDir);
  const after = kindRows(out.ontology.block);
  ['Claim', 'Fact', 'Assumption', 'Job', 'Decision', 'Assumption to change'].forEach((k) => eq(after[k], 'yes', 'kind ' + k + ' after'));
  KIND_NAMES.forEach((k) => check(after[k] === 'yes' || after[k] === 'none yet', 'kind ' + k + ' after: ' + after[k]));
  for (const k of ['agents', 'ontology']) {
    // Phase 416 L4: a section number ("section 1", "## 2.") is a pointer, not a count.
    const m = out[k].block.replace(/\bsections? \d+( and \d+)?/gi, 'section N').replace(/^## \d+\./gm, '## N.').match(DIGIT_AFTER_KIND);
    check(!m, k + ' has a digit after a kind name: ' + (m && m[0]));
  }
  // Plan 415-15 (design section 10): a resolved challenge counts only when resolved_by names a gate
  // decision node with a SOURCED_FROM edge to the assumption; a bare resolved word keeps it open.
  const r2 = F.bornRoom('p6b');
  F.seedAssumptionNode(r2.roomDir, 'assumption:p6b');
  F.seedClaim(r2.roomDir, 'claim:p6b', 'fact');
  F.seedEdge(r2.roomDir, 'claim:p6b', 'assumption:p6b', 'INVALIDATES', { relation: 'revise', resolved: 'kept' });
  eq(kindRows(renderBoth(r2.roomDir).ontology.block)['Assumption to change'], 'yes', 'a resolved word without resolved_by');
  F.withDb(r2.roomDir, (db) => require(path.join(ROOT, 'lib', 'core', 'node-insert.cjs')).insertNode(db, 'decision:gate:p6b', 'decision',
    JSON.stringify({ text: 'Synthetic decision' }), { epistemic_type: 'decision', source_path: 'gate:p6b' }));
  F.seedEdge(r2.roomDir, 'decision:gate:p6b', 'assumption:p6b', 'SOURCED_FROM', { relation: 'sourced_from' });
  F.seedEdge(r2.roomDir, 'claim:p6b', 'assumption:p6b', 'INVALIDATES', { relation: 'revise', resolved: 'kept', resolved_by: 'decision:gate:p6b' });
  eq(kindRows(renderBoth(r2.roomDir).ontology.block)['Assumption to change'], 'none yet', 'resolved challenge');
  const none = hub().readHubInputs(path.join(r2.iso.home, 'no-such-room'));
  eq(none.dbReadable, false, 'dbReadable without room.db');
  KIND_NAMES.forEach((k, i) => {
    const key = ['claim', 'fact', 'assumption', 'bias', 'job', 'decision', 'assumption_to_change', 'room_term'][i];
    if (key !== 'job') eq(none.kinds[key], 'unknown', 'kind ' + key + ' without room.db');
  });
  const noneRows = kindRows(hub().renderOntologyMd(none).block);
  eq(noneRows.Claim, 'unknown', 'Claim row without room.db');
});

leg('P7 an undeclared edge type renders undeclared; EVIDENCES renders declared with its gloss', () => {
  const r = F.bornRoom('p7');
  F.seedClaim(r.roomDir, 'claim:p7-a', 'fact');
  F.seedClaim(r.roomDir, 'claim:p7-b', 'fact');
  F.seedEdge(r.roomDir, 'claim:p7-a', 'claim:p7-b', 'EVIDENCES', { relation: 'fixture' });
  F.seedUndeclaredEdge(r.roomDir, 'claim:p7-a', 'claim:p7-b', 'WHITESPACE_DETECTED');
  const rows = tableRows(section(renderBoth(r.roomDir).ontology.block, '4.'));
  const ws = rows.find((row) => row[0] === 'WHITESPACE_DETECTED');
  const ev = rows.find((row) => row[0] === 'EVIDENCES');
  check(ws && ws[1] === 'undeclared', 'WHITESPACE_DETECTED row: ' + JSON.stringify(ws));
  check(ev && ev[1] === 'declared', 'EVIDENCES row: ' + JSON.stringify(ev));
  const gloss = require(path.join(ROOT, 'lib', 'core', 'navigation', 'graph-export.cjs')).EDGE_GLOSS.EVIDENCES;
  check(ev[2] === gloss, 'EVIDENCES gloss: ' + ev[2]);
  // Phase 416 review round: an undeclared type that MindrianOS itself writes gets a plain gloss (still undeclared).
  check(ws[2] === 'is a gap area found next to the target.', 'undeclared gloss: ' + ws[2]);
  const sorted = rows.map((row) => row[0]).slice().sort();
  eq(rows.map((row) => row[0]), sorted, 'relation rows sorted by type');
});

leg('P8 a bias node makes kind Bias yes; the AGENTS.md block holds no bias row', () => {
  const r = F.bornRoom('p8');
  eq(kindRows(renderBoth(r.roomDir).ontology.block).Bias, 'none yet', 'Bias before');
  F.seedBias(r.roomDir, 'bias:p8');
  const out = renderBoth(r.roomDir);
  eq(kindRows(out.ontology.block).Bias, 'yes', 'Bias after');
  check(!out.agents.block.includes("What may bias this room's reasoning?"), 'the 415 bias row is present');
  check(out.agents.block.includes('| Fact or assumption | claim_read | You cannot check one record. ONTOLOGY.md section 1 explains the kinds. |'), 'the kinds row is missing');
  check(!out.agents.block.includes('method library'), 'the old method library row is present');
});

leg('P12 a bias node leaves the AGENTS.md block unchanged (the 416 template has no bias pointer row)', () => {
  const r = F.bornRoom('p12');
  const before = renderBoth(r.roomDir).agents;
  F.seedBias(r.roomDir, 'bias:p12');
  const after = renderBoth(r.roomDir).agents;
  eq(after.fingerprint, before.fingerprint, 'AGENTS.md fingerprint');
  check(!after.block.includes('graph_query on the bias nodes'), 'the 415 bias pointer is present');
});

leg('P9 room terms: confirmed and proposed tables apart; a superseded term says use instead', () => {
  const r = F.bornRoom('p9');
  F.seedConcept(r.roomDir, { id: 'concept:signal-loop', name: 'signal loop', aliases: ['feedback loop'], means: 'The path a user signal takes back to the team.', kind: 'thing', from: 'owner', home: 'problem-definition', review_status: 'confirmed' });
  F.seedConcept(r.roomDir, { id: 'concept:field-pilot', name: 'field pilot', kind: 'event', from: 'framework_run', broader: 'concept:signal-loop' });
  F.seedConcept(r.roomDir, { id: 'concept:old-pilot', name: 'trial run', kind: 'event', from: 'owner' });
  F.seedSupersedes(r.roomDir, 'concept:field-pilot', 'concept:old-pilot');
  const out = renderBoth(r.roomDir);
  const sec = section(out.ontology.block, '3.');
  const confirmed = tableRows(subsection(sec, 'Confirmed'));
  const proposed = tableRows(subsection(sec, 'Proposed'));
  eq(confirmed.map((row) => row[0]), ['signal loop'], 'confirmed table');
  check(confirmed[0][1].includes('feedback loop'), 'alias cell: ' + confirmed[0][1]);
  check(confirmed[0][3] === 'problem-definition', 'home cell: ' + confirmed[0][3]);
  eq(proposed.map((row) => row[0]), ['field pilot', 'trial run'], 'proposed table (sorted by term)');
  const fp = proposed.find((row) => row[0] === 'field pilot');
  check(fp[2] === 'not defined yet', 'empty means: ' + fp[2]);
  check(fp[4] === 'signal loop', 'broader cell: ' + fp[4]);
  const old = proposed.find((row) => row[0] === 'trial run');
  check(old.join(' ').includes('use instead field pilot'), 'superseded row: ' + JSON.stringify(old));
  eq(kindRows(out.ontology.block)['Room term'], 'yes', 'Room term kind');
  const db = nav().openRoomDbReadOnlyForCaller(r.roomDir);
  try {
    const terms = hub().readHubTerms(db);
    const byId = {};
    terms.forEach((t) => { byId[t.id] = t; });
    eq(Object.keys(byId).sort(), ['concept:field-pilot', 'concept:old-pilot', 'concept:signal-loop'], 'readHubTerms ids');
    eq(byId['concept:signal-loop'].status, 'confirmed', 'status confirmed');
    eq(byId['concept:field-pilot'].status, 'proposed', 'status proposed');
    eq(byId['concept:old-pilot'].status, 'superseded', 'status superseded');
    eq(byId['concept:signal-loop'].aliases, ['feedback loop'], 'aliases');
    check(!('means' in byId['concept:signal-loop']), 'readHubTerms returns no means');
  } finally { nav().closeRoomDbForCaller(db); }
});

leg('P13 writer-made concepts render: confirmed and proposed apart, use instead names the replacing term', () => {
  const r = F.bornRoom('p13');
  const made = F.withDb(r.roomDir, (db) => {
    const n = nav();
    const a = n.writeConceptNode(db, { name: 'harbor index', aliases: ['dock score'], means: 'A synthetic measure of dock use.', kind: 'measure', from: 'owner' });
    const b = n.writeConceptNode(db, { name: 'tide window', kind: 'event', from: 'framework_run' });
    const c = n.writeConceptNode(db, { name: 'old tide slot', kind: 'event', from: 'framework_run' });
    const d = n.writeConceptNode(db, { name: 'berth plan', kind: 'method', from: 'framework_run' });
    [a, b, c, d].forEach((x) => { if (!x || x.ok !== true) throw new Error('writeConceptNode: ' + JSON.stringify(x)); });
    const conf = n.confirmNode(db, a.node_id, n.resolveByUser(r.roomDir), 'owner confirmed the term');
    if (!conf || conf.ok !== true) throw new Error('confirmNode: ' + JSON.stringify(conf));
    const sup = n.writeEdge(db, { source_id: b.node_id, target_id: c.node_id, edge_type: 'SUPERSEDES', properties: { relation: 'replaces_term' } });
    if (!sup || sup.ok !== true) throw new Error('SUPERSEDES: ' + JSON.stringify(sup));
    return { a, b, c, d };
  });
  const sec = section(renderBoth(r.roomDir).ontology.block, '3.');
  const confirmed = tableRows(subsection(sec, 'Confirmed'));
  const proposed = tableRows(subsection(sec, 'Proposed'));
  eq(confirmed.map((row) => row[0]), ['harbor index'], 'confirmed table');
  check(confirmed[0][1].includes('dock score'), 'alias cell: ' + confirmed[0][1]);
  eq(proposed.map((row) => row[0]), ['berth plan', 'old tide slot', 'tide window'], 'proposed table (sorted by term)');
  const old = proposed.find((row) => row[0] === 'old tide slot');
  check(old.join(' ').includes('use instead tide window'), 'superseded row: ' + JSON.stringify(old));
  check(made.a.node_id === 'concept:harbor-index', 'writer id: ' + made.a.node_id);
});

leg('P10 a governing question with a person name word renders set; see question_read', () => {
  const r = F.bornRoom('p10');
  F.seedPerson(r.roomDir, 'person:p10', 'Avery Quill');
  F.setQuestion(r.roomDir, 'Should Quill expand to the coast?');
  const block = renderBoth(r.roomDir).agents.block;
  check(block.split('\n').includes('Governing question: set; see question_read'), 'hidden question line missing');
  check(!/Quill/i.test(block) && !/coast/i.test(block), 'question words leaked');
  const r2 = F.bornRoom('p10b');
  F.seedPerson(r2.roomDir, 'person:p10b', 'Avery Quill');
  F.setQuestion(r2.roomDir, 'Should the pilot expand to the coast?');
  const block2 = renderBoth(r2.roomDir).agents.block;
  check(block2.includes('Should the pilot expand to the coast?'), 'a question without a name word is shown');
  eq(hub().readHubInputs(r2.roomDir).governingQuestion.state, 'set', 'state set');
  eq(hub().readHubInputs(r.roomDir).governingQuestion.state, 'hidden', 'state hidden');
  const r3 = F.bornRoom('p10c');
  check(renderBoth(r3.roomDir).agents.block.split('\n').includes('Governing question: not set'), 'not set line');
});

leg('P11 no em dash, no en dash and not the word expired in either file', () => {
  const r = F.bornRoom('p11');
  F.setGoalJob(r.roomDir, 'explore');
  F.setQuestion(r.roomDir, 'Can the pilot ' + EM + ' or a smaller trial ' + EN + ' prove demand?');
  F.seedConcept(r.roomDir, { id: 'concept:p11', name: 'pilot ' + EM + ' trial', means: 'A short ' + EN + ' test.' });
  const out = renderBoth(r.roomDir);
  for (const k of ['agents', 'ontology']) {
    check(!out[k].block.includes(EM) && !out[k].block.includes(EN), k + ' holds a long dash');
    check(!/expired/i.test(out[k].block), k + ' holds the word expired');
  }
});

// ---- I legs ----------------------------------------------------------------------------------------------

leg('I1 no lexicon cache read, no claim text SQL, sockets stubbed to throw', () => {
  const r = F.bornRoom('i1');
  F.seedClaim(r.roomDir, 'claim:i1', 'fact');
  F.seedPerson(r.roomDir, 'person:i1', 'Rowan Vale');
  F.setQuestion(r.roomDir, 'Should the pilot expand to the coast?');
  F.seedConcept(r.roomDir, { id: 'concept:i1', name: 'signal loop', home: 'problem-definition' });
  hub();
  const touched = [];
  const sqls = [];
  const origRead = fs.readFileSync;
  const origOpen = fs.openSync;
  const { DatabaseSync } = require('node:sqlite');
  const origPrepare = DatabaseSync.prototype.prepare;
  const net = require('node:net');
  const http = require('node:http');
  const https = require('node:https');
  const saved = {
    netConnect: net.connect, netCreate: net.createConnection,
    httpReq: http.request, httpGet: http.get, httpsReq: https.request, httpsGet: https.get,
  };
  const boom = () => { throw new Error('network call during render'); };
  let out;
  try {
    fs.readFileSync = function spyRead(p, ...rest) { touched.push(String(p)); return origRead.call(fs, p, ...rest); };
    fs.openSync = function spyOpen(p, ...rest) { touched.push(String(p)); return origOpen.call(fs, p, ...rest); };
    DatabaseSync.prototype.prepare = function spyPrepare(sql) { sqls.push(String(sql)); return origPrepare.call(this, sql); };
    net.connect = boom; net.createConnection = boom;
    http.request = boom; http.get = boom; https.request = boom; https.get = boom;
    out = renderBoth(r.roomDir);
  } finally {
    fs.readFileSync = origRead;
    fs.openSync = origOpen;
    DatabaseSync.prototype.prepare = origPrepare;
    net.connect = saved.netConnect; net.createConnection = saved.netCreate;
    http.request = saved.httpReq; http.get = saved.httpGet; https.request = saved.httpsReq; https.get = saved.httpsGet;
  }
  check(out && out.agents.block && out.ontology.block, 'renders completed');
  const lex = touched.filter((p) => p.endsWith('part8-lexicon-cache.json'));
  eq(lex, [], 'lexicon cache paths touched');
  check(sqls.length > 0, 'the SQL spy saw no statement (spy not wired)');
  const bad = sqls.filter((s) => s.includes('$.text') || s.includes('$.statement'));
  eq(bad, [], 'SQL that reads claim text');
  check(!out.agents.block.includes('Synthetic claim body') && !out.ontology.block.includes('Synthetic claim body'), 'claim text in a render');
  check(!/Rowan|Vale/.test(out.agents.block + out.ontology.block), 'a person name in a render');
});

leg('I2 the generated AGENTS.md block of the 11-section fixture is at most 3584 bytes (Phase 416: was 3072)', () => {
  const r = F.bornRoom('i2');
  F.setQuestion(r.roomDir, 'Should the pilot expand to the coast before the inland market?');
  F.setGoalJob(r.roomDir, 'validate-idea');
  const out = renderBoth(r.roomDir);
  const n = Buffer.byteLength(out.agents.block, 'utf8');
  const m = Buffer.byteLength(out.ontology.block, 'utf8');
  console.log('    AGENTS.md generated block: ' + n + ' bytes; ONTOLOGY.md generated block: ' + m + ' bytes');
  eq(hub().HUB_BLOCK_CAP_BYTES, 3584, 'HUB_BLOCK_CAP_BYTES (Phase 416 review round 3)');
  check(n <= 3584, 'AGENTS.md block is ' + n + ' bytes');
});

leg('I3 a child process that requires room-hub.cjs and renders loads no lib/mcp module and no zod', () => {
  const r = F.bornRoom('i3');
  const code = [
    "const h = require(process.argv[1]);",
    "const i = h.readHubInputs(process.argv[2]);",
    "h.renderAgentsMd(i); h.renderOntologyMd(i);",
    "const k = Object.keys(require.cache);",
    "const bad = k.filter((x) => x.split('\\\\').join('/').includes('/lib/mcp/') || x.split('\\\\').join('/').includes('/node_modules/zod/'));",
    "process.stdout.write(JSON.stringify({ n: k.length, bad }));",
  ].join('\n');
  const res = spawnSync(process.execPath, ['-e', code, HUB_PATH, r.roomDir], { env: r.iso.env, encoding: 'utf8', timeout: 60000 });
  check(res.status === 0, 'child exit ' + res.status + ': ' + String(res.stderr).slice(0, 400));
  const parsed = JSON.parse(res.stdout);
  check(parsed.n > 1, 'child loaded nothing');
  eq(parsed.bad, [], 'lib/mcp or zod modules loaded');
});

// ---- W legs (plan 415-06, the writer) -----------------------------------------------------------------------------

function readText(p) { return fs.readFileSync(p, 'utf8'); }
function agentsPath(r) { return path.join(r.roomDir, 'AGENTS.md'); }
function ontologyPath(r) { return path.join(r.roomDir, 'ONTOLOGY.md'); }
function write(r) { return hub().writeHubFiles(r.roomDir); }
// Put body into the hand block of a hub file (the owner's edit).
function setHand(p, pair, body) { fs.writeFileSync(p, sb().spliceBlock(readText(p), pair, body), 'utf8'); }
// Everything outside the generated pair (the hand block and any free text).
function outsideGenerated(text, pair) { return sb().stripBlock(text, pair); }

// A synthetic motj-shaped hand AGENTS.md of exactly n bytes: headings, a table, a code fence,
// a line that quotes the hand end sentinel inside backticks, one CRLF line.
function motjShaped(n) {
  const head = [
    '# Venture hub (hand written)',
    '',
    'This file was written by hand before the generator existed.',
    '',
    '## Routing table',
    '',
    '| Ask | Go to |',
    '|---|---|',
    '| Where is the market work? | market-analysis/ |',
    '| Where are the open risks? | problem-definition/ |',
    '',
    '```bash',
    'ls market-analysis/',
    '# <!-- mos:hub:generated:start --> inside a fence is text',
    '```',
    '',
    'Close a hand block with `<!-- mos:hub:hand:end -->` on its own line.',
    'A line with a carriage return.\r',
    '',
    '## Notes',
    '',
  ].join('\n') + '\n';
  let text = head;
  let k = 0;
  while (Buffer.byteLength(text, 'utf8') < n - 120) {
    k += 1;
    text += 'Note ' + k + ': a synthetic paragraph about the pilot, the coast and the inland market.\n';
  }
  const rest = n - Buffer.byteLength(text, 'utf8') - 1;
  text += 'x'.repeat(rest) + '\n';
  return text;
}

leg('W1 a born room without hub files gets both, each with its generated block first and an empty hand pair', () => {
  const r = F.bornRoom('w1');
  const res = write(r);
  check(res && res.ok === true, 'ok: ' + JSON.stringify(res));
  eq(res.status, 'written', 'status');
  const a = readText(agentsPath(r));
  const o = readText(ontologyPath(r));
  check(a.startsWith(sb().HUB_GENERATED.start + '\n'), 'AGENTS.md starts with the generated start line');
  check(o.startsWith(sb().ONTOLOGY_GENERATED.start + '\n'), 'ONTOLOGY.md starts with the generated start line');
  eq(sb().readBlock(a, sb().HUB_HAND), '', 'AGENTS.md hand block');
  eq(sb().readBlock(o, sb().ONTOLOGY_HAND), '', 'ONTOLOGY.md hand block');
  eq([res.files.agents.changed, res.files.agents.adopted, res.files.agents.hand_edit], [true, false, false], 'agents entry');
  eq([res.files.ontology.changed, res.files.ontology.adopted, res.files.ontology.hand_edit], [true, false, false], 'ontology entry');
  const fresh = renderBoth(r.roomDir);
  eq(sb().readBlock(a, sb().HUB_GENERATED), fresh.agents.block.split('\n').slice(1, -1).join('\n'), 'AGENTS.md generated block is the fresh render');
});

leg('W2 an owner note in the hand block stays byte-identical across three input changes', () => {
  const r = F.bornRoom('w2');
  write(r);
  const note = '## Owner routing\n\n- Ask the team lead before a pricing change.\n- Keep `pilot-notes/` for field visits.\n';
  setHand(agentsPath(r), sb().HUB_HAND, note);
  setHand(ontologyPath(r), sb().ONTOLOGY_HAND, 'Owner term: coast route means the shipping lane.');
  const outA = outsideGenerated(readText(agentsPath(r)), sb().HUB_GENERATED);
  const outO = outsideGenerated(readText(ontologyPath(r)), sb().ONTOLOGY_GENERATED);
  const changes = [
    () => F.declareCustomNest(r.roomDir, 'pilot-notes', 'validate-idea', ['BRIEF.md']),
    () => { F.seedClaim(r.roomDir, 'claim:w2a', 'fact'); F.seedClaim(r.roomDir, 'claim:w2b', 'fact'); F.seedEdge(r.roomDir, 'claim:w2a', 'claim:w2b', 'EVIDENCES', {}); },
    () => F.seedBias(r.roomDir, 'bias:w2'),
  ];
  let anyChange = false;
  for (const change of changes) {
    const before = readText(agentsPath(r)) + readText(ontologyPath(r));
    change();
    const res = write(r);
    check(res.ok === true, 'ok after a change: ' + JSON.stringify(res));
    const after = readText(agentsPath(r)) + readText(ontologyPath(r));
    if (after !== before) anyChange = true;
    eq(sb().readBlock(readText(agentsPath(r)), sb().HUB_HAND), note, 'AGENTS.md hand block');
    check(outsideGenerated(readText(agentsPath(r)), sb().HUB_GENERATED) === outA, 'AGENTS.md bytes outside the generated pair changed');
    check(outsideGenerated(readText(ontologyPath(r)), sb().ONTOLOGY_GENERATED) === outO, 'ONTOLOGY.md bytes outside the generated pair changed');
  }
  check(anyChange, 'no input change reached a file (the leg proves nothing)');
});

leg('W3 a motj-shaped AGENTS.md without sentinels (6,705 bytes) is adopted byte for byte', () => {
  const r = F.bornRoom('w3');
  const original = motjShaped(6705);
  eq(Buffer.byteLength(original, 'utf8'), 6705, 'synthetic hand file size');
  fs.writeFileSync(agentsPath(r), original, 'utf8');
  const res = write(r);
  check(res.ok === true, 'ok: ' + JSON.stringify(res));
  eq(res.files.agents.adopted, true, 'adopted');
  const a = readText(agentsPath(r));
  check(a.startsWith(sb().HUB_GENERATED.start + '\n'), 'generated block first');
  check(sb().readBlock(a, sb().HUB_HAND) === original, 'the hand block equals the original bytes');
  const again = write(r);
  check(sb().readBlock(readText(agentsPath(r)), sb().HUB_HAND) === original, 'the hand block after a second call');
  eq(again.files.agents.adopted, false, 'a second call does not adopt again');
});

leg('W4 a mindrianOS-shaped room with a 3,898-byte hand CLAUDE.md: hub files created, CLAUDE.md untouched', () => {
  const r = F.bornRoom('w4');
  let claude = '# Room instructions (hand written)\n\nRead ROOM.md first.\n\n';
  let k = 0;
  while (Buffer.byteLength(claude, 'utf8') < 3898 - 90) { k += 1; claude += 'Rule ' + k + ': keep the synthetic notes short and file them in the right nest.\n'; }
  claude += 'y'.repeat(3898 - Buffer.byteLength(claude, 'utf8') - 1) + '\n';
  eq(Buffer.byteLength(claude, 'utf8'), 3898, 'synthetic CLAUDE.md size');
  const cp = path.join(r.roomDir, 'CLAUDE.md');
  fs.writeFileSync(cp, claude, 'utf8');
  const mtime = fs.statSync(cp).mtimeMs;
  const res = write(r);
  check(res.ok === true, 'ok: ' + JSON.stringify(res));
  check(fs.existsSync(agentsPath(r)) && fs.existsSync(ontologyPath(r)), 'both hub files exist');
  check(readText(cp) === claude, 'CLAUDE.md bytes changed');
  eq(fs.statSync(cp).mtimeMs, mtime, 'CLAUDE.md mtime');
});

leg('W5 a hand block that quotes sentinels in code spans survives two renders byte for byte', () => {
  const r = F.bornRoom('w5');
  write(r);
  const hand = [
    'The generator owns `<!-- mos:hub:generated:start -->` and the lines up to its end line.',
    'My notes close with `<!-- mos:hub:hand:end -->`, quoted, never alone on a line.',
    '  <!-- mos:hub:hand:end -->',
    'The indented line above is text, not a sentinel.',
  ].join('\n');
  setHand(agentsPath(r), sb().HUB_HAND, hand);
  F.seedBias(r.roomDir, 'bias:w5');
  const r1 = write(r);
  check(r1.ok === true, 'first render ok: ' + JSON.stringify(r1));
  check(sb().readBlock(readText(agentsPath(r)), sb().HUB_HAND) === hand, 'hand block after the first render');
  F.seedDecision(r.roomDir, 'decision:w5');
  const r2 = write(r);
  check(r2.ok === true, 'second render ok: ' + JSON.stringify(r2));
  check(sb().readBlock(readText(agentsPath(r)), sb().HUB_HAND) === hand, 'hand block after the second render');
});

leg('W6 unchanged inputs: changed false for both files, bytes and mtime kept', () => {
  const r = F.bornRoom('w6');
  write(r);
  const old = new Date('2026-01-01T00:00:00Z');
  fs.utimesSync(agentsPath(r), old, old);
  fs.utimesSync(ontologyPath(r), old, old);
  const a = readText(agentsPath(r));
  const o = readText(ontologyPath(r));
  const res = write(r);
  check(res.ok === true, 'ok: ' + JSON.stringify(res));
  eq(res.status, 'unchanged', 'status');
  eq([res.files.agents.changed, res.files.ontology.changed], [false, false], 'changed flags');
  check(readText(agentsPath(r)) === a && readText(ontologyPath(r)) === o, 'bytes changed');
  eq([fs.statSync(agentsPath(r)).mtimeMs, fs.statSync(ontologyPath(r)).mtimeMs], [old.getTime(), old.getTime()], 'mtimes');
});

leg('W7 a GUARDRAIL.md room and a registry-sealed room: status sealed, nothing read for write, nothing written', () => {
  const a = F.bornRoom('w7a');
  fs.writeFileSync(path.join(a.roomDir, 'GUARDRAIL.md'), '# Sealed\n', 'utf8');
  const ra = write(a);
  eq([ra.ok, ra.status], [true, 'sealed'], 'GUARDRAIL.md room result');
  check(!fs.existsSync(agentsPath(a)) && !fs.existsSync(ontologyPath(a)), 'a hub file was created in the GUARDRAIL.md room');

  const b = F.bornRoom('w7b');
  const hand = '# Hand hub\n\nSealed room notes.\n';
  fs.writeFileSync(agentsPath(b), hand, 'utf8');
  const regPath = path.join(process.env.MINDRIAN_ROOMS_HOME, '.rooms', 'registry.json');
  const reg = JSON.parse(readText(regPath));
  check(reg.rooms && reg.rooms[b.slug], 'registry entry for the fixture room');
  reg.rooms[b.slug].sealed = true;
  fs.writeFileSync(regPath, JSON.stringify(reg, null, 2) + '\n', 'utf8');
  const touched = [];
  const origRead = fs.readFileSync;
  let rb;
  try {
    fs.readFileSync = function spyRead(p, ...rest) { touched.push(String(p)); return origRead.call(fs, p, ...rest); };
    rb = write(b);
  } finally {
    fs.readFileSync = origRead;
  }
  eq([rb.ok, rb.status], [true, 'sealed'], 'registry-sealed room result');
  eq(touched.filter((p) => /AGENTS\.md$|ONTOLOGY\.md$/.test(p)), [], 'hub files read in a sealed room');
  check(readText(agentsPath(b)) === hand, 'AGENTS.md changed in the sealed room');
  check(!fs.existsSync(ontologyPath(b)), 'ONTOLOGY.md created in the sealed room');
  check(!fs.existsSync(path.join(b.roomDir, '.mindrian', 'hub-previous')), 'hub-previous created in the sealed room');
});

leg('W8 a hand edit inside the generated block keeps one previous copy and reports it', () => {
  const r = F.bornRoom('w8');
  write(r);
  const prevDir = path.join(r.roomDir, '.mindrian', 'hub-previous');
  const edited1 = readText(agentsPath(r)).replace('Stage: ', 'Phase: ');
  check(edited1 !== readText(agentsPath(r)), 'the edit changed nothing (fixture text moved)');
  fs.writeFileSync(agentsPath(r), edited1, 'utf8');
  const r1 = write(r);
  check(r1.ok === true, 'ok: ' + JSON.stringify(r1));
  eq([r1.files.agents.hand_edit, r1.files.agents.changed, r1.files.agents.previous_copy], [true, true, '.mindrian/hub-previous/AGENTS.md'], 'agents entry');
  eq(r1.files.ontology.hand_edit, false, 'ontology hand_edit');
  check(readText(path.join(prevDir, 'AGENTS.md')) === edited1, 'the previous copy holds the edited file');
  const clean = readText(agentsPath(r));
  const fresh = renderBoth(r.roomDir).agents;
  check(clean.startsWith(fresh.block + '\n'), 'the new file starts with a clean generated block');
  const body = sb().readBlock(clean, sb().HUB_GENERATED).split('\n');
  const meta = sb().readMeta(body.pop());
  eq(meta && meta.fp, hub().hubFingerprint(body.join('\n')), 'on-disk fingerprint matches the body');

  const edited2 = clean.replace('Parent: ', 'Upstream: ');
  check(edited2 !== clean, 'the second edit changed nothing');
  fs.writeFileSync(agentsPath(r), edited2, 'utf8');
  const r2 = write(r);
  eq(r2.files.agents.hand_edit, true, 'second hand_edit');
  check(readText(path.join(prevDir, 'AGENTS.md')) === edited2, 'the previous copy holds the second edit');
  eq(fs.readdirSync(prevDir).filter((n) => !n.startsWith('.')), ['AGENTS.md'], 'one previous copy only');
});

leg('W9 an AGENTS.md with a start line and no end line is not written; reason sentinel_unbalanced', () => {
  const r = F.bornRoom('w9');
  const broken = sb().HUB_GENERATED.start + '\nHalf a generated block.\n\nOwner text below.\n';
  fs.writeFileSync(agentsPath(r), broken, 'utf8');
  const res = write(r);
  eq(res.ok, false, 'ok');
  eq([res.files.agents.reason, res.files.agents.changed], ['sentinel_unbalanced', false], 'agents entry');
  check(readText(agentsPath(r)) === broken, 'AGENTS.md bytes changed');
  eq(res.files.ontology.changed, true, 'ONTOLOGY.md is still written (files are independent)');
  check(fs.existsSync(ontologyPath(r)), 'ONTOLOGY.md exists');
});

leg('W10 an AGENTS.md block over the cap (3584 bytes since Phase 416) is written whole and reported, never cut', () => {
  const r = F.bornRoom('w10');
  const words = 'should the pilot expand along the coast before the inland market opens and which channel carries the first orders';
  let q = '';
  while (q.length < 700) q += (q ? ' ' : '') + words;
  q = q.slice(0, 700).trim() + '?';
  F.setQuestion(r.roomDir, q);
  const res = write(r);
  check(res.ok === true, 'ok: ' + JSON.stringify(res));
  const n = res.files.agents.block_bytes;
  check(typeof n === 'number' && n > hub().HUB_BLOCK_CAP_BYTES, 'block_bytes ' + n);
  eq(res.files.agents.over_cap, true, 'over_cap');
  check(readText(agentsPath(r)).includes(q.slice(-40)), 'the whole question is in the file (no cut)');
  const small = F.bornRoom('w10b');
  eq(write(small).files.agents.over_cap, false, 'a small block is not over the cap');
});

console.log('\ntest-415-room-hub-render: ' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) {
  console.log('Failed: ' + failedNames.join(', '));
  process.exitCode = 1;
}
