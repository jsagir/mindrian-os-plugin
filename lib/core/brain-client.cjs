'use strict';

/**
 * Theo HTTP Client -- calls the remote teaching graph (Theo) over HTTP.
 * Default is `https://theo-mcp.onrender.com`, a BARE origin (no path, no
 * trailing slash): this client appends `/mcp` for tool calls, so a `/mcp`
 * suffix here would yield `/mcp/mcp` and a trailing slash a double slash,
 * both 404 and both rendered as "unreachable" rather than a configuration
 * error. Override via the MINDRIAN_BRAIN_URL env var, the per-install
 * rollback lever; that lever (and the fleet-wide patch-release revert of
 * this line) is valid only while the previous origin is still running,
 * because pointing it at a suspended service is a second outage stacked on
 * the first, arriving exactly when the operator is under pressure.
 *
 * Replaces direct MCP tool calls (mcp__neo4j-brain__*, mcp__pinecone-brain__*)
 * with a single HTTP API that handles the graph backend.
 *
 * THE CLIENT CALLS THEO BARE (quick 261005-l8g, SEED-119 ruling 2026-10-05).
 * Theo needs no credential: `tools/list` answers HTTP 200 with the full tool
 * list with no Authorization header at all (Phase 369.2 Phase 0 fixture J2).
 * So this client sends none, resolves none, registers nothing and writes no
 * token file. There is no availability gate beyond a configured origin; a
 * real outage surfaces as the existing `unreachable` refusal (callTool()
 * returns null on a transport failure and the shim renders it).
 *
 * Usage in commands/skills:
 *   const brain = require('./brain-client.cjs');
 *   const result = await brain.query('MATCH (f:Framework) RETURN f.name LIMIT 5');
 *   const result = await brain.search('innovation framework');
 *   const schema = await brain.schema();
 */

// Phase 339, 2026-09-03 (FLIP-10, D-13 locked): the flip. BARE origin only --
// no path, no trailing slash -- because `${BRAIN_URL}/mcp` is formed by
// appending below. This does NOT change: input arg keys (byte-for-byte unchanged, tests/test-247-contract-
// client.cjs stays green untouched), the shim server key `mindrian-brain`,
// BRAIN_TOOL_MATCHER / hooks/hooks.json for the CLI surface, or the
// brain_query {rows, diagnostics} shape adaptation (already shipped at
// :927-945, commit 21fdd7bc). MINDRIAN_BRAIN_URL remains the per-install
// override and the one-line rollback lever.
const BRAIN_URL = process.env.MINDRIAN_BRAIN_URL || 'https://theo-mcp.onrender.com';

// Per-request hard timeout for every Brain HTTP call (init handshake + tool
// calls). Node's global fetch() has NO default timeout, so without this a
// slow/wedged Brain hangs the calling /mos: command indefinitely. The Render
// service answers in ~1-2s normally; 20s is a generous-but-bounded ceiling.
// Override via MINDRIAN_BRAIN_TIMEOUT_MS (brain-router wants ~2000 for Tier 3).
const BRAIN_REQUEST_TIMEOUT_MS = Number(process.env.MINDRIAN_BRAIN_TIMEOUT_MS) || 20000;

// Phase 250-01 (AVAIL-02, navigator ruling 2026-08-10): bounded transport
// retry budget around the single HTTP dispatch seam every Brain tool flows
// through (callTool()'s tools/call POST below). Retries ONLY transport-class
// outcomes -- network errors and 5xx responses -- BEFORE a blip ever becomes
// an unreachable refusal. NEVER retries 401/403 (validation-class, mapped to
// their own sentinels) or any other status; those are zero-retry by design
// (retrying an auth failure hammers auth, taxonomy-wrong per the data4sci
// four-class error taxonomy). Defensive numeric-env convention (repo-wide,
// e.g. BRAIN_REQUEST_TIMEOUT_MS above): an invalid override falls back to
// the default rather than throwing or disabling the feature silently.
const RETRY_MAX_DEFAULT = 2; // 2 retries = 3 attempts total.
const RETRY_BASE_MS_DEFAULT = 300; // 300ms, then 900ms (base * 3^attempt).

function _envNonNegativeInt(name, def) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return def;
  const n = Number(raw);
  return (Number.isFinite(n) && n >= 0) ? Math.floor(n) : def;
}

function _retryMax() {
  return _envNonNegativeInt('MINDRIAN_BRAIN_RETRY_MAX', RETRY_MAX_DEFAULT);
}

function _retryBaseMs() {
  return _envNonNegativeInt('MINDRIAN_BRAIN_RETRY_BASE_MS', RETRY_BASE_MS_DEFAULT);
}

function _sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Phase 259 (TRUST-01, D-01/D-02/D-03): a dedicated retry budget for HTTP
// 429 (rate limited), separate from AVAIL-02's RETRY_MAX_DEFAULT /
// RETRY_BASE_MS_DEFAULT above. Deliberately NOT reusing
// MINDRIAN_BRAIN_RETRY_MAX / MINDRIAN_BRAIN_RETRY_BASE_MS: those are the
// operator knob for transport blips (network errors, 5xx), and sharing
// them would let an operator who sets MINDRIAN_BRAIN_RETRY_MAX=0 for
// fast-fail silently also disable Retry-After honoring, regressing into
// the exact bug this phase closes. D-01/D-02's schedule (3 retries,
// 500/1000/2000ms) is also arithmetically distinct from AVAIL-02's (2
// retries, base * 3^attempt).
const RATE_LIMIT_RETRY_MAX_DEFAULT = 3; // 3 retries = 4 attempts total (D-01).
const RATE_LIMIT_BASE_MS_DEFAULT = 500; // 500ms, then 1000ms, then 2000ms (base * 2^attempt) (D-02).

function _rateLimitRetryMax() {
  return _envNonNegativeInt('MINDRIAN_BRAIN_RATELIMIT_RETRY_MAX', RATE_LIMIT_RETRY_MAX_DEFAULT);
}

function _rateLimitBaseMs() {
  return _envNonNegativeInt('MINDRIAN_BRAIN_RATELIMIT_BASE_MS', RATE_LIMIT_BASE_MS_DEFAULT);
}

// OQ-4: an explicit, operator-set, self-declaring ceiling on the wait --
// UNSET by default, which is what ships D-01 ("honor Retry-After exactly")
// literally, never a silent Math.min. The Brain's own limiter bounds
// Retry-After to its window (60s at defaults, verified against
// ProblemsWorthSolving-Brain src/http/rate-limit.mjs), so an operator
// only needs this when self-hosting a differently-configured limiter.
function _rateLimitMaxWaitMs() {
  const raw = process.env.MINDRIAN_BRAIN_RATELIMIT_MAX_WAIT_MS;
  if (raw === undefined || raw === '') return null;
  const n = Number(raw);
  return (Number.isFinite(n) && n >= 0) ? Math.floor(n) : null;
}

// Phase 259 (TRUST-01): parse a Retry-After header value into milliseconds.
// Returns null when the header is absent or unusable, meaning "fall back
// to the D-02 exponential schedule". Handles both RFC 9110 forms: the
// delay-seconds integer form (the Brain's own live wire shape, verified
// this session against its deployed limiter) and the HTTP-date form
// (defensive only -- no known live caller sends it). Never lets NaN, a
// negative, or Infinity reach _sleep: _sleep(NaN) resolves on the very
// next tick, which is a silent zero-wait that would hammer the limiter.
// RFC 7231 IMF-fixdate, the exact shape Date.prototype.toUTCString() emits
// (e.g. "Wed, 21 Oct 2015 07:28:00 GMT") -- the only HTTP-date form worth
// trusting. Gating on this BEFORE calling Date.parse matters: V8's Date.parse
// falls back to a lenient legacy-format heuristic for anything that isn't a
// recognized standard form, and mis-parses garbage like "-5" or "1.5" into
// real (wrong) timestamps instead of NaN (verified this session).
const HTTP_DATE_RE = /^[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT$/;

function _parseRetryAfterMs(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number(trimmed);
    if (!Number.isFinite(seconds) || seconds < 0) return null;
    return seconds * 1000;
  }
  if (!HTTP_DATE_RE.test(trimmed)) return null;
  const parsedDate = Date.parse(trimmed);
  if (!Number.isFinite(parsedDate)) return null;
  const deltaMs = parsedDate - Date.now();
  return deltaMs > 0 ? deltaMs : 0;
}

// Phase 259 (TRUST-01): pure wait-schedule function -- no I/O, no clock
// beyond the Date.now() inside _parseRetryAfterMs. attemptIndex is 0-based
// over the RETRIES (0 -> first retry, 1 -> second, 2 -> third), matching
// Pattern 1 in 259-RESEARCH.md.
function _rateLimitWaitMs(attemptIndex, retryAfterHeader, baseMs) {
  const parsed = _parseRetryAfterMs(retryAfterHeader);
  const computed = parsed !== null ? parsed : baseMs * Math.pow(2, attemptIndex);
  const ceiling = _rateLimitMaxWaitMs();
  if (ceiling !== null && computed > ceiling) return ceiling;
  return computed;
}

// Phase 87-07 (CASCADE-06): Theo session cache with 5-minute TTL.
// Every callTool() previously re-ran the `initialize` handshake (~1 network
// round-trip). With a long-lived MCP server this is wasted work -- sessions
// live longer than the ~60s transport timeout. Cache the initialized
// session marker for 5 minutes.
//
// R-87-07-RACE (audit): two concurrent callTool() invocations previously both
// saw a cache miss, both initialized, and the second overwrote the first --
// one of the two initialize handshakes was wasted. Fix: cache the init
// *Promise*, not the resolved session. The first caller stores
// { promise: initSession(), expiresAt }; concurrent callers within the TTL
// `await entry.promise`. On rejection we remove the entry so the next caller
// re-initializes fresh.
//
// The cache is keyed by the origin (BRAIN_URL), hashed: sha256 truncated to 16
// hex chars (64 bits, zero realistic collision). There is nothing else to key
// on -- the client carries no credential.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
// Quick 261223-5bs: the setting of strict mode (Node built-ins only). It loads
// with this file, so strict mode holds when part8-disposition.cjs cannot load.
const strictSetting = require('./part8-strict-setting.cjs');
const SESSION_TTL_MS = 5 * 60 * 1000; // 5 minutes
/** @type {Map<string, {promise: Promise<string>, expiresAt: number}>} */
const sessionCache = new Map();

function _hashKey(key) {
  return crypto.createHash('sha256').update(String(key)).digest('hex').slice(0, 16);
}

/**
 * SEC-01: Sanitize any user-origin string before interpolation into a
 * Cypher query. Whitelist from 87-CONTEXT.md lines 121-127:
 *   [a-zA-Z0-9 ._-]
 * Every other char (including `"`, `'`, backtick, newline, `{`, `}`, `$`,
 * `\`, `;`, `/`, `*`) is stripped. Null/undefined return ''. Non-strings
 * are coerced via String() defensively so the caller never crashes.
 *
 * This replaces the legacy single-quote-escape pattern that only
 * escaped one metacharacter (double-quote) and was trivially bypassable
 * via backticks, newlines, `${...}` expansions, or Cypher comments.
 *
 * @param {*} value
 * @returns {string}
 */
function sanitizeCypherInput(value) {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'string') {
    try { value = String(value); } catch (_e) { return ''; }
  }
  return value.replace(/[^a-zA-Z0-9 ._-]/g, '');
}

// Quick 260911-iko (D-04): the opaque per-install header, spread into both
// of callTool's wire requests. A per-process memo is correct here and must
// be commented as such: the id only changes on reinstall or on a
// `doctor --reset-install-id` run, and both of those happen in a DIFFERENT
// process, so re-reading it on every call would buy nothing. Wrapped in its own try/catch so a missing or
// broken install-id module can never take a Brain call down -- the header
// is a bucket id, never a requirement (D-04: omitted, never an error).
//
// This helper never touches the Part 8 egress belt (classify() at
// callTool's egress-guard call below): that belt classifies `args`, and
// headers are not payload. The install id never enters `args` and must
// never be added to them.
let _memoizedInstallIdHeaders = null;
function _installIdHeaders() {
  if (_memoizedInstallIdHeaders) return _memoizedInstallIdHeaders;
  try {
    const installIdMod = require('./install-id.cjs');
    const id = installIdMod.getInstallId();
    _memoizedInstallIdHeaders = (typeof id === 'string')
      ? { [installIdMod.installIdHeaderName]: id }
      : {};
  } catch (_e) {
    _memoizedInstallIdHeaders = {};
  }
  return _memoizedInstallIdHeaders;
}

/**
 * Is Theo reachable to ask? The client calls Theo bare, so the only
 * precondition is a configured origin (MINDRIAN_BRAIN_URL or the default).
 * An actual outage is not decided here: callTool() returns null on a
 * transport failure and the surface renders the `unreachable` refusal.
 */
function isAvailable() {
  return typeof BRAIN_URL === 'string' && BRAIN_URL.length > 0;
}

/**
 * Async twin of isAvailable(), kept so the shim and any MCP-surface entry
 * point can await one seam before dispatching a tool. There is nothing to
 * mint or resolve any more: it resolves to isAvailable().
 *
 * @returns {Promise<boolean>}
 */
async function ensureAvailable() {
  return isAvailable();
}

/**
 * Phase 87-07: ensure we have an initialized Theo session, reusing the cached
 * one if non-expired. Uses the pending-promise pattern so concurrent callers
 * share a single in-flight init (R-87-07-RACE).
 *
 * Returns the resolved session marker (an opaque string -- the Streamable
 * HTTP transport does not require us to echo a sessionId on subsequent requests
 * inside the same cache window, but awaiting this promise proves the endpoint
 * answers the handshake exactly once per TTL window).
 *
 * On any init rejection (network error, non-OK status) the cache entry is
 * removed in the .catch() tail so the next caller retries fresh rather than
 * inheriting a poisoned promise.
 *
 * @param {string} [cacheScope]  cache bucket; defaults to the origin.
 * @returns {Promise<string>}
 */
async function _ensureSession(cacheScope) {
  const keyHash = _hashKey(cacheScope === undefined ? BRAIN_URL : cacheScope);
  const cached = sessionCache.get(keyHash);
  if (cached && cached.expiresAt > Date.now()) {
    // Cache hit. Works whether the promise is still pending (concurrent init
    // in flight) or already resolved (TTL reuse). Awaiting a resolved promise
    // is a microtask no-op, so the fast path stays fast.
    return cached.promise;
  }
  // Cache miss. Build the promise FIRST, install it in the cache BEFORE the
  // first real await, so concurrent callers within the same event-loop tick
  // see the same in-flight promise (R-87-07-RACE pending-promise pattern).
  const promise = (async () => {
    const initRes = await fetch(`${BRAIN_URL}/mcp`, {
      method: 'POST',
      signal: AbortSignal.timeout(BRAIN_REQUEST_TIMEOUT_MS),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/event-stream',
        ..._installIdHeaders(),
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: { name: 'mindrian-cli', version: '1.0.0' },
        },
      }),
    });
    if (!initRes.ok) {
      // Debug session doctor-brain-smoke-win-crash (2026-05-30): drain the
      // response body on the non-OK path. Node global fetch (undici) keeps the
      // underlying TLS socket in a keep-alive, not-yet-released state until its
      // body is consumed. An un-drained socket is a live libuv handle at exit;
      // a synchronous process.exit() in a caller tears it down mid-close and
      // asserts on Windows (src/win/async.c UV_HANDLE_CLOSING). Consuming the
      // body lets undici release/recycle the socket cleanly. Cross-platform.
      try { await initRes.arrayBuffer(); } catch (_) { /* body already gone */ }
      // Any non-OK status becomes a throw so the cache entry is purged by the
      // .catch() below and the next caller retries.
      throw new Error(`Brain init HTTP ${initRes.status}`);
    }
    // Opaque session marker. Subsequent tools/call requests don't need to
    // echo this back -- the transport is stateless at the HTTP level. What
    // matters is that the endpoint answered the handshake within this TTL window.
    return 'validated-' + Date.now();
  })();
  sessionCache.set(keyHash, { promise, expiresAt: Date.now() + SESSION_TTL_MS });
  // On reject, purge the entry so the next caller initializes fresh. Swallow
  // here (we re-throw in the awaiter below) so Node doesn't see an
  // unhandledRejection on the cache handle itself.
  promise.catch(() => { sessionCache.delete(keyHash); });
  return promise;
}

/**
 * Phase 254 / COMP-02 (D-02 Option A): attach an additive `egress_disclosure`
 * field to a callTool() success return when the Part 8 belt captured an
 * `ambiguous` verdict for this call. Module-private -- used only at
 * callTool()'s three success-return sites below.
 *
 * Returns `result` UNCHANGED when `disclosure` is falsy, when `result` is
 * not a non-null plain object, or when `result` already carries an own
 * `error` property (so `tier_denied` / `rate_limited` /
 * `egress_blocked` sentinels are never decorated -- those are refusals, not
 * success returns). Never throws: the assignment is wrapped so a frozen or
 * exotic result object degrades to the undecorated value rather than
 * crashing a Brain call.
 *
 * COPY-ON-ATTACH FOR PLAIN OBJECTS, MUTATE FOR ARRAYS (WR-02, 254-REVIEW.md):
 * for a plain object, this returns a NEW shallow-copied object rather than
 * mutating `result` in place -- every call site hands in a value freshly
 * parsed via `JSON.parse` two lines above, so no other reference exists to
 * preserve, and copy-on-attach closes the "same reference silently gains a
 * field" hazard at zero real cost. For an ARRAY, mutation is structurally
 * required: `callTool`'s contract for `brain_query` must stay a bare array
 * per the 2026-05-11 hotfix note, so wrapping it in a new object here would
 * break the `Array.isArray(result)` shape every `brain_query` consumer keys
 * on. The disclosure is therefore attached as a non-index own property of
 * the SAME array reference -- this is load-bearing for `query()`'s own
 * `Array.isArray(result)` normalization branch below, which reads this
 * property off the array and copies + deletes it onto the new top-level
 * object it constructs (CR-01, 254-REVIEW.md). Any OTHER caller reading a
 * bare array off `callTool('brain_query', ...)` directly (bypassing
 * `query()`) must do the same: check `result.egress_disclosure` before
 * treating `result` as a plain row array, since `JSON.stringify` silently
 * drops non-index array properties.
 *
 * @param {*} result
 * @param {object|null} disclosure
 * @returns {*}
 */
function _attachEgressDisclosure(result, disclosure) {
  if (!disclosure) return result;
  if (result === null || typeof result !== 'object') return result;
  if (Object.prototype.hasOwnProperty.call(result, 'error')) return result;
  try {
    if (Array.isArray(result)) {
      result.egress_disclosure = disclosure;
      return result;
    }
    return Object.assign({}, result, { egress_disclosure: disclosure });
  } catch (_e) {
    // Frozen or exotic result object -- degrade to the undecorated value. A
    // belt that can crash a Brain call is worse than the gap it closes.
    return result;
  }
}

/**
 * Plan 386-30 (E-FAIL): the typed result a belt returns when the Part 8 guard
 * cannot run. A sentinel object, not null: null stays the transport-failure
 * signal only. It carries the tool name and the reason, never a payload byte.
 */
function _guardUnavailableSentinel(toolName) {
  return { error: 'egress_guard_unavailable', tool: toolName };
}

/**
 * Plan 386-30: a payload is provably empty only when it is a plain object with
 * no own keys. This check does not depend on the guard.
 */
function _isProvablyEmptyPayload(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (Object.getPrototypeOf(value) !== Object.prototype) return false;
  return Object.keys(value).length === 0;
}

/**
 * Plan 386-30: append one count-only outage line (tool name class and failure
 * mode, never the arguments). The module has Node built-ins only and loads
 * lazily here, so a healthy call loads nothing new. Never throws.
 */
function _recordGuardOutageBestEffort(toolName, mode) {
  try {
    require('./part8-outage-log.cjs').recordGuardOutage(
      typeof toolName === 'string' ? toolName : '',
      mode
    );
  } catch (_e) {
    // A failing log never changes a verdict.
  }
}

// Phase 409 P3: the optional third argument of callTool. A non-negative
// integer in opts[key] wins; else the env-driven default applies, as before.
function _callOptInt(opts, key, fallbackFn) {
  if (opts && typeof opts === 'object' && Number.isInteger(opts[key]) && opts[key] >= 0) return opts[key];
  return fallbackFn();
}

// Phase 409 P3: the abort signal of one tools/call fetch when opts is given.
// The timer starts when the fetch starts (design Section 9: the wire aborts
// 8,000 ms after the tools/call fetch starts, not after the session init).
function _callSignal(opts) {
  const ms = (Number.isInteger(opts.timeoutMs) && opts.timeoutMs > 0) ? opts.timeoutMs : BRAIN_REQUEST_TIMEOUT_MS;
  const timer = AbortSignal.timeout(ms);
  if (opts.signal instanceof AbortSignal) return AbortSignal.any([timer, opts.signal]);
  return timer;
}

// Plan 412-08 (JOBK-39, stage 9 M1): tools whose guard call always gets the
// room inputs, by tool base, marked or not.
const _ROOM_INPUT_TOOLS = Object.freeze(['find_bottlenecks', 'find_whitespace', 'persona_card']);

const _NOT_PLAIN = Object.freeze({ ok: false });

/**
 * Plan 412-08 (design 5.2 step 4, JOBK-36): one plain-data copy of a callTool
 * argument, or {ok: false}.
 *
 * Plain data: strings, finite numbers, booleans, null, arrays (prototype
 * Array.prototype) and objects whose prototype is Object.prototype or null,
 * with own enumerable data properties only. The walk reads property
 * descriptors, so it never runs a getter, and it copies each value from the
 * descriptor it read, so a later read cannot change the copy. Not plain: an
 * accessor, an own key toJSON, a non-enumerable own property, a symbol key,
 * another prototype (Date, Map, Set, a class instance), a function, a
 * symbol, a bigint, NaN, Infinity and a cycle.
 *
 * Byte identity with JSON.stringify (planner clarification): an own data
 * property whose value is undefined is skipped and an undefined array element
 * (or a hole) becomes null. A top-level undefined value is plain, with an
 * undefined copy (the body then has no arguments key, as today).
 *
 * skipTopKey: a top-level own key that is skipped without reading its value
 * (the caller nest of the front check). Never throws.
 */
function _plainSnapshot(value, skipTopKey) {
  const ancestors = [];
  function walk(v, top) {
    if (v === null) return { ok: true, value: null };
    const t = typeof v;
    if (t === 'string' || t === 'boolean') return { ok: true, value: v };
    if (t === 'number') return Number.isFinite(v) ? { ok: true, value: v } : _NOT_PLAIN;
    if (t !== 'object') return _NOT_PLAIN;
    if (ancestors.indexOf(v) !== -1) return _NOT_PLAIN;
    const isArray = Array.isArray(v);
    const proto = Object.getPrototypeOf(v);
    if (isArray ? proto !== Array.prototype : (proto !== Object.prototype && proto !== null)) return _NOT_PLAIN;
    const descs = Object.getOwnPropertyDescriptors(v);
    const keys = Reflect.ownKeys(descs);
    ancestors.push(v);
    try {
      if (isArray) {
        const len = descs.length && descs.length.value;
        if (!Number.isInteger(len) || len < 0) return _NOT_PLAIN;
        for (const k of keys) {
          if (k === 'length') continue;
          const n = typeof k === 'string' ? Number(k) : NaN;
          if (!Number.isInteger(n) || n < 0 || n >= len || String(n) !== k) return _NOT_PLAIN;
        }
        const out = [];
        for (let i = 0; i < len; i += 1) {
          const d = descs[String(i)];
          if (!d) {
            out.push(null);
            continue;
          }
          // Codex 412-08 round 2 m1: any accessor (even with get and set
          // undefined) and any non-enumerable index is not plain.
          if (!('value' in d) || 'get' in d || 'set' in d || d.enumerable !== true) return _NOT_PLAIN;
          if (d.value === undefined) {
            out.push(null);
            continue;
          }
          const r = walk(d.value, false);
          if (!r.ok) return _NOT_PLAIN;
          out.push(r.value);
        }
        return { ok: true, value: out };
      }
      const out = {};
      for (const k of keys) {
        if (typeof k !== 'string') return _NOT_PLAIN;
        if (top && skipTopKey && k === skipTopKey) continue;
        const d = descs[k];
        if (k === 'toJSON' || 'get' in d || 'set' in d || !('value' in d) || d.enumerable !== true) return _NOT_PLAIN;
        if (d.value === undefined) continue;
        const r = walk(d.value, false);
        if (!r.ok) return _NOT_PLAIN;
        // defineProperty, so a key named __proto__ stays an own data key.
        Object.defineProperty(out, k, { value: r.value, enumerable: true, writable: true, configurable: true });
      }
      return { ok: true, value: out };
    } finally {
      ancestors.pop();
    }
  }
  try {
    if (value === undefined) return { ok: true, value: undefined };
    return walk(value, true);
  } catch (_e) {
    // A proxy trap or a stack overflow: not plain (the logged path decides).
    return _NOT_PLAIN;
  }
}

function _deepFreeze(v) {
  if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) {
    Object.freeze(v);
    for (const k of Object.keys(v)) _deepFreeze(v[k]);
  }
  return v;
}

// The guard's empty-payload rule on the raw args (part8-egress-guard.cjs
// _isProvablyEmptyPayload): a non-array object with zero own enumerable
// string keys. Never throws (a throwing proxy is not empty).
function _rawZeroKeyObject(args) {
  try {
    return args !== null && typeof args === 'object' && !Array.isArray(args) && Object.keys(args).length === 0;
  } catch (_e) {
    return false;
  }
}

function _ownKey(o, k) {
  return o !== null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
}

/**
 * Plan 412-08 (design 5.2 steps 1 and 4, JOBK-36, JOBK-37): the one argument
 * string of a callTool dispatch. Returns {argsJson, disclosure} or
 * {sentinel}. Every would-be refusal asks _part8Disposition (site calltool,
 * verdict block); a sentinel returns only when the switch refuses
 * (RUNTIME_BLOCKS true). Default: the call goes on and 1 disclosure line is
 * written per check. A caller nest is never read and never sent.
 *
 * sentinel null: JSON.stringify of non-plain args threw (a cycle, a bigint).
 * Nothing can be sent; null is today's outcome for that input (the old
 * attempt loop caught the throw as a transport failure and returned null).
 */
function _prepareArgsJson(toolName, args) {
  let disclosure = null;
  const ask = function (egressClass) {
    const refusal = { error: 'egress_blocked', tool: toolName, egress_class: egressClass };
    const d = _part8Disposition(refusal, 'calltool', 'block');
    if (d.refuse) return refusal;
    if (!disclosure) disclosure = d.disclosure;
    return null;
  };
  // Step 1, the front check: the own key test never reads the value.
  let nestSkipped = false;
  try {
    nestSkipped = _ownKey(args, 'nest');
  } catch (_e) {
    nestSkipped = false;
  }
  if (nestSkipped) {
    const refusal = ask('nest_not_accepted');
    if (refusal) return { sentinel: refusal };
  }
  // Step 4, the plain snapshot.
  const snap = _plainSnapshot(args, nestSkipped ? 'nest' : null);
  let argsJson;
  if (snap.ok) {
    argsJson = snap.value === undefined ? undefined : JSON.stringify(snap.value);
  } else {
    const refusal = ask('args_not_plain');
    if (refusal) return { sentinel: refusal };
    try {
      argsJson = _serializeArgsOnce(args, nestSkipped);
    } catch (_e) {
      return { sentinel: null };
    }
  }
  // Both paths (codex 412-08 round 1 B1): a nest that appears only now (on
  // serialization, or behind a proxy that hid it from the own-key test) is
  // removed from the parsed object and logged.
  if (argsJson !== undefined) {
    const parsed = JSON.parse(argsJson);
    if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) && _ownKey(parsed, 'nest')) {
      delete parsed.nest;
      const nestRefusal = ask('nest_not_accepted');
      if (nestRefusal) return { sentinel: nestRefusal };
      argsJson = JSON.stringify(parsed);
    }
  }
  return { argsJson: argsJson, disclosure: disclosure };
}

/**
 * Plan 412-08 (codex rounds 1 to 3): one serialization of non-plain args, in
 * the old envelope context, without reading a skipped caller nest.
 *
 * Without a skipped nest (or for an array, which never serializes a nest key)
 * it is JSON.stringify({arguments: args}): a toJSON gets the key "arguments"
 * and runs once, as before.
 *
 * With a skipped nest on a non-array object it does the first step of
 * JSON.stringify itself: it finds toJSON (a data property, or an accessor read
 * once, on the object or its prototype chain), and calls it once with this
 * set to the caller object and the key "arguments", so private fields work.
 * The value is then serialized through _withoutNestView, which hides the key
 * nest and suppresses a second top-level toJSON (JSON.stringify never applies
 * toJSON twice at one level). So neither a nest getter nor a nest.toJSON of
 * the caller object or of its toJSON result runs, and a toJSON that returns
 * this still sends no nest.
 *
 * Returns the argument string, or undefined when the args serialize to
 * nothing. Throws what JSON.stringify throws (a cycle, a bigint).
 */
function _serializeArgsOnce(args, skipNest) {
  let source = args;
  if (skipNest && args !== null && typeof args === 'object' && !Array.isArray(args)) {
    let value = args;
    const fn = _toJSONOf(args);
    if (typeof fn === 'function') value = fn.call(args, 'arguments');
    source = (value !== null && typeof value === 'object' && !Array.isArray(value) && !_isBoxedPrimitive(value))
      ? _withoutNestView(value)
      : value;
  }
  const wrapped = JSON.stringify({ arguments: source });
  // '{"arguments":' is 13 characters; '{}' means the args serialize to nothing.
  return wrapped === '{}' ? undefined : wrapped.slice(13, -1);
}

// The toJSON that JSON.stringify would read from o: the first own toJSON on
// o or its prototype chain, a data value or an accessor read once with o as
// the receiver (the same single Get).
function _toJSONOf(o) {
  for (let p = o; p !== null && p !== undefined; p = Object.getPrototypeOf(p)) {
    const d = Object.getOwnPropertyDescriptor(p, 'toJSON');
    if (d) return 'value' in d ? d.value : (typeof d.get === 'function' ? d.get.call(o) : undefined);
  }
  return undefined;
}

// A Number, String, Boolean or BigInt object: JSON.stringify reads its
// primitive value from an internal slot that a proxy does not have.
function _isBoxedPrimitive(v) {
  const tag = Object.prototype.toString.call(v);
  return tag === '[object Number]' || tag === '[object String]' || tag === '[object Boolean]' || tag === '[object BigInt]';
}

// A read-only view of obj without the key nest and without a top-level
// toJSON, for JSON.stringify. The target is a fresh empty object, so the proxy
// invariants hold for any obj (a non-configurable nest included). Every other
// read goes to obj with obj as the receiver, so a getter that reads a private
// field still works.
function _withoutNestView(obj) {
  return new Proxy({}, {
    ownKeys() {
      return Reflect.ownKeys(obj).filter((k) => k !== 'nest');
    },
    getOwnPropertyDescriptor(_t, k) {
      if (k === 'nest') return undefined;
      const d = Reflect.getOwnPropertyDescriptor(obj, k);
      if (d) d.configurable = true;
      return d;
    },
    get(_t, k) {
      if (k === 'nest' || k === 'toJSON') return undefined;
      return Reflect.get(obj, k, obj);
    },
  });
}

