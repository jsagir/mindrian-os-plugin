'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 369.25 plan 05 -- the Theo half of the Theo face: what FeyMinto asks Theo for one nest.
 * layer: graph
 *
 * WHAT THIS MODULE IS. A pure, injectable module. nestHandles() builds the Canon Part 8 handles for a nest
 * (the problem type in Theo's four-id enum, the section kind, the job id, up to three canonical framework
 * names); askTheoForNest() sends those handles over the four theo-mcp reads and returns either an asked result
 * with a provenance record or a not-asked result with exactly one reason from a closed set. It never throws
 * and it never produces the string "(no signal)": a query that was not asked says why.
 *
 * CANON PART 8. Only handles cross the wire: a four-id problem type, a canonical framework name (exact
 * lowercase membership in data/framework-names.json, the same vocabulary lib/core/part8-egress-guard.cjs
 * _isKnownFrameworkHandle proves against), at most three of them (Canon Part 3 Shape F MAX_K). Never prose,
 * titles, venture names or room content. section_kind and job_id are local handles: they are recorded so the face
 * and the fingerprint carry them, and `handles_on_wire` names exactly which handle keys appeared in a query, so the
 * provenance never claims Theo was told something it was not.
 *
 * PHASE 412 PLAN 12 (design 5.3, OR-412-2, D-01). jobScopeFor is the one job-key picker: it picks a job id and its
 * source (chat, nest, room) and nothing else. askTheoForNest passes that job scope to callTool on
 * commands_for_problem_type and recommend_chain only; callTool alone decides whether the job goes out and mints the
 * nest block (brain-client.cjs, plan 11). find_frameworks_for_problem_type and framework_neighborhood stay unscoped
 * (JOBK-29). The active section never goes on the wire. scopedWithFallback makes exactly one unscoped call when Theo
 * answers a scoped read with a nest mismatch or refusal. Each ranked step leaves one nest_provenance record; the
 * string 'nest' joins handles_on_wire only when an attempt carried the block. Nothing here writes a file.
 *
 * THE FOUR READS (CONTEXT ruling 2026-10-06): find_frameworks_for_problem_type, commands_for_problem_type,
 * recommend_chain and framework_neighborhood, all registered on theo-mcp (Theo HEAD 2d39df5). recommend_chain
 * STANDS IN for framework_route: framework_route exists only in theo-context (README.md:147), not on theo-mcp,
 * so no new wire is added and theo-mcp stays the one origin. The substitution is recorded in the CHANGELOG by
 * plan 24.
 *
 * THEO READ CONTRACT (spike skill, measured): commands_for_problem_type fetches limit + 1 rows and Theo's
 * DEFAULT_ROW_CAP is 100, so asking limit 100 asks for 101 and returns zero rows plus a notice. This module
 * omits `limit` and takes Theo's documented default of 50.
 *
 * THE WIRE. callTool in lib/core/brain-client.cjs is the one Theo wire and runs the Part 8 belt first; it
 * returns the result, null for a transport failure, or the egress_blocked sentinel object. This module does not
 * touch THEO_ORIGINS or the wire.
 *
 * QUICK 261012-sph. A refusal record and a not-asked result carry matched_kind, matched_token_count and
 * matched_count when the sentinel carries them (a closed lexicon kind and integers, never the words). Under the
 * current guard the 4 handle reads never reach the lexicon, so these fields appear only when a sentinel carries them.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..', '..');

const THEO_READS = Object.freeze([
  'find_frameworks_for_problem_type',
  'commands_for_problem_type',
  'recommend_chain',
  'framework_neighborhood',
]);

const NOT_ASKED = Object.freeze({
  at_birth: 'at_birth',
  offline: 'offline',
  theo_unavailable: 'theo_unavailable',
  egress_blocked: 'egress_blocked',
  no_handle_to_send: 'no_handle_to_send',
  room_not_ready: 'room_not_ready',
});

const NOT_ASKED_LINES = Object.freeze({
  at_birth: 'not asked: Theo has not been asked about this section yet',
  offline: 'not asked: this run was offline',
  theo_unavailable: 'not asked: Theo did not answer',
  egress_blocked: 'not asked: the question named something from this room',
  no_handle_to_send: 'not asked: no problem type or framework handle to send',
  room_not_ready: 'not asked: the room identity is not in room.db',
});

