'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 409 (409-DESIGN.md r5, Sections 7, 9, 11, 12): the method_context reader.
 * layer: graph
 *
 * P5 fills methodContextForAsk (the brain_ask path of scripts/mindrian-brain-mcp-client.cjs). methodContextForPull
 * stays the P4 skeleton until P6b (the suggest_next path): it resolves to null, so suggest_next stays byte-identical.
 *
 * Rules:
 *   - This file calls no availability guard (tests/test-252-guard-census.cjs census.1); the brain-client readers
 *     handle availability.
 *   - Callers outside lib/brain reach it through the lazy re-exports of lib/brain/chain-recommender.cjs (the
 *     classified ROUTE seam) or, from scripts/, by a direct require.
 *   - Wire bounds (Section 9): each method read aborts its tools/call 8,000 ms after it starts, with zero retries
 *     (lib/core/brain-client.cjs readers). This file races all reads of one call against ONE wait: 1,500 ms, or
 *     3,000 ms for a method_view with depth full. The wait never aborts a read: a late clean answer still fills the
 *     cache for the next turn.
 *   - Only names leave this machine: a pinned recipe id or a canonical framework name (Part 8). The method_view
 *     name is resolved here against the pin and data/framework-names.json with no wire call; an unknown name sends
 *     nothing.
 *
 * methodContextForPull({ roomDir, goalJob, chainOffer, deps }) -> Promise<MethodContext|null>
 * methodContextForAsk({ envelope, roomDir, methodView, deps }) -> Promise<MethodContext|null>
 *   deps (all optional, for tests): { brainClient, pin, now, waitMs, goalJobId }. pin null means "absent".
 */

const fs = require('fs');
const path = require('path');

const WAIT_MS = 1500;
const FULL_WAIT_MS = 3000;
const FRAMEWORK_NAMES_PATH = path.join(__dirname, '..', '..', 'data', 'framework-names.json');

const hasOwn = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const fold = (s) => String(s).replace(/\s+/g, ' ').trim().toLowerCase();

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
 * readParts({ recipeId, biasesName, claimsName, waitMs, d }) -> [{ part, result }]
 * The reads one view needs, raced together under one wait.
 */
async function readParts(a) {
  const bc = brainClientOf(a.d);
  const plan = [];
  if (typeof a.recipeId === 'string') plan.push({ part: 'recipe', fn: () => bc.methodRecipe({ recipe_id: a.recipeId }) });
  if (typeof a.biasesName === 'string') plan.push({ part: 'biases', fn: () => bc.methodBiases(a.biasesName) });
  if (typeof a.claimsName === 'string') plan.push({ part: 'claims', fn: () => bc.methodClaims(a.claimsName) });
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
  const names = options.map((o) => (isObj(o) ? o.framework : null)).filter((n) => typeof n === 'string' && n.length > 0);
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
  return m.buildMethodContext({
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
    ? pin.recipes.find((r) => isObj(r) && typeof r.title === 'string' && fold(r.title) === fold(name)) || null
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
    missing: missingOf(parts),
    otherOptions: [],
    problemType: g.problem_type,
    problemTypeSource: g.problem_type_source,
  }));
}

function methodContextForPull(_args) {
  return Promise.resolve(null);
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
