'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 409 (409-DESIGN.md r5, Sections 7, 9, 11, 12): the method_context reader.
 * layer: graph
 *
 * P5 fills methodContextForAsk (the brain_ask path of scripts/mindrian-brain-mcp-client.cjs). P6b fills
 * methodContextForPull (the suggest_next path, Section 8: the recipe offer, else the framework view).
 *
 * Rules:
 *   - This file calls no availability guard (tests/test-252-guard-census.cjs census.1); the brain-client readers
 *     handle availability.
 *   - Callers outside lib/brain reach it through the lazy re-exports of lib/brain/chain-recommender.cjs (the
 *     classified ROUTE seam) or, from scripts/, by a direct require.
 *   - Wire bounds (Section 9): each method read aborts its tools/call 8,000 ms after it starts, with zero retries
 *     (lib/core/brain-client.cjs readers). This file races all reads of one call against ONE wait of 3,000 ms (P8
 *     2026-12-12, owner card: was 1,500 ms; hosted method_biases measured p90 1.6 s, max 2.4 s). The wait never aborts a read: a late clean answer still fills the
 *     cache for the next turn.
 *   - Only names leave this machine: a pinned recipe id or a canonical framework name (Part 8). The method_view
 *     name is resolved here against the pin and data/framework-names.json with no wire call; an unknown name sends
 *     nothing.
 *
 * methodContextForPull({ roomDir, goalJob, chainOffer, deps }) -> Promise<MethodContext|null>
 * methodContextForAsk({ envelope, roomDir, methodView, deps }) -> Promise<MethodContext|null>
 *   deps (all optional, for tests): { brainClient, pin, offers, now, waitMs, goalJobId }. pin null means "absent".
 */

const fs = require('fs');
const path = require('path');

const WAIT_MS = 3000; // P8 2026-12-12 owner card: 1,500 ms dropped the framework view on cold reads (live run 6 step 8)
const FULL_WAIT_MS = 3000;
const FRAMEWORK_NAMES_PATH = path.join(__dirname, '..', '..', 'data', 'framework-names.json');

const hasOwn = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const fold = (s) => String(s).replace(/\s+/g, ' ').trim().toLowerCase();
// P8 2026-12-12 (live run 9 step 9): a recipe name also matches with hyphens or underscores for spaces, and its pinned
// recipe_id, so 'decision-audit' finds 'Decision audit' in one call. Local to the pin; nothing is sent.
const slugFold = (s) => fold(String(s).replace(/[-_]+/g, ' '));

function ctx() {
  return require('../core/theo-method-context.cjs');
}

function brainClientOf(d) {
  return d && d.brainClient ? d.brainClient : require('../core/brain-client.cjs');
}

function pinOf(d) {
  if (hasOwn(d, 'pin')) return d.pin || null;
  try {
    return ctx().loadPin();
  } catch (_e) {
    return null;
  }
}

// The goal job of an owned room (the recipe preference of recipeRefFor). Local read only; never throws.
function goalJobIdOf(roomDir, d) {
  if (hasOwn(d, 'goalJobId')) return typeof d.goalJobId === 'string' ? d.goalJobId : null;
  if (typeof roomDir !== 'string' || roomDir.length === 0) return null;
  try {
    const sel = require('../hmi/jtbd-state.cjs').resolveSelectionJob(roomDir, null);
    return sel && sel.origin === 'goal' && typeof sel.id === 'string' && sel.id.length > 0 ? sel.id : null;
  } catch (_e) {
    return null;
  }
}

// Stored framework names (framework_names, then curated_extras), read once.
let _names;
function frameworkNames() {
  if (_names !== undefined) return _names;
  try {
    const doc = JSON.parse(fs.readFileSync(FRAMEWORK_NAMES_PATH, 'utf8'));
    _names = [].concat(doc.framework_names || [], doc.curated_extras || []).filter((n) => typeof n === 'string' && n.length > 0);
  } catch (_e) {
    _names = [];
  }
  return _names;
}

