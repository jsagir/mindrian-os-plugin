'use strict';

/**
 * Phase 127-02 BRAIN-MCP-127-08 (CONTEXT D4) -- Class M Brain smoke.
 * 7-layer composable probe replacing ~60% of doctor Brain-adjacent checks.
 * Grew from 6 to 7 layers in quick task 260911-axz (AXZ-01): L0 prepended.
 *
 * "Class M" rationale: CONTEXT D4 text reads "K" but letter K is already
 * taken in scripts/doctor.cjs by --stale-first-touch (SEED-007). A-L are
 * assigned. M is the next free letter. The CAPABILITY-MAP.md doc patch
 * lands in plan 127-03.
 *
 * Detects 12 Phase 126 taxonomy rows plus the store-identity and
 * origin-and-shadow senses:
 *   L0 origin_shadow    quick task 260911-axz (AXZ-01): answers "which
 *                       origin am I on, is it alive, and is anything
 *                       shadowing my shim" in one row. Closes the exact
 *                       blind spot that let a beta.33 install run Larry with
 *                       no methodology for a whole session: a user-scope or
 *                       local-scope `mindrian-brain` entry in
 *                       ~/.claude.json can shadow the plugin's own
 *                       `.mcp.json` stdio shim of the same name, and L1-L6
 *                       below probe IN PROCESS through brain-client.cjs, so
 *                       they cannot see it -- the probe was never wrong,
 *                       it was blind to the one thing that mattered.
 *   L1 plugin_root      #5 install-cache stale, #9 install-state drift
 *   L2 origin_configured  a Theo origin is configured (quick 261005-l8g: Theo is
 *                       called bare, so there is nothing else to resolve)
 *   L3 https_schema     #4 cold-start timeout, #14 HTTPS 401, #19 cache
 *                       stale, #21 schema shape
 *   L4 stdio_handshake  #15 stdio handshake never returns
 *   L5 e2e_brain_schema #3 user-scope HTTP coexists with stdio (SHIM should
 *                       answer, not the legacy HTTP transport)
 *   L6 store_identity   quick task 260819-c9b (WS-E1): stale-replica
 *                       detection. Compares the resolved endpoint + live
 *                       node count against the canon store and the frozen
 *                       28325 stale-replica signature so no session can
 *                       mistake a retired copy for canon again.
 *
 * Canon Part 7 (reuse): L1/L2/L3 import the existing resolver chokepoints
 *   (active-plugin-root, brain-client.isAvailable, brain-client.schema). L4/L5
 *   stdio orchestration and L6 both reuse the brain-client stats and query
 *   chokepoints; L6 mints no new server-side tool for the GraphRagMeta
 *   stamp, it reads that through the existing bounded brain_query path. L0
 *   reuses lib/core/integration-registry.cjs's readScopedMcpServers (the
 *   ONE ~/.claude.json scoped mcpServers reader) rather than minting a
 *   third config reader.
 * Canon Part 8 (graph boundary): probe queries the methodology schema
 *   handle only; zero user-content egress; every Brain payload routes
 *   through brain-client.cjs (the delegation chokepoint). L6 reads store
 *   metadata only (endpoint, node count, GraphRagMeta stamp fields) -- zero
 *   user content. L0's shadow scan is a STRUCTURAL secret-leak guard: the
 *   integration-registry.cjs projection it consumes never carries headers,
 *   the full url, or env, so no Authorization value or other header value
 *   can reach this layer's output even by accident.
 *
 * fail-fast cascade: if layer N fails (N >= 1), layers N+1..6 are SKIPPED
 *   with reason="skipped-prior-layer-failed" so the report points at the
 *   FIRST failure, not the cascade noise. L0 (index 0) is the one
 *   exception: its own ok=false never triggers this skip (see the `i > 0`
 *   gate in checkBrainSmoke below) -- a shadow finding is information
 *   layered ON TOP of the in-process probe below it, never a substitute for
 *   running that probe.
 *
 * HARD RULE: no em-dashes anywhere in this file.
 */

const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');

// Layer registry. Wire-locked: the shell harness asserts id strings + order.
const LAYERS = Object.freeze([
  Object.freeze({ id: 'origin_shadow',    name: 'L0 origin and shadow connector' }),
  Object.freeze({ id: 'plugin_root',      name: 'L1 plugin-root-resolver' }),
  Object.freeze({ id: 'origin_configured', name: 'L2 theo-origin-configured' }),
  Object.freeze({ id: 'https_schema',     name: 'L3 HTTPS schema probe' }),
  Object.freeze({ id: 'stdio_handshake',  name: 'L4 MCP stdio handshake' }),
  Object.freeze({ id: 'e2e_brain_schema', name: 'L5 e2e brain_schema via shim' }),
  Object.freeze({ id: 'store_identity',   name: 'L6 store identity' }),
]);

const STDIO_TIMEOUT_MS = Number(process.env.MINDRIAN_BRAIN_SMOKE_TIMEOUT_MS) || 10000;
const OVERALL_BUDGET_MS = 30000;

