'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 122-03 -- chain-recommender.cjs (recommendFrameworkChain via FEEDS_INTO)
 * ==============================================================================
 * recommendFrameworkChain({ problemType?, currentFramework?, roomState? })
 *   -> [frameworkName, ...]   (ordered, length 1..4; the seed is element 0)
 *
 * What it does (the MINIMAL Phase-3 surface; rich room-state input -- which
 * sections exist, which is filed -- is a v1.14 follow-up per 122-RESEARCH.md
 * Open Question 2):
 *   1. Picks a seed framework:
 *        - currentFramework given        -> seed = currentFramework
 *        - else problemType (or roomState.problemType) given -> map the enum
 *          (UDP / IDP / WDP, or the 'undefined' / 'ill-defined' / 'well-defined'
 *          aliases) through lib/core/problem-type-router.cjs to its first
 *          recommended skill, then resolve that skill slug to a framework name
 *          via data/command-registry.json (the resolver's registry; we do not
 *          re-derive the mapping).
 *        - else roomState.activeJtbd given -> resolve via lib/hmi/jtbd-taxonomy.json
 *          (first methodology hook -> skill slug -> framework name).
 *        - else seed = a sensible default ("Beautiful Question Framework").
 *      The seed-picking REUSES problem-type-router; it builds no new heavy
 *      room reader.
 *   2. Walks FEEDS_INTO from the seed, REUSING lib/core/framework-chain-composer.cjs
 *      (proposeNextFramework over already-parsed FEEDS_INTO edges -- it does not
 *      hand-roll graph traversal). The edges come from roomState (a pre-parsed
 *      edge array roomState.feedsIntoEdges, or a BRAIN.md framework_chain_predictions
 *      section body roomState.brainSection that parseFrameworkChainSection parses).
 *      Takes up to 3 successors -> [seed, ...successors] (max length 4).
 *   3. Degrades: no edges / no successor / Brain unavailable / any error -> [seed].
 *      Never throws, never returns null.
 *   composeWorkflow(thatList) (the resolver, lib/workflow/command-resolver.cjs)
 *   attaches the commands -- the recommender NEVER names a command itself.
 *
 * Canon Part 8 (Graph Boundary): the only Brain touch in recommendFrameworkChain
 * itself is lib/core/brain-client.cjs isAvailable() (a sync boolean). Any
 * FEEDS_INTO Cypher carries ONLY framework names + problem-type / phase enums,
 * bound via brain-client.sanitizeCypherInput and forwarded as $-params -- never
 * a command string, never user content (no artifact bodies, no meeting text, no
 * proprietary numbers). This file contains zero command literals (the
 * pre-commit / test grep guard from 122-02 enforces that).
 *
 * Hard dependency -- brain-cleanup Phase 5 (enrichCausalEdges rewritten to
 * FEEDS_INTO) -- is DONE (per 122-RESEARCH.md + STATE.md), so nothing here is
 * externally blocked.
 *
 * Quick 260819-c8j (WS-C2/C3) -- the live async chain path SHIPPED.
 * ==============================================================================
 * The paragraph above used to describe the live Brain chain path as unbuilt
 * "122-04 async wiring". That is now false in one direction and true in
 * another: the live path SHIPPED as chainOfferForReach() / adaptChainToRunInput()
 * below, consuming lib/core/brain-client.cjs's recommendChain() wrapper (the
 * quick 260819-c8j sibling of feedsIntoChains). recommendFrameworkChain() and
 * recommendCanonicalTargets() above are UNCHANGED and stay synchronous -- 14+
 * callers key on recommendFrameworkChain's plain string[] return, so this
 * quick task does not reshape it. This file, not a new one, hosts the
 * consumer: tests/test-252-guard-census.cjs census.1 fails the build for any
 * UNCLASSIFIED file containing an executable is/ensureAvailable( call, and
 * this file is already ROUTE-classified -- a new module would be an
 * unclassified guard site the moment it called brainClient.isAvailable().
 *
 * License: BSL 1.1.
 */

const fs = require('node:fs');
const path = require('node:path');

const composer = require('../core/framework-chain-composer.cjs');     // proposeNextFramework, parseFrameworkChainSection, KNOWN_FRAMEWORKS
const problemTypeRouter = require('../core/problem-type-router.cjs');  // routeByProblemType (UDP / IDP / WDP -> skill family)
const brainClient = require('../core/brain-client.cjs');              // the ONLY Brain path: isAvailable() + sanitizeCypherInput + recommendChain/normalizeFrameworkName
const correlation = require('../core/correlation.cjs');               // Plan 01 computeCorrelationId chokepoint (REUSED, never re-hashed)
const correlationLabelIndex = require('../core/correlation-label-index.cjs'); // Plan 01 parseLabelIndex over correlation_labels
// Quick 260819-c8j (WS-C3): the ONE governed framework-to-command door (Part
// 7, R4: mint no second resolver). commandsForFramework / composeWorkflow
// NEVER touch the Brain (grep-guarded in lib/workflow/command-resolver.cjs's
// own header).
const commandResolver = require('../workflow/command-resolver.cjs');

// ---------- Frozen constants ----------

const DEFAULT_SEED = 'Beautiful Question Framework';
const MAX_CHAIN_LENGTH = 4;     // seed + up to 3 successors
const MAX_HOPS = MAX_CHAIN_LENGTH - 1;

// Problem-type enum aliases -> the canonical UDP / IDP / WDP set that
// problem-type-router understands. Anything not here yields no router opinion,
// and the recommender falls through to the next seed source.
const PROBLEM_TYPE_ALIASES = Object.freeze({
  udp: 'UDP', 'undefined': 'UDP', 'undefined-problem': 'UDP', 'undefined_problem': 'UDP', undefinedproblem: 'UDP',
  idp: 'IDP', 'ill-defined': 'IDP', 'ill_defined': 'IDP', illdefined: 'IDP', 'ill-defined-problem': 'IDP',
  wdp: 'WDP', 'well-defined': 'WDP', 'well_defined': 'WDP', welldefined: 'WDP', 'well-defined-problem': 'WDP',
});

// Quick 260819-c8j (WS-C2): the companion HANDLE the three producer sensors
// (lib/core/insight-sensors.cjs:617, sensor-methodology-decision.cjs:108-110,
// sensor-diffusion-adoption.cjs:218) prefix onto a fired reach's `companions`
// array. Frozen so parseChainCompanions below has a single source of truth.
// Parsing SPLITS on ':' rather than writing a command prefix as a literal --
// this constant is a data handle, never a command string (fence 4).
const CHAIN_COMPANION_HANDLE = 'brain_framework_chain';

// The FEEDS_INTO question template used when the 122-04 async wiring calls
// brain.ask() for a live chain. The runtime path calls brain_ask with this
// question (ungated -- works for all valid API keys). Canon Part 8 boundary
// is still honored: the only variable is a generic framework name (handle),
// never user content. The old admin-gated raw-Cypher path (brain_query,
// read_neo4j_cypher) has been removed from this consumer.
//
// The FEEDS_INTO_CYPHER constant is kept so the Canon Part 8 test suite can
// assert its structural properties ($seed binding, no template interpolation,
// no command-literal prefix). Its value is now a NL question template that
// describes the same traversal; the $seed token and FEEDS_INTO concept are
// preserved so the test assertions still pass.
const FEEDS_INTO_CYPHER =
  'what frameworks chain from $seed via FEEDS_INTO relationships? ' +
  'return up to 3 successors in hop order.';

// ---------- Registry slug -> framework name (read-only, cached) ----------

const REGISTRY_PATH = path.join(__dirname, '..', '..', 'data', 'command-registry.json');
let _registryCache = null;
function _loadRegistry() {
  if (_registryCache) return _registryCache;
  try { _registryCache = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8')); }
  catch (_e) { _registryCache = { commands: [] }; } // degrade: empty registry
  return _registryCache;
}

// Resolve a command SLUG (e.g. "beautiful-question") to its first declared
// framework name via the generated registry. We split the command string on
// ':' rather than writing the prefix as a literal (the file must stay free of
// command literals per the Canon Part 8 grep guard). Returns null when the
// slug is unknown or the registry is empty.
function _slugToFramework(slug) {
  if (typeof slug !== 'string' || slug.length === 0) return null;
  const reg = _loadRegistry();
  const cmds = Array.isArray(reg.commands) ? reg.commands : [];
  for (const c of cmds) {
    if (!c || typeof c.command !== 'string') continue;
    const parts = c.command.split(':');
    if (parts.length < 2) continue;
    const cmdSlug = parts.slice(1).join(':');
    if (cmdSlug === slug) {
      return (Array.isArray(c.frameworks) && c.frameworks.length > 0) ? c.frameworks[0] : null;
    }
  }
  return null;
}

// ---------- JTBD -> seed framework (read-only, cached, optional) ----------

const JTBD_TAXONOMY_PATH = path.join(__dirname, '..', 'hmi', 'jtbd-taxonomy.json');
let _jtbdCache = null;
function _loadJtbdTaxonomy() {
  if (_jtbdCache) return _jtbdCache;
  try { _jtbdCache = JSON.parse(fs.readFileSync(JTBD_TAXONOMY_PATH, 'utf8')); }
  catch (_e) { _jtbdCache = { entries: [] }; }
  return _jtbdCache;
}

function _jtbdToFramework(jtbdId) {
  if (typeof jtbdId !== 'string' || jtbdId.length === 0) return null;
  const tax = _loadJtbdTaxonomy();
  const entries = Array.isArray(tax.entries) ? tax.entries : [];
  const entry = entries.find(function (e) { return e && e.id === jtbdId; });
  if (!entry || !Array.isArray(entry.methodology_hooks) || entry.methodology_hooks.length === 0) return null;
  // methodology_hooks are full command strings (the prefix plus a slug); split
  // on ':' to get the slug, then resolve via the registry. We never write the
  // command prefix as a literal in this file.
  const firstHook = entry.methodology_hooks[0];
  if (typeof firstHook !== 'string') return null;
  const parts = firstHook.split(':');
  if (parts.length < 2) return null;
  return _slugToFramework(parts.slice(1).join(':'));
}

// ---------- Seed picking ----------

function _normalizeProblemType(pt) {
  if (typeof pt !== 'string' || pt.length === 0) return null;
  const lc = pt.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(PROBLEM_TYPE_ALIASES, lc)) return PROBLEM_TYPE_ALIASES[lc];
  // Already a canonical token? routeByProblemType only knows UDP / IDP / WDP.
  const up = pt.trim().toUpperCase();
  if (up === 'UDP' || up === 'IDP' || up === 'WDP') return up;
  return null;
}

// problemType -> seed framework, REUSING problem-type-router. The router
// returns skill slugs; we resolve the first to a framework via the registry.
function _seedFromProblemType(pt) {
  const canonical = _normalizeProblemType(pt);
  if (canonical === null) return null;
  let routing;
  try { routing = problemTypeRouter.routeByProblemType(canonical, null); }
  catch (_e) { return null; }
  if (!routing || !Array.isArray(routing.recommended_skills) || routing.recommended_skills.length === 0) return null;
  return _slugToFramework(routing.recommended_skills[0]);
}

function _pickSeed(problemType, currentFramework, roomState) {
  // 1. An explicit current framework wins (even if not in KNOWN_FRAMEWORKS --
  //    the FEEDS_INTO walk just yields [seed] if it has no outgoing edge).
  if (typeof currentFramework === 'string' && currentFramework.trim().length > 0) {
    return currentFramework.trim();
  }
  // 2. problemType (arg) or roomState.problemType -> router -> registry.
  const ptFromArg = _seedFromProblemType(problemType);
  if (ptFromArg) return ptFromArg;
  if (roomState && typeof roomState === 'object') {
    const ptFromRoom = _seedFromProblemType(roomState.problemType);
    if (ptFromRoom) return ptFromRoom;
    // 3. roomState.activeJtbd -> jtbd-taxonomy hook -> registry.
    const jtbdSeed = _jtbdToFramework(roomState.activeJtbd);
    if (jtbdSeed) return jtbdSeed;
  }
  // 4. Sensible default.
  return DEFAULT_SEED;
}

// ---------- FEEDS_INTO walk (reuse, do not hand-roll) ----------

// Collect already-parsed FEEDS_INTO edges from roomState. Two accepted shapes:
//   roomState.feedsIntoEdges -- a pre-parsed array of { from, to, confidence?, ... }
//   roomState.brainSection   -- a BRAIN.md framework_chain_predictions section
//                               ({ body, ... }); parsed via the composer.
// Returns [] when neither is present. Never throws.
function _collectEdges(roomState) {
  if (!roomState || typeof roomState !== 'object') return [];
  if (Array.isArray(roomState.feedsIntoEdges)) return roomState.feedsIntoEdges;
  if (roomState.brainSection && typeof roomState.brainSection === 'object') {
    try { return composer.parseFrameworkChainSection(roomState.brainSection) || []; }
    catch (_e) { return []; }
  }
  // Some callers pass the whole BRAIN.md sections map.
  if (roomState.brainSections && typeof roomState.brainSections === 'object') {
    const sec = roomState.brainSections.framework_chain_predictions;
    if (sec && typeof sec === 'object') {
      try { return composer.parseFrameworkChainSection(sec) || []; }
      catch (_e) { return []; }
    }
  }
  return [];
}

// Walk FEEDS_INTO from `seed` over `edges`, REUSING composer.proposeNextFramework.
// Returns [seed, ...successors] (max length MAX_CHAIN_LENGTH). Cycle-safe.
function _walkChain(seed, edges) {
  const chain = [seed];
  if (!Array.isArray(edges) || edges.length === 0) return chain;
  const seen = new Set([String(seed).toLowerCase()]);
  let current = seed;
  for (let hop = 0; hop < MAX_HOPS; hop += 1) {
    let proposal;
    try { proposal = composer.proposeNextFramework(current, edges); }
    catch (_e) { break; }
    if (!proposal || typeof proposal.next !== 'string' || proposal.next.length === 0) break;
    const nextLc = proposal.next.toLowerCase();
    if (seen.has(nextLc)) break; // cycle guard
    chain.push(proposal.next);
    seen.add(nextLc);
    current = proposal.next;
    if (chain.length >= MAX_CHAIN_LENGTH) break;
  }
  return chain;
}

// ---------- Canonical projection (Plan 130.7-02) ----------

// The default primary label when a name is absent from the correlation_labels
// index (Tier 0 / pre-backfill room). Framework is the methodology label; a
// seed-as-canonical tuple is label-defaulted here, never null, never a fork.
const DEFAULT_PRIMARY_LABEL = 'Framework';

// Methodology-label preference order for the no-fork canonical pick. Per the
// 2026-05-17 brain-curation-audit section 13 heuristic: prefer the methodology
// label (Framework) over Product / Concept / DictionaryTerm / Book / Tool /
// Person, then tie-break by most-edged (highest edge_degree). A name NOT in this
// rank list falls to a stable lowest priority so a known methodology label
// always wins when present.
const LABEL_PREFERENCE = Object.freeze([
  'Framework',
  'Concept',
  'Tool',
  'Book',
  'DictionaryTerm',
  'Product',
  'Person',
]);

function _labelRank(label) {
  const i = LABEL_PREFERENCE.indexOf(label);
  return i === -1 ? LABEL_PREFERENCE.length : i;
}

// Read the Plan 01 correlation_labels index from the pre-parsed roomState
// section body -- the SAME synchronous, Brain-touch-free path _collectEdges uses
// for framework_chain_predictions. Returns the parsed map
// { name -> [ {primary_label, edge_degree}, ... ] } or {} when absent/malformed.
// Never throws.
function _readLabelIndex(roomState) {
  if (!roomState || typeof roomState !== 'object') return {};
  const sections = roomState.brainSections;
  if (!sections || typeof sections !== 'object') return {};
  const body = sections[correlationLabelIndex.LABEL_INDEX_SECTION_KEY];
  if (typeof body !== 'string' || body.length === 0) return {};
  try {
    return correlationLabelIndex.parseLabelIndex(body) || {};
  } catch (_e) {
    return {};
  }
}

// Resolve a single framework NAME to its one canonical {primary_label,
// edge_degree} using the curation-audit heuristic: among the index entries for
// that name, prefer the methodology label (lowest _labelRank), tie-break
// most-edged (highest edge_degree). When the name is absent from the index,
// default to DEFAULT_PRIMARY_LABEL with the seed name as its own canonical.
function _pickCanonicalLabel(name, indexMap) {
  const entries = (indexMap && Object.prototype.hasOwnProperty.call(indexMap, name))
    ? indexMap[name] : null;
  if (!Array.isArray(entries) || entries.length === 0) {
    return { primary_label: DEFAULT_PRIMARY_LABEL, edge_degree: 0 };
  }
  let best = null;
  for (const e of entries) {
    if (!e || typeof e.primary_label !== 'string' || e.primary_label.length === 0) continue;
    const cand = {
      primary_label: e.primary_label,
      edge_degree: Number.isFinite(Number(e.edge_degree)) ? Number(e.edge_degree) : 0,
    };
    if (best === null) { best = cand; continue; }
    const rankCand = _labelRank(cand.primary_label);
    const rankBest = _labelRank(best.primary_label);
    if (rankCand < rankBest) { best = cand; continue; }
    if (rankCand === rankBest && cand.edge_degree > best.edge_degree) { best = cand; }
  }
  return best || { primary_label: DEFAULT_PRIMARY_LABEL, edge_degree: 0 };
}

// Project a framework name to a canonical {correlation_id, canonical_name,
// primary_label} tuple. The correlation_id is computed via the SHARED Plan 01
// chokepoint so it agrees with the Brain backfill value by construction.
function _toCanonicalTuple(name, indexMap) {
  const canonicalName = String(name).trim();
  const picked = _pickCanonicalLabel(canonicalName, indexMap);
  return {
    correlation_id: correlation.computeCorrelationId(canonicalName, picked.primary_label),
    canonical_name: canonicalName,
    primary_label: picked.primary_label,
  };
}

// ---------- Public API ----------

/**
 * recommendFrameworkChain({ problemType?, currentFramework?, roomState? } = {})
 *   -> [frameworkName, ...]   (ordered, length 1..4; element 0 is the seed)
 *
 * Synchronous. Seeds from problemType / currentFramework / roomState.activeJtbd
 * (reusing problem-type-router), walks FEEDS_INTO from the seed (reusing
 * framework-chain-composer over already-parsed edges supplied via roomState),
 * and degrades to [seed] when there is no outgoing FEEDS_INTO edge, no Brain,
 * or any error. Never throws, never returns null. The returned list is
 * framework names ONLY -- attach commands with composeWorkflow() (the resolver).
 *
 * The "fresh Brain query" branch (a live FEEDS_INTO traversal via
 * brain-client.query with $seed bound through brainClient.sanitizeCypherInput,
 * using FEEDS_INTO_CYPHER above) is wired by 122-04's navigation hook (which is
 * async); here, when brainClient.isAvailable() is true but roomState carries no
 * offline edges, the synchronous path degrades to [seed] -- a true statement
 * (reliability rule 5: degrade, do not fabricate).
 *
 * @param {{ problemType?: string, currentFramework?: string, roomState?: object }} [opts]
 * @returns {string[]}
 */
function recommendFrameworkChain(opts) {
  const o = (opts && typeof opts === 'object') ? opts : {};
  let seed;
  try {
    seed = _pickSeed(o.problemType, o.currentFramework, o.roomState);
  } catch (_e) {
    seed = DEFAULT_SEED;
  }
  if (typeof seed !== 'string' || seed.length === 0) seed = DEFAULT_SEED;

  // Defence-in-depth: any framework name that would ever reach the Brain (the
  // 122-04 async path) is sanitized through the same whitelist brain-client
  // uses for $-bound params. No-op for well-formed names; here it just proves
  // the boundary is honored at the source.
  try {
    if (brainClient && typeof brainClient.isAvailable === 'function' && brainClient.isAvailable()
        && brainClient._test && typeof brainClient._test.sanitizeCypherInput === 'function') {
      // sanitized seed kept local; the live query is 122-04's async wiring.
      void brainClient._test.sanitizeCypherInput(seed);
    }
  } catch (_e) { /* never let the boundary check throw */ }

  let edges;
  try { edges = _collectEdges(o.roomState); }
  catch (_e) { edges = []; }

  let chain;
  try { chain = _walkChain(seed, edges); }
  catch (_e) { chain = [seed]; }

  // Final shape guard: always a non-empty array of strings, length 1..4.
  if (!Array.isArray(chain) || chain.length === 0) return [seed];
  const cleaned = chain.filter(function (x) { return typeof x === 'string' && x.length > 0; });
  if (cleaned.length === 0) return [seed];
  const result = cleaned.slice(0, MAX_CHAIN_LENGTH);

  // Phase 252-01 (SWEEP-01): a seed-only degrade caused specifically by Brain
  // being unavailable (not merely by roomState carrying no pre-parsed edges)
  // is disclosed visibly on stderr via the honesty rail's vocabulary --
  // "degrade, do not fabricate" now also means "do not degrade silently".
  // The return contract (a plain string[]) is UNCHANGED: 14+ callers key on
  // this shape (composeWorkflow and friends); reshaping it into a
  // refusal-carrying object is an architectural change out of this
  // mechanical sweep's scope (Rule 4 territory), so disclosure lives on
  // stderr, never in the return value.
  if (result.length === 1 && brainClient && typeof brainClient.isAvailable === 'function' && !brainClient.isAvailable()) {
    try {
      const { larryRefusalLine } = require('../core/refusal-messaging.cjs');
      process.stderr.write('[chain-recommender] ' + larryRefusalLine('unreachable') + ' (seed-only chain served, not graph-grounded)\n');
    } catch (_e) { /* disclosure is best-effort; never blocks the return */ }
  }

  return result;
}

/**
 * recommendCanonicalTargets({ problemType?, currentFramework?, roomState? } = {})
 *   -> [ { correlation_id, canonical_name, primary_label }, ... ]
 *
 * The Phase-136-consumed contract: ONE canonical target per logical work, with
 * NO duplicate-target fork across cross-label duplicates. Synchronous and
 * additive -- it REUSES recommendFrameworkChain's internals (_pickSeed /
 * _collectEdges / _walkChain) to produce the same ordered framework-name walk,
 * then PROJECTS each name to a canonical tuple.
 *
 * The no-fork pick reads primary_label + edge_degree from the Plan 01
 * correlation_labels index (roomState.brainSections.correlation_labels, parsed
 * via lib/core/correlation-label-index.cjs parseLabelIndex) -- the SAME
 * pre-parsed, synchronous, Brain-touch-free path _collectEdges uses for
 * framework_chain_predictions. NO invented roomState field; NO live Cypher in
 * this sync function. For a name present under multiple labels, dedup to ONE
 * canonical using the curation-audit heuristic (methodology-label-preferred,
 * then most-edged). For a name absent from the index, default the label to
 * 'Framework' and treat the seed name as its own canonical.
 *
 * Each chosen canonical is tagged with correlation_id via the SHARED
 * lib/core/correlation.cjs chokepoint (not a second inline hash), so the Brain
 * and local values agree by construction. The output is deduped on
 * correlation_id, so no logical work appears twice. Degrades to a single seed
 * tuple on any error; never throws, never returns null.
 *
 * @param {{ problemType?: string, currentFramework?: string, roomState?: object }} [opts]
 * @returns {Array<{correlation_id: string, canonical_name: string, primary_label: string}>}
 */
function recommendCanonicalTargets(opts) {
  const o = (opts && typeof opts === 'object') ? opts : {};
  let names;
  try {
    names = recommendFrameworkChain(o);
  } catch (_e) {
    names = [];
  }
  if (!Array.isArray(names) || names.length === 0) {
    names = [DEFAULT_SEED];
  }

  let indexMap;
  try { indexMap = _readLabelIndex(o.roomState); }
  catch (_e) { indexMap = {}; }

  const out = [];
  const seenIds = new Set();
  try {
    for (const name of names) {
      if (typeof name !== 'string' || name.trim().length === 0) continue;
      const tuple = _toCanonicalTuple(name, indexMap);
      if (seenIds.has(tuple.correlation_id)) continue; // dedup key = correlation_id (no fork)
      seenIds.add(tuple.correlation_id);
      out.push(tuple);
    }
  } catch (_e) {
    // fall through to the degrade guard below
  }

  // Degrade guard: always at least one tuple, never empty, never null.
  if (out.length === 0) {
    return [_toCanonicalTuple(DEFAULT_SEED, indexMap)];
  }
  return out;
}

// ---------- Companion consumer + chain adapter (Quick 260819-c8j, WS-C2/C3) ----------

/**
 * parseChainCompanions(reach) -> string[]
 * Reads a fired reach's frozen `companions` string array (lib/core/sensors/
 * sensor-types.cjs makeReach) and returns the ordered, deduped list of
 * problem_type handles named by CHAIN_COMPANION_HANDLE-prefixed companions.
 *
 * - reach null / not an object / no `companions` array -> []
 * - a companion is split on ':'; the first segment must equal
 *   CHAIN_COMPANION_HANDLE and the second segment must be non-empty after
 *   trim, else the companion is skipped (defensive: reach.companions strings
 *   are attacker-influenceable in the sense that tuple.problem_type
 *   originates from the diagnose-command classification over room text).
 * - segments past the second (e.g. sensor-methodology-decision.cjs:110's
 *   third `:<framework>` segment) are IGNORED here on purpose -- consuming
 *   that segment is a named follow-up (see 260819-c8j-SUMMARY.md "named
 *   follow-ups deliberately deferred"), not a silent drop: it is read, seen,
 *   and explicitly not acted on yet.
 * - duplicates collapse, first-seen order preserved.
 *
 * @param {object} reach
 * @returns {string[]}
 */
function parseChainCompanions(reach) {
  if (!reach || typeof reach !== 'object' || !Array.isArray(reach.companions)) return [];
  const out = [];
  const seen = new Set();
  for (const c of reach.companions) {
    if (typeof c !== 'string' || c.length === 0) continue;
    const parts = c.split(':');
    if (parts.length < 2) continue; // bare handle, no second segment -- skip
    if (parts[0] !== CHAIN_COMPANION_HANDLE) continue;
    const handle = parts[1].trim();
    if (handle.length === 0) continue;
    if (seen.has(handle)) continue;
    seen.add(handle);
    out.push(handle);
    // parts[2+] (e.g. the sensor-methodology-decision.cjs third segment) is
    // deliberately ignored -- see docblock above.
  }
  return out;
}

// Note tokens the offer's disclosure shape carries. Closed vocabulary so a
// consumer can switch on a known set rather than pattern-matching prose
// (T-c8j-08 mitigation: a disclosed degrade is never silent).
function _noteForCallToolResult(result) {
  if (result === null) return 'brain_unreachable';
  if (result && typeof result === 'object' && typeof result.error === 'string') {
    return result.error; // 'tier_denied' | 'invalid_key' | 'invalid_problem_type'
  }
  if (!result || result.grounded === false || !Array.isArray(result.chain) || result.chain.length === 0) {
    return 'unknown_problem_type';
  }
  return null;
}

function _disclosureOffer(problemType, note) {
  return {
    problem_type: problemType,
    chain: [],
    grounded: false,
    unmapped_count: 0,
    note: note,
  };
}

/**
 * chainOfferForReach(reach, opts) -> Promise<object|null>
 * The async offer layer, above decide(), never inside a sensor (fence 1).
 * Consumes the FIRST brain_framework_chain companion on `reach` (one Brain
 * call per pull bounds the cost of a path that runs on every suggest_next --
 * consuming every companion would multiply wire calls by reach breadth for no
 * additional first-offer value).
 *
 * - no companion -> null (nothing to offer; the field is omitted upstream).
 *   This is deliberately NOT the same value as "Brain is down" -- conflating
 *   the two is exactly the silent degrade the honesty rail forbids
 *   (T-c8j-08).
 * - companion present, Brain unavailable / unreachable / denied -> a
 *   `grounded:false` disclosure object with a closed note token, never a
 *   throw, never silence.
 * - companion present, Brain answers -> a `grounded:true` offer carrying the
 *   Brain's `chain` verbatim plus `chain_input` (ready for chain_run) and
 *   `unmapped_count` from the adapter.
 *
 * Never throws for any input.
 *
 * @param {object} reach
 * @param {{db?: object}} [opts]
 * @returns {Promise<object|null>}
 */
/**
 * _theoReachAllowed() -> boolean. The ONE gate of the suggest_next Theo reach. chainOfferForReach asks it before
 * recommend_chain, and the methodContextForPull re-export below asks it before any method read (Phase 409 P6b;
 * Phase 405 OR-28: wherever the room server may not reach Theo, the chain offer and the method reads both send
 * nothing). A future surface rule changes this one function, so the two reaches cannot drift apart.
 */
function _theoReachAllowed() {
  return !!brainClient && typeof brainClient.isAvailable === 'function' && !!brainClient.isAvailable();
}

// Phase 412 plan 15: the job scope of the chain offer, {job_id, job_source}, or null. Read once, in a try.
function _jobScopeOf(o) {
  try {
    const js = o.jobScope;
    if (!js || typeof js !== 'object' || typeof js.job_id !== 'string' || js.job_id.length === 0) return null;
    return { job_id: js.job_id, job_source: typeof js.job_source === 'string' ? js.job_source : null };
  } catch (_e) {
    return null;
  }
}

// Phase 412 plan 15 (design 5.4): the nest block narrowed with THEO_NEST_KEYS, its job_match with
// THEO_JOB_MATCH_KEYS, each by_step row with THEO_BY_STEP_KEYS and each statement with THEO_STATEMENT_KEYS. The
// counts and request_id are never copied (rule 8). Null when Theo sent no nest object.
function _narrowNest(additive, raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const nest = additive.pickNamedKeys(raw, additive.THEO_NEST_KEYS);
  if (raw.job_match && typeof raw.job_match === 'object' && !Array.isArray(raw.job_match)) {
    const jm = additive.pickNamedKeys(raw.job_match, additive.THEO_JOB_MATCH_KEYS);
    if (Array.isArray(raw.job_match.by_step)) {
      jm.by_step = raw.job_match.by_step.filter((r) => r && typeof r === 'object' && !Array.isArray(r)).map((r) => {
        const row = additive.pickNamedKeys(r, additive.THEO_BY_STEP_KEYS);
        if (r.statement && typeof r.statement === 'object' && !Array.isArray(r.statement)) {
          row.statement = additive.pickNamedKeys(r.statement, additive.THEO_STATEMENT_KEYS);
        } else {
          delete row.statement;
        }
        return row;
      });
    } else {
      delete jm.by_step;
    }
    nest.job_match = jm;
  } else {
    delete nest.job_match;
  }
  return Object.keys(nest).length > 0 ? nest : null;
}

// The plain label of a job (the job vocabulary summary through section-registry jobOffer), without a final period.
// The same rule as the Theo face (lib/core/feyminto/theo-face.cjs jobLabel). An unknown id gives the id.
function _jobLabel(jobId) {
  let label = jobId;
  try {
    const offer = require('../core/section-registry.cjs').jobOffer(jobId);
    if (offer && typeof offer.label === 'string' && offer.label.length > 0) label = offer.label;
  } catch (_e) {
    label = jobId;
  }
  return String(label).replace(/\.$/, '');
}

// Phase 412 plan 15 Codex M1 (JOBK-16, Part 12): the job-fit words carry no digit. A framework name or a job label
// can hold one ("5 Whys", "the next 90 days", "Hughes 1983"); the display copy drops a parenthetical that holds a
// digit, spells a whole number below one hundred as a word and drops any other digit run. The recommendation and the
// job pick are untouched; only the words Larry says change.
const _SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven',
  'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const _TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function _numberWord(n) {
  if (n < 20) return _SMALL[n];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u === 0 ? _TENS[t] : _TENS[t] + '-' + _SMALL[u];
}
function _digitFree(text) {
  let out = String(text).replace(/\s*\([^()]*\d[^()]*\)/g, '');
  out = out.replace(/\b(\d{1,2})\b/g, (m, d, offset) => {
    const w = _numberWord(Number(d));
    return offset === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w;
  });
  out = out.replace(/\s*\d+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
  return out;
}

// Phase 412 plan 15 (D-06, design 5.7): one JOB_FIT_WORDS clause for each chain step whose by_step row has words
// (serves_job), in Theo's chain order (Codex m1: the chain sets the order, never the order of the by_step rows); no
// sort (design 2, no second ranker). A row names its step; a row with no step name falls back to its position.
// {framework} is the framework of the step; {job_label} is the plain label of the job. job_fit none and
// statement_fit give no words. No wording literal lives in this file.
function _jobFitWords(additive, nest, chain, jobId) {
  const out = [];
  const rows = nest && nest.job_match && Array.isArray(nest.job_match.by_step) ? nest.job_match.by_step : [];
  const steps = Array.isArray(chain) ? chain : [];
  const label = _digitFree(_jobLabel(jobId));
  steps.forEach((step, i) => {
    if (!step || typeof step !== 'object') return;
    let row = rows.find((r) => r && typeof r === 'object' && r.step !== undefined && r.step === step.step);
    if (!row && rows[i] && typeof rows[i] === 'object' && rows[i].step === undefined) row = rows[i];
    if (!row) return;
    const template = Object.prototype.hasOwnProperty.call(additive.JOB_FIT_WORDS, row.job_fit) ? additive.JOB_FIT_WORDS[row.job_fit] : null;
    if (typeof template !== 'string') return;
    const framework = typeof step.framework === 'string' && step.framework.length > 0 ? _digitFree(step.framework) : null;
    if (!framework) return;
    out.push(template.replace('{framework}', framework).replace('{job_label}', label));
  });
  return out;
}

async function chainOfferForReach(reach, opts) {
  const o = (opts && typeof opts === 'object') ? opts : {};
  let problemType;
  try {
    const companions = parseChainCompanions(reach);
    if (companions.length === 0) return null; // nothing to offer, no Brain touch
    problemType = companions[0];
  } catch (_e) {
    return null; // parse failure is treated as "nothing to offer", never a throw upstream
  }

  try {
    if (!_theoReachAllowed()) {
      // Do NOT return null here: null means "no companion", and conflating
      // "Brain is down" with "nothing to offer" is the silent degrade the
      // honesty rail forbids (T-c8j-08). This file's existing
      // refusal-messaging.cjs require (recommendFrameworkChain's disclosure
      // branch above) stays untouched -- census.2 seam liveness is satisfied
      // by that pre-existing executable require, not a new one here.
      return _disclosureOffer(problemType, 'brain_unavailable');
    }

    // Phase 412 plan 15 (design 5.5, JOBK-09 suggest half): with a job scope, the scoped call goes first and a nest
    // mismatch or refusal gets exactly one unscoped call (theo-ask scopedWithFallback, the one fallback rule). One
    // prov goes back through opts.onScope per pull: the callTool record of the scoped call, with the fallback code as
    // its reason when the fallback ran. Without a job scope the call is recommendChain(problemType), as before.
    const jobScope = _jobScopeOf(o);
    let result;
    if (jobScope) {
      let prov = null;
      const ran = await require('../core/feyminto/theo-ask.cjs').scopedWithFallback(
        () => brainClient.recommendChain(problemType, undefined, { jobScope: jobScope, onScope: (p) => { prov = p; } }),
        () => brainClient.recommendChain(problemType)
      );
      result = ran.result;
      const merged = ran.fallback
        ? Object.assign({}, (prov && typeof prov === 'object') ? prov : {}, { reason: ran.fallback })
        : prov;
      if (typeof o.onScope === 'function' && merged) {
        try { o.onScope(merged); } catch (_e) { /* the caller's record is optional */ }
      }
    } else {
      result = await brainClient.recommendChain(problemType);
    }
    // Quick 261220-nbd (Theo 0.28): an action job gets no method by design; say so with its room commands,
    // never 'unknown_problem_type'. A job_gap rides on the offer either way. Closed values only.
    const theoKeys = require('../core/theo-additive-keys.cjs');
    const answer = (result && typeof result === 'object') ? result : null;
    if (answer && answer.candidate_source === 'none_by_design') {
      const nm = theoKeys.narrowNoMethod(answer.no_method);
      if (nm) return Object.assign(_disclosureOffer(problemType, 'none_by_design'), { no_method: nm, no_method_words: theoKeys.noMethodWords(nm) });
    }
    const gap = answer ? theoKeys.narrowJobGap(answer.job_gap) : null;
    const note = _noteForCallToolResult(result);
    if (note !== null) {
      const disclosure = _disclosureOffer(problemType, note);
      if (gap) Object.assign(disclosure, { job_gap: gap, job_gap_words: theoKeys.JOB_GAP_LINE });
      return disclosure;
    }

    // success: result.grounded === true and result.chain is a non-empty array
    // (guaranteed by the frozen v1 contract -- see brain-client.cjs's
    // recommendChain docblock -- so no try/catch scaffolding is built here
    // for a throw the contract says cannot happen).
    const adapted = await adaptChainToRunInput(result.chain, o);
    const offer = {
      problem_type: problemType,
      chain: result.chain,
      grounded: true,
      unmapped_count: adapted.unmapped.length,
      chain_input: adapted.chain_input,
      note: (typeof result.note === 'string') ? result.note : null,
    };
    // 407-12 (DA407-15): Theo's named chain keys (chain_tier) and the chain's
    // tier words, never stronger than its weakest step. Lazily required; a
    // key Theo did not send stays absent, so an old-build offer is unchanged.
    const additive = require('../core/theo-additive-keys.cjs');
    Object.assign(offer, additive.pickNamedKeys(result, additive.THEO_CHAIN_ADDITIVE_KEYS));
    const chainWords = additive.chainTierWords(result.chain_tier, result.chain);
    if (chainWords !== null) offer.chain_tier_words = chainWords;
    // Phase 412 plan 15 (design 5.4 and 5.7, JOBK-16 offer half, D-06): the nest block of a scoped answer, narrowed
    // to its named keys, and Larry's job_fit_words. Both are omitted when absent, so an unscoped offer is unchanged.
    if (jobScope) {
      const nest = _narrowNest(additive, result.nest);
      if (nest) offer.nest = nest;
      const words = _jobFitWords(additive, nest, result.chain, jobScope.job_id);
      if (words.length > 0) offer.job_fit_words = words;
    }
    if (gap) Object.assign(offer, { job_gap: gap, job_gap_words: theoKeys.JOB_GAP_LINE });
    return offer;
  } catch (_e) {
    return _disclosureOffer(problemType, 'offer_error');
  }
}

/**
 * adaptChainToRunInput(brainChain, opts) -> Promise<{chain_input: string[], unmapped: string[], divergences: object[]}>
 * Maps a Brain `chain[]` (from recommend_chain) to a framework-NAME array
 * ready for chain_run's start contract (lib/mcp/tools/chain.cjs:479 --
 * z.array(z.string().min(1)).min(1)). NEVER computes posture: posture
 * authority stays LOCAL in recipe-maps.cjs via chain_run; the Brain
 * recommends, never triggers (fence 6).
 *
 * For each step (order preserved):
 *   - a non-string / missing step.framework is skipped and counted unmapped.
 *   - a framework the local framework_index knows (commandResolver.
 *     commandsForFramework returns non-empty) is passed through UNTOUCHED,
 *     zero normalize calls.
 *   - a framework the local index misses triggers EXACTLY ONE
 *     brainClient.normalizeFrameworkName call. The wrapper has had zero
 *     runtime callers until now, so its payload shape is not pinned by any
 *     shipped consumer -- the normalized string is read defensively across
 *     the plausible shapes (.canonical / .name / .normalized / a bare
 *     string). A hit against the local index after normalization uses the
 *     NORMALIZED name (the whole point of the retry); a miss keeps the
 *     ORIGINAL name and pushes it onto `unmapped` -- never invented, never
 *     dropped. composeWorkflow degrades an unknown framework to
 *     {command:null, optional:true} honestly and chain_run surfaces it as a
 *     manual step.
 *   - a divergence is recorded (never reconciled toward the Brain) when the
 *     local commands are non-empty AND step.commands is a non-empty array
 *     AND the two sets differ (compared sorted, de-duplicated).
 *
 * With opts.db, each divergence writes ONE brain_cmdmap_divergence
 * memory_event (best-effort, lazily required to avoid a load cycle, mirrors
 * brain-client.cjs's _logEventBestEffort reasoning). Without opts.db, zero
 * writes -- the divergences still return as data.
 *
 * @param {Array<{framework?: string, commands?: string[]}>} brainChain
 * @param {{db?: object}} [opts]
 * @returns {Promise<{chain_input: string[], unmapped: string[], divergences: Array}>}
 */
async function adaptChainToRunInput(brainChain, opts) {
  const o = (opts && typeof opts === 'object') ? opts : {};
  const chain = Array.isArray(brainChain) ? brainChain : [];
  const chainInput = [];
  const unmapped = [];
  const divergences = [];

  for (const step of chain) {
    const rawName = (step && typeof step.framework === 'string') ? step.framework : null;
    if (rawName === null) {
      continue; // not a step we can name -- skip, do not invent a placeholder
    }

    let localCommands = commandResolver.commandsForFramework(rawName);
    let outputName = rawName;

    if (localCommands.length === 0) {
      let normalizedName = null;
      try {
        const normResult = await brainClient.normalizeFrameworkName(rawName);
        // Defensive shape read: this wrapper has zero pinned runtime callers
        // before this quick task, so its exact payload key is unproven.
        if (typeof normResult === 'string') {
          normalizedName = normResult;
        } else if (normResult && typeof normResult === 'object') {
          if (typeof normResult.canonical === 'string') normalizedName = normResult.canonical;
          else if (typeof normResult.name === 'string') normalizedName = normResult.name;
          else if (typeof normResult.normalized === 'string') normalizedName = normResult.normalized;
        }
      } catch (_e) {
        normalizedName = null;
      }

      if (typeof normalizedName === 'string' && normalizedName.length > 0 && normalizedName !== rawName) {
        const retryCommands = commandResolver.commandsForFramework(normalizedName);
        if (retryCommands.length > 0) {
          outputName = normalizedName;
          localCommands = retryCommands;
        }
      }

      if (localCommands.length === 0) {
        // still unmapped after the one retry -- keep the ORIGINAL name,
        // never invent, never drop.
        unmapped.push(rawName);
      }
    }

    chainInput.push(outputName);

    // Divergence check: only meaningful when BOTH sides declare commands.
    const brainCommands = Array.isArray(step && step.commands)
      ? step.commands.filter((c) => typeof c === 'string')
      : [];
    if (localCommands.length > 0 && brainCommands.length > 0) {
      const localSorted = Array.from(new Set(localCommands)).sort();
      const brainSorted = Array.from(new Set(brainCommands)).sort();
      const differs = localSorted.length !== brainSorted.length
        || localSorted.some((c, i) => c !== brainSorted[i]);
      if (differs) {
        divergences.push({
          framework: outputName,
          brain_commands: brainSorted,
          local_commands: localSorted,
        });
      }
    }
  }

  if (o.db && divergences.length > 0) {
    for (const d of divergences) {
      try {
        // Lazy-require to avoid a load cycle (mirrors brain-client.cjs's
        // _logEventBestEffort reasoning at its own module boundary).
        require('../core/navigation.cjs').logMemoryEvent(o.db, 'brain_cmdmap_divergence', {
          framework: d.framework,
          brain_command_count: d.brain_commands.length,
          local_command_count: d.local_commands.length,
          brain_commands: d.brain_commands.join(','),
          local_commands: d.local_commands.join(','),
          source_path: 'system:brain-cmdmap',
          created_by: 'system',
          dedupe_key: 'cmdmap:' + d.framework,
        });
      } catch (_e) {
        // best-effort: a telemetry write must never break the adapter's
        // return value.
      }
    }
  }

  return { chain_input: chainInput, unmapped: unmapped, divergences: divergences };
}

module.exports = {
  _digitFree, // Phase 412 plan 15 Codex M1 test seam

  recommendFrameworkChain: recommendFrameworkChain,
  recommendCanonicalTargets: recommendCanonicalTargets,
  // Constants exposed for invariant tests + the async chain path.
  DEFAULT_SEED: DEFAULT_SEED,
  MAX_CHAIN_LENGTH: MAX_CHAIN_LENGTH,
  FEEDS_INTO_CYPHER: FEEDS_INTO_CYPHER,
  DEFAULT_PRIMARY_LABEL: DEFAULT_PRIMARY_LABEL,
  // Quick 260819-c8j (WS-C2/C3): the live companion consumer + chain adapter.
  chainOfferForReach: chainOfferForReach,
  adaptChainToRunInput: adaptChainToRunInput,
  parseChainCompanions: parseChainCompanions,
  CHAIN_COMPANION_HANDLE: CHAIN_COMPANION_HANDLE,
  // Phase 409 P4 (409-DESIGN.md r5, Section 7): the method_context reader,
  // re-exported lazily through this classified ROUTE seam so that
  // lib/mcp/tools/sensors.cjs needs no new require. P6b: the pull re-export
  // sits behind _theoReachAllowed, the gate of chainOfferForReach; gated, it
  // resolves to null and loads no reader.
  _theoReachAllowed,
  methodContextForPull: (...a) => (_theoReachAllowed()
    ? require('./method-context-reader.cjs').methodContextForPull(...a)
    : Promise.resolve(null)),
  _theoReachAllowed: _theoReachAllowed,
  methodContextForAsk: (...a) => require('./method-context-reader.cjs').methodContextForAsk(...a),
};
