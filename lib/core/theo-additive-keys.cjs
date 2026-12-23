'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 407 plan 12 (DA407-15, owner addition 2026-12-11): the named Theo additive keys and the tier words.
 * layer: graph
 *
 * WHAT THIS MODULE IS. One source for every plugin site that reads a Theo answer: the named key tables (which
 * additive Theo keys the plugin carries), one copier that copies those names only, and the plain words that say
 * where a route step comes from. It is pure: it requires no module, reads no file and makes no call.
 *
 * PART 8. This is response handling only. It sends nothing to Theo and changes no argument of a Theo call.
 *
 * WHY THE LISTS ARE NAMED. A blind copy of every Theo key would let an unnamed key reach the model. Arm 8 of
 * tests/test-396-compose-envelope.cjs is the Part 8 tripwire for that: a canary in an unnamed reply key must reach
 * no grounding. So a new Theo key is carried only after one line is added to a table below, with a test.
 *
 * THE TIER (Theo Phase 53, 53-CONTEXT.md D-01 to D-05). Each route step can carry provenance_tier in
 * {owner, corpus, general}; precedence owner > corpus > general; a chain is only as strong as its weakest step.
 * Larry and the side panel say the tier in plain words and give no score (Part 12). A general, unknown or missing
 * tier is never shown as coming from the PwS method.
 */

const THEO_STEP_ADDITIVE_KEYS = Object.freeze(['watchers', 'provenance_tier', 'tier_n_chunks', 'tier_n_sources']);
// Phase 412 (412-DESIGN.md r7 5.4): ranking names Theo's order rule (a fixed string); it is no score and no rank.
const THEO_CHAIN_ADDITIVE_KEYS = Object.freeze(['chain_tier', 'ranking']);
// Phase 412 (OR-412-7): anchors and held_by are read for the claim line. Only the anchorLabel of an anchor is kept.
const THEO_CLAIM_ADDITIVE_KEYS = Object.freeze(['provenance_tier', 'holds_by', 'anchors', 'held_by']);

// Phase 412 (design 5.4): the nest block of a scoped recommend_chain answer. section_kind and request_id are not
// copied back to the model; the counts steps_serving and steps_total are dropped (rule 8).
const THEO_NEST_KEYS = Object.freeze(['status', 'reason', 'job_id', 'job_match']);
const THEO_JOB_MATCH_KEYS = Object.freeze(['basis', 'by_step']);
const THEO_BY_STEP_KEYS = Object.freeze(['step', 'job_fit', 'fit_source', 'statement_fit', 'statement']);
const THEO_STATEMENT_KEYS = Object.freeze(['status', 'pws_jtbd', 'pws_jtbd_pws_backed', 'via']);
// Phase 412 (design 5.2, JOBK-14): the two enum fields of a tag lead row (match.fulltext); never rank, never score.
const THEO_ANCHOR_MATCH_KEYS = Object.freeze(['anchor_kind', 'anchor_status']);

// Phase 409 P4 (409-DESIGN.md r5 Section 10, r2 5.4): the keys the method_context narrower
// (lib/core/theo-method-context.cjs) reads from the method_recipe, method_biases and method_claims answers.
// Ids, confidence and row_count are read to choose and to pick words, then dropped; they never reach the model.
// held_by (the Theo claim field, not holds_by) is read for the claim line (OR-412-7, phase 412); it sits in
// THEO_CLAIM_ADDITIVE_KEYS only. bias_countered is read for rule 11.2 (2) (r5, R5-6): the bias name of a row is
// matched in the shown step's bias_countered text; it is never shown.
// Phase 412 (design 5.4): never, instruction, next_move_line, quote, how, conditions, counter_conditions and
// contested_by are added; Theo's own returned lines (say, next_move_line) are quoted, not authored (rule 10).
const THEO_RECIPE_KEYS = Object.freeze(['recipe_id', 'version', 'title', 'status', 'purpose', 'chain_complete', 'never']);
const THEO_RECIPE_STEP_KEYS = Object.freeze(['step_index', 'step_id', 'title', 'expected_output', 'variants', 'frameworks', 'bias_countered', 'instruction']);
const THEO_RECIPE_OFFER_KEYS = Object.freeze(['contract', 'wording', 'turn1', 'turn2']);
const THEO_RECIPE_OFFER_TURN_KEYS = Object.freeze(['say', 'next_move_line']);
const THEO_BIAS_ROW_KEYS = Object.freeze(['bias_id', 'bias', 'audience', 'kinds', 'provenance_tier', 'review_status', 'row_count', 'confidence', 'warning_signs', 'avoidances', 'quote', 'how']);
const THEO_ANATOMY_KEYS = Object.freeze(['claim_text', 'knowledge_type', 'step_ref', 'confidence', 'conditions', 'counter_conditions', 'contested_by']);