const MAX_FRAMEWORK_HANDLES = 3;
const MAX_CHAIN_STEPS = 6;
const FRAMEWORK_NAME_RE = /^[A-Za-z0-9 '(),.\/-]{1,128}$/;

// The nest's own lens, from lib/core/brain-derivation.cjs classifyProblemType (UDP, IDP, WDP), in Theo's four-id
// form. This is the same projection brain-client.cjs BRAIN_PROBLEM_TYPE_ALIASES_THEO applies (udp -> UnDefined,
// idp -> IllDefined, wdp -> WellDefined); it is repeated here as a closed table because that table is not
// exported and this module must not require the heavy wire module just to read a constant.
const LENS_TO_THEO_ID = Object.freeze({ UDP: 'UnDefined', IDP: 'IllDefined', WDP: 'WellDefined' });

let _canonicalCache = null;
function canonicalFrameworkSet() {
  if (_canonicalCache) return _canonicalCache;
  const set = new Set();
  try {
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'framework-names.json'), 'utf8'));
    [].concat(doc.framework_names || [], doc.curated_extras || []).forEach((n) => {
      if (typeof n === 'string' && n.length > 0) set.add(n.toLowerCase());
    });
  } catch (_e) {
    // An unreadable vocabulary yields an empty set: no framework handle is ever proven (fail closed).
  }
  _canonicalCache = set;
  return set;
}

function isCanonicalFramework(name) {
  if (typeof name !== 'string' || !FRAMEWORK_NAME_RE.test(name)) return false;
  return canonicalFrameworkSet().has(name.toLowerCase());
}

function isTheoProblemType(v) {
  return typeof v === 'string' && ['UnDefined', 'IllDefined', 'WellDefined', 'Wicked'].indexOf(v) !== -1;
}

// The local display handle section_kind: a core section slug, else nothing. A custom slug is room wording and is
// never a handle. This is not on the wire path: the wire section_kind is minted by callTool from the job (D-01).
function localSectionKind(section) {
  try {
    const registry = require(path.join(ROOT, 'lib', 'core', 'section-registry.cjs'));
    return Object.prototype.hasOwnProperty.call(registry.CORE_SECTIONS, section) ? section : null;
  } catch (_e) {
    return null;
  }
}

// The pinned user job ids: from pin.user_job_ids (an array or a Set) when a pin object is passed, else from the
// guard pin reader. An unreadable pin gives an empty set, so no job is valid (fail closed).
function pinnedJobIds(pin) {
  try {
    if (pin && typeof pin === 'object') {
      const ids = pin.user_job_ids;
      if (ids instanceof Set) return ids;
      return new Set(Array.isArray(ids) ? ids.filter((v) => typeof v === 'string') : []);
    }
    return require(path.join(ROOT, 'lib', 'core', 'part8-egress-guard.cjs')).pinnedNestEnums().user_job_ids;
  } catch (_e) {
    return new Set();
  }
}

/**
 * jobScopeFor({chatJobId, intentJobIds, nestJobId, activeSection, goalJob, goalNestJobId, pin})
 *   -> {job_id: string|null, job_source: 'chat'|'nest'|'room'|null, active_section: string|null}
 * The one job-key picker (design 5.3, OR-412-2). The first valid source wins: chat (chatJobId, then
 * intentJobIds[0]), nest (nestJobId), room (goalJob.id when goalJob.state is 'set', then goalNestJobId). Valid means
 * a member of the pinned user_job_ids; an invalid id falls through to the next source. job_id and job_source are
 * both null exactly when no source gave a valid job. active_section is local provenance only. It checks no switch,
 * builds no nest block, mints nothing and writes nothing. Never throws.
 */
function jobScopeFor(input) {
  const out = { job_id: null, job_source: null, active_section: null };
  try {
    const o = (input && typeof input === 'object') ? input : {};
    const valid = pinnedJobIds(o.pin);
    const intent = Array.isArray(o.intentJobIds) && o.intentJobIds.length > 0 ? o.intentJobIds[0] : null;
    const goal = (o.goalJob && typeof o.goalJob === 'object' && o.goalJob.state === 'set') ? o.goalJob.id : null;
    const order = [[o.chatJobId, 'chat'], [intent, 'chat'], [o.nestJobId, 'nest'], [goal, 'room'], [o.goalNestJobId, 'room']];
    for (const [id, source] of order) {
      if (typeof id === 'string' && valid.has(id)) {
        out.job_id = id;
        out.job_source = source;
        break;
      }
    }
    out.active_section = typeof o.activeSection === 'string' && o.activeSection.length > 0 ? o.activeSection : null;
  } catch (_e) {
    return { job_id: null, job_source: null, active_section: null };
  }
  return out;
}

