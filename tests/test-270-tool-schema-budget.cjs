#!/usr/bin/env node
'use strict';

/*
 * Phase 270-06 Task 3 -- MEMOP-10, the tool-schema token BEFORE number.
 *
 * Phase 270 must not claim a token win it did not measure (Pitfall P2: one
 * unified schema over N operations may exceed N small schemas). RESEARCH.md
 * 2.3 established that alwaysLoad is server-level, not per-tool (three grep
 * hits, all in .mcp.json, zero per-tool), so reducing the number and size of
 * registered descriptions is the ONLY token lever this repo has -- that
 * makes measurement the only way to know the phase's net effect. Assumption
 * A5 recorded that the ~7,062-token / 36-tool figure (tool-router.cjs:2-19's
 * own header claim) was QUOTED from the Phase 265 audit, never re-measured.
 * This file measures it for real: 36 tools, ~7,167 approx tokens (measured
 * 2026-08-27, plan 270-06, this file's own BASELINE constant below) -- close
 * to the quoted figure, not identical, confirming it genuinely was an
 * estimate rather than ground truth.
 *
 * Ported from tests/test-234-tool-description-floor.cjs (listToolsOverStdio,
 * hermetic mkdtemp HOME, real initialize -> notifications/initialized ->
 * tools/list JSON-RPC, loud failure on a wedged server or a suspiciously
 * small list). No second spawn harness.
 *
 * No em-dashes. CJS only. No new dependency; no tokenizer vendored --
 * RESEARCH.md's Don't Hand-Roll table forbids it. approxTokens is a
 * characters-divided-by-4 PROXY (Assumption A1), not a guarantee; compare it
 * only against another number produced by this same measure() function.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const SERVER = path.join(REPO_ROOT, 'bin', 'mindrian-mcp-server.cjs');
const TIMEOUT_MS = 30000;
const MIN_EXPECTED_TOOLS = 20;
const DRIFT_TOLERANCE_PCT = 10;

let passed = 0;
let failed = 0;

function check(label, cond, detail) {
  try {
    assert.ok(cond, label);
    passed += 1;
    process.stdout.write('  ok - ' + label + '\n');
  } catch (e) {
    failed += 1;
    process.stdout.write('  FAIL - ' + label + '\n');
    if (detail) process.stdout.write('    ' + detail + '\n');
  }
}

// listToolsOverStdio() -- ported in shape from test-234-tool-description-floor.cjs.
function listToolsOverStdio() {
  return new Promise((resolve) => {
    const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'mindrian-270-budget-'));
    const env = Object.assign({}, process.env, {
      HOME: tmpHome,
      MINDRIAN_TRANSPORT: 'stdio',
      MINDRIAN_ROOM: path.join(tmpHome, 'room'),
    });
    delete env.MINDRIAN_BRAIN_KEY;

    const proc = cp.spawn('node', [SERVER], {
      cwd: REPO_ROOT,
      stdio: ['pipe', 'pipe', 'pipe'],
      env,
    });

    let stdoutBuf = '';
    let stderrBuf = '';
    let settled = false;

    function finish(payload) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { proc.kill('SIGKILL'); } catch (_e) { /* already gone */ }
      try { fs.rmSync(tmpHome, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
      resolve(payload);
    }

    const timer = setTimeout(() => {
      finish({ ok: false, reason: 'timeout', stderr: stderrBuf.slice(-800) });
    }, TIMEOUT_MS);

    proc.stdout.on('data', (chunk) => {
      stdoutBuf += chunk.toString('utf8');
      let nl;
      while ((nl = stdoutBuf.indexOf('\n')) !== -1) {
        const line = stdoutBuf.slice(0, nl).trim();
        stdoutBuf = stdoutBuf.slice(nl + 1);
        if (!line) continue;
        let obj;
        try {
          obj = JSON.parse(line);
        } catch (_e) {
          continue;
        }
        if (!obj) continue;
        if (obj.id === 1) {
          proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
          proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\n');
          continue;
        }
        if (obj.id === 2) {
          if (obj.error) {
            finish({ ok: false, reason: 'tools_list_error', message: JSON.stringify(obj.error) });
          } else {
            finish({ ok: true, tools: (obj.result && obj.result.tools) || [] });
          }
        }
      }
    });

    proc.stderr.on('data', (c) => { stderrBuf += c.toString('utf8'); });
    proc.on('error', (err) => finish({ ok: false, reason: 'spawn_error', message: err.message }));
    proc.on('exit', (code) => finish({ ok: false, reason: 'exited_before_response', code, stderr: stderrBuf.slice(-800) }));

    proc.stdin.write(JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'test-270-tool-schema-budget', version: '1.0.0' },
      },
    }) + '\n');
  });
}

/**
 * measure(tools) -- per-tool and aggregate byte/token measurements. Exported
 * so plan 270-12 can re-measure with IDENTICAL arithmetic and compute a
 * genuine delta rather than re-quoting this plan's numbers.
 */