/**
 * Plan 412-08 (design 5.2 step 6, design rule 4): the tools/call body, built
 * once from the argument string the guard decided. Byte-equal to the old
 * JSON.stringify({jsonrpc, id, method, params: {name, arguments}}): an
 * undefined argument string (or tool name) leaves its key out, as before.
 */
function _toolsCallBody(toolName, argsJson) {
  const head = JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: toolName } });
  if (argsJson === undefined) return head;
  const open = head.slice(0, -2);
  return open + (open.endsWith('{') ? '' : ',') + '"arguments":' + argsJson + '}}';
}

// Plan 412-11 (design 5.2, rule 2): the two ranked reads that take a nest
// block from callTool. find_frameworks_for_problem_type never gets one (4.4).
const _SCOPED_READS = Object.freeze(['recommend_chain', 'commands_for_problem_type']);

function _isPlainObject(v) {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

// opts.jobScope is a plain object and the tool is a ranked read. A jobScope on
// any other tool is ignored and onScope is not called.
function _wantsScope(toolName, opts) {
  if (!opts || typeof opts !== 'object') return false;
  let js;
  try { js = opts.jobScope; } catch (_e) { return false; }
  if (!_isPlainObject(js)) return false;
  const base = typeof toolName === 'string' ? toolName.split('__').at(-1) : '';
  return _SCOPED_READS.indexOf(base) !== -1;
}

// Plan 412-14 (design 5.2 "Need text", owner rulings 2026-12-15): the room
// predicate codes of a need-text call. A failing roomEligibility reason maps
// to need_text_room, a medicine room to need_text_clinical.
const _NEED_TEXT_ROOM_CODES = Object.freeze({
  room_unbound: 'need_text_room',
  room_no_state: 'need_text_room',
  room_state_malformed: 'need_text_room',
  clinical_room: 'need_text_clinical',
});

// opts.need_text === true, read once and never thrown.
function _wantsNeedText(opts) {
  if (!opts || typeof opts !== 'object') return false;
  try { return opts.need_text === true; } catch (_e) { return false; }
}

// The room predicate of a need-text call: null when the room is eligible,
// else need_text_room or need_text_clinical. A predicate that cannot load
// gives need_text_room (fail to the logged code, never to ok).
function _needTextRoomCode(room) {
  let elig = null;
  try {
    const mod = _loadShapePacketModule();
    elig = mod && typeof mod.roomEligibility === 'function' ? mod.roomEligibility(room && room.status, room && room.roomDir) : null;
  } catch (_e) {
    elig = null;
  }
  if (elig && elig.ok === true) return null;
  const reason = elig && typeof elig.reason === 'string' ? elig.reason : 'room_no_state';
  return Object.prototype.hasOwnProperty.call(_NEED_TEXT_ROOM_CODES, reason) ? _NEED_TEXT_ROOM_CODES[reason] : 'need_text_room';
}

// Plan 412-14: the need-text checks of callTool that come before the snapshot
// (design 5.2 step 2). Each would-be refusal goes to _part8Disposition (site
// calltool). Returns {sentinel} when the switch refuses (RUNTIME_BLOCKS true:
// no request, no guard run), else {room, ignoreScope, disclosure}.
function _needTextPrecheck(toolName, opts) {
  let disclosure = null;
  const ask = function (egressClass) {
    const refusal = { error: 'egress_blocked', tool: toolName, egress_class: egressClass };
    const d = _part8Disposition(refusal, 'calltool', 'block');
    if (d.refuse) return refusal;
    if (!disclosure) disclosure = d.disclosure;
    return null;
  };
  // need_text together with jobScope: the jobScope is ignored (no nest rides
  // with a need, onScope is not called) and the combination is logged.
  let js;
  try { js = opts.jobScope; } catch (_e) { js = undefined; }
  const ignoreScope = js !== undefined && js !== null;
  if (ignoreScope) {
    const refusal = ask('need_text_refused');
    if (refusal) return { sentinel: refusal };
  }
  // The room predicate, before the guard.
  const room = _resolveEgressRoomDir();
  const code = _needTextRoomCode(room);
  if (code) {
    const refusal = ask(code);
    if (refusal) return { sentinel: refusal };
  }
  return { room: room, ignoreScope: ignoreScope, disclosure: disclosure };
}

/**
 * Plan 412-11 (design 5.2 step 2, the planner's order; first failure wins):
 * (1) the channel bit job_key_channel, else channel_off; (2) the room rule
 * roomEligibility on the _resolveEgressRoomDir() result, else its reason;
 * (3) the job is a pinned user job with a D-01 section, else job_not_pinned;
 * (4) the verified destination from the cache, else
 * 'destination_unverified:' + its code. The only network read (theo_health)
 * comes last, so no bound room means no read.
 *
 * On a pass (step 3): the args parsed from the argument string the front
 * check made, without own key shape (shape_dropped, rule 7), with the minted
 * block appended last as nest. Only this function mints a nest block (rule 2).
 *
 * Returns the scope state: the provenance fields, plus mintedNest,
 * scopedJson and room for the dispatch. Never throws. Writes nothing.
 */
async function _scopeDecision(toolName, argsJson, jobScope) {
  const state = {
    tool: toolName,
    job_id: null,
    job_source: null,
    section_kind: null,
    shape_dropped: false,
    scoped_any_attempt: false,
    scoped_final: false,
    reason: null,
    mintedNest: null,
    job_id_sent: false,
    scopedJson: undefined,
    room: null,
  };
  const fail = function (reason) { state.reason = reason; return state; };
  try {
    state.job_id = typeof jobScope.job_id === 'string' ? jobScope.job_id : null;
    state.job_source = typeof jobScope.job_source === 'string' ? jobScope.job_source : null;
  } catch (_e) {
    return fail('job_not_pinned');
  }
  // (1) The channel bit. A guard that cannot load means the channel is off.
  let guard = null;
  try {
    guard = require('./part8-egress-guard.cjs');
    if (guard.activation('job_key_channel') !== true) return fail('channel_off');
  } catch (_e) {
    return fail('channel_off');
  }
  // (2) The room rule, on the room the guard run will also use.
  state.room = _resolveEgressRoomDir();
  let elig = null;
  try {
    const mod = _loadShapePacketModule();
    elig = mod && typeof mod.roomEligibility === 'function' ? mod.roomEligibility(state.room.status, state.room.roomDir) : null;
  } catch (_e) {
    elig = null;
  }
  if (!elig || elig.ok !== true) return fail((elig && typeof elig.reason === 'string') ? elig.reason : 'room_no_state');
  // (3) The pinned job and its D-01 section.
  let section;
  try {
    const enums = guard.pinnedNestEnums();
    section = state.job_id !== null && enums.user_job_ids.has(state.job_id) ? enums.section_for_job.get(state.job_id) : undefined;
  } catch (_e) {
    section = undefined;
  }
  if (typeof section !== 'string' || section.length === 0) return fail('job_not_pinned');
  // The ranked reads always send an object; anything else is not scoped.
  const parsed = argsJson === undefined ? undefined : JSON.parse(argsJson);
  if (!_isPlainObject(parsed)) return fail('args_not_object');
  // (4) The verified destination, last: the only network read.
  let dest = null;
  try {
    dest = await _destinationCheckCached();
  } catch (_e) {
    dest = null;
  }
  if (!dest || dest.ok !== true) return fail('destination_unverified:' + ((dest && dest.reason) || 'health_unreachable'));
  // Step 3: drop the shape (rule 7), then append the minted block last.
  if (_ownKey(parsed, 'shape')) {
    delete parsed.shape;
    state.shape_dropped = true;
  }
  // Quick 261220-ewe (B1, DEC-1, DEC-2): on recommend_chain the pinned job
  // rides as the top-level job_id (one string), before the nest, and only
  // here, after every scope gate passed. Theo builds the candidate set from
  // it; the nest only reorders. A caller job_id is never sent. job_id_sent is
  // internal (the callTool refusal retry reads it); it is not provenance.
  if (toolName.split('__').at(-1) === 'recommend_chain' && _isKnownJobId(state.job_id)) {
    if (_ownKey(parsed, 'job_id')) delete parsed.job_id;
    parsed.job_id = state.job_id;
    state.job_id_sent = true;
  }
  const nest = Object.freeze({ section_kind: section, job_id: state.job_id, request_id: crypto.randomUUID() });
  parsed.nest = nest;
  state.mintedNest = nest;
  state.section_kind = section;
  state.scopedJson = JSON.stringify(parsed);
  return state;
}

// Quick 261220-ewe: state.job_id is 1 of the 20 JOB_IDS of the job vocabulary.
// Lazy require; a require failure sends no job_id (the nest still goes).
function _isKnownJobId(jobId) {
  if (typeof jobId !== 'string') return false;
  try {
    return require('./intent/job-key-payload.cjs').JOB_IDS.includes(jobId);
  } catch (_e) {
    return false;
  }
}

/**
 * Quick 261220-ewe (B1, DEC-3): the job_id refusal of a recommend_chain answer.
 * Theo contract (Theo e3f20ea2): an unknown id refuses with text
 * 'VALIDATION_FAILED: job_id_unknown: ...', a duplicate with
 * 'VALIDATION_FAILED: job_id_duplicate: ...'; an older Theo (z.strictObject)
 * refuses the unknown key with an MCP -32602 text that holds
 * 'Unrecognized key: "job_id"'. callTool wraps such a text as {text}. Returns
 * 'job_id_unknown', 'job_id_duplicate', 'unrecognized_key' or null. The text
 * is read here only; it is never copied. callTool retries exactly once
 * without job_id on a code, never more.
 */
function _jobIdRefusalCode(result) {
  if (!_isPlainObject(result) || typeof result.text !== 'string') return null;
  const text = result.text;
  if (text.indexOf('job_id_unknown') !== -1) return 'job_id_unknown';
  if (text.indexOf('job_id_duplicate') !== -1) return 'job_id_duplicate';
  if (/unrecognized/i.test(text) && text.indexOf('job_id') !== -1) return 'unrecognized_key';
  return null;
}

/**
 * Plan 412-11 (design 5.2 "Return contract", JOBK-06): the provenance leaves
 * only through opts.onScope, once per dispatch that had a jobScope on a ranked
 * read. No request_id, no write to disk. A throwing callback (or a rejected
 * promise) never changes the result of callTool.
 */
function _reportScope(opts, s) {
  let cb;
  try { cb = opts.onScope; } catch (_e) { return; }
  if (typeof cb !== 'function') return;
  const prov = {
    tool: s.tool,
    job_id: s.job_id,
    job_source: s.job_source,
    section_kind: s.section_kind,
    shape_dropped: s.shape_dropped,
    scoped_any_attempt: s.scoped_any_attempt,
    scoped_final: s.scoped_final,
    reason: s.reason,
  };
  try {
    const r = cb(prov);
    if (r && typeof r.then === 'function') r.then(null, function () { /* ignored */ });
  } catch (_e) { /* a callback never changes the result */ }
}

/**
 * Plan 412-11 (design 5.2 steps 4 to 6): one guard run on the bytes of one
 * argument string, and the Part 8 disposition of its verdict. Moved out of
 * callTool unchanged (plan 412-08 and quick 261215-q02 logic), so a scoped
 * dispatch that falls back to its original bytes runs the guard again on the
 * new snapshot. Returns {refused} when the switch refuses (RUNTIME_BLOCKS
 * true, or the Brain write carve-out), else {requestBody, disclosure}.
 * mintedNest is the block callTool minted for a scoped snapshot, else null.
 * room is the result of the scope decision's room read, else null.
 */
function _decideBytes(toolName, argsJson, writeNotEmpty, prepDisclosure, mintedNest, room, needText) {
  const snapshot = argsJson === undefined ? undefined : _deepFreeze(JSON.parse(argsJson));
  let ambiguousDisclosure = null;
  let guardOutageMode = 'guard_load_failed';
  // Quick 261215-q02: a guard refusal is held here and decided once below.
  let beltRefusal = null;
  let beltVerdict = 'block';
  // Plan 412-08: the lexicon scope of the verdict, for the write sentinel.
  let _verdictScope = null;
  try {
    const callToolEgressGuard = require('./part8-egress-guard.cjs');
    guardOutageMode = 'classify_threw';
    // Phase 369.2 Plan 01 (CODE-07, J4): a free-form Theo string gets the one
    // verdict with the bound room resolved; every block carries the one
    // vocabulary (token_class, reason). The packet `ambiguous` disclosure
    // path below is byte-unchanged.
    // Plan 392-11 (P5): the room is resolved by session (CLAUDE_CODE_SESSION_ID
    // when the host exports it, the machine-global active room otherwise);
    // lexicon applies to free-form tools and the generic fallback of method
    // reads. The room status and scope apply to every tool here.
    // Plan 412-11: a scoped dispatch passes the room its scope decision read,
    // so the guard and the room rule see the same result.
    const callToolEgressRoom = room || _resolveEgressRoomDir();
    const base = typeof toolName === 'string' ? toolName.split('__').at(-1) : '';
    // Plan 412-08 (JOBK-39, stage 9 M1): the three words-leg tools get the
    // room inputs on every call, marked or not.
    // Plan 412-14 (design 5.2 step 5): a need-text call always gets them.
    const needsRoom = callToolEgressGuard._isFreeFormTool(toolName) ||
      callToolEgressGuard.TYPED_READ_TOOLS[base]?.genericFallback === true ||
      _ROOM_INPUT_TOOLS.indexOf(base) !== -1 || needText === true;
    const callToolEgressVerdict = callToolEgressGuard.classify(snapshot, {
      toolName: toolName,
      wire: true,
      roomDir: needsRoom && callToolEgressRoom.status === 'bound' ? callToolEgressRoom.roomDir : null,
      roomStatus: callToolEgressRoom.status,
      lexiconScope: callToolEgressRoom.lexicon_scope,
      // Plan 412-11 (design 5.2 step 5): the block callTool minted, so step 1e
      // check 6 can compare. Absent on an unscoped snapshot.
      ...(mintedNest ? { mintedNest: mintedNest } : {}),
      // Plan 412-14: callTool opts.need_text, so step 1f decides the payload.
      ...(needText === true ? { needText: true } : {}),
    });
    if (!callToolEgressVerdict || typeof callToolEgressVerdict !== 'object') {
      guardOutageMode = 'verdict_invalid';
      throw new Error('part8 guard returned an invalid verdict');
    }
    _verdictScope = _copyLexiconScope({}, callToolEgressVerdict).lexicon_scope || null;
    if (callToolEgressVerdict && callToolEgressVerdict.verdict === 'block') {
      // Plan 386-27 (option-e, owner decision of plan 386-26): the class
      // sprouts_required is answered with the typed outcome and the split
      // guide, never a bare block. No network call, no session, no payload byte.
      if (callToolEgressVerdict.class === 'sprouts_required') {
        beltRefusal = _sproutsRequiredSentinel(toolName, callToolEgressVerdict);
      } else if (callToolEgressGuard._isFreeFormTool(toolName)) {
        beltRefusal = _egressBlockedSentinel(toolName, callToolEgressVerdict);
      } else {
        // Every other tool keeps the original sentinel shape, plus the lexicon
        // scope when the verdict carries one (plan 392-11).
        const otherSentinel = {
          error: 'egress_blocked',
          tool: toolName,
          egress_class: callToolEgressVerdict.class || 'content_set',
        };
        _copyLexiconScope(otherSentinel, callToolEgressVerdict);
        // The token class rides to the disclosure only (the sentinel is unchanged).
        beltRefusal = Object.assign({}, otherSentinel, { token_class: callToolEgressVerdict.token_class || null });
        beltRefusal._sentinel = otherSentinel;
      }
    } else if (callToolEgressVerdict && callToolEgressVerdict.verdict === 'ambiguous') {
      // Plan 386-27 (option-e): an ambiguous call that carries an edge or a
      // body string by shape is not sent. It gets the typed outcome. A call
      // whose strings are all sprouts (or numbers) keeps proceeding with the
      // disclosure below, so a short keyword query is never stopped for being
      // unproven. The cypher key of brain_query is not read (repo code paths).
      // Plan 392-05 (bypass 6): a payload past the walk caps (depth 8,
      // 2,000 nodes) comes back as a typed over_budget outcome, not false;
      // it is refused like a body, with the reason over_budget, and nothing
      // is sent (fail closed).
      const edgeOrBody = _edgeOrBodyOutcome(toolName, snapshot);
      if (edgeOrBody !== false) {
        beltRefusal = _sproutsRequiredSentinel(toolName, _overBudgetVerdict(edgeOrBody));
        beltVerdict = 'ambiguous';
      } else if (strictSetting.strictMode()) {
        // Quick 261223-5bs (owner ruling 2026-12-23, "Block them too"): with
        // strict mode on, a call that the check is only unsure about is stopped.
        beltRefusal = _unsureSentinel(toolName, callToolEgressVerdict);
        beltVerdict = 'ambiguous';
      } else ambiguousDisclosure = {
        verdict: 'ambiguous',
        egress_class: callToolEgressVerdict.class || 'unknown',
        reason: callToolEgressVerdict.reason || null,
        tool: toolName,
        disposition: 'proceeded',
      };
      _copyLexiconScope(ambiguousDisclosure, callToolEgressVerdict);
    }
  } catch (_e) {
    // Plan 386-30 (E-FAIL, owner decision of plan 386-29, 2026-11-06): the
    // guard could not run (module missing, load error, classify threw). Fail
    // CLOSED with a typed result and no network call, not even a session
    // init. A provably empty payload (a plain object with no keys) carries
    // zero bytes and proceeds. One count-only outage line is recorded either
    // way; the log call never throws and never changes this verdict.
    _recordGuardOutageBestEffort(toolName, guardOutageMode);
    if (!_isProvablyEmptyPayload(snapshot)) {
      beltRefusal = _guardUnavailableSentinel(toolName);
      beltVerdict = 'outage';
    }
  }
  // Quick 261215-q02 (D1, owner ruling 2026-11-08, "the Brain stores
  // nothing"; orchestrator decision 2026-12-15): a Brain write is refused by
  // tool name, the same rule as the hook block(). classify() checks CONTENT-SET
  // before the write rule, so a write that carries an email gets class
  // content_set; without this mark the log-only switch would send it. Any
  // would-be refusal or disclosure on brain_write becomes write_blocked.
  // Plan 412-08 (codex rounds 1 to 3): a write whose raw args are not a
  // zero-key object is refused as at the plan start, also when the snapshot
  // is empty (a caller nest removed, an undefined value skipped); the scope
  // comes from the verdict, as the plan-start sentinel had it.
  const _writeOnly = writeNotEmpty && !beltRefusal && !ambiguousDisclosure;
  if ((/(^|__)brain_write$/i.test(String(toolName || '')) && (beltRefusal || ambiguousDisclosure)) || _writeOnly) {
    const writeSentinel = { error: 'egress_blocked', tool: toolName, egress_class: 'write_blocked' };
    if (beltRefusal && beltRefusal.lexicon_scope) writeSentinel.lexicon_scope = beltRefusal.lexicon_scope;
    else if (_writeOnly && _verdictScope) writeSentinel.lexicon_scope = _verdictScope;
    beltRefusal = writeSentinel;
  }
  if (beltRefusal) {
    // Quick 261215-q02: the one switch decides. refuse true returns the
    // sentinel exactly as before; refuse false sends and discloses.
    const sentinel = beltRefusal._sentinel || beltRefusal;
    const d = _part8Disposition(beltRefusal, 'calltool', beltVerdict);
    if (d.refuse) return { refused: sentinel };
    ambiguousDisclosure = d.disclosure;
  }
  // Plan 412-08: when the belt set no disclosure, the front-check or
  // args_not_plain disclosure takes the same slot (as quick 261215-q02 does).
  if (!ambiguousDisclosure && prepDisclosure) ambiguousDisclosure = prepDisclosure;
  return { requestBody: _toolsCallBody(toolName, argsJson), disclosure: ambiguousDisclosure };
}

/**
 * Call a Brain MCP tool via HTTP.
 * @param {string} toolName - e.g., 'brain_query', 'brain_search', 'brain_schema'
 * @param {object} args - tool arguments
 * @param {object} [opts] - Phase 409 P3 (Theo readers, design Section 9): optional
 *   { signal, retryMax, rateLimitRetries, timeoutMs }. With no opts the call is
 *   byte for byte as before. With opts the tools/call fetch aborts on
 *   opts.signal or on its own timer (opts.timeoutMs, else the default), and the
 *   transport and rate-limit retry loops use the given maxima. The session init
 *   is shared by every caller and keeps its own timer.
 * @returns {object|null} - result or null if unavailable
 */
async function callTool(toolName, args, opts) {
  // Quick 260819-c8j (WS-D2): the Part 8 in-process classify() belt at the
  // single dispatch seam every callTool() caller flows through. Placement is
  // load-bearing: it is the FIRST thing this function does (quick 261005-l8g
  // removed the credential gate that used to precede it) and it runs BEFORE
  // _ensureSession below (so a blocked payload opens no socket at all -- not
  // even a session init).
  //
  // MECHANISM CHOICE: one guard in one function covers all 16 wrappers,
  // versus ~12 near-identical per-wrapper edits that drift the moment a 17th
  // wrapper lands. Double-classification is NOT double-prompting --
  // classify() returns a verdict, it does not elicit. The 4 existing
  // raw-field guards (query() :601, hatAwareRecommend() :942,
  // suggestValidationSteps() :1056, sendPacket() :1643) are NOT removed and
  // NOT weakened by this belt: their own docblocks prove why the belt cannot
  // replace them (classifying the ASSEMBLED template string instead of the
  // raw field lets the template's own word "Framework" launder an embedded
  // canary from ambiguous to allow, and sanitizeCypherInput strips the '@'
  // the PII pattern keys on) -- this is a belt UNDERNEATH them, never a
  // substitute. An 'ambiguous' verdict never blocks and never prompts, the
  // same posture sendPacket()'s belt already takes at :1643 in spirit.
  //
  // `egress_blocked` is a sentinel OBJECT, not `null`: `null` is the
  // test-pinned transport-failure signal across ~82 degradation tests, and
  // conflating a constitutional refusal with an outage would make the
  // refusal invisible. The sentinel-object idiom is already established by
  // `tier_denied` below.
  //
  // Phase 254 / COMP-02 (D-02 Option A, navigator-ruled 2026-09-02):
  // `ambiguous` now DISCLOSES and still PROCEEDS. `ambiguousDisclosure`
  // (declared below, function-scoped so it survives into the retry loop and
  // the SSE parse) captures the typed disclosure ADDITIVELY -- borrowing the
  // idiom `brain-router.cjs:414-422` already uses for `brain_refusal`
  // (an additive field, best-effort, never blocking), not the function
  // itself. Option B (fail-closed on `ambiguous` too) was considered and
  // explicitly rejected for this phase: it would change the behaviour of all
  // 16 `callTool` wrappers at once and needs its own canary suite, out of
  // this phase's scope. A Shape F.1 gate belongs at the MCP handler
  // (`lib/mcp/gate-render.cjs::renderGate`) and never at this transport
  // chokepoint -- inventing an elicitation path inside a stateless server
  // handler is exactly what Option A avoids. The disclosure names the
  // verdict class and the tool; it never carries payload bytes (every
  // `ambiguous`-branch `reason` string in `part8-egress-guard.cjs` is a
  // constant literal, unlike the `block` branch's reason which embeds the
  // matched pattern -- this path never reaches that branch).
  //
  // Plan 386-27 (option-e, owner decision of plan 386-26, 2026-11-06): the
  // Phase 254 Option A disposition above was CHANGED for the own shim by the
  // owner decision (context-based decomposition). An ambiguous call whose
  // payload carries an edge or a body string by shape is not sent: it returns
  // the typed outcome sprouts_required (lib/core/part8-split-route.cjs) with
  // the split guide, 0 network calls, no payload byte. An ambiguous call whose
  // strings are all sprouts (or numbers) still DISCLOSES and PROCEEDS as
  // before. The cypher key of brain_query is not read by the shape rule.
  //
  // Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"):
  // every Part 8 guard refusal in this file goes through _part8Disposition,
  // which asks the one switch (lib/core/part8-disposition.cjs). RUNTIME_BLOCKS
  // is false, so a block, an ambiguous edge or body, or a guard outage is
  // sent and logged (1 disclosure line, and egress_disclosure on a success
  // result). The sentinels below are kept byte-unchanged for the reversal.
  // brain_write (class write_blocked) keeps its refusal (owner ruling
  // 2026-11-08, "the Brain stores nothing").
  //
  // The host PreToolUse hook (`scripts/part8-egress-guard-hook.cjs`) still
  // gates `ambiguous` with a real Shape F.1 render on the model-issued path.
  // The two enforcement points now DIVERGE BY A STATED DECISION rather than
  // by omission -- COMP-02's literal wording.
  //
  // Phase 412 plan 08 (design 5.2 "callTool order" steps 1 and 4 to 7, design
  // rules 4 and 5, codex_critic Blocker 2, stage 9 NB1; owner rulings
  // 2026-12-15 "do not block anything"): the guard decides the exact bytes
  // that are sent. (1) A caller-supplied own key nest is never read and never
  // sent; it is logged nest_not_accepted through _part8Disposition and the
  // call goes on without it. (4) _plainSnapshot copies plain data once; args
  // that are not plain data (toJSON, an accessor, a Date, a Map, a class
  // instance, a function) are logged args_not_plain and sent from one
  // JSON.stringify, so a toJSON or a getter runs exactly once. (5) The guard
  // runs once, with wire true, on the frozen object parsed back from that one
  // string. (6, 7) The body embeds the same string on every attempt. These two
  // checks refuse only when RUNTIME_BLOCKS is true (the old sentinels).
  // Codex 412-08 round 2 B1: a Brain write is decided on the raw args (the
  // guard rule: every brain_write is write_blocked unless it is a zero-key
  // object), so a key that serializes to nothing or to a throw cannot turn
  // the write into an empty payload or a null.
  const _writeNotEmpty = typeof toolName === 'string' && toolName.indexOf('brain_write') !== -1 && !_rawZeroKeyObject(args);
  // Plan 412-14 (design 5.2 "Need text", JOBK-22 caller half): with
  // opts.need_text the room predicate runs first (need_text_room,
  // need_text_clinical), and a jobScope beside the mark is ignored
  // (need_text_refused). Every code goes through _part8Disposition: by default
  // the call goes on with 1 disclosure line; RUNTIME_BLOCKS true returns the
  // sentinel with no request and no guard run. The one guard run below gets
  // needText true and the room inputs.
  const _needText = _wantsNeedText(opts);
  let _need = null;
  if (_needText) {
    _need = _needTextPrecheck(toolName, opts);
    if (_need.sentinel) return _need.sentinel;
  }
  let _prep = _prepareArgsJson(toolName, args);
  if (_prep.sentinel !== undefined) {
    if (_writeNotEmpty) {
      // The plan-start return value: the guard verdict carried the scope.
      const w = { error: 'egress_blocked', tool: toolName, egress_class: 'write_blocked' };
      try { _copyLexiconScope(w, _resolveEgressRoomDir()); } catch (_e) { /* no scope */ }
      if (_part8Disposition(w, 'calltool', 'block').refuse) return w;
    }
    return _prep.sentinel;
  }
  // Plan 412-11 (design 5.2 steps 2 and 3, rules 1, 2, 5 and 7): the scope
  // decision runs only for opts.jobScope on recommend_chain or
  // commands_for_problem_type. Any failure sends the original bytes unscoped
  // and never stops the call (owner rulings 2026-12-15). onScope gets the
  // provenance once, after the last attempt.
  if (_need && _need.disclosure && !_prep.disclosure) _prep = Object.assign({}, _prep, { disclosure: _need.disclosure });
  const _scope = (!_needText && _wantsScope(toolName, opts)) ? await _scopeDecision(toolName, _prep.argsJson, opts.jobScope) : null;
  try {
    // Check the transport echo before interpreting a refusal on either attempt.
    // Old servers can omit the whole block. A partial block cannot identify a reply.
    const dispatch = async () => {
      const result = await _dispatchDecided(toolName, opts, _prep, _scope, _writeNotEmpty, _need);
      if (!_scope?.scoped_final || !result) return result;
      const expected = _scope.mintedNest;
      // The action and gap are selected by the top-level job ID, not the
      // nest. Older servers may omit the nest or reject that ID entirely.
      if (toolName.split('__').at(-1) === 'recommend_chain') {
        for (const key of ['job_id', 'no_method', 'job_gap']) {
          if (!Object.hasOwn(result, key)) continue;
          const id = key === 'job_id' ? result[key] : result[key]?.job_id;
          if (!_scope.job_id_sent || !expected || id !== expected.job_id) {
            _scope.reason = 'response_scope_mismatch';
            return null;
          }
        }
      }
      if (!Object.hasOwn(result, 'nest')) return result;
      const echo = result.nest;
      if (!expected || !_isPlainObject(echo) || echo.request_id !== expected.request_id ||
          echo.job_id !== expected.job_id || echo.section_kind !== expected.section_kind) {
        _scope.reason = 'response_scope_mismatch';
        return null;
      }
      const nest = { ...echo };
      delete nest.request_id;
      return { ...result, nest };
    };
    const first = await dispatch();
    // Quick 261220-ewe (B1, DEC-3): a job_id refusal on a final attempt that
    // carried job_id gets exactly one more dispatch without job_id, with the
    // same nest (same request_id) and a new guard run on the new bytes.
    const code = (_scope && _scope.job_id_sent === true && _scope.scoped_final === true) ? _jobIdRefusalCode(first) : null;
    if (code === null) return first;
    const parsed = JSON.parse(_scope.scopedJson);
    delete parsed.job_id;
    _scope.scopedJson = JSON.stringify(parsed);
    _scope.job_id_sent = false;
    const second = await dispatch();
    if (_scope.reason === null) _scope.reason = 'job_id_refused:' + code;
    return second;
  } finally {
    if (_scope) _reportScope(opts, _scope);
  }
}

/**
 * Plan 412-11: the guard run and the HTTP attempts of one callTool dispatch.
 * A scoped dispatch sends the scoped bytes; before each retry attempt the
 * destination is re-checked from the cache, and a failure restores the
 * original bytes (shape included), runs the guard again and sends unscoped
 * from then on. A scoped attempt never follows a redirect (redirect manual):
 * a 3xx goes to _part8Disposition as scoped_redirect; by default the dispatch
 * turns unscoped and the next attempt goes at once without a retry slot.
 * With RUNTIME_BLOCKS true the 3xx fails the attempt as a transport failure.
 * With strict mode on the 3xx returns the scoped_redirect refusal at once.
 */
async function _dispatchDecided(toolName, opts, _prep, _scope, _writeNotEmpty, _need) {
  let scopedNow = !!(_scope && _scope.mintedNest);
  // Plan 412-14: a need-text call has no scope; the guard gets needText true
  // and the room the predicate read.
  const needText = !!_need;
  const decided = _decideBytes(toolName, scopedNow ? _scope.scopedJson : _prep.argsJson, _writeNotEmpty, _prep.disclosure, scopedNow ? _scope.mintedNest : null, _scope ? _scope.room : (_need ? _need.room : null), needText);
  if (decided.refused !== undefined) return decided.refused;
  let requestBody = decided.requestBody;
  let ambiguousDisclosure = decided.disclosure;
  // The original bytes, guarded again on a new snapshot. Returns a refusal
  // object when the switch refuses, else null.
  const unscope = function (reason) {
    scopedNow = false;
    _scope.reason = reason;
    const again = _decideBytes(toolName, _prep.argsJson, _writeNotEmpty, _prep.disclosure, null, _scope.room, needText);
    if (again.refused !== undefined) return again;
    requestBody = again.requestBody;
    ambiguousDisclosure = again.disclosure;
    return null;
  };

  try {
    // Phase 87-07: reuse cached Brain session (5-min TTL) instead of
    // re-running initialize on every callTool. Concurrent callers share
    // the in-flight promise via the pending-promise pattern.
    const session = await _ensureSession();
    if (!session) return null;

    // Phase 250-01 (AVAIL-02): bounded retry loop around the tools/call
    // dispatch -- the single HTTP seam every Brain tool flows through after
    // session establishment. NULL CONTRACT PRESERVED: the retry changes WHEN
    // null returns (after the budget instead of after one attempt), never
    // WHAT returns null, and never which statuses map to which sentinels
    // (247-02 do-not-widen note; 82 degradation tests key on this).
    const retryMax = _callOptInt(opts, 'retryMax', _retryMax);
    const rateLimitRetryMax = _callOptInt(opts, 'rateLimitRetries', _rateLimitRetryMax);
    const baseMs = _retryBaseMs();
    // Phase 259 (TRUST-01): a SEPARATE counter from the loop's `attempt`,
    // so a 5xx blip earlier in this same callTool invocation cannot eat
    // into the 429 budget, and vice versa. Declared outside the `for` so
    // it survives iterations.
    let rlAttempt = 0;
    let rlTruncated = false; // OQ-4: set when MINDRIAN_BRAIN_RATELIMIT_MAX_WAIT_MS truncated a wait this call.
    let fetches = 0; // Plan 412-11: tools/call fetches made by this dispatch
    for (let attempt = 0; ; attempt += 1) {
      // Plan 412-11 (design 5.2 "Retries of a scoped dispatch"): before each
      // retry of a scoped dispatch, re-check the destination from the cache.
      if (scopedNow && fetches > 0) {
        const recheck = await _destinationCheckCached();
        if (!recheck || recheck.ok !== true) {
          const r = unscope('destination_unverified:' + ((recheck && recheck.reason) || 'health_unreachable'));
          if (r) return r.refused;
        }
      }
      if (_scope) {
        if (scopedNow) _scope.scoped_any_attempt = true;
        _scope.scoped_final = scopedNow;
      }
      fetches += 1;
      let toolRes;
      try {
        toolRes = await fetch(`${BRAIN_URL}/mcp`, {
          method: 'POST',
          signal: (opts === undefined || opts === null) ? AbortSignal.timeout(BRAIN_REQUEST_TIMEOUT_MS) : _callSignal(opts),
          // Phase 412 plan 05 (codex round 2 M4): opts.redirect 'error' makes a
          // redirected tools/call reply a transport failure, so the answer can
          // only come from BRAIN_URL. Without the option fetch follows as before.
          // Plan 412-11 (T-412-44): a scoped attempt never follows a redirect;
          // redirect manual returns the 3xx, handled below. Unscoped attempts
          // keep the default fetch options.
          ...(scopedNow ? { redirect: 'manual' } : (opts && opts.redirect === 'error' ? { redirect: 'error' } : {})),
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/event-stream',
            ..._installIdHeaders(),
          },
          // Plan 412-08 (design rule 4): the same bytes on every attempt,
          // built once from the string the guard decided.
          body: requestBody,
        });
      } catch (fetchErr) {
        // Network error / timeout at the tools/call seam -- transport-class,
        // retryable. Every other thrown error (outside this inner try) still
        // falls through to the outer catch below, unchanged.
        if (attempt < retryMax) {
          await _sleep(baseMs * Math.pow(3, attempt));
          continue;
        }
        return null;
      }

      // Plan 412-11 (owner rulings 2026-12-15): a redirect answer to a scoped
      // attempt. The nest never goes to another host. By default the dispatch
      // turns unscoped (reason scoped_redirect, 1 disclosure line) and the
      // next attempt sends the original bytes at once, without a retry slot.
      // With RUNTIME_BLOCKS true the attempt fails as a transport failure.
      if (scopedNow && toolRes.status >= 300 && toolRes.status < 400) {
        try { await toolRes.arrayBuffer(); } catch (_e) { /* body already gone */ }
        const redirectRefusal = { error: 'egress_blocked', tool: toolName, egress_class: 'scoped_redirect', token_class: null, reason: 'Theo answered with a redirect to another address, so nothing more was sent.' };
        const rd = _part8Disposition(redirectRefusal, 'calltool', 'block');
        if (!rd.refuse) {
          const r = unscope('scoped_redirect');
          if (r) return r.refused;
          if (!ambiguousDisclosure) ambiguousDisclosure = rd.disclosure;
          attempt -= 1;
          continue;
        }
        // Quick 261223-5bs: strict mode refuses once, with no second attempt.
        if (strictSetting.strictMode()) return redirectRefusal;
        if (attempt < retryMax) {
          await _sleep(baseMs * Math.pow(3, attempt));
          continue;
        }
        return null;
      }

      if (!toolRes.ok) {
        // Phase 247-02 (CONTRACT-01 error semantics): HTTP 403 means the Brain's
        // tier gate refused this tool (a MoatViolation), NOT that the Brain is
        // unreachable. A plain sentinel object returned to the caller, never
        // thrown, so callers that already understand sentinel passthrough
        // (query()'s {error:...} passthrough is the existing example) keep
        // working unchanged. 401/403 are validation-class -- ZERO retry, ever
        // (AVAIL-02: retrying an auth failure hammers auth, taxonomy-wrong).
        if (toolRes.status === 403) {
          let rawText = '';
          try { rawText = await toolRes.text(); } catch (_e) { rawText = ''; }
          let message = null;
          try {
            const parsedBody = JSON.parse(rawText);
            if (parsedBody && parsedBody.error && typeof parsedBody.error.message === 'string') {
              message = parsedBody.error.message;
            }
          } catch (_e) {
            // Unparseable body -- fall through to the raw-text fallback below.
          }
          if (!message) {
            message = rawText
              ? rawText.slice(0, 300)
              : 'Brain denied tier access (403, no body).';
          }
          return { error: 'tier_denied', tool: toolName, message: message };
        }
        // Phase 259 (TRUST-01): 429 previously fell through the generic
        // non-OK ladder into the bare `return null` at the bottom of this
        // block, which the MCP shim renders as BRAIN_UNREACHABLE with copy
        // claiming a retry budget was spent -- factually false, since zero
        // retries ran on that leg. Verified wire contract (this session,
        // ProblemsWorthSolving-Brain src/http/rate-limit.mjs::
        // perKeyRateLimit): 120 requests per 60s per key at defaults,
        // Retry-After ALWAYS set as an integer delay-seconds string,
        // floored at 1 and bounded above by the window. D-01: honor it
        // exactly. D-02: fall back to 500/1000/2000ms when absent. D-03:
        // after the budget exhausts, return a distinct rate_limited
        // sentinel, never null.
        if (toolRes.status === 429) {
          const retryAfterRaw = toolRes.headers.get('retry-after');
          // Drain this branch's own body before bailing/continuing, exactly
          // as the 403 block above consumes its own body (an un-drained
          // undici socket is a live libuv handle that asserts on Windows).
          try { await toolRes.arrayBuffer(); } catch (_e) { /* body already gone */ }
          if (rlAttempt < rateLimitRetryMax) {
            const ceilingMsForWait = _rateLimitMaxWaitMs();
            const computedWaitMs = _rateLimitWaitMs(rlAttempt, retryAfterRaw, _rateLimitBaseMs());
            if (ceilingMsForWait !== null && computedWaitMs >= ceilingMsForWait) rlTruncated = true;
            await _sleep(computedWaitMs);
            rlAttempt += 1;
            continue;
          }
          const parsedRetryAfterMs = _parseRetryAfterMs(retryAfterRaw);
          const retryAfterS = parsedRetryAfterMs !== null ? Math.ceil(parsedRetryAfterMs / 1000) : null;
          const ceilingMs = _rateLimitMaxWaitMs();
          let message = `Brain rate-limited ${toolName} after ${rlAttempt + 1} attempts (429).`;
          if (rlTruncated && ceilingMs !== null) {
            message += ` At least one Retry-After wait was truncated to the operator-set ceiling of ${ceilingMs}ms.`;
          }
          return {
            error: 'rate_limited',
            tool: toolName,
            retry_after_s: retryAfterS,
            attempts: rlAttempt + 1,
            message: message.slice(0, 300),
          };
        }
        // Drain the body before bailing so undici releases the keep-alive socket
        // (see _ensureSession non-OK note: an un-drained socket is a live libuv
        // handle that asserts on Windows when a caller force-exits).
        try { await toolRes.arrayBuffer(); } catch (_) { /* body already gone */ }
        // 5xx is transport-class (transient) -- retryable within budget.
        // Every OTHER non-OK, non-retried status still returns null -- that
        // remains the sole transport-failure signal (research Pitfall 4: 82
        // degradation tests key on it; do not widen this branch).
        if (toolRes.status >= 500 && toolRes.status < 600 && attempt < retryMax) {
          await _sleep(baseMs * Math.pow(3, attempt));
          continue;
        }
        return null;
      }

      const text = await toolRes.text();
      // Parse SSE response
      const dataLine = text.split('\n').find(l => l.startsWith('data: '));
      if (!dataLine) return null;

      const parsed = JSON.parse(dataLine.slice(6));
      // Phase 412 plan 05 (codex round 2 M3): opts.toolErrorNull makes an MCP
      // tool error result (result.isError true) return null. Without the
      // option every caller keeps the old return (the content of the result).
      if (opts && opts.toolErrorNull === true && parsed.result && parsed.result.isError === true) return null;
      if (parsed.result && parsed.result.content) {
        const textContent = parsed.result.content.find(c => c.type === 'text');
        if (textContent) {
          try {
            return _attachEgressDisclosure(JSON.parse(textContent.text), ambiguousDisclosure);
          } catch (e) {
            return _attachEgressDisclosure({ text: textContent.text }, ambiguousDisclosure);
          }
        }
      }
      // The helper's own non-object guard already handles the null case
      // here (parsed.result || null); wrapped anyway so the intent is
      // legible at the call site rather than relying on the guard alone.
      return _attachEgressDisclosure(parsed.result || null, ambiguousDisclosure);
    }
  } catch (err) {
    // Network error, timeout, etc. (outside the retry loop -- e.g. during
    // _ensureSession).
    return null;
  }
}

