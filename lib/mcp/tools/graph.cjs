'use strict';
// Phase 198-04 (SPEC-2, Task 3) -- graph_query / graph_write / memory_event.
//
// graph_query is a read-only wrap of navigation.getNeighborhood (Part 9
// chokepoint). graph_write and memory_event are WRITES: they route
// EXCLUSIVELY through navigation.writeEdge / navigation.logMemoryEvent --
// this module never opens the graph store directly, never requires a native
// database driver, and never mints a second SQL surface (Canon Part 9, R4).
// The ONLY door into the graph from this file is lib/core/navigation.cjs.
//
// D-07 (SUPERSEDED by Phase 234-05, D-05): graph_write / memory_event used to
// be gated at REGISTRATION time behind isMcpFirst(ctx.surface), so when the
// flag was off they were never offered to the client at all. That conflated
// two different concerns and produced RESEARCH.md's Gap D, the "silent one-way
// mirror": on a foreign MCP host the flag defaults off, so the product could
// read the room graph and never record into it, and the model could not even
// SEE that a write tool existed to ask for.
//
// The registration gate could not simply learn about the host, either. The MCP
// SDK only populates getClientVersion() AFTER the initialize handshake, while
// registration runs once inside createServer() before any client connects, on
// every transport this codebase runs. Registration-time host detection is
// structurally impossible, not merely inelegant.
//
// So the gate MOVED: registration is now unconditional (DISCOVERY), and each
// write handler evaluates isWritePathEnabled({surface, clientVersion}) as its
// FIRST statement (PERMISSION). A refused call returns an honest, actionable
// {ok:false, reason:'write_path_disabled', hint} rather than vanishing from
// the catalog. Governance stays server-side in the handler (D-04), which is
// the only enforcement point that holds on a host with no hook channel.
// graph_query is read-only and, as before, always registered.
//
// Phase 248-01 (CTX-01): per-session write-room resolution now goes through
// lib/mcp/session-room.cjs, the ONE shared MCP resolver. isMcpFirst is no
// longer imported here; the read path never consulted it directly, and the
// former resolveSessionRoomDir independent copy (which did) is retired.
//
// Canon Part 8: zero Brain/network tokens. Canon Part 9: every write goes
// through navigation.cjs; checkLostUpdate (the Phase 194 CAS reconcile guard)
// is reused, not re-invented, when a caller supplies a read_version.
//
// 2026-08-19 amendment (quick task 260819-bql): the registration-vs-permission
// split above still holds; only WHO lands on the permitted side of the
// PERMISSION check changed. Claude Code is now permitted by default (see
// isWritePathEnabled's case 2 in lib/mcp/mcp-first-flag.cjs), so
// writePathRefusal below now serves an unidentified/pre-initialize client and
// the other tier1 hosts (Grok Build, OpenCode), not Claude Code.

const { z } = require('zod');

const navigation = require('../../core/navigation.cjs');
const { resolveEffectiveSessionId } = require('../../core/session-binding.cjs');
const { isWritePathEnabled, writePathOffHint } = require('../mcp-first-flag.cjs');
const { readClientIdentity } = require('../surface-detect.cjs');
const { resolveSessionRoomDir, resolveMcpWriteRoom } = require('../session-room.cjs');