function measure(tools) {
  const perTool = [];
  let totalDescBytes = 0;
  let totalSchemaBytes = 0;
  let routerCount = 0;
  let atomicCount = 0;

  for (const t of tools) {
    const descBytes = Buffer.byteLength(t.description || '', 'utf8');
    const schemaBytes = Buffer.byteLength(JSON.stringify(t.inputSchema || {}), 'utf8');
    const totalBytes = descBytes + schemaBytes;
    perTool.push({ name: t.name, descBytes, schemaBytes, totalBytes });
    totalDescBytes += descBytes;
    totalSchemaBytes += schemaBytes;

    // Router-vs-atomic partition, DERIVED FROM THE LIVE SCHEMA, not a
    // hardcoded name list: a grouped multi-command dispatcher (the 9 tools
    // lib/mcp/tool-router.cjs registers, fanning out to the 64 CLI commands
    // in ALL_TOOL_COMMANDS) carries an inputSchema.properties.command enum;
    // an atomic tool does not. Verified empirically against a live probe
    // (analysis/room_state -> enum present; graph_query/room_bind/
    // detect_dual_path -> absent) before writing this rule.
    const props = t.inputSchema && t.inputSchema.properties;
    const hasCommandEnum = !!(props && props.command && Array.isArray(props.command.enum));
    if (hasCommandEnum) routerCount += 1; else atomicCount += 1;
  }

  const totalBytes = totalDescBytes + totalSchemaBytes;
  return {
    perTool,
    toolCount: tools.length,
    totalDescBytes,
    totalSchemaBytes,
    totalBytes,
    // Assumption A1: characters/4 is a defensible token PROXY, not a
    // guarantee. RESEARCH.md's Don't Hand-Roll table forbids vendoring a
    // tokenizer for this estimate. Compare only against another number this
    // same function produced.
    approxTokens: Math.round(totalBytes / 4),
    routerCount,
    atomicCount,
  };
}

// The measurement taken BY THIS PLAN, real numbers, no placeholders. A
// future plan (270-12) requires this file and compares its own fresh
// measure() output against this frozen record to compute a genuine delta.
const BASELINE = {
  measuredAt: '2026-08-27',
  plan: '270-06',
  toolCount: 36,
  totalDescBytes: 12724,
  totalSchemaBytes: 15945,
  totalBytes: 28669,
  approxTokens: 7167,
};

/*
 * Phase 270-12 Task 2 Half C -- MEMOP-10, the AFTER number. SUPERSEDED
 * in-place by plan 276-12 below (kept here, in the same field shape, as the
 * historical 270-12 measurement -- see the 276-12 re-baseline note under the
 * live AFTER constant for why it moved again).
 *
 * Produced by the SAME exported measure() function above, run against the same
 * live tools/list probe, on the same day, after every other plan in the phase
 * had landed. That is the whole point: the phase's token effect is a
 * SUBTRACTION of two numbers made by one function, never a claim. Pitfall P2
 * (assuming fewer tools means fewer tokens) cuts both ways, so this constant is
 * recorded as measured even though it went UP.
 *
 * What moved between BASELINE and this 270-12 measurement:
 *   ADDED to the tool budget:  context_assemble, graph_reason, identity_write
 *                              (+3 tools, the whole toolCount delta).
 *   MOVED, budget-neutral:     detect_dual_path and extract_shallow relocated
 *                              into lib/mcp/tools/dual-path.cjs (plan 270-06).
 *                              Same descriptions, same schemas, same bytes.
 *   NOT removed:               room_state_bound stays. Plan 270-12 Task 1's
 *                              OQ-6 navigator verdict was `keep`, so the one
 *                              retirement this phase contemplated did not
 *                              happen and its bytes are still counted here.
 *
 * What this number CANNOT show: the read surface this phase moved onto MCP
 * Resources (room://state, mos://tree, the mos://room/{slug}/tree template).
 * Resources are not in tools/list, so they cost zero against THIS budget while
 * still carrying real per-turn read capability. Judge the phase on both, not on
 * this constant alone.
 */
const AFTER_270_12 = {
  measuredAt: '2026-08-27',
  plan: '270-12',
  toolCount: 39,
  totalDescBytes: 14136,
  totalSchemaBytes: 19373,
  totalBytes: 33509,
  approxTokens: 8377,
  routerCount: 9,
  atomicCount: 30,
};

/*
 * Plan 276-12 (TOOLHON-07) -- the AFTER re-baseline this plan is authorised
 * to make (276-12-PLAN.md Task 2 acceptance criteria: "a new tool adds
 * description and schema bytes, so if the total exceeds the drift tolerance
 * the baseline moves DELIBERATELY with the measured percentage recorded and
 * named in the commit message"). The 270-12 AFTER above had already drifted
 * BEFORE this plan touched anything -- phases 271-275 landed tool
 * description/schema edits between 2026-08-27 and 2026-09-03 without ever
 * re-running this file's own measurement, and DRIFT_TOLERANCE_PCT (10%) is
 * never relaxed to paper over that, per this plan's own instructions.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs, same
 * listToolsOverStdio + measure() pair, no new arithmetic) immediately after
 * plan 276-12's Task 2 GREEN commit landed claim_write:
 *   toolCount 39 -> 40 (the ENTIRE toolCount delta is claim_write; the pre-
 *     existing tools/list count matched AFTER_270_12.toolCount exactly, so
 *     the byte drift below is prose-content drift on EXISTING tools from
 *     271-275, not a tool-count discrepancy).
 *   totalBytes 33509 -> 38970 (+4840 bytes total across the tree; measured
 *     16.30% against the stale 270-12 figure before this update, which is
 *     what tripped the drift alarm and authorised this re-baseline).
 */