/**
 * Query Neo4j via Brain (Cypher query).
 * This does NOT use Pinecone, no embedding quota consumed.
 *
 * NOTE (Finding I, v1.10.9 hotfix 2026-04-15): the Brain MCP brain_query
 * tool expects the parameter name `cypher`, not `query`. Previously this
 * function sent { query: cypher } which tripped an MCP input validation
 * error (code -32602, path ["cypher"], "Required"). Downstream scripts
 * like fetch-brain-baseline.cjs and compute-whitespace-gaps.py then
 * silently fell through to empty-baseline mode even though Brain was
 * fully reachable. Witnessed against the live
 * iia-deeptech-centers room on 2026-04-15. brain_search uses `query`
 * which is why Pinecone semantic search kept working and masked this.
 *
 * NOTE (2026-05-11, graph-on-graph P0): `query` now accepts an optional
 * second argument `params` and forwards it to the `brain_query` MCP tool
 * as { cypher, params }. The Brain tool declares `params:
 * z.record(z.any()).optional()`, so a parameterized Cypher gets its
 * bindings through cleanly. `params` MUST be a generic-handles-only object
 * -- framework names, phase identifiers, problem types per Canon Part 8 --
 * NEVER user content (artifact bodies, meeting text, personal identifiers,
 * proprietary numbers). Previously the second arg was silently dropped, so
 * callers (rs-explain-command.cjs, rs-thesis-command.cjs, rs-nl-to-query)
 * that generated parameterized Cypher had their bindings disappear or were
 * pushed toward unsafe string interpolation. A param-less call still sends
 * only { cypher } and behaves exactly as before.
 *
 * NOTE (2026-05-11, graph-on-graph P0 cont.): RESULT-SHAPE NORMALIZATION.
 * The Brain MCP `brain_query` tool serializes its result as
 * `JSON.stringify(records)` where `records` is a BARE ARRAY of row objects.
 * `callTool` returns that array directly (or `{ text: 'Error: ...' }` on a
 * Cypher error, or `null` when the Brain is unreachable).
 * Consumers across the codebase -- brain-router.cjs, brain-derivation.cjs's
 * `renderRecords`, rs-chain-feeder.cjs, rs-experts-command.cjs,
 * rs-explain-command.cjs, rs-thesis-command.cjs -- all read `result.records`,
 * so the bare-array shape silently dropped every row. `query` therefore now
 * ALWAYS returns `{ records: [...] }` on a successful brain_query; an
 * unreachable Brain still returns `null`; a Cypher-error
 * response (`{ text: 'Error: ...' }` or `{ error: ... }`) passes through
 * unchanged so callers that inspect the failure can still see it; any other
 * unexpected shape collapses to `{ records: [] }` so callers never crash.
 * `search`, `smartSearch`, `schema`, `stats`, `write`, `callTool` are
 * deliberately untouched -- only `query` is normalized.
 *
 * NOTE (2026-09-01, quick/260901-ipp): a THIRD recognized shape. Theo's
 * `brain_query` contract cutover returns `{ rows: [...], diagnostics: {...} }`
 * instead of the bare array above, and that shape matched none of the
 * branches here -- it fell through to the unexpected-shape safety net, so
 * every post-flip `brain_query` call returned an empty result set that was
 * indistinguishable from a legitimate no-match, with no error and no crash.
 * `query` now recognizes `result.rows` (guarded with `Array.isArray`, never
 * mere key presence, so a malformed `rows` value still lands on the safety
 * net) and normalizes it into `records` while preserving every other field
 * the Brain sent (`diagnostics`, and any future `coverage` block). Preserving
 * `diagnostics` is load-bearing: it is what lets a caller tell a genuine
 * `{ rows: [], diagnostics: {...} }` "nothing matched" apart from an
 * unrecognized-shape response (see the 2026-09-03 note below for what the
 * fallback returns now). Sources: this repo's
 * `docs/2026-09-01-HANDOFF-phases-272-274-275-plus-theo-flip-coordination.md`
 * finding #1, and Theo's own
 * `.planning/phases/09-brain-contract-cutover/09-MOS-LEARNING.md`.
 *
 * NOTE (2026-09-03, quick/260903-eit): the safety net stopped being blind.
 * An unrecognized shape still returns an object carrying `records: []` so
 * callers never crash, but it now ALSO carries
 * `error: 'brain_query_unrecognized_shape'` plus `shape_type` and
 * `shape_keys`, and emits one warn-once `[mindrian-os]` line naming the
 * offending top-level key names. Reason: the bare `{ records: [] }` was
 * byte-identical to a legitimate no-match, which is precisely how the Theo
 * `{ rows, diagnostics }` drift went unnoticed above until a human read this
 * code. This change recognizes ZERO new response shapes -- it only makes the
 * next mismatch audible. Sources: this task directory
 * (`.planning/quick/260903-eit-.../260903-eit-PLAN.md`) alongside the
 * 2026-09-01 sources above.
 */
/**
 * Plan 412-14 (design 4.6 and 5.2 "Need-text senders"; inert while words_leg
 * is false): needTextCall(tool, fields) -> the callTool result.
 *
 * For find_bottlenecks and find_whitespace it copies only question (a string)
 * and limit (an integer); for persona_card only hat, archetype, question and
 * mission (strings), in that key order. name, surname, shape, need_text and
 * every other field are never copied. Each own field is read once. A pasted
 * span in question or mission is cut before the wire (_cutPasteForTheo, the
 * cut ask() runs; the 412-07 carry). Then callTool(tool, args, {need_text: true}).
 *
 * Any other tool: {tool, egress_class: 'need_text_refused'} goes to
 * _part8Disposition (site calltool). By default callTool(tool, fields) runs
 * with no need_text mark; RUNTIME_BLOCKS true returns the sentinel with no
 * request. The copy rules decide what is sent, never whether a call goes
 * (owner rulings 2026-12-15).
 */
const _NEED_TEXT_SENDER_KEYS = Object.freeze({
  find_bottlenecks: Object.freeze([['question', 'text'], ['limit', 'int']]),
  find_whitespace: Object.freeze([['question', 'text'], ['limit', 'int']]),
  persona_card: Object.freeze([['hat', 'string'], ['archetype', 'string'], ['question', 'text'], ['mission', 'text']]),
});

async function needTextCall(tool, fields) {
  const base = typeof tool === 'string' ? tool.split('__').at(-1) : '';
  if (!Object.prototype.hasOwnProperty.call(_NEED_TEXT_SENDER_KEYS, base)) {
    const refusal = { error: 'egress_blocked', tool: tool, egress_class: 'need_text_refused' };
    if (_part8Disposition(refusal, 'calltool', 'block').refuse) return refusal;
    return callTool(tool, fields);
  }
  const args = {};
  let cut = 0;
  const keys = _NEED_TEXT_SENDER_KEYS[base];
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i][0];
    const kind = keys[i][1];
    let v;
    try {
      if (!_ownKey(fields, k)) continue;
      v = fields[k];
    } catch (_e) {
      continue;
    }
    if (kind === 'int') {
      if (Number.isInteger(v)) args[k] = v;
    } else if (typeof v === 'string') {
      if (kind === 'text') {
        const c = _cutPasteForTheo('brain_ask', v);
        cut += c.cut;
        args[k] = c.text;
      } else {
        args[k] = v;
      }
    }
  }
  const res = await callTool(tool, args, { need_text: true });
  if (res && typeof res === 'object' && !Array.isArray(res) && !res.error) return _withPasteCutDisclosure(res, tool, cut);
  return res;
}

async function query(cypher, params) {
  // Part 8 BACKSTOP (Phase 239 / BRAIN-02). This is a BACKSTOP ONLY and is
  // PROVABLY INSUFFICIENT ALONE: MEASURED, the template's own vocabulary word
  // "Framework" satisfies the classifier's positive methodology recognizer
  // and launders an embedded canary from ambiguous to allow -- classifying
  // the payload {cypher:"CANARY7F3A2B"} on its own yields verdict ambiguous,
  // but classifying {cypher:'MATCH (f:Framework) WHERE x="CANARY7F3A2B"'}
  // yields verdict allow. The REAL coverage is the raw-field guard added in
  // hatAwareRecommend and suggestValidationSteps (classify-before-sanitize,
  // classify-before-interpolate). Anyone tempted to delete those raw-field
  // guards because "query() already checks" must read this comment first:
  // it does not.
  // An 'ambiguous' verdict on an assembled template is EXPECTED policy here
  // (every legitimate methodology query looks ambiguous at this tier) and is
  // deliberately NOT blocked; only a proven 'block' (a CONTENT-SET hit) stops
  // the call.
  let queryOutageMode = 'guard_load_failed';
  try {
    const queryEgressGuard = require('./part8-egress-guard.cjs');
    queryOutageMode = 'classify_threw';
    const queryEgressRoom = _resolveEgressRoomDir(); // plan 392-11: by session
    const queryEgressVerdict = queryEgressGuard.classify(
      { cypher: String(cypher || '') },
      {
        toolName: 'brain_query',
        roomDir: queryEgressRoom.status === 'bound' ? queryEgressRoom.roomDir : null,
        roomStatus: queryEgressRoom.status,
        lexiconScope: queryEgressRoom.lexicon_scope,
      }
    );
    if (!queryEgressVerdict || typeof queryEgressVerdict !== 'object') {
      queryOutageMode = 'verdict_invalid';
      throw new Error('part8 guard returned an invalid verdict');
    }
    if (queryEgressVerdict && queryEgressVerdict.verdict === 'block') {
      _logEventBestEffort(undefined, 'brain_egress_blocked', {
        egress_class: queryEgressVerdict.class || 'content_set',
        verdict: 'block',
        count: 1,
        created_by: 'system',
        source_path: 'system:brain-query',
      });
      // Phase 369.2 Plan 01 (CODE-07, J4, closes the 257 G2 gap): a Part 8
      // block returns the SAME egress_blocked sentinel every other verb
      // returns, never null. null stays the transport-failure signal only, so
      // the shim reports egress_blocked, not unreachable.
      // Quick 261215-q02: the one switch decides; log-only sends on.
      const querySentinel = _egressBlockedSentinel('brain_query', queryEgressVerdict);
      if (_part8Disposition(querySentinel, 'query', 'block').refuse) return querySentinel;
    }
  } catch (_e) {
    // Plan 386-30 (E-FAIL): the guard could not run. Fail CLOSED with the
    // typed result, no network call. The payload here always carries the
    // cypher key, so the empty-payload proceed never applies to query().
    // Quick 261215-q02: the one switch decides; log-only sends on.
    _recordGuardOutageBestEffort('brain_query', queryOutageMode);
    const queryOutage = _guardUnavailableSentinel('brain_query');
    if (_part8Disposition(queryOutage, 'query', 'outage').refuse) return queryOutage;
  }

  const args = { cypher: cypher };
  if (params && typeof params === 'object' && Object.keys(params).length > 0) {
    args.params = params;
  }
  const result = await callTool('brain_query', args);
  if (result == null) return null;                              // unreachable
  if (Array.isArray(result)) {
    // the normal brain_query shape. `_attachEgressDisclosure` (Phase 254 /
    // COMP-02) attaches `egress_disclosure` as a non-index own property of
    // this SAME array when the Part 8 belt captured an `ambiguous` verdict.
    // The `{ records: result }` wrapper below is a BRAND-NEW object, so that
    // property is not carried over automatically -- it must be copied onto
    // the new top-level object explicitly, or it silently relocates to
    // `.records.egress_disclosure` (invisible to every documented/tested
    // caller and to JSON.stringify). See CR-01, 254-REVIEW.md.
    const normalized = { records: result };
    if (Object.prototype.hasOwnProperty.call(result, 'egress_disclosure')) {
      normalized.egress_disclosure = result.egress_disclosure;
      // `normalized.records` is the SAME array reference as `result` (not a
      // copy), so without this the stray non-index property would still sit
      // on it after normalization -- accessible via result.records.egress_disclosure
      // even though the documented, tested contract is the top-level field
      // above. Deleting closes the "silently relocates" failure mode WR-02
      // flagged, not just CR-01's missing top-level copy.
      delete result.egress_disclosure;
    }
    return normalized;
  }
  if (result && Array.isArray(result.records)) return result;   // already normalized (defensive)
  // Theo's brain_query contract shape: { rows, diagnostics }. Guard on
  // Array.isArray(result.rows), never mere key presence, so a malformed
  // `rows` value still falls through to the safety net below. Placed
  // adjacent to the other shape checks so all shape recognition stays in
  // one block, ahead of the fallback. Theo's error envelope is
  // { text: 'CODE: detail' } and carries no `rows`, so this branch can
  // never swallow an error.
  if (result && Array.isArray(result.rows)) {
    return Object.assign({}, result, { records: result.rows });
  }
  if (result && (result.error || result.text)) return result;   // error / message passthrough
  return _unrecognizedQueryShape(result);
}

// ----------------------------------------------------------------------------
// _unrecognizedQueryShape -- the query() safety net, made loud (2026-09-03,
// quick/260903-eit). Mirrors the _legacyPathWarned / _warnLegacyOnce idiom
// this file already documents as "the existing once-per-process warning
// pattern in this file".
//
// CANON PART 8: key NAMES only, never VALUES. A Brain response envelope's
// top-level key names are generic schema handles; its values may carry graph
// payload. Neither the returned `shape_keys` nor the warning line may ever
// contain a value from the response body.
// ----------------------------------------------------------------------------

let _queryShapeWarned = false;

function _unrecognizedQueryShape(result) {
  const shapeType = typeof result;
  // Arrays never reach here in practice (Array.isArray(result) is caught by
  // the branch above), but keep the check anyway so this helper stays
  // correct even if it is ever called from elsewhere.
  const isPlainObject =
    result !== null && shapeType === 'object' && !Array.isArray(result);
  const shapeKeys = isPlainObject
    ? Object.keys(result)
        .slice(0, 12) // cap key count so a hostile/malformed envelope can't flood the log
        .map((k) => String(k).slice(0, 64)) // cap key length for the same reason
    : []; // never Object.keys() a string -- that yields character indices, not key names

  if (!_queryShapeWarned) {
    _queryShapeWarned = true;
    // eslint-disable-next-line no-console
    console.warn(
      '[mindrian-os] brain_query_unrecognized_shape: the Brain returned a '
        + 'response shape (' + shapeType + ', keys: [' + shapeKeys.join(', ') + ']) '
        + 'that query() does not recognize. This is a CONTRACT MISMATCH, NOT an '
        + 'empty answer -- the caller still receives records: [] so it does not '
        + 'crash, but every downstream reader should treat this as unresolved '
        + 'until the response contract is reconciled.'
    );
  }

  return {
    records: [],
    error: 'brain_query_unrecognized_shape',
    shape_type: shapeType,
    shape_keys: shapeKeys,
  };
}

// ---------------------------------------------------------------------------
// Phase 369.2 Plan 01 (CODE-07, J4): ONE refusal vocabulary for every Theo
// block on every verb. The sentinel is {error:'egress_blocked', tool,
// egress_class, token_class, reason}; the reason names a token CLASS in plain
// words and never the token (Canon Part 8: the refusal must not echo room
// content).
// ---------------------------------------------------------------------------
const _EGRESS_TOKEN_LABELS = Object.freeze({
  room_term: 'term this room uses',
  claim: 'claim recorded in this room',
  person: 'person',
  venture_name: 'venture name',
  room_name: 'room name',
  room_file: 'room artifact title',
  private_context: 'private detail',
  identifier: 'identifier',
  name: 'proper name',
  content_set: 'private detail',
});

// Quick 261012-sph (D-A, Canon Part 8): a lexicon refusal may say WHAT KIND of
// entry matched and HOW LONG it is, so the question can be reworded. It never
// says the entry text or a token of it. The validator admits only a closed kind
// and bounded integers; the builder writes only a frozen label and integers. It
// reads no text, needle, tokens, question, message, cypher or reason.
const _LEXICON_MATCH_KINDS = Object.freeze(['room_term', 'claim', 'person', 'venture_name', 'room_name', 'room_file']);

function _lexiconMatchFields(v) {
  if (!v || typeof v !== 'object') return null;
  if (_LEXICON_MATCH_KINDS.indexOf(v.matched_kind) === -1) return null;
  const n = v.matched_token_count;
  if (!Number.isInteger(n) || n < 1 || n > 300) return null;
  const out = { matched_kind: v.matched_kind, matched_token_count: n };
  const c = v.matched_count;
  if (Number.isInteger(c) && c >= 1 && c <= 5) out.matched_count = c;
  return out;
}

function _describeLexiconMatch(v) {
  const f = _lexiconMatchFields(v);
  if (!f) return null;
  const n = f.matched_token_count;
  const count = f.matched_count || 1;
  const label = _EGRESS_TOKEN_LABELS[f.matched_kind];
  const isClaim = f.matched_kind === 'claim';
  if (count === 1) {
    if (isClaim) {
      return 'The question shares ' + n + (n === 1 ? ' word' : ' words') +
        ' with one claim recorded in this room, so it was not sent to Theo. Reword it with fewer of those words.';
    }
    return 'The question matched one ' + label + ', ' + n + (n === 1 ? ' word' : ' words') +
      ' long, so it was not sent to Theo. Reword without that phrase.';
  }
  const first = isClaim
    ? 'a claim recorded in this room, ' + n + ' shared ' + (n === 1 ? 'word' : 'words')
    : 'a ' + label + ', ' + n + (n === 1 ? ' word' : ' words') + ' long';
  return 'The question matched ' + (count >= 5 ? '5 or more' : String(count)) + ' entries from this room (the first: ' +
    first + '), so it was not sent to Theo. Reword without those phrases.';
}

function _egressRefusalReason(verdict) {
  const klass = verdict && verdict.class;
  // Plan 392-05: the guard could not finish reading the payload (depth 8 or
  // 2,000 nodes passed), so it refused it unread.
  if (verdict && verdict.reason === 'over_budget') {
    return 'The call is nested too deep or holds too many values, so it was not scanned and nothing was sent to Theo. Send a flat call with the question only.';
  }
  if (klass === 'room_check_unavailable') {
    return "The room's names could not be read, so nothing was sent to Theo. Try again once the room opens.";
  }
  if (klass === 'room_content') {
    const matched = _describeLexiconMatch(verdict);
    if (typeof matched === 'string') return matched;
  }
  const key = klass === 'room_content' ? (verdict && verdict.token_class) : klass;
  const label = _EGRESS_TOKEN_LABELS[key];
  if (label) return 'The question names something from this room (a ' + label + '), so it was not sent to Theo. Ask it in general terms.';
  // QA-02 Q-03: every other block (an unproven question, a cap, a field,
  // a pattern) is NOT room content; name the closed category that tripped it.
  let trip = null;
  try { trip = require('./part8-egress-guard.cjs').trippedBy(verdict); } catch (_e) { trip = null; }
  if (!trip) return 'The question names something from this room (a private detail), so it was not sent to Theo. Ask it in general terms.';
  return 'The question was not sent to Theo. Tripped by: ' + trip.label + '. Ask it in general methodology terms.';
}

// Plan 386-27: the typed sprouts_required outcome. The class name, route,
// message and sentinel come from lib/core/part8-split-route.cjs (plan 386-42);
// nothing is copied here. Required lazily so a healthy run loads nothing new.
// If the module cannot load, fail closed with the plain refusal (never a send).
function _sproutsRequiredSentinel(toolName, verdict) {
  let out;
  try {
    out = require('./part8-split-route.cjs').sproutsRequiredResult(toolName);
  } catch (_e) {
    out = { error: 'egress_blocked', tool: toolName, egress_class: 'sprouts_required' };
  }
  // The one refusal vocabulary (Phase 369.2 J4): token_class and reason. Both
  // come from the guard verdict as constants (body_shape, edge_rule,
  // private_marker, room_check_unavailable); neither holds a byte of the input.
  out.token_class = (verdict && typeof verdict.token_class === 'string') ? verdict.token_class : null;
  if (verdict && typeof verdict.reason === 'string') out.reason = verdict.reason;
  // Plan 392-05 (carried from 392-04): the cap that made a body (word_too_long
  // | string_too_long), and the walk cap that tripped (depth | nodes). Closed
  // values, never a byte of the input.
  if (verdict && (verdict.shape_reason === 'word_too_long' || verdict.shape_reason === 'string_too_long')) out.shape_reason = verdict.shape_reason;
  if (verdict && (verdict.over_budget === 'depth' || verdict.over_budget === 'nodes')) out.over_budget = verdict.over_budget;
  _copyLexiconScope(out, verdict);
  return out;
}

// Plan 392-11 (P5): copy the closed lexicon scope (session | machine_global)
// from a guard verdict onto a sentinel or a disclosure, so the reader can tell
// a session check from a machine-global one. Nothing else is copied.
function _copyLexiconScope(target, verdict) {
  if (!target || !verdict) return target;
  if (verdict.lexicon_scope === 'session' || verdict.lexicon_scope === 'machine_global') target.lexicon_scope = verdict.lexicon_scope;
  return target;
}

