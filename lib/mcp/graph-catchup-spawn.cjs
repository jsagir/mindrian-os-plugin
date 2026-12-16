'use strict';
// Phase 367 design 5.3 (plan 367-11): the MCP trigger of the graph catch-up runner.
//
// What it does: after every GOVERNED mindrian-os tool call, start one debounced catch-up run
// (scripts/graph-catchup.cjs --trigger mcp_call) for the room the call wrote or read. On Desktop (and the
// merged chat that reaches the local server through the Desktop device bridge, 367-DESIGN.md section 13)
// no hook runs, so the MCP call itself is the only trigger. On the CLI it adds a trigger between turns.
//
// Why one wrapper and not four call sites (design section 11, row "Four explicit MCP sites"): Desktop calls
// room_bind and context_assemble only at first activation (runtime-instructions.cjs), so a trigger on
// named sites would miss most of a session. One wrapper over s.registerTool covers every governed call.
//
// Why status_read is PURE_READ (design section 11, row "Wrapper on every tool"): the statusline queries it
// on every render (scripts/mindrian-mcp-server.cjs), which would mean a sweep every 10 s in an idle window.
//
// The wire contract: registerTool's config object is forwarded untouched and the original return value
// (the RegisteredTool) is returned, so tests/fixtures/267/wire-snapshot-zod3.json and zod4.json stay
// byte-identical. A spawn decision has no side effect: the room comes from classifyMcpWriteRoom
// (lib/mcp/session-room.cjs), which mints no gate, runs no readiness probe and writes no stderr token.
//
// Spike S1 verdict (367-S1-RESULT.md, 2026-11-27): `detached`. A detached child survived the end of the
// request and a Desktop quit on the owner Windows host, so this module builds the detached branch only
// (design 5.3 spawn rule, the same options as lib/core/ambient-trigger.cjs). The worker_threads fallback
// of design S1 is not built.
//
// Canon Part 8: no network module, no Brain call; the child reads and writes the local room only.
// Canon Part 11: no new invocable surface; the wrapper changes no tool name, schema or description.
// Kill switch: MOS_NO_GRAPH_CATCHUP=1 (the same switch the runner and the hook tests use) spawns nothing.
//
// No em-dashes. CJS only.

const path = require('node:path');

const RUNNER = path.join(__dirname, '..', '..', 'scripts', 'graph-catchup.cjs');
const DEFAULT_DEBOUNCE_MS = 10000;