/*
 * Plan 358-05 (B1-07) -- re-baseline authorised by the navigator ruling that
 * every test left red by substrate commit 42191a6ae is green at phase end
 * (358-CONTEXT.md, "Navigator rulings after research"). Commit 42191a6ae (the
 * B1 substrate: lib/core/navigation/verification.cjs, the claim_verify MCP
 * tool) added claim_verify (toolCount 40 -> 41) directly to the tree without
 * re-running this file's own measurement, leaving it red at 43115 total
 * bytes -- a signed 10.64 percent change against the 276-12 AFTER
 * (pctChange(38970, 43115) = 10.64) computed with this file's own pctChange
 * rule, over DRIFT_TOLERANCE_PCT which stays 10 and is not relaxed here.
 * Plan 358-04 then added the new claim_read tool (toolCount 41 -> 42) and
 * lengthened claim_verify's own description and schema (the required `rung`
 * field, generated from VERIFICATION_RUNGS, plus the optional
 * `resolves_dispute` boolean and a longer, honest description clearing the
 * test-234 120-char floor).
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs, same
 * listToolsOverStdio + measure() pair, no new arithmetic) after 358-05 Task 1
 * landed the connector-registry regenerate for claim_read:
 *   toolCount 40 -> 42 (+2: claim_verify already counted in the substrate
 *     commit's 41, claim_read is the second +1 from 358-04).
 *   totalBytes 38970 -> 45606 (+6636 bytes; signed pctChange(38970, 45606) =
 *     17.03 percent, over DRIFT_TOLERANCE_PCT, moved deliberately per the
 *     navigator ruling above, not papered over).
 */
/*
 * Plan 358-10 (part of the B2-10 born-wired close-out) -- re-baseline
 * authorised by the same navigator ruling 358-05 cited (every test left red
 * by the plan's own substrate commit is green at phase end; here the
 * substrate commit is 358-09's own GREEN commit for lib/mcp/tools/
 * question.cjs). Plan 358-09 added the two new question_read / question_set
 * MCP tools (toolCount 42 -> 44, the entire toolCount delta).
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs, same
 * listToolsOverStdio + measure() pair, no new arithmetic) after 358-10 Task 1
 * landed the connector-registry regenerate for question_read/question_set:
 *   toolCount 42 -> 44 (+2: question_read, question_set).
 *   totalBytes 45606 -> 48321 (+2715 bytes; signed pctChange(45606, 48321) =
 *     5.95 percent, under DRIFT_TOLERANCE_PCT, moved anyway per this file's
 *     own protocol of always recording the measured AFTER on a deliberate
 *     tool-count change, never silently reusing a stale figure).
 * Part of this totalBytes delta is NOT B2's: plan 355-05 (commit f2314ec97,
 * "fix(355-05): scout-hsi and whitespace_scan describe what they do")
 * lengthened the orchestration tool's scout-hsi sentence (lib/mcp/tool-
 * router.cjs) and whitespace_scan's description (lib/mcp/tools/sensors.cjs)
 * between the 358-05 measurement and this one, landing on main before this
 * plan ran. Both are pre-existing tools counted in both AFTER.toolCount
 * figures, so that byte growth rides along inside totalBytes here without
 * moving toolCount.
 */
/*
 * Plan 363-17 (Phase 363 research planner) -- re-baseline for the one new MCP
 * tool this plan adds, research_run (lib/mcp/tools/research.cjs), the Desktop
 * and Cowork door to the planner facade. Same protocol as the 358-10 block
 * above: measure live with this file's own listToolsOverStdio + measure()
 * pair, record the numbers, name the percentage.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs) with and without
 * research_run in the same tree:
 *   before research_run: 44 tools, 19395 desc bytes, 27950 schema bytes,
 *     47345 total bytes.
 *   after research_run:  45 tools, 19892 desc bytes, 28820 schema bytes,
 *     48712 total bytes, ~12178 approx tokens (router 9 / atomic 36).
 *   research_run's own cost: +1 tool, +497 desc bytes, +870 schema bytes,
 *     +1367 total bytes; signed pctChange(47345, 48712) = 2.89 percent
 *     (this is the tool's true budget effect, and the figure the commit
 *     message names).
 *   against the previous recorded AFTER (358-10, totalBytes 48321): signed
 *     pctChange(48321, 48712) = 0.81 percent, inside DRIFT_TOLERANCE_PCT.
 *     The 358-10 constant sat 976 bytes above what the tree measured just
 *     before research_run (schema bytes 28926 recorded vs 27950 measured), so
 *     part of the gap to the old constant is that earlier, unrelated drift;
 *     it is recorded here rather than absorbed silently.
 */