// Section 12 step 2: an exact member, else a case-folded unique member (its canonical spelling), else null.
function resolveFrameworkName(name) {
  const list = frameworkNames();
  const trimmed = String(name).trim();
  if (list.indexOf(trimmed) !== -1) return trimmed;
  const want = fold(trimmed);
  const hits = Array.from(new Set(list.filter((n) => fold(n) === want)));
  return hits.length === 1 ? hits[0] : null;
}

/**
 * raceReads(reads, waitMs) -> Promise<{status, data}[]>, one entry per read, in order.
 * Every read starts at once. The wait ends at waitMs or when every read is done, whichever comes first. A read
 * that is not done gives theo_timeout; it is not aborted (its own 8,000 ms wire bound ends it). A throw gives
 * call_threw. The timer is unref'd and cleared, so it holds no process open.
 */
function raceReads(reads, waitMs) {
  const results = reads.map(() => null);
  const all = Promise.all(reads.map((fn, i) => Promise.resolve()
    .then(fn)
    .then((r) => (isObj(r) && typeof r.status === 'string' ? r : { status: 'call_threw', data: null }))
    .catch(() => ({ status: 'call_threw', data: null }))
    .then((r) => { results[i] = r; })));
  let timer = null;
  const wait = new Promise((resolve) => {
    timer = setTimeout(resolve, Number.isFinite(waitMs) && waitMs >= 0 ? waitMs : WAIT_MS);
    if (timer && typeof timer.unref === 'function') timer.unref();
  });
  return Promise.race([all, wait]).then(() => {
    clearTimeout(timer);
    return results.map((r) => r || { status: 'theo_timeout', data: null });
  });
}

// Status of the whole context from its parts: served (all), partial (some), unavailable (none).
function partsStatus(parts) {
  const served = parts.filter((p) => p.result.status === 'served').length;
  if (parts.length > 0 && served === parts.length) return 'served';
  if (served > 0) return 'partial';
  return 'unavailable';
}

function missingOf(parts) {
  return parts.filter((p) => p.result.status !== 'served').map((p) => ({ part: p.part, reason: p.result.status }));
}

function firstRecipe(result) {
  const d = result && result.status === 'served' ? result.data : null;
  return isObj(d) && Array.isArray(d.recipes) && isObj(d.recipes[0]) ? d.recipes[0] : null;
}

function servedData(result) {
  return result && result.status === 'served' && isObj(result.data) ? result.data : null;
}

/**
 * readParts({ recipeId, biasesName, claimsName, waitMs, cacheOnly, d }) -> [{ part, result }]
 * The reads one view needs, raced together under one wait.
 */
async function readParts(a) {
  const bc = brainClientOf(a.d);
  // cacheOnly (Section 8 step 8): after a failed offer attempt a cache miss sends nothing and gives not_served.
  const opts = a.cacheOnly === true ? { cacheOnly: true } : undefined;
  const plan = [];
  if (typeof a.recipeId === 'string') plan.push({ part: 'recipe', fn: () => bc.methodRecipe({ recipe_id: a.recipeId }, opts) });
  if (typeof a.biasesName === 'string') plan.push({ part: 'biases', fn: () => bc.methodBiases(a.biasesName, opts) });
  if (typeof a.claimsName === 'string') plan.push({ part: 'claims', fn: () => bc.methodClaims(a.claimsName, opts) });
  if (plan.length === 0) return [];
  const results = await raceReads(plan.map((p) => p.fn), a.waitMs);
  return plan.map((p, i) => ({ part: p.part, result: results[i] }));
}

function partResult(parts, name) {
  const p = parts.find((x) => x.part === name);
  return p ? p.result : null;
}

function groundingOf(envelope) {
  return isObj(envelope) && isObj(envelope.grounding) ? envelope.grounding : {};
}