// L6 store-identity constants (quick task 260819-c9b, WS-E1).
// CANON_BRAIN_URL: the canon default endpoint (mirrors the literal in
//   lib/core/brain-client.cjs's BRAIN_URL const). An explicit
//   MINDRIAN_BRAIN_URL override is allowed and reported as such; it is not
//   itself a failure. An endpoint that is neither canon nor an explicit
//   override is a FAIL naming the resolved endpoint. This is the one
//   deliberate SECOND origin literal in the repo (tests/test-339-origin-
//   single-source.cjs allowlists exactly this file, alongside brain-
//   client.cjs itself, for exactly this reason): this constant answers
//   "is the resolved endpoint the canon one", so deriving it from
//   getBrainUrl() would make the comparison always true and destroy the
//   check outright. It moves in the SAME commit as brain-client.cjs line 24
//   (D-13 locked, phase 339, 2026-09-03) because it is a VALUE, not a
//   mechanism -- the flip only, no new machinery here.
// CANON_NODE_FLOOR / THEO_NODE_FLOOR: below the live node count for the
//   RESOLVED origin, the store is reported thin, naming the count and the
//   floor. PER ORIGIN, selected via THEO_ORIGINS (required from brain-
//   client.cjs, never re-declared here) so a MINDRIAN_BRAIN_URL rollback to
//   the incumbent restores the incumbent's 29000 floor in the same motion
//   that moves the URL and the alias vocabulary back -- one lever, not two.
//   THEO_NODE_FLOOR moved from 1000 to 27000 in quick task 260911-axz
//   (AXZ-01). The old prose argued a tight number would be stale within
//   days because Theo's canon was growing from 712 to 1,253 nodes; that
//   argument expired. Measured live on 2026-09-11, Theo holds 27,951 nodes,
//   so 27,000 is a 3.4 percent margin below the measured floor -- close to
//   the incumbent's own posture (29,000 against roughly 29,200, about 1
//   percent). A floor of 1000 against a 27,951-node live store would pass a
//   96 percent content loss; that is not a floor, it is a rubber stamp.
// STALE_REPLICA_NODE_COUNT: the frozen, roughly-July signature of the
//   retired replica store (the pre-migration onrender host, now decommissioned).
//   Seeing exactly this count means the wire is pointed at a copy, not
//   canon -- a NAMED failure (stale_replica_signature) rather than a
//   generic count miss, checked BEFORE the generic floor so the named
//   reason always wins. A not-ok from this layer is information-only for
//   the release train (scripts/doctor.cjs:1400-1401) EXCEPT for this named
//   reason, which is precisely why leaving it broken would be an honesty
//   failure: it would leave a real signal permanently red and destroy the
//   sense's ability to detect a genuinely wrong endpoint later.
const { THEO_ORIGINS } = require('../brain-client.cjs');
const CANON_BRAIN_URL = 'https://theo-mcp.onrender.com';
const CANON_NODE_FLOOR = 29000;
const THEO_NODE_FLOOR = 27000;
const STALE_REPLICA_NODE_COUNT = 28325;
// RETIRED_BRAIN_HOSTS (quick 261118-o1d): the retired Memgraph-era host. Render answers 503 Service
// Suspended there as of 2026-11-18; a Claude Code MCP entry or a MINDRIAN_BRAIN_URL at this host makes
// Claude report Theo off. This file is one of the two files tests/test-339-origin-single-source.cjs
// allows to hold an onrender origin literal, so the brain-origin doctor module requires this constant.
const RETIRED_BRAIN_HOSTS = Object.freeze(['pws-brain-mcp.onrender.com']);

// GraphRagMeta stamp read: one bounded LIMIT 1 read projecting only the
// stamp fields, reused through the existing brain-client query() chokepoint
// (Canon Part 7: no new server-side tool minted for this). The stamp is
// being introduced Brain-side (handoff section 7 item e); today it may not
// carry schema_version / last_reconciled yet -- that absence is expected
// and never fails the layer.
const GRAPHRAG_STAMP_CYPHER = 'MATCH (m:GraphRagMeta) RETURN m.schema_version AS schema_version, '
  + 'm.last_reconciled AS last_reconciled, m.refreshed_at AS refreshed_at LIMIT 1';

// Phase 250-01 (HONEST-01): the four typed refusal statuses from
// lib/core/refusal-messaging.cjs's refusalResponse (renamed from
// tier0-messaging.cjs in Phase 252-01, SWEEP-01). Quick 261005-l8g removed the
// legacy keyless sentinel from this list; the statuses are the sibling
// statuses for unreachable/tier_denied/not_ready.
// Phase 259 (TRUST-01): a fifth structured status, BRAIN_RATE_LIMITED, from
// refusal-messaging.cjs's new rate_limited refusal kind (F-09 Option B).
// Without this, doctor's recognizer at the indexOf check below would not
// recognize a structured rate-limited refusal and would report it as an
// unstructured failure -- the same class of dishonesty this phase closes.
// Phase 257 (LOCUS-01, D-03): a sixth structured status, BRAIN_EGRESS_BLOCKED,
// from refusal-messaging.cjs's new egress_blocked refusal kind. Without this,
// doctor's recognizer at the indexOf check below would report a structured
// Canon Part 8 constitutional refusal as an unstructured failure -- the same
// dishonesty class this phase closes.
const STRUCTURED_REFUSAL_STATUSES = Object.freeze([
  'BRAIN_UNREACHABLE',
  'BRAIN_TIER_DENIED',
  'GRAPH_NOT_READY',
  'BRAIN_RATE_LIMITED',
  'BRAIN_EGRESS_BLOCKED',
]);

