#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 * Phase 408 plans 06 and 07 (SEED-174) -- opportunity-pyramid-run: the CLI of the
 * opportunity mode of /mos:structure-argument.
 * Design: docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md revision 4,
 * sections 2 (S0, S10 to S13), 4 (record, checks, identity, artifact) and 5 (filing).
 *
 * The model writes the record to a JSON file. This script checks it, prints the filing
 * card arguments and the show form, and (plan 408-07) files it after an answered gate.
 *
 * Usage (every input is a file path, never text):
 *   sources --room DIR --files F...
 *        S0 (CTO-18). For each room file, prints the Artifact node id (getArtifactId)
 *        when room.db holds that node, and names every left-out file with its reason
 *        (not_found, outside_room, no_node). Opens room.db read-only, reads no file
 *        content and writes nothing.
 *   check --record F
 *        S10. The deterministic checks of design 4.2, plus the identity of design 4.3.
 *   card --record F --card 1|2 --attempt N
 *        S12. The exact gate_render arguments of filing card 1 or 2 (design 5.1).
 *   render --record F
 *        S11. The pyramid in house style, without frontmatter (design 4.4).
 *   file --room DIR --record F --gate G1 [--gate G2]
 *        S13 (plan 408-07). Every check of design 5.3 steps 1 to 6 runs first on a
 *        read-only handle; a refusal writes nothing. Then the pyramid, the chosen
 *        candidates and the consumed marker, and a receipt read back after commit.
 *
 * Exit codes: 0 ok, 1 usage, 2 refusal or failed check ({ok:false, reason, ...}).
 * stdout is JSON only, one value on one line. stderr carries a usage line only.
 * module.exports = { run }: run(argv, deps) is async and returns {code, json}; the
 * process exits only under require.main === module. deps is a test seam object.
 *
 * Canon Part 8 (CTO-1): this script requires no network module and makes no Brain or
 * Theo call. tests/test-408-part8.cjs proves it with a canary over every subcommand.
 * Canon Part 7: it reuses lib/core/opportunity-pyramid.cjs for every rule, and (plan
 * 408-07) writeCloseLoop, fileArtifact and indexFiledArtifact for the writes. It is not
 * a third writer: it calls no node or edge writer itself.
 * Canon Part 9: room.db is opened only through the navigation caller doors and closed
 * with navigation.closeRoomDbForCaller in a finally.
 * Hyphens only; no em or en dash.
 */

// Node prints an ExperimentalWarning to stderr when node:sqlite loads. stderr here is
// reserved for the usage line, so the default warning printer is removed before any
// module loads (scripts/research-planner.cjs pattern). Only when run as a command.
if (require.main === module) process.removeAllListeners('warning');

const fs = require('node:fs');
const path = require('node:path');

const op = require('../lib/core/opportunity-pyramid.cjs');

const USAGE = 'usage: opportunity-pyramid-run.cjs sources --room DIR --files F... | check --record F | card --record F --card 1|2 --attempt N | render --record F | file --room DIR --record F --gate G1 [--gate G2]';

// Flags per subcommand: allowed, required, and repeat (a flag that may be given more than once,
// collected as a list). --files takes one or more values after one flag.
const SUBCOMMANDS = {
  sources: { allowed: ['--room', '--files'], required: ['--room', '--files'], repeat: [] },
  check: { allowed: ['--record'], required: ['--record'], repeat: [] },
  card: { allowed: ['--record', '--card', '--attempt'], required: ['--record', '--card', '--attempt'], repeat: [] },
  render: { allowed: ['--record'], required: ['--record'], repeat: [] },
  // A missing --gate is not a usage error: the file step refuses it with gate_required (design 5.4).
  file: { allowed: ['--room', '--record', '--gate'], required: ['--room', '--record'], repeat: ['--gate'] },
};
const MULTI_VALUE = ['--files'];

function out(code, json) {
  return { code, json };
}
function refuse(reason, extra) {
  return out(2, Object.assign({ ok: false, reason }, extra || {}));
}
function usage() {
  return out(1, { ok: false, reason: 'usage' });
}