function textResponse(payload, isError) {
  const result = { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
  if (isError) result.isError = true;
  return result;
}

/**
 * Phase 234-05: the live client identity, read PER CALL. The MCP SDK only
 * populates getClientVersion() after the initialize handshake, so this is
 * undefined at registration time and populated by the time any handler runs.
 * Defensive: a server object without the accessor (a test double, an older
 * SDK) degrades to undefined, which floors to the conservative unknown/tier0
 * answer rather than throwing inside a tool call.
 *
 * Same independent-copy discipline as detectClientCapabilities in chain.cjs /
 * gate.cjs / sensors.cjs (tools/*.cjs stays a disjoint-file seam).
 *
 * @param {object} server - the McpServer passed into register()
 * @returns {{name?: string, version?: string}|undefined}
 */
function currentClientVersion(server, extra) {
  // quick 261026-s8c item 5: one shared reader (client identity from the
  // initialize handshake first, the request envelope second).
  return readClientIdentity(server, extra).clientVersion;
}

/**
 * Phase 234-05 (D-04, D-05): the per-call write gate. Returns null when the
 * call may proceed, or the honest refusal payload when it may not.
 *
 * This is the SERVER-SIDE enforcement point D-04 requires -- no client hook is
 * involved, so it holds identically on a host that has no hook channel at all.
 * The refusal is informative and actionable (T-234-09): the tool is still
 * listed in tools/list, and the caller is told exactly what would enable it.
 *
 * @param {object} server - the McpServer passed into register()
 * @param {{surface?: string}} ctx
 * @returns {object|null}
 */
function writePathRefusal(server, ctx, extra) {
  const clientVersion = currentClientVersion(server, extra);
  if (isWritePathEnabled({ surface: ctx && ctx.surface, clientVersion: clientVersion })) return null;
  return textResponse({
    ok: false,
    reason: 'write_path_disabled',
    hint: writePathOffHint({ surface: ctx && ctx.surface, clientVersion: clientVersion }),
  }, true);
}

/**
 * graph_query: read-only neighborhood retrieval through the navigation
 * chokepoint. Resolves the focus node from an explicit nodeId, or from the
 * session's active focus (navigation.getActiveFocus) when nodeId is absent.
 *
 * @param {object} db - a caller-owned graph-store handle (navigation.openRoomDbForCaller)
 * @param {{nodeId?: string, sessionId?: string, maxDepth?: number, topK?: number}} params
 */
async function graphQuery(db, params) {
  const p = params || {};
  let focusNodeId = typeof p.nodeId === 'string' && p.nodeId ? p.nodeId : null;
  if (!focusNodeId && p.sessionId) {
    try {
      const focus = navigation.getActiveFocus(db, p.sessionId);
      focusNodeId = focus && focus.focusNodeId ? focus.focusNodeId : null;
    } catch (_e) {
      focusNodeId = null;
    }
  }
  if (!focusNodeId) {
    return { ok: true, results: [], note: 'No focus node. Pass node_id, or set a session focus first.' };
  }
  const results = navigation.getNeighborhood(db, focusNodeId, {
    maxDepth: p.maxDepth,
    topK: p.topK,
  });
  return { ok: true, focus_node_id: focusNodeId, results };
}

/**
 * graph_write: typed edge write through navigation.writeEdge (the ONLY door).
 * When params.readVersion is supplied, reuses navigation.checkLostUpdate (the
 * Phase 194 CAS reconcile guard) against params.sourceId before writing -- a
 * lost update is rejected as a conflict instead of silently clobbering.
 *
 * @param {object} db - a caller-owned graph-store handle
 * @param {{sourceId: string, targetId: string, edgeType: string, properties?: object, readVersion?: number|null}} params
 */
async function graphWrite(db, params) {
  const p = params || {};
  if (p.readVersion !== undefined && p.readVersion !== null && p.sourceId) {
    const cas = navigation.checkLostUpdate(db, p.sourceId, p.readVersion);
    if (cas.conflict) {
      return { ok: false, reason: 'lost_update_conflict', current_version: cas.currentVersion };
    }
  }
  return navigation.writeEdge(db, {
    source_id: p.sourceId,
    target_id: p.targetId,
    edge_type: p.edgeType,
    properties: p.properties,
  });
}

// Phase 407 (design section 0 and 4.6, task T3): the commit door trusts rows with
// these keys; only server code writes them, never an MCP client; other local
// writers stay a stated residual.
// Phase 408 (CTO-12, CTO-13): the opportunity filing script trusts the raise record of
// its own cards and its consumed marker; reserving the prefixes stops a forged row over
// MCP only; a local writer with a shell remains a stated residual (CTO-3); gate_closed:
// is not reserved.
const RESERVED_DEDUPE_PREFIXES = Object.freeze([
  'gate_answer:', 'decision_audit:', 'decision_audit_override:', 'gate_raised:', 'opportunity_pyramid_filed:',
]);

/** The reserved prefix that `key` starts with, or null. */
function reservedDedupePrefix(key) {
  if (typeof key !== 'string') return null;
  for (const prefix of RESERVED_DEDUPE_PREFIXES) {
    if (key.startsWith(prefix)) return prefix;
  }
  return null;
}

/**
 * memory_event: append-only observation log through navigation.logMemoryEvent
 * (the ONLY door). Always logs event_type 'mcp_client_event_logged' (the
 * generic external-client bucket, Task 3 additive EVENT_TYPES extension) --
 * an MCP client never gets to pick an internal-semantics event type.
 *
 * @param {object} db - a caller-owned graph-store handle
 * @param {{label: string, payload?: object, dedupeKey?: string}} params
 */
async function memoryEvent(db, params) {
  const p = params || {};
  const body = Object.assign({}, (p.payload && typeof p.payload === 'object') ? p.payload : {}, {
    label: p.label,
  });
  if (typeof p.dedupeKey === 'string' && p.dedupeKey.length > 0) {
    body.dedupe_key = p.dedupeKey;
  }
  // Phase 407 (T3): checked after body is built, so a key that arrives inside
  // payload.dedupe_key is seen too. A pure string check; the db handle is not touched.
  const reserved = reservedDedupePrefix(body.dedupe_key);
  if (reserved !== null) {
    return { ok: false, reason: 'reserved_dedupe_key', prefix: reserved };
  }
  return navigation.logMemoryEvent(db, 'mcp_client_event_logged', body);
}

function register(server, ctx) {
  // graph_query -- read-only, registered unconditionally.
  server.registerTool(
    'graph_query',
    {
      title: 'Graph Query',
      description: "Read-only graph neighborhood query through the navigation.cjs chokepoint. Resolves the focus node from node_id, or from this session's active focus when node_id is absent.",
      inputSchema: z.object({
        node_id: z.string().min(1).optional()
          .describe('Explicit focus node id. Defaults to this session\'s active focus when absent.'),
        max_depth: z.number().int().min(1).max(5).optional()
          .describe('Max graph traversal depth (default 2).'),
        top_k: z.number().int().min(1).max(100).optional()
          .describe('Max results returned (default 20).'),
      }),
    },
    async ({ node_id, max_depth, top_k }, extra) => {
      const sessionId = resolveEffectiveSessionId(undefined, extra);
      const roomDir = resolveSessionRoomDir(sessionId, ctx);
      const db = navigation.openRoomDbForCaller(roomDir);
      if (!db) {
        return textResponse({ ok: false, reason: 'no_room_db', room_dir: roomDir });
      }
      try {
        const result = await graphQuery(db, { nodeId: node_id, sessionId, maxDepth: max_depth, topK: top_k });
        return textResponse(result);
      } finally {
        navigation.closeRoomDbForCaller(db);
      }
    }
  );

  // graph_write / memory_event -- WRITES. Phase 234-05 (D-05, Gap D): both are
  // now ALWAYS registered. The write gate moved from REGISTRATION time
  // (visibility) to CALL time (permission) -- see this file's header for why
  // the old registration-time gate could never see the host.
  server.registerTool(
    'graph_write',
    {
      title: 'Graph Write',
      description: 'Write a typed edge between two graph nodes. Routes EXCLUSIVELY through navigation.cjs (the single Part 9 chokepoint) -- never opens the graph store directly.',
      inputSchema: z.object({
        source_id: z.string().min(1),
        target_id: z.string().min(1),
        edge_type: z.string().min(1)
          .describe('One of navigation.cjs\'s ALLOWED_EDGE_TYPES (e.g. DEFERRED, REJECTED, INFORMS, FOLLOWS_FROM).'),
        properties: z.record(z.any()).optional(),
        read_version: z.number().nullable().optional()
          .describe('Optional CAS token (last_modified_at) from a prior read of source_id; a lost update is rejected as a conflict instead of silently clobbering. This check fails open (proceeds as a normal write, no conflict reported) when source_id\'s node is missing, or when the guard read itself errors; a pass is not proof the node existed or was unchanged.'),
      }),
    },
    async ({ source_id, target_id, edge_type, properties, read_version }, extra) => {
      const refused = writePathRefusal(server, ctx, extra);
      if (refused) return refused;
      const sessionId = resolveEffectiveSessionId(undefined, extra);
      // RCA desktop-session-binding-fallback: an unbound session never writes
      // into the registry's active room; refuse with no_bound_room.
      const writeRoom = resolveMcpWriteRoom({ sessionId: sessionId, ctx: ctx });
      if (!writeRoom.ok) return textResponse(writeRoom.refusal, true);
      const roomDir = writeRoom.dir;
      const db = navigation.openRoomDbForCaller(roomDir);
      if (!db) {
        return textResponse({ ok: false, reason: 'no_room_db', room_dir: roomDir }, true);
      }
      try {
        const result = await graphWrite(db, {
          sourceId: source_id,
          targetId: target_id,
          edgeType: edge_type,
          properties: properties,
          readVersion: read_version,
        });
        return textResponse(result, !result.ok);
      } finally {
        navigation.closeRoomDbForCaller(db);
      }
    }
  );

  server.registerTool(
    'memory_event',
    {
      title: 'Memory Event',
      description: 'Log an append-only, MCP-client-originated observation. Routes EXCLUSIVELY through navigation.cjs (the single Part 9 chokepoint) -- never opens the graph store directly.',
      inputSchema: z.object({
        label: z.string().min(1).max(200)
          .describe('Short label for this event.'),
        payload: z.record(z.any()).optional()
          .describe('Additional structured fields (generic handles only; never crosses to Brain).'),
        dedupe_key: z.string().max(200).optional()
          .describe('Optional 60s idempotency key (Phase 129-01 dedupe window).'),
      }),
    },
    async ({ label, payload, dedupe_key }, extra) => {
      const refused = writePathRefusal(server, ctx, extra);
      if (refused) return refused;
      const sessionId = resolveEffectiveSessionId(undefined, extra);
      // RCA desktop-session-binding-fallback: an unbound session never writes
      // into the registry's active room; refuse with no_bound_room.
      const writeRoom = resolveMcpWriteRoom({ sessionId: sessionId, ctx: ctx });
      if (!writeRoom.ok) return textResponse(writeRoom.refusal, true);
      const roomDir = writeRoom.dir;
      const db = navigation.openRoomDbForCaller(roomDir);
      if (!db) {
        return textResponse({ ok: false, reason: 'no_room_db', room_dir: roomDir }, true);
      }
      try {
        const result = await memoryEvent(db, { label, payload, dedupeKey: dedupe_key });
        return textResponse(result, !result.ok);
      } finally {
        navigation.closeRoomDbForCaller(db);
      }
    }
  );
}

// Born-wired SOURCE of truth (Part 11 R1/R16). graph_write and memory_event
// mint typed edges / append-only nodes -- a material hitl_shape (F.1, the
// deferred-decision cascade-edge shape already carried by the Phase 125
// DEFERRED/REJECTED edge vocabulary these tools write through). graph_query is
// a pure read (hitl_shape 'none'). scripts/build-connector-registry.cjs
// discovers this export and regenerates data/mcp-tool-connectors.json +
// data/connector-registry.json from it; never hand-edit either generated file.
const connectors = [
  {
    tool: 'graph_query',
    surface: 'graph_query',
    connector: 'mcp-tool',
    hitl_shape: 'none',
    hitl_why: 'Pure read: graph neighborhood retrieval through the navigation.cjs chokepoint, no fork.',
    layer: 'harness',
    layer_why: 'Graph neighborhood retrieval through the navigation.cjs chokepoint; a graph-infrastructure read, the rubric\'s own step 3 signal.',
  },
  {
    tool: 'graph_write',
    surface: 'graph_write',
    connector: 'mcp-tool',
    hitl_shape: 'F.1',
    hitl_why: 'Mints a typed graph edge (a cascade decision, the same DEFERRED/REJECTED F.1 vocabulary navigation.cjs already writes) -- a material graph mutation, not a pure read.',
    layer: 'harness',
    layer_why: 'Mints a typed graph edge through the navigation.cjs chokepoint; a graph-infrastructure write, the rubric\'s own step 3 signal.',
  },
  {
    tool: 'memory_event',
    surface: 'memory_event',
    connector: 'mcp-tool',
    hitl_shape: 'F.1',
    hitl_why: 'Mints an append-only memory_event node recording an external observation -- a material graph write, not a pure read.',
    layer: 'harness',
    layer_why: 'Mints an append-only memory_event node; a memory-infrastructure write, the rubric\'s own step 3 signal.',
  },
];

module.exports = {
  register,
  connectors,
  graphQuery,
  graphWrite,
  memoryEvent,
  RESERVED_DEDUPE_PREFIXES,
  _internal: { resolveSessionRoomDir, currentClientVersion, writePathRefusal },
};
