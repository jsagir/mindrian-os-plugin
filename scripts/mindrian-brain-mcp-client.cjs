#!/usr/bin/env node
'use strict';

/**
 * mindrian-brain MCP stdio shim (Phase 127, BRAIN-MCP-127-01)
 *
 * Local stdio MCP server that proxies the 6 canonical Brain tools to the
 * remote Render-hosted Brain via lib/core/brain-client.cjs. Bundled with the
 * plugin via .mcp.json so every new install gets mindrian-brain auto-loaded
 * with zero user wiring: Theo needs no credential, so there is nothing to
 * configure (quick 261005-l8g, SEED-119).
 *
 * Canon Part 7: ~85% reuse of brain-client.cjs -- this file is JUST a stdio
 * transport wrapper. It contains zero network code; every Brain payload is
 * constructed by brain-client.cjs (which inherits Phase 110 typed-packet
 * enforcement on its typed-job entry; this shim proxies the 6
 * tool-surface entry points which carry only generic methodology handles
 * per Canon Part 8).
 *
 * Canon Part 8: adversarial scan against this file's active code MUST return
 * zero matches for the network-surface token set (delegation property --
 * every network call lives in brain-client.cjs).
 *
 * Phase 267 Plan 05 (canary, MCPV2-11): migrated to the v2 SDK family --
 * McpServer from @modelcontextprotocol/server, served via serveStdio from
 * @modelcontextprotocol/server/stdio, which serves both the 2025-11-25 and
 * 2026-07-28 protocol eras from the same registered tool set with zero
 * per-era branching in this file. @modelcontextprotocol/sdk is no longer
 * required anywhere below.
 *
 * HARD RULE: no em-dashes anywhere in this file (hyphens only).
 */

const path = require('path');

// -- Dependency self-heal (Option D, debug session
// mcp-servers-cache-missing-node-modules). `claude plugin update` can land a
// fresh plugin cache with NO node_modules; on the first post-update session
// this MCP server may spawn before the SessionStart reconcile hook finishes its
// npm install. mcp-dep-heal.cjs + npm-install-lock.cjs are pure node-built-in
// modules (safe to require with node_modules absent). ensureDepsPresent runs a
// guarded one-shot `npm install` if node_modules is missing/incomplete BEFORE
// the SDK/zod requires below; requireWithHeal is the per-require backstop.
const { ensureDepsPresent, requireWithHeal, beginConnectPathBudget, connectPathRemainingMs } = require('../lib/core/mcp-dep-heal.cjs');
const { isMissingPackagesError, serveInstallResponderFor } = require('../lib/core/mcp-dep-heal.cjs');
const healLog = (msg) => { try { process.stderr.write(msg + '\n'); } catch (e) { /* swallow */ } };
// Phase 266 Plan 03 (MCPFIX-03): this process is answering a host that is
// already counting down a ~30-second connect timeout, so the heal is bounded
// to CONNECT_PATH_BUDGET_MS instead of the full hook-path budget.
//
// Phase 266 Plan 05 (MCPFIX-03 gap closure): arms ONE process-wide connect
// deadline at the earliest possible moment. Every connectPath:true heal call
// in this file (this ensureDepsPresent and the three requireWithHeal calls
// below) now spends from this ONE shrinking budget. Before Phase 266 Plan 05
// each of those four calls started its own fresh 15000ms clock, for a
// measured worst case of 60296ms, double the host's ~30000ms connect timeout
// the budget exists to respect.
beginConnectPathBudget();
const depHealOutcome = ensureDepsPresent({ log: healLog, connectPath: true });
if (depHealOutcome && depHealOutcome.ok === false) {
  healLog(
    '[mindrian-brain] dependency heal did not complete inside the connect budget (' +
      connectPathRemainingMs() + 'ms left); the requires below will propagate immediately rather than starting a new install'
  );
}