/**
 * brainAskJobScope({chatJobId, sessionId, roomDir, pin}) -> {job_id, job_source, active_section}
 * Quick 261220-ewe (B2, DEC-4): the brain_ask job source, over jobScopeFor (the one job-key picker). Sources, each
 * read in its own try and read-only: chat (chatJobId, the brain_ask job_id argument), nest (the job of this
 * session's focus section, only when roomDir and sessionId are non-empty strings), room (the room goal job, only when
 * its origin is 'goal'). Not read: the intent match of the question text (the brain_ask question is a generic
 * third-person methodology sentence written by the model, not the person's words, so a match could pin a job the
 * person never named) and the goal-job-mapped nest (it needs suggest_next's move ranking; the goal job itself already
 * gives the room source). Mirrors lib/mcp/tools/sensors.cjs goalJobFor and readNestSection. Every require is lazy.
 * Writes nothing. Never throws.
 */
function brainAskJobScope(input) {
  const none = { job_id: null, job_source: null, active_section: null };
  try {
    const o = (input && typeof input === 'object') ? input : {};
    const chatJobId = o.chatJobId;
    const roomDir = typeof o.roomDir === 'string' && o.roomDir.length > 0 ? o.roomDir : null;
    const sessionId = typeof o.sessionId === 'string' && o.sessionId.length > 0 ? o.sessionId : null;
    let section = null;
    if (roomDir && sessionId) {
      try {
        const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
        const db = navigation.openRoomDbReadOnlyForCaller(roomDir);
        try {
          const focus = db ? navigation.resolveFocusSection(db, sessionId) : null;
          if (focus && focus.ok === true && typeof focus.section === 'string' && focus.section.length > 0) section = focus.section;
        } finally {
          if (db) navigation.closeRoomDbForCaller(db);
        }
      } catch (_e) {
        section = null;
      }
    }
    let nestJobId = null;
    if (section) {
      try {
        const sj = require(path.join(ROOT, 'lib', 'core', 'section-registry.cjs')).getSectionJob(section, roomDir);
        nestJobId = sj && typeof sj.job_id === 'string' ? sj.job_id : null;
      } catch (_e) {
        nestJobId = null;
      }
    }
    let goalJob = null;
    if (roomDir) {
      try {
        const sel = require(path.join(ROOT, 'lib', 'hmi', 'jtbd-state.cjs')).resolveSelectionJob(roomDir, null);
        if (sel && sel.origin === 'goal' && typeof sel.id === 'string' && sel.id.length > 0) goalJob = { state: 'set', id: sel.id };
      } catch (_e) {
        goalJob = null;
      }
    }
    return jobScopeFor({ chatJobId: chatJobId, nestJobId: nestJobId, activeSection: section, goalJob: goalJob, pin: o.pin });
  } catch (_e) {
    return none;
  }
}

// The closed reason codes of a nest mismatch or refusal (design 5.3); any other reason is 'other'.
const NEST_REASON_CODES = Object.freeze(['unknown_section', 'job_not_in_canon', 'pair_not_primary', 'build_unattested', 'build_not_attested']);

/**
 * scopedWithFallback(callScoped, callUnscoped) -> {result, fallback}
 * Awaits callScoped(). When its answer carries nest.status 'mismatch' or 'refused', awaits callUnscoped() exactly
 * once and returns its answer with fallback 'canon_mismatch:<code>' or 'theo_refused:<code>'. Otherwise fallback is
 * null and the scoped answer is returned. No retry with the same job, no loop, no write. Shared with suggest_next
 * (plan 15).
 */
async function scopedWithFallback(callScoped, callUnscoped) {
  const result = await callScoped();
  let status = null;
  let reason = null;
  try {
    const nest = (result && typeof result === 'object' && result.nest && typeof result.nest === 'object') ? result.nest : null;
    if (nest) {
      status = nest.status;
      reason = nest.reason;
    }
  } catch (_e) {
    status = null;
  }
  if (status !== 'mismatch' && status !== 'refused') return { result, fallback: null };
  const code = NEST_REASON_CODES.indexOf(reason) !== -1 ? reason : 'other';
  const unscoped = await callUnscoped();
  return { result: unscoped, fallback: (status === 'mismatch' ? 'canon_mismatch:' : 'theo_refused:') + code };
}