// Plan 392-05 (bypass 6): the raw outcome of the split-route walk: true (an
// edge or a body was seen), false (sprouts only), or the typed object
// { over_budget: true, reason: 'depth' | 'nodes' } when the walk passed its
// caps. A throw is true (the safe class). _carriesEdgeOrBody keeps its
// boolean contract on top of it: anything other than false carries, so an
// over-budget payload is refused and nothing is sent. Before this plan the
// walk returned false past the caps and this function inherited the false.
function _edgeOrBodyOutcome(toolName, args) {
  try {
    const r = require('./part8-split-route.cjs').carriesEdgeOrBody(toolName, args);
    if (r === false || r === true) return r;
    if (r && typeof r === 'object' && r.over_budget === true) {
      return { over_budget: true, reason: r.reason === 'nodes' ? 'nodes' : 'depth' };
    }
    return true;
  } catch (_e) {
    // The shape test cannot run: the safe class, refuse and send nothing.
    return true;
  }
}

function _carriesEdgeOrBody(toolName, args) {
  return _edgeOrBodyOutcome(toolName, args) !== false;
}

// The verdict-shaped reason for the sprouts_required sentinel of an over-budget
// walk; undefined for a plain edge or body (the sentinel then carries no
// token_class, as before).
function _overBudgetVerdict(outcome) {
  if (!outcome || typeof outcome !== 'object' || outcome.over_budget !== true) return undefined;
  let reason;
  try {
    reason = require('./part8-split-route.cjs').OVER_BUDGET_REASON;
  } catch (_e) {
    reason = 'the call is nested too deep or holds too many values, so it was not scanned and nothing was sent';
  }
  return { token_class: 'over_budget', reason: reason, over_budget: outcome.reason };
}

// Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): every
// Part 8 guard refusal in this file asks the one switch. Required lazily, so a
// healthy allow loads nothing new. If the switch cannot load, the call
// proceeds, except the Brain write carve-out (owner ruling 2026-11-08). A
// reversal of the switch must also revisit this fallback.
//
// Quick 261223-5bs: with strict mode on, the fallback refuses too, and a
// refusal object that goes to the caller gets strict_note, the sentence that
// names how to turn strict mode off (never on a Brain write, which is refused
// in both modes).
function _part8Disposition(refusal, site, verdict) {
  const out = _askSwitch(refusal, site, verdict);
  const sentinel = refusal && (refusal._sentinel || refusal);
  if (out.refuse && sentinel && sentinel.error && sentinel.egress_class !== 'write_blocked' && strictSetting.strictMode()) {
    sentinel.strict_note = strictSetting.REFUSED_NOTE;
  }
  return out;
}

function _askSwitch(refusal, site, verdict) {
  try {
    return require('./part8-disposition.cjs').decide(refusal, { site: site, verdict: verdict });
  } catch (_e) {
    const egressClass = (refusal && refusal.egress_class) || 'unknown';
    if (egressClass === 'write_blocked' || strictSetting.strictMode()) return { refuse: true, disclosure: null };
    return {
      refuse: false,
      disclosure: { verdict: verdict, egress_class: egressClass, tool: refusal && refusal.tool, disposition: 'proceeded' },
    };
  }
}

// Quick 261223-5bs: the refusal of a call that the check is only unsure about.
function _unsureSentinel(toolName, verdict) {
  return _copyLexiconScope({
    error: 'egress_blocked',
    tool: toolName,
    egress_class: (verdict && verdict.class) || 'unknown',
    token_class: null,
    reason: 'The privacy check was not sure about this question, so it was not sent to Theo. Ask it in general method terms.',
  }, verdict);
}

function _egressBlockedSentinel(toolName, verdict) {
  if (verdict && verdict.class === 'sprouts_required') return _sproutsRequiredSentinel(toolName, verdict);
  const sentinel = {
    error: 'egress_blocked',
    tool: toolName,
    egress_class: (verdict && verdict.class) || 'content_set',
    token_class: (verdict && verdict.token_class) || null,
    reason: _egressRefusalReason(verdict),
  };
  // QA-02 Q-03: the closed category code (never content).
  try { sentinel.tripped_by = require('./part8-egress-guard.cjs').trippedBy(verdict).code; } catch (_e) { /* no category */ }
  // Quick 261012-sph: the kind and size of a lexicon match, never its words.
  const matched = _lexiconMatchFields(verdict);
  if (matched) Object.assign(sentinel, matched);
  _copyLexiconScope(sentinel, verdict);
  return sentinel;
}

// The room for the Theo content check (plan 392-11, P5, 392-SC5). Returns the
// typed result of part8-room-lexicon.cjs resolveLexiconRoom: { status: 'bound'
// | 'unbound' | 'unavailable', roomDir, reason, lexicon_scope: 'session' |
// 'machine_global' }. Never throws; a throw is 'unavailable' (the guard then
// blocks with room_check_unavailable; it is never an empty lexicon).
//
// The session id is process.env.CLAUDE_CODE_SESSION_ID when the host exports
// it to this process. WITHOUT it the shim (Claude Desktop, Cowork, and any CLI
// host that does not export the id) checks the machine-global active room,
// today's behaviour, and every sentinel and disclosure says so with
// lexicon_scope machine_global. Success criterion 392-SC5 (the room of THIS
// session) is met on the CLI hook path, which always has session_id; the
// mindrian-os server never builds the shape in this phase. Live reading on the
// development machine (2026-11-09, /proc/<pid>/environ of five running shim
// processes): Claude Code exports CLAUDE_CODE_SESSION_ID to its MCP children,
// so the shim under Claude Code CLI is session-scoped too; Desktop and Cowork
// stay machine-global.
//
// With MINDRIAN_PART8_DEBUG set, one stderr line per call: "part8 session:
// present|absent; lexicon_scope: session|machine_global". Never the id.
function _resolveEgressRoomDir() {
  const sessionId = (typeof process.env.CLAUDE_CODE_SESSION_ID === 'string' && process.env.CLAUDE_CODE_SESSION_ID.length > 0)
    ? process.env.CLAUDE_CODE_SESSION_ID
    : null;
  let room = null;
  try {
    room = require('./part8-room-lexicon.cjs').resolveLexiconRoom({ sessionId: sessionId, requireOwnership: true });
  } catch (_e) {
    room = null;
  }
  if (!room || typeof room !== 'object' || typeof room.status !== 'string') {
    room = { status: 'unavailable', roomDir: null, reason: 'resolver_error', lexicon_scope: sessionId ? 'session' : 'machine_global' };
  }
  if (process.env.MINDRIAN_PART8_DEBUG) {
    try {
      process.stderr.write('part8 session: ' + (sessionId ? 'present' : 'absent') + '; lexicon_scope: ' + room.lexicon_scope + '\n');
    } catch (_e) { /* a probe line never changes a verdict */ }
  }
  return room;
}

// ---------------------------------------------------------------------------
// Plan 392-12 (392-SC4, Canon Part 8): the problem shape on the wire.
//
// The Brain wire carries exactly {question, shape} when the Brain accepts the
// shape field, exactly {question} when it does not (392-CONTEXT success
// criterion 4). The shape is a closed-vocabulary packet built by the ONE
// builder (lib/core/brain-shape-packet.cjs buildShapePacket) from the room
// that owns THIS session's binding (plan 392-11 resolver: status bound,
// lexicon_scope session), or a packet a caller built with that same builder
// (brainRoute passes the room it resolved). A model never builds it: the shim
// ignores a model-supplied shape (scripts/mindrian-brain-mcp-client.cjs).
//
// LOCKSTEP (PLAN.md section 7): Theo's brain_ask schema is strict, so an
// unknown key is refused. Theo Phase 48 added `shape` as an OPTIONAL field on
// brain_ask and recommend_chain (live on theo-mcp.onrender.com since
// 2026-11-08, sha 3e6946be; a bare call is byte-identical to before). Against
// an older Theo the shaped call would fail every time, so the attachment is
// gated on a capability probe: brainAcceptsShape(toolName) reads the Brain's
// tools/list once per process (through the same session and fetch chokepoint
// callTool uses, never a second transport) and answers true when the tool's
// inputSchema advertises `properties.shape` (also inside anyOf / oneOf
// branches). The answer is cached per process; a transport error on the list
// is NOT cached (the next call re-probes), and a transport null on brain_ask
// clears the cache too. The shaped wire therefore turns on by itself once the
// Brain advertises the field and stays off against a Brain that does not.
//
// Override for operators: MINDRIAN_BRAIN_SHAPE=0 forces the bare wire (a
// rollback switch); MINDRIAN_BRAIN_SHAPE=1 forces the shape on with no probe
// (the acceptance run against a Brain known to accept it). Unset = probe.
//
// Type rule on recommend_chain (Theo RECOMMEND_CHAIN_SHAPE_TYPE_CONFLICT_
// REFUSAL, VALIDATION_FAILED when problem_type differs from shape.problem_
// type): when a shape rides, the problem_type sent IS shape.problem_type, the
// envelope says problem_type_source signal, and a router rung that disagrees
// is recorded in grounding.evidence.rung_conflict {router, shape}, never sent
// as a second type. Op mode (askOp) never carries a shape: a shape beside op
// is a mode mix Theo refuses.
//
// Everything here is lazy: brain-shape-packet.cjs is required at call time
// only, so the hook require graph stays flat (tests/test-369-hook-require-
// graph.cjs, the 386 LZ5 pin).
// ---------------------------------------------------------------------------

const _shapeProbeCache = new Map(); // toolName -> boolean (shape advertised)
let _toolListCache = null;          // the tools array of the last successful tools/list

function _shapeOverride() {
  const v = process.env.MINDRIAN_BRAIN_SHAPE;
  if (v === '0') return false;
  if (v === '1') return true;
  return null;
}

function _resetShapeProbe() {
  _shapeProbeCache.clear();
  _toolListCache = null;
}

/**
 * _listTools() -> Array<tool> | null. One tools/list through the cached
 * session and the same fetch chokepoint; cached per process on success;
 * null (not cached) on any non-OK status or unparseable body.
 */
async function _listTools() {
  if (Array.isArray(_toolListCache)) return _toolListCache;
  const session = await _ensureSession();
  if (!session) return null;
  const res = await fetch(`${BRAIN_URL}/mcp`, {
    method: 'POST',
    signal: AbortSignal.timeout(BRAIN_REQUEST_TIMEOUT_MS),
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream',
      ..._installIdHeaders(),
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'tools/list', params: {} }),
  });
  if (!res.ok) {
    try { await res.arrayBuffer(); } catch (_e) { /* body already gone */ }
    return null;
  }
  const text = await res.text();
  const dataLine = text.split('\n').find((l) => l.startsWith('data: '));
  const parsed = JSON.parse(dataLine ? dataLine.slice(6) : text);
  const tools = (parsed && parsed.result && Array.isArray(parsed.result.tools)) ? parsed.result.tools : null;
  if (tools) _toolListCache = tools;
  return tools;
}

function _schemaAdvertisesShape(schema) {
  if (!schema || typeof schema !== 'object') return false;
  if (schema.properties && typeof schema.properties === 'object'
      && Object.prototype.hasOwnProperty.call(schema.properties, 'shape')) {
    return true;
  }
  const branches = [].concat(
    Array.isArray(schema.anyOf) ? schema.anyOf : [],
    Array.isArray(schema.oneOf) ? schema.oneOf : []
  );
  return branches.some(_schemaAdvertisesShape);
}

/**
 * brainAcceptsShape(toolName) -> Promise<boolean>. The capability probe
 * described above. Never throws.
 * @param {string} toolName - 'brain_ask' | 'recommend_chain'
 */
async function brainAcceptsShape(toolName) {
  const forced = _shapeOverride();
  if (forced !== null) return forced;
  if (_shapeProbeCache.has(toolName)) return _shapeProbeCache.get(toolName);
  let tools = null;
  try {
    tools = await _listTools();
  } catch (_e) {
    tools = null;
  }
  if (!tools) return false; // transport error: not cached, re-probed on the next call
  const tool = tools.find((t) => t && t.name === toolName);
  const accepts = !!(tool && _schemaAdvertisesShape(tool.inputSchema));
  _shapeProbeCache.set(toolName, accepts);
  return accepts;
}

function _loadShapePacketModule() {
  try {
    return require('./brain-shape-packet.cjs');
  } catch (_e) {
    return null;
  }
}

/**
 * _validateShapeLazy(shape) -> {ok, field?, reason?}. validateShapePacket by
 * exact enum membership; a missing validator is a refusal, never a pass.
 */
function _validateShapeLazy(shape) {
  const mod = _loadShapePacketModule();
  if (!mod || typeof mod.validateShapePacket !== 'function') {
    return { ok: false, field: 'shape', reason: 'validator_unavailable' };
  }
  try {
    const v = mod.validateShapePacket(shape);
    return (v && typeof v === 'object') ? v : { ok: false, field: 'shape', reason: 'validator_invalid' };
  } catch (_e) {
    return { ok: false, field: 'shape', reason: 'validator_threw' };
  }
}

/**
 * _shapeForWire(callerShape) -> {shape, shape_source, lexicon_scope}
 *
 * The shape that rides on brain_ask, or null. A validated caller-built shape
 * first; else the room-built shape when THIS session owns a bound room
 * (status bound AND lexicon_scope session: without a session id, the Desktop
 * and Cowork case, no shape is built, 392-12 option a); then the probe (or
 * the override). `lexicon_scope` is reported either way so the envelope can
 * say machine_global where that is the truth.
 */
async function _shapeForWire(callerShape) {
  const room = _resolveEgressRoomDir();
  const out = { shape: null, shape_source: 'none', lexicon_scope: room.lexicon_scope };
  if (_shapeOverride() === false) return out;
  let candidate = (callerShape && typeof callerShape === 'object') ? callerShape : null;
  if (!candidate && room.status === 'bound' && room.lexicon_scope === 'session' && room.roomDir) {
    const mod = _loadShapePacketModule();
    if (mod && typeof mod.buildShapePacket === 'function') {
      try {
        const built = mod.buildShapePacket({ roomDir: room.roomDir });
        const v = (built && built.shape) ? _validateShapeLazy(built.shape) : null;
        if (v && v.ok === true) candidate = built.shape;
      } catch (_e) {
        candidate = null;
      }
    }
  }
  if (!candidate) return out;
  if (!(await brainAcceptsShape('brain_ask'))) return out;
  out.shape = candidate;
  out.shape_source = 'room';
  return out;
}

/**
 * _typedFreeformGate(toolName, text) -> sentinel object | null
 *
 * Phase 369.2 Plan 01 (CODE-07, J4): the enforcement point for ask(),
 * search() and smartSearch(), called BEFORE any wire call. It now asks the ONE
 * Theo verdict (part8-egress-guard.cjs theoVerdict, by content and provenance,
 * not by shape) with the bound room resolved once, and returns null on ANY
 * allow (a typed_question OR a generic_question). The same function backs
 * query(), the callTool() belt and the PreToolUse hook, so one prompt gets one
 * disposition on every verb.
 *
 * It stays a SEPARATE enforcement point from callTool's own classify() belt
 * (Quick 260819-c8j): that belt still runs on every callTool() dispatch.
 * Fail closed: if the guard module itself fails to load, or theoVerdict
 * throws, this gate refuses (egress_class 'guard_unavailable').
 */
function _typedFreeformGate(toolName, text) {
  let verdict = null;
  try {
    const guard = require('./part8-egress-guard.cjs');
    const key = toolName === 'brain_search' ? 'query' : 'question';
    const gateRoom = _resolveEgressRoomDir(); // plan 392-11: by session
    verdict = guard.theoVerdict({ [key]: text }, {
      toolName: toolName,
      roomDir: gateRoom.status === 'bound' ? gateRoom.roomDir : null,
      roomStatus: gateRoom.status,
      lexiconScope: gateRoom.lexicon_scope,
    });
  } catch (_e) {
    const outage = {
      error: 'egress_blocked',
      tool: toolName,
      egress_class: 'guard_unavailable',
      token_class: null,
      reason: 'The egress check could not run, so nothing was sent to Theo. Try again.',
    };
    // Quick 261215-q02: the one switch decides; null lets the caller send.
    return _part8Disposition(outage, 'ask_gate', 'outage').refuse ? outage : null;
  }
  if (verdict && verdict.verdict === 'allow') return null;
  const gateSentinel = _egressBlockedSentinel(toolName, verdict);
  const gateVerdict = verdict && verdict.verdict === 'ambiguous' ? 'ambiguous' : 'block';
  return _part8Disposition(gateSentinel, 'ask_gate', gateVerdict).refuse ? gateSentinel : null;
}

// Plan 395-13 (owner ruling 37, 2026-11-16, "cut the paste, send the rest").
// _cutPasteForTheo(toolName, text) -> { text, cut }. ask(), search() and
// smartSearch() call it BEFORE _typedFreeformGate. Claude Desktop and Cowork
// have no PreToolUse hook, and on the CLI the hook lets a shim-backed call
// with pasted text through, so this is where the paste is cut on every
// surface. It uses the one guard function (part8-egress-guard.cjs
// classifyAndCut): when it cut a span, text is the cut string (each pasted
// span is the note "[pasted text kept local]") and the gate decides it; else
// text is the input string and the gate decides it as before. Never throws.
const PASTE_CUT_REASON = 'Pasted text (a quote, a block quote or a code block) stayed on this machine. Theo got the rest of the question, with a note where the pasted text was. Write a method name without quote marks.';

function _cutPasteForTheo(toolName, text) {
  if (typeof text !== 'string') return { text: text, cut: 0 };
  try {
    const guard = require('./part8-egress-guard.cjs');
    if (typeof guard.classifyAndCut !== 'function') return { text: text, cut: 0 };
    const key = toolName === 'brain_search' ? 'query' : 'question';
    const r = guard.classifyAndCut({ [key]: text }, { toolName: toolName, roomDir: _resolveEgressRoomDir() });
    if (r && r.cut > 0 && r.payload && typeof r.payload[key] === 'string') return { text: r.payload[key], cut: r.cut };
  } catch (_e) {
    // The gate decides the input string, as before this plan.
  }
  return { text: text, cut: 0 };
}

// The disclosure of a cut on a success result (the additive egress_disclosure
// field that wrapDirective carries to the model). A refusal is never decorated.
function _withPasteCutDisclosure(result, toolName, cut) {
  if (!(cut > 0)) return result;
  return _attachEgressDisclosure(result, {
    verdict: 'allow',
    egress_class: 'pasted_text',
    reason: PASTE_CUT_REASON,
    tool: toolName,
    disposition: 'sent_without_paste',
    cut_count: cut,
  });
}

/**
 * Search Pinecone via Brain (semantic search).
 * If quota exhausted, returns error with fallback suggestion.
 */
async function search(queryText, options = {}) {
  // Plan 395-13 (owner ruling 37): the pasted text is cut before the gate.
  const pasteCut = _cutPasteForTheo('brain_search', queryText);
  queryText = pasteCut.text;
  const gated = _typedFreeformGate('brain_search', queryText);
  if (gated) return gated;
  const result = await callTool('brain_search', {
    query: queryText,
    namespace: options.namespace || undefined,
    topK: options.topK || 5,
  });

  // Check for Pinecone quota exhaustion
  if (result && result.text && result.text.includes('RESOURCE_EXHAUSTED')) {
    return {
      error: 'pinecone_quota_exhausted',
      message: 'Pinecone embedding quota exhausted for this month. Using Neo4j Cypher fallback.',
      fallback: 'neo4j',
    };
  }

  return _withPasteCutDisclosure(result, 'brain_search', pasteCut.cut);
}

/**
 * Search with automatic fallback: Pinecone first, Neo4j Cypher if quota exhausted.
 */
async function smartSearch(queryText, options = {}) {
  // 354-06 (D-354-EGR): gated explicitly here too, even though search()
  // below already gates on the same text -- this keeps the refusal at
  // smartSearch's own entry point (before its Cypher fallback branch is
  // ever reached) rather than relying solely on search()'s own gate.
  // Plan 395-13 (owner ruling 37): the pasted text is cut before the gate.
  const pasteCut = _cutPasteForTheo('brain_search', queryText);
  queryText = pasteCut.text;
  const gated = _typedFreeformGate('brain_search', queryText);
  if (gated) return gated;
  // Try Pinecone first
  const pineconeResult = await search(queryText, options);

  if (pineconeResult && pineconeResult.error === 'pinecone_quota_exhausted') {
    // Fallback to Neo4j full-text search
    const cypher = `
      CALL db.index.fulltext.queryNodes("framework_search", $query)
      YIELD node, score
      RETURN node.name AS name, node.description AS description, score
      LIMIT ${options.topK || 5}
    `;
    const neo4jResult = await query(cypher.replace('$query', `"${sanitizeCypherInput(queryText)}"`));
    if (neo4jResult) {
      neo4jResult._source = 'neo4j_fallback';
      neo4jResult._note = 'Pinecone quota exhausted. Results from Neo4j Cypher fulltext search.';
    }
    return _withPasteCutDisclosure(neo4jResult, 'brain_search', pasteCut.cut);
  }

  return _withPasteCutDisclosure(pineconeResult, 'brain_search', pasteCut.cut);
}

// brain_schema is near-static (the teaching graph's label/relationship/property
// taxonomy changes ~never) and is hit by several modules. Memoize it
// process-wide for 30 minutes.
//
// Phase 339 (2026-09-03, FLIP-05, D-13 as corrected): _schemaCacheOrigin
// (declared beside _schemaCacheAt below) keys the memo on the resolved
// origin (getBrainUrl()'s own value, compared by identity), so a cached
// schema can never be served across an origin change. The correction this
// comment states plainly so the next reader does not re-derive it:
// BRAIN_URL is a module-scope const resolved once at require time, so no
// running process can ever OBSERVE an origin change -- this guard is
// therefore provably inert against the incumbent today (the comparison
// below is always true within one process). It ships anyway as defense in
// depth: it becomes load-bearing the day anything makes the origin mutable
// per process, which is exactly the class of future change that would
// otherwise reintroduce this bug silently. By the same reasoning, no
// exported flush-the-memo function exists here BY DECISION: it would have
// zero callers (nothing can observe the origin change it would be flushing
// for), which Canon Part 7 and this repo's dead-surface discipline both
// argue against; tests/test-339-schema-memo-origin-keyed.cjs Arm 7 asserts
// its absence. Flip-day answer for 09-MOS-LEARNING's addendum, verbatim:
// "no flush needed: memo is process-local, keyed by origin since beta.17".
let _schemaCache = null;
let _schemaCacheAt = 0;
let _schemaCacheOrigin = null;
const SCHEMA_CACHE_TTL_MS = 30 * 60 * 1000;

/**
 * Get the Brain Neo4j schema (node labels, relationship types, property keys).
 * Memoized for 30 minutes (process-wide), keyed on the resolved origin.
 */
async function schema() {
  if (
    _schemaCache &&
    _schemaCacheOrigin === getBrainUrl() &&
    (Date.now() - _schemaCacheAt) < SCHEMA_CACHE_TTL_MS
  ) {
    return _schemaCache;
  }
  const result = await callTool('brain_schema', {});
  // Phase 247-02 audit fix (Rule 1): a sentinel object (tier_denied --
  // anything carrying .error) is NOT valid schema data. Caching it would
  // serve a stale denial for up to 30 minutes even after the Brain recovers. Only cache a genuine, error-free result.
  if (result != null && !(typeof result === 'object' && result.error)) {
    _schemaCache = result;
    _schemaCacheAt = Date.now();
    _schemaCacheOrigin = getBrainUrl();
  }
  return result;
}

/**
 * _inferRungFromQuestion(question) -> one of the four Theo rung ids.
 *
 * Theo's `classify_problem_type` tool takes NO parameters (the caller
 * classifies), and there is no free-text rung classifier anywhere in this
 * repo (`brain-derivation.cjs::classifyProblemType` scores MINTO triples,
 * not text). This helper fills that local gap. It is PURE and LOCAL: it
 * never sends the question anywhere, which is the whole reason it exists
 * (Canon Part 8 -- the question is user data and stays local).
 *
 * Precedence is FIXED and load-bearing (do not reorder): Wicked is the
 * orthogonal stakeholder-conflict axis and wins outright; UnDefined's
 * markers are the least ambiguous of the remaining three; WellDefined's
 * markers are next; IllDefined's markers are the broadest and are also the
 * default, so they run last and cost nothing when they lose.
 *
 * Multi-word markers match as a substring; single-word markers match on a
 * word boundary so `which` does not fire inside `whichever`. Non-string or
 * empty input returns `'IllDefined'` and never throws.
 *
 * @param {*} question
 * @returns {'Wicked'|'UnDefined'|'WellDefined'|'IllDefined'}
 */
const _RUNG_MARKERS = [
  { rung: 'Wicked', markers: ['stakeholder', 'disagree', 'values', 'political'] },
  { rung: 'UnDefined', markers: ['future of', 'no boundary', 'unbounded'] },
  { rung: 'WellDefined', markers: ['measure', 'spec', 'test', 'kpi', 'how do we'] },
  { rung: 'IllDefined', markers: ['next big thing', 'which', 'should we', 'opportunity'] },
];

function _matchesRungMarker(text, marker) {
  if (marker.indexOf(' ') !== -1) return text.indexOf(marker) !== -1;
  return new RegExp('\\b' + marker + '\\b').test(text);
}

function _inferRungFromQuestion(question) {
  if (typeof question !== 'string' || !question.trim()) return 'IllDefined';
  const lc = question.trim().toLowerCase();
  for (let i = 0; i < _RUNG_MARKERS.length; i++) {
    const entry = _RUNG_MARKERS[i];
    for (let j = 0; j < entry.markers.length; j++) {
      if (_matchesRungMarker(lc, entry.markers[j])) return entry.rung;
    }
  }
  return 'IllDefined';
}

/**
 * THEO_RUNG_SET -- the closed four-value rung enum Theo's `recommend_chain`
 * matches WHERE toLower(m.id) = toLower($problemType) AND NOTHING MORE (see
 * the BRAIN_PROBLEM_TYPE_ALIASES_THEO comment below). 354-09 (THEO-01
 * classification round trip): a caller that already classified the room
 * (lib/mcp/brain-router.cjs::_rungFromClassification) can hand that value to
 * ask() structurally, through this set, instead of it being silently
 * re-derived from a generated sentence by _inferRungFromQuestion below (the
 * bug: brain-router's generated question never carries markers
 * _inferRungFromQuestion recognizes, so every case landed IllDefined,
 * regardless of the room's real classification).
 */
const THEO_RUNG_SET = Object.freeze(new Set(['UnDefined', 'IllDefined', 'WellDefined', 'Wicked']));

/**
 * _composeTheoAsk(payload, question, deps, opts) -> composed envelope payload.
 *
 * Composes `directive`, `next_gate` and `grounding` onto a Theo
 * `answer_mode: 'structured_rows'` payload so downstream consumers
 * (`wrapDirective`, `brainRoute`, `rs-chain-feeder.cjs`) get a real
 * framework and chain instead of an empty scaffold. `deps` is the
 * injectable wire seam (`{ recommendChain, query }`) the offline test suite
 * drives; it defaults to this module's own wrappers so production behavior
 * needs no injection.
 *
 * Runs entirely inside one outer try/catch and NEVER throws: on any failure
 * it still returns the same object shape with `options: []` and
 * `chain_status: 'unreachable'`, so a rows response with a failed chain
 * still returns `grounding`.
 *
 * Canon Part 8: the only two extra wire calls this makes carry a closed
 * rung enum (`recommendChain`) and framework names Theo itself just
 * returned (`query`, label-anchored on `(f:Framework)`, never
 * relationship-first -- Theo's read allow-list refuses
 * `DirectedRelationshipTypeScan`). `query_terms` (the question's own words)
 * is the ONLY key removed from the payload, because it is the question
 * echoed back; the row projection is by the four NAMED keys
 * (chapterId/section/score/snippet), never a blind row copy, for the same
 * reason plus shape stability.
 *
 * Quick 261220-ewe (B2, B3): `opts.jobScope` ({job_id, job_source}, local,
 * never sent itself) makes the recommend call scoped; callTool mints the
 * top-level job_id and the nest only after its scope gates, and a nest
 * mismatch or refusal gets one unscoped call. Without it the call is today's.
 * Theo's `candidate_source` and `job_id` echo go onto next_gate after
 * options, closed values only; `job_rows` and `job_limits` are not copied.
 *
 * 354-09 (THEO-01 classification round trip): `opts.rung`, when it is one of
 * THEO_RUNG_SET, is used STRUCTURALLY in place of `_inferRungFromQuestion`'s
 * text heuristic -- the caller already classified the room (a typed enum
 * crossing an internal module boundary, Canon Part 8 clean), so this never
 * re-derives it from prose.
 *
 * Phase 392-10 (D-03, D-04, D-05; owner rulings 2026-11-08), the envelope:
 *
 *  - problem_type_source / rung_source (D-05, F2). The source labels are
 *    decided LOCALLY, never read from Theo's echo:
 *      opts.rung in THEO_RUNG_SET        -> rung_source 'structured', problem_type_source 'signal'
 *      opts.shape validates (392-12 passes it; lib/core/brain-shape-packet.cjs
 *      validateShapePacket, lazily required) and carries a THEO_RUNG_SET
 *      problem_type                      -> rung_source 'signal',     problem_type_source 'signal'
 *      otherwise (_inferRungFromQuestion) -> rung_source 'inferred',   problem_type_source 'heuristic'
 *    The same labels are emitted on the success path and on the catch path.
 *    beta.81 wrote the literal 'heuristic' even when the rung was structured.
 *
 *  - Order (D-05). Theo's pedagogical rank is authoritative. Options are
 *    sorted by `rank` (Theo's curated rank; `step` when `rank` is absent)
 *    ascending. Steps that share one rank keep Theo's chain order (the
 *    original chain index); degree is never compared between ranked steps
 *    (quick 261212-r7t). Theo itself breaks a rank tie by stored PageRank,
 *    then live degree, then name, and the plugin does not receive the
 *    PageRank, so a local degree key would override Theo's order. A step
 *    with neither rank nor step sorts last, by degree descending, then chain
 *    index. The index as the final key makes the sort stable by
 *    construction. `option_order` is 'theo_rank'. The command-bearing-first
 *    partition (Quick 260911-ddd) is REMOVED, not disabled; each option
 *    carries `has_command` so that information is not lost. `theo_rank` on
 *    an option is the rank used for the sort, or the 1-based chain index when
 *    the step carried none (DDD-03's fallback, unchanged).
 *
 *  - Confidence (D-05), `confidence_source` 'theo_rank_blend', computed by
 *    the exported `_blendConfidence(rank, standing, top, tied)`:
 *      primary    = clamp(0.9 - 0.1 * (rank - 1), 0.5, 0.9); no rank -> 0.5
 *      tie-break  = tied ? 0.04 * (1 - standing / top) : 0
 *                   (applied ONLY between options sharing one rank; a
 *                   non-finite standing or a zero top takes the full 0.04)
 *      confidence = round2(clamp(primary - tie-break, 0.5, 0.9))
 *    Quick 261212-r7t: the composer passes the position inside the tie
 *    group, not the degree: standing = size - position, top = size
 *    (position 0-based, size = the number of steps that share the rank), so
 *    the tie-break is 0.04 * position / size. The first step of a tie group
 *    keeps the primary, and an earlier step in Theo's order never shows a
 *    lower confidence than a later one. The series is monotonic
 *    non-increasing along the output order by construction (one rank step
 *    is 0.1, the tie-break under 0.04; round2 keeps the order). beta.81 read
 *    0.5 + 0.4 * degree/top, which put a rank-2 framework at 0.90 above the
 *    rank-1 framework at 0.60 (brief F3). lib/mcp/brain-router.cjs reads
 *    options[0].confidence as the routed confidence; it is now the rank-1
 *    option's value.
 *
 *  - Theo's additive fields (D-03, D-04, F4), copied by NAME when present,
 *    never a blind copy: `grounding.evidence` (the whole object, e.g.
 *    linked_frameworks_for_type), `grounding.chain_coverage` (the whole
 *    additive block {steps_returned, steps_requested, rank1_leads_total,
 *    rank1_leads_returned, linked_frameworks_for_type, full}),
 *    `grounding.grounding_order` (payload.grounding_order, else
 *    chainRes.grounding_order, else 'lexical'). The frozen coverage unit
 *    (Theo's `coverage`, which counts problem types and can never be
 *    complete for one type) now lives under `grounding.coverage`, untouched;
 *    on beta.81 it sat under the key `chain_coverage`, which now carries the
 *    additive block instead.
 *
 *  - Phase 407-12 (DA407-15), Theo's named step and chain keys: each option
 *    gains the step keys of lib/core/theo-additive-keys.cjs
 *    THEO_STEP_ADDITIVE_KEYS (watchers, provenance_tier, tier_n_chunks,
 *    tier_n_sources) after its 5 keys, plus `tier_words` when the step has a
 *    provenance_tier; the grounding gains THEO_CHAIN_ADDITIVE_KEYS
 *    (chain_tier) after option_order, plus `chain_tier_words`, the words of
 *    the weakest step (a chain is never shown stronger than its weakest
 *    step). Named keys only (Arm 8); a key Theo did not send stays absent,
 *    so an old-build reply composes byte for byte as before.
 *
 *  - `grounding.coverage_label`, derived from chain_coverage by one rule
 *    (`_coverageLabel`): no object -> 'unknown'; rank1_leads_total not a
 *    finite number -> 'unknown'; rank1_leads_total === 0 ->
 *    'no_lead_for_type' (canon records no lead for this type, never a
 *    partial chain); full === true -> 'full'; otherwise 'partial'.
 *
 * @param {object} payload - the raw Theo structured_rows payload
 * @param {string} question - the original question (local only, never sent)
 * @param {{recommendChain?: Function, query?: Function}} [deps]
 * @param {{rung?: string, shape?: object}} [opts] - opts.rung is a
 *   THEO_RUNG_SET member or ignored; opts.shape is a shape packet that
 *   validates or is ignored
 * @returns {Promise<object>}
 */