// -- Phase 369.1 plan 10 (D-04, D-14, decision 8): install-status responder.
// When the connect-path heal above did not finish (the detached installer is
// still running, npm is missing, or the install failed), this process does NOT
// fall through to the SDK requires below, which would throw and close the pipe
// inside the host's ~30 s connect window. On the stdio transport it serves
// lib/core/mcp-install-responder.cjs instead: a dependency-free JSON-RPC
// responder with exactly ONE tool (brain_install_status) that tells the truth about the
// install. It never registers a partial toolset (decision 8): the host sees
// either the full server or this one status tool, and the next session, with
// the packages in place, serves the full server. The shared connect budget
// above keeps the whole path inside the host's window. Only fs, path and
// built-in-only lib modules are touched before the return. The Brain connection is not touched: the responder has no network code, so room content never leaves this process (Canon Part 8).
if (depHealOutcome && depHealOutcome.ok === false) {
  if (serveInstallResponderFor('mindrian-brain', depHealOutcome, healLog)) return;
}

// 369.1-REVIEW CR-03: the connect-path heal never installs in-process; when the packages are
// not there in time the require throws and the shim answers in band instead of crashing.
let McpServer;
let serveStdio;
let z;
try {
  ({ McpServer } = requireWithHeal('@modelcontextprotocol/server', { log: healLog, connectPath: true }));
  ({ serveStdio } = requireWithHeal('@modelcontextprotocol/server/stdio', { log: healLog, connectPath: true }));
  ({ z } = requireWithHeal('zod', { log: healLog, connectPath: true }));
} catch (e) {
  if (isMissingPackagesError(e) &&
      serveInstallResponderFor('mindrian-brain', { reason: e.reason, startInstall: e.code === 'MODULE_NOT_FOUND' }, healLog)) return;
  throw e;
}

const brainClient = require('../lib/core/brain-client.cjs');
const { wrapDirective } = require('../lib/core/directive-envelope.cjs');
const { refusalResponse } = require('../lib/core/refusal-messaging.cjs');
// Plan 392-12 (392-SC3, Canon Part 8): the closed shape vocabulary for the
// strict brain_ask schema and the ONE builder. The lists are read once at
// start-up from data/brain-shape-vocabulary.json (schema_version 1; the same
// enums Theo seals on its side). This shim is not a hook, so the require is
// not on the hook cold-start path.
const shapePacket = require('../lib/core/brain-shape-packet.cjs');
const { resolveLexiconRoom } = require('../lib/core/part8-room-lexicon.cjs');
const SHAPE_VOCAB = shapePacket.loadVocabulary();

/**
 * sessionRoomShape() -> { shape: object|null, lexicon_scope: string }
 *
 * Plan 392-12 option (a): the shape is built in THIS process only when the
 * host exported CLAUDE_CODE_SESSION_ID (Claude Code CLI does, proven on
 * 2026-11-09 by /proc of the live shim processes, plan 392-11) AND that
 * session owns a bound room (resolveLexiconRoom status bound, lexicon_scope
 * session). Without a session id (Claude Desktop and Cowork export none and
 * run no plugin hook) no shape is built: the call goes bare and the Part 8
 * lexicon check inside brain-client runs against the machine-global active
 * room, which the envelope and the telemetry name as lexicon_scope
 * machine_global (today's behaviour on those two surfaces in this phase;
 * 392-SC5 is met on the CLI hook path; the mindrian-os server never builds
 * the shape in this phase). An unavailable room (corrupt binding, unreadable
 * room.db) builds nothing here and is blocked by brain-client's own gate
 * (room_check_unavailable) before any wire call.
 */