// One nest_provenance record for a ranked step. prov is the callTool onScope record (or null when callTool did not
// report one); reason, when given, overrides the prov reason (a fallback code, or no_job / job_not_pinned for a step
// that had no job scope). No request_id: prov never carries one.
function nestRecord(step, prov, scopeJob, reason) {
  const p = (prov && typeof prov === 'object') ? prov : null;
  const str = (v) => (typeof v === 'string' ? v : null);
  let why = reason;
  if (why === undefined) why = p ? str(p.reason) : 'not_reported';
  return {
    step: step.key,
    tool: step.read,
    job_id: p ? str(p.job_id) : (scopeJob ? scopeJob.job_id : null),
    job_source: p ? str(p.job_source) : (scopeJob ? scopeJob.job_source : null),
    section_kind: p ? str(p.section_kind) : null,
    shape_dropped: !!(p && p.shape_dropped === true),
    scoped_any_attempt: !!(p && p.scoped_any_attempt === true),
    scoped_final: !!(p && p.scoped_final === true),
    reason: why,
  };
}

/**
 * nestHandles({ section, roomDir, identity, triple, roomRung, frameworksInPlay })
 * roomDir: the room folder, optional; it lets a room-declared custom section give its job (getSectionJob).
 * identity: the value plan 03 defines, { ok: true, ... } or { ok: false, reason }.
 * triple: the nest's reading triple (brain-derivation shape) or null.
 * roomRung: the room's `.mindrian/jtbd-state.json` goal.rung, or null.
 * frameworksInPlay: framework names the nest is working with (any strings; only canonical ones survive).
 * @returns {{ok:true, handles:object}|{ok:false, not_asked:string}}
 */
function nestHandles(input) {
  const o = input || {};
  const identity = o.identity;
  if (!identity || identity.ok !== true) return { ok: false, not_asked: NOT_ASKED.room_not_ready };

  const handles = {};

  // Problem type precedence (RESEARCH Assumption A6): the nest's own lens when it has a MINTO reading, else the
  // room rung when it is one of Theo's four ids, else nothing. Wicked can only come from the room rung.
  let problemType = null;
  const t = o.triple;
  if (t && t.reasoning && t.reasoning.exists === true) {
    const lens = require(path.join(ROOT, 'lib', 'core', 'brain-derivation.cjs')).classifyProblemType(t);
    problemType = LENS_TO_THEO_ID[lens] || null;
  }
  if (!problemType) {
    const rung = require(path.join(ROOT, 'lib', 'core', 'strategy', 'rung-vocabulary.cjs'));
    if (rung.isTheoRung(o.roomRung)) problemType = o.roomRung;
  }
  if (problemType) handles.problem_type = problemType;

  // Plan 412-12 (design 5.3): the job comes from getSectionJob for any section, a room's declared custom section
  // included (roomDir), with no core-section check on this path. section_kind stays a local display handle.
  if (typeof o.section === 'string' && o.section.length > 0) {
    const kind = localSectionKind(o.section);
    if (kind) handles.section_kind = kind;
    let job = null;
    try {
      job = require(path.join(ROOT, 'lib', 'core', 'section-registry.cjs')).getSectionJob(o.section, typeof o.roomDir === 'string' ? o.roomDir : undefined);
    } catch (_e) {
      job = null;
    }
    if (job && typeof job.job_id === 'string' && job.job_id.length > 0) handles.job_id = job.job_id;
  }

  const frameworks = [];
  (Array.isArray(o.frameworksInPlay) ? o.frameworksInPlay : []).forEach((n) => {
    if (frameworks.length >= MAX_FRAMEWORK_HANDLES) return;
    if (isCanonicalFramework(n) && frameworks.indexOf(n) === -1) frameworks.push(n);
  });

  if (!handles.problem_type && frameworks.length === 0) return { ok: false, not_asked: NOT_ASKED.no_handle_to_send };

  // Key order is fixed (problem_type, section_kind, job_id, frameworks); absent keys are omitted, except
  // frameworks, which is always present as a list (possibly empty).
  const ordered = {};
  if (handles.problem_type) ordered.problem_type = handles.problem_type;
  if (handles.section_kind) ordered.section_kind = handles.section_kind;
  if (handles.job_id) ordered.job_id = handles.job_id;
  ordered.frameworks = frameworks;
  return { ok: true, handles: ordered };
}

