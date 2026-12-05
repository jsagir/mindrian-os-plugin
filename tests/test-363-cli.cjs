'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 363 Plan 15 -- the planner facade (lib/core/research-planner/
 * planner.cjs) and the JSON-only CLI door (scripts/research-planner.cjs).
 * Legs C1-C13, all offline.
 *
 * C1-C8 run the facade in-process under the net guard. C9-C12 spawn the CLI
 * with NODE_OPTIONS=--require <replay preload> (writeReplayPreload, 363-02), so
 * the child's fetch is the recorded OpenAlex replay and no leg needs the
 * network. Rooms come from fixture-room-363; question sets from
 * tests/fixtures/363-question-sets/. Each leg prints exactly one PASS or FAIL
 * line that starts with its leg name.
 *
 * No em-dash or en-dash literals: those characters are spelled with
 * String.fromCharCode. Exit 0 pass, 1 fail, 77 skip (fixtures absent).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const TMP_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos363-cli-home-'));
process.env.HOME = TMP_HOME;
process.env.USERPROFILE = TMP_HOME;

const ROOT = path.resolve(__dirname, '..');
const hygiene = require(path.join(__dirname, 'helpers', 'hygiene-355.cjs'));
hygiene.scrubVendorKey();
delete process.env.OPENALEX_API_KEY;
delete process.env.OPENALEX_EMAIL;
const guard = hygiene.installNetGuard();
const { check, summary } = hygiene.makeChecker('363-15 planner facade and CLI door');

const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);

let buildRoom363 = null;
let writeReplayPreload = null;
try {
  buildRoom363 = require(path.join(__dirname, 'helpers', 'fixture-room-363.cjs')).buildRoom363;
  writeReplayPreload = require(path.join(__dirname, 'helpers', 'openalex-replay-363.cjs')).writeReplayPreload;
} catch (_e) {
  console.log('SKIP: 363-02 helpers absent');
  process.exit(77);
}

const QS_DIR = path.join(ROOT, 'tests', 'fixtures', '363-question-sets');
function qsFile(name) { return JSON.parse(fs.readFileSync(path.join(QS_DIR, name + '.json'), 'utf8')); }
function clone(v) { return JSON.parse(JSON.stringify(v)); }

const planMod = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'plan.cjs'));
const grants = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'grants.cjs'));
const auditLedger = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'audit-ledger.cjs'));
const structure = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'structure.cjs'));
const framing = require(path.join(ROOT, 'lib', 'core', 'ambient-framing.cjs'));
const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));

const PLANNER_PATH = path.join(ROOT, 'lib', 'core', 'research-planner', 'planner.cjs');
const CLI_PATH = path.join(ROOT, 'scripts', 'research-planner.cjs');
let PLANNER = null;
let loadError = null;
try {
  PLANNER = require(PLANNER_PATH);
} catch (e) {
  loadError = e;
}

const VIA = { surface: 'cli', decision_node_id: 'd-363-15-test' };
const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), 'mos363-cli-scratch-'));
const rooms = [];
function newRoom(role, extra) {
  const r = buildRoom363(Object.assign({ role: role || 'founder' }, extra || {}));
  rooms.push(r);
  try { fs.rmSync(path.join(TMP_HOME, '.mindrian'), { recursive: true, force: true }); } catch (_e) { /* ok */ }
  return r;
}

