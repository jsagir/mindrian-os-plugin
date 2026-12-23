/**
 * MindrianOS MCP Hierarchical Tool Router
 *
 * Registers 9 high-level MCP tools that dispatch to all 64 CLI commands.
 * Hierarchical design keeps total tool definition under 7000 tokens
 * (vs 30-60K for flat 64-tool registration).
 *
 * Router tools:
 *   1. room_state      - room health, state, recommendations (5 commands)
 *   2. room_content    - projects, opportunities, funding, personas (15 commands)
 *   3. room_graph      - knowledge graph, Minto reasoning, visualization (13 commands)
 *   4. methodology     - PWS innovation frameworks (15 commands)
 *   5. analysis        - systems analysis and trend exploration (13 commands)
 *   6. intelligence    - connections, grading, research (7 commands)
 *   7. meeting         - meeting filing, pipeline, speakers (3 commands)
 *   8. export          - dashboards, wikis, presentations, snapshots (7 commands)
 *   9. orchestration   - autonomous execution, rooms, scout, admin (20 commands)
 *
 * Total: 64 unique CLI commands across 9 router tools (verified via ALL_TOOL_COMMANDS).
 *
 * Suggested Next: Every tool response includes a ## Suggested Next section
 * with tool_name, args, and rationale for LLM-orchestrated pipeline chaining (MCP-05).
 *
 * Intelligence Cascade: Write-tools call runCascade after operations
 * for surface parity between CLI hooks and MCP handlers.
 */

'use strict';

const path = require('path');
const { z } = require('zod');
const { safeReadFile } = require('../core/index.cjs');
const pipelineState = require('./pipeline-state.cjs');
// Phase 354-05 (SYS-01, CTX-SYMLINK): the one realpath-containment helper
// every room read/write site now inherits through safeResolveSection below.
const { assertRealpathContained } = require('../core/room-path-containment.cjs');
// Quick 261211-m7q (D14): the meeting tool claim branch uses the same write-path gate as claim_write.
const { isWritePathEnabled, writePathOffHint } = require('./mcp-first-flag.cjs');
const { readClientIdentity } = require('./surface-detect.cjs');
// Phase 205-01 item 0b: the surface fence MUST hold on the MCP router surface
// (Desktop/Cowork), not only the CLI, or the fence leaks. The router runs every
// offered next-command through filterToNavigator at the suggest chokepoint.
const { filterToNavigator } = require('../core/surface-fence.cjs');
// Phase 355 D-07: the two direction wire ids live in exactly ONE module now.
const { DIRECTIONS } = require('../core/direction-convention.cjs');
// Todo 2026-07-06-room-content-file-opportunity-misroutes-active-room: the MCP
// server resolves its write target ONCE at boot (bin/mindrian-mcp-server.cjs
// captures roomDir and freezes it into this router's closure via
// registerRouterTools). A mid-session `room-registry set-active X` never reaches
// the long-lived server, so room_content WRITES kept landing in the spawn-time
// room. Canon Part 7 (reuse before build): re-resolve per write call through the
// ONE canonical resolver instead of adding a 6th active-room guesser. Canon
// Part 8: the resolver reads LOCAL registry.json + env only, zero Brain
// egress. CLAUDE_ACTIVE_ROOM / MINDRIAN_ROOM still win (they are precedence leg 1
// inside resolveActiveRoom). The boot-time roomDir remains the miss-fallback.
//
// Phase 248-01 (CTX-01): resolveWriteTargetDir is now a thin delegate to
// lib/mcp/session-room.cjs, the ONE shared MCP resolver. It no longer reads
// MINDRIAN_MCP_FIRST at all -- a session's explicit room_bind is
// authoritative regardless of flag state (CTX-02); an unbound session still
// resolves byte-identically to legacy, since the resolver's own reg.active
// leg is the same demoted fallback resolveActiveRoom always was.
const { resolveEffectiveSessionId } = require('../core/session-binding.cjs');
const { WriteUnitBusyError } = require('../core/navigation/write-unit.cjs');
const sessionRoom = require('./session-room.cjs');
// Phase 212-03: the portable Grounding Guard critic core (D4 thin-wrapper
// contract). criticRule is a PURE function of the D1 payload; requiring it here
// couples ONLY the disposable wrapper to this router, never the critic logic
// (SEED-014 lifts lib/core/eureka-critic.cjs unchanged). loadCriticTags supplies
// the closed domain-tag enum the eureka_critic zod schema is built from.
const eurekaCritic = require('../core/eureka-critic.cjs');

// Phase 212-03: eureka_critic wrapper state. Module-level (NOT per-registration)
// so dedupe + rate-limit persist across calls for the life of the process.
// Neither references a room closure (D5: pure function of the payload).
const _eurekaCriticDedupeCache = new Map(); // payloadHash -> { ruling, ts }
const _eurekaCriticRateWindow = [];         // rolling-minute call timestamps

// Phase 366-22 (D-02): the eureka compute subcommands (eureka-run, eureka-status,
// eureka-report) answer a pointer to research_run op perspective_recall and run
// nothing; the standalone runner and its in-flight guard are deleted.
// hitl_shape: none (D-H): a pointer has no Decision-Gate fork. The names stay
// OUT of ALL_TOOL_COMMANDS (the 65-pin parity array) and OUT of
// MCP_TOOL_CONNECTORS (they ride the already-registered `intelligence` tool).

/**
 * Re-resolve the live WRITE target per call, session-aware UNCONDITIONALLY as
 * of Phase 248-01 (CTX-01/CTX-02) -- a thin delegate to
 * lib/mcp/session-room.cjs, which now owns the MCP_FIRST_DEPRECATED_ACTIVE_WRITE
 * stderr token (moved there, byte-identical, Task 2). Signature preserved
 * exactly so every call site and the _test export survive unchanged.
 *
 * @param {string|undefined} sessionId - this connection's session id (undefined on stdio / unbound)
 * @param {string} fallbackRoomDir - boot-time closure roomDir (miss-fallback)
 * @param {string} [surface] - this process's detected surface name (still threaded through for logging context, no longer gates resolution)
 * @returns {string} absolute directory the write should land in
 */
function resolveWriteTargetDir(sessionId, fallbackRoomDir, surface) {
  return sessionRoom.resolveMcpSessionRoom({
    sessionId: sessionId,
    ctx: { fallbackRoomDir: fallbackRoomDir, surface: surface },
    forWrite: true,
  }).dir;
}

/**
 * RCA desktop-session-binding-fallback (navigator ruling 2026-10-02): the
 * write-authority form of resolveWriteTargetDir. Same ladder, same `.room-root`
 * walk-up leg, but a room the session did not choose (the machine-wide registry
 * `active` pointer, for a session that could have bound) is refused with the
 * typed reason no_bound_room instead of being returned as a write target. Every
 * room-writing handler below calls this; resolveWriteTargetDir stays exported,
 * signature unchanged, for its existing callers and tests.
 *
 * @returns {{ok: true, dir: string, slug: string|null, source: string}
 *   | {ok: false, refusal: {ok: false, reason: string, message: string}}}
 */
function resolveWriteTargetOrRefusal(sessionId, fallbackRoomDir, surface) {
  return sessionRoom.resolveMcpWriteRoom({
    sessionId: sessionId,
    ctx: { fallbackRoomDir: fallbackRoomDir, surface: surface },
    walkUp: true,
  });
}

/**
 * Phase 395 plan 12 (room isolation; report of session jsagi-96 on
 * 2.0.0-beta.83): the room that ONE router tool call reads and writes. A
 * session with a binding (room_bind, or room_create plus gate_answer) gets its
 * bound room. A session with no binding keeps the boot-time room, exactly as
 * before this plan. Before this plan, eight router tools (room_content,
 * room_graph, methodology, analysis, intelligence, meeting, export,
 * orchestration) read the boot-time closure roomDir (MINDRIAN_ROOM, else
 * ./room under the server cwd) on every call, so a bound session saw the STATE
 * of another room. room_state already resolved per call through the same
 * resolver. Canon Part 8: reads the LOCAL binding file only, zero Brain egress.
 *
 * @param {object|undefined} extra - the MCP handler's second argument (carries sessionId)
 * @param {string} bootRoomDir - the boot-time room of this server process
 * @param {string} [surface] - this process's detected surface name
 * @returns {string} absolute room directory for this call
 */
function resolveToolRoomDir(extra, bootRoomDir, surface) {
  const hit = sessionRoom.resolveMcpSessionRoom({
    sessionId: resolveEffectiveSessionId(undefined, extra),
    ctx: { fallbackRoomDir: bootRoomDir, surface: surface },
  });
  if (hit && hit.source === 'session.primary' && typeof hit.dir === 'string' && hit.dir.length > 0) {
    return hit.dir;
  }
  return bootRoomDir;
}

function refusalResponse(refusal) {
  return textResponse(JSON.stringify(refusal, null, 2), true);
}

// ---------------------------------------------------------------------------
// 87-05: MCP input validation primitives (CASCADE-03 + CASCADE-05)
// ---------------------------------------------------------------------------
// Three coordinated guards protect the MCP tool surface:
//   1. SECTION_RE -- Zod regex whitelist for section parameters. No traversal
//      tokens, no whitespace, no Unicode control codes, no caps.
//   2. safeResolveSection() -- path.resolve guard that rejects any input that
//      escapes roomDir after resolution. Paired with SECTION_RE so a malformed
//      section never reaches fs.readFile/writeFile.
//   3. opportunitySchema -- explicit Zod validation of the file-opportunity
//      JSON payload (previously accepted raw).
//
// These primitives are exported via module.exports._test for unit tests in
// lib/memory/mcp-input-validation.test.cjs.
// ---------------------------------------------------------------------------

const SECTION_RE = /^[a-z0-9-]+$/;
const sectionOptional = z.string().regex(SECTION_RE, 'section must match [a-z0-9-]+').optional();
const sectionRequired = z.string().regex(SECTION_RE, 'section must match [a-z0-9-]+');

/**
 * Resolve `section` relative to `roomDir` and refuse any path that escapes
 * roomDir. Complements the SECTION_RE regex: even if a caller bypasses Zod
 * (internal handler, test harness, future refactor), path traversal is still
 * blocked at the I/O boundary.
 *
 * Phase 354-05 (SYS-01, CTX-SYMLINK): the lexical check alone is not
 * sufficient -- an EXISTING symlink inside roomDir (e.g. room/research ->
 * an outside directory) passes it (the symlink's own path is lexically
 * inside roomDir), while its realpath is not. A realpath containment check
 * now runs after the lexical one, so every existing caller of this function
 * (views.cjs fileArtifact, room.cjs searchRoom, this file's own chain-state
 * fallback below) inherits the fix with no per-caller edit.
 *
 * @param {string} roomDir - Absolute room directory path.
 * @param {string|null|undefined} section - Section name.
 * @returns {string} Resolved absolute path inside roomDir.
 * @throws {Error} If resolved path escapes roomDir lexically (plain Error)
 *   or via realpath (Error with code 'ROOM_PATH_ESCAPE').
 */
function safeResolveSection(roomDir, section) {
  const base = path.resolve(roomDir);
  if (section === null || section === undefined || section === '') return base;
  const resolved = path.resolve(base, section);
  if (resolved !== base && !resolved.startsWith(base + path.sep)) {
    throw new Error(`section path traversal rejected: ${section}`);
  }
  assertRealpathContained(base, resolved, 'section ' + section);
  return resolved;
}

/**
 * Phase 347-09 (SHARED-09): raw node properties for a chain_state record.
 *
 * navigation.readChainState's own toRecord() returns a FIXED field set
 * (node_id, run_id, step_index, kind, command, body, quality, tier,
 * produced_by, schema_variant) -- it never surfaces an arbitrary caller-
 * supplied extraProps key (writeChainStateRecord's own escape valve). The
 * optional routing declarations this render reads (on_pass, on_fail,
 * fan_out, reviewer, halted, halt_reason) travel exactly that way, so this
 * reads the node's own properties JSON directly rather than widening
 * chain-state.cjs's fixed return shape (out of scope for this plan; that
 * module is read-only per 347-09's own files_modified). A column name is
 * never caller-supplied: one prepared SELECT bound with a placeholder.
 *
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {string} nodeId
 * @returns {object|null}
 */
function _readRawChainStateProperties(db, nodeId) {
  try {
    const row = db.prepare('SELECT properties FROM nodes WHERE id = ?').get(nodeId);
    if (!row || typeof row.properties !== 'string') return null;
    const parsed = JSON.parse(row.properties);
    return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : null;
  } catch (_e) {
    return null;
  }
}

/**
 * Phase 347-09: map a chain_state record's `quality` (high|medium|low|null)
 * onto generateMermaidChain's existing four-value status vocabulary
 * (complete|running|pending|failed). No fifth value is introduced.
 *
 * @param {string|null} quality
 * @returns {'complete'|'running'|'pending'|'failed'}
 */
function _chainStateQualityToStatus(quality) {
  if (quality === 'high') return 'complete';
  if (quality === 'medium') return 'running';
  if (quality === 'low') return 'failed';
  return 'pending';
}

/**
 * Phase 347-09: find the newest chain_state node's run_id, so visualize-
 * chain renders the most recently recorded run without a caller-supplied
 * run_id parameter (the room_graph schema carries none). `nodes` keeps its
 * default SQLite rowid regardless of schema variant (the id column's own
 * `PRIMARY KEY` never declares `WITHOUT ROWID`), so ORDER BY rowid DESC
 * reliably names the last-inserted row across the wide/mid/legacy variants
 * (lib/core/navigation/CONTEXT.md), without depending on a created_at
 * column that only the wide variant carries.
 *
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {string|null}
 */
function _newestChainRunId(db) {
  try {
    const row = db.prepare('SELECT properties FROM nodes WHERE type = ? ORDER BY rowid DESC LIMIT 1')
      .get('chain_state');
    if (!row || typeof row.properties !== 'string') return null;
    const parsed = JSON.parse(row.properties);
    return (parsed && typeof parsed.run_id === 'string' && parsed.run_id.length > 0) ? parsed.run_id : null;
  } catch (_e) {
    return null;
  }
}

/**
 * Phase 347-09: map the ordered readChainState() records for one run onto
 * generateMermaidChain's step shape, folding in whatever optional routing
 * declarations (on_pass, on_fail, fan_out, reviewer) travel on each
 * record's own raw properties, and attaching a recorded halt (halted +
 * halt_reason) to the LAST record only -- the step the run actually halted
 * on, never fabricated onto an earlier one.
 *
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {Array<object>} records - navigation.readChainState's return value
 * @returns {Array<object>} steps, generateMermaidChain's own input shape
 */
function _chainStateRecordsToSteps(db, records) {
  return records.map((record, idx) => {
    const raw = _readRawChainStateProperties(db, record.node_id) || {};
    const step = {
      name: (typeof record.command === 'string' && record.command)
        ? record.command
        : `step_${record.step_index != null ? record.step_index : idx}`,
      status: _chainStateQualityToStatus(record.quality),
    };
    if (typeof raw.framework === 'string' && raw.framework) step.framework = raw.framework;
    if (raw.on_pass !== undefined && raw.on_pass !== null) step.on_pass = raw.on_pass;
    if (raw.on_fail !== undefined && raw.on_fail !== null) step.on_fail = raw.on_fail;
    if (Array.isArray(raw.fan_out) && raw.fan_out.length > 0) step.fan_out = raw.fan_out;
    if (raw.reviewer && typeof raw.reviewer === 'object' && typeof raw.reviewer.kind === 'string') {
      step.reviewer = { kind: raw.reviewer.kind };
    }
    if (idx === records.length - 1 && raw.halted === true) {
      step.halted = true;
      if (typeof raw.halt_reason === 'string' && raw.halt_reason) step.halt_reason = raw.halt_reason;
    }
    return step;
  });
}

/**
 * Zod schema for the file-opportunity payload. `passthrough()` preserves
 * caller-supplied fields (source_url, opportunity_id, relevance_reasoning,
 * etc.) that opportunity-ops.cjs reads dynamically.
 *
 * Aligned to the op it guards (fileOpportunity in opportunity-ops.cjs). That
 * op treats `title` as OPTIONAL and derives the slug/frontmatter from
 * `program || title`, so `title` here is optional too; a `.refine` requires at
 * least one of title/program (matching the op's `program || title || 'unknown'`
 * fallback intent while still rejecting a fully empty payload). Numeric fields
 * use `z.coerce.number()` so stringified scores/amounts ("0.8", "50000") -- the
 * shape LLM tool-callers routinely emit -- pass instead of being rejected as
 * "Invalid opportunity payload" for a payload the op would file fine.
 */
const opportunitySchema = z.object({
  title: z.string().min(1).max(500).optional(),
  program: z.string().max(500).optional(),
  funder: z.string().max(500).optional(),
  source: z.string().max(200).optional(),
  source_url: z.string().max(2000).optional(),
  opportunity_id: z.string().max(200).optional(),
  domain: z.string().max(200).optional(),
  deadline: z.string().max(50).optional(),
  amount: z.coerce.number().nonnegative().optional(),
  amount_floor: z.coerce.number().nonnegative().optional(),
  amount_ceiling: z.coerce.number().nonnegative().optional(),
  relevance_score: z.coerce.number().min(0).max(1).optional(),
  relevance_reasoning: z.string().max(5000).optional(),
  confidence: z.coerce.number().min(0).max(1).optional(),
}).passthrough().refine(
  (o) => Boolean(o.title || o.program),
  { message: 'title or program required' }
);

// ---------------------------------------------------------------------------
// Command groupings - authoritative mapping from 52-RESEARCH.md
// ---------------------------------------------------------------------------

// Router 1: room_state (5 commands)
const ROOM_STATE_COMMANDS = [
  'status', 'analyze', 'compute-state', 'get-state', 'suggest-next'
];

// Router 2: room_content (15 commands)
//
// NOTE (organize-soft-alias-redirects-to-nonexistent-target, filed 2026-08-24):
// 'organize' USED to be advertised here, but the dispatcher switch below never
// had a matching case -- the schema promised a capability the server did not
// have, and any caller who trusted this enum got a raw "Unknown room_content
// command: organize" at call time instead of a validation-time rejection.
// Removed until a real handler exists (short-term patch per that RCA). If
// `/mos:rooms organize` (commands/rooms.md) ever gets a real tree/propose/
// view/move implementation, add 'organize' back here with a matching case in
// the switch below in the SAME change -- never one without the other again.
const ROOM_CONTENT_COMMANDS = [
  'new-project', 'setup', 'update', 'help', 'detect-integrations',
  'scan-opportunities', 'list-opportunities', 'file-opportunity',
  'list-funding', 'create-funding', 'update-funding-stage', 'funding',
  'generate-personas', 'list-personas', 'invoke-persona', 'analyze-perspectives'
];