/*
 * Plan 366-12 (Phase 366, D-07) -- research_run grows one op enum (six new
 * op names), one perspective enum and a longer description (the perspective
 * op set plus the deprecated eureka_* aliases). No tool is added. Measured
 * live (node tests/test-270-tool-schema-budget.cjs) before the plan and after:
 *   before 366-12: 45 tools, 20344 desc bytes, 29796 schema bytes,
 *     50140 total bytes (this tree also carries peer work since 363-17).
 *   after 366-12:  45 tools, 20540 desc bytes, 29962 schema bytes,
 *     50502 total bytes, ~12626 approx tokens (router 9 / atomic 36).
 *   this plan's own cost: +196 desc bytes, +166 schema bytes, +362 total bytes.
 *   signed pctChange(48712, 50502) = 3.67 percent against the recorded AFTER,
 *     inside DRIFT_TOLERANCE_PCT; the baseline below is NOT moved.
 */
/*
 * Plan 369-13 (Phase 369, D-18 and D-13) -- re-baseline for the two new MCP
 * read tools this plan adds, room_changes (lib/mcp/tools/feed.cjs, the change
 * feed the shell reads) and room_artifact (lib/mcp/tools/artifact-read.cjs, one
 * artifact's markdown for the read-only display). Same protocol as the 363-17
 * block above: measure live with this file's own measure(), record the numbers,
 * name the percentage.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs) with and without
 * the two tools in the same tree:
 *   before 369-13: 45 tools, 20889 desc bytes, 30310 schema bytes,
 *     51199 total bytes, ~12800 approx tokens (router 9 / atomic 36).
 *   after 369-13:  47 tools, 21447 desc bytes, 31643 schema bytes,
 *     53090 total bytes, ~13273 approx tokens (router 9 / atomic 38).
 *   each tool's own cost: room_changes 368 desc + 946 schema = 1314 bytes;
 *     room_artifact 190 desc + 387 schema = 577 bytes; together +558 desc,
 *     +1333 schema, +1891 total bytes; signed pctChange(51199, 53090) = 3.69
 *     percent (the two tools' true budget effect, and the figure the commit
 *     message names).
 *   against the previous recorded AFTER (363-17, totalBytes 48712): signed
 *     pctChange(48712, 53090) = 8.99 percent, inside DRIFT_TOLERANCE_PCT
 *     (which stays 10, not relaxed). The tree measured 51199 bytes just before
 *     this plan, so 2487 bytes of that gap is earlier drift on existing tools
 *     from 366 and peer plans (the 366-12 block above recorded 50502), kept
 *     here in plain sight rather than absorbed. AFTER moves because toolCount
 *     changed 45 -> 47, which this file's first check requires to be exact.
 */
/*
 * Plan 369-22 (Phase 369, D-03 and the navigator's Desktop delivery ruling,
 * 2026-10-03) -- the room_list description gains the two-sentence "this runs on
 * your machine from Claude Code" line, so a hookless Claude Desktop session says
 * where the workspace runs instead of simulating it. No tool is added or
 * removed. Same protocol as the 369-13 block above: measure live with this
 * file's own measure(), with and without the change in the same tree, record the
 * numbers, name the percentage.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before 369-22: 47 tools, 21447 desc bytes, 31664 schema bytes,
 *     53111 total bytes, ~13278 approx tokens (router 9 / atomic 38).
 *   after 369-22:  47 tools, 21666 desc bytes, 31664 schema bytes,
 *     53330 total bytes, ~13333 approx tokens (router 9 / atomic 38).
 *   this plan's own cost: +219 desc bytes, +0 schema bytes, +219 total bytes;
 *     signed pctChange(53111, 53330) = 0.41 percent (the change's true budget
 *     effect, and the figure the commit message names).
 *   against the previous recorded AFTER (369-13, totalBytes 53090): signed
 *     pctChange(53090, 53330) = 0.45 percent, inside DRIFT_TOLERANCE_PCT. The
 *     tree measured 21 schema bytes above the 369-13 record before this plan
 *     (peer work since 369-13, no tool added), kept here in plain sight rather
 *     than absorbed. toolCount stays 47.
 */
/*
 * Plan 369-41 (Phase 369 gap closure, 2026-10-04) -- re-baseline for the gate
 * work of plans 369-33, 369-36 and 369-38: gate_list is a new read-only MCP tool
 * (33), gate_render gains the mirror_of input (36) and approving (38) and its
 * honest description, gate_answer gains the answered_elsewhere, replay_lookup_failed,
 * gate_id_in_use and related states in its description (36, 38). Same protocol as
 * the 369-22 block above: measure live with this file's own measure(), record the
 * numbers, name the percentage.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before 369-41 (the 369-22 record): 47 tools, 21666 desc bytes,
 *     31664 schema bytes, 53330 total bytes, ~13333 approx tokens
 *     (router 9 / atomic 38).
 *   after 369-41:  48 tools, 24369 desc bytes, 32687 schema bytes,
 *     57056 total bytes, ~14264 approx tokens (router 9 / atomic 39).
 *   gate_list's own cost: 885 desc + 229 schema = 1114 bytes. The rest of the
 *     +3726 bytes is existing tools: against the committed zod 4 snapshot
 *     (before this plan refreshed it), gate_render grew +1252 desc and about
 *     +903 schema bytes, gate_answer +94 desc, and the room-dashboard, room-graph,
 *     room-wiki and methodology schemas about +442 bytes between them (peer
 *     work, no tool added); kept here in plain sight rather than absorbed.
 *   signed pctChange(53330, 57056) = 6.99 percent against the 369-22 record,
 *     inside DRIFT_TOLERANCE_PCT (which stays 10, not relaxed). AFTER moves
 *     because toolCount changed 47 -> 48, which this file's first check
 *     requires to be exact.
 */
