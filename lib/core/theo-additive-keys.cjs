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
const THEO_CHAIN_ADDITIVE_KEYS = Object.freeze(['chain_tier']);
const THEO_CLAIM_ADDITIVE_KEYS = Object.freeze(['provenance_tier', 'holds_by']);

// Phase 409 P4 (409-DESIGN.md r5 Section 10, r2 5.4): the keys the method_context narrower
// (lib/core/theo-method-context.cjs) reads from the method_recipe, method_biases and method_claims answers.
// Ids, confidence and row_count are read to choose and to pick words, then dropped; they never reach the model.
// held_by is not read. bias_countered is read for rule 11.2 (2) (r5, R5-6): the bias name of a row is matched in
// the shown step's bias_countered text; it is never shown.
const THEO_RECIPE_KEYS = Object.freeze(['recipe_id', 'version', 'title', 'status', 'purpose', 'chain_complete']);
const THEO_RECIPE_STEP_KEYS = Object.freeze(['step_index', 'step_id', 'title', 'expected_output', 'variants', 'frameworks', 'bias_countered']);
const THEO_RECIPE_OFFER_KEYS = Object.freeze(['contract', 'wording', 'turn1', 'turn2']);
const THEO_RECIPE_OFFER_TURN_KEYS = Object.freeze(['say']);
const THEO_BIAS_ROW_KEYS = Object.freeze(['bias_id', 'bias', 'audience', 'kinds', 'provenance_tier', 'review_status', 'row_count', 'confidence', 'warning_signs', 'avoidances']);
const THEO_ANATOMY_KEYS = Object.freeze(['claim_text', 'knowledge_type', 'step_ref', 'confidence']);

// Weakest first: the index is the strength.
const TIER_ORDER = Object.freeze(['general', 'corpus', 'owner']);

const TIER_WORDS = Object.freeze({
  owner: 'straight from the PwS method',
  corpus: 'backed by PwS source passages',
  general: 'general method knowledge, not from a PwS source',
  unstated: 'source not stated',
});

const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function isPlainObject(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

/**
 * pickNamedKeys(source, names) -> a new object with each listed name that is an own property of source.
 * A value is copied deep (through JSON). undefined, a function, a symbol, a bigint, a non-finite number and a value
 * that JSON cannot serialize are not copied. null is copied as null. A non-object or array source gives {}.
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

function isKnownTier(v) {
  return typeof v === 'string' && TIER_ORDER.indexOf(v) !== -1;
}

function isCount(v) {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

/**
 * tierWords(tier, counts) -> the plain phrase for one tier. undefined (absent) gives null; owner, corpus and general
 * give their phrase; any other present value (another string, null, a number, an object) gives "source not stated".
 *
 * counts ({ tier_n_chunks, tier_n_sources }) is optional and is passed only where counts may be shown (the side
 * panel face; Larry's tier_words carries no number, Part 12). For a corpus step with tier_n_chunks of 1 or more the
 * phrase is "backed by N PwS passages", plus " from M sources" only when tier_n_sources is more than 0.
 * Why (Theo dev, 2026-12-11): tier_n_sources counts only direct framework-level source links today, so 0 means
 * "no direct framework-level source link", not "no source"; the plugin never prints "0 sources".
 */
function tierWords(tier, counts) {
  if (tier === undefined) return null;
  if (!isKnownTier(tier)) return TIER_WORDS.unstated;
  if (tier === 'corpus' && isPlainObject(counts) && isCount(counts.tier_n_chunks) && counts.tier_n_chunks > 0) {
    const c = counts.tier_n_chunks;
    const n = counts.tier_n_sources;
    const sources = isCount(n) && n > 0 ? ' from ' + n + ' ' + (n === 1 ? 'source' : 'sources') : '';
    return 'backed by ' + c + ' PwS ' + (c === 1 ? 'passage' : 'passages') + sources;
  }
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

module.exports = {
  THEO_STEP_ADDITIVE_KEYS,
  THEO_CHAIN_ADDITIVE_KEYS,
  THEO_CLAIM_ADDITIVE_KEYS,
  THEO_RECIPE_KEYS,
  THEO_RECIPE_STEP_KEYS,
  THEO_RECIPE_OFFER_KEYS,
  THEO_RECIPE_OFFER_TURN_KEYS,
  THEO_BIAS_ROW_KEYS,
  THEO_ANATOMY_KEYS,
  TIER_ORDER,
  TIER_WORDS,
  pickNamedKeys,
  tierWords,
  chainTierWords,
};