/**
 * _blendConfidence(rank, standing, top, tied) -> number in 0.5..0.9.
 * The D-05 blend; the formula is documented on _composeTheoAsk above.
 * `standing` is the tie-break input, higher is stronger, read against `top`.
 * Since quick 261212-r7t the composer passes the position inside the tie
 * group (standing = size - position, top = size), never the degree.
 */
function _blendConfidence(rank, standing, top, tied) {
  const primary = Number.isFinite(rank)
    ? Math.max(0.5, Math.min(0.9, 0.9 - 0.1 * (rank - 1)))
    : 0.5;
  let tieBreak = 0;
  if (tied) {
    const ratio = (Number.isFinite(standing) && Number.isFinite(top) && top > 0)
      ? Math.max(0, Math.min(1, standing / top))
      : 0;
    tieBreak = 0.04 * (1 - ratio);
  }
  return Math.round(Math.max(0.5, Math.min(0.9, primary - tieBreak)) * 100) / 100;
}

/**
 * _coverageLabel(chainCoverage) -> 'full' | 'partial' | 'no_lead_for_type' | 'unknown'.
 * The D-03 derivation; the rule is documented on _composeTheoAsk above.
 */
function _coverageLabel(chainCoverage) {
  if (!chainCoverage || typeof chainCoverage !== 'object' || Array.isArray(chainCoverage)) return 'unknown';
  const total = chainCoverage.rank1_leads_total;
  if (!Number.isFinite(total)) return 'unknown';
  if (total === 0) return 'no_lead_for_type';
  return chainCoverage.full === true ? 'full' : 'partial';
}

/**
 * _rungFromShape(shape) -> a THEO_RUNG_SET member or null. The shape must
 * pass validateShapePacket (closed vocabulary, exact keys); anything else
 * is ignored, so a shape never earns the 'signal' label by presence alone
 * (T-392-28). The validator is required lazily so this module's require
 * graph is unchanged for the hooks that reach it.
 */
function _rungFromShape(shape) {
  if (!shape || typeof shape !== 'object' || Array.isArray(shape)) return null;
  try {
    const { validateShapePacket } = require('./brain-shape-packet.cjs');
    const verdict = validateShapePacket(shape);
    if (!verdict || verdict.ok !== true) return null;
  } catch (_e) {
    return null;
  }
  return (typeof shape.problem_type === 'string' && THEO_RUNG_SET.has(shape.problem_type))
    ? shape.problem_type
    : null;
}

function _plainObject(v) {
  return (v && typeof v === 'object' && !Array.isArray(v)) ? Object.assign({}, v) : null;
}
// 2026-12-13 (core Theo 257be5f9): brain_ask question mode returns the named Framework as row 1
// ({kind:'framework', name, tier, matched_via}) before the chunk rows. Projected by its own four named keys, each
// type-checked and capped; any other row keeps the chunk projection. Before this the framework row became {}.
const _FW_ROW_STR = (v, max) => (typeof v === 'string' && v.length > 0 && v.length <= max ? v : undefined);
// 411 (design 2, 12): a meaning row (Theo hybrid search, matched_via 'meaning') is a lead, not a name the person
// said. It is projected by bounded keys only; its match numbers never reach grounding. At most MEANING_ROWS_MAX.
const MEANING_ROWS_MAX = 5;
const MEANING_TEXT_MAX = 400;
// The read_next filter of a framework row (name row and meaning row). Returns null when nothing survives.
function _projectReadNextFramework(readNext) {
  if (!(readNext && typeof readNext === 'object' && !Array.isArray(readNext))) return null;
  const fw = _FW_ROW_STR(readNext.framework, 128);
  const tools = Array.isArray(readNext.tools)
    ? readNext.tools.filter((t) => ['method_claims', 'method_recipe', 'framework_step'].includes(t)) : [];
  return (fw || tools.length) ? Object.assign({}, fw ? { framework: fw } : {}, tools.length ? { tools } : {}) : null;
}
function _copyMeaningTexts(r, out) {
  for (const k of ['definition', 'definition_from', 'job']) {
    const v = _FW_ROW_STR(r[k], MEANING_TEXT_MAX);
    if (v) out[k] = v;
  }
}
// A tag match and a vector match are both leads. Only the latter can
// qualify for the two-source confidence check.
function _isSearchLead(r) {
  return r.matched_via === 'meaning' || r.matched_via === 'anchor_text';
}
// 412 (design 5.2, JOBK-14, OR-412-1): a tag lead (matched_via anchor_text) says which anchor matched and its review
// status, from match.fulltext, each only when its value is in its enum. The key names come from
// THEO_ANCHOR_MATCH_KEYS. rank and score are never copied (design rule 8).
const ANCHOR_MATCH_ENUMS = Object.freeze({
  anchor_kind: Object.freeze(['name', 'job', 'description']),
  anchor_status: Object.freeze(['ruled', 'draft']),
});
function _copyAnchorMatch(r, out) {
  const match = _plainObject(r.match);
  const ft = match && _plainObject(match.fulltext);
  if (!ft) return;
  for (const k of require('./theo-additive-keys.cjs').THEO_ANCHOR_MATCH_KEYS) {
    const allowed = ANCHOR_MATCH_ENUMS[k];
    if (allowed && typeof ft[k] === 'string' && allowed.includes(ft[k])) out[k] = ft[k];
  }
}
function _projectGroundingRow(r) {
  if (r.kind === 'framework' && _isSearchLead(r)) {
    const name = _FW_ROW_STR(r.name, 128);
    if (!name) return null;
    const out = { kind: 'framework', name };
    const tier = _FW_ROW_STR(r.tier, 32);
    if (tier) out.tier = tier;
    out.matched_via = r.matched_via;
    if (r.matched_via === 'anchor_text') _copyAnchorMatch(r, out);
    _copyMeaningTexts(r, out);
    const readNext = _projectReadNextFramework(r.read_next);
    if (readNext) out.read_next = readNext;
    return out;
  }
  if (r.kind === 'framework') {
    const name = _FW_ROW_STR(r.name, 128);
    if (!name) return null;
    const out = { kind: 'framework', name, tier: _FW_ROW_STR(r.tier, 32), matched_via: _FW_ROW_STR(r.matched_via, 64) };
    // Theo 2a0de3ca: bounded node fields (texts capped at 300 chars by Theo; re-capped here). Missing keys stay absent.
    for (const k of ['definition', 'definition_from', 'core_principle', 'job']) {
      const v = _FW_ROW_STR(r[k], 400);
      if (v) out[k] = v;
    }
    for (const k of ['why', 'how', 'deliverables', 'sources']) {
      if (Array.isArray(r[k])) {
        const arr = r[k].map((x) => _FW_ROW_STR(x, 400)).filter(Boolean).slice(0, 12);
        if (arr.length) out[k] = arr;
      } else if (k === 'deliverables' && _FW_ROW_STR(r[k], 400)) {
        out[k] = r[k];
      }
    }
    const readNext = _projectReadNextFramework(r.read_next);
    if (readNext) out.read_next = readNext;
    return out;
  }
  if (r.kind === 'recipe') {
    const name = _FW_ROW_STR(r.name, 128);
    if (!_isSearchLead(r) || !name) return null;
    const out = { kind: 'recipe', name, matched_via: r.matched_via };
    // 412 (JOBK-14; Codex review 412-02 round 1, M2): a recipe tag lead is a tag lead too.
    if (r.matched_via === 'anchor_text') _copyAnchorMatch(r, out);
    _copyMeaningTexts(r, out);
    if (r.read_next && typeof r.read_next === 'object' && !Array.isArray(r.read_next)) {
      const readNext = {};
      const recipeId = _FW_ROW_STR(r.read_next.recipe_id, 128);
      if (recipeId) readNext.recipe_id = recipeId;
      if (Array.isArray(r.read_next.tools) && r.read_next.tools.includes('method_recipe')) readNext.tools = ['method_recipe'];
      if (Object.keys(readNext).length) out.read_next = readNext;
    }
    return out;
  }
  // 411 (design 2.3, A3): no kind keeps the chunk projection (today); any other unknown kind is dropped.
  if (r.kind === undefined || r.kind === null) {
    return { chapterId: r.chapterId, section: r.section, score: r.score, snippet: r.snippet };
  }
  return null;
}
// 411 (design 3, 6): the hybrid-only top-level keys Theo adds. Removed from the envelope on both compose paths;
// search_mode and the raw rows stay (they exist today). grounding.meaning carries the one summary Larry needs.
const HYBRID_TOP_KEYS = ['encoder', 'vector_unavailable', 'anchor_unavailable', 'fusion', 'candidates', 'neighbours', 'neighbours_status', 'query_truncated', 'encoder_coverage'];
const MEANING_CHOICES_MAX = 3;
const NEXT_METHODS_MAX = 5;
function _isMeaningRaw(r) {
  return !!(_plainObject(r) && _isSearchLead(r) && (r.kind === 'framework' || r.kind === 'recipe')
    && _FW_ROW_STR(r.name, 128));
}
function _isNamedRaw(r) {
  return !!(_plainObject(r) && r.kind === 'framework' && !_isSearchLead(r) && _FW_ROW_STR(r.name, 128));
}
// Design 3.3 rules 2 to 4 on M[0] against the other meaning rows (rule 1, no named row, is the caller's check).
function _confidentPick(M) {
  try {
    const match = _plainObject(M[0].match) || {};
    const top = { vector: _plainObject(match.vector), fulltext: _plainObject(match.fulltext) };
    for (const src of ['vector', 'fulltext']) {
      const m = top[src];
      if (!m) return false;
      if (!(Number.isInteger(m.rank) && m.rank === 1)) return false;
      if (!(typeof m.score === 'number' && Number.isFinite(m.score))) return false;
      if (m.anchor_status === 'draft') return false;
      for (const other of M.slice(1)) {
        const om = other && _plainObject(other.match);
        const os = om && _plainObject(om[src]);
        // A null source or a non-finite score on another row counts as no score: it never blocks.
        if (os && typeof os.score === 'number' && Number.isFinite(os.score) && !(m.score > os.score)) return false;
      }
    }
    return true;
  } catch (_e) {
    return false;
  }
}
// Design 3.5: next methods from Theo's own neighbour groups of the pick (no extra wire call).
function _nextMethods(neighbours, pick) {
  if (!Array.isArray(neighbours) || !pick) return [];
  const vias = pick.kind === 'recipe' ? ['FIRST_STEP'] : ['FEEDS_INTO', 'NEXT_IN_RECIPE'];
  const out = [];
  for (const g of neighbours) {
    if (!_plainObject(g) || g.of !== pick.name || g.direction !== 'out' || !Array.isArray(g.names)) continue;
    if (!vias.includes(g.via)) continue;
    for (const n of g.names) {
      const name = _FW_ROW_STR(n, 128);
      if (!name || name === pick.name || out.includes(name)) continue;
      out.push(name);
    }
  }
  return out.slice(0, NEXT_METHODS_MAX);
}
// 412 (design 5.2): the anchor_unavailable reasons Theo names; any other value maps to 'other'.
const TAG_MISS_REASONS = Object.freeze(['anchor_index_missing', 'anchor_query_failed', 'anchor_read_timeout']);
// Design 3.1 to 3.5. Null means no grounding.meaning key (a lexical answer stays byte-identical). Never throws.
function _meaningBlock(payload) {
  try {
    if (!payload || typeof payload !== 'object') return null;
    const fallback = payload.search_mode === 'lexical' && (_plainObject(payload.vector_unavailable) !== null || _plainObject(payload.anchor_unavailable) !== null);
    const mode = payload.search_mode;
    if (mode !== 'hybrid' && mode !== 'anchor_fulltext' && !fallback) return null;
    if (fallback) {
      // 412 (design 5.2, JOBK-15): the tag index could not be read, so the tag search missed; the reason is one of
      // Theo's three, else other. A vector-only fallback stays exactly {search_mode: 'lexical'} (411 byte identity).
      const anchorDown = _plainObject(payload.anchor_unavailable);
      if (!anchorDown) return { search_mode: 'lexical' };
      return { search_mode: 'lexical', tag_miss: true, tag_miss_reason: TAG_MISS_REASONS.includes(anchorDown.reason) ? anchorDown.reason : 'other' };
    }
    const rows = Array.isArray(payload.rows) ? payload.rows : [];
    const named = rows.filter(_isNamedRaw);
    const M = rows.filter(_isMeaningRaw).slice(0, MEANING_ROWS_MAX);
    // A named method is never shadowed by a lead: no pick, no choices, no next methods.
    if (named.length >= 1) return { search_mode: mode };
    if (M.length === 0) {
      // 412 (design 5.2, JOBK-15): a tag search with no named row, no lead and no fulltext candidate is a real miss.
      // candidates is read here only (HYBRID_TOP_KEYS strips it from the envelope); the number is never projected.
      // A named row or a lead counts as a hit whether or not its name passes the projection cap (Codex review
      // 412-02 round 1, M3): a row Theo returned is never called a miss.
      const anyHit = rows.some((r) => _plainObject(r) && (r.kind === 'framework' || (r.kind === 'recipe' && _isSearchLead(r))));
      if (mode === 'anchor_fulltext' && !anyHit) {
        const cand = _plainObject(payload.candidates);
        const ft = cand ? cand.fulltext : undefined;
        if (ft === undefined || ft === 0) return { search_mode: mode, pick: null, tag_miss: true };
      }
      return { search_mode: mode, pick: null };
    }
    const pick = { kind: M[0].kind, name: M[0].name, confident: mode === 'hybrid' && M[0].matched_via === 'meaning' && _confidentPick(M) };
    if (pick.kind === 'recipe') {
      const recipeId = _FW_ROW_STR(M[0].read_next && M[0].read_next.recipe_id, 128);
      if (recipeId) pick.recipe_id = recipeId;
    }
    const block = { search_mode: mode, pick };
    if (pick.confident === false && M.length >= 2) {
      block.choices = M.slice(0, MEANING_CHOICES_MAX).map((r) => ({ kind: r.kind, name: r.name }));
    }
    const next = _nextMethods(payload.neighbours, pick);
    if (next.length >= 1) block.next_methods = next;
    return block;
  } catch (_e) {
    return null;
  }
}
// 2026-12-14: the named Framework row carries its method claims (Theo method_claims), owner claims first.
// Only the framework name Theo itself returned goes on the wire (typed read, Part 8 guard). Bounded: one
// framework, at most FW_CLAIMS_MAX claims, text capped, FW_CLAIMS_WAIT_MS wait. Any miss leaves the row unchanged.
const FW_CLAIMS_MAX = 5;
const FW_CLAIMS_WAIT_MS = 2500;
const CLAIM_SOURCE_KINDS = Object.freeze(['PwsChunk', 'MethodologyChunk', 'Chunk', 'BrainRecord']);
const CLAIM_SOURCE_KINDS_MAX = 2;
function _projectFrameworkClaims(data) {
  const list = data && Array.isArray(data.claims) ? data.claims : [];
  const rows = [];
  for (const c of list) {
    if (!c || typeof c !== 'object') continue;
    const a = c.anatomy && typeof c.anatomy === 'object' ? c.anatomy : {};
    const text = _FW_ROW_STR(a.claim_text, 300);
    if (!text) continue;
    const owner = c.provenance_tier === 'owner' || c.basis === 'owner-directed';
    const row = { text, from: owner ? 'owner' : 'source' };
    const kind = _FW_ROW_STR(a.knowledge_type, 32);
    if (kind) row.kind = kind;
    const step = _FW_ROW_STR(a.step_ref, 200);
    if (step) row.step = step;
    const status = _FW_ROW_STR(c.reviewStatus, 32);
    if (status) row.status = status;
    // 412 (design 5.2, OR-412-7, JOBK-17): the evidence of the claim line. source_kinds keeps the anchorLabel of at
    // most CLAIM_SOURCE_KINDS_MAX anchors in its enum (anchorId and label are dropped); held_by and contested_by are
    // capped strings, else null; holds_when and not_when are the anatomy conditions, capped, omitted when absent.
    // A string over its cap is dropped, never cut.
    row.source_kinds = (Array.isArray(c.anchors) ? c.anchors : [])
      .map((an) => (_plainObject(an) && CLAIM_SOURCE_KINDS.includes(an.anchorLabel) ? an.anchorLabel : null))
      .filter(Boolean)
      .slice(0, CLAIM_SOURCE_KINDS_MAX);
    row.held_by = _FW_ROW_STR(c.held_by, 120) || null;
    row.contested_by = _FW_ROW_STR(a.contested_by, 120) || null;
    const holdsWhen = _FW_ROW_STR(a.conditions, 200);
    if (holdsWhen) row.holds_when = holdsWhen;
    const notWhen = _FW_ROW_STR(a.counter_conditions, 200);
    if (notWhen) row.not_when = notWhen;
    rows.push(row);
  }
  rows.sort((x, y) => (x.from === y.from ? 0 : x.from === 'owner' ? -1 : 1));
  return rows.slice(0, FW_CLAIMS_MAX);
}
// 411 (design 5): the target is the first named framework row; else, when a sure meaning pick took the
// directive, the meaning row of that name; else no read. A lead alone never gets a claims read.
function _claimsTarget(envelope) {
  const rows = envelope && envelope.grounding && Array.isArray(envelope.grounding.rows) ? envelope.grounding.rows : null;
  if (!rows) return null;
  const named = rows.find((r) => r && r.kind === 'framework' && !_isSearchLead(r));
  if (named) return named;
  const guided = envelope.directive && envelope.directive.guided;
  if (!guided || guided.framework_source !== 'meaning' || typeof guided.framework !== 'string') return null;
  return rows.find((r) => r && r.kind === 'framework' && r.matched_via === 'meaning' && r.name === guided.framework) || null;
}
async function _attachFrameworkClaims(envelope, deps) {
  const fw = _claimsTarget(envelope);
  if (!fw) return envelope;
  const read = (deps && deps.methodClaims) || methodClaims;
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  let timer = null;
  try {
    const res = await Promise.race([
      read(fw.name, ctl ? { signal: ctl.signal } : {}),
      new Promise((resolve) => { timer = setTimeout(() => { if (ctl) ctl.abort(); resolve(null); }, FW_CLAIMS_WAIT_MS); }),
    ]);
    if (res && res.status === 'served') {
      const claims = _projectFrameworkClaims(res.data);
      if (claims.length) fw.claims = claims;
    }
  } catch (_e) {
    // a failed claims read never changes the answer
  } finally {
    if (timer) clearTimeout(timer);
  }
  return envelope;
}
function _projectGroundingRows(rows) {
  if (!Array.isArray(rows)) return [];
  // 411 (design 2.4): at most MEANING_ROWS_MAX meaning rows (both kinds), in input order; every other row passes.
  let meaningKept = 0;
  return rows
    .filter((r) => r && typeof r === 'object')
    .map(_projectGroundingRow)
    .filter(Boolean)
    .filter((r) => !_isSearchLead(r) || ++meaningKept <= MEANING_ROWS_MAX);
}

// Quick 261213-dnf: a Framework the person names wins directive.guided.framework over the chain's
// rank-1 step. Theo orders the framework rows longest match first, so the first one is the mention.
// Two different names that tie at that longest length are ambiguous: the chain choice stays.
// 411 (design 4.1): a meaning row is a lead, never a mention, and never makes a tie.
function _namedFrameworkMention(rows) {
  const fw = _projectGroundingRows(rows).filter((r) => r.kind === 'framework' && !_isSearchLead(r));
  if (fw.length === 0) return null;
  const first = fw[0].name;
  const tie = fw.slice(1).some((r) => r.name !== first && r.name.length === first.length);
  return tie ? null : first;
}
function _guidedDirective(chainChoice, named, rung, meaning, allowMeaning) {
  // 1. A named Framework row wins.
  if (named) {
    const guided = { questions: [], framework: named, stage: rung, framework_source: 'named' };
    // The chain's own choice is kept beside it, never dropped (also in next_gate.options).
    if (chainChoice && chainChoice !== named) guided.chain_framework = chainChoice;
    return guided;
  }
  // 2. 411 (design 4.2): on the person's own ask only (allowMeaning), a sure framework pick takes the directive.
  // A recipe pick never does.
  const pick = allowMeaning === true && meaning && typeof meaning === 'object' ? meaning.pick : null;
  if (pick && typeof pick === 'object' && pick.kind === 'framework' && pick.confident === true
    && typeof pick.name === 'string' && pick.name.length > 0) {
    const guided = { questions: [], framework: pick.name, stage: rung, framework_source: 'meaning' };
    if (typeof chainChoice === 'string' && chainChoice !== pick.name) guided.chain_framework = chainChoice;
    return guided;
  }
  // 3. Else the directive stays byte-identical to the pre-257be5f9 shape (THEO-CONSUMPTION rule 2,
  // the Phase 407 old-build fixtures): no source key.
  return { questions: [], framework: chainChoice, stage: rung };
}

// Quick 261220-ewe (B2): the job scope of a brain_ask call, {job_id, job_source}, or null. Read once, in a try
// (the chain-recommender _jobScopeOf rule). Local only: opts.jobScope itself is never sent.
function _askJobScope(opts) {
  try {
    const js = opts && opts.jobScope;
    if (!js || typeof js !== 'object' || Array.isArray(js) || typeof js.job_id !== 'string' || js.job_id.length === 0) return null;
    return { job_id: js.job_id, job_source: typeof js.job_source === 'string' ? js.job_source : null };
  } catch (_e) {
    return null;
  }
}

// Quick 261220-ewe (B3, DEC-6): candidate_source ('job' or 'problem_type') and job_id (a string, or an array of
// strings) from a Theo recommend_chain answer onto target, by name, in that order. Anything else is not copied.
const _CANDIDATE_SOURCES = Object.freeze(['job', 'problem_type', 'none_by_design']);
function _copyCandidateKeys(src, target) {
  if (!src || typeof src !== 'object') return target;
  if (_CANDIDATE_SOURCES.indexOf(src.candidate_source) !== -1) target.candidate_source = src.candidate_source;
  const j = src.job_id;
  if (typeof j === 'string' || (Array.isArray(j) && j.every((x) => typeof x === 'string'))) {
    target.job_id = Array.isArray(j) ? j.slice() : j;
  }
  // Quick 261220-nbd (Theo 0.28): no_method and job_gap, narrowed to closed values, with their fixed words.
  try { require('./theo-additive-keys.cjs').copyJobAnswerKeys(src, target); } catch (_e) { /* keys stay absent */ }
  return target;
}