/*
 * Quick 261019-k22 (2026-10-19) -- re-baseline for commit ec3d56380 (Codex,
 * startup), which registered two MCP tools in lib/mcp/tools/startup.cjs without
 * the authorised AFTER re-baseline: room_create and room_startup (+2). The two
 * tools were reviewed: room_create is F.0-gated and creates rooms only through
 * navigation.birthRoom. Same protocol as the 369-41 block above: measure live
 * with this file's own listToolsOverStdio + measure() pair, record the numbers,
 * name the percentage, no new arithmetic.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before k22 (the 369-41 record): 48 tools, 24369 desc bytes,
 *     32687 schema bytes, 57056 total bytes, ~14264 approx tokens
 *     (router 9 / atomic 39).
 *   after k22:  50 tools, 25866 desc bytes, 33154 schema bytes,
 *     59020 total bytes, ~14755 approx tokens (router 9 / atomic 41).
 *   the toolCount delta is exactly room_create and room_startup: the lib/mcp
 *     registerTool set at ef7814d8b (the 369-41 commit) and at HEAD differ by
 *     those two names and no other.
 *   signed pctChange(57056, 59020) = 3.44 percent against the 369-41 record,
 *     inside DRIFT_TOLERANCE_PCT (which stays 10, not relaxed). The rest of the
 *     byte change is description and schema edits to existing tools since
 *     369-41 (peer work, no other tool added), kept here in plain sight rather
 *     than absorbed. AFTER moves because toolCount changed 48 -> 50, which this
 *     file's first check requires to be exact.
 */
/*
 * Quick 261024-uqs (2026-10-24) -- re-baseline for commit 6bc8cfc55 (feat(eureka):
 * squash the Eureka adapter and RS commands branch into main for beta.74), which
 * registered 25 MCP tools without the authorised AFTER re-baseline. Same protocol
 * as the k22 block above: measure live with this file's own listToolsOverStdio +
 * measure() pair, record the numbers, name the percentage, no new arithmetic.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before uqs (the k22 record): 50 tools, 25866 desc bytes,
 *     33154 schema bytes, 59020 total bytes, ~14755 approx tokens
 *     (router 9 / atomic 41).
 *   after uqs:  75 tools, 36010 desc bytes, 47512 schema bytes,
 *     83522 total bytes, ~20881 approx tokens (router 9 / atomic 66).
 *   the toolCount delta is exactly 25 new tool names. The tools/list names at
 *     HEAD, checked against the lib/mcp and bin sources at dbb9a3efd (the k22
 *     commit), show 25 names with no earlier registration, and 75 - 25 = 50
 *     matches the k22 count:
 *     - Eureka capability run and job tools (5, lib/mcp/tools/eureka-capability-
 *       run.cjs and eureka-capability-jobs.cjs): eureka_capability_run,
 *       eureka_capability_start, eureka_capability_job_status,
 *       eureka_capability_job_result, eureka_capability_job_cancel.
 *     - Eureka graph tools (17, one lib/mcp/tools/eureka-graph-*.cjs file each):
 *       eureka_graph_analyze, _assess_category_edge_patterns, _backtest,
 *       _compare_topics, _find_community_bridge_pairs, _find_network_holes,
 *       _find_shared_neighbor_gaps, _find_similar_unlinked_items, _genesis_plan,
 *       _map_neighbourhoods, _opportunity_scout, _package_relationships,
 *       _prepare_artifacts, _project, _propose_relationships, _rank_paths,
 *       _score_surprise.
 *     - Eureka HSI (1): eureka_hsi_interpret_whitespace.
 *     - Reverse Salient reads (2): rs_experts_find, rs_thesis_read.
 *   signed pctChange(59020, 83522) = 41.51 percent against the k22 record, over
 *     DRIFT_TOLERANCE_PCT. The tolerance stays 10 and is not relaxed: the budget
 *     moves deliberately because 25 tools were added, and the per-turn cost of
 *     that is stated here in plain sight (+6126 approx tokens, 14755 -> 20881).
 *     The only lib/mcp commit since k22 that adds a tool is 6bc8cfc55; other
 *     lib/mcp commits since then edit existing descriptions. AFTER moves because
 *     toolCount changed 50 -> 75, which this file's first check requires to be
 *     exact.
 */