// ---- brain_ask auto path (Section 12): no method_view, chain_status ok ---------------------------------------
async function autoContext(envelope, roomDir, d) {
  const g = groundingOf(envelope);
  if (g.chain_status !== 'ok') return null;
  const pin = pinOf(d);
  if (!pin) return null; // 11.5: no pin, no framework view; the reply stays byte-identical
  const options = isObj(envelope.next_gate) && Array.isArray(envelope.next_gate.options) ? envelope.next_gate.options : [];
  let names = options.map((o) => (isObj(o) ? o.framework : null)).filter((n) => typeof n === 'string' && n.length > 0);
  // 411 (design 4.4): when a sure meaning pick took the directive, the pick leads the name list.
  // Every other case (a named row, the chain choice) keeps today's list.
  const guided = isObj(envelope.directive) && isObj(envelope.directive.guided) ? envelope.directive.guided : null;
  if (guided && guided.framework_source === 'meaning' && typeof guided.framework === 'string' && guided.framework.length > 0) {
    names = [guided.framework].concat(names.filter((n) => n !== guided.framework));
  }
  const goalJobId = goalJobIdOf(roomDir, d);
  const m = ctx();
  const target = m.selectMethodTarget({ goalJobId, frameworks: names, pin, allowOffer: false });
  if (!target || target.kind !== 'framework') return null;
  const parts = await readParts({
    recipeId: target.recipe_ref ? target.recipe_ref.recipe_id : null,
    biasesName: target.framework,
    waitMs: Number.isFinite(d.waitMs) ? d.waitMs : WAIT_MS,
    d,
  });
  const status = partsStatus(parts);
  if (status !== 'served' && status !== 'partial') return null; // auto-attach only on served or partial
  const context = m.buildMethodContext({
    view: 'next_step',
    status,
    kind: 'framework',
    target,
    recipe: firstRecipe(partResult(parts, 'recipe')),
    biases: servedData(partResult(parts, 'biases')),
    missing: missingOf(parts),
    otherOptions: m.otherOptionsFor(names, pin, goalJobId),
    problemType: g.problem_type,
    problemTypeSource: g.problem_type_source,
  });
  return context.status === 'unavailable' ? null : context;
}

// ---- brain_ask with method_view (Section 12, branch Y): never null -------------------------------------------
async function viewContext(methodView, envelope, roomDir, d) {
  const m = ctx();
  const view = methodView.depth === 'full' ? 'full' : 'next_step';
  const base = { view, methodView: true };
  const name = typeof methodView.name === 'string' ? methodView.name : '';
  const pin = pinOf(d);
  const goalJobId = goalJobIdOf(roomDir, d);
  const g = groundingOf(envelope);

  // Name resolution, no wire call: a pinned recipe title, then a framework name.
  const recipe = pin && Array.isArray(pin.recipes) && name.trim().length > 0
    ? pin.recipes.find((r) => isObj(r) && typeof r.title === 'string' && (fold(r.title) === fold(name) || slugFold(r.title) === slugFold(name) ||
      (typeof r.recipe_id === 'string' && slugFold(r.recipe_id) === slugFold(name)))) || null
    : null;
  let target = null;
  let biasesName = null;
  if (recipe) {
    target = { kind: 'recipe_offer', recipe_id: recipe.recipe_id, job_id: null };
    const first = Array.isArray(recipe.step_frameworks) && Array.isArray(recipe.step_frameworks[0]) ? recipe.step_frameworks[0][0] : null;
    biasesName = typeof first === 'string' && first.length > 0 ? first : null;
  } else {
    const fw = name.trim().length > 0 ? resolveFrameworkName(name) : null;
    if (fw) {
      target = { kind: 'framework', framework: fw, recipe_ref: pin ? m.recipeRefFor(fw, pin, goalJobId) : null };
      biasesName = fw;
    } else if (!pin) {
      return m.buildMethodContext(Object.assign({}, base, { status: 'no_pin', kind: 'framework' }));
    } else {
      const choices = pin.recipes.filter(isObj).map((r) => r.title).filter((t) => typeof t === 'string');
      return m.buildMethodContext(Object.assign({}, base, { status: 'unknown_name', kind: 'framework', choices }));
    }
  }

  const recipeId = target.kind === 'recipe_offer' ? target.recipe_id : (target.recipe_ref ? target.recipe_ref.recipe_id : null);
  const parts = await readParts({
    recipeId,
    biasesName,
    claimsName: view === 'full' ? biasesName : null,
    waitMs: Number.isFinite(d.waitMs) ? d.waitMs : (view === 'full' ? FULL_WAIT_MS : WAIT_MS),
    d,
  });
  const status = partsStatus(parts);
  return m.buildMethodContext(Object.assign({}, base, {
    status,
    kind: target.kind,
    target,
    recipe: firstRecipe(partResult(parts, 'recipe')),
    biases: servedData(partResult(parts, 'biases')),
    claim: servedData(partResult(parts, 'claims')),
    biasesName,
    claimsName: biasesName,
    missing: missingOf(parts),
    otherOptions: [],
    problemType: g.problem_type,
    problemTypeSource: g.problem_type_source,
  }));
}