function parseArgs(argv) {
  const list = Array.isArray(argv) ? argv.map(String) : [];
  const cmd = list[0];
  if (!Object.prototype.hasOwnProperty.call(SUBCOMMANDS, cmd)) return null;
  const spec = SUBCOMMANDS[cmd];
  const flags = {};
  for (let i = 1; i < list.length; i += 1) {
    const a = list[i];
    if (spec.allowed.indexOf(a) === -1) return null;
    const repeat = spec.repeat.indexOf(a) !== -1;
    if (!repeat && Object.prototype.hasOwnProperty.call(flags, a)) return null;
    if (MULTI_VALUE.indexOf(a) !== -1) {
      const vals = [];
      while (i + 1 < list.length && !list[i + 1].startsWith('--')) {
        vals.push(list[i + 1]);
        i += 1;
      }
      if (vals.length === 0) return null;
      flags[a] = vals;
      continue;
    }
    if (i + 1 >= list.length || list[i + 1].startsWith('--')) return null;
    if (repeat) (flags[a] = flags[a] || []).push(list[i + 1]);
    else flags[a] = list[i + 1];
    i += 1;
  }
  for (const f of spec.required) {
    if (!Object.prototype.hasOwnProperty.call(flags, f)) return null;
  }
  return { cmd, flags };
}

function readRecord(file) {
  let text;
  try {
    text = fs.readFileSync(path.resolve(file), 'utf8');
  } catch (_e) {
    return { ok: false, res: refuse('record_unreadable') };
  }
  try {
    return { ok: true, record: JSON.parse(text) };
  } catch (_e) {
    return { ok: false, res: refuse('record_not_json') };
  }
}

// Reads the record and runs the checks; returns {record} or {res} with the refusal.
function checkedRecord(subcommand, file) {
  const read = readRecord(file);
  if (!read.ok) return { res: read.res };
  const result = op.checkRecord(read.record);
  if (!result.ok) return { res: refuse('check_failed', { subcommand, failures: result.failures }) };
  return { record: read.record };
}

function intArg(s) {
  return /^[0-9]+$/.test(String(s)) ? Number(s) : NaN;
}

function doCheck(flags) {
  const c = checkedRecord('check', flags['--record']);
  if (c.res) return c.res;
  const id = op.identity(c.record);
  const count = op.candidates(c.record).length;
  return out(0, {
    ok: true,
    subcommand: 'check',
    record_sha256: id.record_sha256,
    record12: id.record12,
    slug: id.slug,
    rel_path: id.rel_path,
    candidate_count: count,
    cards_needed: count >= 3 ? 2 : 1,
  });
}

function doCard(flags) {
  const c = checkedRecord('card', flags['--record']);
  if (c.res) return c.res;
  const card = intArg(flags['--card']);
  const attempt = intArg(flags['--attempt']);
  const built = op.buildCard(c.record, card, attempt);
  if (!built.ok) return refuse(built.reason, { subcommand: 'card' });
  return out(0, { ok: true, subcommand: 'card', card, attempt, gate_render: built.args });
}

function doRender(flags) {
  const c = checkedRecord('render', flags['--record']);
  if (c.res) return c.res;
  return out(0, { ok: true, subcommand: 'render', markdown: op.renderArtifact(c.record, { frontmatter: false }) });
}

function isInside(child, parent) {
  const rel = path.relative(parent, child);
  return rel === '' ? false : !rel.startsWith('..') && !path.isAbsolute(rel);
}