/*
 * Release prep for the next cut (2.0.0-beta.77), 2026-10-29 -- measurement only,
 * the baseline below is NOT moved. This tree merges origin/main and restores the
 * Phase 373 hardening of the Eureka graph services (descriptions and tool names
 * unchanged by the hardening itself).
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   75 tools, 36010 desc bytes, 47531 schema bytes, 83541 total bytes,
 *   ~20885 approx tokens (router 9 / atomic 66).
 *   toolCount 75 matches the recorded AFTER exactly. totalBytes 83541 against
 *   the recorded 83522 is +19 bytes, a signed 0.02 percent change, inside
 *   DRIFT_TOLERANCE_PCT (which stays 10). The 19 bytes come from description or
 *   schema edits to existing tools on this branch (not traced to one commit);
 *   no tool was added or removed.
 */
/*
 * Plan 374-13 (2026-11-08) -- the authorised AFTER re-baseline for the forget tool
 * (owner card OD-2 = ADD-FORGET-TOOL, answered RECOMMENDED on 2026-11-08) and the
 * honest rewrite of the Eureka job tool descriptions (E16, E17). This is the one
 * and only pin move of phase 374: it also carries the two schema changes of plan
 * 374-12 (eureka_capability_job_result gained the page argument, the scout top_k
 * max went 100 to 200). Same protocol as the blocks above: measure live with this
 * file's own listToolsOverStdio + measure() pair, record the numbers, name the
 * percentage, no new arithmetic.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before plan 374-13 (HEAD 1acb2f39, after plan 374-12): 75 tools,
 *     36269 desc bytes, 47586 schema bytes, 83855 total bytes, ~20964 approx
 *     tokens (router 9 / atomic 66).
 *   after plan 374-13:  76 tools, 37764 desc bytes, 47835 schema bytes,
 *     85599 total bytes, ~21400 approx tokens (router 9 / atomic 67).
 *   the toolCount delta is exactly one name: eureka_capability_job_forget
 *     (lib/mcp/tools/eureka-capability-jobs.cjs, no new file). The other deltas
 *     are description text of six existing tools (start, status, result, cancel,
 *     run, opportunity scout), none of them a new tool.
 *   net growth in this plan: +1744 bytes, a signed 2.08 percent change against
 *     the 374-12 line and 2.49 percent against the recorded AFTER of the uqs
 *     block (83522), inside DRIFT_TOLERANCE_PCT (which stays 10, not relaxed).
 *     +436 approx tokens (20964 -> 21400) for the local tool list. The plan
 *     limit was 3000 bytes. AFTER moves because toolCount changed 75 -> 76,
 *     which this file's first check requires to be exact.
 */
/*
 * Phase 407 plan 04 (2026-12-11) -- the AFTER re-baseline for the commit door tool.
 * Same protocol as the blocks above: measured live with this file's own
 * listToolsOverStdio + measure() pair, numbers recorded as printed.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before plan 407-04 (BASE fc2192ec1 plus plans 407-01 to 407-03): 76 tools,
 *     38136 desc bytes, 52842 schema bytes, 90978 total bytes (router 9 / atomic 67).
 *   after plan 407-04: 77 tools, 39026 desc bytes, 53957 schema bytes,
 *     92983 total bytes, ~23246 approx tokens (router 9 / atomic 68).
 *   the delta is exactly one name, +1 tool: commit_decision
 *     (lib/mcp/tools/gate.cjs, no new file): +890 desc bytes, +1115 schema bytes,
 *     +2005 total bytes, a signed 2.20 percent change against the 90978 line.
 *   AFTER moves because toolCount changed 76 -> 77, which this file's first
 *     check requires to be exact. The BASELINE block is not edited.
 */
/*
 * Quick 261211-j90 (2026-12-11) -- the AFTER re-baseline for the claim_write
 * provenance field. Same protocol as the blocks above: measured live with this
 * file's own listToolsOverStdio + measure() pair, numbers recorded as printed.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before quick 261211-j90 (after plan 407-04): 77 tools, 39026 desc bytes,
 *     53957 schema bytes, 92983 total bytes (router 9 / atomic 68).
 *   after quick 261211-j90: 77 tools, 39157 desc bytes, 54430 schema bytes,
 *     93587 total bytes, ~23397 approx tokens (router 9 / atomic 68).
 *   the delta is the claim_write schema only (the optional source_node_id
 *     field, one source_segment sentence, one tool description sentence):
 *     +131 desc bytes, +473 schema bytes, +604 total bytes, a signed 0.65
 *     percent change against the 92983 line. 77 tools unchanged.
 *   The BASELINE block is not edited.
 */
/*
 * Phase 412 plan 15 (2026-12-16) -- the AFTER re-baseline for the suggest_next
 * job_id input (lib/mcp/tools/sensors.cjs, the feat(412-15) commit after the
 * red commit d82beb0a5). Same protocol as the blocks above: measured live with
 * this file's own listToolsOverStdio + measure() pair, numbers recorded as printed.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before plan 412-15 (HEAD d82beb0a5): 77 tools, 39157 desc bytes,
 *     54430 schema bytes, 93587 total bytes (router 9 / atomic 68).
 *   after plan 412-15: 77 tools, 39157 desc bytes, 54929 schema bytes,
 *     94086 total bytes, ~23522 approx tokens (router 9 / atomic 68).
 *   the delta is the suggest_next schema only (the optional job_id input: an
 *     enum of the 20 pinned user job ids or any string, and one description
 *     sentence): +0 desc bytes, +499 schema bytes, +499 total bytes, a signed
 *     0.53 percent change against the 93587 line. 77 tools unchanged.
 *   The BASELINE block is not edited.
 */