function sessionRoomShape() {
  const sessionId = (typeof process.env.CLAUDE_CODE_SESSION_ID === 'string' && process.env.CLAUDE_CODE_SESSION_ID.length > 0)
    ? process.env.CLAUDE_CODE_SESSION_ID
    : null;
  if (!sessionId) return { shape: null, lexicon_scope: 'machine_global' };
  let room = null;
  try {
    room = resolveLexiconRoom({ sessionId: sessionId, requireOwnership: true });
  } catch (_e) {
    room = null;
  }
  const scope = (room && room.lexicon_scope === 'machine_global') ? 'machine_global' : 'session';
  if (!room || room.status !== 'bound' || room.lexicon_scope !== 'session' || typeof room.roomDir !== 'string') {
    return { shape: null, lexicon_scope: scope };
  }
  try {
    const built = shapePacket.buildShapePacket({ roomDir: room.roomDir });
    const v = (built && built.shape) ? shapePacket.validateShapePacket(built.shape) : null;
    return { shape: (v && v.ok === true) ? built.shape : null, lexicon_scope: 'session', roomDir: room.roomDir };
  } catch (_e) {
    return { shape: null, lexicon_scope: 'session', roomDir: room.roomDir };
  }
}

// ---------------------------------------------------------------------------
// Phase 409 P5 (409-DESIGN.md r5, Sections 7, 11 and 12; branch Y): Theo's
// method material on brain_ask. The reader (lib/brain/method-context-reader.cjs)
// is loaded on first use, so the connect path does not pay for it.
//   - Auto path: when the composed chain is ok and no method_view is given, the
//     reader may attach method_context (the first framework of next_gate, its
//     pinned recipe step and its one warning). It attaches nothing when no part
//     is served, so the reply then stays byte-identical.
//   - method_view {name, depth}: read on this machine, started before ask() and
//     run in parallel with it; attached on every return branch, never null.
// Only pinned recipe ids and canonical framework names reach the wire (Part 8);
// method_view itself never leaves this machine (the guard strips it, Section 18).
// method_context is set last, so it is always the last key of the envelope.
// ---------------------------------------------------------------------------
let _methodReader = null;
function methodReader() {
  if (!_methodReader) _methodReader = require('../lib/brain/method-context-reader.cjs');
  return _methodReader;
}

function startMethodView(methodView, roomDir) {
  return Promise.resolve()
    .then(() => methodReader().methodContextForAsk({ envelope: null, roomDir: roomDir, methodView: methodView }))
    .catch(() => null);
}

async function attachMethodView(env, mvPromise, methodView) {
  let mc = await mvPromise;
  if (!mc) {
    try {
      mc = require('../lib/core/theo-method-context.cjs').buildMethodContext({
        view: methodView && methodView.depth === 'full' ? 'full' : 'next_step', status: 'unavailable', methodView: true,
      });
    } catch (_e) {
      mc = null;
    }
  }
  if (mc) env.method_context = mc;
  return env;
}

async function attachAuto(env, roomDir) {
  if (!env || !env.grounding || env.grounding.chain_status !== 'ok') return env;
  try {
    const mc = await methodReader().methodContextForAsk({ envelope: env, roomDir: roomDir });
    if (mc) env.method_context = mc;
  } catch (_e) {
    // The auto path never fails the reply: no key is set.
  }
  return env;
}

const pluginRoot = path.resolve(__dirname, '..');
const pluginMeta = require('../.claude-plugin/plugin.json');
const version = pluginMeta.version;

function asContent(obj) {
  return { content: [{ type: 'text', text: JSON.stringify(obj) }] };
}

// Phase 257 (D-03/D-05, LOCUS-01, Task 2) -- maps a raw brainClient result to
// a typed refusal on the two non-success shapes a raw-passthrough tool can
// see: `result == null` (the pre-existing transport-failure contract) and the
// Part 8 sentinel object `{error:'egress_blocked',...}` (a constitutional
// block, distinct from an outage). Zero shape definition lives here (Part 7)
// -- this helper only chooses WHICH chokepoint call to make, mirroring
// the refusal chokepoint's one-line delegation. Any other result
// (success payload, or a sentinel with a different .error) passes through
// unchanged, by identity.
function honestRefusal(result, toolName) {
  if (result == null) return refusalResponse('unreachable', { tool: toolName });
  if (result && typeof result === 'object' && result.error === 'egress_blocked') {
    return refusalResponse('egress_blocked', {
      tool: toolName,
      egress_class: result.egress_class,
      token_class: result.token_class || undefined,
      tripped_by: result.tripped_by,
      matched_kind: result.matched_kind,
      matched_token_count: result.matched_token_count,
      matched_count: result.matched_count,
      strict_mode: typeof result.strict_note === 'string',
    });
  }
  return result;
}