// ---- suggest_next pull path (Section 8): the recipe offer, else the framework view -----------------------------
function offersOf(d) {
  return d && d.offers ? d.offers : require('../core/theo-recipe-offers.cjs');
}

// The chain's framework names in Theo order (_orderTheoSteps), from a grounded chain_offer only.
function chainNames(chainOffer) {
  if (!isObj(chainOffer) || chainOffer.grounded !== true || !Array.isArray(chainOffer.chain)) return [];
  return ctx()._orderTheoSteps(chainOffer.chain)
    .map((x) => (isObj(x.step) ? x.step.framework : null))
    .filter((n) => typeof n === 'string' && n.length > 0);
}

// Section 8 step 6 (r2 F5): the recipe read is served, its step 1 exists and its live user_jobs hold the goal job.
function liveConfirms(recipe, jobId) {
  if (!isObj(recipe) || !Array.isArray(recipe.steps) || !Array.isArray(recipe.user_jobs)) return false;
  if (recipe.user_jobs.indexOf(jobId) === -1) return false;
  return recipe.steps.some((s) => isObj(s) && s.step_index === 0);
}

async function pullContext(a, d) {
  const pin = pinOf(d);
  if (!pin) return null; // step 2: no pin, no offer and no fallback reads; the reply stays byte-identical
  const m = ctx();
  const roomDir = typeof a.roomDir === 'string' && a.roomDir.length > 0 ? a.roomDir : null;
  const goal = isObj(a.goalJob) && a.goalJob.state === 'set' && typeof a.goalJob.id === 'string' && a.goalJob.id.length > 0
    ? a.goalJob.id : null;
  const waitMs = Number.isFinite(d.waitMs) ? d.waitMs : WAIT_MS;
  let attempted = false;

  // Steps 1, 3 to 7: the recipe offer. P8 (2026-12-12, owner rule OR-A, literal): isOffered answers for the room
  // and job, so after any recipe was offered for the goal job no recipe is offered again; the framework view below
  // and brain_ask method_view still reach every recipe.
  if (roomDir && goal) {
    const offers = offersOf(d);
    const target = m.selectMethodTarget({
      goalJobId: goal,
      frameworks: [],
      pin,
      allowOffer: true,
      isOffered: (recipeId, jobId) => offers.isOffered(roomDir, recipeId, jobId),
    });
    if (target && target.kind === 'recipe_offer') {
      const pinned = pin.recipes.find((r) => isObj(r) && r.recipe_id === target.recipe_id) || null;
      const sf = pinned && Array.isArray(pinned.step_frameworks) && Array.isArray(pinned.step_frameworks[0]) ? pinned.step_frameworks[0] : [];
      const first = typeof sf[0] === 'string' && sf[0].length > 0 ? sf[0] : null;
      attempted = true; // step 5: the fallback below reads only the cache
      const parts = await readParts({ recipeId: target.recipe_id, biasesName: first, waitMs, d });
      const recipe = firstRecipe(partResult(parts, 'recipe'));
      if (liveConfirms(recipe, goal) && recipe.recipe_id === target.recipe_id) {
        const mc = m.buildMethodContext({
          view: 'next_step',
          status: partsStatus(parts),
          kind: 'recipe_offer',
          target,
          recipe,
          biases: servedData(partResult(parts, 'biases')),
          biasesName: first,
          missing: missingOf(parts),
          otherOptions: [],
        });
        const pinnedOffer = isObj(mc) && isObj(mc.recipe)
          ? require('../core/theo-recipe-offers.cjs').recipeForOfferTitle(pin, mc.recipe.title)
          : null;
        if (pinnedOffer && pinnedOffer.recipe_id === target.recipe_id) {
          offers.noteOffered(roomDir, target.recipe_id, goal);
          return mc;
        }
      }
    }
  }

  // Step 8: the framework view of the chain's first framework.
  const names = chainNames(a.chainOffer);
  if (names.length === 0) return null;
  const target = m.selectMethodTarget({ goalJobId: goal, frameworks: names, pin, allowOffer: false });
  if (!target || target.kind !== 'framework') return null;
  const parts = await readParts({
    recipeId: target.recipe_ref ? target.recipe_ref.recipe_id : null,
    biasesName: target.framework,
    waitMs,
    cacheOnly: attempted,
    d,
  });
  const status = partsStatus(parts);
  if (status !== 'served' && status !== 'partial') return null;
  const context = m.buildMethodContext({
    view: 'next_step',
    status,
    kind: 'framework',
    target,
    recipe: firstRecipe(partResult(parts, 'recipe')),
    biases: servedData(partResult(parts, 'biases')),
    missing: missingOf(parts),
    otherOptions: m.otherOptionsFor(names, pin, goal),
  });
  return context.status === 'unavailable' ? null : context;
}