function stableJson(v) {
  if (Array.isArray(v)) return '[' + v.map(stableJson).join(',') + ']';
  if (v && typeof v === 'object') {
    return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stableJson(v[k])).join(',') + '}';
  }
  return JSON.stringify(v === undefined ? null : v);
}

/** handlesFingerprint(handles) -> 'sha256:<hex>' over a key-sorted JSON of the handles. Array order is kept. */
function handlesFingerprint(handles) {
  return 'sha256:' + require('node:crypto').createHash('sha256').update(stableJson(handles)).digest('hex');
}

// ---------------------------------------------------------------------------
// Reading Theo's answers. The envelope is not pinned by this repo, so the readers are defensive: a result
// object may be the row itself or carry a `rows` array.
// ---------------------------------------------------------------------------
function isRefusal(res) {
  return !!res && typeof res === 'object' && typeof res.error === 'string' && res.error.length > 0;
}

function firstRow(res) {
  if (res && Array.isArray(res.rows)) return (res.rows[0] && typeof res.rows[0] === 'object') ? res.rows[0] : {};
  return (res && typeof res === 'object') ? res : {};
}

function listFromFindFrameworks(res) {
  const row = firstRow(res);
  return Array.isArray(row.chapters) ? row.chapters : [];
}

// 369.25-17 (plan 08 carry-over): the matched-of-total chapter counts. Theo's own source puts them in a top-level
// `coverage` block and on the anchor row; both are read, the block first. Only two finite numbers are kept.
function coverageOf(res) {
  const pick = (o) => (o && typeof o === 'object' && Number.isFinite(o.matched) && Number.isFinite(o.total) ? { matched: o.matched, total: o.total } : null);
  return pick(res && res.coverage) || pick(firstRow(res));
}

function listFromCommands(res) {
  if (!res || typeof res !== 'object') return [];
  let rows = Array.isArray(res.rows) ? res.rows : [];
  if (rows.length === 1 && rows[0] && Array.isArray(rows[0].rows)) rows = rows[0].rows;
  return rows;
}

// Quick 261212-u5k: Theo builds commands_for_problem_type and the framework_neighborhood command list from the same
// (c:MindrianCommand)-[:USES_FRAMEWORK]->(f) edge, which can hold a stray housekeeping command. A command Theo
// attaches to a framework is kept only when the plugin registry gives it a method-running kind; utility, meta,
// mechanical and graph-only commands are dropped. The shared rule lives on the one registry door
// (lib/workflow/command-resolver.cjs filterMethodCommands), read lazily. rows_returned.commands keeps the count of
// rows Theo returned, so the provenance still says what Theo sent.
function methodCommandIndices(rows) {
  const resolver = require(path.join(ROOT, 'lib', 'workflow', 'command-resolver.cjs'));
  return rows.flatMap((r, i) => r && typeof r === 'object' && resolver.isMethodCommand(r.command) ? [i] : []);
}

function methodCommandNames(list) {
  return require(path.join(ROOT, 'lib', 'workflow', 'command-resolver.cjs')).filterMethodCommands(list);
}

function listFromRoute(res) {
  return res && Array.isArray(res.chain) ? res.chain : [];
}

function neighborhoodOf(framework, res) {
  const row = firstRow(res);
  if (typeof row.name !== 'string') return null;
  return {
    framework,
    name: row.name,
    chapters: Array.isArray(row.chapters) ? row.chapters : [],
    commands: Array.isArray(row.commands) ? methodCommandNames(row.commands) : [],
    brain_records: Array.isArray(row.brainRecords) ? row.brainRecords.length : 0,
  };
}

function refusalKind(res) {
  const k = String(res.error).replace(/[^a-z0-9_]/gi, '').slice(0, 40);
  return k.length > 0 ? k : 'error';
}