// Quick 261005-l8g (SEED-119): there is no availability gate in front of any
// tool below. Theo is called bare; the client carries no credential, so there
// is nothing to resolve or register before the first call. An outage is the
// client's null return, rendered here as the `unreachable` refusal.
const server = new McpServer({ name: 'mindrian-brain', version: version });

// ---------------------------------------------------------------------------
// Phase 257 Plan 08 (D-09, LOCUS-07) -- the undeclared-key smuggling gap.
// Provenance: the Theo consult's GUARD-01
// (/home/jsagi/Theo/src/mcp/register-content-tool.ts, a different repo, read
// only) measured that a plain zod raw-shape input schema silently ACCEPTS an
// undeclared key and drops it before the handler ever sees it -- a call
// carrying {question:'x', roomSecret:'LEAK'} succeeds, the handler receives
// only {question:'x'}, and nothing logs, rejects, or traces the extra field.
// A Part 8 violation the content classifier structurally cannot see, because
// classify() only ever inspects keys the schema declared.
//
// MEASURED THIS PHASE, on this repo's own installed pins (see
// tests/test-257-strict-input-shapes.cjs Arms Z1-Z3): the same gap exists
// here. A strict zod object shape closes it: safeParse rejects with an
// unrecognized_keys issue instead of silently dropping the field.
//
// MEASURED MECHANISM (Arm Z4, do not "simplify" this back to the OLD
// positional registration form). The SDK's positional tool-registration
// overload (name, description, schema, callback) detects its schema
// argument with isZodRawShapeCompat, which returns FALSE for a ZodObject
// instance (a ZodObject is a schema, not a raw shape) -- so passing a strict
// zod object positionally falls into the annotations branch and THROWS
// ("expected a Zod schema or ToolAnnotations, but received an unrecognized
// object"). The config-object registration overload used below (name,
// {description, inputSchema}, callback) routes inputSchema through
// getZodSchemaObject, which returns a ZodObject unchanged -- this is the
// only form that preserves strictness on the pinned SDK, which is why every
// registration in this file was migrated to it.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Phase 339, 2026-09-03 (D-13, PREP half). The plugin is between two Brain
// backends for the duration of the Theo cutover soak: the tool descriptions
// below no longer name a specific graph engine, embedding model, or auth
// tier, because any such claim is wrong on one side of the flip. Backend-
// agnostic wording is true on BOTH sides at every moment of the soak.
//
// What these edits deliberately do NOT change: tool NAMES (verify-release
// gate 19 checks these against every hooks.json Brain matcher and every
// agent allowed-tools entry -- renaming a tool would break that gate, a
// description edit cannot); and connector declarations (those live in
// markdown frontmatter, not in this CJS file, which is why neither
// build-connector-registry.cjs nor check-shape-declaration.cjs walks bin/).
// ---------------------------------------------------------------------------

// Quick 261220-ewe (B2, DEC-4): the brain_ask job_id input, built once here like
// lib/mcp/tools/sensors.cjs suggestNextJobIdSchema. The enum arm lists the
// pinned user job ids; the string arm keeps an unpinned value from failing the
// call (brainAskJobScope drops it). A plain optional string when the pin is
// empty or unreadable (z.enum needs members).
function brainAskJobIdSchema() {
  let ids = [];
  try {
    ids = Array.from(require('../lib/core/part8-egress-guard.cjs').pinnedNestEnums().user_job_ids).filter((v) => typeof v === 'string' && v.length > 0);
  } catch (_e) {
    ids = [];
  }
  const base = ids.length > 0 ? z.union([z.enum(ids), z.string()]) : z.string();
  return base.optional().describe('The job the person is doing in this turn, mapped by you from the 20 ids. Omit when unsure.');
}