/**
 * methodContextForPull({ roomDir, goalJob, chainOffer, deps }) -> Promise<MethodContext|null>
 * Section 8: the recipe offer for the goal job, else the framework view of the chain's first framework. At most 2
 * method reads per pull; after a failed offer attempt the fallback reads only the cache. Null when nothing is
 * served, so the suggest_next reply stays byte-identical. Never throws.
 * The gate: callers outside lib/brain reach this only through lib/brain/chain-recommender.cjs, which applies the
 * same gate as chainOfferForReach (Phase 405 OR-28: when the chain offer may not reach Theo, nothing is read).
 */
async function methodContextForPull(args) {
  const a = isObj(args) ? args : {};
  const d = isObj(a.deps) ? a.deps : {};
  try {
    return await pullContext(a, d);
  } catch (_e) {
    return null;
  }
}

/**
 * methodContextForAsk({ envelope, roomDir, methodView, deps }) -> Promise<MethodContext|null>
 * Without methodView: the auto path; null unless the chain is ok, the pin is present and a part is served.
 * With methodView ({ name, depth }): always a MethodContext; a failure gives status unavailable with missing.
 * Never throws.
 */
async function methodContextForAsk(args) {
  const a = isObj(args) ? args : {};
  const d = isObj(a.deps) ? a.deps : {};
  const mv = isObj(a.methodView) ? a.methodView : null;
  try {
    if (mv) return await viewContext(mv, a.envelope, a.roomDir, d);
    return await autoContext(a.envelope, a.roomDir, d);
  } catch (_e) {
    if (!mv) return null;
    try {
      return ctx().buildMethodContext({ view: mv.depth === 'full' ? 'full' : 'next_step', status: 'unavailable', methodView: true });
    } catch (_e2) {
      return null;
    }
  }
}

module.exports = {
  methodContextForPull,
  methodContextForAsk,
  WAIT_MS,
  FULL_WAIT_MS,
  _raceReads: raceReads,
  _resolveFrameworkName: resolveFrameworkName,
};