// S0 (CTO-18). Reads only the existence of files and of node rows; never file content.
function doSources(flags) {
  let room;
  try {
    room = fs.realpathSync(path.resolve(flags['--room']));
    if (!fs.statSync(room).isDirectory()) return refuse('room_not_found', { subcommand: 'sources' });
  } catch (_e) {
    return refuse('room_not_found', { subcommand: 'sources' });
  }
  const navigation = require('../lib/core/navigation.cjs');
  const { getArtifactId } = require('../lib/core/content-artifacts.cjs');
  let db = null;
  try {
    db = navigation.openRoomDbReadOnlyForCaller(room);
  } catch (_e) {
    db = null;
  }
  if (!db) return refuse('room_db_open_failed', { subcommand: 'sources' });
  const givenRoom = path.resolve(flags['--room']);
  const roomSources = [];
  const leftOut = [];
  const seen = new Set();
  try {
    const stmt = db.prepare('SELECT id FROM nodes WHERE id = ?');
    for (const file of flags['--files']) {
      const abs = path.isAbsolute(file) ? path.resolve(file) : path.resolve(room, file);
      if (!isInside(abs, room) && !isInside(abs, givenRoom)) {
        leftOut.push({ file, reason: 'outside_room' });
        continue;
      }
      let real;
      try {
        real = fs.realpathSync(abs);
        if (!fs.statSync(real).isFile()) throw new Error('not a file');
      } catch (_e) {
        leftOut.push({ file, reason: 'not_found' });
        continue;
      }
      if (!isInside(real, room)) {
        leftOut.push({ file, reason: 'outside_room' });
        continue;
      }
      const nodeId = getArtifactId(real, room);
      if (!stmt.get(nodeId)) {
        leftOut.push({ file, reason: 'no_node' });
        continue;
      }
      if (seen.has(nodeId)) continue; // one entry per node; the first named file wins
      seen.add(nodeId);
      roomSources.push({ node_id: nodeId, label: path.relative(room, real).replace(/\\/g, '/') });
    }
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
  return out(0, { ok: true, subcommand: 'sources', room_sources: roomSources, left_out: leftOut });
}

// ------------------------------------------------------------------ file (S13; design 5.3, 5.4)

const MARKER_PREFIX = 'opportunity_pyramid_filed:';
const MARKER_EVENT = 'mcp_client_event_logged';
// Design 5.4: a gate that is not answered refuses by its state.
const STATE_REFUSAL = { unknown: 'gate_required', open: 'gate_not_answered', closed: 'gate_closed', expired: 'gate_expired' };

function fileRefuse(reason, extra) {
  return refuse(reason, Object.assign({ subcommand: 'file' }, extra || {}));
}

// The record_sha256 value of a filed pyramid's frontmatter, or null.
function frontmatterSha(text) {
  const mt = /^---\n([\s\S]*?)\n---/.exec(String(text || ''));
  if (!mt) return null;
  const line = mt[1].split('\n').find((l) => l.startsWith('record_sha256:'));
  if (!line) return null;
  return line.slice('record_sha256:'.length).trim().replace(/^["']|["']$/g, '');
}

// The raised contract equals the card recomputed from the record (design 5.3 step 4).
function sameContract(raised, want) {
  if (!raised) return false;
  if (raised.kind !== 'general' || raised.select_mode !== 'multi' || raised.subject_node_id) return false;
  const got = raised.options.map((o) => [o.id, o.label]);
  const exp = want.options.map((o) => [o.id, o.label]);
  if (JSON.stringify(got) !== JSON.stringify(exp)) return false;
  return JSON.stringify(raised.approving) === JSON.stringify(want.approving);
}

// One gate: newest attempt, state, raised contract, answer meaning. Returns {res} or the used gate.
function checkGate(navigation, ro, record, id, g, now) {
  let newest = 0;
  for (let a = 1; a <= op.ATTEMPT_MAX; a += 1) {
    if (navigation.readRaisedGate(ro, op.gateId(id.record12, g.card, a))) newest = a;
  }
  if (newest > g.attempt) return { res: fileRefuse('gate_superseded', { gate_id: g.gate_id, newest_attempt: newest }) };
  const st = navigation.readGateState(ro, g.gate_id, now);
  if (st.state !== 'answered') {
    const reason = STATE_REFUSAL[st.state] || 'gate_required';
    const extra = { gate_id: g.gate_id, state: st.state };
    if (reason === 'gate_required') extra.hint = 'bind the room, then draw card ' + g.card;
    return { res: fileRefuse(reason, extra) };
  }
  const want = op.buildCard(record, g.card, g.attempt).args;
  const raised = navigation.readRaisedGate(ro, g.gate_id);
  if (!sameContract(raised, want)) return { res: fileRefuse('gate_mismatch', { gate_id: g.gate_id }) };
  const anchor = navigation.readGateAnswerAnchor(ro, g.gate_id);
  const meaning = op.answerMeaning(g.card, anchor.verdict, anchor.chosen, want);
  if (!meaning.ok) return { res: fileRefuse(meaning.reason, { gate_id: g.gate_id }) };
  return {
    gate_id: g.gate_id,
    card: g.card,
    attempt: g.attempt,
    minted_at: raised.minted_at,
    answered_via: (st.answered && st.answered.answered_via) || null,
    meaning,
  };
}

// Design 5.3 steps 3 to 6 on one read-only handle. Writes nothing. Returns {res} or the plan.
function preflight(navigation, ro, record, id, gateIds, now) {
  if (navigation.readDoorEvent(ro, MARKER_EVENT, MARKER_PREFIX + id.record_sha256)) {
    return { res: fileRefuse('gate_already_used', { record_sha256: id.record_sha256 }) };
  }
  if (gateIds.length === 0) return { res: fileRefuse('gate_required', { hint: 'draw card 1' }) };
  const cands = op.candidates(record);
  const byCard = {};
  for (const gid of gateIds) {
    const p = op.parseGateId(gid);
    if (!p || p.record12 !== id.record12 || byCard[p.card] || (p.card === 2 && cands.length < 3)) {
      return { res: fileRefuse('gate_mismatch', { gate_id: gid }) };
    }
    byCard[p.card] = { gate_id: gid, card: p.card, attempt: p.attempt };
  }
  if (!byCard[1]) return { res: fileRefuse('gate_required', { hint: 'draw card 1' }) };
  const c1 = checkGate(navigation, ro, record, id, byCard[1], now);
  if (c1.res) return c1;
  // CTO-25: with 3 or more candidates, card 2 is required after any approve on card 1.
  if (cands.length >= 3 && !byCard[2]) return { res: fileRefuse('gate_required', { hint: 'draw card 2', gate_id: c1.gate_id }) };
  let c2 = null;
  if (byCard[2]) {
    c2 = checkGate(navigation, ro, record, id, byCard[2], now);
    if (c2.res) return c2;
    // CTO-30: card 2 must be raised after the used card 1 attempt.
    if (!(typeof c2.minted_at === 'number' && typeof c1.minted_at === 'number' && c2.minted_at > c1.minted_at)) {
      return { res: fileRefuse('gate_superseded', { gate_id: c2.gate_id, card_1_gate_id: c1.gate_id }) };
    }
  }
  const nodeRow = ro.prepare('SELECT id, review_status, properties FROM nodes WHERE id = ?');
  const roomSourceIds = arrOf(record.room_sources).map((s) => s.node_id);
  for (const sid of roomSourceIds) {
    if (!nodeRow.get(sid)) return { res: fileRefuse('room_source_unknown', { node_id: sid }) };
  }
  const chosen = [];
  for (const used of [c1, c2]) {
    if (!used) continue;
    for (const optionId of used.meaning.candidate_ids) {
      const cand = cands.find((x) => x.option_id === optionId);
      if (!cand) return { res: fileRefuse('gate_mismatch', { gate_id: used.gate_id }) };
      const nodeId = navigation.OPPORTUNITY_NODE_ID(id.session_id, cand.name);
      const row = nodeRow.get(nodeId);
      if (row) {
        let lifecycle = '';
        try { lifecycle = String(JSON.parse(row.properties || '{}').lifecycle || ''); } catch (_e) { lifecycle = ''; }
        return { res: fileRefuse('candidate_exists', { node_id: nodeId, review_status: row.review_status || '', lifecycle }) };
      }
      chosen.push({ cand, node_id: nodeId, gate_id: used.gate_id, answered_via: used.answered_via });
    }
  }
  return { gates: [c1, c2].filter(Boolean), chosen, roomSourceIds };
}

function arrOf(v) {
  return Array.isArray(v) ? v : [];
}

async function doFile(flags, deps) {
  const d = deps && typeof deps === 'object' ? deps : {};
  const now = typeof d.now === 'number' && Number.isFinite(d.now) ? d.now : Date.now();
  // Step 1: the deterministic checks.
  const c = checkedRecord('file', flags['--record']);
  if (c.res) return c.res;
  const record = c.record;
  // Step 2: identity and the target path.
  const id = op.identity(record);
  let room;
  try {
    room = fs.realpathSync(path.resolve(flags['--room']));
    if (!fs.statSync(room).isDirectory()) return fileRefuse('room_not_found');
  } catch (_e) {
    return fileRefuse('room_not_found');
  }
  const absPath = path.join(room, id.rel_path);
  let onDisk = false;
  if (fs.existsSync(absPath)) {
    let text = '';
    try { text = fs.readFileSync(absPath, 'utf8'); } catch (_e) { text = ''; }
    if (frontmatterSha(text) !== id.record_sha256) return fileRefuse('pyramid_exists', { rel_path: id.rel_path });
    onDisk = true;
  }
  // Steps 3 to 6 on one read-only handle.
  const navigation = require('../lib/core/navigation.cjs');
  let ro = null;
  try { ro = navigation.openRoomDbReadOnlyForCaller(room); } catch (_e) { ro = null; }
  if (!ro) return fileRefuse('room_db_open_failed');
  let plan;
  try {
    plan = preflight(navigation, ro, record, id, arrOf(flags['--gate']), now);
  } finally {
    navigation.closeRoomDbForCaller(ro);
  }
  if (plan.res) return plan.res;

  // Writes, only after every check passed (CTO-14). The only writers are fileArtifact,
  // indexFiledArtifact, writeCloseLoop and navigation.logMemoryEvent (T23).
  const views = require('../lib/mcp/tools/views.cjs');
  const { computeArtifactId } = require('../lib/core/artifact-id.cjs');
  const { getArtifactId } = require('../lib/core/content-artifacts.cjs');
  const closeLoop = require('../lib/core/close-loop-writer.cjs');
  const fileFn = typeof d.fileArtifact === 'function' ? d.fileArtifact : views.fileArtifact;
  const indexFn = typeof d.indexFiledArtifact === 'function' ? d.indexFiledArtifact : views.indexFiledArtifact;
  const logFn = typeof d.logMemoryEvent === 'function' ? d.logMemoryEvent : navigation.logMemoryEvent;

  // Step 7: the pyramid. injectArtifactId names the folder as the section, the H1 as the title
  // and frontmatter created as the date (design 4.3), so the id is known before the write.
  const expectedId = computeArtifactId(room, id.slug, id.h1.replace(/^# /, ''), record.created);
  const claimId = navigation.REASONING_NODE_ID('claim:artifact', expectedId);
  const artifactNodeId = getArtifactId(absPath, room);
  const fileParams = {
    section: id.section,
    filename: id.filename,
    content: op.renderArtifact(record, { frontmatter: true }),
    epistemicType: 'hypothesis',
    evidenceNodeIds: plan.roomSourceIds,
  };
  const pyramidInfo = { rel_path: id.rel_path, artifact_id: expectedId, claim_node_id: claimId, artifact_node_id: artifactNodeId };
  const indexFailed = (detail) => fileRefuse('pyramid_index_failed', Object.assign({ detail, file_kept: fs.existsSync(absPath) }, pyramidInfo));

  function runFileArtifact() {
    const db = navigation.openRoomDbForCaller(room);
    if (!db) return { res: fileRefuse('room_db_open_failed') };
    let filed;
    try {
      filed = fileFn(db, room, fileParams);
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
    if (!filed || filed.ok !== true) return { res: fileRefuse('pyramid_write_failed', { detail: (filed && filed.reason) || 'file_failed' }) };
    if (filed.artifact_id !== expectedId) {
      return { res: fileRefuse('artifact_id_mismatch', { expected: expectedId, got: filed.artifact_id || null }) };
    }
    return { filed };
  }
  function nodesPresent() {
    const h = navigation.openRoomDbReadOnlyForCaller(room);
    if (!h) return { claim: false, artifact: false };
    try {
      const q = h.prepare('SELECT id FROM nodes WHERE id = ?');
      return { claim: !!q.get(claimId), artifact: !!q.get(artifactNodeId) };
    } finally {
      navigation.closeRoomDbForCaller(h);
    }
  }

  if (!onDisk) {
    const w = runFileArtifact();
    if (w.res) return w.res;
    const gi = await indexFn(room, absPath);
    if (!gi || gi.ok !== true) return indexFailed((gi && gi.reason) || 'index_failed');
  } else {
    // CTO-26 resume: the same record is on disk; rebuild only what is missing.
    if (!nodesPresent().claim) {
      const w = runFileArtifact();
      if (w.res) return w.res;
    }
    if (!nodesPresent().artifact) {
      const gi = await indexFn(room, absPath);
      if (!gi || gi.ok !== true) return indexFailed((gi && gi.reason) || 'index_failed');
    }
  }
  const present = nodesPresent();
  if (!present.claim || !present.artifact) return indexFailed(!present.claim ? 'claim_node_missing' : 'artifact_node_missing');

  // Step 8: the candidates and the consumed marker in one transaction (CTO-13, CTO-27, CTO-33).
  if (typeof d.beforeTx === 'function') await d.beforeTx();
  const markerKey = MARKER_PREFIX + id.record_sha256;
  const runId = 'opp-pyramid-' + id.record12;
  const items = plan.chosen.map((ch) => {
    const supports = supportsFor(record, ch.cand.category);
    return {
      name: ch.cand.name,
      problem: ch.cand.name,
      derived_from: claimId,
      supports_node_ids: supports,
      section: 'opportunity-bank',
      extraProps: {
        pipeline: 'structure-argument',
        run_id: runId,
        pyramid_artifact_id: expectedId,
        record_sha256: id.record_sha256,
        mece_category: ch.cand.category,
        evidence_ids: supports.slice(),
        engine_mode: 'navigator',
        posture: 'hypothesis',
        isolation: record.transparency.isolation,
        gate_answered_via: ch.answered_via,
      },
    };
  });
  const db = navigation.openRoomDbForCaller(room);
  if (!db) return fileRefuse('room_db_open_failed', { pyramid_filed: true });
  try {
    navigation.withRoomTx(db, () => {
      if (navigation.readDoorEvent(db, MARKER_EVENT, markerKey)) throw new GateAlreadyUsed();
      if (items.length > 0) {
        const opts = { surface: 'structure-argument', run_id: runId, sessionId: id.session_id, candidateOnly: true };
        if (typeof d.edgeWriter === 'function') opts.edgeWriter = d.edgeWriter;
        const summary = closeLoop.writeCloseLoop(db, room, { opportunities: items }, opts);
        if (!summary || summary.ok !== true) throw new Rollback((summary && summary.failures) || [{ section: 'root', reason: 'write_failed' }]);
      }
      const m = logFn(db, MARKER_EVENT, {
        label: 'opportunity_pyramid_filed',
        dedupe_key: markerKey,
        record_sha256: id.record_sha256,
        artifact_id: expectedId,
        candidate_node_ids: plan.chosen.map((ch) => ch.node_id),
        gate_ids: plan.gates.map((g) => g.gate_id),
      });
      if (m && m.ok === true && m.deduped === true) throw new GateAlreadyUsed();
      if (!m || m.ok !== true) throw new Rollback([{ section: 'marker', reason: (m && m.reason) || 'marker_failed' }]);
    });
  } catch (e) {
    if (e instanceof GateAlreadyUsed) return fileRefuse('gate_already_used', Object.assign({ pyramid_filed: true }, pyramidInfo));
    if (e instanceof Rollback) {
      return fileRefuse('candidates_rolled_back', Object.assign({ pyramid_filed: true, failures: e.failures }, pyramidInfo));
    }
    throw e;
  } finally {
    navigation.closeRoomDbForCaller(db);
  }

  // Step 9: the receipt, read back after the commit.
  return out(0, Object.assign({ ok: true, subcommand: 'file', resumed: onDisk, record_sha256: id.record_sha256 },
    readBack(navigation, room, plan, pyramidInfo, markerKey)));
}

class GateAlreadyUsed extends Error {
  constructor() {
    super('gate_already_used');
  }
}
class Rollback extends Error {
  constructor(failures) {
    super('candidates_rolled_back');
    this.failures = failures;
  }
}

// The distinct room tags of one L3 category, in first-seen order (408-CONTEXT.md B.4).
function supportsFor(record, category) {
  const group = arrOf(record.pyramid && record.pyramid.l3).find((g) => g && g.category === category);
  const ids = [];
  for (const pt of arrOf(group && group.points)) {
    const mt = /^room:(.+)$/.exec(String((pt && pt.tag) || ''));
    if (mt && ids.indexOf(mt[1]) === -1) ids.push(mt[1]);
  }
  return ids;
}

function readBack(navigation, room, plan, pyramidInfo, markerKey) {
  const gates = plan.gates.map((g) => ({ gate_id: g.gate_id, card: g.card, attempt: g.attempt, answered_via: g.answered_via }));
  const h = navigation.openRoomDbReadOnlyForCaller(room);
  if (!h) return { read_back: false, pyramid: pyramidInfo, candidates: [], edges: [], gates, marker: { dedupe_key: markerKey, found: null } };
  try {
    const nodeQ = h.prepare('SELECT id, review_status, properties FROM nodes WHERE id = ?');
    const edgeQ = h.prepare('SELECT source, target, type, review_status FROM edges WHERE source = ? ORDER BY type, target');
    const candidates = [];
    const edges = [];
    for (const ch of plan.chosen) {
      const row = nodeQ.get(ch.node_id);
      let props = {};
      try { props = row ? JSON.parse(row.properties || '{}') : {}; } catch (_e) { props = {}; }
      candidates.push({
        node_id: ch.node_id,
        option_id: ch.cand.option_id,
        name: ch.cand.name,
        review_status: row ? row.review_status : null,
        lifecycle: typeof props.lifecycle === 'string' ? props.lifecycle : null,
        epistemic_type: typeof props.epistemic_type === 'string' ? props.epistemic_type : null,
      });
      for (const e of edgeQ.all(ch.node_id)) {
        edges.push({ source_id: e.source, target_id: e.target, edge_type: e.type, review_status: e.review_status });
      }
    }
    const marker = navigation.readDoorEvent(h, MARKER_EVENT, markerKey);
    return { read_back: true, pyramid: pyramidInfo, candidates, edges, gates, marker: { dedupe_key: markerKey, found: !!marker } };
  } finally {
    navigation.closeRoomDbForCaller(h);
  }
}

async function run(argv, deps) {
  const parsed = parseArgs(argv);
  if (!parsed) return usage();
  const { cmd, flags } = parsed;
  try {
    switch (cmd) {
      case 'sources':
        return doSources(flags);
      case 'check':
        return doCheck(flags);
      case 'card':
        return doCard(flags);
      case 'render':
        return doRender(flags);
      case 'file':
        return await doFile(flags, deps);
      default:
        return usage();
    }
  } catch (_e) {
    return refuse('run_failed', { subcommand: cmd });
  }
}

function finish(res) {
  if (res.code === 1) {
    process.stderr.write(USAGE + '\n', () => process.exit(1));
    return;
  }
  process.stdout.write(JSON.stringify(res.json) + '\n', () => process.exit(res.code));
}

if (require.main === module) {
  run(process.argv.slice(2)).then(finish, () => finish(refuse('run_failed')));
}

module.exports = { run, USAGE };