// -- brain_ask: highest-level entry; wraps response in DirectiveEnvelope.
server.registerTool(
  'brain_ask',
  {
    description: 'Ask the remote teaching graph a natural-language methodology question. Routing happens server-side. Returns a DirectiveEnvelope whose directive and next_gate are composed from the graph-grounded rows behind the answer plus a recommended framework chain; grounding.rows names the rows the answer stands on, and an empty grounding.rows means thin footing, not a clean answer. Reach for this first for an open methodology question; use brain_search when you already know the topic and want matching nodes directly. The optional shape argument is a closed-vocabulary problem shape; the value you pass is ignored: the shape that leaves this machine is built from the room bound to this session, never from the model, and no shape leaves when no session owns a room (Canon Part 8). Optional method_view names a recipe title or a method name shown in an earlier method_context, to read that whole recipe or method; the name is matched on this machine, and only a pinned recipe id or a canonical method name is sent. Ask with a method name, a problem type or a few keywords. When no method name fits, ask one general job sentence in the third person, at most 30 words, for example: When a team sees a trend, it wants to push it to its extreme. Never write I, we, my, our, a name, a number or a place. A meaning pick or choice is a lead, not a verdict. framework_source meaning is a sure pick: run it now with method_view depth full. A recipe pick: offer it once, then read it with method_view by its recipe_id. If method_context is absent, call method_view depth full. A pick that is not sure: show its choices on one card, with none of these last. search_mode lexical: claim no meaning match. Never say a score or a rank. For did_you_mean say: No method has that name. Close in meaning: A, B.',
    inputSchema: z.strictObject({
      question: z.string().describe('A methodology question (generic framework handles only -- never user artifacts or personal data per Canon Part 8).'),
      // Plan 392-12: enum members only (z.enum of the vocabulary lists, no
      // regex: a \p{L} pattern broke the claude.ai validator in 2026-10).
      // Strict so an extra key or a non-member is refused with the field and
      // the accepted members; the handler ignores the value (see above).
      shape: z.strictObject({
        schema_version: z.literal(1),
        problem_type: z.enum(SHAPE_VOCAB.problem_type),
        stage: z.enum(SHAPE_VOCAB.stage),
        role: z.enum(SHAPE_VOCAB.role),
        domain_tag: z.enum(SHAPE_VOCAB.domain_tag),
        constraint_categories: z.array(z.enum(SHAPE_VOCAB.constraint_categories)).max(shapePacket.CONSTRAINT_CATEGORIES_MAX),
      }).optional().describe('Optional closed-vocabulary problem shape (schema_version 1). Ignored: the shape on the wire is built from the room bound to this session, never from the model.'),
      // Phase 409 P5 (branch Y): strict, two keys, no pin-built enum and no regex.
      method_view: z.strictObject({
        name: z.string().min(1).max(128),
        depth: z.enum(['next_step', 'full']),
      }).optional(),
      // Quick 261220-ewe (B2): optional, the same input as suggest_next job_id.
      job_id: brainAskJobIdSchema(),
    }),
  },
  async ({ question, shape, method_view, job_id }) => {
    // Plan 392-12 (T-392-34): the model-supplied shape is ignored. The shape
    // on the wire is the room-built packet of this session's bound room, or
    // none (bare call) when no session id owns a room.
    const roomShape = sessionRoomShape();
    const roomDir = typeof roomShape.roomDir === 'string' ? roomShape.roomDir : null;
    // Phase 409 P5: the method_view read starts before ask() and runs beside it.
    const mvPromise = method_view !== undefined ? startMethodView(method_view, roomDir) : null;
    const finish = async (env) => asContent(mvPromise ? await attachMethodView(env, mvPromise, method_view) : await attachAuto(env, roomDir));
    // Phase 411 (design 4.3): the person's own ask opts in to the meaning directive (local only, never sent).
    const askOpts = Object.assign(roomShape.shape ? { shape: roomShape.shape } : {}, { meaningDirective: true });
    // Quick 261220-ewe (B2, Part 8): job_id is a closed handle (1 of the 20 job
    // ids). It never goes to Theo's brain_ask; it reaches recommend_chain only
    // through the callTool scope gates (channel, room, pin, verified
    // destination). Without a job the ask options stay exactly as before.
    try {
      const sessionId = (typeof process.env.CLAUDE_CODE_SESSION_ID === 'string' && process.env.CLAUDE_CODE_SESSION_ID.length > 0)
        ? process.env.CLAUDE_CODE_SESSION_ID
        : null;
      const js = require('../lib/core/feyminto/theo-ask.cjs').brainAskJobScope({ chatJobId: job_id, sessionId: sessionId, roomDir: roomDir });
      if (js && js.job_id !== null) askOpts.jobScope = { job_id: js.job_id, job_source: js.job_source };
    } catch (_e) { /* no job scope: the recommend call goes as before */ }
    const raw = await brainClient.ask(question, askOpts);
    if (raw == null) {
      // Phase 250-01 (HONEST-01): a transport failure is an honest
      // `unreachable` refusal -- wrap refusalResponse('unreachable', ...) in
      // the wrapDirective envelope mechanism via its typed-directive
      // pass-through, so the envelope carries kind='unreachable' and an
      // honest reason.
      const refusal = refusalResponse('unreachable', { tool: 'brain_ask' });
      return finish(wrapDirective({
        directive: { guided: { questions: [], framework: null, stage: 'tier_0_' + refusal.kind } },
        next_gate: { sub_shape: 'F.1', options: refusal.next_moves.slice() },
        refusal: refusal,
      }, { brain_unreachable: true, command_context: 'brain_ask' }));
    }
    // Phase 257 (D-03, LOCUS-01, G1) -- THE MEASURED DEFECT. brainClient.ask()
    // can also resolve to the Part 8 sentinel OBJECT
    // {error:'egress_blocked', tool:'brain_ask', egress_class:...} -- which is
    // NOT null, so before this branch existed control fell all the way through
    // to `wrapDirective(raw, signals)` below and rendered a well-formed EMPTY
    // DirectiveEnvelope with no trace of the block: the words 'egress_blocked',
    // 'error' and 'content_set' appeared nowhere in what the model received.
    // The sentinel is deliberately an OBJECT rather than null
    // (lib/core/brain-client.cjs:576-580) precisely so a constitutional
    // refusal can never be confused with a transport outage -- this branch is
    // the honest-refusal idiom for that object, cloned from the `raw == null`
    // branch immediately above. CRITICAL: signals must NOT carry the
    // transport-outage flag the branch above sets -- that would re-create the
    // exact refusal-versus-outage conflation this branch exists to fix, one
    // layer up in the signals plane. Only `tool`, `egress_class`,
    // `token_class` and the 3 matched fields (a closed kind and integers) cross
    // into refusalResponse; the question text is never echoed.
    if (raw && typeof raw === 'object' && raw.error === 'egress_blocked') {
      const refusal = honestRefusal(raw, 'brain_ask');
      return finish(wrapDirective({
        directive: { guided: { questions: [], framework: null, stage: 'tier_0_' + refusal.kind } },
        next_gate: { sub_shape: 'F.1', options: refusal.next_moves.slice() },
        refusal: refusal,
      }, { command_context: 'brain_ask' }));
    }
    // Plan 392-12: say so when a model-supplied shape was ignored (a closed
    // boolean on the composed grounding, never the supplied value).
    if (shape !== undefined && raw && typeof raw === 'object' && raw.grounding && typeof raw.grounding === 'object') {
      raw.grounding.model_shape_ignored = true;
    }
    const signals = (raw && typeof raw === 'object' && raw.mode_signals) ? raw.mode_signals : {};
    return finish(wrapDirective(raw, signals));
  }
);