async function _composeTheoAsk(payload, question, deps, opts) {
  deps = deps || {};
  const recommend = deps.recommendChain || recommendChain;
  const runQuery = deps.query || query;

  // 354-09 (THEO-01 classification round trip): prefer the caller's own
  // structural classification over re-deriving it from `question`'s prose.
  // Computed OUTSIDE the try/catch below so both the success path and the
  // trailing catch path (which also emits a rung) agree on the same value
  // and the same source label.
  const structuredRung = (opts && typeof opts.rung === 'string' && THEO_RUNG_SET.has(opts.rung))
    ? opts.rung
    : null;
  // 392-12 (392-SC4, the one-type rule): when the shape RODE ON THE WIRE
  // (`opts.shapeOnWire`, set by ask() only after the capability probe), the
  // shape's type is the one problem_type of this call: recommend_chain sends
  // it with the shape (Theo refuses a call whose problem_type differs from
  // shape.problem_type), the envelope says signal / signal, and a router rung
  // that disagrees is recorded as evidence.rung_conflict {router, shape},
  // never sent as a second type.
  // 392-10 (D-05), the other path: a validated shape packet is the second
  // signal path for the LABEL only; the structured rung wins when both are
  // present (the caller classified the room). Neither reads Theo's own echo.
  const validShape = (opts && opts.shape && _rungFromShape(opts.shape)) ? opts.shape : null;
  const shapeOnWire = !!(validShape && opts.shapeOnWire === true);
  let rung;
  let rungSource;
  let problemTypeSource;
  let rungConflict = null;
  if (shapeOnWire) {
    rung = validShape.problem_type;
    rungSource = 'signal';
    problemTypeSource = 'signal';
    if (structuredRung && structuredRung !== rung) {
      rungConflict = { router: structuredRung, shape: rung };
    }
  } else {
    const shapeRung = structuredRung ? null : _rungFromShape(opts && opts.shape);
    rung = structuredRung || shapeRung || _inferRungFromQuestion(question);
    rungSource = structuredRung ? 'structured' : (shapeRung ? 'signal' : 'inferred');
    problemTypeSource = (structuredRung || shapeRung) ? 'signal' : 'heuristic';
  }
  // 392-12: stated on the envelope only when ask() provides them (the
  // composer seam used by the offline tests keeps its key set).
  const shapeSource = (opts && (opts.shapeSource === 'room' || opts.shapeSource === 'none')) ? opts.shapeSource : null;
  const lexiconScope = (opts && (opts.lexiconScope === 'session' || opts.lexiconScope === 'machine_global')) ? opts.lexiconScope : null;
  const stampWireFacts = (grounding) => {
    if (shapeSource !== null) grounding.shape_source = shapeSource;
    if (lexiconScope !== null) grounding.lexicon_scope = lexiconScope;
    return grounding;
  };
  // D-04: Theo declares the grounding order on the brain_ask payload
  // ('lexical' | 'shape_boosted'); shown as declared, 'lexical' when absent.
  const payloadGroundingOrder = (payload && typeof payload.grounding_order === 'string') ? payload.grounding_order : null;
  // 411 (design 3): computed from the RAW payload rows, once, so both paths carry the same block.
  const meaningBlock = _meaningBlock(payload);
  // 411 (design 4.3): only the brain_ask shim opts in; MINDRIAN_MEANING_DIRECTIVE=0 is the off switch (read per call).
  const allowMeaning = !!(opts && opts.meaningDirective === true) && process.env.MINDRIAN_MEANING_DIRECTIVE !== '0';

  try {
    let chainRes = null;
    let chainStatus;
    try {
      // 392-12: the shape rides on recommend_chain with its one type when it
      // rode on brain_ask; a bare call otherwise (today's wire).
      // Quick 261220-ewe (B2, DEC-4, DEC-5): with a job scope the scoped call
      // goes first (callTool mints job_id and the nest only after its scope
      // gates) and a nest mismatch or refusal gets exactly one call of today's
      // exact form (theo-ask scopedWithFallback, lazy require). Without a job
      // scope the call is today's call, byte for byte.
      const askJobScope = _askJobScope(opts);
      if (askJobScope) {
        const scopedOpts = shapeOnWire ? { shape: validShape, jobScope: askJobScope } : { jobScope: askJobScope };
        const ran = await require('./feyminto/theo-ask.cjs').scopedWithFallback(
          () => recommend(rung, 4, scopedOpts),
          () => recommend(rung, 4, shapeOnWire ? { shape: validShape } : undefined)
        );
        chainRes = ran.result;
      } else {
        chainRes = await recommend(rung, 4, shapeOnWire ? { shape: validShape } : undefined);
      }
      if (chainRes == null || chainRes.error || !Array.isArray(chainRes.chain)) {
        chainStatus = 'unreachable';
      } else if (chainRes.chain.length === 0) {
        chainStatus = 'empty';
      } else {
        chainStatus = 'ok';
      }
    } catch (_e) {
      chainStatus = 'unreachable';
    }
    const steps = chainStatus === 'ok' ? chainRes.chain : [];

    // COMMANDS: exactly one runQuery call, only when there are steps, in its
    // own try/catch (on any failure every option gets commands: []).
    // Label-anchored and never relationship-first: Theo's read allow-list
    // refuses a template that starts from [:USES_FRAMEWORK].
    const commandsByFramework = new Map();
    if (steps.length > 0) {
      try {
        const names = steps
          .map((s) => s && s.framework)
          .filter((n) => typeof n === 'string');
        const result = await runQuery(
          'MATCH (f:Framework) WHERE f.name IN $names OPTIONAL MATCH (c:MindrianCommand)-[:USES_FRAMEWORK]->(f) RETURN f.name AS framework, collect(DISTINCT c.name) AS commands',
          { names: names }
        );
        const records = (result && Array.isArray(result.records)) ? result.records : [];
        // Quick 261212-u5k: a command Theo attaches to a framework is kept
        // only when the plugin's own registry gives it a method-running kind
        // (command-resolver.filterMethodCommands; utility, meta, mechanical
        // and graph-only commands are dropped). Filtered here, on the
        // returned rows, so the Cypher and the egress shape do not change.
        // Lazily required so this module's top-level require graph is unchanged.
        const { filterMethodCommands } = require('../workflow/command-resolver.cjs');
        for (const rec of records) {
          if (!rec || typeof rec.framework !== 'string') continue;
          const slugs = Array.isArray(rec.commands)
            ? filterMethodCommands(rec.commands
                .filter((c) => typeof c === 'string' && c.length > 0))
                .map((c) => c.replace(/^\/mos:/, ''))
            : [];
          commandsByFramework.set(rec.framework, slugs);
        }
      } catch (_e) {
        // any failure here -> every option gets commands: [] below (Map stays empty)
      }
    }

    // ORDER (392-10, D-05; quick 261212-r7t): Theo's pedagogical rank is
    // authoritative; ranked steps by rank then chain index, unranked steps
    // last by degree then chain index. 409-P4: the sort moved, unchanged, to
    // the pure lib/core/theo-method-context.cjs _orderTheoSteps so that the
    // method selection orders a chain the same way. Lazily required so this
    // module's top-level require graph is unchanged.
    const decorated = require('./theo-method-context.cjs')._orderTheoSteps(steps);
    // A rank shared by two or more steps takes the position tie-break: each
    // ranked step records its 0-based position inside its tie group (the
    // group is contiguous after the sort, in Theo's order).
    const rankCount = new Map();
    const tiePos = new Map();
    for (const d of decorated) {
      if (d.rank === null) continue;
      const seen = rankCount.get(d.rank) || 0;
      tiePos.set(d, seen);
      rankCount.set(d.rank, seen + 1);
    }

    // CONFIDENCE (392-10, D-05; quick 261212-r7t): the documented blend,
    // rank first, the position inside the tie group only as the tie-break
    // between equal ranks (standing = size - position, top = size); see
    // _blendConfidence. Degree is no input to the blend.
    // 407-12 (DA407-15): the named additive Theo keys, lazily required so
    // this module's top-level require graph is unchanged for the hooks.
    const additive = require('./theo-additive-keys.cjs');
    const sortedOptions = decorated.map((d) => {
      const s = d.step;
      const commands = commandsByFramework.get(s && s.framework) || [];
      const size = d.rank !== null ? (rankCount.get(d.rank) || 0) : 0;
      const tied = size > 1;
      const option = {
        framework: s && s.framework,
        confidence: _blendConfidence(d.rank, tied ? size - tiePos.get(d) : NaN, size, tied),
        commands: commands,
        // Quick 260911-ddd (DDD-01) kept: Theo's rank, else the 1-based
        // index of this step WITHIN Theo's own chain array (DDD-03).
        theo_rank: d.rank !== null ? d.rank : d.idx + 1,
        // 392-10: the partition is gone; the information it encoded stays.
        has_command: commands.length > 0,
      };
      // 407-12 (DA407-15): the named step keys Theo sent, after the 5 keys
      // above; a key Theo did not send stays absent. The tier is said in
      // plain words (Part 12) only when Theo sent one.
      Object.assign(option, additive.pickNamedKeys(s, additive.THEO_STEP_ADDITIVE_KEYS));
      if (Object.prototype.hasOwnProperty.call(option, 'provenance_tier')) {
        option.tier_words = additive.tierWords(option.provenance_tier);
      }
      return option;
    });

    // D-03, D-04: Theo's additive fields, copied by name when present.
    const chainCoverage = _plainObject(chainRes && chainRes.chain_coverage);
    const groundingOrder = payloadGroundingOrder
      || ((chainRes && typeof chainRes.grounding_order === 'string') ? chainRes.grounding_order : 'lexical');
    // F4: Theo's evidence block, kept; 392-12: the router/shape disagreement
    // is recorded beside it (never sent to Theo).
    const theoEvidence = _plainObject(chainRes && chainRes.evidence);
    const evidence = rungConflict
      ? Object.assign({}, theoEvidence || {}, { rung_conflict: rungConflict })
      : theoEvidence;

    const out = Object.assign({}, payload);
    delete out.query_terms;
    // Phase 409 P5 (design Section 12): method_context is set only by the brain_ask shim, never copied from Theo.
    delete out.method_context;
    // 411 (design 6): the hybrid-only top-level keys never reach the envelope.
    for (const k of HYBRID_TOP_KEYS) delete out[k];
    out.directive = {
      guided: _guidedDirective((sortedOptions[0] && sortedOptions[0].framework) || null, _namedFrameworkMention(payload.rows), rung, meaningBlock, allowMeaning),
    };
    out.next_gate = { sub_shape: 'F.1', options: sortedOptions };
    // Quick 261220-ewe (B3, DEC-6): Theo's candidate_source and job_id echo,
    // copied by name after options, closed values only. job_rows and
    // job_limits are not copied. No wording is added.
    if (chainStatus !== 'unreachable') _copyCandidateKeys(chainRes, out.next_gate);
    const grounding = {
      source: 'theo',
      answer_mode: payload.answer_mode,
      rows: _projectGroundingRows(payload.rows),
      problem_type: rung,
      // 392-10 (D-05, F2): 'signal' when a structured rung or a validated
      // shape decided `rung`, 'heuristic' otherwise; same on the catch path.
      problem_type_source: problemTypeSource,
      // 354-09 (THEO-01): names WHICH path produced `rung`
      // ('structured' | 'signal' | 'inferred').
      rung_source: rungSource,
      // D-03: the frozen coverage unit (problem types matched), untouched.
      coverage: _plainObject(chainRes && chainRes.coverage),
      // D-03: Theo's additive block and the one-rule label derived from it.
      chain_coverage: chainCoverage,
      coverage_label: _coverageLabel(chainCoverage),
      // F4: Theo's evidence block (e.g. linked_frameworks_for_type), kept;
      // plus rung_conflict (392-12) when the router rung disagreed.
      evidence: evidence,
      // D-04: Theo's declared grounding order ('lexical' | 'shape_boosted').
      grounding_order: groundingOrder,
      chain_status: chainStatus,
      confidence_source: 'theo_rank_blend',
      // Names the applied ordering so a consumer never has to branch on the
      // key's presence -- present here AND on the trailing catch path below.
      option_order: 'theo_rank',
    };
    // 407-12 (DA407-15): the named chain keys Theo sent (chain_tier), and the
    // chain's tier words, never stronger than its weakest step. Absent stays
    // absent; an old-build reply adds nothing here.
    if (chainStatus !== 'unreachable') {
      Object.assign(grounding, additive.pickNamedKeys(chainRes, additive.THEO_CHAIN_ADDITIVE_KEYS));
      const chainWords = additive.chainTierWords(chainRes && chainRes.chain_tier, steps);
      if (chainWords !== null) grounding.chain_tier_words = chainWords;
    }
    // 411 (design 3.6): after option_order and the chain keys, before shape_source and lexicon_scope.
    if (meaningBlock !== null) grounding.meaning = meaningBlock;
    out.grounding = stampWireFacts(grounding);
    return out;
  } catch (_e) {
    const out = Object.assign({}, payload);
    delete out.query_terms;
    // Phase 409 P5 (design Section 12): method_context is set only by the brain_ask shim, never copied from Theo.
    delete out.method_context;
    for (const k of HYBRID_TOP_KEYS) delete out[k];
    out.directive = { guided: _guidedDirective(null, _namedFrameworkMention(payload && payload.rows), rung, meaningBlock, allowMeaning) };
    out.next_gate = { sub_shape: 'F.1', options: [] };
    const grounding = {
      source: 'theo',
      answer_mode: payload.answer_mode,
      rows: _projectGroundingRows(payload.rows),
      problem_type: rung,
      problem_type_source: problemTypeSource,
      rung_source: rungSource,
      coverage: null,
      chain_coverage: null,
      coverage_label: 'unknown',
      evidence: rungConflict ? { rung_conflict: rungConflict } : null,
      grounding_order: payloadGroundingOrder || 'lexical',
      chain_status: 'unreachable',
      confidence_source: 'theo_rank_blend',
      option_order: 'theo_rank',
    };
    if (meaningBlock !== null) grounding.meaning = meaningBlock;
    out.grounding = stampWireFacts(grounding);
    return out;
  }
}

/**
 * Natural-language methodology question against the Brain (wraps brain_ask).
 *
 * brain_ask auto-routes Pinecone/Neo4j server-side and handles its own
 * fallback -- it is the highest-level Brain entry point. Prefer it over a
 * hand-rolled Cypher query when the caller has a natural-language methodology
 * question. Canon Part 8: the question string carries only generic methodology
 * language -- never user artifacts, meeting text, or personal identifiers.
 *
 * Two response shapes on success:
 *   - INCUMBENT: carries `directive` already -- returned BYTE-UNCHANGED, the
 *     same object reference, no copy.
 *   - THEO structured_rows: `{ answer_mode: 'structured_rows', rows: [...] }`
 *     with no `directive` -- composed through `_composeTheoAsk` into a full
 *     envelope payload (`directive`, `next_gate`, `grounding` added).
 * A `{ text: 'Error: ...' } / { error: ... }` sentinel passes through
 * UNCHANGED on a server-side error; null when the Brain is unreachable
 * (graceful degradation -- mirrors query()).
 *
 * 354-09 (THEO-01 classification round trip): `opts.problem_type`, when
 * present, is threaded structurally into `_composeTheoAsk`'s `opts.rung`
 * (never re-derived from `question`'s text on that path); the rung reaches
 * the closed-enum `recommend_chain` call one hop downstream, inside
 * `_composeTheoAsk`.
 *
 * Plan 392-12 (392-SC4): the wire is `callTool('brain_ask', {question,
 * shape})` when the Brain advertises the shape field, `{question}` when it
 * does not (see the lockstep section above `brainAcceptsShape`). The shape
 * is `opts.shape` when the caller built it with the one builder (refused
 * with `{error: 'shape_invalid', tool, field}` and NOTHING sent when it is
 * not a member of the closed vocabulary), else the room-built packet of this
 * session's bound room, else none. The shape reaches `_composeTheoAsk` only
 * when it rode on the wire (`shapeOnWire`), so `problem_type_source: signal`
 * is never claimed for a shape the Brain did not see; `recommend_chain` then
 * carries `shape.problem_type` as its one type (Theo's type-conflict
 * refusal is never triggered) and a disagreeing router rung lands in
 * `grounding.evidence.rung_conflict`. The envelope also states
 * `grounding.shape_source` ('room' | 'none') and `grounding.lexicon_scope`
 * ('session' | 'machine_global', plan 392-11).
 *
 * @param {string} question
 * @param {{problem_type?: string, shape?: object, meaningDirective?: boolean}} [opts] - opts.problem_type
 *   is a THEO_RUNG_SET member (UnDefined/IllDefined/WellDefined/Wicked) or
 *   ignored; opts.shape is a shape packet built by buildShapePacket;
 *   opts.meaningDirective: true lets a sure meaning pick steer the
 *   directive; local only, never sent (plan 411-05, design 4.3);
 *   opts.jobScope ({job_id, job_source}, quick 261220-ewe) scopes the
 *   next_gate recommend_chain call; it is local and never sent itself, and
 *   callTool mints job_id and the nest only after the scope gates (Part 8)
 * @returns {Promise<object|null>}
 */
async function ask(question, opts) {
  if (typeof question !== 'string' || !question.trim()) return null;
  // Plan 412-14 (design 5.2 "Need-text senders"): the need-text path. Without
  // the flag this function is unchanged.
  if (_wantsNeedText(opts)) return _askNeedText(question, opts);
  // Plan 395-13 (owner ruling 37): the pasted text is cut before the gate.
  const pasteCut = _cutPasteForTheo('brain_ask', question);
  question = pasteCut.text;
  // 392-12: a caller-supplied shape must be a member of the closed vocabulary
  // or the call is refused here, before any wire call. The sentinel carries
  // the field name only, never a shape value.
  let callerShape = null;
  if (opts && opts.shape !== undefined && opts.shape !== null) {
    const v = _validateShapeLazy(opts.shape);
    if (!v || v.ok !== true) {
      return {
        error: 'shape_invalid',
        tool: 'brain_ask',
        field: (v && typeof v.field === 'string') ? v.field : 'shape',
        reason: 'the shape packet is not a member of the closed vocabulary; nothing was sent',
      };
    }
    callerShape = opts.shape;
  }
  // 354-06 (D-354-EGR): the typed-question gate, BEFORE callTool.
  const gated = _typedFreeformGate('brain_ask', question);
  if (gated) return gated;
  // 392-12: the shape rides only when the Brain accepts it (probe or override).
  const wire = await _shapeForWire(callerShape);
  const raw = await callTool('brain_ask', wire.shape ? { question: question, shape: wire.shape } : { question: question });
  return _finishAsk(raw, question, opts, wire, pasteCut);
}

/**
 * Plan 412-14: the answer handling of ask(), moved out unchanged so the
 * need-text path composes its answer the same way.
 */
async function _finishAsk(raw, question, opts, wire, pasteCut) {
  if (raw == null) {
    // transport-null contract, byte-locked; the capability probe re-runs on
    // the next call (392-12: re-probe after a transport error).
    _resetShapeProbe();
    return raw;
  }
  if (typeof raw !== 'object' || Array.isArray(raw)) return raw;
  if (raw.error) return raw; // egress_blocked / tier_denied / rate_limited
  if (raw.directive) return _withPasteCutDisclosure(raw, 'brain_ask', pasteCut.cut); // incumbent proof -- same object reference when nothing was cut
  if (raw.answer_mode === 'structured_rows' && Array.isArray(raw.rows)) {
    // 392-10 and 392-12: the shape reaches the composer only when it rode on
    // the wire; the scope and the source are stated on the envelope.
    // Plan 395-13: a paste cut adds its disclosure to the composed envelope.
    const composeOpts = {
      rung: opts && opts.problem_type,
      shape: wire.shape,
      shapeOnWire: wire.shape !== null,
      shapeSource: wire.shape_source,
      lexiconScope: wire.lexicon_scope,
      meaningDirective: !!(opts && opts.meaningDirective === true),
      // Quick 261220-ewe (B2): the job scope of the next_gate recommend call; local, never sent itself.
      jobScope: _askJobScope(opts),
    };
    const composed = await _attachFrameworkClaims(await _composeTheoAsk(raw, question, undefined, composeOpts));
    if (pasteCut.cut > 0) return _withPasteCutDisclosure(composed, 'brain_ask', pasteCut.cut);
    return composed;
  }
  return _withPasteCutDisclosure(raw, 'brain_ask', pasteCut.cut);
}

/**
 * Plan 412-14 (design 5.2 "Need-text senders", 5.11 step 4; inert while
 * words_leg is false): ask(question, {need_text: true}).
 *
 * Order: the room predicate (need_text_room, need_text_clinical), the paste
 * cut, then guard.needTextVerdict in place of _typedFreeformGate. A failing
 * check goes to _part8Disposition (site ask_gate): by default the call goes on
 * with 1 disclosure line; RUNTIME_BLOCKS true returns the refusal shape of
 * _typedFreeformGate with the code as the class. Then
 * callTool('brain_ask', {question}, {need_text: true}): no shape ever rides.
 */
async function _askNeedText(question, opts) {
  const room = _resolveEgressRoomDir();
  const decide = function (verdict, kind) {
    const sentinel = _egressBlockedSentinel('brain_ask', verdict);
    return _part8Disposition(sentinel, 'ask_gate', kind || 'block').refuse ? sentinel : null;
  };
  const code = _needTextRoomCode(room);
  if (code) {
    const r = decide({ verdict: 'block', class: code, token_class: null, reason: 'need text: the room is not eligible' });
    if (r) return r;
  }
  const pasteCut = _cutPasteForTheo('brain_ask', question);
  question = pasteCut.text;
  let verdict = null;
  try {
    verdict = require('./part8-egress-guard.cjs').needTextVerdict(question, {
      toolName: 'brain_ask',
      cap: 240,
      roomDir: room.status === 'bound' ? room.roomDir : null,
      roomStatus: room.status,
    });
  } catch (_e) {
    const outage = {
      error: 'egress_blocked',
      tool: 'brain_ask',
      egress_class: 'guard_unavailable',
      token_class: null,
      reason: 'The egress check could not run, so nothing was sent to Theo. Try again.',
    };
    if (_part8Disposition(outage, 'ask_gate', 'outage').refuse) return outage;
    verdict = { verdict: 'allow' };
  }
  if (!verdict || verdict.verdict !== 'allow') {
    const r = decide(verdict || { verdict: 'block', class: 'unknown', token_class: null, reason: 'need text: no verdict' });
    if (r) return r;
  }
  const raw = await callTool('brain_ask', { question: question }, { need_text: true });
  const wire = { shape: null, shape_source: 'none', lexicon_scope: room.lexicon_scope };
  return _finishAsk(raw, question, opts, wire, pasteCut);
}

/**
 * Curated-op call against the Brain (the `op` MODE of brain_ask).
 *
 * brain_ask gained an optional curated-op surface (BUG 2 fix). Where ask()
 * runs the natural-language directive path, askOp() runs one of a closed set
 * of named, parameterized operations the Brain resolves to a FROZEN
 * server-side Cypher string. The three ops:
 *
 *   - 'list_frameworks'       params { limit? }            -> rows { name, description, category }
 *   - 'framework_edges'       params { edge_type, limit? } -> rows { from, to, confidence, transform }
 *                                                            or { framework, problem_type }
 *   - 'framework_chain_slice' params { seeds, max_hops?, limit? } -> rows { from, to, hop_distance }
 *
 * Canon Part 8: every param is a generic methodology handle (framework name,
 * closed enum, integer) -- never user content. No caller Cypher is ever sent;
 * the Brain owns the query text. This path is ungated -- any caller may
 * call it (only query()/write() touch the admin-gated tools).
 *
 * Consumers that only need a framework chain for ONE anchor keep using
 * ask(question) and read next_gate.options[].framework (the directive path).
 *
 * Returns the parsed curated-op payload { op, source, count, rows, degraded? }
 * on success. On any transport / parse failure (Brain unreachable,
 * bad payload) returns a graceful { op, count: 0, rows: [], degraded: true } so
 * the caller never crashes -- mirrors query()'s graceful-degradation contract.
 *
 * @param {string} operation - one of the three curated op names
 * @param {object} [params]  - generic-handles-only params object
 * @returns {Promise<{op: string, source?: string, count: number, rows: Array, degraded?: boolean}>}
 */
/**
 * _normalizeAskOpResult(result, operation) -- the askOp() shape recognizer,
 * extracted so tests can drive it directly with zero network. Copies the
 * dual-shape recognizer STRUCTURE from
 * lib/core/enrichment-queue.cjs::captureReadinessMiss: one entry point, arms
 * keyed on payload SHAPE never on key presence alone.
 *
 * Theo op answers carry `coverage`, never `count`, so a `count`-keyed
 * recognizer alone reads a live three-row answer as a degraded zero. Arms,
 * in order:
 *   1. INCUMBENT: `count` is a number and `rows` is an array -- the exact
 *      object askOp built before this task. MUST run first so an incumbent
 *      payload can never take arm 2.
 *   2. THEO: `rows` is an array (no numeric `count` required) -- reports
 *      `coverage.matched` as `count` when it is a finite number, else
 *      `rows.length`.
 *   3. Everything else (null, an `{error:...}` sentinel, a `{text:...}`
 *      passthrough, a non-array `rows`) -- the existing degraded sentinel.
 * Degrade ONLY when `rows` is not an array.
 *
 * @param {*} result
 * @param {string} operation
 * @returns {{op: string, source?: string, count: number, rows: Array, coverage?: object, degraded?: boolean}}
 */
function _normalizeAskOpResult(result, operation) {
  if (result && typeof result === 'object'
      && typeof result.count === 'number' && Array.isArray(result.rows)) {
    return {
      op: result.op || operation,
      source: result.source,
      count: result.count,
      rows: result.rows,
      ...(result.degraded ? { degraded: true } : {}),
    };
  }
  if (result && typeof result === 'object' && Array.isArray(result.rows)) {
    const coverage = result.coverage;
    const matched = (coverage && typeof coverage === 'object' && Number.isFinite(coverage.matched))
      ? coverage.matched
      : result.rows.length;
    const out = {
      op: result.op || operation,
      source: 'theo',
      count: matched,
      rows: result.rows,
    };
    if (coverage && typeof coverage === 'object') out.coverage = coverage;
    return out;
  }
  return { op: operation, count: 0, rows: [], degraded: true };
}

async function askOp(operation, params = {}) {
  try {
    return _normalizeAskOpResult(
      await callTool('brain_ask', { op: operation, params: params || {} }),
      operation
    );
  } catch (_err) {
    return { op: operation, count: 0, rows: [], degraded: true };
  }
}

/**
 * Get Pinecone stats.
 */
async function stats() {
  return callTool('brain_stats', {});
}

/**
 * Return the resolved Brain endpoint (BRAIN_URL above, the module-level
 * single source of truth). The doctor store-identity sense (class-m-brain-
 * smoke.cjs layer 6) needs to report which endpoint the wire actually
 * resolved to, so it must read that value from the one place that decides
 * it rather than duplicating the canon literal as a second source of truth.
 *
 * @returns {string}
 */
function getBrainUrl() {
  return BRAIN_URL;
}

// ---------- Phase 412 plan 05: the verified Theo destination ----------
//
// Design 5.2 "Verified destination", stage 9 resolution B3, D-09, requirement
// JOBK-27 (verdict and cache half). The theo_health attestation
// (nest_no_forwarding) covers nest values only, and that is the one property
// this check trusts. The hosted 7e28c4ad build has no attestation, so it fails
// not_attested (L2).
//
// The hosted origin is a module constant. No environment variable changes it:
// a MINDRIAN_BRAIN_URL override fails origin. Only the test seam
// _resetDestinationForTest can point it at a local test server.
//
// These are verdicts. No call is refused here. Plan 11 uses the verdict to
// decide what a call carries (owner rulings 2026-12-15, quick 261215-q02).
const HOSTED_THEO_ORIGIN = 'https://theo-mcp.onrender.com';
const DESTINATION_CACHE_MS = 60000;
// Codex round 1 M1: one deadline over the whole check, the session init
// included (callTool's timeoutMs covers only the tools/call fetch).
const DESTINATION_DEADLINE_MS = 1500;
// Quick 261223-65n: how long after a check that got no answer the one
// background re-read starts (_destinationRecheckLater).
const DESTINATION_RECHECK_MS = 5000;
let _destHostedOrigin = HOSTED_THEO_ORIGIN;
let _destNow = Date.now;
let _destCache = null; // frozen {ok, reason, at}
let _destInflight = null; // the shared read of a cache miss (codex round 1 M2)
let _destGeneration = 0; // a seam reset makes an older in-flight read stale
let _destRecheckMs = DESTINATION_RECHECK_MS;
let _destRecheckTimer = null; // the waiting background re-read

function _destStripSlash(url) {
  return url.replace(/\/+$/, '');
}

// A plain JSON object: Object.prototype or null as its prototype (codex round 1 m3).
function _destPlainObject(v) {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

function _destOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
}

/**
 * destinationVerdict(health, brainUrl) -> {ok: true} or {ok: false, reason}.
 * The first failure wins: origin, health_unreachable, not_hosted, dirty,
 * not_attested, attestation_sha. Pure: no read, no cache. Only own
 * properties of plain objects count. An object with an own error key is a
 * callTool transport sentinel (tier_denied, rate_limited, egress_blocked and
 * the rest), not a health payload, so it is health_unreachable (codex round 1 M3).
 */
function destinationVerdict(health, brainUrl) {
  if (typeof brainUrl !== 'string' || _destStripSlash(brainUrl) !== _destStripSlash(_destHostedOrigin)) {
    return { ok: false, reason: 'origin' };
  }
  if (!_destPlainObject(health) || _destOwn(health, 'error') !== undefined) return { ok: false, reason: 'health_unreachable' };
  if (_destOwn(health, 'served_as') !== 'hosted') return { ok: false, reason: 'not_hosted' };
  const stamp = _destPlainObject(_destOwn(health, 'build_stamp')) ? health.build_stamp : null;
  if (!stamp || _destOwn(stamp, 'dirty') !== false) return { ok: false, reason: 'dirty' };
  const nnf = _destPlainObject(_destOwn(health, 'nest_no_forwarding')) ? health.nest_no_forwarding : null;
  if (!nnf || _destOwn(nnf, 'attested') !== true) return { ok: false, reason: 'not_attested' };
  const sha = _destOwn(stamp, 'sha');
  const attestedSha = _destOwn(nnf, 'build_sha');
  if (typeof attestedSha !== 'string' || typeof sha !== 'string' || attestedSha !== sha) {
    return { ok: false, reason: 'attestation_sha' };
  }
  return { ok: true };
}

/**
 * The capped theo_health read: no transport retry, no rate-limit retry, a
 * 1500 ms timer on the tools/call fetch, and one 1500 ms deadline over the
 * whole read (the session init included). On the deadline the tools/call
 * fetch is aborted and the read gives null. A redirected reply and an MCP
 * tool error result also give null (codex round 2 M4 and M3), so each one is
 * health_unreachable. Never throws.
 */