// Router 3: room_graph (13 commands)
const ROOM_GRAPH_COMMANDS = [
  'graph-index', 'graph-rebuild', 'graph-query', 'graph-stats',
  'reasoning-get', 'reasoning-generate', 'reasoning-verify',
  'reasoning-run', 'reasoning-list', 'reasoning-frontmatter',
  'visualize-room', 'visualize-graph', 'visualize-chain'
];

// Router 4: methodology (15 commands)
const METHODOLOGY_COMMANDS = [
  'lean-canvas', 'think-hats', 'structure-argument', 'beautiful-question',
  'build-knowledge', 'challenge-assumptions', 'validate', 'map-unknowns',
  'diagnose', 'score-innovation', 'explore-domains', 'analyze-needs',
  'user-needs', 'find-analogies',
  // Phase 364-08: Tri-Polar reach for /mos:scientific-roadmap (ALL_TOOL_COMMANDS 65 to 66)
  'scientific-roadmap'
];

// Router 5: analysis (13 commands)
const ANALYSIS_COMMANDS = [
  'analyze-systems', 'analyze-timing', 'find-bottlenecks', 'root-cause',
  'systems-thinking', 'macro-trends', 'explore-trends', 'explore-futures',
  'dominant-designs', 'scenario-plan',
  'causal-extract', 'causal-trace', 'causal-predict'
];

// Router 6: intelligence (10 commands; grade-grant and eureka added by the
// 2026-11-28 parity route cut, navigator decision)
const INTELLIGENCE_COMMANDS = [
  'find-connections', 'build-thesis', 'compare-ventures', 'research',
  'deep-grade', 'grade', 'leadership', 'whitespace',
  'grade-grant', 'eureka'
];

// Quick-260717-2vf (D-A): the three eureka compute subcommand names.
// They register on the `intelligence` router tool's z.enum ONLY -- kept OUT of
// both INTELLIGENCE_COMMANDS and ALL_TOOL_COMMANDS on purpose: INTELLIGENCE_COMMANDS
// is spread into ALL_TOOL_COMMANDS, and tests/test-205-surface-fence.cjs pins that
// array's unique membership at exactly 65 (the CLI<->MCP parity guard for the 64
// routed CLI commands). eureka-run/status/report have NO CLI command twin under
// these names (the CLI twin is /mos:eureka, the perspective quick run), so they
// are the exact eureka_critic precedent: registered on a router enum, never
// touching the parity array. Phase 366-22 (D-01, D-02): all three answer the
// research_run pointer below and run nothing.
const EUREKA_COMPUTE_COMMANDS = ['eureka-run', 'eureka-status', 'eureka-report'];
// Phase 314 plan 06: the Desktop and Cowork read of the opportunity portfolio.
// One more name on the intelligence enum, registered the same way as the three
// above and OUT of ALL_TOOL_COMMANDS on purpose (the 66-member parity pin in
// tests/test-205-surface-fence.cjs does not move; no new MCP tool). The CLI
// twin is /mos:eureka-portfolio. The branch only READS the stored run and the
// stored movement; a new run needs the Claude Code CLI (Tri-Polar call).
const EUREKA_PORTFOLIO_COMMAND = 'eureka-portfolio';
// Phase 366-16 (D-06): the one line every perspective pointer shares. It names the
// real op and the perspective id; the command names stay in their enums (the 65
// command fence, tests/test-205-surface-fence.cjs), only the answer changes.
function perspectivePointer(id) {
  return 'This runs as a perspective of the research planner: call research_run with op perspective_recall and perspective "' + id + '" for the bound room ' +
    '(perspective_candidates to page, perspective_judge for Stage A).';
}
const EUREKA_PERSPECTIVE_POINTER = 'Eureka runs as a perspective of the research planner: call research_run with op perspective_recall and perspective "eureka" for the bound room ' +
  '(perspective_candidates to page, perspective_judge for Stage A).';

// Phase 314 plan 06: plain level words for the stored closed-enum bands.
const EUREKA_PORTFOLIO_LEVEL_WORDS = Object.freeze({
  none: 'not rated',
  low: 'weak',
  moderate: 'some',
  opportunity: 'worth a look',
  high: 'strong',
  breakthrough: 'standout',
});
const EUREKA_PORTFOLIO_NO_LABEL = 'a pair outside the top of the list';
const EUREKA_PORTFOLIO_STUB_LINE = 'This stored run used the built-in test tool, so its numbers are not real.';
const EUREKA_PORTFOLIO_REFRESH_LINE = 'To refresh these numbers, run /mos:eureka-portfolio in Claude Code. It needs the local measuring tool; /mos:eureka enable installs it.';

/**
 * Phase 314 plan 06: read-only view of the stored opportunity portfolio.
 * Reads the last stored run and the stored movement of ONE scope, prints them
 * in plain words, and writes only the seen marker. It starts no process, makes
 * no Brain call and no network call (Canon Part 8). A load fault or a corrupt
 * store reads as "no stored run"; it never throws out of the handler.
 * @param {string} roomDir - bound room directory
 * @param {string} [context] - a section slug, or anything else (read as the whole room)
 * @returns {string} plain text for the host
 */
function eurekaPortfolioView(roomDir, context) {
  const heading = '## Command: eureka-portfolio\n\n';
  const noRun = heading + 'No portfolio run is stored for this room yet.\n\n'
    + 'Fix: run /mos:eureka-portfolio in Claude Code. It needs the local measuring tool; /mos:eureka enable installs it.';
  try {
    const snapshotStore = require('../core/eureka/portfolio-snapshot.cjs');
    const portfolioOffer = require('../core/eureka/portfolio-offer.cjs');
    const scope = (typeof context === 'string' && snapshotStore.SLUG_RE.test(context)) ? context : 'room';
    const sid = snapshotStore.scopeId(scope);
    const run = sid ? snapshotStore.readLatest(roomDir, scope) : null;
    if (!run) return noRun;

    const plain = function (v, max) {
      return String(v).replace(/\s+/g, ' ').trim().slice(0, max);
    };
    const lines = [heading.trimEnd(), ''];
    if (run.encoder_kind === 'stub') {
      lines.push(EUREKA_PORTFOLIO_STUB_LINE);
    } else {
      const model = run.provenance && typeof run.provenance.encoder_model === 'string' ? plain(run.provenance.encoder_model, 80) : '';
      lines.push(model
        ? 'Measured by ' + model + ' on this machine. Nothing left your room.'
        : 'Measured on this machine. Nothing left your room.');
    }
    lines.push('');

    const ranked = run.pairs.slice().sort(function (x, y) { return x.rank - y.rank; }).slice(0, 10);
    if (ranked.length > 0) {
      lines.push('Top pairs, strongest first:');
      ranked.forEach(function (p, i) {
        const la = run.labels && typeof run.labels[p.a] === 'string' && run.labels[p.a] ? plain(run.labels[p.a], 80) : EUREKA_PORTFOLIO_NO_LABEL;
        const lb = run.labels && typeof run.labels[p.b] === 'string' && run.labels[p.b] ? plain(run.labels[p.b], 80) : EUREKA_PORTFOLIO_NO_LABEL;
        const level = EUREKA_PORTFOLIO_LEVEL_WORDS[p.band] || EUREKA_PORTFOLIO_LEVEL_WORDS.none;
        lines.push((i + 1) + '. ' + la + ' with ' + lb + ': ' + level + ' (' + p.score.toFixed(2) + ')');
      });
    } else {
      lines.push('This run found no pairs to rank.');
    }
    lines.push('');

    const t = run.tail;
    if (t.insufficient_structure) {
      lines.push('Quiet signals: there is not enough structure in the room to tell yet.');
    } else if (t.suspect_noise) {
      lines.push('Quiet signals: the data looks too noisy to read them.');
    } else {
      lines.push('Quiet signals: ' + t.items.length + ' found.');
    }

    // The movement of the viewed scope only. Never shown for a stub run.
    const mv = run.encoder_kind === 'live' ? snapshotStore.readMovement(roomDir, sid) : null;
    if (mv && mv.encoder_kind === 'live' && !snapshotStore.isSeen(roomDir, mv.movement_id)) {
      const summary = portfolioOffer.composeMovementSummary(mv.counts);
      if (summary) {
        lines.push('');
        lines.push('Since the last run: ' + summary + '.');
        snapshotStore.markSeen(roomDir, mv.movement_id);
      }
    }

    lines.push('');
    lines.push(EUREKA_PORTFOLIO_REFRESH_LINE);
    return lines.join('\n');
  } catch (_e) {
    return noRun;
  }
}

// Phase 412 plan 03 (design 5.10, D-05, JOBK-20): the file-a-source step by flow, the same text as
// commands/file-meeting.md Step 2a (tests/test-412-file-a-source.cjs F6 holds them equal). The handler makes no
// Theo call; the host model calls the guarded brain_ask shim. Only the recipe handle and a fixed generic
// question go in that call (Part 8).
const FILE_A_SOURCE_STEP = 'Before filing, ask Theo how to file this source: call the guarded `brain_ask` with '
  + '`question: "file a source"` and `method_view {name: "file-a-source", depth: "next_step"}` (the mindrian-brain shim). '
  + 'Put no words from the source in the call. Say Theo\'s returned lines word for word. '
  + 'A step with no method reads "practice, no method named". '
  + 'A lesson claim from this source reads "owner tier, proposed", never confirmed. '
  + 'If Theo cannot be read, say so in one line and continue filing.';

// Router 7: meeting (3 commands)
const MEETING_COMMANDS = [
  'file-meeting', 'pipeline', 'speakers'
];

// Router 8: export (7 commands)
const EXPORT_COMMANDS = [
  'export', 'radar', 'dashboard', 'wiki', 'present', 'publish', 'snapshot'
];

// Router 9: orchestration (25 commands; doctor, ignite and vault added by the
// 2026-11-28 parity route cut, navigator decision)
const ORCHESTRATION_COMMANDS = [
  'act', 'act-chain', 'act-swarm', 'act-dry-run',
  'rooms-list', 'rooms-new', 'rooms-open', 'rooms-close', 'rooms-archive', 'rooms-where',
  'scout', 'scout-health', 'scout-deadlines', 'scout-competitors', 'scout-hsi', 'scout-snapshot',
  'reanalyze', 'onboard', 'models', 'admin',
  'hat-briefing', 'scheduled-tasks',
  'doctor', 'ignite', 'vault'
];

// RCA rooms-open-false-success (2026-07-27), structural half.
//
// 18 of the 22 orchestration commands above have no handler; they fall through
// to the generic reference-echo fallback at the bottom of the orchestration
// tool, which returns the command's markdown instruction sheet wrapped in a
// payload that used to end with "Room operation complete - check status". For a
// command that MUTATES STATE, that is a false success: it asserts a completed
// operation that was never attempted. That is exactly how rooms-open reported a
// verified-looking room switch while `room-registry get-active` still returned
// the previous room.
//
// rooms-open is now implemented and executes (see its branch below). rooms-new,
// rooms-close and rooms-archive remain unimplemented BY DESIGN in this RCA's
// scope -- rooms-new has its own separate open RCA with a different root cause
// (.planning/debug/intern-w1-rooms-new-silent-fail.md), and implementing it
// here would collide with that session. What changes is that they can no longer
// claim to have done something. They get an explicit NOT EXECUTED banner and a
// Suggested Next rationale that does not assert completion.
//
// Membership rule, corrected (quick 260903, F-1): a command belongs here if
// ITS DESCRIPTION CLAIMS a write or state change the handler does not perform,
// not, as the original rule read, "mutates persistent state AND has no
// executing branch." That original test silently exempted a family that
// mutates nothing but was still falsely DESCRIBED as an ordinary write (the
// scout family: orchestration's description used to say "the room and scout
// operations are ordinary reads and writes, so use them freely"), so the
// false-claim disease slipped through on a technicality. The honest test asks
// what the description PROMISES, not what the handler TOUCHES. rooms-list and
// rooms-where correctly stay out: their descriptions make no persistence
// claim, so returning documentation instead of data is a genuine capability
// gap, not a false claim about a state change. This set is also reused by the
// room_content tool's own reference-echo group (new-project, setup, update),
// which shares the identical false-completion shape under a different
// description; command names never collide across tools, so one Set safely
// gates both.
const UNIMPLEMENTED_MUTATING_ORCHESTRATION = new Set([
  'rooms-new', 'rooms-close', 'rooms-archive',
  'scout', 'scout-health', 'scout-deadlines', 'scout-competitors', 'scout-hsi', 'scout-snapshot',
  // room_content's F-11..F-14 echo group (Task 3 of 276-08): new-project,
  // setup and update fall through to the identical reference-echo shape
  // (loadReference + loadRoomState + a fireCascade call that RESEARCH
  // assumption A6 measured never reaches a leaf write). help stays out: its
  // description makes no write claim, so returning documentation is its
  // whole job, matching the rooms-list/rooms-where reasoning above.
  'new-project', 'setup', 'update',
  // 2026-11-28 parity route cut: these three CLI commands change state (repair,
  // create a room, write an export) and have no executing MCP branch, so they
  // answer with the NOT EXECUTED banner. 'funding' (room_content) lists, adds and
  // updates trackers, so it answers the same way and points to the instructions.
  'doctor', 'ignite', 'vault', 'funding'
]);

/**
 * Flat array of all 64 CLI command names for parity checking.
 * Maps 1:1 to the 66 .md files in commands/ minus splash (banner-only)
 * and funding (covered by room_content sub-commands) = 64 routed commands.
 *
 * CLI command names are used (not router sub-command names) for parity validation.
 * Some CLI commands map to multiple router sub-commands (e.g., "room" -> status/analyze/etc).
 */
const ALL_TOOL_COMMANDS = [
  // room_state (CLI names)
  'status', 'room', 'suggest-next',
  // room_content (CLI names)
  'new-project', 'setup', 'update', 'help',
  'opportunities', 'persona', 'funding',
  // room_graph (CLI names)
  'graph', 'query', 'reason', 'visualize',
  // methodology
  ...METHODOLOGY_COMMANDS,
  // analysis - CLI names for causal subcommands
  'analyze-systems', 'analyze-timing', 'find-bottlenecks', 'root-cause',
  'systems-thinking', 'macro-trends', 'explore-trends', 'explore-futures',
  'dominant-designs', 'scenario-plan', 'causal',
  // intelligence
  ...INTELLIGENCE_COMMANDS,
  // meeting - CLI names
  'file-meeting', 'pipeline', 'speakers',
  // export - CLI names
  'export', 'radar', 'dashboard', 'wiki', 'present', 'publish', 'snapshot',
  // orchestration - CLI names
  'act', 'rooms', 'scout', 'reanalyze', 'onboard', 'models', 'admin',
  'hat-briefing', 'scheduled-tasks',
  'doctor', 'ignite', 'vault'
];

// Write-tools that trigger intelligence cascade after operations
const WRITE_TOOLS = new Set([
  'file-opportunity', 'create-funding', 'update-funding-stage',
  'generate-personas', 'invoke-persona', 'new-project', 'setup', 'update',
  'graph-index', 'graph-rebuild', 'reasoning-generate',
  'file-meeting'
]);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Build a text response in MCP tool format.
 * @param {string} text - Response text
 * @param {boolean} [isError=false] - Whether this is an error response
 */
function textResponse(text, isError) {
  const result = { content: [{ type: 'text', text }] };
  if (isError) result.isError = true;
  return result;
}

/**
 * Quick 260903-kwl. Per `.planning/debug/meeting-file-meeting-false-success.md`,
 * a model reading an ok-shaped tool response has no other way to tell a
 * scaffolding tool (reference-only, writes nothing) apart from a write tool;
 * false confidence in a completed write is worse than a visible gap, so every
 * reference-only meeting branch leads with this exact, machine-checkable marker.
 */
const NO_WRITE_MARKER = '**filed: false**';

// QA-02 Q-21: the methodology, analysis and intelligence commands that answer with buildContext (or with a
// pointer to another tool) compute nothing on room notes and write no file. Their answer leads with this exact line,
// so the reader knows before the method text that no result was produced. Pinned by
// tests/test-qa02-q21-text-only.cjs.
const TEXT_ONLY_LINE = 'Method text only, nothing computed: this answer is instructions and the room state, not a result. '
  + 'No analysis ran on room notes and no file was written.';
const SCIENTIFIC_ROADMAP_LINE = 'Method text plus a read-only entry check: the method part computes nothing; the entry proposal and the step status below were read from the room.';

function textOnly(body) {
  return TEXT_ONLY_LINE + '\n\n' + body;
}

// Quick 261127-bnd, F10: the orchestration `admin` command answers with this one line.
// lib/mcp has no identity check, so the admin text never leaves through this server.
// The enum and the description are unchanged on purpose (pinned fixtures).
const ADMIN_NOT_AVAILABLE_LINE = 'Not available here: this server does not run the admin command and does not return its text. Nothing ran and nothing changed.';

/**
 * Build the leading no-write banner every meeting branch uses, so the
 * NO_WRITE_MARKER literal appears exactly once in this file.
 * @param {string} realPathSentence - names the real write path for this branch
 * @returns {string} e.g. "**filed: false** Nothing was written; call artifact_file to file this content."
 */
function noWriteBanner(realPathSentence) {
  return `${NO_WRITE_MARKER} ${realPathSentence}`;
}

/**
 * Format a Suggested Next section for pipeline chaining (MCP-05).
 *
 * Phase 369.25 plan 21 (FBRIEF-04, Pitfall 19: footers are many): no tool footer recommends a command on its own any
 * more. The footer keeps its marker (17+ test files split a response on `## Suggested Next`) and points at the one
 * decision path: suggest_next, and the nest's BRIEF.md, both composed by lib/core/feyminto/next-move.cjs
 * nextMoveForSection, the same function the navigation engine reads. It names no other command, so a footer can
 * never disagree with the decision path. The Phase 205-01 surface fence stays as it was: a call site that offered a
 * plumbing (surface:internal) command still emits nothing (tests/test-205-surface-fence.cjs pins the filterToNavigator
 * call here), though what it would have offered is never echoed. The signature is unchanged so every call site stays
 * as it was.
 * @param {string} tool - MCP tool name (unused: the footer no longer echoes the call site's recommendation)
 * @param {Object} args - Tool arguments (read only for the surface fence; never echoed)
 * @param {string} rationale - The call site's rationale (unused: it described a recommendation this footer no longer makes)
 * @returns {string} Formatted markdown section
 */