// -- brain_query: raw Cypher (generic methodology handles only).
// NOTE: strictness applies at the TOP level only, to reject undeclared
// sibling keys of cypher/params. `params` itself stays z.record(z.any()) --
// it is a Cypher binding map whose keys are legitimately arbitrary. Do NOT
// make params strict internally; that would break legitimate bindings.
server.registerTool(
  'brain_query',
  {
    description: 'Cypher query against the Brain teaching graph. Generic framework handles only (Canon Part 8). Returns { records: [...] } on success.',
    inputSchema: z.strictObject({
      cypher: z.string().describe('Cypher query string.'),
      params: z.record(z.any()).optional().describe('Optional binding map -- generic handles only.'),
    }),
  },
  async ({ cypher, params }) => {
    const r = await brainClient.query(cypher, params);
    // Phase 369.2 Plan 01 (CODE-07, J4, closes the 257 G2 gap): query() now
    // returns the egress_blocked sentinel on a Part 8 block (null stays the
    // transport-failure signal only), and honestRefusal() maps it, so a block
    // is reported as egress_blocked, never as unreachable.
    return asContent(honestRefusal(r, 'brain_query'));
  }
);

// -- brain_schema: cached 30 min in brain-client; passthrough here.
server.registerTool(
  'brain_schema',
  {
    description: 'Reports the teaching graph schema: labels, relationship types and property keys from the remote teaching graph. Memoized for 30 minutes.',
    inputSchema: z.strictObject({}),
  },
  async () => {
    const r = await brainClient.schema();
    return asContent(honestRefusal(r, 'brain_schema'));
  }
);

