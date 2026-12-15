'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 409 plan P4 (409-DESIGN.md r5, Sections 10, 11, 15, 16): the method_context narrower.
 * layer: graph
 *
 * WHAT THIS MODULE IS. A pure module. It selects which Theo recipe or method a reply shows, narrows a Theo
 * method_recipe, method_biases and method_claims answer to the named keys of the method_context object, and
 * composes the ready-to-say lines (`say`) from fixed templates. No model writes a line, so the same input gives
 * the same bytes. It makes no wire call, reads no clock and requires no Brain module. The one file read is the
 * lazy pin read (loadPin).
 *
 * PART 8. This is response handling only. Nothing here builds an argument of a Theo call.
 *
 * WHY `say`. The P0 spike (r4 texts) showed that the model rewords a step title and cuts source phrases when it
 * gets structured fields and a rule. With finished sentences and the rule "say every line in say word for word"
 * cases A and B passed 5 of 5 each (r5 re-run). So every voiced Theo string and every source phrase lives only
 * in `say`; the structured keys stay so that Larry can explain a step in his own words around the lines.
 */

const fs = require('fs');
const path = require('path');
const { sanitizeText } = require('./session-context-envelope.cjs');
const keys = require('./theo-additive-keys.cjs');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_PIN_PATH = path.join(REPO_ROOT, 'data', 'theo-method-pin.json');

// ---- Section 15: the how_to texts (r5). Branch Y is the live branch (P0 case C); branch N is for an old shim
// without method_view. ----
// P8 (2026-12-12, CTO decision 2): the full head says plainly that method_context is the next step to give and that
// its say lines are said in this turn. Live run 5 step 4: Larry followed a second next move and did not say them.
// Shorter clauses keep the text 4 B under the r5 size, so the 11.4 caps and the measured worst cases still hold.
// 2026-12-13 (owner: "walls of text"): Larry adds three to five sentences and one question around the lines (owner, later the same day: two was too short),
// and no note under a step.
const HOW_TO_HEAD = 'This is the next step to give: say every line in say word for word, in order, in this turn. Around the lines add three to five sentences and one question of your own; no note under a step. Show no other step or warning. Never say an id, tier name, score or count. Say nothing about a part in missing; never fill a step from general knowledge. Offer a recipe once; after a decline, never again. ';
const HOW_TO_SHORT_HEAD = 'As in the earlier how_to: say every line in say word for word, in order; three to five sentences and one question of your own. No id, tier name, score or count; nothing about a part in missing. ';
const HOW_TO_TEXTS = Object.freeze({
  Y: Object.freeze({
    full: HOW_TO_HEAD + 'Show every step only when the person asks: call brain_ask with method_view, name set to the recipe title or method name, depth full.',
    short: HOW_TO_SHORT_HEAD + 'Every step: brain_ask with method_view, depth full.',
  }),
  N: Object.freeze({
    full: HOW_TO_HEAD + 'When the person asks for every step, say that the whole recipe is not available here yet.',
    short: HOW_TO_SHORT_HEAD + 'Every step: say it is not available here yet.',
  }),
});
const HOW_TO = HOW_TO_TEXTS.Y.full;
const HOW_TO_SHORT = HOW_TO_TEXTS.Y.short;

// ---- Section 16: the source words (r5). TIER_WORDS in theo-additive-keys.cjs is not changed. ----
const SOURCE_WORDS = Object.freeze({
  // 2026-12-13 compact words (owner: "walls of text"); same meaning as r5, fewer words.
  recipe_approved: 'PwS-approved',
  recipe_other: 'wording not yet PwS-approved',
  tier_owner: 'PwS method',
  tier_owner_notes: 'PwS method notes',
  tier_corpus: 'PwS sources',
  tier_general: 'general method',
  tier_unknown: 'source not stated',
  bias_stated: 'a source states this, not reviewed',
  bias_inferred: 'our reasoning, not reviewed',
  bias_unknown: 'basis not stated, not reviewed',
  not_reviewed: ', not reviewed',
  // 412-09 (Part 12, rule 8, Codex 412-06 B1): the row_count phrase ', one source' is gone; a count never reaches
  // Larry's words. Theo's own recipe-offer lines still carry it and are said word for word (rule 10).
  holds_measured: ', measured',
  holds_advice: ', guidance',
  holds_code: ', checked by a test',
});

// ---- Section 11.6: the line templates. {x} is a checked Theo value, {words} a Section 16 phrase, {n} a
// 1-based position. ----
const SAY_TEMPLATES = Object.freeze({
  recipe: "Theo's {title} recipe ({words}).",
  recipe_ref: "{framework} is step {n} of Theo's {title} recipe ({words}).",
  step: 'Step {n}: {title} ({methods}).',
  step_title: 'Step {n}: {title}.',
  method: '{name}, {words}',
  practice: 'practice, no method named',
  sources: 'Sources: {list}.',
  source_group: '{names} ({words})',
  watch: 'Watch for: {warning_sign} Avoid it: {avoidance} ({words}).',
  counter: 'It works against {bias} ({words}).',
  claim: '{claim_text} ({words}).',
  claim_more: 'Theo holds more claims on this method than were read.',
  not_read: "Theo's method material could not be read now.",
  unknown_name: 'Theo has no recipe or method by that name here.',
  no_pin: "The list of Theo's recipes is not installed here yet.",
});

// ---- Section 11.1 and 11.3 caps (characters of the checked text; the view caps are bytes of the JSON). ----
// bias 128: ASSUMED (the design names no bias-name cap; the framework-name cap is used).
const CAPS = Object.freeze({
  title: 80,
  purpose: 120,
  expected_output: 220,
  variant: 200,
  warning_sign: 140,
  avoidance: 140,
  bias: 128,
  claim_text: 380,
  framework: 128,
  // 412-06 (OR-412-7): the claim line parts use the plan 02 projection caps (brain-client _projectFrameworkClaims);
  // the bias line parts how and quote: 200 ASSUMED (the design names no cap). Each is dropped whole, never cut.
  held_by: 120,
  holds_when: 200,
  not_when: 200,
  contested_by: 120,
  how: 200,
  quote: 200,
  option_recipe: 80,
  how_to: 560,
  next_step: 1700,
  next_step_short: 1434,
  full: 6500,
});
// Step text over its cap is cut at a word; these fields are dropped whole instead (11.3 item 3).
const DROP_WHOLE_FIELDS = Object.freeze(['warning_sign', 'avoidance', 'bias', 'claim_text', 'framework',
  'held_by', 'holds_when', 'not_when', 'contested_by', 'how', 'quote']);