// Quick 261012-sph (D-A): a refusal sentinel may carry the KIND of the room entry
// that matched and its size, never the words. Only a lexicon kind and bounded
// integers pass. The lexicon module is read lazily (its KINDS list); brain-client
// is not required here, because this module must not load the wire module for a
// constant. Under the current guard the 4 handle reads never reach the lexicon,
// so these fields appear only when a sentinel carries them.
function matchedFieldsOf(res) {
  const out = {};
  let kinds = [];
  try { kinds = require(path.join(ROOT, 'lib', 'core', 'part8-room-lexicon.cjs')).KINDS || []; } catch (_e) { kinds = []; }
  if (!res || typeof res !== 'object') return out;
  if (kinds.indexOf(res.matched_kind) === -1) return out;
  if (!Number.isInteger(res.matched_token_count) || res.matched_token_count < 1 || res.matched_token_count > 300) return out;
  out.matched_kind = res.matched_kind;
  out.matched_token_count = res.matched_token_count;
  if (Number.isInteger(res.matched_count) && res.matched_count >= 1 && res.matched_count <= 5) out.matched_count = res.matched_count;
  return out;
}

function notAsked(reason, queriesSent, now) {
  return {
    asked: false,
    not_asked: reason,
    not_asked_line: NOT_ASKED_LINES[reason],
    queries_sent: queriesSent,
    asked_at: now(),
  };
}

/**
 * askTheoForNest(handles, deps) -> asked result | not-asked result. Never throws.
 * deps: { callTool, now, origin, offline, atBirth, section, pin }. callTool defaults to brain-client callTool, origin to
 * brain-client getBrainUrl(), now to the ISO clock. section is the nest section (local provenance for jobScopeFor
 * only); pin is an optional pin object for jobScopeFor (the guard pin reader by default).
 */
