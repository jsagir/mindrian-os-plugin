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
 *   P8  a bias node makes kind Bias yes; the AGENTS.md block holds the neutral bias row.
 *   P9  concept nodes render in two tables (confirmed, proposed); a superseded term names the
 *       replacing term after "use instead"; readHubTerms lists them.
 *   P10 a governing question that holds a word of a person node's name renders
 *       "Governing question: set; see question_read" and none of its words.
 *   P11 no em dash, no en dash and not the word expired in either file.
 *   I1  readHubInputs never reads part8-lexicon-cache.json, no SQL string holds $.text or
 *       $.statement, and with sockets stubbed to throw the read and both renders complete.
 *   I2  the generated AGENTS.md block of the 11-section fixture is at most 3072 bytes.
 *   I3  a child process that requires room-hub.cjs and renders loads no lib/mcp module and no zod.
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
  check(a1.agents.block.includes('It routes; it holds no findings.'), 'AGENTS purpose statement');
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
    const m = out[k].block.match(DIGIT_AFTER_KIND);
    check(!m, k + ' has a digit after a kind name: ' + (m && m[0]));
  }
  // A resolved challenge does not count.
  const r2 = F.bornRoom('p6b');
  F.seedAssumptionNode(r2.roomDir, 'assumption:p6b');
  F.seedClaim(r2.roomDir, 'claim:p6b', 'fact');
  F.seedEdge(r2.roomDir, 'claim:p6b', 'assumption:p6b', 'INVALIDATES', { relation: 'revise', resolved: 'kept' });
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
  const rows = tableRows(section(renderBoth(r.roomDir).ontology.block, '3.'));
  const ws = rows.find((row) => row[0] === 'WHITESPACE_DETECTED');
  const ev = rows.find((row) => row[0] === 'EVIDENCES');
  check(ws && ws[1] === 'undeclared', 'WHITESPACE_DETECTED row: ' + JSON.stringify(ws));
  check(ev && ev[1] === 'declared', 'EVIDENCES row: ' + JSON.stringify(ev));
  const gloss = require(path.join(ROOT, 'lib', 'core', 'navigation', 'graph-export.cjs')).EDGE_GLOSS.EVIDENCES;
  check(ev[2] === gloss, 'EVIDENCES gloss: ' + ev[2]);
  check(ws[2] === 'no gloss yet', 'undeclared gloss: ' + ws[2]);
  const sorted = rows.map((row) => row[0]).slice().sort();
  eq(rows.map((row) => row[0]), sorted, 'relation rows sorted by type');
});

leg('P8 a bias node makes kind Bias yes; the AGENTS.md block holds the neutral bias row', () => {
  const r = F.bornRoom('p8');
  eq(kindRows(renderBoth(r.roomDir).ontology.block).Bias, 'none yet', 'Bias before');
  F.seedBias(r.roomDir, 'bias:p8');
  const out = renderBoth(r.roomDir);
  eq(kindRows(out.ontology.block).Bias, 'yes', 'Bias after');
  check(out.agents.block.includes("What may bias this room's reasoning?"), 'neutral bias row missing');
  check(!out.agents.block.includes('method library'), 'the old method library row is present');
});

leg('P9 room terms: confirmed and proposed tables apart; a superseded term says use instead', () => {
  const r = F.bornRoom('p9');
  F.seedConcept(r.roomDir, { id: 'concept:signal-loop', name: 'signal loop', aliases: ['feedback loop'], means: 'The path a user signal takes back to the team.', kind: 'thing', from: 'owner', home: 'problem-definition', review_status: 'confirmed' });
  F.seedConcept(r.roomDir, { id: 'concept:field-pilot', name: 'field pilot', kind: 'event', from: 'framework_run', broader: 'concept:signal-loop' });
  F.seedConcept(r.roomDir, { id: 'concept:old-pilot', name: 'trial run', kind: 'event', from: 'owner' });
  F.seedSupersedes(r.roomDir, 'concept:field-pilot', 'concept:old-pilot');
  const out = renderBoth(r.roomDir);
  const sec = section(out.ontology.block, '2.');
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

leg('I2 the generated AGENTS.md block of the 11-section fixture is at most 3072 bytes', () => {
  const r = F.bornRoom('i2');
  F.setQuestion(r.roomDir, 'Should the pilot expand to the coast before the inland market?');
  F.setGoalJob(r.roomDir, 'validate-idea');
  const out = renderBoth(r.roomDir);
  const n = Buffer.byteLength(out.agents.block, 'utf8');
  const m = Buffer.byteLength(out.ontology.block, 'utf8');
  console.log('    AGENTS.md generated block: ' + n + ' bytes; ONTOLOGY.md generated block: ' + m + ' bytes');
  eq(hub().HUB_BLOCK_CAP_BYTES, 3072, 'HUB_BLOCK_CAP_BYTES');
  check(n <= 3072, 'AGENTS.md block is ' + n + ' bytes');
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

console.log('\ntest-415-room-hub-render: ' + passed + ' passed, ' + failed + ' failed');
if (failed > 0) {
  console.log('Failed: ' + failedNames.join(', '));
  process.exitCode = 1;
}