// GOVERNED: the handler resolves a room or reads a room path (plan 367-11 classification rule). Each entry
// names the file that holds its handler. tests/test-367-governed-census.cjs fails when a live tool is in
// neither list or in both.
const GOVERNED = Object.freeze([
  'analysis', // lib/mcp/tool-router.cjs (resolveToolRoomDir)
  'artifact_file', // lib/mcp/tools/views.cjs (resolveMcpWriteRoom)
  'bias_propose', // lib/mcp/tools/bias.cjs (resolveMcpWriteRoom)
  'chain_run', // lib/mcp/tools/chain.cjs (resolveSessionRoomDir)
  'claim_read', // lib/mcp/tools/claim-verify.cjs
  'claim_verify', // lib/mcp/tools/claim-verify.cjs
  'claim_write', // lib/mcp/tools/claim.cjs
  'context_assemble', // lib/mcp/tools/context.cjs
  'contradiction_check', // lib/mcp/tools/sensors.cjs
  'eureka_capability_job_cancel', // lib/mcp/tools/eureka-capability-jobs.cjs (callerIdentity resolves the room)
  'eureka_capability_job_forget', // lib/mcp/tools/eureka-capability-jobs.cjs
  'eureka_capability_job_result', // lib/mcp/tools/eureka-capability-jobs.cjs
  'eureka_capability_job_status', // lib/mcp/tools/eureka-capability-jobs.cjs
  'eureka_capability_start', // lib/mcp/tools/eureka-capability-jobs.cjs
  'eureka_critic', // lib/mcp/tool-router.cjs
  'eureka_graph_analyze', // lib/mcp/tools/eureka-graph-analyze.cjs (project: the bound room)
  'eureka_graph_assess_category_edge_patterns', // lib/mcp/tools/eureka-graph-discovery-signals.cjs
  'eureka_graph_backtest', // lib/mcp/tools/eureka-graph-backtest.cjs
  'eureka_graph_compare_topics', // lib/mcp/tools/eureka-graph-compare-topics.cjs
  'eureka_graph_find_community_bridge_pairs', // lib/mcp/tools/eureka-graph-discovery-signals.cjs
  'eureka_graph_find_network_holes', // lib/mcp/tools/eureka-graph-discovery-signals.cjs
  'eureka_graph_find_shared_neighbor_gaps', // lib/mcp/tools/eureka-graph-discovery-signals.cjs
  'eureka_graph_find_similar_unlinked_items', // lib/mcp/tools/eureka-graph-discovery-signals.cjs
  'eureka_graph_genesis_plan', // lib/mcp/tools/eureka-graph-genesis-plan.cjs
  'eureka_graph_map_neighbourhoods', // lib/mcp/tools/eureka-graph-map.cjs
  'eureka_graph_opportunity_scout', // lib/mcp/tools/eureka-graph-opportunity-scout.cjs
  'eureka_graph_package_relationships', // lib/mcp/tools/eureka-graph-package-relationships.cjs
  'eureka_graph_prepare_artifacts', // lib/mcp/tools/eureka-graph-prepare-artifacts.cjs
  'eureka_graph_project', // lib/mcp/tools/eureka-graph-projection.cjs (resolveMcpSessionRoom)
  'eureka_graph_propose_relationships', // lib/mcp/tools/eureka-graph-propose.cjs
  'eureka_graph_rank_paths', // lib/mcp/tools/eureka-graph-rank-paths.cjs
  'eureka_graph_score_surprise', // lib/mcp/tools/eureka-graph-score-surprise.cjs
  'eureka_hsi_interpret_whitespace', // lib/mcp/tools/eureka-hsi-interpret-whitespace.cjs
  'export', // lib/mcp/tool-router.cjs
  'framework_run', // lib/mcp/tools/sensors.cjs
  'gate_answer', // lib/mcp/tools/gate.cjs
  'gate_list', // lib/mcp/tools/gate.cjs
  'gate_render', // lib/mcp/tools/gate.cjs
  'graph_query', // lib/mcp/tools/graph.cjs
  'graph_reason', // lib/mcp/tools/graph-reason.cjs
  'graph_write', // lib/mcp/tools/graph.cjs
  'identity_write', // lib/mcp/tools/identity.cjs
  'intelligence', // lib/mcp/tool-router.cjs
  'meeting', // lib/mcp/tool-router.cjs
  'memory_event', // lib/mcp/tools/graph.cjs
  'methodology', // lib/mcp/tool-router.cjs (resolveToolRoomDir; pipeline state)
  'orchestration', // lib/mcp/tool-router.cjs
  'question_read', // lib/mcp/tools/question.cjs
  'question_set', // lib/mcp/tools/question.cjs
  'reach_candidates', // lib/mcp/tools/sensors.cjs
  'research_run', // lib/mcp/tools/research.cjs
  'room-dashboard', // lib/mcp/app-views.cjs (registerAppTool, the bound room)
  'room-graph', // lib/mcp/app-views.cjs
  'room-wiki', // lib/mcp/app-views.cjs
  'room_artifact', // lib/mcp/tools/artifact-read.cjs
  'room_bind', // lib/mcp/tool-router.cjs
  'room_changes', // lib/mcp/tools/feed.cjs
  'room_content', // lib/mcp/tool-router.cjs
  'room_create', // lib/mcp/tools/startup.cjs
  'room_graph', // lib/mcp/tool-router.cjs
  'room_search', // lib/mcp/tools/room.cjs (resolveSessionRoomDir)
  'room_startup', // lib/mcp/tools/startup.cjs
  'room_state', // lib/mcp/tool-router.cjs (resolveMcpSessionRoom)
  'room_state_bound', // lib/mcp/tools/room.cjs (resolveMcpSessionRoom)
  'rs_experts_find', // lib/mcp/tools/rs-experts-find.cjs
  'rs_thesis_read', // lib/mcp/tools/rs-thesis-read.cjs
  'stop_gate_check', // lib/mcp/tools/stop-gate.cjs
  'suggest_next', // lib/mcp/tools/sensors.cjs
  'view_compile', // lib/mcp/tools/views.cjs
  'whitespace_scan', // lib/mcp/tools/sensors.cjs
]);

// PURE_READ: no room resolution in the handler, or excluded by design (status_read).
const PURE_READ = Object.freeze([
  'chain_resolve', // lib/mcp/tools/chain.cjs (composeWorkflow only; no room)
  'contract_version', // lib/mcp/contract-version.cjs
  'detect_dual_path', // lib/mcp/tools/dual-path.cjs (pure classifier of the input text)
  'eureka_capability_run', // lib/mcp/tools/eureka-capability-run.cjs ("does not read MindrianOS room data")
  'extract_shallow', // lib/mcp/tools/dual-path.cjs (pure parse; resolves no session room)
  'room_list', // lib/mcp/tools/room.cjs (the registry list; reads no room contents)
  'status_read', // lib/mcp/tools/status.cjs (reads a room, excluded by design: every statusline render)
]);

const GOVERNED_SET = new Set(GOVERNED);

// Module state: one debounce record per room, shared by every server instance of this process.
// room -> {last, pending, sessionId, timer, spawnImpl}
const _rooms = new Map();
const _installed = new WeakSet();

function _stderr(line) {
  try { process.stderr.write('[graph-catchup-spawn] ' + line + '\n'); } catch (_e) { /* ignore */ }
}

/**
 * spawnRunner(room, sessionId) -- the design 5.3 spawn rule, kept as a named function so a later caller
 * (the 400.3 cascade work) can reuse it. Detached, stdio ignored, never holds the server's JSON-RPC channel.
 */