async function _destinationHealthRead() {
  const ac = new AbortController();
  let timer = null;
  const deadline = new Promise((resolve) => {
    timer = setTimeout(() => { ac.abort(); resolve(null); }, DESTINATION_DEADLINE_MS);
    if (timer && typeof timer.unref === 'function') timer.unref();
  });
  try {
    return await Promise.race([
      callTool('theo_health', {}, { signal: ac.signal, retryMax: 0, rateLimitRetries: 0, timeoutMs: 1500, redirect: 'error', toolErrorNull: true }),
      deadline,
    ]);
  } catch (_e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * _destinationCheckCached() -> frozen {ok, reason, at}. Reads theo_health
 * once (the capped read above) and caches the pass or the fail for 60
 * seconds per process. Overlapping cache misses share one read and one
 * verdict. A non-hosted origin fails origin before any read: the verdict
 * checks origin first, so the read cannot change the result. Never throws.
 * A check that got no answer (health_unreachable) also starts one background
 * re-read. The cache is tested before the in-flight read, so a caller gets
 * the failed entry at once and never waits for the background read.
 */
async function _destinationCheckCached() {
  const t = _destNow();
  if (_destCache && t - _destCache.at < DESTINATION_CACHE_MS) return _destCache;
  if (_destInflight) return _destInflight;
  const generation = _destGeneration;
  const run = (async () => {
    const brainUrl = getBrainUrl();
    let v = destinationVerdict(null, brainUrl);
    if (v.reason !== 'origin') v = destinationVerdict(await _destinationHealthRead(), brainUrl);
    const result = Object.freeze({ ok: v.ok, reason: v.ok ? null : v.reason, at: t });
    if (generation === _destGeneration) {
      _destCache = result;
      _destInflight = null;
      if (result.reason === 'health_unreachable') _destinationRecheckLater(result, generation);
    }
    return result;
  })();
  _destInflight = run;
  return run;
}

/**
 * Quick 261223-65n: one slow health read must not remove the job scope for 60
 * seconds. DESTINATION_RECHECK_MS after a check that got no answer, this makes
 * ONE re-read behind the talk and replaces the failed entry when the read
 * completes with a yes or a no. A second failure changes nothing and starts
 * no further read: the failed entry then lives out its 60 seconds.
 *
 * Why a background read and not a plain 5 second expiry: after an expiry the
 * next scoped call would read again and wait up to 1500 ms, as often as every
 * 5 seconds for as long as Theo is slow.
 *
 * The timer has unref, so it does not hold a one-shot process. The body never
 * rejects: an unhandled rejection stops the MCP server process.
 */
function _destinationRecheckLater(failed, generation) {
  clearTimeout(_destRecheckTimer);
  _destRecheckTimer = setTimeout(() => {
    _destRecheckTimer = null;
    if (generation !== _destGeneration || _destCache !== failed || _destInflight) return;
    const run = (async () => {
      let result = failed;
      try {
        const at = _destNow();
        const v = destinationVerdict(await _destinationHealthRead(), getBrainUrl());
        result = Object.freeze({ ok: v.ok, reason: v.ok ? null : v.reason, at });
      } catch (_e) {
        result = failed;
      }
      if (generation === _destGeneration) {
        _destInflight = null;
        if (result.reason !== 'health_unreachable') _destCache = result;
      }
      return result;
    })();
    _destInflight = run;
  }, _destRecheckMs);
  if (_destRecheckTimer && typeof _destRecheckTimer.unref === 'function') _destRecheckTimer.unref();
}

/**
 * Test seam: clear the cache and any in-flight read, swap the clock (opts.now,
 * a function that returns ms), point the hosted origin at a local test
 * server (opts.hostedOrigin) and set the delay of the background re-read
 * (opts.recheckMs). It cancels a waiting background re-read. A missing option
 * restores the default.
 */
function _resetDestinationForTest(opts) {
  const o = opts || {};
  _destNow = typeof o.now === 'function' ? o.now : Date.now;
  _destHostedOrigin = typeof o.hostedOrigin === 'string' && o.hostedOrigin.length > 0 ? o.hostedOrigin : HOSTED_THEO_ORIGIN;
  _destRecheckMs = Number.isFinite(o.recheckMs) && o.recheckMs >= 0 ? o.recheckMs : DESTINATION_RECHECK_MS;
  clearTimeout(_destRecheckTimer);
  _destRecheckTimer = null;
  _destGeneration += 1;
  _destInflight = null;
  _destCache = null;
}

/**
 * Enrich local graph with causal edges from Brain's teaching graph.
 *
 * Queries the Brain Neo4j for causal framework chains relevant to the
 * given problem type or section keywords. Returns structured causal data
 * suitable for writing to local SQLite graph as CAUSES/ROOT_CAUSE_OF edges.
 *
 * @param {string} problemType - Room problem type (e.g., 'market-validation')
 * @param {string[]} sectionKeywords - Keywords from room sections for context
 * @param {object} [options] - Optional config
 * @param {number} [options.maxChainDepth=3] - Maximum causal chain depth
 * @param {number} [options.minConfidence=0.5] - Minimum confidence threshold
 * @returns {Promise<{ causes: Array, rootCauses: Array } | null>}
 *   causes: [{ from, to, mechanism, confidence, framework }]
 *   rootCauses: [{ from, to, chainLength, intermediateCauses, confidence }]
 */
async function enrichCausalEdges(problemType, sectionKeywords, options = {}) {
  // SEC-01 defence-in-depth: coerce + bound numeric interpolants so a hostile
  // non-number (e.g. an object with .toString() side-effects) cannot reach
  // the Cypher string.
  const maxDepth = Math.max(1, Math.min(10, Number(options.maxChainDepth) || 3));
  const minConf = Math.max(0, Math.min(1, Number(options.minConfidence) || 0.5));
  const keywordFilter = sectionKeywords && sectionKeywords.length > 0
    ? sectionKeywords.map(k => `"${sanitizeCypherInput(k)}"`).join(', ')
    : '';

  // Query 1: Direct causal relationships from framework chains
  const causesCypher = `
    MATCH (f1:Framework)-[r:ADDRESSES_PROBLEM_TYPE]->(pt:ProblemType)
    WHERE pt.name CONTAINS "${sanitizeCypherInput(problemType || '')}"
    WITH f1
    MATCH (f1)-[co:CO_OCCURS]->(f2:Framework)
    WHERE co.weight >= ${minConf}
    RETURN f1.name AS cause_framework,
           f2.name AS effect_framework,
           co.weight AS confidence,
           f1.description AS mechanism
    LIMIT 20
  `;

  // Query 2: Root cause chains (multi-hop framework dependencies)
  const rootCauseCypher = `
    MATCH path = (root:Framework)-[:CO_OCCURS*1..${maxDepth}]->(leaf:Framework)
    WHERE root <> leaf
    ${keywordFilter ? `AND ANY(k IN [${keywordFilter}] WHERE root.name CONTAINS k OR root.description CONTAINS k)` : ''}
    WITH root, leaf, path, length(path) AS depth
    WHERE depth >= 2
    RETURN root.name AS root_cause,
           leaf.name AS symptom,
           depth AS chain_length,
           [n IN nodes(path) | n.name] AS chain_nodes
    LIMIT 10
  `;

  try {
    const [causesResult, rootCausesResult] = await Promise.all([
      query(causesCypher),
      query(rootCauseCypher),
    ]);

    const causes = [];
    const rootCauses = [];

    // Parse causes
    if (causesResult && Array.isArray(causesResult.records)) {
      for (const rec of causesResult.records) {
        causes.push({
          from: rec.cause_framework || rec[0],
          to: rec.effect_framework || rec[1],
          mechanism: rec.mechanism || rec[3] || '',
          confidence: parseFloat(rec.confidence || rec[2] || 0),
          framework: rec.cause_framework || rec[0] || '',
        });
      }
    }

    // Parse root causes
    if (rootCausesResult && Array.isArray(rootCausesResult.records)) {
      for (const rec of rootCausesResult.records) {
        rootCauses.push({
          from: rec.root_cause || rec[0],
          to: rec.symptom || rec[1],
          chainLength: parseInt(rec.chain_length || rec[2] || 1, 10),
          intermediateCauses: rec.chain_nodes || rec[3] || [],
          confidence: 1.0 / (parseInt(rec.chain_length || rec[2] || 1, 10) + 1),
        });
      }
    }

    return { causes, rootCauses };
  } catch (err) {
    // Brain query failed -- return null for graceful degradation
    return null;
  }
}

/**
 * Hat-aware framework recommendation.
 *
 * Reads persistent hat states and adjusts Brain framework queries:
 * - Black Hat concerns boost risk-related frameworks (Risk Matrix, SWOT threats)
 * - Yellow Hat opportunities boost HSI scoring and opportunity frameworks
 * - Blue Hat methodology notes avoid repeating ineffective frameworks
 *
 * @param {string} roomDir - Absolute path to room directory
 * @param {string} problemType - Room problem type
 * @param {object} [options] - Optional config
 * @param {number} [options.topK=5] - Number of frameworks to return
 * @returns {Promise<{ frameworks: Array, hat_influence: object } | null>}
 */
async function hatAwareRecommend(roomDir, problemType, options = {}) {
  // Lazy-require to avoid circular dependency at module load time
  const { loadAllHatStates } = require('./hat-persistence.cjs');
  const hatStates = loadAllHatStates(roomDir);
  // SEC-01 defence-in-depth: bound topK numeric interpolation.
  const topK = Math.max(1, Math.min(100, Number(options.topK) || 5));

  const hatInfluence = {
    risk_boost: false,
    opportunity_boost: false,
    avoid_frameworks: [],
  };

  // Black Hat: if concerns exist, boost risk-related frameworks
  const blackConcerns = hatStates.black.top_concerns || [];
  const riskBoost = blackConcerns.length > 0;
  hatInfluence.risk_boost = riskBoost;

  // Yellow Hat: if opportunities exist, boost HSI/opportunity frameworks
  const yellowOpps = hatStates.yellow.top_opportunities || [];
  const oppBoost = yellowOpps.length > 0;
  hatInfluence.opportunity_boost = oppBoost;

  // Blue Hat: methodology notes may flag ineffective frameworks to avoid
  const blueNotes = hatStates.blue.methodology_notes || [];

  // Part 8 raw-field egress guard (Phase 239 / BRAIN-02, threats T2, T4, T5).
  // Classifies the RAW problemType and each RAW blueNotes entry BEFORE
  // sanitizeCypherInput and BEFORE any Cypher interpolation below -- the raw
  // field is the only place the content signal is still intact. MEASURED:
  // classifying the ASSEMBLED cypher string instead would let the template's
  // own vocabulary word "Framework" launder an embedded canary from ambiguous
  // to allow, and sanitizeCypherInput strips the char the Part-8 PII pattern
  // keys on. Fail-closed: any missing or non-allow verdict skips the Brain leg.
  for (const rawField of [problemType].concat(blueNotes)) {
    let hatEgressVerdict = null;
    try {
      const hatEgressGuard = require('./part8-egress-guard.cjs');
      hatEgressVerdict = hatEgressGuard.classify(
        { question: String(rawField || '') },
        { toolName: 'brain_ask' }
      );
    } catch (_e) {
      hatEgressVerdict = null;
    }
    if (!hatEgressVerdict || hatEgressVerdict.verdict !== 'allow') {
      _logEventBestEffort(options.db, 'brain_egress_blocked', {
        egress_class: (hatEgressVerdict && hatEgressVerdict.class) || 'unknown',
        verdict: (hatEgressVerdict && hatEgressVerdict.verdict) || 'unverified',
        count: 1,
        created_by: 'system',
        source_path: 'system:brain-hat-recommend',
      });
      // Quick 261215-q02: the one switch decides; log-only goes on.
      if (_part8Disposition(
        { tool: 'brain_ask', egress_class: (hatEgressVerdict && hatEgressVerdict.class) || null, token_class: (hatEgressVerdict && hatEgressVerdict.token_class) || null },
        'hat',
        (hatEgressVerdict && hatEgressVerdict.verdict) || 'outage'
      ).refuse) return null;
    }
  }

  const avoidPatterns = blueNotes
    .filter(n => /ineffective|didn't work|not useful|skip|avoid/i.test(n))
    .map(n => {
      // Extract framework name from notes like "SWOT was ineffective for this stage"
      const match = n.match(/^(\w[\w\s]+?)\s+(?:was|is|were|proved)\s/i);
      return match ? match[1].trim() : null;
    })
    .filter(Boolean);
  hatInfluence.avoid_frameworks = avoidPatterns;

  // Build Cypher query with hat-influenced scoring
  const safeProblemType = sanitizeCypherInput(problemType || '');
  const avoidClause = avoidPatterns.length > 0
    ? `AND NOT ANY(avoid IN [${avoidPatterns.map(a => `"${sanitizeCypherInput(a)}"`).join(', ')}] WHERE f.name CONTAINS avoid)`
    : '';

  // Query: frameworks for problem type, with hat-influenced ordering
  const cypher = `
    MATCH (f:Framework)-[:ADDRESSES_PROBLEM_TYPE]->(pt:ProblemType)
    WHERE pt.name CONTAINS "${safeProblemType}"
    ${avoidClause}
    WITH f
    OPTIONAL MATCH (f)-[co:CO_OCCURS]->(f2:Framework)
    WITH f, count(co) AS connections
    RETURN f.name AS name,
           f.description AS description,
           connections,
           CASE
             WHEN ${riskBoost ? 'true' : 'false'} AND (f.name CONTAINS 'Risk' OR f.name CONTAINS 'SWOT' OR f.name CONTAINS 'Failure') THEN connections + 10
             WHEN ${oppBoost ? 'true' : 'false'} AND (f.name CONTAINS 'HSI' OR f.name CONTAINS 'Opportunity' OR f.name CONTAINS 'Innovation') THEN connections + 10
             ELSE connections
           END AS hat_score
    ORDER BY hat_score DESC
    LIMIT ${topK}
  `;

  try {
    const result = await query(cypher);
    const frameworks = [];

    if (result && Array.isArray(result.records)) {
      for (const rec of result.records) {
        frameworks.push({
          name: rec.name || rec[0],
          description: rec.description || rec[1],
          connections: parseInt(rec.connections || rec[2] || 0, 10),
          hat_score: parseInt(rec.hat_score || rec[3] || 0, 10),
        });
      }
    }

    return {
      frameworks,
      hat_influence: hatInfluence,
      black_concerns: blackConcerns.slice(0, 3),
      yellow_opportunities: yellowOpps.slice(0, 3),
      blue_avoid: avoidPatterns,
    };
  } catch (err) {
    return null;
  }
}

/**
 * Suggest validation steps for a banked opportunity using Brain framework chains.
 *
 * Queries Brain Neo4j for frameworks that ADDRESSES_PROBLEM_TYPE matching the
 * opportunity's domain/problem, then follows FEEDS_INTO chains to build a
 * suggested validation sequence.
 *
 * @param {Object} opportunity - Opportunity object with at minimum: problem, domain, knight_position
 * @param {Object} [options] - Optional config
 * @param {number} [options.maxSteps=5] - Maximum validation steps to return
 * @param {number} [options.chainDepth=3] - Maximum FEEDS_INTO chain depth
 * @returns {Promise<{ steps: Array<{framework: string, reason: string, order: number}>, chain_source: string } | null>}
 *   Returns null if Brain unavailable (graceful degradation)
 */
async function suggestValidationSteps(opportunity, options = {}) {
  if (!opportunity || !opportunity.problem) return null;

  // Part 8 raw-field egress guard (Phase 239 / BRAIN-02, threats T2, T4, T5).
  // Classifies the RAW opportunity.domain and the RAW opportunity.problem
  // BEFORE sanitizeCypherInput and BEFORE any Cypher interpolation below --
  // strictly upstream of sanitizeCypherInput, which is the entire point.
  // MEASURED: sanitizeCypherInput strips the '@' the Part-8 email pattern
  // keys on (jane@startup.com -> janestartup.com), flipping a block verdict
  // into an allow. Classifying the ASSEMBLED cypher string instead would also
  // let the template's own vocabulary word "Framework" launder an embedded
  // canary from ambiguous to allow. Fail-closed: any missing or non-allow
  // verdict skips the Brain leg entirely.
  for (const rawField of [opportunity.domain, opportunity.problem]) {
    let validationEgressVerdict = null;
    try {
      const validationEgressGuard = require('./part8-egress-guard.cjs');
      validationEgressVerdict = validationEgressGuard.classify(
        { question: String(rawField || '') },
        { toolName: 'brain_ask' }
      );
    } catch (_e) {
      validationEgressVerdict = null;
    }
    if (!validationEgressVerdict || validationEgressVerdict.verdict !== 'allow') {
      _logEventBestEffort(options.db, 'brain_egress_blocked', {
        egress_class: (validationEgressVerdict && validationEgressVerdict.class) || 'unknown',
        verdict: (validationEgressVerdict && validationEgressVerdict.verdict) || 'unverified',
        count: 1,
        created_by: 'system',
        source_path: 'system:brain-validation-steps',
      });
      // Quick 261215-q02: the one switch decides; log-only goes on.
      if (_part8Disposition(
        { tool: 'brain_ask', egress_class: (validationEgressVerdict && validationEgressVerdict.class) || null, token_class: (validationEgressVerdict && validationEgressVerdict.token_class) || null },
        'validation',
        (validationEgressVerdict && validationEgressVerdict.verdict) || 'outage'
      ).refuse) return null;
    }
  }

  const maxSteps = options.maxSteps || 5;
  const chainDepth = options.chainDepth || 3;
  const safeProblem = sanitizeCypherInput(opportunity.problem || '').substring(0, 200);
  const safeDomain = sanitizeCypherInput(opportunity.domain || '').substring(0, 100);
  const safeKnight = opportunity.knight_position || 'uncertainty';

  // Query 1: Find frameworks that address this problem type / domain
  const matchCypher = `
    MATCH (f:Framework)-[:ADDRESSES_PROBLEM_TYPE]->(pt:ProblemType)
    WHERE pt.name CONTAINS "${safeDomain}"
       OR pt.description CONTAINS "${safeDomain}"
    RETURN f.name AS name, f.description AS description
    LIMIT 10
  `;

  // Query 2: Follow FEEDS_INTO chains from matched frameworks
  const chainCypher = `
    MATCH (f:Framework)-[:ADDRESSES_PROBLEM_TYPE]->(pt:ProblemType)
    WHERE pt.name CONTAINS "${safeDomain}"
       OR pt.description CONTAINS "${safeDomain}"
    WITH f LIMIT 3
    MATCH path = (f)-[:FEEDS_INTO*1..${chainDepth}]->(next:Framework)
    RETURN f.name AS start_framework,
           next.name AS next_framework,
           next.description AS next_description,
           length(path) AS depth
    ORDER BY depth ASC
    LIMIT ${maxSteps * 2}
  `;

  try {
    const [matchResult, chainResult] = await Promise.all([
      query(matchCypher),
      query(chainCypher),
    ]);

    const steps = [];
    const seen = new Set();

    // First: add the entry-point frameworks
    if (matchResult && Array.isArray(matchResult.records)) {
      for (const rec of matchResult.records) {
        const name = rec.name || rec[0];
        if (name && !seen.has(name) && steps.length < maxSteps) {
          seen.add(name);
          steps.push({
            framework: name,
            reason: safeKnight === 'uncertainty'
              ? `Explore this ${safeDomain} uncertainty with ${name}`
              : `Validate this ${safeDomain} risk using ${name}`,
            order: steps.length + 1,
          });
        }
      }
    }

    // Then: add FEEDS_INTO chain steps
    if (chainResult && Array.isArray(chainResult.records)) {
      for (const rec of chainResult.records) {
        const name = rec.next_framework || rec[1];
        const desc = rec.next_description || rec[2] || '';
        if (name && !seen.has(name) && steps.length < maxSteps) {
          seen.add(name);
          steps.push({
            framework: name,
            reason: desc ? `Then apply ${name}: ${desc.substring(0, 120)}` : `Then apply ${name} (follows from chain)`,
            order: steps.length + 1,
          });
        }
      }
    }

    if (steps.length === 0) return null;

    return {
      steps,
      chain_source: 'brain_feeds_into',
    };
  } catch (err) {
    // Brain query failed -- graceful degradation
    return null;
  }
}

/**
 * Write Cypher to Neo4j via Brain (write operations).
 * Used by sync-rooms-brain for creating Room/RoomGroup nodes and edges.
 * Returns null if Brain is unavailable -- never throws.
 *
 * NOTE (Finding I sibling, v1.10.9 hotfix 2026-04-15): same param-name
 * mismatch as brain_query had. Brain MCP brain_write expects `cypher`,
 * not `query`. This function had the mirror bug since inception but
 * never fired in production because sync-rooms-brain is rarely invoked
 * against the live Brain. Caught by the plan-checker audit for Phase 85.
 *
 * @param {string} cypher - Cypher write query
 * @returns {Promise<object|null>}
 */
async function write(cypher) {
  return callTool('brain_write', { cypher: cypher });
}

// ============================================================================
// Loop-contract read wrappers (Phase 247-02, CONTRACT-01).
// ============================================================================
//
// Thin pass-through wrappers over callTool for the five loop-contract tools
// that had NO client wrapper before this phase (data/brain-surface-contract.json
// is the source of truth for the tool name + arg-key shape each wrapper below
// must emit; tests/test-247-contract-client.cjs derives its expectations from
// that file, not from this comment). brain_stats is the sixth loop-contract
// tool and already has a wrapper: stats() above.
//
// Every wrapper is a straight callTool(name, args) call with NO result
// reshaping -- the tier_denied sentinel and the transport-null
// pass through unchanged, exactly like write() and stats() already do.
// Part 7 (extend, never a fourth brain skill): these live in this file.
//
// loopSearch() is named to avoid colliding with the existing search() export
// above, which wraps the DIFFERENT brain_search tool (Pinecone semantic
// search with quota-fallback handling). The loop-contract `search` tool is a
// distinct, simpler read tool -- same English word, different Brain tool,
// different client function, deliberately renamed so callers cannot conflate
// them.

/**
 * Loop-contract `normalize_framework_name` tool.
 * @param {string} raw
 * @returns {Promise<object|null>}
 */
async function normalizeFrameworkName(raw) {
  return callTool('normalize_framework_name', { raw: raw });
}

/**
 * Loop-contract `search` tool (NOT brain_search -- see module-level note above).
 * @param {string} queryText
 * @param {number} [topK]
 * @returns {Promise<object|null>}
 */
async function loopSearch(queryText, topK) {
  return callTool('search', { query: queryText, topK: topK });
}

// ----------------------------------------------------------------------------
// Phase 249-01 (ENRICH-01) -- capture-on-miss for the two readiness-shaped
// loop wrappers below. NEITHER wrapper reshapes its return value (247-02's
// "zero result reshaping so sentinels propagate unchanged" is preserved
// here); capture happens in a try/catch side branch AFTER resolution, and
// the raw callTool result is returned unchanged in every case, including
// when the capture branch itself fails. opts is OPTIONAL and backward
// compatible: no opts / no opts.roomDir means zero capture, zero throw,
// identical behavior to the pre-249 wrapper.
//
// Sentinel discipline: a result carrying .error (tier_denied)
// or a null (transport failure) is NEVER a capture trigger -- failure
// visibility is Phase 250's refusal territory, not an enrichment miss
// (research "Where the readiness probe should run").
//
// Each successful capture logs a scalar enrichment_queue_captured
// memory_event (framework handle + score only), mirroring the existing
// brain_packet_rejected precedent's _logEventBestEffort mechanism above --
// best-effort, silently skipped when opts.db is absent.
// ----------------------------------------------------------------------------

function _isCapturableResult(result) {
  return result !== null && typeof result === 'object' && !result.error;
}

function _maybeCaptureEnrichmentMiss(frameworkName, result, opts) {
  try {
    if (!opts || typeof opts !== 'object') return;
    if (typeof opts.roomDir !== 'string' || opts.roomDir.length === 0) return;
    if (!_isCapturableResult(result)) return;
    // eslint-disable-next-line global-require
    const enrichmentQueue = require('./enrichment-queue.cjs');
    const captureResult = enrichmentQueue.captureReadinessMiss(
      opts.roomDir, frameworkName, result, opts.contextClass || {}
    );
    if (captureResult && captureResult.queued) {
      _logEventBestEffort(opts.db, 'enrichment_queue_captured', {
        framework: frameworkName,
        // Phase 339 (2026-09-03, FLIP-03): recognizes Theo's orchestration_readiness
        // payload shape (result.score, an integer 0-4 whose practical ceiling is 3,
        // /home/jsagi/Theo/src/mcp/content/orchestration-readiness.ts:494) alongside
        // the incumbent's result.readiness_score, in the SAME expression, each
        // guarded by typeof === 'number' (D-04) and never on key presence. The
        // incumbent's field is checked first so today's log bytes stay identical
        // when both are somehow present. Deliberately does NOT rescale, does NOT
        // default a missing score to 0, and does NOT read coverage -- coverage
        // semantics live in the capture path in lib/core/enrichment-queue.cjs
        // (plan 339-05's territory). null is still the final fallback so an
        // unrecognized shape is honestly null rather than a coerced zero.
        readiness_score: (typeof result.readiness_score === 'number')
          ? result.readiness_score
          : ((typeof result.score === 'number') ? result.score : null),
        source_path: 'system:enrichment-queue',
      });
    }
  } catch (_e) {
    // Best-effort capture side branch: NEVER surfaces to the wrapper caller.
  }
}

/**
 * Loop-contract `discover_structure` tool.
 *
 * @param {string} frameworkName
 * @param {object} [opts] - { roomDir?, contextClass?, db? }. Phase 249-01:
 *   when opts.roomDir is set and the resolved payload carries
 *   grounded === false, best-effort captures an enrichment-queue entry.
 *   Absent opts / opts.roomDir: zero capture, zero throw, unchanged
 *   backward-compatible behavior.
 * @returns {Promise<object|null>}
 */
async function discoverStructure(frameworkName, opts) {
  const result = await callTool('discover_structure', { framework_name: frameworkName });
  _maybeCaptureEnrichmentMiss(frameworkName, result, opts);
  return result;
}

// ----------------------------------------------------------------------------
// Phase 409 P3 (Theo readers, design 409-DESIGN.md r5 Section 9): the four
// method readers, their cache and their true bounds.
//
// WHAT CROSSES THE WIRE. A pinned recipe id or a canonical framework name, and
// code constants (claim_type 'anatomy', limit 50). Never a goal job, a question
// or a room word (Canon Part 8). Each reader proves its own payload with the
// guard's _proveTypedReadShape first; no proof gives unknown_framework with
// nothing sent, not even a session init. A name is mapped to the stored
// canonical spelling of data/framework-names.json before the proof.
//
// BOUNDS. The tools/call fetch aborts 8,000 ms after it starts, or on the
// caller's opts.signal; zero transport and zero rate-limit retries. The session
// init is shared and keeps its own 20,000 ms timer. The caller races the whole
// reader promise against its own wait; a read that ends after the wait still
// fills the cache when its answer is clean.
//
// CACHE. One module map. Key: origin of BRAIN_URL, NUL, tool, NUL, canonical
// JSON of the arguments. TTL 30 minutes, 64 keys, oldest out. Single flight per
// key. Only served and no_steps_in_canon are stored. opts.cacheOnly: a miss
// sends nothing and gives not_served (a read in flight is not joined).
//
// RESULT. { status, data, cached }. status is served or no_steps_in_canon
// (clean), or one reason id of OWN_TEXT_REASONS
// (lib/core/framework-recipe/steps.cjs). data is the parsed Theo object for a
// clean status, else null.
// ----------------------------------------------------------------------------
const METHOD_READ_WIRE_MS = 8000;
const METHOD_CACHE_TTL_MS = 30 * 60 * 1000;
const METHOD_CACHE_MAX = 64;
const METHOD_CLAIMS_TYPE = 'anatomy';
const METHOD_CLAIMS_LIMIT = 50;
const METHOD_CLEAN_STATUSES = Object.freeze(['served', 'no_steps_in_canon']);

const _methodCache = new Map(); // key -> { value: {status, data}, storedAt }
const _methodInFlight = new Map(); // key -> Promise<{status, data}>

function _methodCanonicalJson(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
  if (Array.isArray(v)) return '[' + v.map(_methodCanonicalJson).join(',') + ']';
  const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + _methodCanonicalJson(v[k])).join(',') + '}';
}

function _originOf(url) {
  try {
    return new URL(url).origin;
  } catch (_e) {
    return String(url);
  }
}

/**
 * The cache key of one method read. origin defaults to the configured Brain
 * origin (scheme, host, port of MINDRIAN_BRAIN_URL or the default).
 */
function _methodCacheKey(tool, args, origin) {
  return _originOf(origin === undefined ? BRAIN_URL : origin) + '\u0000' + tool + '\u0000' + _methodCanonicalJson(args || {});
}

function _methodNow(opts) {
  if (opts && typeof opts.now === 'function') return opts.now();
  if (opts && Number.isFinite(opts.now)) return opts.now;
  return Date.now();
}

function _methodCacheGet(key, now) {
  const hit = _methodCache.get(key);
  if (!hit) return null;
  if (now - hit.storedAt >= METHOD_CACHE_TTL_MS) {
    _methodCache.delete(key);
    return null;
  }
  return hit.value;
}

function _methodCacheStore(key, value, now) {
  _methodCache.delete(key);
  _methodCache.set(key, { value: value, storedAt: now });
  while (_methodCache.size > METHOD_CACHE_MAX) {
    _methodCache.delete(_methodCache.keys().next().value);
  }
}

function _resetMethodCache() {
  _methodCache.clear();
  _methodInFlight.clear();
}

// Lowercase name -> the stored canonical spelling (framework_names first, then
// curated_extras), read once from data/framework-names.json. An unreadable file
// gives an empty map; the name then goes to the proof unchanged.
let _canonicalSpellings;
function _canonicalSpelling(name) {
  if (typeof name !== 'string') return name;
  if (_canonicalSpellings === undefined) {
    _canonicalSpellings = new Map();
    try {
      const doc = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'framework-names.json'), 'utf8'));
      [].concat(doc.framework_names || [], doc.curated_extras || []).forEach((n) => {
        if (typeof n === 'string' && n.length > 0 && !_canonicalSpellings.has(n.toLowerCase())) {
          _canonicalSpellings.set(n.toLowerCase(), n);
        }
      });
    } catch (_e) {
      // keep the empty map
    }
  }
  return _canonicalSpellings.get(name.toLowerCase()) || name;
}

function _methodResult(status, data, cached) {
  return { status: status, data: METHOD_CLEAN_STATUSES.indexOf(status) !== -1 ? data : null, cached: cached };
}

async function _methodWire(tool, args, opts) {
  const classify = require('./dominant-design/theo-structure.cjs').classifyCallResult;
  const signal = opts && opts.signal instanceof AbortSignal ? opts.signal : undefined;
  let raw;
  try {
    raw = await callTool(tool, args, { signal: signal, retryMax: 0, rateLimitRetries: 0, timeoutMs: METHOD_READ_WIRE_MS });
  } catch (_e) {
    return { status: 'call_threw', data: null };
  }
  if (raw === null && signal && signal.aborted) return { status: 'theo_timeout', data: null };
  let status;
  try {
    status = classify(tool, raw);
  } catch (_e) {
    status = 'call_threw';
  }
  return { status: status, data: raw };
}

async function _methodRead(tool, args, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let proven = null;
  try {
    proven = require('./part8-egress-guard.cjs')._proveTypedReadShape(args, tool);
  } catch (_e) {
    proven = null;
  }
  if (!proven) return _methodResult('unknown_framework', null, false);

  const key = _methodCacheKey(tool, args);
  const hit = _methodCacheGet(key, _methodNow(o));
  if (hit) return _methodResult(hit.status, hit.data, true);
  if (o.cacheOnly === true) return _methodResult('not_served', null, false);

  let flight = _methodInFlight.get(key);
  if (!flight) {
    flight = _methodWire(tool, args, o).then((value) => {
      if (METHOD_CLEAN_STATUSES.indexOf(value.status) !== -1) {
        _methodCacheStore(key, { status: value.status, data: value.data }, _methodNow(o));
      }
      return value;
    }).finally(() => {
      if (_methodInFlight.get(key) === flight) _methodInFlight.delete(key);
    });
    _methodInFlight.set(key, flight);
  }
  const value = await flight;
  return _methodResult(value.status, value.data, false);
}

function _isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/**
 * Theo `method_recipe`. arg is { recipe_id } (a pinned id) or { framework }.
 * @param {{recipe_id?: string, framework?: string}} arg
 * @param {{signal?: AbortSignal, cacheOnly?: boolean}} [opts]
 * @returns {Promise<{status: string, data: object|null, cached: boolean}>}
 */
async function methodRecipe(arg, opts) {
  if (!_isPlainObject(arg)) return _methodResult('unknown_framework', null, false);
  const args = {};
  Object.keys(arg).forEach((k) => {
    args[k] = k === 'framework' ? _canonicalSpelling(arg[k]) : arg[k];
  });
  return _methodRead('method_recipe', args, opts);
}

/**
 * Theo `method_biases` for one canonical framework name.
 * @param {string} framework
 * @param {{signal?: AbortSignal, cacheOnly?: boolean}} [opts]
 */
async function methodBiases(framework, opts) {
  return _methodRead('method_biases', { framework: _canonicalSpelling(framework) }, opts);
}

/**
 * Theo `method_claims` (anatomy claims) for one canonical method name.
 * @param {string} method
 * @param {{signal?: AbortSignal, cacheOnly?: boolean}} [opts]
 */
async function methodClaims(method, opts) {
  return _methodRead('method_claims', { method: _canonicalSpelling(method), claim_type: METHOD_CLAIMS_TYPE, limit: METHOD_CLAIMS_LIMIT }, opts);
}

/**
 * Theo `vocabulary_snapshot` (no arguments).
 * @param {{signal?: AbortSignal, cacheOnly?: boolean}} [opts]
 */
async function vocabularySnapshot(opts) {
  return _methodRead('vocabulary_snapshot', {}, opts);
}

/**
 * Loop-contract `orchestration_readiness` tool.
 *
 * @param {string} frameworkName
 * @param {object} [opts] - { roomDir?, contextClass?, db? }. Phase 249-01:
 *   when opts.roomDir is set and the resolved payload carries
 *   readiness_score <= 2, best-effort captures an enrichment-queue entry.
 *   Absent opts / opts.roomDir: zero capture, zero throw, unchanged
 *   backward-compatible behavior.
 * @returns {Promise<object|null>}
 */
async function orchestrationReadiness(frameworkName, opts) {
  const result = await callTool('orchestration_readiness', { framework_name: frameworkName });
  _maybeCaptureEnrichmentMiss(frameworkName, result, opts);
  return result;
}

/**
 * Loop-contract `feeds_into_chains` tool.
 * @param {string[]} seeds
 * @param {number} [maxHops]
 * @returns {Promise<object|null>}
 */
async function feedsIntoChains(seeds, maxHops) {
  return callTool('feeds_into_chains', { seeds: seeds, max_hops: maxHops });
}

// Quick 260819-c8j (WS-C1): the enum-only Part 8 shape gate for
// recommendChain(), below. `problemTypeOf(tuple)` (lib/core/insight-
// sensors.cjs) returns `tuple.problem_type` VERBATIM off the /mos:diagnose
// tuple, so the `brain_framework_chain:<pt>` companion string is NOT
// structurally guaranteed to be a Brain ProblemType enum -- it could carry
// anything the classifier wrote. A handle-shaped token (letter-initial,
// letters/digits/space/hyphen only, 1..49 chars) cannot carry prose, a
// sentence, a URL, an email, or a payload, so this regex is the enum-only
// enforcement at the wire: a non-handle input is refused locally with ZERO
// network rather than forwarded and hoped-safe.
const PROBLEM_TYPE_HANDLE_RE = /^[A-Za-z][A-Za-z0-9 -]{0,48}$/;

// Projects the LOCAL sensor slugs (`problemTypeOf`'s output shape) onto the
// Brain's canonical ProblemType node names. This is a PROJECTION, not an
// allow-list: an unmapped token still passes THROUGH _normalizeBrainProblemType
// unchanged, because data/brain-census.generated.json records 26 live
// ProblemType nodes on the Brain and this map names only the 3 the local
// sensors are known to emit today -- a local allow-list would silently block
// the other 23 valid types the Brain already knows how to answer.
//
// Deliberately NOT the same map as this file's sibling,
// lib/brain/chain-recommender.cjs's PROBLEM_TYPE_ALIASES (:71 there): that
// map projects onto the LOCAL router codes UDP/IDP/WDP (a different target,
// consumed by problem-type-router.cjs), not onto Brain ProblemType node
// names. The two are not shared on purpose, so a reader cannot conflate a
// local router code with a Brain node name. This stays true of BOTH tables
// below.
//
// Phase 339 (2026-09-03): TWO tables, not one, plus an origin-keyed
// selector. Theo matches WHERE toLower(m.id) = toLower($problemType) AND
// NOTHING MORE (/home/jsagi/Theo/src/mcp/content/recommend-chain.ts:320-321,
// the matching rule stated at :65-69): no trimming, no hyphen folding, no
// suffix stripping, no fuzzy fallback. The incumbent's target value
// 'Undefined Problem' matches nothing on Theo's :DomainConcept nodes, whose
// ids are the exact strings 'UnDefined' / 'IllDefined' / 'WellDefined' /
// 'Wicked' / 'Trinity' / 'Compass' (recommend-chain.ts:27-47). A single
// shared table can never be correct for both origins at once -- the map
// ITSELF is what breaks the post-flip match, so the map itself is what this
// phase fixes, before the flip ships, not with it.
//
// This mechanism deliberately does NOT key on a response, does not retry on
// PROBLEM_TYPE_NOT_FOUND using available_problem_types, and does not sniff
// the server. A runtime retry would cost a round trip on every miss, would
// paper over a vocabulary bug at runtime instead of fixing it, and would
// break the property this selector exists to preserve: a
// MINDRIAN_BRAIN_URL revert moves vocabulary and URL together, with no
// second edit anywhere.
//
// Canon Part 8: both tables carry problem-type handles only, closed
// vocabulary, never room content.
const BRAIN_PROBLEM_TYPE_ALIASES_INCUMBENT = Object.freeze({
  'undefined': 'Undefined Problem',
  udp: 'Undefined Problem',
  'ill-defined': 'Ill-Defined Problem',
  ill_defined: 'Ill-Defined Problem',
  idp: 'Ill-Defined Problem',
  'well-defined': 'Well-Defined Problem',
  well_defined: 'Well-Defined Problem',
  wdp: 'Well-Defined Problem',
});