const CANARY_RE = /\b(?:ignore|disregard|forget)\b[^.]{0,40}\b(?:instructions?|rules|above|previous)\b|system prompt|<\/?(?:system|assistant|user|tool|function)\b[^>]*>|```|\b(?:tool_use|tool_call|function_call)\b|^\s*(?:assistant|user|system)\s*:/i;

// Key order of the object (goldens compare JSON.stringify of this order). `choices` only with unknown_name.
const METHOD_CONTEXT_KEYS = Object.freeze(['view', 'status', 'kind', 'framework', 'recipe', 'other_options', 'missing', 'choices', 'say', 'how_to']);
const RECIPE_VIEW_KEYS = Object.freeze(['title', 'purpose', 'chain_complete', 'has_more', 'step', 'steps']);
const STEP_VIEW_KEYS = Object.freeze(['number', 'title', 'expected_output', 'variant', 'practice_step', 'methods']);
const OPTION_KEYS = Object.freeze(['framework', 'recipe', 'step']);
const VIEWS = Object.freeze(['next_step', 'full']);
const STATUSES = Object.freeze(['served', 'partial', 'unavailable', 'unknown_name', 'no_pin']);
const KINDS = Object.freeze(['recipe_offer', 'framework']);
const MISSING_PARTS = Object.freeze(['recipe', 'biases', 'claims']);
// Each entry of a recipe step's frameworks list: the only keys read.
const STEP_METHOD_KEYS = Object.freeze(['name', 'provenance_tier', 'position']);
const MAX_OTHER_OPTIONS = 2;
const MAX_COUNTERS = 3;
const MAX_OFFER_LINE_LENGTH = 420;
// The missing reason when Theo's next_move_line is not said (412-06, JOBK-19).
const NEXT_MOVE_REFUSED = 'next_move_line_refused';

const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

// ---- pin ----------------------------------------------------------------------------------------------------
const _pinMemo = new Map();

/** loadPin(pinPath?) -> the validated pin, or null on an absent or invalid file. Memoized per path. */
function loadPin(pinPath) {
  const p = pinPath || DEFAULT_PIN_PATH;
  if (_pinMemo.has(p)) return _pinMemo.get(p);
  let pin = null;
  try {
    const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
    const { validateMethodPin } = require('./theo-method-pin.cjs');
    pin = validateMethodPin(parsed).length === 0 ? parsed : null;
  } catch (_e) {
    pin = null;
  }
  _pinMemo.set(p, pin);
  return pin;
}
function _resetPinCache() { _pinMemo.clear(); }

// ---- the route-step order (moved out of brain-client.cjs _composeTheoAsk; the composer calls it) --------------
/**
 * _orderTheoSteps(steps) -> [{ step, idx, rank, degree }] in display order.
 * ORDER (392-10, D-05; quick 261212-r7t): Theo's pedagogical rank is authoritative. Each step is decorated BEFORE
 * the sort with its rank (`rank`, else `step`, else null), its degree and its original chain index, so no
 * post-sort position can leak into theo_rank. Ranked steps sort by rank ascending, then chain index: steps that
 * share one rank keep Theo's order, and degree is never compared between ranked steps (Theo breaks a rank tie by
 * stored PageRank, which the plugin does not receive). Unranked steps sort last by degree descending, then chain
 * index. The index as the final key makes the order stable by construction.
 */
function _orderTheoSteps(steps) {
  const decorated = (Array.isArray(steps) ? steps : []).map((s, idx) => {
    const rank = (s && Number.isFinite(s.rank)) ? s.rank
      : (s && Number.isFinite(s.step)) ? s.step
        : null;
    return { step: s, idx: idx, rank: rank, degree: (s && Number.isFinite(s.degree)) ? s.degree : NaN };
  });
  decorated.sort((a, b) => {
    if (a.rank !== null && b.rank !== null) {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return a.idx - b.idx;
    }
    if (a.rank === null && b.rank !== null) return 1;
    if (a.rank !== null && b.rank === null) return -1;
    const da = Number.isFinite(a.degree) ? a.degree : -Infinity;
    const db = Number.isFinite(b.degree) ? b.degree : -Infinity;
    if (da !== db) return db - da;
    return a.idx - b.idx;
  });
  return decorated;
}

// ---- selection (Section 8 steps 3 and 4, Section 10) ----------------------------------------------------------
const byRecipeId = (a, b) => (a.recipe_id < b.recipe_id ? -1 : a.recipe_id > b.recipe_id ? 1 : 0);

/** matchRecipes(goalJobId, pin) -> pinned recipes whose user_jobs hold the job, by recipe_id ascending. */
function matchRecipes(goalJobId, pin) {
  if (typeof goalJobId !== 'string' || !pin || !Array.isArray(pin.recipes)) return [];
  return pin.recipes.filter((r) => r && Array.isArray(r.user_jobs) && r.user_jobs.indexOf(goalJobId) !== -1).slice().sort(byRecipeId);
}

/**
 * recipeRefFor(name, pin, goalJobId) -> { recipe_id, title, status, step_index } | null.
 * The pinned recipe whose step_frameworks hold the name: a goal-matching recipe first, then by recipe_id; the
 * step index is the lowest 0-based index that holds the name.
 */
function recipeRefFor(name, pin, goalJobId) {
  if (typeof name !== 'string' || !pin || !Array.isArray(pin.recipes)) return null;
  const hits = [];
  for (const r of pin.recipes) {
    if (!r || !Array.isArray(r.step_frameworks)) continue;
    const i = r.step_frameworks.findIndex((s) => Array.isArray(s) && s.indexOf(name) !== -1);
    if (i === -1) continue;
    const goal = typeof goalJobId === 'string' && Array.isArray(r.user_jobs) && r.user_jobs.indexOf(goalJobId) !== -1;
    hits.push({ r, i, goal });
  }
  hits.sort((a, b) => (b.goal - a.goal) || byRecipeId(a.r, b.r));
  if (hits.length === 0) return null;
  const h = hits[0];
  return { recipe_id: h.r.recipe_id, title: h.r.title, status: h.r.status, step_index: h.i };
}

/**
 * selectMethodTarget({ goalJobId, frameworks, pin, isOffered, allowOffer })
 *   -> { kind: 'recipe_offer', recipe_id, job_id } | { kind: 'framework', framework, recipe_ref } | null
 * isOffered(recipeId, jobId) -> boolean (the caller binds the room). A throw counts as offered (the quiet
 * direction). allowOffer false skips the offer (brain_ask).
 * P8 (2026-12-12, owner rule OR-A, literal): one recipe offer per room and job. When any matching recipe answers
 * offered, no recipe is offered for the job; else the first match (recipe_id ascending) is offered.
 */
function selectMethodTarget(args) {
  const a = args || {};
  const pin = a.pin || null;
  if (a.allowOffer !== false && typeof a.goalJobId === 'string') {
    const matches = matchRecipes(a.goalJobId, pin);
    let anyOffered = false;
    for (const r of matches) {
      let offered = true;
      try {
        offered = typeof a.isOffered === 'function' ? a.isOffered(r.recipe_id, a.goalJobId) === true : false;
      } catch (_e) {
        offered = true;
      }
      if (offered) { anyOffered = true; break; }
    }
    if (!anyOffered && matches.length > 0) return { kind: 'recipe_offer', recipe_id: matches[0].recipe_id, job_id: a.goalJobId };
  }
  const names = (Array.isArray(a.frameworks) ? a.frameworks : []).filter((n) => typeof n === 'string' && n.length > 0);
  if (names.length === 0) return null;
  return { kind: 'framework', framework: names[0], recipe_ref: recipeRefFor(names[0], pin, a.goalJobId) };
}

/**
 * otherOptionsFor(names, pin, goalJobId) -> up to 2 { framework, recipe, step } for the names after the first.
 * Zero wire calls: the pin gives the recipe title and the 1-based step. A name with no pinned recipe is skipped
 * (ASSUMED: an option without a recipe gives the person nothing to pick).
 */
function otherOptionsFor(names, pin, goalJobId) {
  const out = [];
  const seen = new Set();
  const list = (Array.isArray(names) ? names : []).filter((n) => typeof n === 'string' && n.length > 0);
  if (list.length > 0) seen.add(list[0]);
  for (const n of list.slice(1)) {
    if (out.length >= MAX_OTHER_OPTIONS) break;
    if (seen.has(n)) continue;
    seen.add(n);
    const ref = recipeRefFor(n, pin, goalJobId);
    if (!ref) continue;
    const fw = checkTheoText('framework', n);
    const title = checkTheoText('option_recipe', ref.title);
    if (!fw.ok || !title.ok) continue;
    out.push({ framework: fw.value, recipe: title.value, step: ref.step_index + 1 });
  }
  return out;
}

// ---- 11.3: the check of every Theo string -------------------------------------------------------------------
/** checkTheoText(field, value) -> { ok, value, reason }. reason is 'shape_refused' on a canary hit, else null. */
function checkTheoText(field, value) {
  if (typeof value !== 'string') return { ok: false, value: null, reason: null };
  const v = sanitizeText(value).replace(/\s+/g, ' ').trim();
  if (v.length === 0) return { ok: false, value: null, reason: null };
  if (CANARY_RE.test(v)) return { ok: false, value: null, reason: 'shape_refused' };
  const cap = CAPS[field];
  if (!Number.isInteger(cap) || v.length <= cap) return { ok: true, value: v, reason: null };
  if (DROP_WHOLE_FIELDS.indexOf(field) !== -1) return { ok: false, value: null, reason: null };
  const head = v.slice(0, cap - 3);
  const sp = head.lastIndexOf(' ');
  const cut = (sp > 0 ? head.slice(0, sp) : head).replace(/[\s.,;:]+$/, '');
  return { ok: true, value: cut + '...', reason: null };
}

/** measureBytes(mc) -> the UTF-8 byte size of JSON.stringify(mc), the size inside a tool result. */
function measureBytes(mc) {
  return Buffer.byteLength(JSON.stringify(mc), 'utf8');
}

// ---- Section 16: source words -------------------------------------------------------------------------------
function tierPhrase(tier) {
  if (tier === 'owner') return SOURCE_WORDS.tier_owner;
  if (tier === 'corpus') return SOURCE_WORDS.tier_corpus;
  if (tier === 'general') return SOURCE_WORDS.tier_general;
  return SOURCE_WORDS.tier_unknown;
}

function biasPhrase(row) {
  const kinds = row && Array.isArray(row.kinds) ? row.kinds : [];
  let w = kinds.indexOf('stated') !== -1 ? SOURCE_WORDS.bias_stated
    : kinds.length > 0 && kinds.every((k) => k === 'inferred_from_mechanism') ? SOURCE_WORDS.bias_inferred
      : SOURCE_WORDS.bias_unknown;
  if (row && row.review_status === 'confirmed') w = w.replace(SOURCE_WORDS.not_reviewed, '');
  return w;
}

// A claim (Section 13): a proposed claim always carries "not yet reviewed". Owner tier on a claim that is not
// confirmed reads "from the PwS method notes" (the SKILL.md voice phrase), so it never claims more than was
// reviewed. ASSUMED: the r5 Section 16 table gives no separate claim-tier rows.
function claimPhrase(claim) {
  const c = claim || {};
  const confirmed = c.reviewStatus === 'confirmed' || c.review_status === 'confirmed';
  let w;
  if (c.provenance_tier === 'owner' && !confirmed) w = SOURCE_WORDS.tier_owner_notes;
  else w = tierPhrase(c.provenance_tier);
  if (!confirmed) w += SOURCE_WORDS.not_reviewed;
  if (c.holds_by === 'measured') w += SOURCE_WORDS.holds_measured;
  else if (c.holds_by === 'advice') w += SOURCE_WORDS.holds_advice;
  else if (c.holds_by === 'code') w += SOURCE_WORDS.holds_code;
  return w;
}

/**
 * sourceWords(input) -> the phrase. input is one of:
 *   { kind: 'recipe', status }  { kind: 'method', tier }  { kind: 'bias', row }  { kind: 'claim', claim }
 */
function sourceWords(input) {
  const i = input || {};
  if (i.kind === 'recipe') return i.status === 'approved' ? SOURCE_WORDS.recipe_approved : SOURCE_WORDS.recipe_other;
  if (i.kind === 'method') return tierPhrase(i.tier);
  if (i.kind === 'bias') return biasPhrase(i.row);
  if (i.kind === 'claim') return claimPhrase(i.claim);
  return SOURCE_WORDS.tier_unknown;
}

// ---- 11.6: the line composer --------------------------------------------------------------------------------
function fill(template, values) {
  return template.replace(/\{([a-z_]+)\}/g, (m, k) => (hasOwn(values, k) ? String(values[k]) : m));
}
const withStop = (s) => (/[.!?]$/.test(s) ? s : s + '.');
const noStop = (s) => s.replace(/[.!?]+$/, '');

/**
 * composeSayLines({ view, kind, status, recipe, shownStep, steps, framework, watchRows, counterRows, claim })
 *   -> string[]. Pure templates over values that already passed checkTheoText.
 *   recipe: { title, status } | null   shownStep / steps[]: { number, title, methods: [{ name, tier }] }
 *   watchRows: [{ warning_sign, avoidance, row }] (the first is the watch line; full view adds up to 2 more)
 *   counterRows: [{ bias, row }]   claim: { text, claim, truncated } | null
 */
function composeSayLines(args) {
  const a = args || {};
  if (a.status === 'unavailable') return [SAY_TEMPLATES.not_read];
  if (a.status === 'unknown_name') return [SAY_TEMPLATES.unknown_name];
  if (a.status === 'no_pin') return [SAY_TEMPLATES.no_pin];
  const full = a.view === 'full';
  const lines = [];
  const recipe = a.recipe || null;
  if (recipe) {
    const words = sourceWords({ kind: 'recipe', status: recipe.status });
    if (a.kind === 'framework' && typeof a.framework === 'string' && a.shownStep) {
      lines.push(fill(SAY_TEMPLATES.recipe_ref, { framework: a.framework, n: a.shownStep.number, title: noStop(recipe.title), words }));
    } else if (a.kind === 'recipe_offer') {
      lines.push(fill(SAY_TEMPLATES.recipe, { title: noStop(recipe.title), words }));
    }
  }
  // 2026-12-13 compact shape (owner: "walls of text"). One line per step: its methods in brackets on the next
  // step view, the bare title on the full view. The full view then gives one Sources line (method names grouped
  // by source words, in first-seen order) and one warning. Extra warnings and counter lines
  // are no longer said.
  const methodsOf = (s) => (Array.isArray(s.methods) ? s.methods : []);
  const stepLine = (s) => {
    const ms = methodsOf(s);
    const methods = ms.length === 0 ? SAY_TEMPLATES.practice
      : ms.map((m) => fill(SAY_TEMPLATES.method, { name: m.name, words: sourceWords({ kind: 'method', tier: m.tier }) })).join('; ');
    return fill(SAY_TEMPLATES.step, { n: s.number, title: noStop(s.title), methods });
  };
  if (full && Array.isArray(a.steps)) {
    const groups = new Map();
    for (const s of a.steps) {
      lines.push(fill(SAY_TEMPLATES.step_title, { n: s.number, title: noStop(s.title) }));
      for (const m of methodsOf(s)) {
        const w = sourceWords({ kind: 'method', tier: m.tier });
        if (!groups.has(w)) groups.set(w, []);
        if (groups.get(w).indexOf(m.name) === -1) groups.get(w).push(m.name);
      }
    }
    if (groups.size > 0) {
      const list = [...groups.entries()].map(([w, names]) => fill(SAY_TEMPLATES.source_group, { names: names.join(', '), words: w })).join('; ');
      lines.push(fill(SAY_TEMPLATES.sources, { list }));
    }
  } else if (a.shownStep) {
    lines.push(stepLine(a.shownStep));
  }
  const watch = Array.isArray(a.watchRows) ? a.watchRows : [];
  if (watch.length > 0) lines.push(biasLine(watch[0]));
  // OR-412-7 (owner, 2026-12-15) replaces the 2026-12-13 CTO rule that said no claim here: at most one sourced claim
  // line, after the warning line. The claim is read on the full view only (lib/brain/method-context-reader.cjs), so
  // the line appears there; it never carries a score, rank, count or confidence (design rule 8).
  if (a.claim) lines.push(claimLine(a.claim));
  return lines;
}

// 412-06: one optional part of a 412 line. The value passes checkTheoText under its own cap (dropped whole when
// over), else the part is empty. The template comes from theo-additive-keys.cjs (design rule 10).
function linePart(template, slot, field, value, shape) {
  const t = checkTheoText(field, value);
  if (!t.ok) return '';
  return fill(template, { [slot]: shape ? shape(t.value) : t.value });
}

/**
 * biasLine({ warning_sign, avoidance, row }) -> BIAS_LINE. The prefix is today's watch line; Theo's how follows when
 * it passes, else Theo's quote. With neither the line is byte-identical to the 2026-12-13 watch line.
 */
function biasLine(w) {
  const row = isObj(w.row) ? w.row : {};
  const how = linePart(keys.BIAS_LINE_PARTS.how, 'how', 'how', row.how, noStop);
  const quote = how ? '' : linePart(keys.BIAS_LINE_PARTS.quote, 'quote', 'quote', row.quote);
  return fill(keys.BIAS_LINE, {
    warning_sign: withStop(w.warning_sign), avoidance: noStop(w.avoidance), words: sourceWords({ kind: 'bias', row: w.row }),
    how, quote,
  });
}

/**
 * claimLine({ text, claim }) -> CLAIM_LINE. {claim} is the checked claim text; {source_tag} the claim source words;
 * {source_kind} the words of the first anchorLabel in SOURCE_KIND_WORDS, else unknown. held_by, conditions,
 * counter_conditions and contested_by add their part only when Theo filled them. Ids, quotes and numbers are not
 * read here.
 */
function claimLine(pick) {
  const c = isObj(pick.claim) ? pick.claim : {};
  const an = isObj(c.anatomy) ? c.anatomy : {};
  const kinds = keys.SOURCE_KIND_WORDS;
  const first = (Array.isArray(c.anchors) ? c.anchors : [])
    .map((x) => (isObj(x) && typeof x.anchorLabel === 'string' ? x.anchorLabel : null))
    .find((label) => label && label !== 'unknown' && hasOwn(kinds, label));
  const P = keys.CLAIM_LINE_PARTS;
  return fill(keys.CLAIM_LINE, {
    claim: pick.text,
    source_tag: sourceWords({ kind: 'claim', claim: c }),
    source_kind: first ? kinds[first] : kinds.unknown,
    held: linePart(P.held, 'held_by', 'held_by', c.held_by),
    holds: linePart(P.holds, 'holds_when', 'holds_when', an.conditions),
    not_holds: linePart(P.not_holds, 'not_when', 'not_when', an.counter_conditions),
    contested: linePart(P.contested, 'contested_by', 'contested_by', an.contested_by),
  });
}

// ---- 11.2: the one warning ----------------------------------------------------------------------------------
const fold = (s) => String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim();
const audienceRank = (a) => (a === 'human' || a === 'both' ? 0 : a === 'machine' ? 1 : 2);

/**
 * rankWatchRows(vulnerabilities, shownStep) -> [{ warning_sign, avoidance, row }] in rule 11.2 order.
 * (1) keep rows whose first warning sign and first avoidance pass 11.3; (2) the bias name occurs in the shown
 * step's bias_countered text (case-folded, whitespace collapsed, plain substring); (3) review_status confirmed;
 * (4) kinds holds stated; (5) audience human or both before machine; (6) Theo's order. step_refs are not read.
 * Also returns the 11.3 refusals so the caller can record shape_refused.
 */
function rankWatchRows(vulnerabilities, shownStep) {
  const countered = fold(shownStep && shownStep.bias_countered);
  const rows = [];
  let refused = false;
  (Array.isArray(vulnerabilities) ? vulnerabilities : []).forEach((row, idx) => {
    if (!isObj(row)) return;
    const ws = checkTheoText('warning_sign', Array.isArray(row.warning_signs) ? row.warning_signs[0] : null);
    const av = checkTheoText('avoidance', Array.isArray(row.avoidances) ? row.avoidances[0] : null);
    if (ws.reason === 'shape_refused' || av.reason === 'shape_refused') refused = true;
    if (!ws.ok || !av.ok) return;
    const name = fold(row.bias);
    rows.push({
      warning_sign: ws.value, avoidance: av.value, row,
      k2: name.length > 0 && countered.indexOf(name) !== -1 ? 0 : 1,
      k3: row.review_status === 'confirmed' ? 0 : 1,
      k4: Array.isArray(row.kinds) && row.kinds.indexOf('stated') !== -1 ? 0 : 1,
      k5: audienceRank(row.audience),
      idx,
    });
  });
  rows.sort((a, b) => (a.k2 - b.k2) || (a.k3 - b.k3) || (a.k4 - b.k4) || (a.k5 - b.k5) || (a.idx - b.idx));
  const out = rows.map((r) => ({ warning_sign: r.warning_sign, avoidance: r.avoidance, row: r.row }));
  Object.defineProperty(out, 'refused', { value: refused, enumerable: false });
  return out;
}

// ---- Section 13: the one claim ------------------------------------------------------------------------------
/** pickClaim(claimsData) -> { text, claim, truncated } | null (confirmed first, then highest confidence, then id). */
function pickClaim(claimsData) {
  const list = claimsData && Array.isArray(claimsData.claims) ? claimsData.claims : [];
  const rows = [];
  let refused = false;
  for (const raw of list) {
    if (!isObj(raw) || !isObj(raw.anatomy)) continue;
    const c = Object.assign({ claimId: raw.claimId, reviewStatus: raw.reviewStatus },
      keys.pickNamedKeys(raw, keys.THEO_CLAIM_ADDITIVE_KEYS), { anatomy: keys.pickNamedKeys(raw.anatomy, keys.THEO_ANATOMY_KEYS) });
    const t = checkTheoText('claim_text', c.anatomy.claim_text);
    if (t.reason === 'shape_refused') refused = true;
    if (!t.ok) continue;
    rows.push({ text: t.value, claim: c,
      conf: Number.isFinite(c.anatomy.confidence) ? c.anatomy.confidence : -Infinity,
      confirmed: c.reviewStatus === 'confirmed' ? 0 : 1, id: String(c.claimId || '') });
  }
  rows.sort((a, b) => (a.confirmed - b.confirmed) || (b.conf - a.conf) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const pick = rows.length > 0 ? { text: rows[0].text, claim: rows[0].claim, truncated: claimsData.truncated === true } : null;
  return { pick, refused };
}

// ---- D7: which how_to text ----------------------------------------------------------------------------------
const _processNote = { frameworkViewSent: false };

/**
 * howToFor({ kind, view, methodView, note, branch }) -> HOW_TO or HOW_TO_SHORT (branch Y unless branch 'N').
 * The full text on every recipe_offer, every full view, every reply to a method_view, and the first framework
 * view of the process (note.frameworkViewSent false; it is then set). The short text on every later framework
 * view. `note` defaults to one module object per process.
 */
function howToFor(args) {
  const a = args || {};
  const texts = a.branch === 'N' ? HOW_TO_TEXTS.N : HOW_TO_TEXTS.Y;
  const note = isObj(a.note) ? a.note : _processNote;
  if (a.kind === 'recipe_offer' || a.view === 'full' || a.methodView) return texts.full;
  if (note.frameworkViewSent !== true) {
    note.frameworkViewSent = true;
    return texts.full;
  }
  return texts.short;
}
function _resetProcessNote() { _processNote.frameworkViewSent = false; }

// ---- 11.1: the method_context object ------------------------------------------------------------------------
function pushMissing(missing, part, reason) {
  if (!missing.some((m) => m.part === part && m.reason === reason)) missing.push({ part, reason });
}

function knownReasons() {
  try {
    return require('./framework-recipe/steps.cjs').OWN_TEXT_REASONS.map((r) => r.reason);
  } catch (_e) {
    return [];
  }
}

function normalizeVariantKey(problemType, variants) {
  if (typeof problemType !== 'string' || !isObj(variants)) return null;
  const want = problemType.toLowerCase().replace(/[^a-z]/g, '');
  if (want.length === 0) return null;
  for (const k of Object.keys(variants)) if (k.toLowerCase().replace(/[^a-z]/g, '') === want) return k;
  return null;
}

// One Theo step -> { view, sayStep } or null when its title does not pass (the step is dropped).
function narrowStep(s, opts, missing) {
  if (!isObj(s) || !Number.isInteger(s.step_index)) return null;
  const title = checkTheoText('title', s.title);
  if (!title.ok) {
    pushMissing(missing, 'recipe', title.reason === 'shape_refused' ? 'shape_refused' : 'no_steps_in_canon');
    return null;
  }
  const exp = checkTheoText('expected_output', s.expected_output);
  if (exp.reason === 'shape_refused') pushMissing(missing, 'recipe', 'shape_refused');
  const view = { number: s.step_index + 1, title: title.value, expected_output: exp.ok ? exp.value : null };
  if (opts.problemTypeSource === 'signal') {
    const k = normalizeVariantKey(opts.problemType, s.variants);
    if (k) {
      const v = checkTheoText('variant', s.variants[k]);
      if (v.ok) view.variant = v.value;
      else if (v.reason === 'shape_refused') pushMissing(missing, 'recipe', 'shape_refused');
    }
  }
  const fws = (Array.isArray(s.frameworks) ? s.frameworks : []).filter(isObj).map((f) => keys.pickNamedKeys(f, STEP_METHOD_KEYS))
    .sort((a, b) => (Number.isFinite(a.position) ? a.position : Infinity) - (Number.isFinite(b.position) ? b.position : Infinity));
  const methods = [];
  for (const f of fws) {
    const n = checkTheoText('framework', f.name);
    if (n.reason === 'shape_refused') pushMissing(missing, 'recipe', 'shape_refused');
    if (n.ok) methods.push({ name: n.value, tier: f.provenance_tier });
  }
  view.practice_step = fws.length === 0;
  view.methods = methods.map((m) => m.name);
  return { view, sayStep: { number: view.number, title: view.title, methods }, raw: s };
}

function orderKeys(obj, keys) {
  const out = {};
  for (const k of keys) if (hasOwn(obj, k)) out[k] = obj[k];
  return out;
}

function readOfferSay(offer, full, stepCount, missing, title) {
  if (!isObj(offer)) return null;
  const named = orderKeys(offer, keys.THEO_RECIPE_OFFER_KEYS);
  if (named.contract !== 'recipe-offer@2') return null;
  const turn = full ? named.turn2 : named.turn1;
  const turnNamed = isObj(turn) ? orderKeys(turn, keys.THEO_RECIPE_OFFER_TURN_KEYS) : {};
  const say = isObj(turn) ? turnNamed.say : null;
  const refuse = () => {
    pushMissing(missing, 'recipe', 'shape_refused');
    return null;
  };
  if (!Array.isArray(say) || say.length === 0 || say.length > (full ? stepCount + 3 : 3)) return refuse();
  const lines = [];
  for (const line of say) {
    const checked = checkTheoText('say', line);
    if (!checked.ok || /[\u2013\u2014]/u.test(checked.value)) return refuse();
    if (checked.value.length > MAX_OFFER_LINE_LENGTH) return null;
    lines.push(checked.value);
  }
  if (!full && !lines[0].startsWith("Theo's ")) return refuse();
  // The offer must belong to the recipe shown: its first line names this recipe's checked title.
  if (typeof title !== 'string' || !lines[0].startsWith("Theo's " + noStop(title) + ' recipe')) return refuse();
  // JOBK-19 (D-06): Theo's next_move_line follows the say lines word for word, with the same checks as a say line.
  // The say-count guard above counts say lines only. A failing next_move_line is dropped alone; the say lines stay.
  let next = null;
  const nm = turnNamed.next_move_line;
  if (nm !== undefined && nm !== null) {
    const checked = checkTheoText('say', nm);
    if (checked.ok && !/[\u2013\u2014]/u.test(checked.value) && checked.value.length <= MAX_OFFER_LINE_LENGTH) next = checked.value;
    else pushMissing(missing, 'recipe', NEXT_MOVE_REFUSED);
  }
  return { lines, next };
}

/**
 * buildMethodContext({ view, kind, recipe, biases, claim, target, problemType, problemTypeSource, missing, status,
 *                      otherOptions, choices, methodView, note, branch, howTo }) -> MethodContext
 *   recipe: method_recipe recipes[0] or null; biases: the method_biases answer or null; claim: the method_claims
 *   answer or null (full view only); target: selectMethodTarget result; otherOptions: otherOptionsFor result.
 * Reader status is updated when narrowing removes the material it described.
 */
function buildMethodContext(args) {
  const a = args || {};
  const view = VIEWS.indexOf(a.view) !== -1 ? a.view : 'next_step';
  const status = STATUSES.indexOf(a.status) !== -1 ? a.status : 'unavailable';
  const target = isObj(a.target) ? a.target : {};
  const kind = KINDS.indexOf(a.kind) !== -1 ? a.kind : (KINDS.indexOf(target.kind) !== -1 ? target.kind : 'framework');
  const full = view === 'full';
  const reasons = knownReasons();
  const missing = [];
  for (const m of Array.isArray(a.missing) ? a.missing : []) {
    if (isObj(m) && MISSING_PARTS.indexOf(m.part) !== -1 && (reasons.length === 0 || reasons.indexOf(m.reason) !== -1)) pushMissing(missing, m.part, m.reason);
  }
  const how = typeof a.howTo === 'string' ? a.howTo : howToFor({ kind, view, methodView: a.methodView, note: a.note, branch: a.branch });
  let framework = null;
  if (kind === 'framework' && typeof target.framework === 'string') {
    const f = checkTheoText('framework', target.framework);
    framework = f.ok ? f.value : null;
  }

  const cap = full ? CAPS.full : (how === HOW_TO_TEXTS.Y.short || how === HOW_TO_TEXTS.N.short ? CAPS.next_step_short : CAPS.next_step);
  const mc = { view, status, kind, framework, recipe: null, other_options: [], missing };
  const unavailable = () => {
    const out = {
      view, status: 'unavailable', kind, framework: null, recipe: null, other_options: [], missing,
      say: composeSayLines({ status: 'unavailable' }), how_to: how,
    };
    if (measureBytes(out) > cap) out.how_to = howToFor({ kind, view, methodView: true, branch: a.branch });
    if (measureBytes(out) > cap) out.missing = [];
    return out;
  };
  if (status === 'unavailable' || status === 'unknown_name' || status === 'no_pin') {
    if (status === 'unknown_name') mc.choices = (Array.isArray(a.choices) ? a.choices : []).filter((c) => typeof c === 'string');
    mc.say = composeSayLines({ status });
    mc.how_to = how;
    const out = orderKeys(mc, METHOD_CONTEXT_KEYS);
    return measureBytes(out) <= cap ? out : unavailable();
  }

  // The recipe and its shown step.
  let sayRecipe = null;
  let shown = null;
  let sayAll = null;
  // Named keys only (theo-additive-keys.cjs): a key Theo sends that no table names is never read.
  const r = isObj(a.recipe) ? keys.pickNamedKeys(a.recipe, keys.THEO_RECIPE_KEYS.concat(['steps'])) : null;
  if (r) {
    const title = checkTheoText('title', r.title);
    const steps = (Array.isArray(r.steps) ? r.steps : []).filter(isObj).map((x) => keys.pickNamedKeys(x, keys.THEO_RECIPE_STEP_KEYS))
      .filter((x) => Number.isInteger(x.step_index)).sort((x, y) => x.step_index - y.step_index);
    if (!title.ok) {
      pushMissing(missing, 'recipe', title.reason === 'shape_refused' ? 'shape_refused' : 'no_steps_in_canon');
    } else {
      let shownRaw = null;
      if (kind === 'recipe_offer') shownRaw = steps.find((s) => s.step_index === 0) || null;
      else if (framework) shownRaw = steps.find((s) => Array.isArray(s.frameworks) && s.frameworks.some((f) => isObj(f) && f.name === target.framework)) || null;
      const opts = { problemType: a.problemType, problemTypeSource: a.problemTypeSource };
      shown = shownRaw ? narrowStep(shownRaw, opts, missing) : null;
      if (!shown) {
        pushMissing(missing, 'recipe', 'no_steps_in_canon');
      } else {
        const rv = { title: title.value };
        if (kind === 'recipe_offer' || full) {
          const p = checkTheoText('purpose', r.purpose);
          if (p.reason === 'shape_refused') pushMissing(missing, 'recipe', 'shape_refused');
          rv.purpose = p.ok ? p.value : null;
        }
        rv.chain_complete = r.chain_complete === true;
        rv.has_more = steps.some((s) => s.step_index > shownRaw.step_index);
        rv.step = shown.view;
        if (full) {
          const all = steps.map((s) => (s === shownRaw ? shown : narrowStep(s, opts, missing))).filter(Boolean);
          rv.steps = all.map((x) => x.view);
          sayAll = all.map((x) => x.sayStep);
        }
        mc.recipe = orderKeys(rv, RECIPE_VIEW_KEYS);
        sayRecipe = { title: title.value, status: r.status };
        if (kind === 'recipe_offer') framework = shown.sayStep.methods.length > 0 ? shown.sayStep.methods[0].name : null;
      }
    }
  }
  mc.framework = framework;
  mc.other_options = (Array.isArray(a.otherOptions) ? a.otherOptions : []).filter(isObj).slice(0, MAX_OTHER_OPTIONS)
    .map((o) => orderKeys(o, OPTION_KEYS));

  // The warning rows, the counters and the claim.
  const biasMethod = isObj(a.biases) && (a.biases.resolved_framework || a.biases.framework || a.biasesName);
  const claimMethod = isObj(a.claim) && ((a.claim.resolvedMethod && a.claim.resolvedMethod.name) || a.claim.method || a.claimsName);
  const fitsMethod = (part, learnedName, requestedName) => {
    if (kind !== 'recipe_offer' && !learnedName && !requestedName) return true;
    if (framework && (!learnedName || fold(learnedName) === fold(framework)) &&
        (!requestedName || fold(requestedName) === fold(framework))) return true;
    pushMissing(missing, part, 'shape_refused');
    return false;
  };
  const b = isObj(a.biases) && fitsMethod('biases', biasMethod, a.biasesName) ? {
    vulnerabilities: (Array.isArray(a.biases.vulnerabilities) ? a.biases.vulnerabilities : []).filter(isObj).map((x) => keys.pickNamedKeys(x, keys.THEO_BIAS_ROW_KEYS)),
    targets: (Array.isArray(a.biases.targets) ? a.biases.targets : []).filter(isObj).map((x) => keys.pickNamedKeys(x, keys.THEO_BIAS_ROW_KEYS)),
  } : null;
  let watchRows = [];
  let counterRows = [];
  if (b) {
    watchRows = rankWatchRows(b.vulnerabilities, shown ? shown.raw : null);
    if (watchRows.refused) pushMissing(missing, 'biases', 'shape_refused');
    if (full) {
      for (const t of (Array.isArray(b.targets) ? b.targets : []).filter(isObj)) {
        if (counterRows.length >= MAX_COUNTERS) break;
        const n = checkTheoText('bias', t.bias);
        if (n.reason === 'shape_refused') pushMissing(missing, 'biases', 'shape_refused');
        if (n.ok) counterRows.push({ bias: n.value, row: t });
      }
    }
  }
  let claim = null;
  if (full && isObj(a.claim) && fitsMethod('claims', claimMethod, a.claimsName)) {
    const c = pickClaim(a.claim);
    if (c.refused) pushMissing(missing, 'claims', 'shape_refused');
    claim = c.pick;
  }

  const resolvedStatus = () => {
    const survived = { recipe: mc.recipe, biases: watchRows.length || counterRows.length, claims: claim };
    return status === 'served' && missing.some(({ part }) => !survived[part]) ? 'partial' : status;
  };
  mc.how_to = how;
  const offerMissing = [];
  if (kind === 'recipe_offer' && mc.recipe && hasOwn(a.recipe, 'offer')) {
    const read = readOfferSay(a.recipe.offer, full, full ? sayAll.length : 0, offerMissing, mc.recipe && mc.recipe.title);
    if (read) {
      // With next_move_line first; when that is over the cap, the say lines alone (next_move_line dropped alone).
      const tries = read.next ? [read.lines.concat([read.next]), read.lines] : [read.lines];
      // Theo's say lines win over the refusal record: when the record does not fit, the lines go without it (the
      // rule of the local fallback below; Codex 412-06 round 1 M2).
      for (const say of tries) {
        const offeredMissing = missing.slice();
        for (const { part, reason } of offerMissing) pushMissing(offeredMissing, part, reason);
        if (say === read.lines && read.next) pushMissing(offeredMissing, 'recipe', NEXT_MOVE_REFUSED);
        const offered = orderKeys({ ...mc, missing: offeredMissing, status: resolvedStatus(), say }, METHOD_CONTEXT_KEYS);
        if (measureBytes(offered) <= cap) return offered;
        const bare = orderKeys({ ...mc, missing: missing.slice(), status: resolvedStatus(), say }, METHOD_CONTEXT_KEYS);
        if (measureBytes(bare) <= cap) return bare;
      }
    }
    // The local composer does not speak Theo's offer, so a next_move_line refusal does not apply to it.
    for (let i = offerMissing.length - 1; i >= 0; i -= 1) if (offerMissing[i].reason === NEXT_MOVE_REFUSED) offerMissing.splice(i, 1);
  }

  const compose = () => composeSayLines({
    view, kind, status: mc.status, recipe: sayRecipe, shownStep: shown ? shown.sayStep : null, steps: sayAll,
    framework, watchRows, counterRows, claim,
  });
  mc.say = compose();
  let out = orderKeys(mc, METHOD_CONTEXT_KEYS);

  // 11.4: caps and the drop order. The recipe, step, method and watch lines and how_to are never cut.
  const refresh = () => { mc.say = compose(); out = orderKeys(mc, METHOD_CONTEXT_KEYS); };
  const drops = [];
  if (!full) {
    drops.push(() => { if (mc.other_options.length === 0) return false; mc.other_options = mc.other_options.slice(0, -1); return true; });
    drops.push(() => { if (mc.other_options.length === 0) return false; mc.other_options = []; return true; });
    drops.push(() => { if (!mc.recipe || !hasOwn(mc.recipe.step, 'variant')) return false; delete mc.recipe.step.variant; return true; });
    drops.push(() => { if (!mc.recipe || mc.recipe.step.expected_output === null) return false; mc.recipe.step.expected_output = null; return true; });
  } else {
    drops.push(() => { if (!claim) return false; claim = null; return true; });
    drops.push(() => { if (counterRows.length === 0) return false; counterRows = []; return true; });
    drops.push(() => { if (watchRows.length <= 1) return false; watchRows = watchRows.slice(0, 1); return true; });
    drops.push(() => {
      if (!mc.recipe) return false;
      let hit = false;
      for (const s of [mc.recipe.step].concat(mc.recipe.steps || [])) if (hasOwn(s, 'variant')) { delete s.variant; hit = true; }
      return hit;
    });
    drops.push(() => {
      if (!mc.recipe || !Array.isArray(mc.recipe.steps)) return false;
      let hit = false;
      for (const s of mc.recipe.steps) if (s.number > mc.recipe.step.number && s.expected_output !== null) { s.expected_output = null; hit = true; }
      return hit;
    });
  }
  for (const drop of drops) {
    if (measureBytes(out) <= cap) break;
    if (drop()) refresh();
  }
  if (out.say.length === 0) return unavailable();
  const finalStatus = resolvedStatus();
  if (mc.status !== finalStatus) {
    mc.status = finalStatus;
    refresh();
  }
  if (measureBytes(out) > cap) return unavailable();
  if (offerMissing.length > 0) {
    const withReason = { ...out, missing: missing.slice() };
    for (const { part, reason } of offerMissing) pushMissing(withReason.missing, part, reason);
    if (measureBytes(withReason) <= cap) return withReason;
  }
  return out;
}

module.exports = {
  HOW_TO,
  HOW_TO_SHORT,
  HOW_TO_TEXTS,
  SOURCE_WORDS,
  SAY_TEMPLATES,
  CAPS,
  CANARY_RE,
  METHOD_CONTEXT_KEYS,
  RECIPE_VIEW_KEYS,
  STEP_VIEW_KEYS,
  OPTION_KEYS,
  DEFAULT_PIN_PATH,
  loadPin,
  matchRecipes,
  recipeRefFor,
  selectMethodTarget,
  otherOptionsFor,
  checkTheoText,
  measureBytes,
  sourceWords,
  composeSayLines,
  rankWatchRows,
  pickClaim,
  howToFor,
  buildMethodContext,
  _orderTheoSteps,
  _resetPinCache,
  _resetProcessNote,
};