function spawnRunner(room, sessionId) {
  const cp = require('node:child_process');
  const child = cp.spawn(process.execPath, [
    RUNNER, '--cwd', room, '--room', room, '--session', sessionId || '', '--trigger', 'mcp_call',
  ], { env: process.env, detached: true, stdio: 'ignore', windowsHide: true });
  child.on('error', () => {});
  child.unref();
  return child;
}

function _fire(room, rec) {
  rec.last = rec.now();
  rec.pending = false;
  try {
    rec.spawnImpl(room, rec.sessionId);
  } catch (e) {
    _stderr('spawn failed for ' + room + ': ' + (e && e.message ? e.message : String(e)));
  }
}

function _schedule(room, rec, debounceMs) {
  const now = rec.now();
  if (now - rec.last >= debounceMs) {
    _fire(room, rec);
    return;
  }
  rec.pending = true;
  if (!rec.timer) {
    const wait = Math.max(0, rec.last + debounceMs - now);
    rec.timer = setTimeout(() => {
      rec.timer = null;
      if (rec.pending) _fire(room, rec);
    }, wait);
    if (rec.timer && typeof rec.timer.unref === 'function') rec.timer.unref();
  }
}

function _maybeSpawn(extra, cfg) {
  try {
    if (process.env.MOS_NO_GRAPH_CATCHUP === '1') return;
    const { resolveEffectiveSessionId } = require('../core/session-binding.cjs');
    const { classifyMcpWriteRoom } = require('./session-room.cjs');
    const sessionId = resolveEffectiveSessionId(undefined, (extra && typeof extra === 'object') ? extra : undefined);
    const c = classifyMcpWriteRoom({ sessionId: sessionId || undefined, ctx: { fallbackRoomDir: cfg.roomDir, surface: cfg.surface } });
    if (!c || c.ok !== true || c.source === 'cwd' || typeof c.dir !== 'string') return;
    const room = path.resolve(c.dir);
    let rec = _rooms.get(room);
    if (!rec) {
      rec = { last: -Infinity, pending: false, sessionId: null, timer: null, spawnImpl: cfg.spawnImpl, now: cfg.now };
      _rooms.set(room, rec);
    }
    rec.sessionId = sessionId || null;
    rec.spawnImpl = cfg.spawnImpl;
    rec.now = cfg.now;
    _schedule(room, rec, cfg.debounceMs);
  } catch (e) {
    _stderr('catch-up trigger skipped: ' + (e && e.message ? e.message : String(e)));
  }
}

/**
 * installCatchupWrapper(s, opts) -- replace s.registerTool on this server instance. A tool outside GOVERNED
 * is registered with its original handler; a governed handler is wrapped so one debounced catch-up run starts
 * after it settles (also after a throw or a rejection). A second install on the same server is a no-op.
 *
 * @param {object} s an McpServer (or any object with registerTool)
 * @param {{roomDir?: string, surface?: string, spawnImpl?: Function, debounceMs?: number, now?: Function}} [opts]
 *   roomDir and surface come from the server (plan 367-12); spawnImpl, debounceMs and now are test seams.
 * @returns {boolean} true when the wrapper was installed now
 */
function installCatchupWrapper(s, opts) {
  if (!s || typeof s.registerTool !== 'function') return false;
  if (_installed.has(s)) return false;
  const o = (opts && typeof opts === 'object') ? opts : {};
  const cfg = {
    roomDir: typeof o.roomDir === 'string' && o.roomDir.length > 0 ? o.roomDir : undefined,
    surface: typeof o.surface === 'string' ? o.surface : undefined,
    spawnImpl: typeof o.spawnImpl === 'function' ? o.spawnImpl : spawnRunner,
    debounceMs: typeof o.debounceMs === 'number' && o.debounceMs >= 0 ? o.debounceMs : DEFAULT_DEBOUNCE_MS,
    now: typeof o.now === 'function' ? o.now : Date.now,
  };
  const original = s.registerTool.bind(s);
  s.registerTool = function registerToolWithCatchup(name, config, handler) {
    if (!GOVERNED_SET.has(name) || typeof handler !== 'function') return original(name, config, handler);
    const wrapped = function (...a) {
      return Promise.resolve()
        .then(() => handler.apply(this, a))
        .finally(() => setImmediate(() => _maybeSpawn(a[a.length - 1], cfg)));
    };
    return original(name, config, wrapped);
  };
  _installed.add(s);
  return true;
}

/**
 * flushPending() -- spawn every pending room at once (called from exitAfterTeardown, so a trailing run
 * starts before the server exits). Never throws.
 */
function flushPending() {
  for (const [room, rec] of _rooms) {
    try {
      if (rec.timer) { clearTimeout(rec.timer); rec.timer = null; }
      if (rec.pending) _fire(room, rec);
    } catch (e) {
      _stderr('flush failed for ' + room + ': ' + (e && e.message ? e.message : String(e)));
    }
  }
}

module.exports = {
  installCatchupWrapper,
  flushPending,
  GOVERNED,
  PURE_READ,
  _internal: {
    spawnRunner,
    reset() {
      for (const rec of _rooms.values()) { if (rec.timer) clearTimeout(rec.timer); }
      _rooms.clear();
    },
  },
};