async function askTheoForNest(handles, deps) {
  const d = deps || {};
  const now = typeof d.now === 'function' ? d.now : () => new Date().toISOString();
  const h = (handles && typeof handles === 'object') ? handles : {};
  const problemType = isTheoProblemType(h.problem_type) ? h.problem_type : null;
  const frameworks = (Array.isArray(h.frameworks) ? h.frameworks : []).filter(isCanonicalFramework).slice(0, MAX_FRAMEWORK_HANDLES);

  if (d.atBirth === true) return notAsked(NOT_ASKED.at_birth, 0, now);
  if (d.offline === true) return notAsked(NOT_ASKED.offline, 0, now);
  if (!problemType && frameworks.length === 0) return notAsked(NOT_ASKED.no_handle_to_send, 0, now);

  let brain = null;
  const callTool = typeof d.callTool === 'function'
    ? d.callTool
    : (brain = require(path.join(ROOT, 'lib', 'core', 'brain-client.cjs'))).callTool;
  let origin = d.origin;
  if (typeof origin !== 'string' || origin.length === 0) {
    try { origin = (brain || require(path.join(ROOT, 'lib', 'core', 'brain-client.cjs'))).getBrainUrl(); } catch (_e) { origin = null; }
  }

  const plan = [];
  if (problemType) {
    plan.push({ read: 'find_frameworks_for_problem_type', key: 'find_frameworks', args: { problem_type: problemType } });
    plan.push({ read: 'commands_for_problem_type', key: 'commands', args: { problem_type: problemType } });
    plan.push({ read: 'recommend_chain', key: 'route', args: { problem_type: problemType, max_steps: MAX_CHAIN_STEPS } });
  }
  frameworks.forEach((f) => plan.push({ read: 'framework_neighborhood', key: 'neighborhood', args: { framework: f }, framework: f }));

  const rows = { find_frameworks: 0, commands: 0, route: 0, neighborhood: 0 };
  const results = { chapters: [], commands: [], route: [], neighborhoods: [] };
  const refusals = [];
  let answered = 0;
  let egressRefused = 0;
  let queries = 0;

  // Plan 412-12 (design 5.3): the nest job, picked once; FeyMinto has no chat or room input.
  const picked = jobScopeFor({
    nestJobId: typeof h.job_id === 'string' ? h.job_id : null,
    activeSection: typeof d.section === 'string' ? d.section : (typeof h.section_kind === 'string' ? h.section_kind : null),
    pin: d.pin,
  });
  const scopeJob = picked.job_id !== null ? { job_id: picked.job_id, job_source: picked.job_source } : null;
  const nestProvenance = [];

  for (const step of plan) {
    queries++;
    let res = null;
    if (step.read === 'commands_for_problem_type' || step.read === 'recommend_chain') {
      if (scopeJob) {
        let prov = null;
        const opts = { jobScope: { job_id: scopeJob.job_id, job_source: scopeJob.job_source }, onScope: (p) => { prov = p; } };
        let fallback = null;
        try {
          const out = await scopedWithFallback(() => callTool(step.read, step.args, opts), () => {
            queries++;
            return callTool(step.read, step.args);
          });
          res = out.result;
          fallback = out.fallback;
        } catch (_e) {
          res = null;
        }
        nestProvenance.push(nestRecord(step, prov, scopeJob, fallback === null ? undefined : fallback));
      } else {
        try { res = await callTool(step.read, step.args); } catch (_e) { res = null; }
        nestProvenance.push(nestRecord(step, null, null, typeof h.job_id === 'string' && h.job_id.length > 0 ? 'job_not_pinned' : 'no_job'));
      }
    } else {
      try { res = await callTool(step.read, step.args); } catch (_e) { res = null; }
    }
    if (res === null || res === undefined || typeof res !== 'object') continue;
    if (isRefusal(res)) {
      const kind = refusalKind(res);
      refusals.push(kind === 'egress_blocked'
        ? Object.assign({ tool: step.read, kind }, matchedFieldsOf(res))
        : { tool: step.read, kind });
      if (kind === 'egress_blocked') egressRefused++;
      continue;
    }
    answered++;
    if (step.key === 'find_frameworks') { results.chapters = listFromFindFrameworks(res); rows.find_frameworks = results.chapters.length; const cov = coverageOf(res); if (cov) results.coverage = cov; }
    else if (step.key === 'commands') {
      const theoRows = listFromCommands(res);
      const keep = methodCommandIndices(theoRows);
      results.commands = keep.map(i => theoRows[i]);
      rows.commands = theoRows.length;
      const nest = require('../theo-additive-keys.cjs').jobEvidence(res, nestProvenance.at(-1), theoRows, keep);
      if (nest) results.commands_nest = nest;
    }
    else if (step.key === 'route') {
      results.route = listFromRoute(res); rows.route = results.route.length;
      // 407-12 (DA407-15): Theo's named chain keys (chain_tier) beside the verbatim route; set only when Theo sent one.
      const additive = require(path.join(ROOT, 'lib', 'core', 'theo-additive-keys.cjs'));
      const routeChain = additive.pickNamedKeys(res, additive.THEO_CHAIN_ADDITIVE_KEYS);
      const nest = additive.jobEvidence(res, nestProvenance.at(-1), results.route);
      if (nest) routeChain.nest = nest;
      if (Object.keys(routeChain).length > 0) results.route_chain = routeChain;
    }
    else {
      const n = neighborhoodOf(step.framework, res);
      if (n) { results.neighborhoods.push(n); rows.neighborhood++; }
    }
  }

  if (answered === 0) {
    const allEgress = egressRefused === queries && queries > 0;
    const result = notAsked(allEgress ? NOT_ASKED.egress_blocked : NOT_ASKED.theo_unavailable, queries, now);
    if (nestProvenance.length) result.nest_provenance = nestProvenance;
    if (allEgress) {
      const first = refusals.find((r) => r.matched_kind !== undefined);
      if (first) {
        result.matched_kind = first.matched_kind;
        result.matched_token_count = first.matched_token_count;
        if (first.matched_count !== undefined) result.matched_count = first.matched_count;
      }
    }
    return result;
  }

  const onWire = [];
  if (problemType) onWire.push('problem_type');
  if (frameworks.length > 0) onWire.push('frameworks');
  if (nestProvenance.some((p) => p.scoped_any_attempt === true)) onWire.push('nest');
  return {
    asked: true,
    origin,
    handles_sent: h,
    handles_on_wire: onWire,
    handles_fingerprint: handlesFingerprint(h),
    queries_sent: queries,
    rows_returned: rows,
    refusals,
    asked_at: now(),
    results,
    nest_provenance: nestProvenance,
  };
}

module.exports = {
  nestHandles,
  askTheoForNest,
  jobScopeFor,
  brainAskJobScope,
  scopedWithFallback,
  handlesFingerprint,
  NOT_ASKED,
  NOT_ASKED_LINES,
  THEO_READS,
};