// Weakest first: the index is the strength.
const TIER_ORDER = Object.freeze(['general', 'corpus', 'owner']);

const TIER_WORDS = Object.freeze({
  owner: 'straight from the PwS method',
  corpus: 'backed by PwS source passages',
  general: 'general method knowledge, not from a PwS source',
  unstated: 'source not stated',
});

const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// Phase 412 (rule 8; Codex review 412-02 rounds 1 and 2, M1): a named key with a value rule is copied only when its
// value passes. ranking names Theo's order rule, so only a known rule name is copied: the rule of Theo
// recommend-chain.ts:415 (RECOMMEND_CHAIN_RANKING_SOURCE) and 'pedagogical', the older value of the Phase 407
// fixtures. Any other value (an object, a number, free text, an unknown token) could spell a rank, a score or a
// count, so it is not copied. A new Theo rule name needs one line here, with a test.
const RANKING_RULES = Object.freeze(['edge_rank_then_stored_pagerank_then_live_degree_then_name', 'pedagogical']);
const NAMED_VALUE_RULES = Object.freeze({
  ranking: (v) => typeof v === 'string' && RANKING_RULES.includes(v),
});

function isPlainObject(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

/**
 * pickNamedKeys(source, names) -> a new object with each listed name that is an own property of source.
 * A value is copied deep (through JSON). undefined, a function, a symbol, a bigint, a non-finite number and a value
 * that JSON cannot serialize are not copied. null is copied as null. A non-object or array source gives {}.
 * A name with a NAMED_VALUE_RULES entry (ranking) is copied only when its value passes that rule.
 */
function pickNamedKeys(source, names) {
  const out = {};
  if (!isPlainObject(source) || !Array.isArray(names)) return out;
  for (const name of names) {
    if (typeof name !== 'string' || name === '__proto__') continue;
    let v;
    try {
      if (!hasOwn(source, name)) continue;
      v = source[name];
    } catch (_e) {
      continue;
    }
    if (v === undefined || typeof v === 'function' || typeof v === 'symbol' || typeof v === 'bigint') continue;
    if (hasOwn(NAMED_VALUE_RULES, name) && !NAMED_VALUE_RULES[name](v)) continue;
    if (typeof v === 'number' && !Number.isFinite(v)) continue;
    let text;
    try {
      text = JSON.stringify(v);
    } catch (_e) {
      continue;
    }
    if (typeof text !== 'string') continue;
    out[name] = JSON.parse(text);
  }
  return out;
}

// The request id stays inside the client. Never attach scoped evidence to a
// fallback, another job, or an incompatible response. Keep legacy rows intact.
function jobEvidence(res, dispatch, rows, keep) {
  const nest = res.nest;
  if (!dispatch || dispatch.scoped_final !== true || dispatch.reason !== null ||
      !nest || nest.status !== 'scoped' || !dispatch.job_id || nest.job_id !== dispatch.job_id ||
      !dispatch.section_kind || nest.section_kind !== dispatch.section_kind) return null;
  // Compare the section canon, not the local method digest or vocabulary hash.
  const pin = require('./theo-method-context.cjs').loadPin();
  const contract = pin && pin.nest_contract;
  if (!contract?.section_job_canon?.sha256 || nest.nest_contract !== contract.version ||
      !nest.canon || nest.canon.sha256 !== contract.section_job_canon.sha256) return null;
  const match = alignedJobMatch(nest.job_match, rows, keep);
  return match ? { status: 'scoped', job_id: nest.job_id, job_match: match } : null;
}

// Shared job evidence for the chain offer and the Theo face.
// A twin's statement identifies its source, never a new link or a score.
const FIT_SOURCES = ['command', 'statement', 'both', 'none'];
const STRENGTHS = [null, 'strong', 'partial'];
function statementOf(raw) {
  if (!isPlainObject(raw)) return null;
  if (raw.status === 'none') return { status: 'none' };
  if (raw.status !== 'ruled' || !['self', 'alias_twin'].includes(raw.via) ||
      typeof raw.pws_jtbd !== 'string' || !raw.pws_jtbd || typeof raw.pws_jtbd_pws_backed !== 'boolean') return null;
  const value = pickNamedKeys(raw, THEO_STATEMENT_KEYS);
  if (raw.via === 'alias_twin') {
    if (typeof raw.twin !== 'string' || !raw.twin.trim()) return null;
    value.twin = raw.twin;
  }
  if (typeof raw.pws_jtbd_basis === 'string') value.pws_jtbd_basis = raw.pws_jtbd_basis;
  return value;
}

// Match route facts by step number. Command facts are parallel arrays indexed
// BEFORE registry filtering. A partial or ambiguous join has no usable proof.
function alignedJobMatch(raw, rows, keep) {
  if (!isPlainObject(raw) || !['all_jobs', 'first_job_only'].includes(raw.basis)) return null;
  const match = { basis: raw.basis };
  if (keep === undefined) {
    if (!Array.isArray(raw.by_step) || rows.length !== raw.by_step.length) return null;
    if (raw.none_means === 'no_command_and_no_ruled_statement_link_for_this_job') match.none_means = raw.none_means;
    const facts = new Map();
    for (const entry of raw.by_step) {
      if (!isPlainObject(entry) || !Number.isInteger(entry.step) || facts.has(entry.step) ||
          !['serves_job', 'none'].includes(entry.job_fit) || !FIT_SOURCES.includes(entry.fit_source) ||
          !STRENGTHS.includes(entry.statement_fit) ||
          (entry.statement_fit !== null) !== ['statement', 'both'].includes(entry.fit_source) ||
          (entry.job_fit === 'none') !== (entry.fit_source === 'none')) return null;
      const fact = pickNamedKeys(entry, THEO_BY_STEP_KEYS);
      fact.statement = statementOf(entry.statement);
      if (!fact.statement) return null;
      facts.set(fact.step, fact);
    }
    match.by_step = [];
    for (const row of rows) {
      if (!row || !facts.has(row.step)) return null;
      match.by_step.push(facts.get(row.step));
      facts.delete(row.step);
    }
  } else {
    if (!Array.isArray(raw.serves_job_by_row)) return null;
    const expected = raw.basis === 'first_job_only' ? 'not_first_job_or_unknown' : 'command_does_not_declare_job';
    if (raw.false_means !== expected) return null;
    match.false_means = expected;
    const fields = {
      serves_job_by_row: v => typeof v === 'boolean',
      job_position_by_row: v => v === null || (Number.isInteger(v) && v >= 0),
      fit_source_by_row: v => FIT_SOURCES.includes(v),
      statement_fit_by_row: v => STRENGTHS.includes(v),
      statement_by_row: v => statementOf(v) !== null,
    };
    for (const [key, valid] of Object.entries(fields)) {
      if (!hasOwn(raw, key)) {
        // Older first-job replies only carry the boolean column.
        if (raw.basis === 'first_job_only' && Object.keys(fields).slice(1).every(k => !hasOwn(raw, k))) continue;
        return null;
      }
      const values = raw[key];
      if (!Array.isArray(values) || values.length !== rows.length || !values.every(valid)) return null;
      match[key] = keep.map(i => key === 'statement_by_row' ? statementOf(values[i]) : values[i]);
    }
    if (match.fit_source_by_row) {
      for (const [i, source] of raw.fit_source_by_row.entries()) {
        const serves = raw.serves_job_by_row[i];
        if (serves !== ['command', 'both'].includes(source) ||
            serves !== (raw.job_position_by_row[i] !== null) ||
            (raw.statement_fit_by_row[i] !== null) !== ['statement', 'both'].includes(source)) return null;
      }
    }
  }
  return match;
}

function isKnownTier(v) {
  return typeof v === 'string' && TIER_ORDER.indexOf(v) !== -1;
}

/**
 * tierWords(tier, counts) -> the plain phrase for one tier. undefined (absent) gives null; owner, corpus and general
 * give their phrase; any other present value (another string, null, a number, an object) gives "source not stated".
 *
 * counts is ignored (phase 412, OR-412-7, JOBK-31, design rule 8): no count reaches the person, in Larry's words or
 * on the side panel. Theo's tier_n_chunks and tier_n_sources are read to choose words, then dropped. The argument
 * stays in the signature so a caller that still passes counts gets the same words.
 */
function tierWords(tier, counts) {
  if (tier === undefined) return null;
  if (!isKnownTier(tier)) return TIER_WORDS.unstated;
  return TIER_WORDS[tier];
}

/**
 * chainTierWords(chainTier, steps) -> the phrase for a whole chain, or null when no tier is present anywhere.
 * A step counts when it is a plain object. Partial (some counted steps carry an own provenance_tier and some do
 * not) gives "source not stated". An unknown tier value anywhere gives "source not stated". Otherwise the weakest
 * of chainTier and every step tier wins, so a chain is never shown stronger than its weakest step.
 */
function chainTierWords(chainTier, steps) {
  const counted = (Array.isArray(steps) ? steps : []).filter(isPlainObject);
  const tiered = counted.filter((s) => hasOwn(s, 'provenance_tier'));
  if (chainTier === undefined && tiered.length === 0) return null;
  if (tiered.length > 0 && tiered.length < counted.length) return TIER_WORDS.unstated;
  const tiers = tiered.map((s) => s.provenance_tier);
  if (chainTier !== undefined) tiers.push(chainTier);
  if (!tiers.every(isKnownTier)) return TIER_WORDS.unstated;
  let weakest = TIER_ORDER.length - 1;
  for (const t of tiers) weakest = Math.min(weakest, TIER_ORDER.indexOf(t));
  return TIER_WORDS[TIER_ORDER[weakest]];
}

// ---- Phase 412 wording (412-DESIGN.md r7 5.4, design rule 10) -------------------------------------------------
// Every plugin-authored wording string of phase 412 lives here with the exact design text. {...} is a slot that
// code fills; nothing else varies. No string holds a digit (rule 8). NEED_TEXT_OFF_LINE is not here: it ships in
// the words_leg activation commit (design 5.11).

// Keyed on by_step[].job_fit only. {job_label} is the plain label of the job (data/job-vocabulary.json label).
const JOB_FIT_WORDS = Object.freeze({
  serves_job: 'Theo puts {framework} here because it serves your job ({job_label}).',
  none: null,
});

// D-06, JOBK-18: chosen only through statementTag below, so a draft is never tagged as ruled.
const STATEMENT_TAGS = Object.freeze({
  ruled_backed: '(PwS job statement)',
  ruled_unbacked: '(job statement, not yet checked against PwS sources)',
  draft: '(draft job statement, not reviewed)',
});

// Keyed on the anchor_kind of a tag lead row (THEO_ANCHOR_MATCH_KEYS).
const TAG_LEAD_WORDS = Object.freeze({
  job: 'Theo suggests {framework} because it is built for the job you describe.',
  description: 'Theo suggests {framework}; its description matches what you are after.',
  name: 'Theo suggests {framework}; your words come close to its name.',
});

// Quick 261223-65n: for a real miss only (the search ran and found nothing).
const TAG_MISS_LINE = 'Theo found no method for these words, so the footing here is thin.';
// Quick 261223-65n: for a search that ran out of time.
const TAG_TIMEOUT_LINE = "Theo's method search did not finish in time, so this answer comes from a plain word match; asking again may give a better match.";
// Quick 261223-65n: for every other failed search. It does not offer to ask again: a missing index does not mend.
const TAG_UNREAD_LINE = 'Theo could not run its method search, so this answer comes from a plain word match.';

// Keyed on a claim's source_kinds value (the anchorLabel enum of Theo method_claims); unknown when none.
const SOURCE_KIND_WORDS = Object.freeze({
  PwsChunk: 'a PwS book passage',
  MethodologyChunk: 'a method text passage',
  Chunk: 'a source passage',
  BrainRecord: 'an older Brain record',
  unknown: 'source not stated',
});

// OR-412-7: the claim line. Each part is empty when its value is null or absent.
const CLAIM_LINE = '{claim} ({source_tag}; source: {source_kind}{held}{holds}{not_holds}{contested})';
const CLAIM_LINE_PARTS = Object.freeze({
  held: '; held by {held_by}',
  holds: '; holds when {holds_when}',
  not_holds: '; not when {not_when}',
  contested: '; contested by {contested_by}',
});

// The prefix is the watch template of lib/core/theo-method-context.cjs (SAY_TEMPLATES.watch), unchanged.
// how is empty when absent; quote is used only when how is absent.
const BIAS_LINE = 'Watch for: {warning_sign} Avoid it: {avoidance} ({words}).{how}{quote}';
const BIAS_LINE_PARTS = Object.freeze({
  how: ' How it works: {how}.',
  quote: ' Source: "{quote}".',
});

// The side panel line that says whether Theo was told the nest's job (keyed on the scope provenance reason).
const FACE_JOB_LINES = Object.freeze({
  sent: "Theo was told this nest's job ({job_label}).",
  channel_off: "Theo was not told this nest's job: the job channel is off.",
  room_unbound: "Theo was not told this nest's job: no room is bound to this session.",
  room_no_state: "Theo was not told this nest's job: the room's STATE.md could not be read.",
  room_state_malformed: "Theo was not told this nest's job: the room's STATE.md header could not be read cleanly.",
  clinical_room: "Theo was not told this nest's job: a medicine-domain room never sends it.",
  job_not_pinned: "Theo was not told this nest's job: the job is not on Theo's list.",
  destination_unverified: "Theo was not told this nest's job: this Theo build could not be checked.",
  canon_mismatch: "Theo did not accept this nest's job, so it answered without it.",
  theo_refused: "Theo refused this nest's job on this build, so it answered without it.",
  no_job: 'Theo was not told a job: none is set for this nest.',
});

/**
 * statementTag(s) -> one STATEMENT_TAGS value, or null. The one chooser for STATEMENT_TAGS (JOBK-18, D-06).
 * s is a plain object: a THEO_STATEMENT_KEYS statement ({status, pws_jtbd_pws_backed}) or a tag lead row
 * ({anchor_status}). status is s.status when it is a string, else s.anchor_status. 'draft' always gives the draft
 * tag, whatever the backing flag says; 'ruled' gives ruled_backed only when pws_jtbd_pws_backed is boolean true,
 * else ruled_unbacked; anything else gives null.
 */
function statementTag(s) {
  if (!isPlainObject(s)) return null;
  let status;
  try {
    status = typeof s.status === 'string' ? s.status : s.anchor_status;
  } catch (_e) {
    return null;
  }
  if (status === 'draft') return STATEMENT_TAGS.draft;
  if (status === 'ruled') return s.pws_jtbd_pws_backed === true ? STATEMENT_TAGS.ruled_backed : STATEMENT_TAGS.ruled_unbacked;
  return null;
}

// Quick 261220-nbd (Theo 0.28 contract, Theo ca96fed1): an action job gets candidate_source none_by_design and a
// no_method block {job_id, reason, actions:[{command, mapped_by}]}; a job with nothing admitted gets job_gap
// {job_id, reason}. Narrowed to closed values: a known job id, a reason from the closed list, /mos: commands only.
const NO_METHOD_REASONS = Object.freeze(['housekeeping_action', 'room_setup_action', 'conversation_steer']);
const JOB_GAP_REASONS = Object.freeze(['no_command_mapped', 'no_admitted_row']);
const MOS_COMMAND_RE = /^\/mos:[a-z0-9][a-z0-9-]{0,63}$/;
const MAPPED_BY_RE = /^command-registry@[0-9A-Za-z.+-]{1,64}$/;
const NO_METHOD_LINE = 'This job needs no method, by design; the next step is a room command: {commands}.';
const NO_METHOD_LINE_EMPTY = 'This job needs no method, by design, and no room command is mapped to it yet.';
const JOB_GAP_LINE = 'Theo has no method it can stand behind for this job yet.';

function _knownJobId(id) {
  if (typeof id !== 'string') return false;
  try {
    return require('./intent/job-key-payload.cjs').JOB_IDS.includes(id);
  } catch (_e) {
    return false;
  }
}

function narrowNoMethod(v) {
  if (!isPlainObject(v) || !_knownJobId(v.job_id) || NO_METHOD_REASONS.indexOf(v.reason) === -1) return null;
  const actions = [];
  const list = Array.isArray(v.actions) ? v.actions.slice(0, 10) : [];
  for (const a of list) {
    if (!isPlainObject(a) || typeof a.command !== 'string' || !MOS_COMMAND_RE.test(a.command)) continue;
    if (actions.some((x) => x.command === a.command)) continue;
    const o = { command: a.command };
    if (typeof a.mapped_by === 'string' && MAPPED_BY_RE.test(a.mapped_by)) o.mapped_by = a.mapped_by;
    actions.push(o);
  }
  return { job_id: v.job_id, reason: v.reason, actions: actions };
}

function narrowJobGap(v) {
  if (!isPlainObject(v) || !_knownJobId(v.job_id) || JOB_GAP_REASONS.indexOf(v.reason) === -1) return null;
  return { job_id: v.job_id, reason: v.reason };
}

function noMethodWords(nm) {
  const cmds = (nm && Array.isArray(nm.actions)) ? nm.actions.map((a) => a.command) : [];
  return cmds.length > 0 ? NO_METHOD_LINE.replace('{commands}', cmds.join(', ')) : NO_METHOD_LINE_EMPTY;
}

// The shared copy of the 0.28 keys onto a next_gate (brain_ask shim and buildNextGate): closed values only.
function copyJobAnswerKeys(src, target) {
  if (!isPlainObject(src)) return target;
  const nm = narrowNoMethod(src.no_method);
  if (nm) { target.no_method = nm; target.no_method_words = noMethodWords(nm); }
  const gap = narrowJobGap(src.job_gap);
  if (gap) { target.job_gap = gap; target.job_gap_words = JOB_GAP_LINE; }
  return target;
}

module.exports = {
  jobEvidence,
  THEO_STEP_ADDITIVE_KEYS,
  THEO_CHAIN_ADDITIVE_KEYS,
  THEO_CLAIM_ADDITIVE_KEYS,
  THEO_RECIPE_KEYS,
  THEO_RECIPE_STEP_KEYS,
  THEO_RECIPE_OFFER_KEYS,
  THEO_RECIPE_OFFER_TURN_KEYS,
  THEO_BIAS_ROW_KEYS,
  THEO_ANATOMY_KEYS,
  THEO_NEST_KEYS,
  THEO_JOB_MATCH_KEYS,
  THEO_BY_STEP_KEYS,
  THEO_STATEMENT_KEYS,
  THEO_ANCHOR_MATCH_KEYS,
  TIER_ORDER,
  TIER_WORDS,
  pickNamedKeys,
  tierWords,
  chainTierWords,
  JOB_FIT_WORDS,
  STATEMENT_TAGS,
  TAG_LEAD_WORDS,
  TAG_MISS_LINE,
  TAG_TIMEOUT_LINE,
  TAG_UNREAD_LINE,
  SOURCE_KIND_WORDS,
  CLAIM_LINE,
  CLAIM_LINE_PARTS,
  BIAS_LINE,
  BIAS_LINE_PARTS,
  FACE_JOB_LINES,
  statementTag,
  RANKING_RULES,
  NO_METHOD_REASONS,
  JOB_GAP_REASONS,
  JOB_GAP_LINE,
  narrowNoMethod,
  narrowJobGap,
  noMethodWords,
  copyJobAnswerKeys,
};