function formatSuggestedNext(tool, args, rationale) { // eslint-disable-line no-unused-vars
  const offered = args && args.command;
  if (offered && filterToNavigator([offered]).length === 0) {
    return '';
  }
  return '\n\n## Suggested Next\n\n**Tool:** `suggest_next`\n**Rationale:** The next move comes from this nest\'s FeyMinto brief (one decision path). Call suggest_next, or read the nest\'s BRIEF.md.';
}

/**
 * 354-09 (THEO-01 executable-chain validation, T-354-19): the response for
 * act / act-chain / act-swarm when brainRouter.validateChain rejects the
 * recommendation's chain. No pipelineState.initChain and no loadReference
 * call happens for a rejected chain -- the caller returns this response
 * BEFORE either -- so a chain the methodology registry cannot run never
 * becomes the room's active pipeline state.
 * @param {object} rec - the brainRouter.recommend() result
 * @param {{valid: boolean, reason?: string}} validation
 * @returns {string}
 */
function renderNotExecutable(rec, validation) {
  const parts = [
    '## Framework Recommendation (not executable)',
    `\n**Chain:** ${Array.isArray(rec.chain) ? rec.chain.join(' -> ') : ''}`,
    `**Source:** ${rec.source}`,
    `**Reason:** ${validation && validation.reason}`,
  ];
  if (Array.isArray(rec.frameworks) && rec.frameworks.length > 0) {
    parts.push(`**Frameworks considered:** ${rec.frameworks.join(', ')}`);
  }
  return parts.join('\n') + formatSuggestedNext(
    'orchestration',
    { command: 'act-dry-run' },
    'Chain failed validation - run act-dry-run to inspect the rejected chain before retrying'
  );
}

/**
 * 354-09 (THEO-01 provenance): renders the '**Provenance:**' line a valid,
 * Brain-sourced recommendation carries -- rec.chain_type
 * ('ranked_candidates', never 'feeds_into') and, when present,
 * rec.provenance.method. Returns '' for a local recommendation (no
 * chain_type at all), so the existing act/act-chain/act-swarm layout is
 * unchanged for the local-fallback path.
 * @param {object} rec - the brainRouter.recommend() result
 * @returns {string}
 */
function renderProvenanceLine(rec) {
  if (!rec.chain_type) return '';
  const method = rec.provenance && rec.provenance.method;
  return `\n**Provenance:** ${rec.chain_type}${method ? ' (' + method + ')' : ''}`;
}

// Phase 412 plans 02 and 09 (412-DESIGN.md r7 5.9, OR-412-7, Part 12 "words, no scores or counts"): the act
// outputs show no confidence number. Plan 02 removed the Theo number (brain-client _blendConfidence); plan 09
// removed the local number (local heuristic, routing table). The recommendation confidence stays model data for
// ordering only; it never reaches the person.

// Grouped orchestration sub-commands (rooms-new, scout-health, act-chain, ...)
// fall back to their command FAMILY base file. Closed map by design: dozens of
// unrelated commands contain hyphens (find-bottlenecks, act-on-insight class
// names, ...), so a generic split-on-hyphen would make unknown commands
// accidentally resolve and violate the null contract.
const GROUPED_PREFIX_FALLBACK = {
  'rooms-': 'rooms',
  'scout-': 'scout',
  'act-': 'act',
};

/**
 * Load a methodology/command reference file from references/methodology/.
 * Falls back to the command's CLI reference in commands/, then to the
 * command FAMILY base file for grouped sub-commands. Router 9 registers
 * grouped sub-commands but instruction files ship per command FAMILY; the
 * reference IS the instruction set, so a miss is a silent no-op.
 */
// Phase 416 L7 (F9, R6): a reply never carries an internal .planning/ path. Reference and command
// files keep their text; the path is replaced at the reply boundary, in this one place.
const INTERNAL_PATH_RE = /`?\.planning\/[^\s`'")\]]*`?/g;
function stripInternalPaths(text) {
  if (typeof text !== 'string') return text;
  return text.replace(INTERNAL_PATH_RE, 'an internal MindrianOS record');
}

function loadReference(pluginRoot, command) {
  return stripInternalPaths(loadReferenceRaw(pluginRoot, command));
}

function loadReferenceRaw(pluginRoot, command) {
  // Try methodology references first
  const methodRef = safeReadFile(path.join(pluginRoot, 'references', 'methodology', `${command}.md`));
  if (methodRef) return methodRef;

  // Fall back to CLI command reference
  const cmdRef = safeReadFile(path.join(pluginRoot, 'commands', `${command}.md`));
  if (cmdRef) return cmdRef;

  // Grouped-prefix fallback: exact-name lookups stay first so a future
  // per-subcommand file (e.g. commands/rooms-new.md) wins automatically.
  for (const [prefix, base] of Object.entries(GROUPED_PREFIX_FALLBACK)) {
    if (command.startsWith(prefix)) {
      const familyRef = safeReadFile(path.join(pluginRoot, 'commands', `${base}.md`));
      if (familyRef) return familyRef;
    }
  }

  return null;
}

/**
 * Load current room state (STATE.md contents). Returns empty string if unavailable.
 */
function loadRoomState(roomDir) {
  const stateOps = require('../core/state-ops.cjs');
  try {
    return stateOps.getState(roomDir) || '';
  } catch (_e) {
    return '';
  }
}

/**
 * Phase 364 Plan 08 (Tri-Polar, NV-2, ROOT): the status block the methodology
 * tool appends for `scientific-roadmap` on Desktop and Cowork. Entry check
 * first (read-only, no Theo call); Theo is read only when a WHAT exists, so an
 * empty room routes to /mos:analyze-needs and makes zero Theo calls. Only the
 * framework name and a fixed problem-type enum ever cross to the brain client
 * (Canon Part 8). Never throws: every failure is one plain status line.
 *
 * @param {string} roomDir
 * @param {string} [surface] - this process's detected surface ('cli'|'desktop'|'cowork')
 * @returns {Promise<string>}
 */
async function scientificRoadmapStatus(roomDir, surface) {
  const head = '\n\n## Scientific Roadmapping status\n\n';
  const desktopLine = '\nOn Claude Desktop and Cowork: run each gate with gate_render and gate_answer; when the walk is done, plan with research_run op plan using a question_set on template scientific-roadmapping with command /mos:scientific-roadmap. Filing research-plan/PLAN.md runs in Claude Code; the research run itself files through /mos:research on every surface.\n';
  let entry;
  let entryText;
  try {
    const sre = require('../core/research-planner/sr-entry.cjs');
    entry = sre.resolveEntry(roomDir, {});
    // Phase 364 Plan 14: the stamp lines of a filed finding follow the real
    // surface (desktop prose on Claude Desktop, the cli form on cli and cowork).
    entryText = sre.renderEntry(entry, { surface: surface });
  } catch (_e) {
    return head + 'The entry check is unavailable right now, so no status is shown. Start from /mos:analyze-needs if no WHAT is on file.\n' + desktopLine;
  }
  let out = head + entryText;
  if (entry && entry.route !== 'define_what') {
    try {
      const srs = require('../core/research-planner/sr-steps.cjs');
      const steps = await srs.readSrSteps({});
      const coverage = await srs.readCoverage({});
      out += '\n' + srs.renderStatus({ steps: steps, coverage: coverage });
    } catch (_e) {
      out += '\nTheo step status is unavailable right now. Offer /mos:research directly for the question at hand.\n';
    }
  }
  return out + desktopLine;
}

/**
 * Build combined context: reference + room state + user focus.
 */
function buildContext(pluginRoot, roomDir, command, userContext) {
  const ref = loadReference(pluginRoot, command);
  const state = loadRoomState(roomDir);

  const parts = [`## Command: ${command}`];
  if (state) parts.push(`\n### Room State\n${state}`);
  if (ref) parts.push(`\n### Reference\n${ref}`);
  if (userContext) parts.push(`\n### Focus\n${userContext}`);
  if (!ref) parts.push(`\n> Note: No reference file found for "${command}". Available commands in this group will still work.`);

  return parts.join('\n');
}

/**
 * Run the Stage 1-4 research pipeline (context extraction + web fetch) for
 * the intelligence tool's `research` command.
 *
 * intern-w1-research-reach-broken: this command used to fall through to
 * buildContext(), which only reads commands/research.md off disk and echoes
 * it back - zero fetch, for any input. This wires the two modules
 * commands/research.md itself documents as the MCP execution layer:
 *   Stage 1+2+3 research-context-extractor.cjs::extractContext()
 *   Stage 4     lib/lens-engine/source-lens-driver.cjs::runSourceLens()
 *
 * Stage 5 (presentation) is this function's return value. Stage 6 (F.1
 * filing selector) and Stage 7 (findings-wirer) are NOT run here: filing a
 * finding is a human decision (commands/research.md hitl_shape: F.8,
 * plan_gated: true; Canon Part 9 role 5 - Larry proposes, the human
 * decides), and a single synchronous MCP tool call has no channel to collect
 * that decision. The response names the filing step as the next move instead
 * of auto-wiring it.
 *
 * @param {string} roomDir - Active room directory
 * @param {string} topic - The research question/topic
 * @param {Object} [opts] - Optional overrides
 * @param {Function} [opts._fetchCorpus] - Test seam forwarded to
 *   runSourceLens (mirrors the seam tests/test-131-source-lens-driver.cjs
 *   already uses) so this can be tested hermetically, no live network.
 * @returns {Promise<string>} Formatted findings response
 */