// -- brain_search: semantic via locally-embedded e5 vectors, with a graph
// fulltext fallback (smartSearch handles the fallback branch).
server.registerTool(
  'brain_search',
  {
    description: 'Semantic search over the teaching graph.',
    inputSchema: z.strictObject({
      query: z.string().describe('Search query (generic methodology language -- Canon Part 8).'),
      namespace: z.string().optional(),
      topK: z.number().int().min(1).max(50).optional(),
    }),
  },
  async ({ query, namespace, topK }) => {
    const r = await brainClient.smartSearch(query, { namespace: namespace, topK: topK });
    return asContent(honestRefusal(r, 'brain_search'));
  }
);

// -- brain_stats: operational stats passthrough.
server.registerTool(
  'brain_stats',
  {
    description: 'Reports teaching-graph size and coverage counts, plus last-update markers, from the remote teaching graph.',
    inputSchema: z.strictObject({}),
  },
  async () => {
    const r = await brainClient.stats();
    return asContent(honestRefusal(r, 'brain_stats'));
  }
);

// -- brain_write: admin-tier; not user-surfaced but proxied for parity.
server.registerTool(
  'brain_write',
  {
    description: 'Write Cypher to the Brain. The remote may refuse writes unconditionally. Generic methodology framework writes only (Canon Part 8).',
    inputSchema: z.strictObject({ cypher: z.string().describe('Cypher write query (generic methodology only).') }),
  },
  async ({ cypher }) => {
    const r = await brainClient.write(cypher);
    return asContent(honestRefusal(r, 'brain_write'));
  }
);

// Phase 267 Plan 05: kept for a future shutdown path (serveStdio's returned
// handle exposes close()); not yet wired to any signal handler here, matching
// this file's pre-migration behavior (no explicit close on SIGTERM either).
let stdioHandle = null;

async function main() {
  stdioHandle = serveStdio(() => server);
  process.stderr.write('[mindrian-brain] MCP server v' + version + ' started (stdio)\n');

  // Quick 260911-ddd (DDD-02): fire a content-free Brain pre-warm here,
  // never awaited and never referenced by any tool handler below. Tri-Polar
  // point: .mcp.json registers this shim with alwaysLoad: true, so it
  // starts on Claude Code CLI, Claude Desktop and Cowork alike -- this is
  // the one surface-neutral pre-warm point (brain-prewarm). The
  // scripts/session-start detached spawn is a CLI-only extra, never the
  // only path.
  try {
    const { prewarm } = require('../lib/core/brain-prewarm.cjs');
    prewarm().catch(() => {});
  } catch (_e) {
    // Pre-warm is best-effort; it must never block or fail shim startup.
  }
}

main().catch((err) => {
  process.stderr.write('[mindrian-brain] Fatal: ' + (err && err.message ? err.message : String(err)) + '\n');
  process.exit(1);
});