function _now() { return Date.now(); }

// Phase 412 plan 10 (T-412-41): one cap per live Theo read (theo_health, vocabulary_snapshot). The default is the
// stdio timeout; opts.liveReadCapMs is the test seam.
function _liveReadCap(opts) {
  const n = Number(opts && opts.liveReadCapMs);
  return Number.isFinite(n) && n > 0 ? n : STDIO_TIMEOUT_MS;
}

// _cappedRead(fn, ms) -> {ok: true, value} or {ok: false}. Never throws; a rejection or the cap gives ok false.
// fn(signal) gets an AbortSignal that is aborted at the cap, so the production read stops its request (codex B1).
async function _cappedRead(fn, ms) {
  const ac = new AbortController();
  let timer = null;
  const capped = new Promise(function (resolve) {
    // Not unref'd: a hung read must end at the cap, not when the event loop drains.
    timer = setTimeout(function () { ac.abort(); resolve({ ok: false }); }, ms);
  });
  try {
    return await Promise.race([
      Promise.resolve().then(function () { return fn(ac.signal); })
        .then(function (v) { return { ok: true, value: v }; }, function () { return { ok: false }; }),
      capped,
    ]);
  } catch (_e) {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

// _liveTool(opts, tool, cap) -> fn(signal): one direct callTool read with {} (T-412-42). No transport retry, no
// rate-limit retry, a redirect is an error and an MCP tool error result is null (the plan 05 destination read
// options). It bypasses the 30 minute method-read cache so a deploy between two doctor runs is seen (codex M3).
// opts.mockCallTool is the test seam for brain-client callTool.
function _liveTool(opts, tool, cap) {
  return function (signal) {
    const callTool = opts.mockCallTool || require('../brain-client.cjs').callTool;
    return callTool(tool, {}, {
      signal: signal, retryMax: 0, rateLimitRetries: 0, timeoutMs: cap, redirect: 'error', toolErrorNull: true,
    });
  };
}

// The vocabulary_snapshot result is {status, data, cached} (brain-client _methodRead); a bare payload also counts.
function _vocabularySha(snap) {
  if (!snap || typeof snap !== 'object') return null;
  const data = snap.data && typeof snap.data === 'object' ? snap.data : snap;
  return typeof data.vocabulary_sha256 === 'string' && data.vocabulary_sha256 ? data.vocabulary_sha256 : null;
}

// Phase 412 plan 10: the live doctor checks over one theo_health read (done by the caller) and one
// vocabulary_snapshot read. The vocabulary read runs only when theo_health answered: an unreachable Theo is
// reported once, and the doctor does not wait on a second cap. Both reads send {} (no room data, T-412-42).
// A vocabulary read that fails while theo_health answered is reported in theo-method-pin-live (codex M1).
// The pin is read once and shared by both points (codex m1). Returns {destination_verified, points}. Never throws.
async function _liveChecks(opts, healthIn, resolvedOrigin, cap) {
  let health = healthIn;
  const out = { destination_verified: 'health_unreachable', points: {} };
  let brainClient = null;
  const bc = function () {
    if (!brainClient) brainClient = require('../brain-client.cjs');
    return brainClient;
  };
  try {
    const v = bc().destinationVerdict(health, resolvedOrigin);
    out.destination_verified = v && v.ok ? 'pass' : ((v && v.reason) || 'health_unreachable');
  } catch (_e) {
    out.destination_verified = 'health_unreachable';
  }

  let vocabSha = null;
  const ctx = Object.assign({}, opts.pinCheckCtx || {});
  // Codex round 2 m3: a callTool sentinel (an own error key: 403, 429 and the rest) is not an answer.
  if (health && Object.prototype.hasOwnProperty.call(health, 'error')) health = null;
  if (health) {
    const vocabFn = opts.mockVocabularySnapshot || _liveTool(opts, 'vocabulary_snapshot', cap);
    const r = await _cappedRead(vocabFn, cap);
    if (r.ok) vocabSha = _vocabularySha(r.value);
    if (!vocabSha) ctx.theoVocabularyUnavailable = true;
  } else {
    ctx.theoHealthUnavailable = true;
  }
  const own = function (o, k) { return o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined; };
  const stamp = own(health, 'build_stamp');
  const nest = own(health, 'nest_contract');
  const buildSha = own(stamp, 'sha');
  const canonSha = own(nest, 'canon_sha256');
  if (typeof buildSha === 'string' && buildSha) ctx.theoBuildSha = buildSha;
  if (vocabSha) ctx.theoVocabularySha256 = vocabSha;
  if (typeof canonSha === 'string' && canonSha) ctx.theoCanonSha256 = canonSha;
  // Codex round 2 M5: theo_health answered without a canon sha, so the D-04 canon compare cannot run.
  else if (health) ctx.theoCanonUnavailable = true;

  let pinModule = null;
  let read = { error: 'the pin module did not load' };
  try {
    pinModule = require('./theo-method-pin-module.cjs');
    read = pinModule.readPin(ctx);
    ctx.pinRead = read; // codex round 1 and 2 m1: one read, shared, also when it fails
    out.points['theo-method-pin-live'] = pinModule.check(ctx);
  } catch (e) {
    out.points['theo-method-pin-live'] = { status: 'error', detail: 'theo-method-pin-live: ' + ((e && e.message) || String(e)) };
  }
  try {
    out.points['section-job-canon-drift'] = pinModule && read.pin
      ? pinModule.checkSectionCanon(read.pin, { canonPath: opts.sectionCanonPath })
      : { status: 'ok', detail: 'section-job-canon-drift: not comparable (the pin cannot be read)' };
  } catch (e) {
    out.points['section-job-canon-drift'] = { status: 'error', detail: 'section-job-canon-drift: ' + ((e && e.message) || String(e)) };
  }
  return out;
}

async function _runLayer(_name, fn) {
  const t0 = _now();
  try {
    const r = await fn();
    const out = { ok: !!r.ok, reason: r.reason || (r.ok ? 'pass' : 'fail'), ms: _now() - t0 };
    // Optional evidence payload (L6 store_identity supplies one; L1-L5 do
    // not, so their rows keep their exact pre-existing shape).
    if (r.payload !== undefined) out.payload = r.payload;
    return out;
  } catch (e) {
    return { ok: false, reason: 'exception: ' + (e && e.message ? e.message : String(e)), ms: _now() - t0 };
  }
}

// L0 -- origin and shadow connector (quick task 260911-axz, AXZ-01).
//
// Three things in one row, always attempted, never throwing to the caller:
//
// (a) Shadow scan. Reads Claude Code's OWN config (~/.claude.json by
//     default) through the ONE scoped reader lib/core/integration-
//     registry.cjs exports (readScopedMcpServers), never a second reader.
//     Filters for name === 'mindrian-brain' at either scope Claude Code
//     recognizes for this file (user = top-level mcpServers, local =
//     projects[dir].mcpServers). A repo's own .mcp.json ("project" scope in
//     Claude Code's vocabulary, where the plugin ships its stdio shim) is
//     structurally never read by this reader, so it is never flagged.
//
// (b) Resolved-origin row, reported whether or not a shadow was found: the
//     endpoint getBrainUrl() resolves to, whether it is a Theo origin, and
//     whether MINDRIAN_BRAIN_URL overrode it. This is information, not a
//     verdict; a non-Theo origin under an explicit override is not itself
//     a failure (mirrors L6's own canon/override distinction).
//
// (c) theo_health, best effort, mirroring L6's GraphRagMeta stamp
//     discipline: wrapped in try/catch, degrading silently to no health
//     data on any rejection. It NEVER changes the verdict below. Only
//     { mode, build_sha } are ever projected onto the payload --
//     `instanceUri`, `quarantineCode`, and `serverAgent` are never copied
//     (T-axz-02).
//
// (d) install_id_present (Quick 260911-iko, T-iko-02): whether the opaque
//     per-install id (lib/core/install-id.cjs) can be read from the state
//     dir. This row carries the BOOLEAN ONLY and NEVER the id value -- it
//     reads through peekInstallId, which never mints, so running doctor
//     can never create the id it is reporting on. A missing id is
//     information, never a failure: it never changes the verdict below,
//     exactly as the origin and health halves already do not.
//
// Verdict: ok is false if and only if at least one mindrian-brain shadow
// entry was found. The origin and health halves are information, never the
// verdict, exactly as L6 treats canon/override as information separate from
// its own count-floor verdict.
async function _layer0(opts) {
  const scopedServersFn = opts.mockScopedServers
    || require('../integration-registry.cjs').readScopedMcpServers;
  const scoped = scopedServersFn({ configPath: opts.claudeConfigPath, projectDir: opts.projectDir }) || [];
  const shadows = scoped
    .filter(function (e) { return e && e.name === 'mindrian-brain'; })
    .map(function (e) { return { name: e.name, scope: e.scope, url_host: e.url_host }; });

  const brainUrlFn = opts.mockBrainUrl || (() => require('../brain-client.cjs').getBrainUrl());
  const resolved_origin = brainUrlFn();
  const is_theo = THEO_ORIGINS.indexOf(resolved_origin) !== -1;
  const override = !!(process.env.MINDRIAN_BRAIN_URL && process.env.MINDRIAN_BRAIN_URL.length > 0);

  const payload = { resolved_origin: resolved_origin, is_theo: is_theo, override: override, shadows: shadows };

  // Quick 260911-iko (D-03, T-iko-02): install_id_present, a BOOLEAN ONLY,
  // never the value. Uses peekInstallId, NOT getInstallId, so a diagnostic
  // run never mints the thing it is reporting on. A missing install id is
  // information, never a failure -- this never changes the verdict below,
  // exactly as the origin and health halves already are.
  try {
    const installIdFn = opts.mockInstallId
      || (() => require('../install-id.cjs').peekInstallId());
    payload.install_id_present = typeof installIdFn() === 'string';
  } catch (_e) {
    payload.install_id_present = false;
  }

  const cap = _liveReadCap(opts);
  // Phase 412 plan 10: the read is capped (T-412-41), so a hung Theo cannot stall the doctor. The production read
  // makes 1 call with no retry, aborts at the cap and nulls a redirect or a tool error result (codex round 1 B1, M2).
  const theoHealthFn = opts.mockTheoHealth || _liveTool(opts, 'theo_health', cap);
  const healthRead = await _cappedRead(theoHealthFn, cap);
  const health = healthRead.ok && healthRead.value && typeof healthRead.value === 'object' ? healthRead.value : null;
  if (health) {
    const theo_health = { mode: health.mode };
    if (health.build_stamp && health.build_stamp.sha) theo_health.build_sha = health.build_stamp.sha;
    payload.theo_health = theo_health;
  }
  // Degrade to no theo_health silently -- never changes the verdict.

  // Phase 412 plan 10 (design 5.6, E9, D-04, R4, O1): the live checks. Information only: they never change the
  // verdict below and never throw. They attach destination_verified to this payload, and checkBrainSmoke lifts
  // the two points (theo-method-pin-live, section-job-canon-drift) to the result.
  const live = await _liveChecks(opts, health, resolved_origin, cap);
  payload.destination_verified = live.destination_verified;
  Object.defineProperty(payload, '_livePoints', { value: live.points, enumerable: false });

  const scopeNote = 'this check reads Claude Code\'s ~/.claude.json only; Claude Desktop and Cowork '
    + 'keep the mindrian-brain connector by design (docs/339-NOTE-theo-desktop-connector-key.md), '
    + 'so a Desktop config is never read and never flagged';

  if (shadows.length === 0) {
    let reason = 'no shadowing mindrian-brain entry found; resolved origin=' + resolved_origin
      + ' is_theo=' + is_theo + (override ? ' (MINDRIAN_BRAIN_URL override active)' : '') + '. ' + scopeNote + '.';
    return { ok: true, reason: reason, payload: payload };
  }

  const shadowLines = shadows.map(function (s) {
    return 'shadowing Claude Code MCP entry `mindrian-brain` at ' + s.scope + ' scope (host=' + s.url_host
      + ') shadows the plugin\'s own stdio shim; the plugin provides this server, so remove the duplicate: '
      + '`claude mcp remove mindrian-brain -s ' + s.scope + '`';
  });
  const reason = shadowLines.join(' | ') + '. resolved origin=' + resolved_origin + ' is_theo=' + is_theo
    + '. ' + scopeNote + '.';
  return { ok: false, reason: reason, payload: payload };
}

// L1 -- plugin-root-resolver. Reuses lib/core/active-plugin-root.cjs.
async function _layer1(opts) {
  const fn = opts.mockResolveRoot
    || require('../active-plugin-root.cjs').resolveActivePluginRoot;
  const r = fn();
  if (!r || !r.root) {
    const src = (r && r.source) ? r.source : 'unknown';
    return { ok: false, reason: 'plugin root not resolved (source=' + src + ')' };
  }
  return { ok: true, reason: 'resolved (source=' + r.source + ', topology=' + (r.topology || 'unknown') + ')' };
}

// L2 -- origin-configured. Reuses brain-client.cjs::isAvailable(): Theo is
// called bare, so a configured origin is the only precondition (no key to
// resolve, nothing to register).
async function _layer2(opts) {
  const fn = opts.mockAvailable
    || (() => require('../brain-client.cjs').isAvailable());
  const available = fn();
  if (!available) {
    return { ok: false, reason: 'no Theo origin configured (MINDRIAN_BRAIN_URL is empty)' };
  }
  return { ok: true, reason: 'Theo origin configured' };
}

// L3 -- schema probe. Reuses lib/core/brain-client.cjs::schema(). Catches the
// #19 cache-stale + #21 schema-shape rows at this layer.
async function _layer3(opts) {
  const schemaFn = opts.mockSchema
    || (async () => require('../brain-client.cjs').schema());
  const r = await schemaFn();
  if (r == null) {
    return { ok: false, reason: 'schema probe returned null (Brain unreachable)' };
  }
  return { ok: true, reason: 'schema probe returned non-null payload' };
}

function _resolveShimPath(opts) {
  return opts.shimPath
    || path.resolve(__dirname, '..', '..', '..', 'scripts', 'mindrian-brain-mcp-client.cjs');
}

// L4 -- MCP stdio handshake. Spawns the bundled shim and asserts initialize
// resolves with serverInfo.name === 'mindrian-brain' within STDIO_TIMEOUT_MS.
async function _layer4(opts) {
  const shimPath = _resolveShimPath(opts);
  if (!opts.mockSpawn && !fs.existsSync(shimPath)) {
    return { ok: false, reason: 'shim binary not found at ' + shimPath };
  }
  const orchestrator = opts.mockSpawn || _spawnAndHandshake;
  return orchestrator(shimPath, Object.assign({}, opts, { intent: 'handshake' }));
}

// L5 -- end-to-end brain_schema via the shim's tools/call. After initialize
// succeeds, send a tools/call brain_schema and accept either a real schema
// payload OR a structured refusal (the second case is expected when Theo is
// unreachable; the L5 contract is "the shim ANSWERED over the stdio path",
// not "the Brain returned a schema").
async function _layer5(opts) {
  const shimPath = _resolveShimPath(opts);
  if (!opts.mockSpawn && !fs.existsSync(shimPath)) {
    return { ok: false, reason: 'shim binary not found at ' + shimPath };
  }
  const orchestrator = opts.mockSpawn || _spawnAndHandshake;
  return orchestrator(shimPath, Object.assign({}, opts, { intent: 'e2e_brain_schema' }));
}

// Real stdio orchestrator. opts.intent in { 'handshake', 'e2e_brain_schema' }.
// Wraps spawn + JSON-RPC initialize + (optional) tools/call + timeout +
// SIGTERM-on-resolve. Resolves with { ok, reason } -- never throws -- so the
// caller sees a structured FAIL row instead of an unhandled rejection.
function _spawnAndHandshake(shimPath, opts) {
  return new Promise((resolve) => {
    const proc = spawn(process.execPath, [shimPath], {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: process.env,
    });
    const timer = setTimeout(function () {
      try { proc.kill('SIGTERM'); } catch (_) { /* ignore */ }
      resolve({ ok: false, reason: opts.intent + ' timed out after ' + STDIO_TIMEOUT_MS + 'ms' });
    }, STDIO_TIMEOUT_MS);

    let buf = '';
    proc.stdout.on('data', function (chunk) {
      buf += chunk.toString('utf8');
      const lines = buf.split('\n');
      buf = lines.pop();
      for (const line of lines) {
        if (!line.trim()) continue;
        let msg;
        try { msg = JSON.parse(line); }
        catch (_) { continue; /* non-JSON line: ignore (stderr boot noise) */ }

        if (msg.id === 1 && msg.result && msg.result.serverInfo) {
          const serverName = msg.result.serverInfo.name;
          if (opts.intent === 'handshake') {
            clearTimeout(timer);
            try { proc.kill('SIGTERM'); } catch (_) { /* ignore */ }
            if (serverName === 'mindrian-brain') {
              return resolve({
                ok: true,
                reason: 'handshake succeeded, server=mindrian-brain v' + msg.result.serverInfo.version,
              });
            }
            return resolve({ ok: false, reason: 'unexpected serverInfo.name=' + serverName });
          }
          // L5: initialize succeeded, send tools/call brain_schema.
          try {
            proc.stdin.write(JSON.stringify({
              jsonrpc: '2.0', id: 2, method: 'tools/call',
              params: { name: 'brain_schema', arguments: {} },
            }) + '\n');
          } catch (e) {
            clearTimeout(timer);
            try { proc.kill('SIGTERM'); } catch (_) { /* ignore */ }
            return resolve({ ok: false, reason: 'tools/call write error: ' + e.message });
          }
          continue;
        }

        if (msg.id === 2 && msg.result && msg.result.content) {
          clearTimeout(timer);
          try { proc.kill('SIGTERM'); } catch (_) { /* ignore */ }
          const c0 = msg.result.content[0];
          const text = c0 && c0.text;
          let parsed;
          try { parsed = JSON.parse(text); } catch (_) { parsed = { text: text }; }
          // Phase 250-01 (HONEST-01): recognize every refusal status as a
          // STRUCTURED result. A structured refusal counts as "the shim
          // ANSWERED over the stdio path", honestly named per kind.
          if (parsed && STRUCTURED_REFUSAL_STATUSES.indexOf(parsed.status) !== -1) {
            const kindNote = (parsed && typeof parsed.kind === 'string') ? ', kind=' + parsed.kind : '';
            return resolve({
              ok: true,
              reason: 'e2e brain_schema returned a structured refusal (status=' + parsed.status + kindNote + ')',
            });
          }
          return resolve({ ok: true, reason: 'e2e brain_schema returned a payload' });
        }
      }
    });

    proc.stderr.on('data', function () { /* swallow shim startup line + stderr noise */ });
    proc.on('error', function (err) {
      clearTimeout(timer);
      resolve({ ok: false, reason: 'spawn error: ' + err.message });
    });

    try {
      proc.stdin.write(JSON.stringify({
        jsonrpc: '2.0', id: 1, method: 'initialize',
        params: {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: { name: 'class-m-smoke', version: '1.0' },
        },
      }) + '\n');
    } catch (e) {
      clearTimeout(timer);
      try { proc.kill('SIGTERM'); } catch (_) { /* ignore */ }
      resolve({ ok: false, reason: 'initialize write error: ' + e.message });
    }
  });
}

// L6 -- store identity. Mirrors the _layer3 seam idiom: every Brain call
// goes through opts.mock* seams first, falling back to the real
// brain-client.cjs chokepoints. Reads store metadata only (endpoint, live
// node count, GraphRagMeta stamp fields) -- zero user content (Canon
// Part 8).
async function _layer6(opts) {
  const brainUrlFn = opts.mockBrainUrl
    || (() => require('../brain-client.cjs').getBrainUrl());
  const statsFn = opts.mockStats
    || (async () => require('../brain-client.cjs').stats());
  const queryFn = opts.mockQuery
    || (async (cypher) => require('../brain-client.cjs').query(cypher));

  const endpoint = brainUrlFn();
  const override = !!(process.env.MINDRIAN_BRAIN_URL && process.env.MINDRIAN_BRAIN_URL.length > 0);
  const canon = endpoint === CANON_BRAIN_URL;
  if (!canon && !override) {
    return { ok: false, reason: 'endpoint is neither canon nor an explicit override (endpoint=' + endpoint + ')' };
  }

  const statsResult = await statsFn();
  if (statsResult == null || typeof statsResult !== 'object') {
    return { ok: false, reason: 'brain_stats returned null (Brain unreachable)' };
  }
  // Phase 339, 2026-09-03 (D-12b prep half, FLIP-11): dual-shape node count
  // read, additive and inert against the incumbent. The incumbent's
  // brain_stats emits totalRecordCount; Theo's brain_stats
  // (/home/jsagi/Theo/src/mcp/content/brain-stats.ts:211-216) returns
  // nodes, relationships, labels and diagnostics, with no totalRecordCount
  // at all -- wire shape confirmed live at execution time (Assumption A10
  // discharge, one read-only brain_stats call against Theo): the tool
  // result's content[0].text JSON.parses to exactly { nodes, relationships,
  // labels, diagnostics } at the TOP LEVEL, not nested under a further
  // wrapper, so no additional unwrapping is needed here -- the existing
  // brain-client.cjs callTool() unwrap already lands statsResult in this
  // same flat shape for both origins. totalRecordCount is recognized
  // FIRST and nodes SECOND, in this one adjacent block rather than two
  // separate branches, because this layer must work on either side of a
  // rollback rather than being retargeted from one shape to the other.
  // Recognizing totalRecordCount first is the proof of inertness: the
  // incumbent emits it, so it is matched before nodes is ever consulted,
  // and today's behavior cannot change. No constant VALUE moves here --
  // the values (CANON_BRAIN_URL, CANON_NODE_FLOOR, STALE_REPLICA_NODE_COUNT)
  // are what the flip commit carries (D-13), and this read is written so
  // that when they move, only they move.
  let nodeCount;
  if (typeof statsResult.totalRecordCount === 'number' && Number.isFinite(statsResult.totalRecordCount)) {
    nodeCount = statsResult.totalRecordCount;
  } else if (typeof statsResult.nodes === 'number' && Number.isFinite(statsResult.nodes)) {
    nodeCount = statsResult.nodes;
  } else {
    return { ok: false, reason: 'brain_stats carried no usable totalRecordCount or nodes field' };
  }

  // Phase 339, 2026-09-03 (FLIP-11, D-12b, D-13 locked): the floor is PER
  // ORIGIN, selected through the SAME THEO_ORIGINS set the alias table
  // keys on (required above, never re-declared here). This is a VALUE
  // moving with the origin, not a mechanism: a MINDRIAN_BRAIN_URL rollback
  // to the incumbent resolves endpoint back to the incumbent, which
  // resolves nodeFloor back to CANON_NODE_FLOOR (29000) in the same motion,
  // so the assertion is never dropped and never silently retargeted.
  const nodeFloor = THEO_ORIGINS.indexOf(endpoint) !== -1 ? THEO_NODE_FLOOR : CANON_NODE_FLOOR;

  // Check the named stale-replica signature FIRST, before the generic
  // floor, so the named reason always wins the reason line.
  let ok = true;
  let reason;
  if (nodeCount === STALE_REPLICA_NODE_COUNT) {
    ok = false;
    reason = 'stale_replica_signature: node_count=' + nodeCount + ' matches the retired replica, endpoint=' + endpoint;
  } else if (nodeCount < nodeFloor) {
    ok = false;
    reason = 'node_count=' + nodeCount + ' below floor=' + nodeFloor;
  } else {
    reason = 'node_count=' + nodeCount + ' at or above floor=' + nodeFloor + ', endpoint=' + endpoint;
  }

  const payload = { endpoint: endpoint, node_count: nodeCount, canon: canon, override: override };

  // GraphRagMeta stamp: one bounded best-effort read. Never changes the
  // verdict above and never throws -- any failure degrades to "no stamp"
  // silently (the stamp is being introduced Brain-side; absence today is
  // expected, not a failure).
  try {
    const stampResult = await queryFn(GRAPHRAG_STAMP_CYPHER);
    if (stampResult && Array.isArray(stampResult.records) && stampResult.records.length > 0) {
      const row = stampResult.records[0];
      const stamp = {};
      if (row.schema_version != null) stamp.schema_version = row.schema_version;
      if (row.last_reconciled != null) stamp.last_reconciled = row.last_reconciled;
      if (row.refreshed_at != null) stamp.refreshed_at = row.refreshed_at;
      if (Object.keys(stamp).length > 0) payload.stamp = stamp;
    }
  } catch (_e) {
    // Degrade to no stamp silently.
  }

  return { ok: ok, reason: reason, payload: payload };
}

/**
 * Run the 7-layer Brain smoke probe with fail-fast cascade.
 *
 * @param {{
 *   mockResolveRoot?:     function,
 *   mockAvailable?:       function,
 *   mockSchema?:          function,
 *   mockSpawn?:           function,
 *   shimPath?:            string,
 *   mockBrainUrl?:        function,
 *   mockStats?:           function,
 *   mockQuery?:           function,
 *   mockScopedServers?:   function,
 *   mockTheoHealth?:      function,
 *   mockInstallId?:       function,
 *   mockVocabularySnapshot?: function,  (phase 412 plan 10)
 *   mockCallTool?:        function,     (phase 412 plan 10: brain-client callTool for the live reads)
 *   pinCheckCtx?:         object,       (phase 412 plan 10: pinPath, _refresh seams of the pin module)
 *   liveReadCapMs?:       number,       (phase 412 plan 10: the cap of each live Theo read)
 *   sectionCanonPath?:    string,       (phase 412 plan 10)
 *   claudeConfigPath?:    string,
 *   projectDir?:          string,
 * }} [opts]
 * @returns {Promise<{ok:boolean, layers:Array<{id,name,ok,reason,ms,payload?}>, overall_ms:number,
 *   destination_verified?:string, points?:{'theo-method-pin-live':object, 'section-job-canon-drift':object}}>}
 */
async function checkBrainSmoke(opts) {
  const o = opts || {};
  const t0 = _now();
  const out = { ok: true, layers: [], overall_ms: 0 };
  let prevOk = true;
  const layerFns = [_layer0, _layer1, _layer2, _layer3, _layer4, _layer5, _layer6];
  for (let i = 0; i < LAYERS.length; i++) {
    const meta = LAYERS[i];
    if (!prevOk) {
      out.layers.push({ id: meta.id, name: meta.name, ok: false, reason: 'skipped-prior-layer-failed', ms: 0 });
      out.ok = false;
      continue;
    }
    const r = await _runLayer(meta.name, function () { return layerFns[i](o); });
    const row = { id: meta.id, name: meta.name, ok: r.ok, reason: r.reason, ms: r.ms };
    if (r.payload !== undefined) row.payload = r.payload;
    // Phase 412 plan 10: lift the L0 live checks to the result. They never change out.ok.
    if (i === 0 && r.payload && typeof r.payload === 'object') {
      if (r.payload.destination_verified !== undefined) out.destination_verified = r.payload.destination_verified;
      if (r.payload._livePoints) out.points = r.payload._livePoints;
    }
    out.layers.push(row);
    if (!r.ok) {
      out.ok = false;
      // L0 (i === 0) is the one layer whose failure never blinds the
      // cascade: the in-process probe through brain-client.cjs (L1-L6) is
      // still valid and still worth running even when a shadow entry is
      // present, so the report must carry BOTH the shadow finding and the
      // six layers' own verdicts. A short circuit here would trade one
      // blind spot (L1-L6 cannot see a Claude Code config shadow) for
      // another (a shadow finding would hide whether the in-process probe
      // itself is healthy).
      if (i > 0) prevOk = false;
    }
  }
  out.overall_ms = _now() - t0;
  if (out.overall_ms > OVERALL_BUDGET_MS) {
    out.ok = false;
    out.layers.push({
      id: 'budget', name: 'overall-budget', ok: false,
      reason: 'overall_ms ' + out.overall_ms + ' > ' + OVERALL_BUDGET_MS, ms: 0,
    });
  }
  return out;
}

/**
 * Class M is diagnostic-only. There is no auto-remediation path: the 7
 * failure surfaces require user action (install / restart /
 * repoint the endpoint at canon / remove a shadowing connector). This
 * function exists for symmetry with classes that DO support --fix.
 *
 * @param {object} _result  the checkBrainSmoke result (unused; signature parity)
 * @returns {{fixed: false, reason: string}}
 */
function fixBrainSmoke(_result) {
  return {
    fixed: false,
    reason: 'class-m is diagnostic-only; remediation requires user action: install / restart',
  };
}

// Phase 257 (LOCUS-01, D-03), Task 2 Arm 5: exported so
// tests/test-257-refusal-egress-kind.cjs can assert the refusal-vocabulary /
// doctor-recognizer coupling structurally, without re-declaring this list.
// THEO_NODE_FLOOR / CANON_NODE_FLOOR additively exported (quick task
// 260911-axz) so the floor is assertable without re-typing the number in a
// test.
module.exports = {
  checkBrainSmoke,
  LAYERS,
  fixBrainSmoke,
  STDIO_TIMEOUT_MS,
  STRUCTURED_REFUSAL_STATUSES,
  CANON_BRAIN_URL,
  RETIRED_BRAIN_HOSTS,
  THEO_NODE_FLOOR,
  CANON_NODE_FLOOR,
};