async function runResearchPipeline(roomDir, topic, opts) {
  const { extractContext } = require('../core/research-context-extractor.cjs');
  const { runSourceLens } = require('../lens-engine/source-lens-driver.cjs');
  // lib/mcp/tool-router.cjs is NOT on the room-db.cjs substrate allow-list
  // (scripts/check-substrate.cjs), so it must never require room-db.cjs
  // directly. navigation.cjs already re-exports the exact caller-owned-handle
  // door built for this (Phase 135-01, the same pattern scripts/intent-
  // classifier.cjs uses): openRoomDbForCaller returns null on a cold room
  // instead of throwing or creating room.db as a read-only research call's
  // side effect.
  const navigation = require('../core/navigation.cjs');
  const db = navigation.openRoomDbForCaller(roomDir);
  const options = (opts && typeof opts === 'object') ? opts : {};

  try {
    // Same research pipe contract as lib/core/intel-pipeline.cjs defaultResearchFn
    // (the second caller of extractContext + runSourceLens); change together.
    const extracted = extractContext({ roomDir, topic, db });
    let driverResult;
    try {
      driverResult = await runSourceLens({
        roomDir,
        topic,
        lensSet: extracted.lens_set,
        preflight: extracted.preflight,
        stage: 'explore',
        _fetchCorpus: options._fetchCorpus,
        db,
      });
    } catch (_e) {
      driverResult = { ok: false, reason: 'driver_threw' };
    }

    const parts = ['## research'];
    if (extracted.context_summary) parts.push(`\n### Context\n${extracted.context_summary}`);

    if (!driverResult || driverResult.ok === false) {
      parts.push(`\n### Findings\nNo findings retrieved (${(driverResult && driverResult.reason) || 'fetch unavailable'}). Try again or give a more specific topic.`);
      return parts.join('\n');
    }

    const findings = Array.isArray(driverResult.findings) ? driverResult.findings : [];
    if (findings.length === 0) {
      parts.push('\n### Findings\nNo findings cleared the evidence-tier threshold for this stage.');
    } else {
      parts.push('\n### Findings');
      findings.forEach((f, i) => {
        const title = f.title || '(untitled)';
        const tier = f.evidence_tier || 'unknown-tier';
        const summary = f.summary || '';
        const source = f.source || 'unknown';
        const url = f.url || 'no url';
        const retrievedAt = f.retrieved_at || 'unknown';
        parts.push(`\n${i + 1}. **${title}** [${tier}]\n   ${summary}\n   Source: ${source} - ${url} (retrieved ${retrievedAt})`);
      });
      parts.push('\n### Filing decision needed\nEach finding above needs a human filing decision (file to a section, defer, or reject) before it becomes room graph data - this pipeline surfaces findings, it does not auto-file them.');
    }

    return parts.join('\n');
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
}

/**
 * Fire intelligence cascade after a write operation.
 * Non-blocking - failures never break the tool response.
 * @param {string} roomDir
 * @param {string} command - The command that triggered the write
 * @param {string} [section] - Section context
 * @param {Object} [result] - Result from the write operation (may contain filePath)
 */
async function fireCascade(roomDir, command, section, result) {
  try {
    const { runCascade } = require('../core/intelligence-cascade.cjs');
    const filePath = (result && result.filePath) || '';
    await runCascade(roomDir, { trigger: 'mcp-tool', filePath, section: section || '' });
  } catch (_e) {
    // Cascade failures must never break tool responses
  }
}

/**
 * Phase 232.1 / D-07: the single-room density line folded into room_state.
 *
 * WHY THIS DOOR. Same in-file precedent as runResearchPipeline above:
 * lib/mcp/tool-router.cjs is NOT on the room-db.cjs substrate allow-list
 * (scripts/check-substrate.cjs), so it must never require room-db.cjs or
 * node:sqlite directly; navigation.cjs already re-exports the door. But this
 * function reaches for the READ-ONLY sibling door Plan 232.1-01 built
 * (openRoomDbReadOnlyForCaller), NEVER openRoomDbForCaller. The reason is
 * D-04's central finding: openRoomDbForCaller delegates to room-db.cjs's
 * openRoomDb, which mkdirSync's, runs 13 CREATE TABLE IF NOT EXISTS statements
 * and 5 migrations on EVERY open. A status line must never be able to trigger
 * a schema migration as a side effect of merely being READ (T-232.1-06).
 *
 * WHY activeRoomDir. The caller MUST pass the per-call-resolved activeRoomDir
 * (resolveWriteTargetDir's return value), never registerRouterTools' frozen
 * boot-time roomDir closure. Reading the wrong variable is the documented root
 * cause of the intern-w1-room-state-false-empty bug class (232.1-PATTERNS.md):
 * a mid-session room switch would leave this line reporting a DIFFERENT room's
 * counts as if they were the bound room's (T-232.1-07).
 *
 * COPY (D-06). Raw counts, one noun, no adjective. Never "density", never
 * "dense"/"sparse"/"at risk"/"healthy" - a count is a measurement, not a
 * health claim. Same guard the doctor module's rendered detail carries.
 *
 * The two count queries are fixed string literals against hardcoded table
 * names with zero interpolation (T-232.1-09). The per-query try/catch is the
 * repo's schema-less-safe idiom (D-05: a room.db with no nodes/edges tables
 * reports 0, never throws). It is deliberately re-implemented here rather than
 * imported from lib/core/doctor/room-graph-density-module.cjs's countTable:
 * lib/mcp/ must not depend on lib/core/doctor/, so this two-line duplication
 * is the intended Canon Part 8/9 layering cost, not an oversight.
 *
 * @param {string} activeRoomDir - the LIVE active room dir, not the boot-time one
 * @returns {string} a leading-blank-line-prefixed line, or '' if anything fails
 */
function roomDensityLine(activeRoomDir) {
  const navigation = require('../core/navigation.cjs');
  let db = null;
  try {
    db = navigation.openRoomDbReadOnlyForCaller(activeRoomDir);
    if (!db) return '\n\nLocal graph: 0 nodes, 0 edges (no room.db yet).';
    let n = 0;
    let e = 0;
    try { n = db.prepare('SELECT count(*) AS c FROM nodes').get().c; } catch (_e) { n = 0; }
    try { e = db.prepare('SELECT count(*) AS c FROM edges').get().c; } catch (_e) { e = 0; }
    return '\n\nLocal graph: ' + n + ' nodes, ' + e + ' edges.';
  } catch (_e) {
    return '';
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
}

// ---------------------------------------------------------------------------
// Router registration
// ---------------------------------------------------------------------------

/**
 * Register all 9 hierarchical router tools on the MCP server.
 *
 * @param {import('@modelcontextprotocol/server').McpServer} server
 * @param {string} roomDir - Absolute path to the Data Room
 * @param {string} pluginRoot - Absolute path to the plugin root
 * @param {{ full: string }} larryContext - Larry personality context
 * @param {string} [surface] - this process's detected surface name ('cli'|'desktop'|'cowork'),
 *   threaded into resolveWriteTargetDir so session-aware write resolution can
 *   be gated per-surface behind MINDRIAN_MCP_FIRST (D-07, Phase 198-02)
 */
function registerRouterTools(server, roomDir, pluginRoot, larryContext, surface) {
  // Phase 395 plan 12: the boot-time room under a second name. Each router
  // handler that used the closure roomDir declares its own per-call
  // `const roomDir = resolveToolRoomDir(extra, bootRoomDir, surface);`.
  const bootRoomDir = roomDir;
  // -------------------------------------------------------------------------
  // 1. room_state - room health, state, and recommendations (5 commands)
  // -------------------------------------------------------------------------
  // Phase 266-02: this description used to splice the first 80 characters of
  // a trimmed voice-dna.md excerpt onto the end of a fixed prefix, which
  // shipped a raw markdown H1 and a mid-word cut to every host on every
  // surface. An arbitrary byte offset into a prose file cannot be made to
  // land on a sentence boundary, so the description is authored, not
  // borrowed. Pinned by tests/test-266-room-state-description.cjs.
  server.registerTool(
    'room_state',
    {
      title: 'Room State',
      description: 'Check room health and state and get framework recommendations for a Data Room. Use command=status for a one-line health read, analyze for a full section-by-section room analysis, compute-state to recompute STATE.md from what is on disk, get-state to read the current STATE.md, and suggest-next for the recommended next move. Reach for this before proposing work in a room so the suggestion is grounded in the room\'s real state rather than the conversation.',
      inputSchema: z.object({
        command: z.enum(ROOM_STATE_COMMANDS)
          .describe('Room state operation to perform'),
        section: sectionOptional
          .describe('Section name for section-specific operations'),
      }),
    },
    async ({ command, section }, extra) => {
      // Phase 87-04: MCP path MUST use the async entry point so analyzeRoom's
      // subprocess call does not block the handler loop. Importing bare
      // './room-ops.cjs' would trip the MOS_DEP_ROOM_OPS_LEGACY warning.
      const roomOps = require('../core/room-ops-async.cjs');
      const stateOps = require('../core/state-ops.cjs');
      // intern-w1-room-state-false-empty: these 5 read branches used to read
      // the boot-time closure roomDir directly, so a mid-session room switch
      // (or a room created after the MCP daemon booted) was invisible here.
      // Re-resolve per call so status/analyze/compute-state/get-state/
      // suggest-next never report against a stale boot-time directory.
      //
      // Phase 248-01 (research pitfall 9): these are READS. They used to ride
      // resolveWriteTargetDir (the WRITE resolver, whose forWrite semantics
      // add a `.room-root` cwd walk-up leg that must never leak into a read
      // -- the exact reason core resolveSessionRoom excludes it, per its own
      // header). Split onto sessionRoom.resolveSessionRoomDir, the read-side
      // wrapper, instead. `sessionId` (per-connection, undefined on
      // stdio/legacy) and `surface` (this function's own outer parameter,
      // already in scope) are threaded through as ctx.
      const sessionId = resolveEffectiveSessionId(undefined, extra);
      // RCA desktop-session-binding-fallback: resolve through the ONE resolver
      // with its `source`, so an unbound session reading the registry's active
      // room is told so (a read may show it; it must never read as a binding).
      const roomResolution = sessionRoom.resolveMcpSessionRoom({ sessionId: sessionId, ctx: { fallbackRoomDir: roomDir, surface: surface } });
      const activeRoomDir = roomResolution.dir;
      const roomBindingLabel = sessionRoom.describeRoomBinding(roomResolution);
      const roomBindingLine = roomBindingLabel.bound ? '' : '\n\n> ' + roomBindingLabel.note;

      switch (command) {
        case 'status': {
          const state = stateOps.getState(activeRoomDir);
          const response = state || 'No room initialized. Run new-project to create one.';
          return textResponse(response + roomDensityLine(activeRoomDir) + roomBindingLine + formatSuggestedNext('room_state', { command: 'analyze' }, 'Room status retrieved - run full analysis to detect patterns and gaps'));
        }
        case 'analyze': {
          const analysis = await roomOps.analyzeRoom(activeRoomDir);
          return textResponse(analysis + formatSuggestedNext('room_graph', { command: 'graph-stats' }, 'Room analysis complete - check graph for relationship patterns'));
        }
        case 'compute-state': {
          const computed = stateOps.computeState(activeRoomDir);
          return textResponse(computed + formatSuggestedNext('room_state', { command: 'suggest-next' }, 'State updated - get framework recommendation for current stage'));
        }
        case 'get-state': {
          const state = stateOps.getState(activeRoomDir);
          return textResponse((state || 'No STATE.md found in room.') + roomDensityLine(activeRoomDir) + roomBindingLine + formatSuggestedNext('room_state', { command: 'analyze' }, 'State retrieved - run analysis to detect intelligence patterns'));
        }
        case 'suggest-next': {
          const ref = loadReference(pluginRoot, 'suggest-next');
          const state = loadRoomState(activeRoomDir);
          const parts = ['## suggest-next'];
          if (state) parts.push(`\n### Current Room State\n${state}`);
          if (ref) parts.push(`\n### Reference\n${ref}`);
          else parts.push('\n> Reference file for "suggest-next" not found.');
          return textResponse(parts.join('\n') + formatSuggestedNext('methodology', { command: 'diagnose' }, 'Framework recommendation provided - diagnose room to identify starting point'));
        }
        default:
          return textResponse(`Unknown room_state command: ${command}`, true);
      }
    }
  );

  // -------------------------------------------------------------------------
  // 2. room_content - projects, opportunities, funding, personas (15 commands)
  // -------------------------------------------------------------------------
  server.registerTool(
    'room_content',
    {
      title: 'Room Content',
      description: 'This tool manages the entities that live inside a room: projects, opportunities, funding stages, personas, and detected integrations. The genuine WRITE surface is file-opportunity, create-funding, update-funding-stage and generate-personas; the last routes to /mos:persona --parallel by default and only writes for an explicit preview, so reach for this tool when room content needs to be added or changed. new-project, setup and update return the operation\'s instructions plus current room context rather than performing it; run the matching /mos: CLI command (new-project, setup or update) for the actual step. invoke-persona READS an existing persona document and returns it; it performs no write of its own. Use room_state instead when you only need to READ the room: its health, computed stage, or a suggested next move. room_state never mutates anything; the four listed commands above do, and the rest of this tool\'s commands return references or reads.',
      inputSchema: z.object({
        command: z.enum(ROOM_CONTENT_COMMANDS)
          .describe('Room content operation to perform'),
        section: sectionOptional
          .describe('Section name or JSON data for operations'),
        context: z.string().optional()
          .describe('Additional context for the operation'),
      }),
    },
    async ({ command, section, context }, extra) => {
      const roomDir = resolveToolRoomDir(extra, bootRoomDir, surface);
      // Phase 198-02 (SPEC-1): this connection's sessionId, when the SDK
      // transport supplies one (flag-ON HTTP path; undefined on stdio/legacy).
      // Threaded into every WRITE call site below via resolveWriteTargetDir.
      const sessionId = resolveEffectiveSessionId(undefined, extra);

      // Quick 261223-5bs: the strict mode switch in chat (setup, "privacy on",
      // "privacy off", "privacy status"). It draws a card and writes nothing;
      // the write runs after gate_answer, so the room is resolved the same way
      // that gate_answer resolves it (no cwd walk-up leg).
      if (command === 'setup' && /^\s*privacy(\s+(on|off|status))?\s*$/i.test(String(context || ''))) {
        const out = await require('./privacy-switch.cjs').handlePrivacy({
          server: server,
          extra: extra,
          sessionId: sessionId,
          surface: surface,
          context: context,
          resolveWriteRoom: () => sessionRoom.resolveMcpWriteRoom({ sessionId: sessionId, ctx: { fallbackRoomDir: bootRoomDir, surface: surface } }),
        });
        return textResponse(JSON.stringify(out, null, 2), out.ok === false);
      }

      switch (command) {
        case 'new-project':
        case 'setup':
        case 'update':
        case 'funding':
        case 'help': {
          const ref = loadReference(pluginRoot, command);
          const state = loadRoomState(roomDir);
          const parts = [`## ${command}`];
          // Task 3 of 276-08 (F-11..F-14). new-project/setup/update are
          // DESCRIBED as instructions-only (Move 1 above) but this branch used
          // to silently omit any disclosure; they now carry the shipped
          // NOT-EXECUTED banner via the same corrected membership set Task 1
          // extended. help stays out: it makes no write claim.
          const unimplementedMutation = UNIMPLEMENTED_MUTATING_ORCHESTRATION.has(command);
          if (unimplementedMutation) {
            parts.push(`\n> **NOT EXECUTED.** This returns the \`${command}\` instructions, not a completed operation. Nothing has changed yet. Follow the Reference steps below and verify the result before reporting success.`);
          }
          if (state) parts.push(`\n### Current Room State\n${state}`);
          // Rule 1 bug fix: the pre-existing code bound this "not found" line
          // to `if (context) ... else ...`, so it fired whenever NO context
          // was supplied, regardless of whether the reference was actually
          // found - the inverse of Move 3's intent. Corrected to gate on `ref`.
          if (ref) parts.push(`\n### Reference\n${ref}`);
          else parts.push(`\n> Reference file for "${command}" not found.`);
          if (context) parts.push(`\n### Focus\n${context}`);
          const response = parts.join('\n');
          // Fire cascade for write operations
          if (WRITE_TOOLS.has(command)) {
            await fireCascade(roomDir, command, section);
          }
          // Move 4: the shared "Content updated - analyze room..." rationale
          // asserted a completion none of these four branches perform. help
          // gets its own honest, non-mutation rationale; the other three get
          // the same "Instructions returned" template used everywhere else
          // in this file for the identical shape.
          const suggestedNext = unimplementedMutation
            ? formatSuggestedNext('room_state', { command: 'status' }, 'Instructions returned - run them, then check status to confirm what actually changed')
            : formatSuggestedNext('room_state', { command: 'status' }, 'Reference returned - check room status if you want to see current content');
          return textResponse(response + suggestedNext);
        }
        case 'detect-integrations': {
          const integrationRegistry = require('../core/integration-registry.cjs');
          const integResult = integrationRegistry.detectIntegrations({ workDir: roomDir });
          return textResponse(JSON.stringify(integResult, null, 2) + formatSuggestedNext('room_content', { command: 'setup' }, 'Integrations detected - run setup to configure discovered services'));
        }
        case 'scan-opportunities': {
          const opportunityOps = require('../core/opportunity-ops.cjs');
          // Phase 386 plan 23: `section` optionally carries the approval token returned in approval_required.
          const scanResult = await opportunityOps.scanOpportunities(roomDir, { approval: typeof section === 'string' && section ? section : undefined });
          if (scanResult.approval_required) {
            return textResponse(JSON.stringify(scanResult, null, 2) + formatSuggestedNext('room_content', { command: 'scan-opportunities' }, 'Approval needed - show the exact searches to the navigator, then call again with the token in the section argument'));
          }
          return textResponse(JSON.stringify(scanResult, null, 2) + formatSuggestedNext('room_content', { command: 'list-opportunities' }, 'Scan complete - list discovered opportunities for review'));
        }
        case 'list-opportunities': {
          const opportunityOps = require('../core/opportunity-ops.cjs');
          const listResult = opportunityOps.listOpportunities(roomDir);
          return textResponse(JSON.stringify(listResult, null, 2) + formatSuggestedNext('room_content', { command: 'file-opportunity' }, 'Opportunities listed - file the most promising one to your room'));
        }
        case 'file-opportunity': {
          const opportunityOps = require('../core/opportunity-ops.cjs');
          let oppData;
          try {
            oppData = section ? JSON.parse(section) : {};
          } catch (_e) {
            return textResponse('Invalid JSON in section parameter for file-opportunity', true);
          }
          // 87-05: validate opportunity payload structure before filing (CASCADE-05)
          let validatedOpp;
          try {
            validatedOpp = opportunitySchema.parse(oppData);
          } catch (zodErr) {
            return textResponse('Invalid opportunity payload: ' + (zodErr && zodErr.message ? zodErr.message : String(zodErr)), true);
          }
          // Re-resolve the live active room per call so a mid-session
          // set-active routes the write to the CURRENT room, not the frozen
          // boot-time roomDir (todo room-content-file-opportunity-misroutes).
          const writeTarget = resolveWriteTargetOrRefusal(sessionId, roomDir, surface);
          if (!writeTarget.ok) return refusalResponse(writeTarget.refusal);
          const targetDir = writeTarget.dir;
          const fileResult = opportunityOps.fileOpportunity(targetDir, validatedOpp);
          await fireCascade(targetDir, command, section, fileResult);
          return textResponse(JSON.stringify(fileResult, null, 2) + formatSuggestedNext('room_state', { command: 'analyze' }, 'Opportunity filed - analyze room to detect cross-section patterns'));
        }
        case 'list-funding': {
          const opportunityOps = require('../core/opportunity-ops.cjs');
          const fundResult = opportunityOps.listFunding(roomDir);
          return textResponse(JSON.stringify(fundResult, null, 2) + formatSuggestedNext('room_content', { command: 'create-funding' }, 'Funding listed - create a new funding tracker if needed'));
        }
        case 'create-funding': {
          const opportunityOps = require('../core/opportunity-ops.cjs');
          let fundData;
          try {
            fundData = section ? JSON.parse(section) : {};
          } catch (_e) {
            return textResponse('Invalid JSON in section parameter for create-funding', true);
          }
          if (!fundData.slug || !fundData.source) {
            return textResponse('create-funding requires { slug, source } in section parameter', true);
          }
          // Same frozen-roomDir misroute as file-opportunity: re-resolve live.
          const writeTarget = resolveWriteTargetOrRefusal(sessionId, roomDir, surface);
          if (!writeTarget.ok) return refusalResponse(writeTarget.refusal);
          const targetDir = writeTarget.dir;
          const createResult = opportunityOps.createFunding(targetDir, fundData.slug, fundData.source);
          await fireCascade(targetDir, command, section, createResult);
          return textResponse(JSON.stringify(createResult, null, 2) + formatSuggestedNext('room_content', { command: 'update-funding-stage' }, 'Funding created - update its stage as progress is made'));
        }
        case 'update-funding-stage': {
          const opportunityOps = require('../core/opportunity-ops.cjs');
          let stageData;
          try {
            stageData = section ? JSON.parse(section) : {};
          } catch (_e) {
            return textResponse('Invalid JSON in section parameter for update-funding-stage', true);
          }
          if (!stageData.slug || !stageData.stage) {
            return textResponse('update-funding-stage requires { slug, stage, note? } in section parameter', true);
          }
          // Same frozen-roomDir misroute as file-opportunity: re-resolve live.
          const writeTarget = resolveWriteTargetOrRefusal(sessionId, roomDir, surface);
          if (!writeTarget.ok) return refusalResponse(writeTarget.refusal);
          const targetDir = writeTarget.dir;
          const updateResult = opportunityOps.updateFundingStage(targetDir, stageData.slug, stageData.stage, stageData.note || '');
          await fireCascade(targetDir, command, section, updateResult);
          return textResponse(JSON.stringify(updateResult, null, 2) + formatSuggestedNext('room_state', { command: 'status' }, 'Funding stage updated - check room status for pipeline overview'));
        }
        case 'generate-personas': {
          const personaOps = require('../core/persona-ops.cjs');
          // Phase 265-16 (T-265-72): the DEFAULT is the ROUTE response (writes
          // nothing, no personas/ dir) naming /mos:persona --parallel as the
          // surface that actually reasons. The preview opt-in rides the SAME
          // optional-JSON-via-`section` idiom invoke-persona already uses
          // below (T-265-75: no new key added to this tool's schema) -- pass
          // { "mode": "preview" } in `section` for the labelled template-only
          // quick preview.
          let genOpts;
          try {
            genOpts = section ? JSON.parse(section) : undefined;
          } catch (_e) {
            genOpts = undefined;
          }
          const genResult = personaOps.generatePersonas(roomDir, genOpts);
          await fireCascade(roomDir, command, section, genResult);
          return textResponse(JSON.stringify(genResult, null, 2) + formatSuggestedNext('room_content', { command: 'list-personas' }, 'Deep review runs in Claude Code as /mos:persona --parallel. On this surface analyze-perspectives gives the fast look: one pass, not an independent review.'));
        }
        case 'list-personas': {
          const personaOps = require('../core/persona-ops.cjs');
          const personas = personaOps.listPersonas(roomDir);
          return textResponse(JSON.stringify(personas, null, 2) + formatSuggestedNext('room_content', { command: 'invoke-persona' }, 'Personas available - invoke one for a specific perspective on your venture'));
        }
        case 'invoke-persona': {
          const personaOps = require('../core/persona-ops.cjs');
          let invokeParams;
          try {
            invokeParams = section ? JSON.parse(section) : {};
          } catch (_e) {
            invokeParams = { hat: section };
          }
          if (!invokeParams.hat) {
            return textResponse('invoke-persona requires a hat color. Pass { "hat": "black", "artifact": "path" } in section parameter.', true);
          }
          const invokeResult = personaOps.invokePersona(roomDir, invokeParams.hat, invokeParams.artifact || null);
          await fireCascade(roomDir, command, section, invokeResult);
          return textResponse(JSON.stringify(invokeResult, null, 2) + formatSuggestedNext('room_content', { command: 'analyze-perspectives' }, 'Persona invoked - run full perspective analysis for all hats'));
        }
        case 'analyze-perspectives': {
          const personaOps = require('../core/persona-ops.cjs');
          let analyzeParams;
          try {
            analyzeParams = section ? JSON.parse(section) : {};
          } catch (_e) {
            analyzeParams = { artifact: section };
          }
          // Phase 400.2-04: this surface has no shell and no agents, so it gives the fast
          // look (quick mode). quickLook is synchronous and makes no fetch.
          const analyzeResult = personaOps.quickLook(roomDir, analyzeParams.artifact || null);
          return textResponse(JSON.stringify(analyzeResult, null, 2) + formatSuggestedNext('room_state', { command: 'analyze' }, 'All perspectives analyzed - check room for new cross-section patterns'));
        }
        default:
          return textResponse(`Unknown room_content command: ${command}`, true);
      }
    }
  );

  // -------------------------------------------------------------------------
  // 3. room_graph - knowledge graph, Minto reasoning, visualization (13 cmds)
  // -------------------------------------------------------------------------
  server.registerTool(
    'room_graph',
    {
      title: 'Room Graph',
      description: "Operate on the room's own knowledge graph: build and repair it (graph-index, graph-rebuild), interrogate it (graph-query, graph-stats), work the Minto reasoning layer over it (reasoning-get, reasoning-generate, reasoning-verify, reasoning-run, reasoning-list, reasoning-frontmatter), and render it (visualize-room, visualize-graph, visualize-chain). Prefer this over the standalone graph_query tool for anything beyond a single read: graph_query only answers a query, while this router also builds, verifies, explains, and draws the graph.",
      inputSchema: z.object({
        command: z.enum(ROOM_GRAPH_COMMANDS)
          .describe('Graph/reasoning/visualization operation'),
        section: sectionOptional
          .describe('Section name, file path, SQL query, or JSON params'),
        query: z.string().optional()
          .describe('SQL query for graph-query command'),
      }),
    },
    async ({ command, section, query }, extra) => {
      const roomDir = resolveToolRoomDir(extra, bootRoomDir, surface);
      switch (command) {
        case 'graph-index': {
          const graphOps = require('../core/graph-ops.cjs');
          if (!section) {
            return textResponse('graph-index requires a file path in the section parameter', true);
          }
          const indexResult = await graphOps.indexArtifact(roomDir, section);
          await fireCascade(roomDir, command, section, indexResult);
          return textResponse(JSON.stringify(indexResult, null, 2) + formatSuggestedNext('room_graph', { command: 'graph-stats' }, 'Artifact indexed - check graph stats for new relationship patterns'));
        }
        case 'graph-rebuild': {
          const graphOps = require('../core/graph-ops.cjs');
          const rebuildResult = await graphOps.rebuildGraph(roomDir);
          await fireCascade(roomDir, command, section, rebuildResult);
          return textResponse(JSON.stringify(rebuildResult, null, 2) + formatSuggestedNext('room_graph', { command: 'graph-stats' }, 'Graph rebuilt - review stats to verify relationship coverage'));
        }
        case 'graph-query': {
          const graphOps = require('../core/graph-ops.cjs');
          const queryStr = query || section;
          if (!queryStr) {
            return textResponse(
              'graph-query requires a SQL query in the query or section parameter.\n\n' +
              '## SQLite LazyGraph Schema Reference\n' +
              'Tables:\n' +
              '- nodes(id TEXT PK, type TEXT, properties TEXT JSON)\n' +
              '  Node types: Artifact, Section, CausalClaim, WhitespaceZone\n' +
              '  Artifact properties: title, section, methodology, created, content_hash\n' +
              '  Section properties: name, label\n\n' +
              '- edges(source TEXT, target TEXT, type TEXT, properties TEXT JSON)\n' +
              '  PK: (source, target, type)\n\n' +
              'Edge types:\n' +
              '- INFORMS (Artifact -> Artifact) - cross-section references via [[wikilinks]]\n' +
              '- CONTRADICTS (Artifact -> Artifact, confidence) - conflicting claims\n' +
              '- CONVERGES (Artifact -> Artifact, term) - themes in 3+ sections\n' +
              '- ENABLES (Artifact -> Artifact) - unblocks another artifact\n' +
              '- INVALIDATES (Artifact -> Artifact) - makes another claim stale\n' +
              '- BELONGS_TO (Artifact -> Section) - section membership\n\n' +
              'Example: SELECT n1.id, n2.id FROM edges e JOIN nodes n1 ON n1.id=e.source JOIN nodes n2 ON n2.id=e.target WHERE e.type=\'CONTRADICTS\'',
              true
            );
          }
          const queryResult = await graphOps.queryGraph(roomDir, queryStr);
          // Quick 261127-bnd (F7): a refusal gets its fixed line and no Suggested Next.
          if (queryResult && queryResult.success === false) {
            return textResponse(queryResult.reason === 'room_db_missing'
              ? 'This room has no graph database yet. Nothing was created.'
              : 'graph-query reads only. Nothing was changed. Send one SELECT, WITH or EXPLAIN statement.', true);
          }
          return textResponse(JSON.stringify(queryResult, null, 2) + formatSuggestedNext('room_graph', { command: 'visualize-graph' }, 'Query results returned - visualize the graph to see structural patterns'));
        }
        case 'graph-stats': {
          const graphOps = require('../core/graph-ops.cjs');
          const statsResult = await graphOps.graphStats(roomDir);
          return textResponse(JSON.stringify(statsResult, null, 2) + formatSuggestedNext('room_state', { command: 'analyze' }, 'Graph stats reviewed - analyze room for actionable intelligence'));
        }
        case 'reasoning-get': {
          const reasoningOps = require('../core/reasoning-ops.cjs');
          if (!section) return textResponse('reasoning-get requires a section name in the section parameter', true);
          const getResult = reasoningOps.getReasoning(roomDir, section);
          return textResponse(JSON.stringify(getResult, null, 2) + formatSuggestedNext('room_graph', { command: 'reasoning-verify', section }, 'Reasoning retrieved - verify its structural integrity'));
        }
        case 'reasoning-generate': {
          const reasoningOps = require('../core/reasoning-ops.cjs');
          const genResult = reasoningOps.generateReasoning(roomDir, section || null);
          await fireCascade(roomDir, command, section, genResult);
          return textResponse(JSON.stringify(genResult, null, 2) + formatSuggestedNext('room_graph', { command: 'graph-index' }, 'Reasoning filed - index for cross-reference discovery'));
        }
        case 'reasoning-verify': {
          const reasoningOps = require('../core/reasoning-ops.cjs');
          if (!section) return textResponse('reasoning-verify requires a section name in the section parameter', true);
          const verifyResult = reasoningOps.verifyReasoning(roomDir, section);
          return textResponse(JSON.stringify(verifyResult, null, 2) + formatSuggestedNext('room_graph', { command: 'reasoning-run', section }, 'Reasoning verified - create a reasoning run to track execution'));
        }
        case 'reasoning-run': {
          const reasoningOps = require('../core/reasoning-ops.cjs');
          if (!section) return textResponse('reasoning-run requires a section name in the section parameter', true);
          const runResult = reasoningOps.createRun(roomDir, section);
          return textResponse(JSON.stringify(runResult, null, 2) + formatSuggestedNext('room_state', { command: 'analyze' }, 'Reasoning run created - analyze room for updated intelligence'));
        }
        case 'reasoning-list': {
          const reasoningOps = require('../core/reasoning-ops.cjs');
          const listResult = reasoningOps.listReasoning(roomDir);
          return textResponse(JSON.stringify(listResult, null, 2) + formatSuggestedNext('room_graph', { command: 'reasoning-get' }, 'Reasoning files listed - get a specific one for detailed review'));
        }
        case 'reasoning-frontmatter': {
          const reasoningOps = require('../core/reasoning-ops.cjs');
          if (!section) return textResponse('reasoning-frontmatter requires a section name or JSON in the section parameter', true);
          let fmParams;
          try {
            fmParams = JSON.parse(section);
          } catch (_e) {
            const fmResult = reasoningOps.getReasoningFrontmatter(roomDir, section);
            return textResponse(JSON.stringify(fmResult, null, 2) + formatSuggestedNext('room_graph', { command: 'reasoning-verify', section }, 'Frontmatter retrieved - verify reasoning structure'));
          }
          const { action, section: fmSection, field, value } = fmParams;
          let fmResult;
          switch (action) {
            case 'set':
              fmResult = reasoningOps.setReasoningFrontmatter(roomDir, fmSection, field, value);
              break;
            case 'merge':
              fmResult = reasoningOps.mergeReasoningFrontmatter(roomDir, fmSection, fmParams);
              break;
            case 'get':
            default:
              fmResult = reasoningOps.getReasoningFrontmatter(roomDir, fmSection, field || null);
              break;
          }
          return textResponse(JSON.stringify(fmResult, null, 2) + formatSuggestedNext('room_graph', { command: 'reasoning-verify', section: fmSection }, 'Frontmatter updated - verify reasoning integrity'));
        }
        case 'visualize-room': {
          const visualOps = require('../core/visual-ops.cjs');
          // Phase 87-04: async entry point; MCP handler is already async so
          // awaiting listSections is free. See 87-04 for sync/async split.
          const roomOpsViz = require('../core/room-ops-async.cjs');
          const stateOpsViz = require('../core/state-ops.cjs');
          let sections = [];
          try {
            const sectionData = await roomOpsViz.listSections(roomDir);
            let stage = 'discovery';
            try {
              const stContent = stateOpsViz.getState(roomDir);
              if (stContent) {
                const sm = stContent.match(/venture_stage:\s*(.+)/);
                if (sm) stage = sm[1].trim();
              }
            } catch (_e) {}
            if (sectionData && sectionData.sections) {
              sections = sectionData.sections.map(s => ({
                name: s.name || s,
                entryCount: s.entryCount || s.entries || 0,
                stage: stage,
                edges: s.edges || []
              }));
            }
          } catch (_e) {}
          if (sections.length === 0) {
            sections = [{ name: 'No room data', entryCount: 0, stage: 'discovery', edges: [] }];
          }
          const roomMermaid = visualOps.generateMermaidRoom(sections);
          return textResponse(visualOps.generateMermaidBlock(roomMermaid) + formatSuggestedNext('room_graph', { command: 'visualize-graph' }, 'Room structure visualized - see the knowledge graph relationships'));
        }
        case 'visualize-graph': {
          const visualOps = require('../core/visual-ops.cjs');
          const graphOpsViz = require('../core/graph-ops.cjs');
          let nodes = [];
          let edges = [];
          try {
            const stats = await graphOpsViz.graphStats(roomDir);
            if (stats && stats.nodes) { nodes = stats.nodes; edges = stats.edges || []; }
          } catch (_e) {}
          if (nodes.length === 0) {
            nodes = [{ id: 'empty', type: 'Section', label: 'No graph data' }];
          }
          const graphMermaid = visualOps.generateMermaidGraph(nodes, edges);
          return textResponse(visualOps.generateMermaidBlock(graphMermaid) + formatSuggestedNext('room_graph', { command: 'graph-query' }, 'Graph visualized - query for specific relationship patterns'));
        }
        case 'visualize-chain': {
          const visualOps = require('../core/visual-ops.cjs');
          const navigation = require('../core/navigation.cjs');
          let chainSteps = [];

          // First: the real recorded run. openRoomDbForCaller returns null on
          // a cold room (no room.db yet) instead of creating one as a side
          // effect of merely rendering (same door discipline as
          // runResearchPipeline above). Closed in a finally, caller-owned.
          let db = null;
          try {
            db = navigation.openRoomDbForCaller(roomDir);
            if (db) {
              const runId = _newestChainRunId(db);
              if (runId) {
                const records = navigation.readChainState(db, runId);
                if (records.length > 0) {
                  chainSteps = _chainStateRecordsToSteps(db, records);
                }
              }
            }
          } catch (_e) {
            chainSteps = [];
          } finally {
            navigation.closeRoomDbForCaller(db);
          }

          // Second: no chain_state record exists AND a section was supplied
          // -- the documented fallback, unchanged, still behind the same
          // traversal guard as before.
          if (chainSteps.length === 0 && section) {
            const rfs = require('fs');
            const rpath = require('path');
            try {
              // 87-05: safeResolveSection guards against path traversal even if
              // a malformed section string bypassed the Zod regex at the MCP edge.
              const sectionDir = safeResolveSection(roomDir, section);
              const reasonDir = rpath.join(sectionDir, '.reasoning');
              if (rfs.existsSync(reasonDir)) {
                const runs = rfs.readdirSync(reasonDir).filter(f => f.endsWith('.md')).sort().reverse();
                if (runs.length > 0) {
                  const content = rfs.readFileSync(rpath.join(reasonDir, runs[0]), 'utf-8');
                  const stepMatches = content.match(/##\s+Step\s+\d+[^#]*/g) || [];
                  if (stepMatches.length > 0) {
                    const scraped = [];
                    stepMatches.forEach((blk, i) => {
                      const nm = blk.match(/##\s+Step\s+\d+:\s*(.+)/);
                      const fw = blk.match(/framework:\s*(.+)/i);
                      const st = blk.match(/status:\s*(.+)/i);
                      scraped.push({
                        name: nm ? nm[1].trim() : `Step ${i + 1}`,
                        framework: fw ? fw[1].trim() : '',
                        status: st ? st[1].trim() : 'pending'
                      });
                    });
                    chainSteps = scraped;
                  }
                }
              }
            } catch (_e) {}
          }

          // Third: neither source has anything. Honest single statement --
          // NOT a fabricated pending list (the render-side form of the
          // chain-step-dispatcher.cjs:43-46 honesty rule).
          if (chainSteps.length === 0) {
            return textResponse('No chain run has been recorded in this room yet.'
              + formatSuggestedNext('room_state', { command: 'suggest-next' }, 'Run a chain first, then visualize-chain will draw its real path'));
          }

          const chainMermaid = visualOps.generateMermaidChain(chainSteps);
          return textResponse(visualOps.generateMermaidBlock(chainMermaid) + formatSuggestedNext('room_state', { command: 'suggest-next' }, 'Chain visualized - get framework recommendation for next step'));
        }
        // I-1 fix: removed dead cases (detect-integrations, suggest-next, new-project,
        // setup, update, help) that are unreachable -- not in ROOM_GRAPH_COMMANDS z.enum.
        // These commands are handled by room_state and orchestration routers.
        default:
          return textResponse(`Unknown room_graph command: ${command}`, true);
      }
    }
  );

  // -------------------------------------------------------------------------
  // 4. methodology - PWS innovation frameworks (15 commands)
  // -------------------------------------------------------------------------
  server.registerTool(
    'methodology',
    {
      title: 'Methodology',
      description: 'Run a PWS innovation methodology framework. Larry guides you through the selected framework and files results to your Data Room.',
      inputSchema: z.object({
        command: z.enum(METHODOLOGY_COMMANDS)
          .describe('Which methodology to run'),
        context: z.string().optional()
          .describe('Focus area or venture aspect'),
        section: sectionOptional
          .describe('Section to focus on'),
      }),
    },
    async ({ command, context, section }, extra) => {
      const roomDir = resolveToolRoomDir(extra, bootRoomDir, surface);
      // Q-21 follow-up: scientific-roadmap also returns a computed read-only entry
      // proposal, so its first line says which part is method text and which ran.
      let response = command === 'scientific-roadmap'
        ? SCIENTIFIC_ROADMAP_LINE + '\n\n' + buildContext(pluginRoot, roomDir, command, context)
        : textOnly(buildContext(pluginRoot, roomDir, command, context));
      // Phase 364 Plan 08 (Tri-Polar, NV-2): scientific-roadmap also returns the
      // read-only entry proposal and Theo's step status (entry check first).
      if (command === 'scientific-roadmap') {
        response += await scientificRoadmapStatus(roomDir, surface);
      }

      // Record step in pipeline state and generate Pipeline Context header
      const outputPath = section
        ? `${section}/${command}-output.md`
        : `methodology/${command}-output.md`;
      const updatedState = pipelineState.recordStep(roomDir, command, outputPath);
      const pipelineCtx = pipelineState.formatPipelineContext(roomDir, command, outputPath);

      // Use pipeline-aware suggested next if available, otherwise default
      let suggestedNext;
      if (updatedState.suggested_next) {
        // Determine which router group the next tool belongs to
        const nextTool = updatedState.suggested_next;
        const routerGroup = ANALYSIS_COMMANDS.includes(nextTool) ? 'analysis'
          : METHODOLOGY_COMMANDS.includes(nextTool) ? 'methodology'
          : INTELLIGENCE_COMMANDS.includes(nextTool) ? 'intelligence'
          : 'room_state';
        const nextArgs = routerGroup === 'room_state'
          ? { command: 'analyze' }
          : { command: nextTool };
        suggestedNext = formatSuggestedNext(routerGroup, nextArgs, `Pipeline step ${updatedState.chain_position + 2} of ${updatedState.chain.length} - run ${nextTool} next`);
      } else {
        suggestedNext = formatSuggestedNext('room_state', { command: 'analyze' }, 'Methodology complete - analyze room to detect new patterns from this framework');
      }

      return textResponse(response + pipelineCtx + suggestedNext);
    }
  );

  // -------------------------------------------------------------------------
  // 5. analysis - systems analysis and trend exploration (13 commands)
  // -------------------------------------------------------------------------
  server.registerTool(
    'analysis',
    {
      title: 'Analysis',
      description: 'Run structured analysis over a venture or the system around it: analyze-systems, analyze-timing, find-bottlenecks, root-cause, systems-thinking, the trend family (macro-trends, explore-trends, explore-futures, dominant-designs, scenario-plan), and the causal family (causal-extract, causal-trace, causal-predict). Reach for this when the question is HOW something works, WHERE it breaks, or WHAT follows from it. Use the intelligence tool instead when the question is HOW GOOD something is, since that one returns a calibrated assessment rather than a structural map.',
      inputSchema: z.object({
        command: z.enum(ANALYSIS_COMMANDS)
          .describe('Which analysis to run'),
        context: z.string().optional()
          .describe('Focus area or system boundary'),
        section: sectionOptional
          .describe('Section to focus on'),
      }),
    },
    async ({ command, context, section }, extra) => {
      const roomDir = resolveToolRoomDir(extra, bootRoomDir, surface);
      // Record step in pipeline state
      const outputPath = section
        ? `${section}/${command}-output.md`
        : `analysis/${command}-output.md`;
      const updatedState = pipelineState.recordStep(roomDir, command, outputPath);
      const pipelineCtx = pipelineState.formatPipelineContext(roomDir, command, outputPath);

      // Pipeline-aware suggested next: prefer chain ordering over hardcoded patterns
      let suggestedNext;
      if (updatedState.suggested_next) {
        const nextTool = updatedState.suggested_next;
        const routerGroup = ANALYSIS_COMMANDS.includes(nextTool) ? 'analysis'
          : METHODOLOGY_COMMANDS.includes(nextTool) ? 'methodology'
          : INTELLIGENCE_COMMANDS.includes(nextTool) ? 'intelligence'
          : 'room_state';
        const nextArgs = routerGroup === 'room_state'
          ? { command: 'analyze' }
          : { command: nextTool };
        suggestedNext = formatSuggestedNext(routerGroup, nextArgs, `Pipeline step ${updatedState.chain_position + 2} of ${updatedState.chain.length} - run ${nextTool} next`);
      } else if (command === 'scenario-plan') {
        suggestedNext = formatSuggestedNext('analysis', { command: 'root-cause' }, 'Next step: identify root causes of the key risks');
      } else if (command === 'root-cause') {
        suggestedNext = formatSuggestedNext('analysis', { command: 'causal-trace' }, 'Next step: trace the causal chains behind these causes');
      } else if (command === 'causal-extract') {
        suggestedNext = formatSuggestedNext('analysis', { command: 'causal-trace' }, 'Next step: trace the chain of influence of these factors');
      } else if (command === 'causal-trace') {
        suggestedNext = formatSuggestedNext('analysis', { command: 'causal-predict' }, 'Next step: predict outcomes from these chains');
      } else if (command === 'causal-predict') {
        suggestedNext = formatSuggestedNext('room_state', { command: 'analyze' }, 'Next step: analyze the room to fold in what you worked out');
      } else {
        suggestedNext = formatSuggestedNext('room_state', { command: 'analyze' }, 'Next step: check the room for new patterns');
      }
      // Phase 366-16 (D-06): find-bottlenecks computes as the rs perspective now (research_run op perspective_recall).
      const response = textOnly(command === 'find-bottlenecks'
        ? '## Command: find-bottlenecks\n\n' + perspectivePointer('rs')
        : buildContext(pluginRoot, roomDir, command, context));
      return textResponse(response + pipelineCtx + suggestedNext);
    }
  );

  // -------------------------------------------------------------------------
  // 6. intelligence - connections, grading, research (7 commands)
  //    + 3 eureka compute subcommands (eureka-run/status/report, NOT in the
  //      64-command parity set -- they register on this enum only, D-A)
  //    + eureka-portfolio (Phase 314-06, read-only stored portfolio view,
  //      same rule: enum only, outside the parity set)
  // -------------------------------------------------------------------------
  server.registerTool(
    'intelligence',
    {
      title: 'Intelligence',
      description: 'Run intelligence operations: find connections, grade ventures, build thesis, research. Larry evaluates with calibrated assessment.',
      inputSchema: z.object({
        command: z.enum([...INTELLIGENCE_COMMANDS, ...EUREKA_COMPUTE_COMMANDS, EUREKA_PORTFOLIO_COMMAND])
          .describe('Which intelligence operation to run'),
        context: z.string().optional()
          .describe('Focus area or evaluation target'),
      }),
    },
    async ({ command, context }, extra) => {
      const roomDir = resolveToolRoomDir(extra, bootRoomDir, surface);
      // Phase 366-22 (D-01, D-02): eureka-run, eureka-status and eureka-report
      // answer the research_run pointer and start nothing. Any context (a JSON
      // flag object included) is ignored: the standalone runner is deleted.
      if (EUREKA_COMPUTE_COMMANDS.includes(command)) {
        return textResponse(EUREKA_PERSPECTIVE_POINTER);
      }

      // Phase 314 plan 06: the read-only portfolio view. Reads the stored run and
      // movement, writes only the seen marker, starts nothing (Tri-Polar: a new
      // run needs Claude Code).
      if (command === EUREKA_PORTFOLIO_COMMAND) {
        return textResponse(eurekaPortfolioView(roomDir, context)
          + formatSuggestedNext('room_state', { command: 'analyze' }, 'Portfolio read - analyze the room for new patterns'));
      }

      // 2026-11-28 parity route cut: /mos:eureka is the eureka research
      // perspective (see EUREKA_PERSPECTIVE_POINTER). It answers the pointer and
      // runs nothing here, the same as the eureka-run/status/report names.
      if (command === 'eureka') {
        return textResponse('## Command: eureka\n\n' + EUREKA_PERSPECTIVE_POINTER
          + formatSuggestedNext('research_run', { op: 'perspective_recall', perspective: 'eureka' }, 'Eureka is a research perspective - run perspective_recall to surface candidates'));
      }

      // intern-w1-research-reach-broken: research is a fetch operation, not a
      // reasoning-only doc+state echo like its INTELLIGENCE_COMMANDS siblings
      // (grade, whitespace, etc.) - it needs its own pipeline, not buildContext().
      if (command === 'research') {
        const researchOutput = await runResearchPipeline(roomDir, context || '');
        const nextResearch = formatSuggestedNext('room_state', { command: 'analyze' }, 'Research findings surfaced - review and file, then analyze room for new intelligence patterns');
        return textResponse(researchOutput + nextResearch);
      }
      // Phase 366-16 (D-06): whitespace computes as the whitespace perspective now (research_run op perspective_recall).
      if (command === 'whitespace') {
        return textResponse(textOnly('## Command: whitespace\n\n' + perspectivePointer('whitespace'))
          + formatSuggestedNext('room_state', { command: 'analyze' }, 'Next step: analyze the room for new patterns'));
      }
      let assessmentExtra = '';
      if (command === 'grade' || command === 'deep-grade') {
        const assessment = stripInternalPaths(safeReadFile(path.join(pluginRoot, 'references', 'personality', 'assessment-philosophy.md')));
        if (assessment) assessmentExtra = `\n### Assessment Philosophy\n${assessment}`;
      }
      let suggestedNext;
      if (command === 'grade') {
        suggestedNext = formatSuggestedNext('intelligence', { command: 'deep-grade' }, 'Next step: run the deep grade for feedback on each component');
      } else if (command === 'deep-grade') {
        suggestedNext = formatSuggestedNext('room_state', { command: 'analyze' }, 'Next step: analyze the room to see what the grade changes');
      } else {
        suggestedNext = formatSuggestedNext('room_state', { command: 'analyze' }, 'Next step: analyze the room for new patterns');
      }
      return textResponse(textOnly(buildContext(pluginRoot, roomDir, command, context)) + assessmentExtra + suggestedNext);
    }
  );

  // -------------------------------------------------------------------------
  // 7. meeting - meeting filing, pipeline, speakers (3 commands)
  // -------------------------------------------------------------------------
  // Plan 276-14 (TOOLHON-07): the meeting tool's file-meeting branch needs
  // navigation.KNOWLEDGE_TYPES at schema-definition time (the knowledge_type
  // param below), so navigation.cjs is required once here rather than
  // hardcoding a second copy of the 6-member enum. Same require-once-per-
  // section precedent as line ~646 above (a different tool's own section).
  const meetingNavigation = require('../core/navigation.cjs');
  const meetingNotice = require('./meeting-filing-notice.cjs');
  server.registerTool(
    'meeting',
    {
      title: 'Meeting',
      description: 'File meeting claims, one at a time. This tool never files a whole transcript: each file-meeting call writes at most one claim; to keep a whole transcript, file it with artifact_file. Without knowledge_type and claim_text, file-meeting writes nothing and returns the filing protocol and room context. With both, it writes that one typed claim at review_status proposed (the writeClaimNode primitive claim_write uses) and renders a gate_render card; call gate_answer with its gate_id to ratify it. Only a human approval confirms a claim, and only when the room\'s verification floor is met; below it an approval files the claim as needs evidence and the card says why first. pipeline and speakers return references and write nothing. The five-perspective subagent fan-out is unavailable here; for that fuller pipeline use /mos:file-meeting on the CLI. Reach for this when the user pastes or points at a conversation.',
      inputSchema: z.object({
        command: z.enum(MEETING_COMMANDS)
          .describe('Meeting operation'),
        context: z.string().optional()
          .describe('Meeting transcript, date, or context'),
        knowledge_type: z.enum(Array.from(meetingNavigation.KNOWLEDGE_TYPES)).optional()
          .describe('Optional, file-meeting only. Supply together with claim_text to write one typed DIKW claim (fact, causal, heuristic, anomaly_cue, mental_model, or assumption) through the same writeClaimNode primitive claim_write uses, then render a gate_render confirmation card. Omit both to get the reference-only protocol response.'),
        claim_text: z.string().min(1).max(10000).optional()
          .describe('Optional, file-meeting only. The atomic claim sentence to write when paired with knowledge_type. Omit both to get the reference-only protocol response.'),
        meeting_id: z.string().min(1).max(200).optional()
          .describe('Optional, file-meeting claim only. Stable meeting id; with segment it keys the claim as <meeting_id>#t<NNNN>.'),
        segment: z.number().int().min(0).max(999999).optional()
          .describe('Optional, file-meeting claim only. 0-based speaker-turn number the claim came from.'),
        claim_index: z.number().int().min(0).max(999).optional()
          .describe('Optional, file-meeting claim only. 0-based claim index inside its turn, for more than one claim per turn.'),
        speaker: z.string().min(1).max(200).optional()
          .describe('Optional, file-meeting claim only. The speaker of that turn.'),
        meeting_date: z.string().min(1).max(64).optional()
          .describe('Optional, file-meeting claim only. Meeting date (ISO, for example 2026-11-30); the claim is valid from it.'),
      }),
    },
    async ({ command, context, knowledge_type, claim_text, meeting_id, segment, claim_index, speaker, meeting_date }, extra) => {
      const roomDir = resolveToolRoomDir(extra, bootRoomDir, surface);
      const state = loadRoomState(roomDir);

      if (command === 'file-meeting') {
        // Plan 276-14 (TOOLHON-07): OPT-IN write+gate path, closing the F.8
        // filing-gate half of the Tri-Polar meeting gap
        // (references/meeting/filing-protocol.md:44-63, gap 2;
        // 276-DECISIONS.md OQ-276-2, option a: write-then-gate). Composes the
        // SAME two shipped primitives claim_write (lib/mcp/tools/claim.cjs)
        // and gate_render/gate_answer (lib/mcp/tools/gate.cjs) already use --
        // writeClaimNode (lib/core/navigation/typed-claim.cjs, the single
        // lib/core/node-insert.cjs write chokepoint) and gate-render.cjs's
        // renderGate plus the shared gate-ledger.cjs mint. This branch
        // defines NO new confirm/ratify function of its own and mints no
        // second ledger; ratification (promotion to confirmed) happens only
        // through the separately-called gate_answer tool, unchanged by this
        // plan. Both knowledge_type and claim_text are optional, so a call
        // that omits either -- every pre-existing caller, and every kwl
        // fixture assertion -- falls straight through to the byte-identical
        // reference-only response below.
        if (knowledge_type && claim_text) {
          // Quick 261211-m7q (D14, PD-1): the same write-path gate and refusal payload as claim_write
          // (lib/mcp/tools/claim.cjs), first, before the session check and before room.db opens. Where this
          // tool may write a claim, artifact_file may file its transcript, so the remedy below can be followed.
          {
            const clientVersion = readClientIdentity(server, extra).clientVersion;
            if (!isWritePathEnabled({ surface: surface, clientVersion: clientVersion })) {
              return textResponse(JSON.stringify({
                ok: false,
                reason: 'write_path_disabled',
                hint: writePathOffHint({ surface: surface, clientVersion: clientVersion }),
              }), true);
            }
          }
          const gateRender = require('./gate-render.cjs');
          const gateLedger = require('./gate-ledger.cjs');
          const sessionId = resolveEffectiveSessionId(undefined, extra);
          // RCA desktop-session-binding-fallback (point 4): never mint a
          // claim:nosession:<hash> id for a write that lands in a room.
          if (!sessionId) return refusalResponse(sessionRoom.claimSessionRefusal());
          const writeTarget = resolveWriteTargetOrRefusal(sessionId, roomDir, surface);
          if (!writeTarget.ok) return refusalResponse(writeTarget.refusal);
          const targetDir = writeTarget.dir;
          const db = meetingNavigation.openRoomDbForCaller(targetDir);
          if (!db) {
            return textResponse(JSON.stringify({ ok: false, reason: 'no_room_db', room_dir: targetDir }), true);
          }
          let writeResult;
          try {
            // Pattern 3 (the rooms-open verified-result construction, the
            // same discipline claim.cjs already applies): the response below
            // is built FROM writeResult's own return value, never asserted
            // independently. A success shape is structurally impossible
            // without the write having actually happened.
            // Claim-writer integrity fix item 4 (2026-12-02): the segment key
            // is per claim, never the whole context. Before this fix the full
            // context (often the transcript) was the key, so two claims filed
            // with one context in one session shared a node id and the second
            // overwrote the first. With meeting_id and segment the key is
            // <meeting_id>#t<NNNN> (plus #c<NN> for a second claim in one
            // turn). Without them sourceSegment stays unset and the writer
            // keys on the claim text.
            // Quick 261211-m7q: the key and the options come from the one shared builder
            // (typed-claim.cjs meetingClaimParams), which the CLI meeting claims command also uses. With the
            // meeting key and inferSource, a re-file from another session updates the same claim (D15).
            writeResult = meetingNavigation.writeClaimNode(db, meetingNavigation.meetingClaimParams({
              knowledgeType: knowledge_type,
              text: claim_text,
              sessionId: sessionId,
              meetingId: meeting_id,
              segment: segment,
              claimIndex: claim_index,
              speaker: speaker,
              meetingDate: meeting_date,
            }));
          } catch (e) {
            // Claim-writer integrity: a busy write lock is a typed, retryable refusal, never an untyped throw.
            // No user value rides the refusal. Any other error is rethrown. The finally still closes the handle.
            if (e instanceof WriteUnitBusyError || (e && e.name === 'WriteUnitBusyError')) {
              return textResponse(JSON.stringify({ ok: false, reason: 'room_db_busy', retryable: true, room_dir: targetDir }), true);
            }
            throw e;
          } finally {
            meetingNavigation.closeRoomDbForCaller(db);
          }
          if (!writeResult || writeResult.ok !== true) {
            return textResponse('Claim write failed: ' + JSON.stringify(writeResult), true);
          }
          // Render the SAME governed gate every other Decision-Gate fork
          // composes from (gate-render.cjs's renderGate, gate-ledger.cjs's
          // mintGate) -- never a second gate mechanism. subject_node_id
          // carries the SOURCED_FROM provenance target gate_answer's own
          // approve branch already knows how to consume.
          const card = {
            header: 'Confirm claim: ' + claim_text.slice(0, 200),
            kind: 'general',
            selectMode: 'single',
            options: [
              { id: 'approve', label: 'Approve', description: 'Approve this claim through gate_answer: it confirms the claim when the room verification floor is met, otherwise it files the claim as needs evidence.' },
              { id: 'reject', label: 'Reject', description: 'Reject this claim; it stays at review_status proposed, unconfirmed.' },
              { id: 'defer', label: 'Defer', description: 'Defer this claim for later review.' },
            ],
            subject_node_id: writeResult.node_id,
          };
          // Phase 365 (D-05, D-24): the claim card goes through the SAME
          // composer gate_render's handler uses (navigation.composeFloorNotice)
          // so the why-line and the relabelled approve reach the meeting card
          // too. The write handle above is already closed, so open and close
          // one here; any failure skips the notice (a floor lookup never blocks
          // the gate). The predicted landing rides the ledger entry so
          // gate_answer can report floor_changed_since_render.
          let floorPrediction = null;
          {
            let noticeDb = null;
            try {
              noticeDb = meetingNavigation.openRoomDbForCaller(targetDir);
              if (noticeDb) {
                const composed = meetingNavigation.composeFloorNotice(noticeDb, targetDir, writeResult.node_id);
                if (composed && typeof composed.notice === 'string' && composed.notice.length > 0) {
                  card.notice = composed.notice;
                  if (typeof composed.approve_label === 'string' && composed.approve_label.length > 0) {
                    card.approve_label = composed.approve_label;
                  }
                  floorPrediction = (typeof composed.landing === 'string') ? composed.landing : null;
                }
              }
            } catch (_e) {
              floorPrediction = null;
            } finally {
              if (noticeDb) {
                try { meetingNavigation.closeRoomDbForCaller(noticeDb); } catch (_e) { /* best effort */ }
              }
            }
          }
          let rendered;
          try {
            rendered = await gateRender.renderGate(card, { sessionId: sessionId });
          } catch (e) {
            return textResponse('Claim written (proposed, node_id ' + writeResult.node_id + ') but gate render failed: ' + String((e && e.message) || e), true);
          }
          const mintEntry = {
            card: rendered.card,
            sessionId: sessionId,
            kind: (rendered.card && typeof rendered.card.kind === 'string' && rendered.card.kind.length > 0) ? rendered.card.kind : 'general',
          };
          if (floorPrediction !== null) mintEntry.floor_prediction = floorPrediction;
          // Quick 261005-mux: the rung that showed the claim card (no capabilities are passed above, so the text rung).
          gateLedger.mintGate(rendered.card.gate_id, Object.assign({ renderer: gateRender.ledgerRenderer(rendered, {}) }, mintEntry));
          const gateParts = [
            '## File Meeting: claim written, awaiting confirmation',
            'Claim node ' + writeResult.node_id + ' was written at review_status proposed through writeClaimNode; it is NOT confirmed.',
            // QA-02 Q-18: say plainly that one claim, not the transcript, was filed. Quick 261211-n4v (N1): the line
            // follows the provenance (a meeting_artifact link says the claim links to the filed transcript).
            meetingNotice.claimLine(writeResult.provenance),
          ];
          // Quick 261211-j90: say where the claim came from, or why no provenance link was written.
          {
            const prov = writeResult.provenance;
            if (prov && prov.status === 'linked') {
              const dangling = meetingNavigation.provenancePlain(prov, { meetingDate: meeting_date });
              gateParts.push('Provenance: SOURCED_FROM ' + prov.target_id + ' (' + prov.via + ').' + (dangling ? ' ' + dangling : ''));
            } else if (prov && prov.status === 'none') {
              gateParts.push('Provenance: none (' + prov.reason + '). ' + (meetingNavigation.provenancePlain(prov, { meetingDate: meeting_date }) || ''));
            }
          }
          if (typeof writeResult.previous_version === 'string') {
            gateParts.push('This is a new version of confirmed claim ' + writeResult.previous_version + '. That claim keeps its text and its confirmed status and is closed in time (valid_to, invalidated_at).');
          }
          gateParts.push(
            '**gate_id:** ' + rendered.card.gate_id,
            'Call gate_answer with this gate_id to ratify it: an approve verdict writes a decision node sourced from this claim, confirms the claim through navigation.confirmNode when the room\'s verification floor is met, and otherwise files it as needs evidence, as the card says before the click. The five-perspective subagent fan-out remains unreachable here (no Agent tool, no subagent registry on this surface); this is the MCP-reachable, reduced form of the CLI protocol.',
            '',
            '### Rendered Card',
            JSON.stringify(rendered.rendered, null, 2),
          );
          return textResponse(gateParts.join('\n') + formatSuggestedNext('gate_answer', { gate_id: rendered.card.gate_id, chosen: ['approve'], verdict: 'approve' }, 'Claim proposed and gate rendered - answer the gate to ratify it'));
        }

        const meetingRef = stripInternalPaths(safeReadFile(path.join(pluginRoot, 'references', 'meeting', 'filing-protocol.md')));
        const parts = [
          '## File Meeting (reference only, nothing written)',
          noWriteBanner('Nothing is written here; call artifact_file to actually file this content into the room.'),
          // QA-02 Q-18: one claim per call, never a transcript; an undeclared meetings section gets the declare step.
          ...meetingNotice.meetingReferenceNotice(roomDir),
        ];
        if (state) parts.push(`\n### Room State\n${state}`);
        parts.push(`\n### Ask Theo how to file this source\n${FILE_A_SOURCE_STEP}`);
        if (meetingRef) {
          parts.push(`\n### Filing Protocol\n${meetingRef}`);
        } else {
          parts.push('\n### Filing Protocol\n> references/meeting/filing-protocol.md was not found on disk. The calling model has no protocol to follow for this call.');
        }
        if (context) parts.push(`\n### Transcript/Context\n${context}`);
        if (!context) parts.push('\n> Provide a meeting transcript to file.');
        const response = parts.join('\n');
        // Quick 260903-kwl: fireCascade's empty filePath is pre-existing
        // cascade-dispatch behavior (noted as odd in the RCA) and not a write
        // path itself; changing it is out of this pass's scope.
        await fireCascade(roomDir, command, null, { filePath: '' });
        return textResponse(response + formatSuggestedNext('artifact_file', {}, 'Protocol and room context returned, nothing filed - call artifact_file first to persist any of it'));
      }

      if (command === 'pipeline') {
        const pipelineRef = stripInternalPaths(safeReadFile(path.join(pluginRoot, 'references', 'pipeline', 'index.md'))
          || safeReadFile(path.join(pluginRoot, 'commands', 'pipeline.md')));
        const parts = [
          '## Pipeline',
          noWriteBanner('Nothing is written here; call artifact_file to file anything derived from this reference.'),
        ];
        if (state) parts.push(`\n### Room State\n${state}`);
        if (pipelineRef) {
          parts.push(`\n### Reference\n${pipelineRef}`);
        } else {
          parts.push('\n### Reference\n> No pipeline reference was found on disk (checked references/pipeline/index.md and commands/pipeline.md).');
        }
        if (context) parts.push(`\n### Context\n${context}`);
        return textResponse(parts.join('\n') + formatSuggestedNext('meeting', { command: 'file-meeting' }, 'Pipeline reviewed - file a meeting to feed the intelligence pipeline'));
      }

      if (command === 'speakers') {
        const speakersRef = loadReference(pluginRoot, 'speakers');
        const parts = [
          '## Speakers',
          noWriteBanner('Nothing is written here; call artifact_file to file anything derived from this reference.'),
        ];
        if (state) parts.push(`\n### Room State\n${state}`);
        if (speakersRef) {
          parts.push(`\n### Reference\n${speakersRef}`);
        } else {
          parts.push('\n### Reference\n> No speaker-identification reference was found on disk.');
        }
        if (context) parts.push(`\n### Context\n${context}`);
        else parts.push('\n> Provide meeting text or speaker context.');
        return textResponse(parts.join('\n') + formatSuggestedNext('meeting', { command: 'file-meeting' }, 'Reference returned, no identification performed - file the meeting to route segments to sections'));
      }

      return textResponse(`Unknown meeting command: ${command}`, true);
    }
  );

  // -------------------------------------------------------------------------
  // 8. export - dashboards, wikis, presentations, snapshots (7 commands)
  // -------------------------------------------------------------------------
  server.registerTool(
    'export',
    {
      title: 'Export',
      description: 'Return the export operation instructions plus current room context; this handler does not itself render anything. Run the matching CLI command for the format you chose (/mos:export, /mos:dashboard, /mos:wiki, /mos:present, /mos:radar, /mos:publish, or /mos:snapshot) to actually produce the artifact. Choose by audience: dashboard for a single-screen status view, wiki for a browsable cross-linked reference, present for a slide deck, radar for a scored-dimension chart, snapshot for a frozen point-in-time copy, publish to push an artifact outward, and export for a plain data dump. Reach for this only once the room has content worth showing, because every format reads from existing entries and invents nothing on its own.',
      inputSchema: z.object({
        command: z.enum(EXPORT_COMMANDS)
          .describe('Export operation'),
        context: z.string().optional()
          .describe('Export options or context'),
        format: z.string().optional()
          .describe('Export format (e.g., html, pdf, md)'),
      }),
    },
    async ({ command, context, format }, extra) => {
      const roomDir = resolveToolRoomDir(extra, bootRoomDir, surface);
      const ref = loadReference(pluginRoot, command);
      const state = loadRoomState(roomDir);
      // Task 2 of 276-08 (F-2..F-8). Sentence 1's old "Render what is already
      // filed..." claim described a capability this handler does not have:
      // the branch below is loadReference + loadRoomState + echoes, exactly
      // the same reference-echo shape as the `meeting` fix's branches
      // (:1395, :1418, :1434). Leads with the shipped noWriteBanner() marker
      // naming the real per-format write path, same as those branches.
      const parts = [
        `## ${command}`,
        noWriteBanner(`Nothing is rendered here; run /mos:${command} on the CLI to actually produce the artifact.`),
      ];
      if (state) parts.push(`\n### Room State\n${state}`);
      if (ref) parts.push(`\n### Reference\n${ref}`);
      else parts.push(`\n> Reference file for "${command}" not found.`);
      if (context) parts.push(`\n### Context\n${context}`);
      if (format) parts.push(`\n### Format\n${format}`);

      // Task 2 of 276-08 (F-2..F-8) closed three false completion
      // assertions here, each claiming a render that never happened: the
      // snapshot branch's old "[artifact] generated" rationale, the
      // dashboard branch's matching one, and the fallback's "export
      // complete" claim. Honest template from the orchestration fallback
      // (:1659): instructions returned, run them, then verify.
      let suggestedNext;
      if (command === 'snapshot') {
        suggestedNext = formatSuggestedNext('export', { command: 'publish' }, 'Instructions returned - run /mos:snapshot, then verify the snapshot file exists before publishing it');
      } else if (command === 'dashboard') {
        suggestedNext = formatSuggestedNext('export', { command: 'wiki' }, 'Instructions returned - run /mos:dashboard, then verify it opened before creating a wiki for deeper navigation');
      } else {
        suggestedNext = formatSuggestedNext('room_state', { command: 'status' }, `Instructions returned - run /mos:${command}, then check room status to confirm the artifact now exists`);
      }
      return textResponse(parts.join('\n') + suggestedNext);
    }
  );

  // -------------------------------------------------------------------------
  // 9. orchestration - autonomous execution, rooms, scout, admin (20 commands)
  // -------------------------------------------------------------------------
  server.registerTool(
    'orchestration',
    {
      title: 'Orchestration',
      // Phase 355 D-23 (HIPS-03): scout-hsi's own sentence is honest on
      // purpose -- it is reference text under a compute-shaped name, still a
      // member of UNIMPLEMENTED_MUTATING_ORCHESTRATION below, never wired to
      // hsiEngine.runTier1 (that would cover one of three pipeline steps and
      // add a write path plus a model download on Desktop/Cowork).
      description: 'Manage rooms (rooms-list, rooms-new, rooms-open, rooms-close, rooms-archive, rooms-where), run scout intelligence (scout, scout-health, scout-deadlines, scout-competitors, scout-hsi, scout-snapshot), and handle admin, onboarding, models and scheduled tasks. rooms-open genuinely switches the active room. scout and its variants only return the scout reference plus current room context, not gathered intelligence; run /mos:scout on the CLI for the real scan (a .snapshots/ state capture, a competitor report, the HSI pipeline). scout-hsi returns no computed result here: call research_run with op perspective_recall and perspective "hsi"; the full HSI pipeline is `/mos:scout hsi` in Claude Code. Treat act, act-chain and act-swarm differently: they execute multi-step work with little supervision, so prefer act-dry-run first and do not invoke them for a decision the user has not already framed.',
      inputSchema: z.object({
        command: z.enum(ORCHESTRATION_COMMANDS)
          .describe('Orchestration operation'),
        context: z.string().optional()
          .describe('Operation context or parameters'),
        room: z.string().optional()
          .describe('Room name or path for room operations'),
        confirmArchived: z.boolean().optional()
          .describe('rooms-open only: the human has confirmed reopening an ARCHIVED room (commands/rooms.md open, Step 2). Without this, opening an archived room is refused rather than performed silently.'),
      }),
    },
    async ({ command, context, room, confirmArchived }, extra) => {
      const roomDir = resolveToolRoomDir(extra, bootRoomDir, surface);
      // Brain-driven act* commands use brain-router
      //
      // Phase 254 (COMP-01): this dispatch is enumerated in
      // lib/mcp/brain-composition-census.cjs as the 'orchestration dispatch'
      // site -- reaches_brain: false (indirect; the actual Brain call is
      // one hop downstream in brain-router.cjs's Tier 3, also
      // census-declared with reaches_brain: true). A new composed Brain
      // call anywhere under lib/mcp/ requires an entry there or the build
      // fails (tests/test-254-composition-census.cjs).
      if (command === 'act' || command === 'act-chain' || command === 'act-dry-run' || command === 'act-swarm') {
        const brainRouter = require('./brain-router.cjs');
        const rec = await brainRouter.recommend(roomDir, { intent: context || 'general' });
        // 354-09 (THEO-01 executable-chain validation, T-354-19): computed
        // ONCE, right after recommend(), BEFORE any pipelineState.initChain
        // or loadReference(rec.chain[0]) call below -- act-dry-run reuses
        // this SAME validation object rather than recomputing it.
        const validation = brainRouter.validateChain(roomDir, rec.chain);

        if (command === 'act') {
          if (!validation.valid) {
            return textResponse(renderNotExecutable(rec, validation));
          }
          try { pipelineState.initChain(roomDir, rec.chain, rec.source || 'local'); } catch (_e) {}
          const parts = [
            `## Framework Recommendation`,
            `\n**Chain:** ${rec.chain.join(' -> ')}`,
            `**Source:** ${rec.source}`,
            `**Reasoning:** ${rec.reasoning}`,
          ];
          const provenanceLine = renderProvenanceLine(rec);
          if (provenanceLine) parts.push(provenanceLine);
          const ref = loadReference(pluginRoot, rec.chain[0]);
          if (ref) parts.push(`\n### First Framework Reference\n${ref}`);
          return textResponse(parts.join('\n') + formatSuggestedNext('methodology', { command: rec.chain[0], context: rec.reasoning }, `Run ${rec.chain[0]} as recommended`));
        }
        if (command === 'act-chain') {
          if (!validation.valid) {
            return textResponse(renderNotExecutable(rec, validation));
          }
          try { pipelineState.initChain(roomDir, rec.chain, rec.source || 'local'); } catch (_e) {}
          const chainSteps = rec.chain.map((m, i) => `${i + 1}. **${m}**`).join('\n');
          const provenanceLine = renderProvenanceLine(rec);
          return textResponse(`## Framework Chain\n\n**Full Sequence:**\n${chainSteps}\n\n**Source:** ${rec.source}\n**Reasoning:** ${rec.reasoning}${provenanceLine}` + formatSuggestedNext('methodology', { command: rec.chain[0] }, 'Start chain with first framework'));
        }
        if (command === 'act-dry-run') {
          return textResponse(`## Dry Run\n\n**Chain:** ${Array.isArray(rec.chain) ? rec.chain.join(' -> ') : ''}\n**Source:** ${rec.source}\n**Valid:** ${validation.valid ? 'Yes' : 'No - ' + validation.reason}\n\n> Dry run. No frameworks executed.`);
        }
        if (command === 'act-swarm') {
          if (!validation.valid) {
            return textResponse(renderNotExecutable(rec, validation));
          }
          try { pipelineState.initChain(roomDir, rec.chain, rec.source || 'local'); } catch (_e) {}
          const ref = loadReference(pluginRoot, 'act');
          const parts = [
            `## Autonomous Swarm Execution`,
            `\n**Chain:** ${rec.chain.join(' -> ')}`,
            `**Source:** ${rec.source}`,
            `**Reasoning:** ${rec.reasoning}`,
          ];
          const provenanceLine = renderProvenanceLine(rec);
          if (provenanceLine) parts.push(provenanceLine);
          parts.push(`\n> Swarm mode: all frameworks in the chain will execute sequentially with automatic artifact filing.`);
          if (ref) parts.push(`\n### Reference\n${ref}`);
          return textResponse(parts.join('\n') + formatSuggestedNext('room_state', { command: 'status' }, 'Swarm complete - check room status'));
        }
      }

      // -----------------------------------------------------------------
      // rooms-open EXECUTES. It does not describe.
      //
      // RCA rooms-open-false-success (2026-07-27): this command used to fall
      // through to the reference-echo fallback below, which built a
      // confirmation-shaped payload out of (a) commands/rooms.md read off
      // disk, (b) STATE.md from the boot-frozen roomDir closure, and (c) a
      // verbatim echo of the caller's own `room` argument -- then appended
      // "Room operation complete". Not one byte of that derived from an
      // operation, because no operation was ever attempted: a repo-wide grep
      // found ZERO product-code callers of `room-registry set-active`. The
      // MCP surface advertised multi-room management while having no
      // room-switch capability at all.
      //
      // openRoom() is the Canon Part 7 chokepoint that wraps the one
      // authoritative writer and gates ok:true behind a `get-active`
      // read-back. The response below is constructed FROM that verified
      // result, so a success-shaped payload is now structurally impossible
      // without the switch having actually landed.
      // -----------------------------------------------------------------
      if (command === 'rooms-open') {
        const { openRoom } = require('../core/room-open.cjs');
        const result = openRoom({
          room: room,
          sessionId: resolveEffectiveSessionId(undefined, extra) || undefined,
          confirmArchived: confirmArchived === true,
        });

        if (!result.ok) {
          const fixes = {
            no_room_specified: 'Supply the room slug: orchestration({ command: "rooms-open", room: "<slug>" }).',
            invalid_room_slug: 'Room slugs are simple names (no path separators). Run rooms-list to see valid slugs.',
            no_registry: 'No room registry exists yet. Create your first room before switching.',
            room_not_found: 'That room is not in the registry. Run rooms-list to see available rooms.',
            archived_needs_confirmation: 'This room is ARCHIVED. Opening it sets its status back to active. Ask the human to confirm, then retry with confirmArchived: true.',
            set_active_failed: 'The room-registry set-active call did not succeed. The active room is UNCHANGED.',
            verify_failed: 'set-active ran but the registry read-back does not match. The switch did NOT take effect.',
          };
          const failParts = [
            `## rooms-open FAILED`,
            // Phase 383 (QA383-06, D-05): the plain three lines first; the registry text below is for the bug report.
            ...(typeof result.plain === 'string' && result.plain ? [`\n**Tell the navigator (plain, as is):**\n\n${result.plain}`] : []),
            `\n**The active room was NOT changed.**`,
            `\n- **Requested:** ${result.room || '(none)'}`,
            `- **Reason:** \`${result.reason}\``,
          ];
          if (result.active !== undefined) failParts.push(`- **Active room is still:** ${result.active || '(unset)'}`);
          if (result.status) failParts.push(`- **Room status:** ${result.status}`);
          // SW-20 / SEED-117: the registry child's own words, so a tester on a
          // stock Python or a machine with no python3 can paste the cause.
          if (typeof result.python === 'string' && result.python) failParts.push(`- **Python:** ${result.python}`);
          if (typeof result.stderr === 'string' && result.stderr) failParts.push(`- **For the bug report, not for the navigator (last lines):**\n\n\`\`\`\n${result.stderr}\n\`\`\``);
          failParts.push(`\n**Fix:** ${fixes[result.reason] || 'Inspect the registry and retry.'}`);
          return textResponse(failParts.join('\n'), true);
        }

        const okParts = [
          `## rooms-open`,
          `\n**Switched to: ${result.active}** (verified against the registry after the write)`,
          `\n- **Previous active room:** ${result.previous || '(none)'}`,
          `- **Status:** active`,
          `- **Session bound:** ${result.session_bound ? 'yes' : 'no (writes fall back to the global active room)'}`,
        ];
        if (result.abs_path) okParts.push(`- **Path:** ${result.abs_path}`);
        // Read the SWITCHED room's state, not the boot-frozen closure's. The
        // wrong-room STATE.md in the old payload was half of why the false
        // success read as plausible.
        const switchedState = result.abs_path ? loadRoomState(result.abs_path) : '';
        if (switchedState) okParts.push(`\n### Room State\n${switchedState}`);
        return textResponse(
          okParts.join('\n')
          + formatSuggestedNext('room_state', { command: 'status' }, 'Room switch verified - check the new room status')
        );
      }

      if (command === 'admin') {
        return textResponse(ADMIN_NOT_AVAILABLE_LINE);
      }

      // All other orchestration commands use reference-based pattern
      const ref = loadReference(pluginRoot, command);
      const state = loadRoomState(roomDir);
      const parts = [`## ${command}`];
      // Same RCA, structural half: rooms-new / rooms-close / rooms-archive are
      // ALSO declared-but-unimplemented state MUTATIONS reaching this same
      // fallback, and they used to receive the same "Room operation complete"
      // assertion. The fallback returns INSTRUCTIONS; saying so out loud is
      // what stops the shared pattern from minting more false successes.
      // These are deliberately not implemented here -- rooms-new has its own
      // open RCA with a different root cause
      // (.planning/debug/intern-w1-rooms-new-silent-fail.md).
      const unimplementedMutation = UNIMPLEMENTED_MUTATING_ORCHESTRATION.has(command);
      if (unimplementedMutation) {
        parts.push(`\n> **NOT EXECUTED.** This returns the \`${command}\` instructions, not a completed operation. Nothing has changed yet. Follow the Reference steps below and verify the result before reporting success.`);
        // SEED-117: on the CLI the instructions below are not the path; one command creates a room.
        if (command === 'rooms-new') {
          parts.push('\n> On the CLI the one command is `/mos:rooms new <slug>`. Call it; do not rebuild the room from shell steps. If it fails, report the failure line, file a bug and stop.');
        }
        // Phase 355 D-23 (HIPS-03): scout-hsi is the one command in this
        // set that reads as compute-shaped (a scout intelligence command),
        // not merely a declared-but-unimplemented mutation, so it gets its
        // own explicit banner line naming the real CLI path.
        if (command === 'scout-hsi') {
          parts.push('\n> scout-hsi: ' + perspectivePointer('hsi') + ' The full HSI pipeline runs as `/mos:scout hsi` in Claude Code.');
        }
      }
      if (state) parts.push(`\n### Room State\n${state}`);
      if (ref) parts.push(`\n### Reference\n${ref}`);
      if (context) parts.push(`\n### Context\n${context}`);
      if (room) parts.push(`\n### Requested Room (echo of your argument, not a confirmation)\n${room}`);
      if (!ref) parts.push(`\n> Reference file for "${command}" not found.`);

      let suggestedNext;
      if (unimplementedMutation) {
        // Covers rooms-new/rooms-close/rooms-archive AND (F-1) the whole
        // scout family, now that both share the corrected membership rule
        // above. The old `command.startsWith('scout')` branch below this one
        // used to assert "Scout intelligence gathered - analyze room" for
        // every scout* command; that branch is now unreachable (scout* is
        // caught here first) and has been removed rather than left as dead,
        // misleading code a future edit could resurrect by accident.
        suggestedNext = formatSuggestedNext('room_state', { command: 'status' }, 'Instructions returned - run them, then check status to confirm what actually changed');
      } else if (command.startsWith('rooms-')) {
        // Reviewed against the same F-1 standard (rooms-list, rooms-where):
        // their descriptions make no write claim, and this fallback genuinely
        // does complete the one operation it performs (returning the
        // reference), so "Room operation complete" is not a false claim here
        // the way "Scout intelligence gathered" was for scout* -- left as-is.
        suggestedNext = formatSuggestedNext('room_state', { command: 'status' }, 'Room operation complete - check status');
      } else {
        suggestedNext = formatSuggestedNext('room_state', { command: 'status' }, 'Operation complete - check room status');
      }
      return textResponse(parts.join('\n') + suggestedNext);
    }
  );

  // (Duplicate orchestration router from 52-03 merge removed -- brain routing now integrated above)

  // -------------------------------------------------------------------------
  // 10. room_bind - the D-03 binding front door (Phase 198-02, SPEC-1)
  // -------------------------------------------------------------------------
  // D-03 precedence: explicit room arg WINS when supplied; else a `.room-root`
  // sentinel above process.cwd() auto-binds SILENTLY (cwd-default); a genuinely
  // ambiguous session (no explicit room, no cwd room) returns a structured
  // { needs_binding_card: true } signal instead of guessing -- the F.8 card
  // itself renders through gate_render (a later plan; this tool only emits the
  // signal). Wraps writeSessionBinding as-is (session-binding.cjs:107); does
  // NOT reimplement the binding store (Canon Part 7).
  //
  // RCA statusline-room-health-chip-never-updates: the statusline health chip
  // reads ~/.mindrian/room-health.json, whose write function had exactly ONE
  // caller in the tree - the manual `--bind-check <roomDir>` CLI flag, which
  // nothing in the shipped product ever invoked. The chip therefore froze at
  // whatever a past manual shell run wrote and a stale drift warning could never
  // clear. room_bind is the live binding front door, so it is where the honest
  // signal belongs. The check is IN-PROCESS (room-health-cache.runBindHealthCheck
  // composes session-presence.runBindCheck): an MCP tool handler must never spawn
  // a child process for a synchronous tool call. FAIL SOFT by construction - the
  // bind is the load-bearing operation and a health fault must never break or
  // block it. Canon Part 8: LOCAL only, zero Brain egress.
  function persistBindHealth(sessionId, slug, roomDir) {
    try {
      const roomHealthCache = require('../statusline/room-health-cache.cjs');
      roomHealthCache.runBindHealthCheck({
        sessionId: sessionId,
        room: slug,
        roomDir: roomDir || null,
      });
    } catch (_e) { /* advisory only: never break a successful bind */ }
  }

  server.registerTool(
    'room_bind',
    {
      title: 'Room Bind',
      description: 'Bind this MCP session to a room (an explicit room wins, else the room the session was launched in; genuine ambiguity returns a binding card). Every later write this session makes goes to that room. An effective bind also refreshes the room hub files (AGENTS.md, ONTOLOGY.md, the room CLAUDE.md line) unless the room is sealed; the reply reports it in hub.',
      inputSchema: z.object({
        room: z.string().optional()
          .describe('Explicit room slug to bind this session to. Wins over cwd auto-bind when supplied.'),
        sessionId: z.string().optional()
          .describe('Explicit sessionId override; defaults to this connection\'s session id.'),
      }),
    },
    async ({ room, sessionId }, extra) => {
      // RCA registry-active-room-concurrent-session-collision, Change 1: on
      // stdio (the local Claude Code CLI transport), the MCP SDK never
      // populates extra.sessionId (confirmed live; see the RCA doc). Without a
      // third fallback, writeSessionBinding's ONLY call sites (below) were
      // unreachable for every CLI session, so session.primary could never be
      // written and every write-target resolution fell through to the shared,
      // unlocked, machine-wide registry.json `active` field (Leg 3), which
      // concurrent CLI sessions on one machine then raced to overwrite.
      // Precedence: explicit `sessionId` param > SDK `extra.sessionId`
      // (desktop/cowork, non-stdio) > process.env.CLAUDE_CODE_SESSION_ID (the
      // real per-process env var Claude Code sets for a CLI session, mirroring
      // the F-01 precedent already shipped in scripts/write-scope-check.cjs,
      // commit 0bec81b9) > no_session_id only when all three are absent. This
      // widens ONLY how a session id is obtained; it does not touch the
      // needs_binding_card/F.8 ambiguity signal below, which fires exactly as
      // before once a session id is in hand.
      const effectiveSessionId = resolveEffectiveSessionId(sessionId, extra);
      if (!effectiveSessionId) {
        return textResponse(JSON.stringify({ ok: false, reason: 'no_session_id' }, null, 2), true);
      }
      const { addSessionRoom } = require('../core/session-binding.cjs');

      // Phase 248-02 (CTX-02 return half): the write above can silently no-op
      // (an unsafe slug) or write a slug that has no directory on disk (the
      // room-not-on-disk lie this plan closes). Round-trip through the SAME
      // shared resolver, with the SAME sessionId, and report what a
      // subsequent read in this session will actually see. This doubles as
      // an in-process seam-liveness proof: the write end and the read end
      // are verified against each other on every call. Additive fields only
      // - the needs_binding_card branch below is untouched.
      function honestBindResult(baseFields, boundSlug, bindResult) {
        const check = require('./session-room.cjs').resolveMcpSessionRoom({
          sessionId: effectiveSessionId,
          ctx: { fallbackRoomDir: roomDir, surface: surface },
        });
        const effective = check.source === 'session.primary' && check.slug === boundSlug;
        // RCA desktop-session-binding-fallback (Change 3, honest `effective`):
        // `effective` proves the binding reads back under THIS call's key. It
        // says nothing about whether LATER calls resolve that same key. An
        // explicit sessionId the model supplied differs from this connection's
        // own key (CLAUDE_CODE_SESSION_ID, the SDK session, or the stdio
        // process key), so a later call without it would never see the binding.
        // Say so, instead of letting the model believe the bind carried.
        const laterCallsKey = resolveEffectiveSessionId(undefined, extra);
        const carriesToLaterCalls = laterCallsKey === effectiveSessionId;
        const result = Object.assign({}, baseFields, {
          effective: effective,
          resolved_dir: check.dir,
          resolved_source: check.source,
          carries_to_later_calls: carriesToLaterCalls,
        });
        if (!carriesToLaterCalls) {
          result.warning = 'This binding is keyed to the sessionId you passed. Later tool calls on this '
            + 'connection resolve this connection\'s own session, not that id, so they will not see it. '
            + 'Call room_bind again without sessionId to bind this connection.';
        }
        // 369.25 RID-06: the bound room's id from its own room.db (read-only, in place), or the
        // typed reason it is not ready. A room_bind that cannot say which room it bound is a half answer.
        try {
          const rid = require('../core/navigation/room-identity.cjs');
          const idr = check.dir
            ? rid.readRoomIdentity(check.dir, { door: 'in_place' })
            : { ok: false, state: 'not_ready', reason: 'room_db_missing' };
          if (idr && idr.ok) result.room_id = idr.room_id;
          else result.room_identity = { state: 'not_ready', reason: (idr && idr.reason) || 'room_db_unreadable' };
        } catch (_eId) {
          result.room_identity = { state: 'not_ready', reason: 'room_db_unreadable' };
        }
        if (!effective) {
          // room_not_on_disk: a write of a safe slug that the resolver could
          // not turn into a session.primary hit (the existsSync gate in
          // registryRoomPath failed leg A). binding_not_effective is the
          // honest catch-all for any other silent no-op (e.g. an unsafe
          // slug writeSessionBinding rejected outright).
          result.reason = (check.slug !== boundSlug || check.source !== 'session.primary')
            ? 'room_not_on_disk'
            : 'binding_not_effective';
        }
        // 369.25 RFT-03 (Pitfall 10): a binding that could not be persisted is never reported as
        // effective, and the reason names the real cause.
        if (bindResult && bindResult.ok !== true) {
          result.effective = false;
          result.reason = 'binding_write_failed';
          if (bindResult.reason && bindResult.reason !== 'binding_write_failed') result.binding_reason = bindResult.reason;
        }
        // Plan 415-08 (ruling 4, D-m1, R-M10): an effective bind backfills the room hub (AGENTS.md, ONTOLOGY.md,
        // CLAUDE.md). A bind that is not effective writes nothing. Fail-soft: the hub never changes ok or effective.
        if (result.effective === true && check.dir) {
          try {
            result.hub = require('../core/room-hub.cjs').ensureRoomHub(check.dir, { trigger: 'room_bind', slug: boundSlug });
          } catch (eHub) {
            result.hub = { status: 'failed', trigger: 'room_bind', ok: false, reason: 'ensure_threw: ' + String((eHub && eHub.message) || eHub).slice(0, 120) };
          }
          // Plan 415-10 (D-M11): an effective bind forgets this session's hub fingerprints, so the next
          // context_assemble sends the full hub again. Fail-soft.
          try { require('./hub-leg-state.cjs').clearHubFingerprints(effectiveSessionId); } catch (_eClear) { /* fail-soft */ }
        }
        return result;
      }

      if (room) {
        // 369.25 RID-10 (ruling 2026-10-06): room_bind ADDS the room to the bound set and makes it primary.
        const bindRes = addSessionRoom(effectiveSessionId, room);
        persistBindHealth(effectiveSessionId, room, null);
        const payload = honestBindResult({ ok: true, bound: true, primary: room, source: 'explicit' }, room, bindRes);
        return Object.assign(textResponse(JSON.stringify(payload, null, 2)
          + formatSuggestedNext('room_state', { command: 'status' }, 'Session bound - check room status for the newly bound room')), { structuredContent: payload });
      }

      // cwd auto-bind: a `.room-root` sentinel above process.cwd() wins silently.
      try {
        const roomRoot = require('../core/room-root.cjs');
        const cwdRoomDir = roomRoot.resolveRoomRoot(process.cwd());
        if (cwdRoomDir) {
          const slug = path.basename(cwdRoomDir);
          const bindRes = addSessionRoom(effectiveSessionId, slug);
          persistBindHealth(effectiveSessionId, slug, cwdRoomDir);
          const payload = honestBindResult({ ok: true, bound: true, primary: slug, source: 'cwd' }, slug, bindRes);
          return Object.assign(textResponse(JSON.stringify(payload, null, 2)
            + formatSuggestedNext('room_state', { command: 'status' }, 'Session auto-bound from cwd - check room status')), { structuredContent: payload });
        }
      } catch (_e) { /* fall through to the ambiguity signal */ }

      // Genuine ambiguity: no explicit room, no cwd room. Signal the caller so
      // gate_render (a later plan) can fire the F.8 binding card ONCE per
      // session (D-03/D-05: never per-turn).
      return textResponse(JSON.stringify({ ok: true, bound: false, needs_binding_card: true }, null, 2));
    }
  );

  // -------------------------------------------------------------------------
  // eureka_critic - the Grounding Guard calibration ruling (Phase 212-03).
  //
  // WHAT: a THIN MCP wrapper over lib/core/eureka-critic.cjs's criticRule -- the
  // ONLY phase-212 surface that crosses a process/network boundary. Scalars +
  // closed enums in, a coarse ruling out; NO room content ever (D1: the 20-60
  // bit payload is the moat-correct boundary from 02-moat-embedding-audit -- the
  // generator stays local/open, only the abstracted ruling call crosses).
  //
  // hitl_shape: none. RATIONALE: criticRule is a PURE ruling function with no
  // Decision-Gate fork of its own -- it returns {verdict, confidence,
  // reasoning_tag}, it never asks the human anything. The human gate on eureka
  // verdicts lives DOWNSTREAM in Phase 213's eureka-reach wiring (exactly where
  // CONTEXT scopes it), not on this abstracted ruling call. This declaration is a
  // no-drift proof: eureka_critic is deliberately NOT in MCP_TOOL_CONNECTORS (its
  // governance dial is "none", so it mints no connector descriptor and the
  // born-wired registry stays byte-stable); registration on this one governed MCP
  // path via registerRouterTools IS the Canon Part 11 wiring.
  //
  // NOT in ALL_TOOL_COMMANDS: eureka_critic has NO CLI command twin (its CLI
  // surface is scripts/eureka-critic-run.cjs, plan 05; its programmatic consumer
  // is Phase 213). The 65-pin in tests/test-205-surface-fence.cjs guards
  // CLI<->MCP command PARITY for the 64 routed CLI commands -- this tool is not
  // one of them, so it registers directly via server.tool and must never touch
  // that parity array.
  //
  // SEED-014 lift note: this wrapper is DISPOSABLE. When the critic lifts into the
  // separate Brain repo, criticRule moves unchanged and only this thin wrapper is
  // rewritten -- zero change to lib/core/eureka-critic.cjs (D4 portability).
  //
  // Rate-limit scope: D3b item 4's "per API key" rate-limit is DEFERRED to the
  // SEED-014 Brain-repo lift. The plugin-local tool has no per-key identity yet,
  // so this phase ships an honest per-PROCESS token count (EUREKA_CRITIC_RATE_LIMIT
  // per rolling minute) as the local equivalent; the per-key upgrade lands with
  // the key surface, not here.
  //
  // D5: the handler is a PURE function of the payload -- it references NEITHER
  // roomDir NOR pluginRoot NOR larryContext, so the addendum's stale-roomDir bug
  // cannot recur on a surface that never touches a room closure.
  // -------------------------------------------------------------------------
  const _eurekaCriticDomainTags = eurekaCritic.loadCriticTags().domain_tags;
  server.registerTool(
    'eureka_critic',
    {
      title: 'Eureka Critic',
      description: 'Grounding Guard calibration ruling: quantized scalars + closed enums in, a coarse verdict/confidence/reasoning_tag out; no room content ever crosses this boundary.',
      inputSchema: z.object({
        differential_score: z.number().min(-1).max(1)
          .describe('Quantized differential score in [-1, 1]'),
        semantic_similarity: z.number().min(-1).max(1)
          .describe('Quantized semantic similarity in [-1, 1]'),
        lsa_similarity: z.number().min(0).max(1)
          .describe('Quantized LSA similarity in [0, 1]'),
        // Phase 355 D-07: sourced from direction-convention.cjs's DIRECTIONS,
        // not a local copy of the two literal ids.
        surprise_type: z.enum(DIRECTIONS)
          .describe('Closed surprise-type enum'),
        source_domain_tag: z.enum(_eurekaCriticDomainTags)
          .describe('Generic source domain tag (never a room artifact id or content)'),
        target_domain_tag: z.enum(_eurekaCriticDomainTags)
          .describe('Generic target domain tag (never a room artifact id or content)'),
        rubric_pattern: z.string().regex(/^[01x]{6}$/)
          .describe('The abstracted [01x]{6} rubric boolean pattern'),
        schema_version: z.number().int()
          .describe('Tags/enum schema version for the Part 9 versioned-packet guard'),
      }),
    },
    async (payload) => {
      // Env tunables read at CALL time (RS_SEMANTIC_FLOOR precedent) so an
      // operator retunes without a code change.
      const dedupeTtlMs = (function () {
        const v = parseInt(process.env.EUREKA_CRITIC_DEDUPE_TTL_MS, 10);
        return Number.isFinite(v) && v > 0 ? v : 60000;
      })();
      const rateLimit = (function () {
        const v = parseInt(process.env.EUREKA_CRITIC_RATE_LIMIT, 10);
        return Number.isFinite(v) && v > 0 ? v : 30;
      })();

      // (1) Dedupe (D3b item 4): a sha256 over the canonical-JSON payload keyed
      // into a module-level Map. An identical payload within the TTL returns the
      // cached ruling without a recompute (and without spending a rate token).
      const crypto = require('crypto');
      const canonical = JSON.stringify(payload, Object.keys(payload).sort());
      const payloadHash = crypto.createHash('sha256').update(canonical).digest('hex');
      const now = Date.now();
      const cached = _eurekaCriticDedupeCache.get(payloadHash);
      if (cached && (now - cached.ts) < dedupeTtlMs) {
        return textResponse(JSON.stringify(cached.ruling));
      }

      // (2) Rate-limit (D3b item 4): a per-process rolling-minute token count.
      // Prune the window to the last 60s; over the limit returns an error naming
      // the limit rather than recomputing (query-stream / shadow-model brake).
      while (_eurekaCriticRateWindow.length > 0 && (now - _eurekaCriticRateWindow[0]) >= 60000) {
        _eurekaCriticRateWindow.shift();
      }
      if (_eurekaCriticRateWindow.length >= rateLimit) {
        return textResponse(
          'eureka_critic rate limit exceeded (' + rateLimit + ' calls per minute, EUREKA_CRITIC_RATE_LIMIT)',
          true
        );
      }
      _eurekaCriticRateWindow.push(now);

      // (3) The thin call: criticRule is PURE (D4) -- it takes the D1 payload and
      // returns {verdict, confidence, reasoning_tag}. No room-directory, no
      // plugin-root, no larry-context closure is referenced anywhere in this
      // handler (D5: the stale-room bug cannot recur on a surface it never touches).
      let ruling;
      try {
        ruling = eurekaCritic.criticRule(payload);
      } catch (err) {
        return textResponse('eureka_critic: ' + (err && err.message ? err.message : String(err)), true);
      }
      _eurekaCriticDedupeCache.set(payloadHash, { ruling: ruling, ts: now });
      return textResponse(JSON.stringify(ruling));
    }
  );

  // -------------------------------------------------------------------------
  // 11. The tools/ auto-discovery seam (Phase 198-04, Task 1). LAZILY required
  // here -- never at module top -- so this file finishes assigning its own
  // module.exports (below) before lib/mcp/register-core-tools.cjs (which
  // requires lib/mcp/tools/*.cjs, and those modules require this file back for
  // SECTION_RE/safeResolveSection reuse) ever runs. By the time
  // registerRouterTools() is actually CALLED (from bin/mindrian-mcp-server.cjs,
  // after this module has fully loaded), the require cache already holds the
  // complete exports object, so there is no cycle. Room/graph/... tool modules
  // are DISJOINT files from this router; later plans add new
  // lib/mcp/tools/*.cjs modules without ever editing this function again.
  // -------------------------------------------------------------------------
  const { registerCoreTools } = require('./register-core-tools.cjs');
  registerCoreTools(server, { fallbackRoomDir: roomDir, pluginRoot, surface });
}

// Phase 198-02 (SPEC-2 Part 11 born-wired seam): room_bind's connector
// descriptor, exported as the SOURCE of truth. Plan 04 extends
// build-connector-registry.cjs to discover this array (and every future tool
// module's `connectors` export) and regenerate data/mcp-tool-connectors.json
// from it -- this file is NEVER hand-edited (mirrors the existing
// data/connector-registry.json "do not edit by hand" pattern). hitl_shape
// F.8 names the binding-card-on-ambiguity fork room_bind can return.
const MCP_TOOL_CONNECTORS = [
  {
    tool: 'room_bind',
    surface: 'room_bind',
    connector: 'mcp-tool',
    hitl_shape: 'F.8',
    hitl_why: 'A session with no explicit room and no cwd auto-bind is genuinely ambiguous; room_bind returns needs_binding_card:true instead of guessing, and the F.8 card asks the human which room this session writes to (fires once per session, D-03/D-05).',
    layer: 'context',
    layer_why: 'Binds the session to a room via an F.8 human choice before any write; establishes which room\'s context the rest of the session reads and writes, a session-binding fact, not new methodology or scaffolding.',
  },
];

module.exports = { registerRouterTools, ALL_TOOL_COMMANDS, MCP_TOOL_CONNECTORS, UNIMPLEMENTED_MUTATING_ORCHESTRATION, TEXT_ONLY_LINE };

// 87-05: Export validation primitives for unit tests
// (kept out of the registerRouterTools surface area).
module.exports._test = {
  SECTION_RE,
  sectionOptional,
  sectionRequired,
  safeResolveSection,
  opportunitySchema,
  loadReference,
  stripInternalPaths,
  resolveWriteTargetDir,
  resolveWriteTargetOrRefusal,
  runResearchPipeline,
  // Phase 232.1 D-07: exported so the density line's counting/formatting can be
  // asserted in isolation, without spinning a fake MCP server.
  roomDensityLine,
  // Quick 260903-kwl: exported so tests/test-kwl-meeting-mcp-honesty.cjs can
  // drive every meeting sub-command off the module's own list rather than a
  // hand-typed literal, so a fourth command added later cannot escape the check.
  MEETING_COMMANDS,
};