/*
 * Phase 415 plan 10 (2026-12-16) -- the AFTER re-baseline for the context_assemble
 * hub leg (lib/mcp/tools/context.cjs: the optional hub input, the five-leg
 * description). Same protocol as the blocks above: measured live with this
 * file's own listToolsOverStdio + measure() pair, numbers recorded as printed.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before plan 415-10 (HEAD b0cba4143, a scratch worktree): 77 tools, 39157
 *     desc bytes, 54929 schema bytes, 94086 total bytes (router 9 / atomic 68),
 *     the 412-15 line unchanged.
 *   after plan 415-10: 77 tools, 39400 desc bytes, 55110 schema bytes,
 *     94510 total bytes, ~23628 approx tokens (router 9 / atomic 68).
 *   the delta is context_assemble only (the hub sentence in the description,
 *     five legs, the hub input: an enum of auto or full with one description
 *     sentence): +243 desc bytes, +181 schema bytes, +424 total bytes, a signed
 *     0.45 percent change against the 94086 line. 77 tools unchanged.
 *   The BASELINE block is not edited.
 */
/*
 * Phase 415 plan 11 (2026-12-16) -- the AFTER re-baseline for the room_bind
 * description (lib/mcp/tool-router.cjs): one sentence says an effective bind
 * writes or refreshes the room hub files unless the room is sealed (415-08
 * added the write; the description did not say it). Same protocol.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before: the 415-10 line above (94510 total bytes).
 *   after plan 415-11: 77 tools, 39567 desc bytes, 55110 schema bytes,
 *     94677 total bytes, ~23669 approx tokens (router 9 / atomic 68).
 *   the delta is the room_bind description only: +167 desc bytes, +0 schema
 *     bytes, +167 total bytes, a signed 0.18 percent change against the 94510
 *     line. 77 tools unchanged.
 *   The BASELINE block is not edited.
 */
/*
 * Phase 415 plan 13 (2026-12-16) -- the AFTER re-baseline for the new bias_propose
 * tool (lib/mcp/tools/bias.cjs, the one new MCP tool of phase 415). Same protocol.
 *
 * Measured live (node tests/test-270-tool-schema-budget.cjs):
 *   before: the 415-11 line above (77 tools, 94677 total bytes).
 *   after plan 415-13: 78 tools, 39901 desc bytes, 56100 schema bytes,
 *     96001 total bytes, ~24000 approx tokens (router 9 / atomic 69).
 *   the delta is exactly one name, +1 tool: bias_propose (an atomic tool):
 *     +334 desc bytes, +990 schema bytes, +1324 total bytes, a signed 1.40
 *     percent change against the 94677 line.
 *   AFTER moves because toolCount changed 77 -> 78, which this file's first
 *     check requires to be exact. The BASELINE block is not edited.
 */
const AFTER = {
  measuredAt: '2026-12-16',
  plan: '415-13',
  toolCount: 78,
  totalDescBytes: 39901,
  totalSchemaBytes: 56100,
  totalBytes: 96001,
  approxTokens: 24000,
  routerCount: 9,
  atomicCount: 69,
};

// Signed percentage change, rounded to two places. Positive means the budget
// grew. No direction is assumed anywhere in this file.
function pctChange(before, after) {
  if (!before) return 0;
  return Number((((after - before) / before) * 100).toFixed(2));
}

/*
 * DELTA -- derived at module load from BASELINE and AFTER, never hand-typed.
 * Absolute and percentage differences for the three metrics the phase's token
 * story turns on. Exported so a SUMMARY, a ROADMAP entry, or a later phase
 * quotes arithmetic rather than re-asserting a number.
 */
const DELTA = {
  from: BASELINE.plan,
  to: AFTER.plan,
  toolCount: {
    abs: AFTER.toolCount - BASELINE.toolCount,
    pct: pctChange(BASELINE.toolCount, AFTER.toolCount),
  },
  totalBytes: {
    abs: AFTER.totalBytes - BASELINE.totalBytes,
    pct: pctChange(BASELINE.totalBytes, AFTER.totalBytes),
  },
  approxTokens: {
    abs: AFTER.approxTokens - BASELINE.approxTokens,
    pct: pctChange(BASELINE.approxTokens, AFTER.approxTokens),
  },
};

module.exports = { BASELINE, AFTER, DELTA, measure };

// Guard against the plan 270-12 re-measurement use case: `require()`-ing
// this file for BASELINE/measure must never spawn a server or call
// process.exit (that would kill the REQUIRING process before it could use
// either export). Only self-run the spawn-and-check cycle when this file
// is executed directly (`node tests/test-270-tool-schema-budget.cjs`).
if (require.main === module) {
  console.log('Phase 270-06 (MEMOP-10): tool-schema token baseline, measured not assumed');
  run();
}