function runDir(room, runId) { return path.join(room.roomDir, '.mindrian', 'research-runs', runId); }
function readJson(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function writeScratch(name, obj) {
  const file = path.join(SCRATCH, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8');
  return file;
}
function roundOneHashes(plan) {
  const out = [];
  plan.leaves.forEach(function (l) {
    (l.queries || []).forEach(function (q) {
      if ((q.round === undefined || q.round === 1) && out.indexOf(q.q_hash) === -1) out.push(q.q_hash);
    });
  });
  // 369.2-23: the field scan strings (round 0) are on the same card, so the run grant approves them too
  ((plan.baseline && plan.baseline.queries) || []).forEach(function (q) {
    if (out.indexOf(q.q_hash) === -1) out.push(q.q_hash);
  });
  return out;
}
function standingFor(room, terms) {
  const proposal = grants.buildStandingProposal(room.roomDir, { terms: terms });
  const w = grants.writeGrant(room.roomDir, proposal, { approved_via: VIA });
  if (!w.ok) throw new Error('grant failed: ' + JSON.stringify(w));
  return w.grant;
}
function optionIds(card) { return (card && card.options ? card.options : []).map(function (o) { return o.id; }); }

// -- spawned CLI helpers ------------------------------------------------------
const PRELOAD = writeReplayPreload(path.join(SCRATCH, 'preload'), {});
const ROUTE_ALL_DERIVATION = path.join(SCRATCH, 'route-derivation.cjs');
fs.writeFileSync(ROUTE_ALL_DERIVATION, 'module.exports = function route() { return \'derivation_hit\'; };\n', 'utf8');
const PRELOAD_DEEP = writeReplayPreload(path.join(SCRATCH, 'preload-deep'), { routeModulePath: ROUTE_ALL_DERIVATION });

function cli(args, opts) {
  const o = opts || {};
  const env = Object.assign({}, process.env, {
    HOME: TMP_HOME,
    USERPROFILE: TMP_HOME,
    NODE_OPTIONS: '--require ' + (o.preload || PRELOAD),
  });
  delete env.OPENALEX_API_KEY;
  delete env.OPENALEX_EMAIL;
  delete env.TYPESAFE_API_KEY;
  const res = spawnSync(process.execPath, [CLI_PATH].concat(args), { encoding: 'utf8', env: env, timeout: 90000 });
  let json = null;
  try { json = JSON.parse(String(res.stdout || '').trim()); } catch (_e) { json = null; }
  return { code: res.status, stdout: String(res.stdout || ''), stderr: String(res.stderr || ''), json: json };
}

// plan -> grant approve -> run-quick, all through the CLI.
function cliQuickRun(room) {
  const qsPath = writeScratch('qs-whitespace-' + path.basename(path.dirname(room.roomDir)) + '.json', qsFile('whitespace-quick'));
  const planned = cli(['plan', qsPath, '--room', room.roomDir, '--mode', 'quick']);
  if (planned.code !== 0 || !planned.json) return { error: 'plan failed: ' + planned.code + ' ' + planned.stdout.slice(0, 200) + planned.stderr.slice(0, 200) };
  const runId = planned.json.run_id;
  if (!planned.json.proposal) return { error: 'plan gave no grant proposal: ' + JSON.stringify(planned.json).slice(0, 200) };
  const proposalPath = writeScratch('proposal-' + runId + '.json', planned.json.proposal);
  const approved = cli(['grant', 'approve', proposalPath, '--room', room.roomDir, '--approved-via', 'cli']);
  if (approved.code !== 0) return { error: 'grant approve failed: ' + approved.code + ' ' + approved.stdout.slice(0, 200) };
  const ran = cli(['run-quick', runId, '--room', room.roomDir]);
  return { runId: runId, planned: planned, approved: approved, ran: ran };
}

async function leg(name, fn) {
  if (/^C(9|10|11|12|13) /.test(name) && !fs.existsSync(CLI_PATH)) {
    check(name, false, 'scripts/research-planner.cjs missing');
    return;
  }
  try {
    const r = await fn();
    if (r === undefined) return;
    check(name, r === true, String(r));
  } catch (e) {
    check(name, false, (e && e.stack) || String(e));
  }
}

const LEG_NAMES = [
  'C1 buildPlan',
  'C2 restated-only',
  'C3 audit-tripped slot',
  'C4 lens selection',
  'C5 cardFor',
  'C6 approvals',
  'C7 pending cards',
  'C8 nextMove',
  'C9 CLI quick end to end',
  'C10 CLI deep loop',
  'C11 argv hygiene',
  'C12 file-run gate',
  'C13 ranked-by line',
];

async function main() {
  if (loadError) {
    // RED: name every leg as failing so the count is visible.
    const why = loadError.message;
    LEG_NAMES.forEach(function (n) { check(n + ' (facade and CLI door not built)', false, why); });
    check('net guard: zero network attempts', guard.attempts() === 0);
    return summary();
  }

  // C1: the facade assembles the plan the same way for every door.
  await leg('C1 buildPlan: ready plan saved, hashed, rung and structure and engine set', async function () {
    const founder = newRoom('founder');
    const r = await PLANNER.buildPlan(founder.roomDir, qsFile('map-unknowns-limiter'), { mode: 'deep' });
    if (r.status !== 'ready') return 'status ' + r.status + ' ' + JSON.stringify(r.errors);
    if (r.mode !== 'deep') return 'mode ' + r.mode;
    const file = path.join(runDir(founder, r.run_id), 'plan.json');
    if (!fs.existsSync(file)) return 'plan.json not saved';
    const saved = readJson(file);
    const v = planMod.validatePlan(saved);
    if (!v.ok) return 'saved plan invalid ' + JSON.stringify(v.errors);
    if (planMod.planHash(saved) !== saved.plan_hash) return 'plan hash does not validate';
    if (saved.context.rung !== framing.resolveRoomRung(founder.roomDir).rung) return 'rung not from resolveRoomRung ' + saved.context.rung;
    if (['theo_ledger', 'local_template'].indexOf(saved.structure.source) === -1) return 'structure source ' + saved.structure.source;
    if (typeof saved.structure.reason !== 'string' || saved.structure.reason.length === 0) return 'structure reason missing';
    if (saved.perspective.engine !== 'constraint-layer') return 'founder engine ' + saved.perspective.engine;
    const quick = await PLANNER.buildPlan(founder.roomDir, qsFile('whitespace-quick'), {});
    if (quick.mode !== 'quick') return 'default mode ' + quick.mode;

    const researcher = newRoom('researcher');
    const r2 = await PLANNER.buildPlan(researcher.roomDir, qsFile('map-unknowns-limiter'), { mode: 'deep' });
    const saved2 = readJson(path.join(runDir(researcher, r2.run_id), 'plan.json'));
    if (saved2.perspective.engine !== 'scientific-roadmapping') return 'researcher engine ' + saved2.perspective.engine;
    if (saved2.context.scientific.signals.indexOf('S2') === -1) return 'no S2 signal ' + JSON.stringify(saved2.context.scientific);
    return true;
  });

  // C2: a plan that only restates the navigator is not ready and offers no run.
  await leg('C2 restated-only: incomplete, D-00 named, card offers no run', async function () {
    const room = newRoom('founder');
    const r = await PLANNER.buildPlan(room.roomDir, qsFile('restated-only'), { mode: 'quick' });
    if (r.status !== 'incomplete') return 'status ' + r.status;
    if ((r.errors || []).indexOf('d00_failed') === -1) return 'D-00 not named ' + JSON.stringify(r.errors);
    const c = PLANNER.cardFor(room.roomDir, r.plan);
    if (!c.card) return 'no card';
    if (optionIds(c.card).indexOf('run') !== -1 || c.next === 'run_quick' || c.next === 'review') return 'offers a run: ' + c.next + ' ' + optionIds(c.card);
    return true;
  });

  // C3 (369.2-05, ruling 2026-10-05): the web lines are not policy-gated; a slot naming an email composes and the
  // string rides into the plan as written; the Part 8 fence is the Theo line only (test-363-families F5).
  await leg('C3 web slot naming an email composes; the string is in the plan; rest built', async function () {
    const room = newRoom('founder');
    const trip = 'reach me at jane.doe@example.com';
    const qs = qsFile('whitespace-quick');
    qs.leaves[0].slots = { term: trip };
    const r = await PLANNER.buildPlan(room.roomDir, qs, { mode: 'quick' });
    if (r.status !== 'ready') return 'status ' + r.status + ' ' + JSON.stringify(r.errors);
    const l1 = r.plan.leaves.filter(function (l) { return l.id === 'L1'; })[0];
    const l2 = r.plan.leaves.filter(function (l) { return l.id === 'L2'; })[0];
    if (l1.researchable !== true || !Array.isArray(l1.queries) || l1.queries.length === 0) return 'L1 not researchable on the web line';
    if (l2.queries.length === 0) return 'L2 has no queries';
    const blob = JSON.stringify(r) + fs.readFileSync(path.join(runDir(room, r.run_id), 'plan.json'), 'utf8');
    if (blob.indexOf('jane.doe') === -1) return 'the slot string did not reach the plan';
    const room2 = newRoom('founder');
    const qs2 = qsFile('whitespace-quick');
    qs2.leaves[0].slots = { term: trip };
    qs2.leaves[1].slots = { term: trip, synonyms: ['dielectric probes'] };
    const r2 = await PLANNER.buildPlan(room2.roomDir, qs2, { mode: 'quick' });
    if (r2.status !== 'ready') return 'both web slots: status ' + r2.status;
    return true;
  });

  // C4: the diffusion lens joins for a named reason, and its leaves are required.
  await leg('C4 lens selection: diffusion from larry, missing df leaves need lens leaves', async function () {
    const room = newRoom('researcher');
    const qs = qsFile('scientific-roadmapping');
    const r = await PLANNER.buildPlan(room.roomDir, qs, { mode: 'deep' });
    if (r.status !== 'ready') return 'status ' + r.status + ' ' + JSON.stringify(r.errors);
    const sel = r.lenses_selected || [];
    if (sel.length !== 1 || sel[0].lens !== 'diffusion' || sel[0].source !== 'larry') return 'lenses ' + JSON.stringify(sel);
    if (r.plan.pyramid.lenses_selected.indexOf('diffusion') === -1) return 'pyramid lenses_selected missing diffusion';
    const stripped = clone(qs);
    stripped.leaves = stripped.leaves.filter(function (l) { return String(l.dimension).indexOf('df:') !== 0; });
    const r2 = await PLANNER.buildPlan(room.roomDir, stripped, { mode: 'deep' });
    if (r2.status !== 'needs_lens_leaves') return 'stripped status ' + r2.status;
    return true;
  });

  // C5: cardFor picks the next honest move.
  // 369.2-10 (R02, ruling 2026-10-05, A5): a standing grant never covers a web send, so "covered" means
  // the run's own run grant exists. A standing grant for the right terms still asks (the run card).
  await leg('C5 cardFor: a run grant runs bare, anything else asks F.0 with the run proposal, deep asks F.6', async function () {
    const room = newRoom('founder');
    const built = await PLANNER.buildPlan(room.roomDir, qsFile('whitespace-quick'), { mode: 'quick' });
    if (built.status !== 'ready') return 'quick plan ' + built.status;
    const none = PLANNER.cardFor(room.roomDir, built.plan);
    if (none.next !== 'grant' || !none.card || none.card.shape !== 'F.0' || none.reason !== 'no_grant') return 'no grant: ' + JSON.stringify({ n: none.next, r: none.reason });
    standingFor(room, [{ term: 'unrelated topic here', synonyms: [] }]);
    const missing = PLANNER.cardFor(room.roomDir, built.plan);
    if (missing.reason !== 'hash_not_approved' || !missing.card || missing.card.shape !== 'F.0') return 'other standing term: ' + JSON.stringify({ n: missing.next, r: missing.reason });
    if (!missing.proposal || missing.proposal.lifetime !== 'run' || missing.proposal.run_id !== built.run_id) return 'proposal is not the run proposal ' + JSON.stringify(missing.proposal).slice(0, 200);
    const strings = Array.from(new Set((built.plan.leaves || []).reduce(function (acc, l) { return acc.concat((l.queries || []).map(function (q) { return q.q; })); }, [])));
    if (strings.length === 0 || !strings.every(function (q) { return missing.card.body_md.indexOf(q) !== -1; })) return 'card does not list every exact string';
    const room2 = newRoom('founder');
    const built2 = await PLANNER.buildPlan(room2.roomDir, qsFile('whitespace-quick'), { mode: 'quick' });
    standingFor(room2, [{ term: 'thin-film sensors', synonyms: ['dielectric probes'] }]);
    const stillAsks = PLANNER.cardFor(room2.roomDir, built2.plan);
    if (stillAsks.next !== 'grant' || !stillAsks.card || stillAsks.proposal.lifetime !== 'run') return 'standing grant covering the terms must still ask: ' + JSON.stringify({ n: stillAsks.next, r: stillAsks.reason });
    const approved = PLANNER.approvePlanReview(room2.roomDir, built2.run_id, { approvedVia: 'cli' });
    if (!approved.ok) return 'approvePlanReview ' + JSON.stringify(approved);
    const covered = PLANNER.cardFor(room2.roomDir, built2.plan);
    if (covered.next !== 'run_quick' || covered.card) return 'covered: ' + JSON.stringify({ n: covered.next, r: covered.reason });
    const room3 = newRoom('researcher');
    const deep = await PLANNER.buildPlan(room3.roomDir, qsFile('scientific-roadmapping'), { mode: 'deep' });
    const dc = PLANNER.cardFor(room3.roomDir, deep.plan);
    if (dc.next !== 'review' || !dc.card || dc.card.shape !== 'F.6') return 'deep: ' + JSON.stringify({ n: dc.next });
    return true;
  });

  // C6: approvals are persisted and become decision nodes; nothing is fetched.
  await leg('C6 approvals: run grant and standing grant persist with decision nodes, no fetch, no filing', async function () {
    const room = newRoom('researcher');
    const built = await PLANNER.buildPlan(room.roomDir, qsFile('scientific-roadmapping'), { mode: 'deep' });
    const before = guard.attempts();
    const a = PLANNER.approvePlanReview(room.roomDir, built.run_id, { approvedVia: 'cli' });
    if (!a.ok) return 'approvePlanReview ' + JSON.stringify(a);
    const g = a.grant;
    if (g.lifetime !== 'run' || g.run_id !== built.run_id) return 'grant shape ' + g.lifetime;
    const want = roundOneHashes(built.plan).sort();
    const got = g.approved_hashes.slice().sort();
    if (want.length === 0 || JSON.stringify(want) !== JSON.stringify(got)) return 'approved hashes differ ' + want.length + ' vs ' + got.length;
    if (g.approved_via.surface !== 'cli' || !g.approved_via.decision_node_id) return 'approved_via not recorded';
    const hood = navigation.getRecentDecisionNeighborhood(room.roomDir, {});
    if (!hood.nodes.length || hood.nodes[0].id !== g.approved_via.decision_node_id) return 'decision node not readable through navigation';
    if (fs.existsSync(path.join(room.roomDir, 'research'))) return 'an approval filed something';
    if (auditLedger.readAudit(room.roomDir, { run_id: built.run_id }).length !== 0) return 'an approval fetched';
    if (guard.attempts() !== before) return 'an approval touched the network';

    const proposal = grants.buildStandingProposal(room.roomDir, { terms: [{ term: 'thin-film sensors', synonyms: ['dielectric probes'] }] });
    const s = PLANNER.approveStandingGrant(room.roomDir, proposal, { approvedVia: 'cli' });
    if (!s.ok) return 'approveStandingGrant ' + JSON.stringify(s);
    if (s.grant.lifetime !== 'standing' || s.grant.providers.join() !== 'openalex' || s.grant.families.join() !== 'whitespace-gap/v1') return 'standing scope';
    const hood2 = navigation.getRecentDecisionNeighborhood(room.roomDir, {});
    if (!hood2.nodes.length || hood2.nodes[0].id !== s.grant.approved_via.decision_node_id) return 'standing decision node not readable';
    const ext = PLANNER.approveStandingGrant(room.roomDir, proposal, { approvedVia: 'cli', terms: [{ term: 'ultrasonic biofilm removal', synonyms: [] }] });
    if (!ext.ok || ext.grant.version !== 2 || ext.grant.grant_id !== s.grant.grant_id) return 'terms did not extend the standing grant ' + JSON.stringify(ext);
    const notStanding = PLANNER.approveStandingGrant(room.roomDir, grants.buildRunGrant(built.plan), { approvedVia: 'cli' });
    if (notStanding.ok) return 'a run proposal was accepted as a standing grant';
    const noVia = PLANNER.approveStandingGrant(room.roomDir, proposal, {});
    if (noVia.ok) return 'approval without approvedVia accepted';
    return true;
  });

  // C7: room-started cards are surfaced once.
  await leg('C7 pending cards: surfaced once, filed runs skipped', async function () {
    const room = newRoom('founder');
    const runA = 'rp-2026-09-30-aaaa1111';
    const runB = 'rp-2026-09-30-bbbb2222';
    fs.mkdirSync(runDir(room, runA), { recursive: true });
    fs.mkdirSync(runDir(room, runB), { recursive: true });
    fs.writeFileSync(path.join(runDir(room, runA), 'card.json'), JSON.stringify({ shape: 'evidence', title: 'Evidence', body_md: 'x', options: [] }), 'utf8');
    fs.writeFileSync(path.join(runDir(room, runB), 'card.json'), JSON.stringify({ shape: 'evidence', title: 'Evidence', body_md: 'y', options: [] }), 'utf8');
    fs.writeFileSync(path.join(runDir(room, runB), 'filing.json'), JSON.stringify({ schema: 'mos.research-filing/1', run_id: runB, filed: true }), 'utf8');
    PLANNER.queuePendingCard(room.roomDir, { run_id: runA, kind: 'evidence' });
    PLANNER.queuePendingCard(room.roomDir, { run_id: runB, kind: 'evidence' });
    const first = PLANNER.pendingCards(room.roomDir);
    if (first.length !== 1 || first[0].run_id !== runA) return 'first read ' + JSON.stringify(first.map(function (c) { return c.run_id; }));
    if (!first[0].card || first[0].card.shape !== 'evidence') return 'card not attached';
    const again = PLANNER.pendingCards(room.roomDir);
    if (again.length !== 1) return 'reading must not surface: ' + again.length;
    PLANNER.markSurfaced(room.roomDir, runA);
    const after = PLANNER.pendingCards(room.roomDir);
    if (after.length !== 0) return 'still pending after markSurfaced: ' + after.length;
    return true;
  });

  // C8: the weakest branch yields one offered next move, or an honest none.
  await leg('C8 nextMove: weakest branch to the next framework, honest none otherwise', async function () {
    const room = newRoom('researcher');
    const built = await PLANNER.buildPlan(room.roomDir, qsFile('scientific-roadmapping'), { mode: 'deep' });
    const plan = clone(built.plan);
    plan.context.rung = 'IllDefined';
    const run = { run_id: plan.run_id, mode: 'deep', pyramid: clone(plan.pyramid) };
    run.pyramid.key_line.forEach(function (k) { k.status = 'supported'; k.support_count = 3; });
    const weak = run.pyramid.key_line.filter(function (k) { return k.dimension === 'sr:limiters'; })[0];
    weak.status = 'unresolved';
    weak.support_count = 0;
    const expected = structure.nextFramework({ lensFramework: 'Scientific Roadmapping', rung: 'IllDefined' });
    if (expected.none) return 'fixture assumption broke: ' + JSON.stringify(expected);
    const m = PLANNER.nextMove(room.roomDir, run, plan);
    if (m.none || m.framework !== expected.framework || m.command !== expected.command) return 'move ' + JSON.stringify(m);
    run.pyramid.key_line.forEach(function (k) { k.status = 'supported'; k.support_count = 3; });
    const strong = PLANNER.nextMove(room.roomDir, run, plan);
    if (strong.none !== true || !strong.reason) return 'no weak branch should be an honest none: ' + JSON.stringify(strong);
    weak.status = 'unresolved';
    const unknownRung = clone(plan);
    unknownRung.context.rung = 'unknown';
    const u = PLANNER.nextMove(room.roomDir, run, unknownRung);
    if (u.none !== true || !u.reason) return 'unknown rung should be an honest none: ' + JSON.stringify(u);
    return true;
  });

  // C9: the CLI drives a quick run from plan to filing on the replay.
  await leg('C9 CLI quick run: plan, grant approve, run-quick, basket, file-run, status, pending', async function () {
    const room = newRoom('founder');
    const q = cliQuickRun(room);
    if (q.error) return q.error;
    if (q.planned.json.next !== 'grant' || !q.planned.json.card || q.planned.json.card.shape !== 'F.0') return 'plan card ' + JSON.stringify(q.planned.json.next);
    if (q.ran.code !== 0 || !q.ran.json || q.ran.json.status !== 'done') return 'run-quick ' + q.ran.code + ' ' + q.ran.stdout.slice(0, 300);
    if (auditLedger.readAudit(room.roomDir, { run_id: q.runId }).length !== 3) return 'expected three audited searches';
    const basket = cli(['basket', q.runId, '--room', room.roomDir]);
    if (basket.code !== 0 || !basket.json || !basket.json.card) return 'basket ' + basket.code + ' ' + basket.stdout.slice(0, 300);
    const defaults = basket.json.card.payload.defaults;
    if (!Array.isArray(defaults) || defaults.length === 0) return 'no default items';
    const selPath = writeScratch('sel-c9.json', { approved: true, items: defaults });
    const filed = cli(['file-run', q.runId, selPath, '--room', room.roomDir, '--approved-via', 'cli']);
    if (filed.code !== 0 || !filed.json || filed.json.ok !== true || !filed.json.report) return 'file-run ' + filed.code + ' ' + filed.stdout.slice(0, 300);
    if (!fs.existsSync(path.join(runDir(room, q.runId), 'filing.json'))) return 'filing marker missing';
    const st = cli(['status', q.runId, '--room', room.roomDir]);
    if (st.code !== 0 || !st.json || st.json.stage !== 'filed') return 'status ' + st.stdout.slice(0, 200);
    const pend = cli(['pending', '--room', room.roomDir]);
    if (pend.code !== 0 || !pend.json || !Array.isArray(pend.json.cards)) return 'pending ' + pend.stdout.slice(0, 200);
    const planners = cli(['planners', '--room', room.roomDir]);
    if (planners.code !== 0 || !planners.json || !Array.isArray(planners.json.planners)) return 'planners ' + planners.stdout.slice(0, 200);
    const gs = cli(['grant', 'status', '--room', room.roomDir]);
    if (gs.code !== 0 || !gs.json) return 'grant status ' + gs.stdout.slice(0, 200);
    if (q.ran.stderr.trim() !== '' || filed.stderr.trim() !== '') return 'stderr carried text: ' + q.ran.stderr.slice(0, 100);
    return true;
  });

  // C10: the CLI drives a deep run step by step, then offers the basket.
  await leg('C10 CLI deep loop: plan, review approve, deep steps to done, basket', async function () {
    const room = newRoom('researcher');
    const qsPath = writeScratch('qs-sr.json', qsFile('scientific-roadmapping'));
    const planned = cli(['plan', qsPath, '--room', room.roomDir, '--mode', 'deep'], { preload: PRELOAD_DEEP });
    if (planned.code !== 0 || !planned.json || planned.json.next !== 'review' || !planned.json.card || planned.json.card.shape !== 'F.6') return 'plan ' + planned.code + ' ' + planned.stdout.slice(0, 300);
    const runId = planned.json.run_id;
    const noVia = cli(['review', 'approve', runId, '--room', room.roomDir], { preload: PRELOAD_DEEP });
    if (noVia.code !== 2) return 'review approve without --approved-via must exit 2, got ' + noVia.code;
    const appr = cli(['review', 'approve', runId, '--room', room.roomDir, '--approved-via', 'cli'], { preload: PRELOAD_DEEP });
    if (appr.code !== 0 || !appr.json || appr.json.ok !== true) return 'review approve ' + appr.code + ' ' + appr.stdout.slice(0, 300);
    const steps = [];
    let finished = false;
    for (let i = 0; i < 80 && !finished; i += 1) {
      const n = cli(['deep-next', runId, '--room', room.roomDir], { preload: PRELOAD_DEEP });
      if (n.code !== 0 || !n.json || n.json.ok !== true) return 'deep-next ' + n.code + ' ' + n.stdout.slice(0, 300);
      const step = n.json.step;
      steps.push(step);
      if (step === 'fetch_round') {
        const f = cli(['deep-fetch', runId, '--room', room.roomDir], { preload: PRELOAD_DEEP });
        if (f.code !== 0 || !f.json || f.json.ok !== true) return 'deep-fetch ' + f.code + ' ' + f.stdout.slice(0, 300);
      } else if (step === 'dispatch_lanes') {
        const lanes = n.json.payload.lanes;
        for (let j = 0; j < lanes.length; j += 1) {
          const p = lanes[j];
          const records = readJson(path.join(room.roomDir, p.records_path)).records;
          const rows = [{ leaf_id: p.leaves[0].leaf_id, record_id: records[0].id, claim: 'Model claim for ' + p.leaves[0].leaf_id, quote: records[0].title, label: 'supports' }];
          const rp = writeScratch('rows-' + runId + '-' + p.lane + '-' + i + '.json', rows);
          const rec = cli(['deep-record', runId, p.lane, rp, '--room', room.roomDir], { preload: PRELOAD_DEEP });
          if (rec.code !== 0 || !rec.json || rec.json.ok !== true) return 'deep-record ' + rec.code + ' ' + rec.stdout.slice(0, 300);
        }
      } else if (step === 'reflect') {
        const fp = writeScratch('followups-' + runId + '-' + i + '.json', []);
        const r = cli(['deep-followups', runId, fp, '--room', room.roomDir], { preload: PRELOAD_DEEP });
        if (r.code !== 0 || !r.json || r.json.ok !== true) return 'deep-followups ' + r.code + ' ' + r.stdout.slice(0, 300);
      } else if (step === 'extend_card') {
        const dp = writeScratch('decision-' + runId + '-' + i + '.json', { decision: 'stop' });
        const r = cli(['deep-extend', runId, dp, '--room', room.roomDir], { preload: PRELOAD_DEEP });
        if (r.code !== 0 || !r.json || r.json.ok !== true) return 'deep-extend ' + r.code + ' ' + r.stdout.slice(0, 300);
      } else if (step === 'counterevidence') {
        const ce = cli(['deep-counterevidence', runId, '--room', room.roomDir], { preload: PRELOAD_DEEP });
        if (ce.code !== 0 || !ce.json || ce.json.ok !== true) return 'deep-counterevidence ' + ce.code + ' ' + ce.stdout.slice(0, 300);
        if (ce.json.lane_payload) {
          const p = ce.json.lane_payload;
          const records = readJson(path.join(room.roomDir, p.records_path)).records;
          const rows = [{ leaf_id: p.leaves[0].leaf_id, record_id: records[0].id, claim: 'Counter claim', quote: records[0].title, label: 'contradicts' }];
          const rp = writeScratch('rows-ce-' + runId + '.json', rows);
          const rec = cli(['deep-record', runId, 'CE', rp, '--room', room.roomDir], { preload: PRELOAD_DEEP });
          if (rec.code !== 0 || !rec.json || rec.json.ok !== true) return 'deep-record CE ' + rec.code + ' ' + rec.stdout.slice(0, 300);
        }
      } else if (step === 'synthesize') {
        const s = cli(['deep-synthesize', runId, '--room', room.roomDir], { preload: PRELOAD_DEEP });
        if (s.code !== 0 || !s.json || s.json.ok !== true) return 'deep-synthesize ' + s.code + ' ' + s.stdout.slice(0, 300);
        finished = true;
      } else if (step === 'done') {
        finished = true;
      }
    }
    if (!finished) return 'loop did not finish: ' + steps.join(',');
    if (steps.indexOf('counterevidence') === -1) return 'counterevidence pass skipped: ' + steps.join(',');
    if (!fs.existsSync(path.join(runDir(room, runId), 'run.json'))) return 'run.json missing';
    const basket = cli(['basket', runId, '--room', room.roomDir], { preload: PRELOAD_DEEP });
    if (basket.code !== 0 || !basket.json || !basket.json.card || !Array.isArray(basket.json.items)) return 'basket ' + basket.code + ' ' + basket.stdout.slice(0, 300);
    const nf = cli(['next-framework', runId, '--room', room.roomDir], { preload: PRELOAD_DEEP });
    if (nf.code !== 0 || !nf.json || (nf.json.none !== true && !nf.json.framework)) return 'next-framework ' + nf.stdout.slice(0, 200);
    const st = cli(['status', runId, '--room', room.roomDir], { preload: PRELOAD_DEEP });
    if (st.code !== 0 || !st.json || st.json.stage !== 'done') return 'status ' + st.stdout.slice(0, 200);
    return true;
  });

  // C11: no free text on argv, ever.
  await leg('C11 argv hygiene: free text refused with exit 2, marker never printed', async function () {
    const room = newRoom('founder');
    const marker = room.marker;
    const qsPath = writeScratch('qs-c11.json', qsFile('whitespace-quick'));
    const txt = path.join(SCRATCH, 'not-json.txt');
    fs.writeFileSync(txt, 'plain text ' + marker, 'utf8');
    const attempts = [
      ['plan', 'Is anyone covering ' + marker + ' in the literature', '--room', room.roomDir],
      ['plan', qsPath, '--room', room.roomDir, '--mode', marker],
      ['plan', qsPath, '--room', room.roomDir + '/' + marker],
      ['plan', qsPath, '--room', room.roomDir, '--section', 'x ' + marker],
      ['plan', txt, '--room', room.roomDir],
      ['plan', qsPath, '--room', room.roomDir, '--bogus-flag'],
      ['status', marker, '--room', room.roomDir],
      ['pending', marker, '--room', room.roomDir],
      [marker],
      ['some free text here'],
    ];
    for (let i = 0; i < attempts.length; i += 1) {
      const r = cli(attempts[i]);
      if (r.code !== 2) return 'attempt ' + i + ' exit ' + r.code + ' ' + r.stdout.slice(0, 120);
      if (!r.json || r.json.ok !== false || typeof r.json.reason !== 'string') return 'attempt ' + i + ' has no typed reason';
      if ((r.stdout + r.stderr).indexOf(marker) !== -1) return 'attempt ' + i + ' echoed the marker';
      if ((r.stdout + r.stderr).indexOf('free text here') !== -1) return 'attempt ' + i + ' echoed a token';
    }
    const plain = cli(['some free text here']);
    if (plain.json.reason !== 'free_text_argv_refused') return 'plain free text reason ' + plain.json.reason;
    const ok = cli(['plan', qsPath, '--room', room.roomDir, '--mode', 'quick']);
    if (ok.code !== 0) return 'a clean plan call was refused: ' + ok.stdout.slice(0, 200);
    if ((ok.stderr).indexOf(marker) !== -1) return 'stderr carried room prose';
    return true;
  });

  // C12: filing needs an explicit approval on the command line and in the file.
  await leg('C12 file-run gate: no --approved-via, approved false, or a grant selection writes nothing', async function () {
    const room = newRoom('founder');
    const q = cliQuickRun(room);
    if (q.error) return q.error;
    if (!q.ran.json || q.ran.json.status !== 'done') return 'quick run did not finish';
    const basket = cli(['basket', q.runId, '--room', room.roomDir]);
    const defaults = basket.json.card.payload.defaults;
    function nothingWritten() {
      return !fs.existsSync(path.join(room.roomDir, 'research')) && !fs.existsSync(path.join(runDir(room, q.runId), 'filing.json'));
    }
    const okSel = writeScratch('sel-c12-ok.json', { approved: true, items: defaults });
    const noVia = cli(['file-run', q.runId, okSel, '--room', room.roomDir]);
    if (noVia.code !== 2 || !noVia.json || noVia.json.ok !== false) return 'no --approved-via exit ' + noVia.code;
    if (!nothingWritten()) return 'no --approved-via wrote something';
    const notApproved = writeScratch('sel-c12-no.json', { approved: false, items: defaults });
    const r2 = cli(['file-run', q.runId, notApproved, '--room', room.roomDir, '--approved-via', 'cli']);
    if (r2.code !== 2 || !r2.json || r2.json.ok !== false) return 'approved:false exit ' + r2.code;
    if (!nothingWritten()) return 'approved:false wrote something';
    const grantSel = writeScratch('sel-c12-grant.json', { approved: true, items: defaults, grant_id: 'g-deadbeef' });
    const r3 = cli(['file-run', q.runId, grantSel, '--room', room.roomDir, '--approved-via', 'cli']);
    if (r3.code !== 2 || !r3.json || r3.json.reason !== 'grant_not_authority') return 'grant selection ' + r3.code + ' ' + (r3.json && r3.json.reason);
    if (!nothingWritten()) return 'a grant selection wrote something';
    return true;
  });

  // X1: revise recomposes and audits, drops a stale approval, and refuses raw text.
  await leg('X1 revise: reword recomposes, stale run approval revoked, raw query refused, started run refused', async function () {
    const room = newRoom('founder');
    const built = await PLANNER.buildPlan(room.roomDir, qsFile('whitespace-quick'), { mode: 'quick' });
    const a = PLANNER.approvePlanReview(room.roomDir, built.run_id, { approvedVia: 'cli' });
    if (!a.ok) return 'approve ' + JSON.stringify(a);
    const raw = PLANNER.revisePlan(room.roomDir, built.run_id, { op: 'reword_leaf', leaf_id: 'L1', question: 'Anything?', q: 'free text' }, {});
    if (raw.ok || raw.reason !== 'raw_query_refused') return 'raw query accepted ' + JSON.stringify(raw);
    const r = PLANNER.revisePlan(room.roomDir, built.run_id, { op: 'reword_leaf', leaf_id: 'L1', question: 'Has anyone published on thin-film sensors for dairy quality?' }, {});
    if (!r.ok || r.revision !== 1 || r.plan.parent_plan_hash !== built.plan_hash) return 'revise ' + JSON.stringify(r).slice(0, 200);
    const onDisk = PLANNER.loadPlan(room.roomDir, built.run_id);
    if (!onDisk.ok || onDisk.plan.plan_hash !== r.plan.plan_hash) return 'revised plan not saved with a valid hash';
    if (grants.findActiveGrant(room.roomDir, { lifetime: 'run', run_id: built.run_id })) return 'stale run approval survived the edit';
    fs.mkdirSync(runDir(room, built.run_id), { recursive: true });
    fs.writeFileSync(path.join(runDir(room, built.run_id), 'run.json'), '{}', 'utf8');
    const late = PLANNER.revisePlan(room.roomDir, built.run_id, { op: 'reword_leaf', leaf_id: 'L1', question: 'Again?' }, {});
    if (late.ok || late.reason !== 'run_started') return 'edit after the run started was accepted';
    return true;
  });

  // X2: escalate, validate-rows and grant propose/revoke through the CLI.
  await leg('X2 CLI escalate, validate-rows, grant propose and revoke', async function () {
    const room = newRoom('founder');
    const q = cliQuickRun(room);
    if (q.error) return q.error;
    const esc = cli(['escalate', q.runId, '--room', room.roomDir]);
    if (esc.code !== 0 || !esc.json || esc.json.mode !== 'deep' || esc.json.run_id === q.runId) return 'escalate ' + esc.code + ' ' + esc.stdout.slice(0, 200);
    if (!fs.existsSync(path.join(runDir(room, esc.json.run_id), 'plan.json'))) return 'deep plan not saved';
    if (planMod.validatePlan(readJson(path.join(runDir(room, esc.json.run_id), 'plan.json'))).ok !== true) return 'escalated plan invalid';
    const vr = cli(['validate-rows', q.runId, writeScratch('vr.json', [{ leaf_id: 'L1', record_id: 'https://openalex.org/none', claim: 'c', quote: 'q', label: 'supports' }]), '--room', room.roomDir]);
    if (vr.code !== 0 || !vr.json || vr.json.kept !== 0 || vr.json.dropped.unknown_record !== 1) return 'validate-rows ' + vr.stdout.slice(0, 200);
    const prop = cli(['grant', 'propose', '--room', room.roomDir, '--terms', writeScratch('terms.json', [{ term: 'acoustic biofilm disruption', synonyms: [] }])]);
    if (prop.code !== 0 || !prop.json.proposal || prop.json.proposal.approved_terms.length !== 1 || prop.json.card.shape !== 'F.0') return 'grant propose ' + prop.stdout.slice(0, 200);
    const gs = cli(['grant', 'status', '--room', room.roomDir]);
    // 369.2-10 (R02, ruling 2026-10-05, A5): the quick flow leaves the RUN grant (one per run), and the
    // standing door (grant propose) is the only way a standing grant exists; both revoke the same way.
    const runGrant = (gs.json.runs || []).filter(function (g) { return g.run_id === q.runId; })[0];
    if (!runGrant || runGrant.lifetime !== 'run') return 'no run grant after the quick flow ' + JSON.stringify(gs.json).slice(0, 200);
    if (gs.json.standing) return 'the quick flow left a standing grant';
    const stand = cli(['grant', 'approve', writeScratch('prop-x2.json', prop.json.proposal), '--room', room.roomDir, '--approved-via', 'cli']);
    if (stand.code !== 0) return 'standing approve ' + stand.stdout.slice(0, 200);
    const gs2 = cli(['grant', 'status', '--room', room.roomDir]);
    const gid = gs2.json.standing && gs2.json.standing.grant_id;
    if (!gid) return 'no standing grant after grant propose + approve';
    const rv = cli(['grant', 'revoke', gid, '--room', room.roomDir]);
    if (rv.code !== 0 || !rv.json.revoked_at) return 'revoke ' + rv.stdout.slice(0, 200);
    if (cli(['grant', 'status', '--room', room.roomDir]).json.standing !== null) return 'grant still active after revoke';
    const rv2 = cli(['grant', 'revoke', runGrant.grant_id, '--room', room.roomDir]);
    if (rv2.code !== 0 || !rv2.json.revoked_at) return 'run grant revoke ' + rv2.stdout.slice(0, 200);
    return true;
  });

  // X3: a live structure read sends framework handles only and names its source.
  await leg('X3 buildPlanLive: stub client gets handles only, plan names the live source', async function () {
    const room = newRoom('researcher');
    const calls = [];
    const stub = {
      query: async function (cypher, params) {
        calls.push({ cypher: cypher, params: params });
        if (params && params.n === 'Logic Trees (Issue, Hypothesis, Decision)') {
          return [{ ord: 1, name: 'Choose the tree type' }, { ord: 2, name: 'Structure the issue' }, { ord: 3, name: 'Break down until actionable' }, { ord: 4, name: 'Test with data' }, { ord: 5, name: 'Prune and prioritize' }];
        }
        return [];
      },
    };
    const qs = qsFile('scientific-roadmapping');
    const r = await PLANNER.buildPlanLive(room.roomDir, qs, { mode: 'deep', liveStructure: true, brainClient: stub });
    if (r.status !== 'ready' && r.status !== 'incomplete') return 'status ' + r.status;
    if (r.plan.structure.source !== 'theo_live' || !r.plan.structure.reason) return 'source ' + r.plan.structure.source;
    if (calls.length === 0) return 'the stub was never asked';
    const blob = JSON.stringify(calls);
    if (blob.indexOf(qs.stated_question) !== -1 || blob.indexOf(room.marker) !== -1) return 'room text reached the client';
    const off = await PLANNER.buildPlanLive(room.roomDir, qs, { mode: 'deep', brainClient: stub });
    if (off.plan.structure.source === 'theo_live') return 'live read without liveStructure';
    return true;
  });

  // C13: the F.6 card names each ranked limiter by its label, never as an object.
  await leg('C13 deep plan card: no rendered line contains [object Object], ranked-by line names limiters, both engines', async function () {
    const engines = [['founder', 'constraint-layer'], ['researcher', 'scientific-roadmapping']];
    const sets = ['map-unknowns', 'scientific-roadmapping'];
    const seenEngines = {};
    for (let i = 0; i < engines.length; i += 1) {
      for (let j = 0; j < sets.length; j += 1) {
        const room = newRoom(engines[i][0]);
        const qsPath = writeScratch('qs-c13-' + i + '-' + j + '.json', qsFile(sets[j]));
        const planned = cli(['plan', qsPath, '--room', room.roomDir, '--mode', 'deep'], { preload: PRELOAD_DEEP });
        const tag = engines[i][1] + '/' + sets[j];
        if (planned.code !== 0 || !planned.json || !planned.json.card || planned.json.card.shape !== 'F.6') return tag + ' plan ' + planned.code + ' ' + planned.stdout.slice(0, 200);
        if (planned.stdout.indexOf('[object Object]') !== -1) return tag + ' CLI output renders [object Object]';
        const lines = String(planned.json.card.body_md).split('\n');
        const bad = lines.filter(function (l) { return l.indexOf('[object Object]') !== -1; });
        if (bad.length > 0) return tag + ' card line: ' + bad[0].slice(0, 120);
        // QA NOGA-02 Q-07: a refused plan (here a wish with no limiter) is not kept by the CLI door.
        if (planned.json.plan_discarded === true) {
          if (fs.existsSync(path.join(runDir(room, planned.json.run_id), 'plan.json'))) return tag + ' a discarded plan file is still on disk';
          seenEngines[engines[i][1]] = true; // its card lines were checked above
          continue;
        }
        const saved = readJson(path.join(runDir(room, planned.json.run_id), 'plan.json'));
        seenEngines[saved.perspective.engine] = true;
        const ranked = lines.filter(function (l) { return l.indexOf('Ranked by what each one unlocks downstream: ') === 0; });
        if (saved.perspective.ranking.length > 0) {
          if (ranked.length !== 1) return tag + ' ranked-by line count ' + ranked.length;
          const ids = saved.perspective.ranking.map(function (r) { return typeof r === 'string' ? r : r.limiter_id; });
          const byId = {};
          saved.perspective.limiters.forEach(function (l) { byId[l.id] = l; });
          for (let k = 0; k < ids.length; k += 1) {
            // 369.2-30 (INPUT addendum 2): jobs and moves, no ids. The line names each limiter by its statement.
            if (ranked[0].indexOf(byId[ids[k]].statement) === -1) return tag + ' ranked-by line does not name ' + ids[k];
            if (ranked[0].indexOf(ids[k]) !== -1 && /^LM?\d+$/.test(ids[k])) return tag + ' ranked-by line carries the id ' + ids[k];
          }
          for (let k = 1; k < ids.length; k += 1) {
            if (ranked[0].indexOf(byId[ids[k - 1]].statement) > ranked[0].indexOf(byId[ids[k]].statement)) return tag + ' ranked-by order changed';
          }
        }
      }
    }
    if (!seenEngines['constraint-layer'] || !seenEngines['scientific-roadmapping']) return 'engines covered: ' + Object.keys(seenEngines).join(',');
    return true;
  });

  // C14: a freshly built deep plan stores ranking as {limiter_id,...} objects.
  // drop_path must remove the dropped path's limiters from that ranking, and the
  // next binding constraint must be a string id, whichever shape the ranking has.
  await leg('C14 drop_path on a freshly built plan removes dropped limiters from the ranking, first ranked id is a string', async function () {
    const engines = [['founder', 'constraint-layer'], ['researcher', 'scientific-roadmapping']];
    // map-unknowns has no limiter, so a deep plan on it is a wish (quick-wish-gate, DRP363-19) and
    // has an empty ranking: assert that outcome. The limiter-bearing sets exercise drop_path, so
    // every engine and question-set combination is now asserted, none is skipped.
    const sets = ['map-unknowns', 'map-unknowns-limiter', 'scientific-roadmapping'];
    let exercised = 0;
    for (let i = 0; i < engines.length; i += 1) {
      for (let j = 0; j < sets.length; j += 1) {
        const room = newRoom(engines[i][0]);
        const qsPath = writeScratch('qs-c14-' + i + '-' + j + '.json', qsFile(sets[j]));
        const planned = cli(['plan', qsPath, '--room', room.roomDir, '--mode', 'deep'], { preload: PRELOAD_DEEP });
        const tag = engines[i][1] + '/' + sets[j];
        if (planned.code !== 0 || !planned.json || planned.json.mode !== 'deep') return tag + ' plan ' + planned.code + ' ' + planned.stdout.slice(0, 200);
        if (sets[j] === 'map-unknowns') {
          if (planned.json.status !== 'wish') return tag + ' zero-limiter deep plan is ' + planned.json.status + ', expected wish';
          // QA NOGA-02 Q-07: the CLI door does not keep a refused plan and says what to add.
          if (planned.json.plan_discarded !== true || fs.existsSync(path.join(runDir(room, planned.json.run_id), 'plan.json'))) return tag + ' a refused wish plan was kept';
          if (!Array.isArray(planned.json.problems) || planned.json.problems.length === 0) return tag + ' a refused wish plan has no problems lines';
          exercised += 1;
          continue;
        }
        const before = readJson(path.join(runDir(room, planned.json.run_id), 'plan.json')).perspective;
        if (!Array.isArray(before.ranking)) return tag + ' ranking is not an array';
        if (before.ranking.length === 0) return tag + ' limiter-bearing fixture has an empty ranking';
        if (typeof before.ranking[0] !== 'object') return tag + ' fixture is not a fresh object ranking: ' + JSON.stringify(before.ranking).slice(0, 120);
        const victim = before.limiters.find(function (l) { return l && l.path_id; });
        if (!victim) return tag + ' no limiter sits on a path, drop_path cannot be exercised';
        const gone = before.limiters.filter(function (l) { return l.path_id === victim.path_id; }).map(function (l) { return l.id; });
        const editPath = writeScratch('edit-c14-' + i + '-' + j + '.json', { op: 'drop_path', path_id: victim.path_id, reason: 'not affordable' });
        const revised = cli(['revise', planned.json.run_id, editPath, '--room', room.roomDir], { preload: PRELOAD_DEEP });
        if (revised.code !== 0 || !revised.json || revised.json.ok !== true) return tag + ' revise ' + revised.stdout.slice(0, 200) + revised.stderr.slice(0, 200);
        const afterPlan = readJson(path.join(runDir(room, planned.json.run_id), 'plan.json'));
        // dropping the only limiter leaves a deep plan with nothing to test: a wish, not a ready plan
        if (sets[j] === 'map-unknowns-limiter' && afterPlan.status !== 'wish') return tag + ' dropping the only limiter left status ' + afterPlan.status;
        const after = afterPlan.perspective;
        const ids = after.ranking.map(function (r) { return typeof r === 'string' ? r : r.limiter_id; });
        const still = ids.filter(function (id) { return gone.indexOf(id) !== -1; });
        if (still.length > 0) return tag + ' dropped limiters still ranked: ' + still.join(',');
        if (ids.length !== before.ranking.length - gone.length) return tag + ' ranking size ' + ids.length + ' expected ' + (before.ranking.length - gone.length);
        if (ids.length > 0 && typeof ids[0] !== 'string') return tag + ' first ranked id is not a string';
        const nb = after.next_binding_constraint;
        if (nb !== null && typeof nb !== 'string') return tag + ' next_binding_constraint is ' + typeof nb;
        exercised += 1;
      }
    }
    if (exercised !== engines.length * sets.length) return 'exercised ' + exercised + ' of ' + (engines.length * sets.length) + ' combinations';
    return true;
  });

  // C15: quick task quick-wish-gate (navigator ruling 2026-10-01, DRP363-19): any
  // deep plan with no nameable limiter is a wish and does not run, regardless of
  // template_id. The map-unknowns set has 0 limiters; it must come back wish in
  // both engine rooms, cardFor must never offer deep_run, and nothing may fetch.
  await leg('C15 a deep plan with no nameable limiter is a wish in founder and researcher rooms, no deep_run, no fetch', async function () {
    const tripwire = path.join(SCRATCH, 'fetch-tripwire.log');
    const tripPreload = path.join(SCRATCH, 'fetch-tripwire.cjs');
    fs.writeFileSync(tripPreload, 'const fs = require(\'node:fs\');\nglobalThis.fetch = function () { fs.appendFileSync(' + JSON.stringify(tripwire) + ', \'fetch\\n\'); return Promise.reject(new Error(\'network blocked by test\')); };\n', 'utf8');
    const before = guard.attempts();
    const roles = ['founder', 'researcher'];
    for (let i = 0; i < roles.length; i += 1) {
      const room = newRoom(roles[i]);
      const qs = qsFile('map-unknowns');
      const built = PLANNER.buildPlan(room.roomDir, qs, { mode: 'deep' });
      const tag = roles[i] + ' in-process';
      if (!built.ok) return tag + ' buildPlan failed ' + JSON.stringify(built).slice(0, 160);
      if ((built.plan.perspective.limiters || []).length !== 0) return tag + ' fixture is not limiterless';
      if (built.status !== 'wish') return tag + ' status is ' + built.status + ', expected wish';
      if (built.errors.indexOf('no_nameable_limiter') === -1) return tag + ' errors lack no_nameable_limiter: ' + JSON.stringify(built.errors);
      const card = PLANNER.cardFor(room.roomDir, built.plan, {});
      if (card.next === 'deep_run' || card.next === 'review') return tag + ' cardFor offers ' + card.next;
      if (card.next !== 'revise' || card.reason !== 'no_nameable_limiter') return tag + ' cardFor ' + card.next + '/' + card.reason;
      if (optionIds(card.card).indexOf('revise') === -1 || optionIds(card.card).some(function (id) { return /run|approve/.test(id); })) return tag + ' card options ' + optionIds(card.card).join(',');
      // quick mode is unaffected by the ruling
      const quick = PLANNER.buildPlan(room.roomDir, qs, { mode: 'quick' });
      if (!quick.ok || quick.status === 'wish') return tag + ' quick plan became ' + quick.status;

      // the same through the CLI door
      const room2 = newRoom(roles[i]);
      const qsPath = writeScratch('qs-c15-' + i + '.json', qsFile('map-unknowns'));
      const planned = cli(['plan', qsPath, '--room', room2.roomDir, '--mode', 'deep'], { preload: tripPreload });
      const ctag = roles[i] + ' cli';
      if (planned.code !== 0 || !planned.json) return ctag + ' plan ' + planned.code + ' ' + planned.stdout.slice(0, 200) + planned.stderr.slice(0, 200);
      if (planned.json.status !== 'wish') return ctag + ' status ' + planned.json.status;
      if (planned.json.next === 'deep_run' || planned.json.next === 'review') return ctag + ' next ' + planned.json.next;
      if (planned.json.reason !== 'no_nameable_limiter') return ctag + ' reason ' + planned.json.reason;
    }
    if (fs.existsSync(tripwire)) return 'a fetch was attempted: ' + fs.readFileSync(tripwire, 'utf8').trim();
    if (guard.attempts() !== before) return 'net guard saw ' + (guard.attempts() - before) + ' attempts';
    return true;
  });

  // C16: quick task quick-sr-regate (navigator ruling 2026-10-01): a scientific-roadmapping
  // deep plan that loses its last limiter through revise (drop_path) is a wish too.
  await leg('C16 a scientific-roadmapping deep plan that loses its last limiter through drop_path becomes a wish', async function () {
    const roles = ['founder', 'researcher'];
    for (let i = 0; i < roles.length; i += 1) {
      const room = newRoom(roles[i]);
      const built = PLANNER.buildPlan(room.roomDir, qsFile('scientific-roadmapping'), { mode: 'deep' });
      const tag = roles[i];
      if (!built.ok || built.status !== 'ready') return tag + ' build ' + built.status;
      const pathIds = built.plan.perspective.paths.map(function (x) { return x.id; });
      let last = null;
      for (let k = 0; k < pathIds.length; k += 1) {
        last = PLANNER.revisePlan(room.roomDir, built.run_id, { op: 'drop_path', path_id: pathIds[k], reason: 'not affordable' }, {});
        if (!last.ok) return tag + ' revise ' + pathIds[k] + ' ' + JSON.stringify(last).slice(0, 160);
        const left = last.plan.perspective.limiters.length;
        if (left > 0 && last.status !== 'ready') return tag + ' plan with ' + left + ' limiters left is ' + last.status;
      }
      if (last.plan.perspective.limiters.length !== 0) return tag + ' limiters remain ' + last.plan.perspective.limiters.length;
      if (last.status !== 'wish') return tag + ' plan with no limiter left is ' + last.status + ', expected wish';
      if (last.errors.indexOf('no_nameable_limiter') === -1) return tag + ' errors ' + JSON.stringify(last.errors);
      if (last.next === 'deep_run' || last.next === 'review') return tag + ' offers ' + last.next;
    }
    return true;
  });

  // C17: quick task quick-whitespace-bottleneck (navigator ruling 2026-10-01, "Ask for the
  // bottleneck first"): escalating a limiterless quick run answers a typed needs_limiter, never a
  // bare wish; the navigator's own words become the limiter through revise add_limiter.
  await leg('C17 escalate from a limiterless quick run answers needs_limiter; add_limiter turns it into a reviewable deep plan', async function () {
    const tripwire = path.join(SCRATCH, 'fetch-tripwire-c17.log');
    const tripPreload = path.join(SCRATCH, 'fetch-tripwire-c17.cjs');
    fs.writeFileSync(tripPreload, 'const fs = require(\'node:fs\');\nglobalThis.fetch = function () { fs.appendFileSync(' + JSON.stringify(tripwire) + ', \'fetch\\n\'); return Promise.reject(new Error(\'network blocked by test\')); };\n', 'utf8');
    const roles = ['founder', 'researcher'];
    const WORDS = 'the indicator cannot see brief warm excursions';
    for (let i = 0; i < roles.length; i += 1) {
      const room = newRoom(roles[i]);
      const q = cliQuickRun(room);
      const tag = roles[i];
      if (q.error) return tag + ' ' + q.error;
      const esc = cli(['escalate', q.runId, '--room', room.roomDir]);
      if (esc.code !== 0 || !esc.json || esc.json.mode !== 'deep') return tag + ' escalate ' + esc.code + ' ' + esc.stdout.slice(0, 200);
      if (esc.json.status !== 'wish') return tag + ' status ' + esc.json.status;
      if (esc.json.next !== 'needs_limiter') return tag + ' next is ' + esc.json.next + ', expected needs_limiter';
      if (esc.json.reason !== 'no_nameable_limiter') return tag + ' reason ' + esc.json.reason;
      const ids = optionIds(esc.json.card);
      if (ids.indexOf('name_limiter') === -1 || ids.indexOf('stop') === -1 || ids.some(function (id) { return /run|approve/.test(id); })) return tag + ' card options ' + ids.join(',');
      if (!/name what blocks this and I'll plan a deep run/i.test(esc.json.card.body_md)) return tag + ' card text does not ask for the bottleneck: ' + esc.json.card.body_md.slice(0, 200);
      const deepId = esc.json.run_id;

      // empty words are refused and change nothing
      const blank = cli(['revise', deepId, writeScratch('c17-blank-' + i + '.json', { op: 'add_limiter', statement: '   ' }), '--room', room.roomDir], { preload: tripPreload });
      if (blank.json && blank.json.ok === true) return tag + ' a blank limiter was accepted';

      const edit = writeScratch('c17-edit-' + i + '.json', { op: 'add_limiter', statement: WORDS });
      const rev = cli(['revise', deepId, edit, '--room', room.roomDir], { preload: tripPreload });
      if (rev.code !== 0 || !rev.json || rev.json.ok !== true) return tag + ' add_limiter ' + rev.stdout.slice(0, 200) + rev.stderr.slice(0, 200);
      if (rev.json.status === 'wish') return tag + ' still a wish after the navigator named a limiter';
      if (rev.json.next === 'needs_limiter') return tag + ' still asks for a limiter';
      const saved = readJson(path.join(runDir(room, deepId), 'plan.json'));
      if (planMod.validatePlan(saved).ok !== true) return tag + ' plan invalid after add_limiter';
      if (saved.perspective.limiters.length !== 1) return tag + ' limiters ' + saved.perspective.limiters.length;
      const lim = saved.perspective.limiters[0];
      if (lim.statement !== WORDS) return tag + ' limiter text is not the navigator\'s own words: ' + lim.statement;
      if (lim.raised_by !== 'navigator') return tag + ' raised_by ' + lim.raised_by;
      if (saved.perspective.tension.status === 'wish') return tag + ' tension is still a wish';
    }
    if (fs.existsSync(tripwire)) return 'a fetch was attempted: ' + fs.readFileSync(tripwire, 'utf8').trim();
    return true;
  });

  // C18 (369.2 R02): C13 to C17 already exist (C13 is the deep plan card), so this leg takes the next free number.
  // 369.2-10 (R02, ruling 2026-10-05, A5): `grant approve <run proposal from plan>` writes ONE run
  // grant for that run_id over the plan's q_hashes, never a standing grant.
  await leg('C18 CLI grant approve of the run proposal writes a run grant for that run_id, never a standing grant (369.2 R02)', async function () {
    const room = newRoom('founder');
    const qsPath = writeScratch('qs-c14.json', qsFile('whitespace-quick'));
    const planned = cli(['plan', qsPath, '--room', room.roomDir, '--mode', 'quick']);
    if (planned.code !== 0 || !planned.json || !planned.json.proposal) return 'plan ' + planned.code + ' ' + planned.stdout.slice(0, 200);
    const runId = planned.json.run_id;
    if (planned.json.proposal.lifetime !== 'run' || planned.json.proposal.run_id !== runId) return 'proposal is not the run proposal ' + JSON.stringify(planned.json.proposal).slice(0, 200);
    const approved = cli(['grant', 'approve', writeScratch('prop-c14.json', planned.json.proposal), '--room', room.roomDir, '--approved-via', 'cli']);
    if (approved.code !== 0 || !approved.json) return 'grant approve ' + approved.code + ' ' + approved.stdout.slice(0, 200);
    const st = cli(['grant', 'status', '--room', room.roomDir]);
    if (!st.json || st.json.standing !== null) return 'a standing grant exists ' + JSON.stringify(st.json && st.json.standing).slice(0, 200);
    const runs = (st.json.runs || []).filter(function (g) { return g.run_id === runId; });
    if (runs.length !== 1 || runs[0].lifetime !== 'run') return 'no run grant for ' + runId + ' in ' + JSON.stringify(st.json.runs).slice(0, 200);
    const plan = readJson(path.join(runDir(room, runId), 'plan.json'));
    const want = roundOneHashes(plan).sort();
    const got = (runs[0].approved_hashes || []).slice().sort();
    if (want.length === 0 || JSON.stringify(want) !== JSON.stringify(got)) return 'approved hashes differ ' + want.length + ' vs ' + got.length;
    if (grants.readGrants(room.roomDir, {}).grants.filter(function (g) { return g.lifetime === 'standing'; }).length !== 0) return 'a standing grant is on disk';
    return true;
  });

  // the em-dash rule holds for the files this plan writes
  await leg('C-dash the facade, the CLI and this test carry no em-dash or en-dash', async function () {
    const files = [PLANNER_PATH, CLI_PATH, __filename];
    for (let i = 0; i < files.length; i += 1) {
      const text = fs.readFileSync(files[i], 'utf8');
      if (text.indexOf(EM) !== -1 || text.indexOf(EN) !== -1) return 'dash character in ' + path.basename(files[i]);
    }
    return true;
  });

  check('net guard: zero network attempts', guard.attempts() === 0, String(guard.attempts()));
  return summary();
}

main().then(function (code) {
  rooms.forEach(function (r) { try { r.cleanup(); } catch (_e) { /* ok */ } });
  try { fs.rmSync(SCRATCH, { recursive: true, force: true }); } catch (_e) { /* ok */ }
  try { fs.rmSync(TMP_HOME, { recursive: true, force: true }); } catch (_e) { /* ok */ }
  process.exit(code);
}).catch(function (e) {
  console.log('FAIL: test crashed (' + ((e && e.stack) || e) + ')');
  process.exit(1);
});