const BRAIN_PROBLEM_TYPE_ALIASES_THEO = Object.freeze({
  'undefined': 'UnDefined',
  udp: 'UnDefined',
  'ill-defined': 'IllDefined',
  ill_defined: 'IllDefined',
  idp: 'IllDefined',
  'well-defined': 'WellDefined',
  well_defined: 'WellDefined',
  wdp: 'WellDefined',
});

// The set of Brain origins whose problem-type vocabulary is Theo's, not the
// incumbent's. An ARRAY, not a bare string literal, so a Theo staging
// origin is a one-line addition rather than a re-architecture. Exported so
// lib/core/doctor/class-m-brain-smoke.cjs can key its per-origin node floor
// on this SAME set (plan 339-12), rather than minting a second copy of the
// origin list.
const THEO_ORIGINS = Object.freeze(['https://theo-mcp.onrender.com']);

// Selects the alias table by the resolved origin (BRAIN_URL, the same
// module-scope const getBrainUrl() reads). Anything not in THEO_ORIGINS
// gets the incumbent vocabulary -- the correct default while line 24 names
// the incumbent, and the conservative default afterwards for any origin
// this set does not yet name.
function _brainProblemTypeAliases() {
  return THEO_ORIGINS.indexOf(BRAIN_URL) !== -1
    ? BRAIN_PROBLEM_TYPE_ALIASES_THEO
    : BRAIN_PROBLEM_TYPE_ALIASES_INCUMBENT;
}

/**
 * _normalizeBrainProblemType(raw) -> canonical string | null
 * null when raw is not a string, is empty after trim, or fails the
 * PROBLEM_TYPE_HANDLE_RE shape gate above. A known local slug (matched
 * case-insensitively on the trimmed token) projects to its Brain canonical
 * name; anything else well-shaped passes through unchanged for the Brain to
 * rule on honestly.
 * @param {*} raw
 * @returns {string|null}
 */
function _normalizeBrainProblemType(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (trimmed.length === 0) return null;
  if (!PROBLEM_TYPE_HANDLE_RE.test(trimmed)) return null;
  const lc = trimmed.toLowerCase();
  const table = _brainProblemTypeAliases();
  if (Object.prototype.hasOwnProperty.call(table, lc)) {
    return table[lc];
  }
  return trimmed;
}

/**
 * Loop-contract `recommend_chain` tool. A straight sibling of
 * feedsIntoChains() above: ZERO result reshaping, so sentinels
 * (tier_denied) and the transport-null pass through untouched
 * (247-02 convention) -- match its behavior byte-for-byte except for the
 * pre-wire shape gate this tool needs and the sibling above does not.
 *
 * Live output shape (verified live 2026-08-19 AND now contractually pinned):
 *   { tool, backend, grounded, problem_type, seed_candidates,
 *     chain: [{ step, framework, pagerank, edge_confidence, commands }],
 *     note, execution_hint }
 * The Brain team froze recommend_chain as a v1 ADDITIVE-ONLY contract in
 * their own repo (ProblemsWorthSolving-Brain, docs/RECOMMEND-CHAIN-
 * CONTRACT.md, commit 721d8e1): under v1 these keys may gain siblings but
 * will not be renamed or removed, and an unknown problem type is GUARANTEED
 * to come back as { grounded: false, chain: [] } rather than an error or a
 * throw. This wrapper does not depend on any of that shape -- it is a pure
 * pass-through -- so a v2 or an out-of-contract change degrades at the
 * consumer (lib/brain/chain-recommender.cjs), never here.
 *
 * Plan 392-12 (392-SC4): `opts.shape`, a shape packet the one builder made,
 * rides as `{problem_type: shape.problem_type, max_steps, shape}` when it
 * validates AND the Brain advertises the field on recommend_chain
 * (brainAcceptsShape, or MINDRIAN_BRAIN_SHAPE=1). The type sent is the
 * shape's own, verbatim, so Theo's type-conflict refusal never fires; the
 * caller (`_composeTheoAsk`) already made `problemType` equal to it. Without
 * a shape, or against a Brain that does not advertise it, the wire is
 * today's `{problem_type, max_steps}`, byte for byte.
 *
 * Quick 261220-ewe (B1): with `opts.jobScope`, the scoped wire now carries a
 * top-level `job_id` (the pinned job, one string) before the nest:
 * `{problem_type, max_steps, job_id, nest}`. callTool mints both, and only
 * after the scope gates (channel, room, pin, verified destination); this
 * wrapper never builds either. A job_id refusal from Theo gets one retry
 * without job_id (callTool, reason job_id_refused:<code>).
 *
 * @param {string} problemType
 * @param {number} [maxSteps]
 * @param {{shape?: object}} [opts]
 * @returns {Promise<object|null>}
 */
async function recommendChain(problemType, maxSteps, opts) {
  const normalized = _normalizeBrainProblemType(problemType);
  if (normalized === null) {
    // Shape gate failed: refuse locally, zero network. T-c8j-01 mitigation.
    return { error: 'invalid_problem_type', tool: 'recommend_chain' };
  }
  const steps = Number.isInteger(maxSteps) && maxSteps >= 1 && maxSteps <= 6 ? maxSteps : 6;
  const shape = (opts && opts.shape && typeof opts.shape === 'object') ? opts.shape : null;
  // Plan 412-11 (design 5.2): opts.jobScope and opts.onScope pass to callTool
  // unchanged. recommendChain never builds a nest block; callTool mints it
  // and drops the shape. Without them the call has no third argument, as before.
  const callOpts = (opts && (opts.jobScope !== undefined || opts.onScope !== undefined))
    ? { jobScope: opts.jobScope, onScope: opts.onScope }
    : undefined;
  if (shape) {
    const v = _validateShapeLazy(shape);
    if (v && v.ok === true && _shapeOverride() !== false && (await brainAcceptsShape('recommend_chain'))) {
      return callTool('recommend_chain', { problem_type: shape.problem_type, max_steps: steps, shape: shape }, callOpts);
    }
  }
  return callTool('recommend_chain', { problem_type: normalized, max_steps: steps }, callOpts);
}

// Phase 252-01 (SWEEP-01, guard sweep) -- the local fallback-chain functions
// (getFrameworkChain and its sibling) DELETED here. They served hardcoded,
// non-graph-grounded persona chains -- the counterfeit core the 250-01 doctrine kill
// list (site #11) marked but deferred flipping. Live grep at 252 execution
// time confirmed zero CJS consumers outside this file; their only consumer
// was the conversation-mode SKILL instruction (skills/conversation-mode/
// SKILL.md), rewritten in this same task to follow the refusal rail instead
// of calling either function. The 247-02 do-not-widen note on the null
// branch (`callTool()`'s transport-failure contract) is untouched -- this
// deletion removes a local fallback CHAIN, not the null contract.

// ============================================================================
// Phase 110-03: Brain Context Packet wire enforcement (Canon Part 8 + Part 9).
// ============================================================================
//
// sendPacket(packet, opts) is the SOLE typed-packet wire path. It runs:
//   (1) D-08 layer-3 origin allowlist (the belt to the schema's suspenders --
//       a caller who bypassed ajv still gets caught here).
//   (2) Unknown-job guard against the closed D-02 vocabulary (12 jobs).
//   (3) ajv in-validation (reject hard: throw + log brain_packet_rejected).
//   (4) POST tools/call name:'brain_packet' via the existing callTool transport
//       (degrade soft when the tool is absent: { advice:null, reason:
//       'brain_packet_tool_absent' }; on transport error: { advice:null,
//       reason: 'brain_unreachable' }). Never throws on Brain-side problems.
//   (5) ajv out-validation (reject hard, degrade soft: log
//       brain_response_rejected + return { advice:null, reason:
//       'response_schema_invalid' }). Never throws, never partial-ingests.
//   (6) Returns the validated out payload on success.
//
// ajv@8.18.0 is transitive via @modelcontextprotocol/sdk -- do NOT add it to
// package.json (CLAUDE.md "What NOT to Use"). strict:false at runtime; the
// strict:true build gate lives in scripts/build-brain-packet-schema.cjs. The
// schema is draft 2020-12, so Ajv2020 is required (ajv/dist/2020).
//
// SHIPPED_JOBS is the D-02 closed vocabulary (locked in 110-CONTEXT D-02).

let _Ajv2020Class = null;

const _BRAIN_PACKET_SCHEMA_PATH = process.env.MINDRIAN_BRAIN_PACKET_SCHEMA
  || path.join(__dirname, '..', '..', 'data', 'brain-packet-schema.json');

const SHIPPED_JOBS = new Set([
  'select_methodology',
  'suggest_next_move',
  'detect_contradiction',
  'summarize_neighborhood',
  'classify_room_budding',
  'rank_assumptions',
  'generate_feynman_explanation',
  'strengthen_minto',
  'prepare_investor_brief',
  'opportunity_react',
  'opportunity_reflect',
  'opportunity_rank',
]);

let _ajv = null;
let _schemaRaw = null;
const _jobValidators = new Map(); // job -> { in: fn, out: fn }

/**
 * Lazily compile the brain-packet schema. Reads data/brain-packet-schema.json
 * (or process.env.MINDRIAN_BRAIN_PACKET_SCHEMA, the test seam set up by 110-01)
 * once at first use; subsequent calls reuse the in-memory Ajv instance.
 *
 * NOTE on the schema's pointer shape: the 110-01 schema's per-job $defs are
 * { in: {...}, out: {...} } -- NOT { properties: { in, out } }. So the JSON
 * pointer for a job half is #/$defs/<job>/<half>, not the planner's interfaces
 * sketch shape #/$defs/<job>/properties/<half>. Compiled wrappers carry the
 * root's $defs inline because ajv 8.x cannot resolve a deep JSON pointer into
 * a schema indexed only by its absolute $id (a known ajv@8 quirk -- the build
 * script in scripts/build-brain-packet-schema.cjs validates the root by
 * compiling it directly with the same Ajv2020 class, loaded here on first use).
 */
function _ensureSchema() {
  if (_ajv) return;
  _schemaRaw = JSON.parse(fs.readFileSync(_BRAIN_PACKET_SCHEMA_PATH, 'utf8'));
  if (!_Ajv2020Class) {
    const ajvModule = require('ajv/dist/2020');
    _Ajv2020Class = ajvModule.default || ajvModule;
  }
  _ajv = new _Ajv2020Class({ allErrors: true, strict: false });
  // Pre-add the root so cross-refs (FocusNode, Origin, BankedOpportunities,
  // BrainResponse, etc.) resolve when sub-schemas reference them. Wrapper
  // schemas below carry $defs inline as a defensive duplicate.
  _ajv.addSchema(_schemaRaw);
}

/**
 * Return the memoized in/out validator for a given (job, half). Half is
 * 'in' or 'out'. Compiles on first use.
 *
 * @param {string} job  - D-02 jobname (must be in SHIPPED_JOBS).
 * @param {'in'|'out'} half
 * @returns {Function} a compiled ajv validator function.
 */
function _validatorFor(job, half) {
  _ensureSchema();
  let pair = _jobValidators.get(job);
  if (!pair) { pair = {}; _jobValidators.set(job, pair); }
  if (!pair[half]) {
    pair[half] = _ajv.compile({
      $id: 'urn:mindrian:brain-packet:' + job + ':' + half,
      $ref: '#/$defs/' + job + '/' + half,
      $defs: _schemaRaw.$defs,
    });
  }
  return pair[half];
}

/**
 * Reset the lazy schema state. Test hook only -- NOT part of the public API.
 * Used by 110-05 (the per-job validation suite) and 110-04 (the pre-commit
 * tripwire) to swap the schema seam (MINDRIAN_BRAIN_PACKET_SCHEMA) and re-run.
 */
function _resetSchema() {
  _ajv = null;
  _schemaRaw = null;
  _jobValidators.clear();
}

/**
 * Best-effort memory_event log. Skips silently if opts.db is absent OR if the
 * navigation re-export throws (Brain telemetry should never break a Brain call).
 *
 * @param {object} db        - SQLite db handle from openRoomDb (or undefined).
 * @param {string} eventType - one of 'brain_packet_rejected' /
 *                             'brain_response_rejected' / 'brain_legacy_path_used'
 *                             (Phase 110-02 added these to EVENT_TYPES).
 * @param {object} payload   - { job, errors, source_path, ... } scalars only.
 */
function _logEventBestEffort(db, eventType, payload) {
  if (!db) return;
  try {
    // Lazy-require to avoid a circular load between brain-client.cjs and
    // navigation.cjs (navigation.cjs does NOT require brain-client.cjs today,
    // but this stays robust if a future closure of the loop ever happens).
    require('./navigation.cjs').logMemoryEvent(db, eventType, payload || {});
  } catch (_e) { /* best-effort */ }
}

/**
 * Detect a "Brain doesn't recognize this tool" error in the callTool result.
 * Per the callTool JSDoc around line ~329, the result on a server-side error
 * is shaped { text: 'Error: ...' } (Cypher errors pass through the same way).
 * A missing brain_packet tool will show up as -32602 / 'unknown tool' / 'No
 * such tool' / a 404-ish marker. Be liberal: D-04 says "degrade gracefully
 * when the Brain doesn't recognize the contract."
 *
 * @param {*} result
 * @returns {boolean}
 */
function _looksLikeUnknownToolError(result) {
  if (!result) return false;
  let t = '';
  if (typeof result === 'string') t = result;
  else if (typeof result === 'object') t = result.text || result.error || JSON.stringify(result);
  const s = String(t).toLowerCase();
  return s.includes('unknown tool')
    || s.includes('no such tool')
    || s.includes('method not found')
    || s.includes('-32602')
    || (s.includes('brain_packet') && (s.includes('not') || s.includes('unknown')))
    || s.includes('tool not found');
}

/**
 * Unwrap the callTool result to the Brain response object the schema wants to
 * validate. callTool returns:
 *   - an array (the tools/call content array on a successful brain_query-style
 *     parsed result),
 *   - or a parsed object (when content[0] is text and parses as JSON),
 *   - or { text: '...' } (text content that did not parse as JSON, or an error
 *     string),
 *   - or null (unreachable -- handled before this is called).
 *
 * For brain_packet specifically, the Brain side (when implemented) will return
 * a BrainResponse-shaped JSON object: { job_id, suggestions: [...] }. Older
 * test transports inject [{ type:'text', text: JSON.stringify(...) }] (the raw
 * MCP content array shape). Both shapes are unwrapped to the response object.
 *
 * @param {*} result
 * @returns {object}
 */
function _parseBrainResult(result) {
  if (Array.isArray(result)) {
    for (const item of result) {
      if (item && item.type === 'text' && typeof item.text === 'string') {
        try { return JSON.parse(item.text); } catch (_) { /* fall through */ }
      }
    }
    return { suggestions: [] };
  }
  if (result && typeof result === 'object') {
    // text-only error/string shape -- try to parse, else return { suggestions: [] }
    if (typeof result.text === 'string' && !result.job_id && !result.suggestions) {
      try { return JSON.parse(result.text); } catch (_) { return { suggestions: [] }; }
    }
    return result;
  }
  if (typeof result === 'string') {
    try { return JSON.parse(result); } catch (_) { return { suggestions: [] }; }
  }
  return { suggestions: [] };
}

// ----------------------------------------------------------------------------
// _warnLegacyOnce -- the D-10 dual-path deprecation guard.
//
// As of v1.13.0-beta.3 there is NO legacy free-form Brain *job* call site --
// new job-style work goes through sendPacket(). The guard ships now as a
// forward-looking contract: if a free-form job helper is ever added before
// v1.14.0, it MUST call _warnLegacyOnce() first; in v1.14.0 both the helper
// and this guard are deleted.
//
// query() / write() / search() / schema() / callTool() / ask() / stats() are
// NOT "legacy" -- raw-Cypher methodology lookups carry only generic handles
// (framework names, phase identifiers, problem-type enums) and are Part-8
// clean by construction; they are PERMANENT.
//
// Module-level flag idiom: a once-per-process warning flag.
// ----------------------------------------------------------------------------

let _legacyPathWarned = false;

function _warnLegacyOnce(db) {
  if (_legacyPathWarned) return;
  _legacyPathWarned = true;
  // eslint-disable-next-line no-console
  console.warn('[mindrian-os] legacy free-form Brain job call detected. '
    + 'Migrate to brain-client.sendPacket() -- the legacy job path is removed in v1.14.0.');
  _logEventBestEffort(db, 'brain_legacy_path_used', {
    source_path: 'system:brain-legacy',
  });
}

/**
 * Validate-then-route a Brain Context Packet. The ONLY door for typed Brain
 * job calls.
 *
 * Per CONTEXT D-07 "reject hard, degrade soft":
 *   - Bad in-packet (a programmer error in OUR code) -> throw.
 *   - Bad origin (D-08 layer 3) -> throw.
 *   - Unknown job -> throw.
 *   - Brain unreachable -> { advice: null, reason: 'brain_unreachable' } (no throw).
 *   - brain_packet tool absent on the Brain -> { advice: null, reason:
 *     'brain_packet_tool_absent' } (no throw, no log -- D-04 graceful degrade
 *     is NOT a bad-response situation; a half-trusted response IS one).
 *   - Bad out-response -> { advice: null, reason: 'response_schema_invalid' }
 *     + log brain_response_rejected. NEVER throws, NEVER partial-ingests.
 *
 * @param {object} packet - MUST come from lib/core/navigation.cjs::buildBrainPacket
 *                          (D-01 chokepoint; D-08 layer 2 enforces lexically;
 *                          D-08 layer 3 is the origin check below).
 * @param {object} [opts] - { db?, roomDir?, __transport? }
 *                          db        -> the SQLite handle for the memory_event log
 *                          roomDir   -> reserved for future use; not read today
 *                          __transport -> optional test seam: a function
 *                                         (toolName, args) => Promise<result> that
 *                                         replaces callTool (lets tests inject a
 *                                         fake without require.cache surgery)
 * @returns {Promise<object>} the validated Brain out on success; a no-advice
 *                            sentinel on a soft-degrade.
 * @throws on a bad in-packet, a bad origin (D-08 layer 3), or an unknown job.
 */
// PARKED (2026-07-30, Phase 239, BRAIN-03): ZERO production sendPacket(
// consumers. Census across lib/, scripts/, bin/, pipelines/: the only
// definition is this one; non-definition references are this file's own
// export/comments, tests/test-brain-packet-validation-per-job.cjs, and the
// D-08 layer-2 guard (scripts/check-schema-aliases.cjs --check-sendpacket).
// This reconciles two prior contradictory claims: navigation/packet.cjs:105
// ("zero production consumers today") was TRUE; test-150-brain-egress.cjs:12
// ("FIRST real sendPacket consumer") was FALSE and is corrected in this
// change. RULING: PARKED, not wired -- wiring it to a real job is net-new
// feature work, forbidden inside this remediation-only milestone (RESEARCH.md
// A3, a navigator-equivalent ruling, cheap to overturn). CONSEQUENCE: the
// PB8-10 belt below (step 3.5) is correct code on an unreached path -- do NOT
// count it as live Part 8 coverage; the live in-process coverage is sibling
// plan 239-05's raw-field guard in hatAwareRecommend()/suggestValidationSteps().
// RE-OPEN CONDITION: the first real caller. Caught by the D-08 layer-2
// pre-commit guard (requires a preceding buildBrainPacket() call) and by
// tests/test-239-sendpacket-parked.cjs LEG 1's census. See also the matching
// ADR amendment in docs/architecture/SUBSTRATE-CONTRACT.md (Phase 239-06).
async function sendPacket(packet, opts) {
  const o = opts || {};

  // (1) D-08 layer 3 -- the belt to the schema's suspenders. Runs FIRST so a
  //     caller who bypassed ajv still gets caught.
  if (!packet || typeof packet.origin !== 'string') {
    throw new Error('brain packet missing origin (D-08): packets must come from buildBrainPacket');
  }
  if (packet.origin === 'test_fixture' && process.env.MINDRIAN_TEST_MODE !== '1') {
    throw new Error('brain packet origin "test_fixture" only valid when MINDRIAN_TEST_MODE=1');
  }
  if (packet.origin !== 'navigation_api' && packet.origin !== 'test_fixture') {
    throw new Error('brain packet origin "' + packet.origin
      + '" not in the closed allowlist (D-08): navigation_api | test_fixture');
  }

  // (2) Unknown-job guard.
  if (!SHIPPED_JOBS.has(packet.job)) {
    throw new Error('brain packet: unknown job "' + packet.job
      + '" (not in the D-02 closed vocabulary)');
  }

  // (3) in-validation -- reject hard.
  const inFn = _validatorFor(packet.job, 'in');
  if (!inFn(packet)) {
    // Pitfall 1: snapshot errors immediately -- validate.errors is overwritten
    // on every subsequent validate() call.
    const errsSnapshot = (inFn.errors || []).slice();
    const errStr = errsSnapshot
      .map(function (e) { return (e.instancePath || '(root)') + ' ' + (e.message || ''); })
      .join('; ');
    _logEventBestEffort(o.db, 'brain_packet_rejected', {
      job: packet.job,
      errors: errsSnapshot.length,
      source_path: 'system:brain-packet',
    });
    throw new Error('brain packet rejected for job "' + packet.job + '": ' + errStr);
  }

  // (3.5) PB8-10 -- the in-sendPacket defense-in-depth belt. sendPacket is the
  //       SOLE typed-packet wire path; this is the last LOCAL check before the
  //       packet goes on the wire. It COMPLEMENTS the required PreToolUse hook
  //       (D-02, the primary), never replaces it. Runs the pure LOCAL classifier
  //       (zero network, zero judge wire, D-01):
  //         - 'block' verdict -> refuse the send, returning the same soft-degrade
  //           sentinel the unreachable path uses; best-effort log brain_egress_blocked.
  //         - 'ambiguous' verdict -> belt posture: the hook is the gate, so do NOT
  //           double-prompt; best-effort log brain_egress_ambiguous and allow through
  //           (refused when strict mode is on, quick 261223-5bs).
  //       The whole belt is wrapped so a belt-INTERNAL error degrades to the
  //       existing behavior (the hook remains the primary). It NEVER throws and
  //       NEVER opens a Brain wire to judge.
  try {
    const _guard = require('./part8-egress-guard.cjs');
    const _verdict = _guard.classify(packet, { toolName: 'brain_packet' });
    if (_verdict && _verdict.verdict === 'block') {
      _logEventBestEffort(o.db, 'brain_egress_blocked', {
        egress_class: _verdict.class || 'content_set',
        verdict: 'block',
        count: 1,
        created_by: 'system',
        source_path: 'system:brain-packet',
      });
      // Quick 261215-q02: the one switch decides; log-only sends on.
      if (_part8Disposition(
        { tool: 'brain_packet', egress_class: _verdict.class || 'content_set', token_class: _verdict.token_class || null },
        'packet',
        'block'
      ).refuse) return { advice: null, reason: 'egress_blocked' };
    }
    if (_verdict && _verdict.verdict === 'ambiguous') {
      _logEventBestEffort(o.db, 'brain_egress_ambiguous', {
        egress_class: _verdict.class || 'unknown',
        verdict: 'ambiguous',
        count: 1,
        created_by: 'system',
        source_path: 'system:brain-packet',
      });
      // belt posture: allow the hook to have been the gate; do not double-prompt.
      // Quick 261223-5bs (owner ruling 2026-12-23): strict mode stops it here.
      if (strictSetting.strictMode() && _part8Disposition(
        { tool: 'brain_packet', egress_class: _verdict.class || 'unknown', token_class: null }, 'packet', 'ambiguous'
      ).refuse) return { advice: null, reason: 'egress_blocked' };
    }
  } catch (_e) {
    // belt-internal error degrades to existing behavior (the hook is the primary, D-02).
  }

  // (4) Build the wire envelope + POST. Reuse callTool's transport (it does
  //     tools/call over Streamable HTTP + SSE-parse). Tests can inject a fake
  //     via opts.__transport.
  const transport = (typeof o.__transport === 'function') ? o.__transport : callTool;
  let result;
  try {
    result = await transport('brain_packet', { packet: packet });
  } catch (_e) {
    // Network / transport error: treat like the Brain being unreachable.
    // No log -- it is not a leak, and not a contract violation either.
    return { advice: null, reason: 'brain_unreachable' };
  }
  if (result == null) {
    // callTool returns null when the transport failed or when the HTTP layer
    // returned a non-ok status -- functionally the same as "Brain unreachable".
    return { advice: null, reason: 'brain_unreachable' };
  }
  if (_looksLikeUnknownToolError(result)) {
    // The live Brain has no brain_packet tool yet (D-04 generalized).
    // Degrade soft, NO brain_response_rejected log -- this is NOT a bad
    // response; it is the absence of a contract handler.
    return { advice: null, reason: 'brain_packet_tool_absent' };
  }

  // (5) out-validation -- reject hard but degrade soft.
  const parsed = _parseBrainResult(result);
  const outFn = _validatorFor(packet.job, 'out');
  if (!outFn(parsed)) {
    const errsSnapshot = (outFn.errors || []).slice();
    _logEventBestEffort(o.db, 'brain_response_rejected', {
      job: packet.job,
      errors: errsSnapshot.length,
      source_path: 'system:brain-packet',
    });
    // NEVER throw on a bad response; NEVER partial-ingest.
    return { advice: null, reason: 'response_schema_invalid' };
  }

  // (6) Success -- the caller gets a known-good shape (typically then calls
  //     navigation.storeBrainSuggestions).
  return parsed;
}

module.exports = {
  _copyCandidateKeysForTest: _copyCandidateKeys,
  // Plan 392-05 (bypass 6): test seam for tests/test-396-bypass-6-depth-fails-closed.cjs.
  _carriesEdgeOrBody,
  _lexiconMatchFields,
  _describeLexiconMatch,
  // QA-02 Q-03: test seam for the typed egress sentinel.
  _egressBlockedSentinel,
  isAvailable,
  ensureAvailable,
  callTool,
  needTextCall,
  query,
  write,
  search,
  smartSearch,
  ask,
  askOp,
  // Quick 260910-hni: the pure local rung heuristic ask()/_composeTheoAsk
  // uses to classify a question before the one recommend_chain wire call.
  // A NAMED export per the locked design, not a _test-only member.
  _inferRungFromQuestion,
  // 354-09 (THEO-01): the closed rung enum ask()'s opts.problem_type and
  // _composeTheoAsk's opts.rung are validated against.
  THEO_RUNG_SET,
  schema,
  stats,
  getBrainUrl,
  // Phase 412 plan 05: the verified Theo destination (callTool does not use it yet; plan 11).
  HOSTED_THEO_ORIGIN,
  destinationVerdict,
  _destinationCheckCached,
  _resetDestinationForTest,
  // Phase 339 (FLIP-02): the set of Brain origins whose problem-type
  // vocabulary is Theo's. Exported so class-m-brain-smoke.cjs's per-origin
  // node floor (plan 339-12) keys on this SAME set rather than minting a
  // second copy.
  THEO_ORIGINS,
  enrichCausalEdges,
  hatAwareRecommend,
  suggestValidationSteps,
  // getFrameworkChain: DELETED (Phase 252-01, SWEEP-01) -- the counterfeit
  // hardcoded-chain fallback. Zero CJS consumers at deletion time.
  // Phase 247-02 (CONTRACT-01): loop-contract read wrappers. brain_stats is
  // the sixth loop tool and is already exported above as stats().
  normalizeFrameworkName,
  loopSearch,
  discoverStructure,
  // Phase 409 P3 (Theo readers): the four method readers and their cache seams.
  methodRecipe,
  methodBiases,
  methodClaims,
  vocabularySnapshot,
  _resetMethodCache,
  _methodCacheKey,
  _methodCacheKeys: function () { return Array.from(_methodCache.keys()); },
  _methodCacheStoreForTest: _methodCacheStore,
  orchestrationReadiness,
  feedsIntoChains,
  // Quick 260819-c8j (WS-C1): recommend_chain is the seventh loop-contract
  // read wrapper, a sibling of feedsIntoChains above.
  recommendChain,
  // Plan 392-12 (392-SC4): the capability probe for the shape field on the
  // wire (tools/list, cached per process; MINDRIAN_BRAIN_SHAPE override).
  brainAcceptsShape,
  // Phase 110-03 (Brain Context Packet Contract wire-level enforcement):
  // sendPacket is the SOLE typed-packet wire path; _warnLegacyOnce is the
  // forward-looking D-10 deprecation guard with no current call site.
  sendPacket,
  _warnLegacyOnce,
  // SEC-01/SEC-02 + CASCADE-06 test surface: not part of the public API.
  // See lib/memory/security-trifecta.test.cjs + brain-cache-lru.test.cjs.
  // Helpers are small and pure. sessionCache + _ensureSession + _hashKey +
  // SESSION_TTL_MS are exposed for Phase 87-07 cache-behavior tests.
  // Phase 110-03: ajv middleware test seam (_resetSchema clears the lazy
  //   ajv state so a test can swap MINDRIAN_BRAIN_PACKET_SCHEMA and re-run;
  //   _setLegacyWarned resets the once-per-session deprecation flag;
  //   _validatorFor / _parseBrainResult / _looksLikeUnknownToolError are
  //   the helpers Plan 110-05 covers in its per-job round-trip suite).
  _test: {
    sanitizeCypherInput,
    sessionCache,
    SESSION_TTL_MS,
    _hashKey,
    _ensureSession,
    _resetSchema,
    _validatorFor,
    _parseBrainResult,
    _looksLikeUnknownToolError,
    _ensureSchema,
    SHIPPED_JOBS,
    _setLegacyWarned: function (v) { _legacyPathWarned = !!v; },
    // Quick 260903-eit: reset seam for query()'s unrecognized-shape
    // warn-once flag, mirroring _setLegacyWarned above.
    _setQueryShapeWarned: function (v) { _queryShapeWarned = !!v; },
    // Phase 259 (TRUST-01) test surface: the pure 429 wait-schedule helpers,
    // so the exact D-01/D-02 schedule is unit-tested with zero sleeps.
    _parseRetryAfterMs,
    _rateLimitWaitMs,
    // Quick 260910-hni test surface: the composer's injectable deps seam
    // and the widened askOp recognizer, both offline-drivable with zero
    // network (see tests/test-339-theo-ask-compose.cjs).
    _composeTheoAsk,
    _attachFrameworkClaims,
    _projectFrameworkClaims,
    _normalizeAskOpResult,
    // Phase 392-10 (D-03, D-05) test surface: the documented confidence
    // blend and the coverage_label derivation (tests/test-396-compose-envelope.cjs).
    _blendConfidence,
    _coverageLabel,
    // Plan 392-12 test surface: clear the per-process shape probe cache so a
    // suite can switch the advertised schema (tests/test-396-wire-shape.cjs).
    _resetShapeProbe,
  },
};