async function run() {
  const outcome = await listToolsOverStdio();

  check(
    'harness reached real data' + (outcome.ok ? '' : ' [' + outcome.reason + ' ' + (outcome.stderr || outcome.message || '') + ']'),
    outcome.ok === true && Array.isArray(outcome.tools) && outcome.tools.length > MIN_EXPECTED_TOOLS
      && outcome.tools.every((t) => typeof t.description === 'string' && t.description.length > 0),
    outcome.ok ? 'tool count: ' + (outcome.tools ? outcome.tools.length : 0) : ''
  );

  if (!outcome.ok) {
    process.stdout.write('\n' + passed + ' passed, ' + failed + ' failed\n');
    process.exit(1);
    return;
  }

  const m = measure(outcome.tools);

  // DRIFT ALARM, re-baselined to AFTER by plan 270-12.
  //
  // These two checks compared against BASELINE from plan 270-06 until this
  // plan. Phase 270 then legitimately moved the surface (+3 tools), which is
  // exactly the "if this legitimately changed, plan 270-12 is where the
  // baseline is updated" escape 270-06 wrote into its own failure message.
  // This is that update, and it is the ONLY place in the phase authorised to
  // make it. BASELINE stays exported and byte-untouched above: it is the
  // historical record, not a live expectation. From here on, drift is measured
  // against AFTER, so a future unplanned tool addition trips the alarm again.
  check(
    'the measured surface matches the recorded AFTER toolCount',
    m.toolCount === AFTER.toolCount,
    'measured=' + m.toolCount + ' after=' + AFTER.toolCount +
      ' -- AFTER was re-baselined by plan 270-12; a later legitimate change updates it in a later plan, not here'
  );

  const deltaPct = AFTER.totalBytes === 0 ? 0 : Math.abs(m.totalBytes - AFTER.totalBytes) / AFTER.totalBytes * 100;
  check(
    'the measured totalBytes is within ' + DRIFT_TOLERANCE_PCT + ' percent of the recorded AFTER',
    deltaPct <= DRIFT_TOLERANCE_PCT,
    'measured=' + m.totalBytes + ' after=' + AFTER.totalBytes + ' delta=' + deltaPct.toFixed(2) + '%'
  );

  check(
    'router tools and atomic tools are accounted separately',
    m.routerCount > 0 && m.atomicCount > 0,
    'router=' + m.routerCount + ' atomic=' + m.atomicCount
  );

  // The fifth check (plan 270-12): the phase's token effect is STATED as a
  // measured delta. It asserts only that DELTA is fully populated and derived
  // from two same-function measurements. It deliberately does NOT assert a
  // DIRECTION. Pitfall P2 is about not ASSUMING a win; a test that failed when
  // the number went up would be the same error wearing a green badge. The
  // honest outcome when the budget grows is to print it and say so in the
  // SUMMARY, which is what happens here.
  const deltaPopulated = ['toolCount', 'totalBytes', 'approxTokens'].every((k) => (
    DELTA[k] && typeof DELTA[k].abs === 'number' && Number.isFinite(DELTA[k].abs)
      && typeof DELTA[k].pct === 'number' && Number.isFinite(DELTA[k].pct)
  )) && DELTA.from === BASELINE.plan && DELTA.to === AFTER.plan;

  check(
    "the phase's token effect is stated as a measured delta",
    deltaPopulated,
    'DELTA ' + DELTA.from + ' -> ' + DELTA.to + ': ' +
      'toolCount ' + DELTA.toolCount.abs + ' (' + DELTA.toolCount.pct + '%), ' +
      'totalBytes ' + DELTA.totalBytes.abs + ' (' + DELTA.totalBytes.pct + '%), ' +
      'approxTokens ' + DELTA.approxTokens.abs + ' (' + DELTA.approxTokens.pct + '%)'
  );

  console.log(
    '\nbudget: ' + m.toolCount + ' tools, ' + m.totalDescBytes + ' desc bytes, ' +
    m.totalSchemaBytes + ' schema bytes, ' + m.totalBytes + ' total, ~' + m.approxTokens +
    ' approx tokens (router ' + m.routerCount + ' / atomic ' + m.atomicCount + ')'
  );
  console.log(
    'delta ' + DELTA.from + ' -> ' + DELTA.to + ': ' +
    'toolCount ' + (DELTA.toolCount.abs >= 0 ? '+' : '') + DELTA.toolCount.abs +
    ' (' + DELTA.toolCount.pct + '%), ' +
    'totalBytes ' + (DELTA.totalBytes.abs >= 0 ? '+' : '') + DELTA.totalBytes.abs +
    ' (' + DELTA.totalBytes.pct + '%), ' +
    'approxTokens ' + (DELTA.approxTokens.abs >= 0 ? '+' : '') + DELTA.approxTokens.abs +
    ' (' + DELTA.approxTokens.pct + '%)'
  );
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed === 0 ? 0 : 1);
}

// Trailing re-export kept in sync with the one above (plan 270-06 wrote the
// export twice; the last assignment is the one that wins, so an out-of-date
// copy here would silently drop AFTER and DELTA for every requiring caller).
module.exports = { BASELINE, AFTER, DELTA, measure };
