'use strict';
// Phase 198-07 (SPEC-3, Task 1) -- chain_resolve + chain_run: server-side
// chain execution honoring postures.
//
// chain_resolve wraps lib/workflow/command-resolver.cjs::composeWorkflow (the
// ONE governed reach path, R4) -- a read-only resolution of a framework-name
// chain into its command plan. It executes nothing.
//
// chain_run WRAPS the shipped lib/core/chain-executor.cjs::runChain (Phase
// 166) -- it mints NO second executor and NO second gate predicate. It runs
// the autonomous_safe prefix (posture authority OWNED SOLELY by
// lib/core/recipe-maps.cjs's exported posture-authority function -- see the
// Phase 237-02 note below; this file mints no posture authority of its own),
// and HALTS at the first material step, rendering a gate
// through the SAME lib/mcp/gate-render.cjs ladder gate_render/framework_run
// use, instead of executing it unattended (T-198-11). gate_answer is the ONE
// documented resume verb for a material step: an approve verdict through
// gate_answer ratifies AND runs the halted step in the same call, via a
// resumeFn handle minted onto the gate_id's single-use resume-ledger entry
// at halt time (mint on halt, consume on resume, 30-minute TTL -- the
// T-198-10 pattern, T-198-12 spoofing mitigation: a verdict for an
// unknown/expired gate_id never resumes anything). chain_run's own
// gate_answer parameter is the SAME execution path's direct programmatic
// entry point, not a second step of a documented flow -- the ledger is
// single-use, so whichever of the two consumes the entry first is the only
// one that ever executes; the other caller for that gate_id is refused with
// unknown_or_expired_gate.
//
// Any material write the resumed step performs routes EXCLUSIVELY through
// lib/core/navigation.cjs (Part 9, T-198-04) -- this file never opens the
// graph store directly.
//
// Phase 234-05 (D-05, Gap D) DELIBERATELY LEAVES THIS FILE'S GATING ALONE, and
// the reason is worth writing down so a future reader does not "fix" it.
// 234-05 moved the write gate on graph_write / memory_event / artifact_file
// from registration time to call time, because those three were HIDDEN from
// tools/list whenever MINDRIAN_MCP_FIRST was off, which is the default on
// every foreign MCP host. chain_run never had that registration gate: it has
// always been registered unconditionally. Its governance is the gate ladder
// above (halt at the first material step, render a gate, execute only on an
// approve verdict matched to this process's single-use resume ledger), gated
// by the ONE autonomy authority (see the Phase 237-02 note below). That is a
// STRONGER and more specific control than a blanket write-path flag.
//
// Adding isWritePathEnabled here would therefore not close a gap; it would
// OPEN one. 2026-08-19 amendment (quick task 260819-bql): the original reason
// stated here -- "isWritePathEnabled is false for Claude Code by design" -- is
// no longer true; isWritePathEnabled now returns true for Claude Code (see
// lib/mcp/mcp-first-flag.cjs). The CONCLUSION still stands regardless:
// isWritePathEnabled answers "may this call write through navigation.cjs",
// which is a different question from "may this chain auto-run a material
// step". Conflating them would swap chain_run's gate ladder plus the ONE
// autonomy authority (a stronger, more specific control) for a blanket
// write-path flag.
//
// Phase 248-01 (CTX-01): per-session write-room resolution now goes through
// lib/mcp/session-room.cjs, the ONE shared MCP resolver. isMcpFirst is no
// longer imported by this file.
//
// Phase 237-02 (REACH-02): this file used to mint its OWN posture/autonomy
// classifier here, joined from the generated per-surface reach-dial JSON
// manifest's `posture` field (a PEDAGOGICAL reach dial drawn from the
// frozen-3 vocabulary: auto-run / hold / pull-back). That was a category
// error, not a data-sync bug: connector posture answers "which way does this
// reach move the navigator", never
// "may this run unattended". Reading it as an autonomy answer let chain_run
// auto-run 12 commands framework_run correctly gated as material, including
// /mos:ignite and /mos:new-project (measured live: 48/112 registered
// commands disagreed between the two authorities). Autonomy classification
// is now owned SOLELY by lib/core/recipe-maps.cjs's exported posture-
// authority function, which delegates to
// lib/workflow/command-resolver.cjs::validateChainAutonomy -- the exact same
// call framework_run makes. chain_run mints NO posture authority of its own:
// chainRun's own postureFn default is `undefined`, which falls through to
// chain-executor.cjs's own `_defaultPostureFn` (= recipe-maps.cjs's exported
// posture-authority function). connector.posture MUST NEVER be read again in
// this file as an autonomy answer -- see tests/test-237-one-authority-fence.cjs,
// a structural source fence against exactly that reintroduction. The
// withhold-default half of the discipline this file used to call "T-166-02"
// (an unknown command halts, never a fabricated safe) is preserved unchanged
// -- it now lives entirely in chain-executor.cjs's `_defaultPostureFn` /
// recipe-maps.cjs's own posture authority, not duplicated here.
//
// Phase 237-08 (REACH-01, the approve-to-execute seam): this file used to
// wire a log-only stub as chain_run's onStep default -- it wrote one
// memory_event and unconditionally reported a fabricated top verdict
// without ever resolving step.command to anything runnable, so approving
// a Decision Gate produced a log line and a false-success readout, never
// a real side effect. That stub is deleted. chain_run's onStep default is
// now lib/core/chain-step-dispatcher.cjs::makeChainStepDispatcher, the
// two-tier honest dispatcher (Phase 237-07): it genuinely spawns a
// script-backed step and verifies the declared artifact on disk, or
// honestly refuses a prompt-backed (methodology) step with a null
// verdict plus a requires_host_dispatch directive, never a fabricated
// top verdict. See the doc comment directly above chainRun's onStep
// default assignment for the full two-tier contract.
// tests/test-237-approve-executes.cjs drives this end to end through the
// real mint/answer/resume path with no injected onStep, and carries a
// live mutation proof that restoring the log-only stub turns the gate
// red.
//
// Canon Part 7: reuses chain-executor.runChain, command-resolver.composeWorkflow,
// and gate-render.renderGate -- zero re-implementation. Canon Part 8: zero
// Brain/network tokens. Canon Part 11 (born-wired): register(server, ctx) +
// connectors export, same disjoint-file module contract as room.cjs / graph.cjs
// / gate.cjs / sensors.cjs -- never requires those modules or
// lib/mcp/tool-router.cjs at module-load time. gate-render.cjs is NOT a
// lib/mcp/tools/*.cjs module (it lives one directory up), so requiring it here
// mirrors gate.cjs's own require -- not a tools/tools collision.
//
// No em-dashes. CJS only.

const { z } = require('zod');
const crypto = require('node:crypto');

const chainExecutor = require('../../core/chain-executor.cjs');
const frameworkContracts = require('../../core/framework-contract/index.cjs');
const contractMaterialization = require('../../core/framework-contract/materialize.cjs');
const { composeWorkflow } = require('../../workflow/command-resolver.cjs');
const gateRender = require('../gate-render.cjs');
const { resolveEffectiveSessionId } = require('../../core/session-binding.cjs');
const { resolveSessionRoomDir, resolveMcpWriteRoom } = require('../session-room.cjs');
const { makeChainStepDispatcher } = require('../../core/chain-step-dispatcher.cjs');
const chainStepDispatcher = require('../../core/chain-step-dispatcher.cjs');
const gateLedger = require('../gate-ledger.cjs');
const roomConstraints = require('../../core/room-constraints.cjs');
const neverDoGate = require('../never-do-gate.cjs');

const gateApp = require('../gate-app.cjs');

function textResponse(payload, isError) {
  const result = { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }], structuredContent: payload };
  if (isError) result.isError = true;
  return result;
}

const FRAMEWORK_CONTRACT_BINDING_FIELDS = Object.freeze([
  'contract_ref',
  'contract_profile',
  'contract_input',
  'expected_return',
  'capability_grants',
  'capability_plan_version',
  'approval_ref',
  'custody',
  'handoff_hash',
  'idempotency_key',
]);
const FRAMEWORK_CONTRACT_STRING_BINDING_FIELDS = new Set([
  'contract_ref',
  'contract_profile',
  'capability_plan_version',
  'approval_ref',
  'handoff_hash',
  'idempotency_key',
]);

function completeFrameworkContractBinding(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (!FRAMEWORK_CONTRACT_BINDING_FIELDS.every(function (field) {
    return Object.prototype.hasOwnProperty.call(value, field)
      && value[field] !== null && value[field] !== undefined;
  })) return false;
  if (!Array.isArray(value.capability_grants)
    || !value.custody || typeof value.custody !== 'object' || Array.isArray(value.custody)) {
    return false;
  }
  return Array.from(FRAMEWORK_CONTRACT_STRING_BINDING_FIELDS).every(function (field) {
    return typeof value[field] === 'string' && value[field].trim().length > 0;
  });
}

function sameFrameworkContractBinding(actual, expected) {
  if (!completeFrameworkContractBinding(actual)
    || !completeFrameworkContractBinding(expected)) return false;
  try {
    return FRAMEWORK_CONTRACT_BINDING_FIELDS.every(function (field) {
      return contractMaterialization.canonicalHash(actual[field])
        === contractMaterialization.canonicalHash(expected[field]);
    });
  } catch (error) {
    return false;
  }
}

function frameworkContractExecutionFailure(materialized, code, pathValue, message) {
  return {
    ok: false,
    status: 'fail',
    reason: 'framework_contract_execution_refused',
    contract_ref: materialized && materialized.contract_ref ? materialized.contract_ref : null,
    contract_profile: materialized && materialized.contract_profile ? materialized.contract_profile : null,
    approval_ref: materialized && materialized.approval_ref ? materialized.approval_ref : null,
    handoff_hash: materialized && materialized.handoff_hash ? materialized.handoff_hash : null,
    execution_boundary: 'host_dispatch_only',
    provider_execution_status: 'not_started',
    provider_output_audited: false,
    output_audit_status: 'not_run',
    findings: [{ code: code, path: pathValue, message: message }],
  };
}

function validateFrameworkContractDispatchReceipt(result, materialized) {
  const trace = result && Array.isArray(result.trace) ? result.trace : [];
  const locallyExecuted = trace.find(function (item) {
    const output = item && item.chain_output;
    return output && (output.executed === true
      || output.tier === chainStepDispatcher.TIER_EXECUTABLE);
  });
  if (locallyExecuted) {
    return frameworkContractExecutionFailure(
      materialized,
      'V2_LOCAL_EXECUTION_FORBIDDEN',
      '$.trace',
      'Framework Contract v2 may produce only a host-dispatch receipt; local provider execution was refused.'
    );
  }
  const expectedCount = materialized && Array.isArray(materialized.workflow)
    ? materialized.workflow.length : 0;
  const invalidBinding = trace.length === expectedCount && trace.some(function (item, index) {
    const expected = materialized.workflow[index];
    const output = item && item.chain_output;
    const dispatch = output && output.dispatch;
    return !sameFrameworkContractBinding(item && item.step, expected)
      || !sameFrameworkContractBinding(output, expected)
      || !sameFrameworkContractBinding(dispatch, expected);
  });
  if (invalidBinding) {
    return frameworkContractExecutionFailure(
      materialized,
      'V2_HOST_DISPATCH_BINDING_INVALID',
      '$.trace',
      'Framework Contract v2 host dispatch requires the complete non-null materialized binding on the step, receipt, and framework-runner directive.'
    );
  }
  if (!result || result.ok !== true || result.completed !== true
    || result.halted !== false || trace.length !== expectedCount
    || trace.some(function (item) {
      const output = item && item.chain_output;
      return !output
        || output.tier !== chainStepDispatcher.TIER_HOST_DISPATCH
        || output.executed !== false
        || output.requires_host_dispatch !== true
        || !output.dispatch
        || output.dispatch.agent !== 'framework-runner'
        || item.quality !== null;
    })) {
    return frameworkContractExecutionFailure(
      materialized,
      'V2_HOST_DISPATCH_RECEIPT_INVALID',
      '$.trace',
      'Framework Contract v2 requires one honest Tier-2 host-dispatch receipt per materialized step, with executed false and quality null.'
    );
  }
  return null;
}

function makeFrameworkContractDispatcher(roomDir, options) {
  const sharedDispatcher = makeChainStepDispatcher(roomDir, options);
  return async function frameworkContractOnStep(step, previousOutput) {
    // Re-check immediately before dispatch. If a command has become locally
    // executable since preflight, do not invoke the shared dispatcher: its
    // Tier-1 branch would perform the side effect before a postcondition
    // could reject it.
    if (chainStepDispatcher.resolveExecutable(step && step.command)) {
      return {
        chain_output: {
          tier: 'framework_contract_execution_refused',
          command: step && step.command,
          executed: false,
          requires_host_dispatch: false,
          reason: 'Framework Contract v2 forbids local provider execution.',
        },
        quality: 'low',
      };
    }
    return sharedDispatcher(step, previousOutput);
  };
}

async function dispatchApprovedFrameworkContract(materialized, roomDir, options) {
  const workflow = materialized && Array.isArray(materialized.workflow)
    ? materialized.workflow : [];
  const onStep = makeFrameworkContractDispatcher(roomDir, options);
  const trace = [];
  let previousOutput = null;
  for (const step of workflow) {
    const outcome = await onStep(step, previousOutput);
    const chainOutput = outcome && outcome.chain_output;
    trace.push({
      step: step,
      chain_output: chainOutput || null,
      quality: outcome && Object.prototype.hasOwnProperty.call(outcome, 'quality')
        ? outcome.quality : null,
      decision_trace: null,
      reviewer: null,
    });
    previousOutput = chainOutput || null;
  }
  return { ok: true, completed: true, halted: false, trace: trace };
}

function receiptResponse(materialized, materializationOptions, receipt) {
  const completed = contractMaterialization.completeExecutionReceipt(
    materialized,
    receipt,
    materializationOptions
  );
  if (completed.status === 'blocked') return textResponse(completed.error, true);
  return textResponse(
    completed.receipt,
    completed.receipt.ok === false || completed.receipt.status === 'fail'
  );
}


/**
 * detectClientCapabilities -- a one-line delegate to the one shared ruling,
 * gateRender.detectGateCapabilities (lib/mcp/gate-render.cjs, navigator
 * ruling 2026-10-02: a Claude host surface gets the card). gate-render.cjs is
 * not a tools/*.cjs module, so the disjoint-file seam holds.
 */
function detectClientCapabilities(server, ctx) {
  return gateRender.detectGateCapabilities(server, ctx);
}

// -----------------------------------------------------------------------
// chain_resolve -- wraps composeWorkflow. Read-only; executes nothing.
// -----------------------------------------------------------------------
function chainResolve(frameworkChain) {
  return composeWorkflow(frameworkChain);
}

const CONTRACT_VALUE_SCHEMA = z.union([
  z.string().min(1),
  z.object({}).passthrough(),
]);

const CONTRACT_REQUEST_SCHEMA = z.object({
  mode: z.enum(['sequence', 'direct_review']).optional(),
  representation: CONTRACT_VALUE_SCHEMA.optional(),
  gap: z.object({ statement: z.string().min(1) }).passthrough().optional(),
  needs: z.string().min(1).optional(),
  has: z.array(CONTRACT_VALUE_SCHEMA).optional(),
  return_to: CONTRACT_VALUE_SCHEMA.optional(),
  evidence_available: z.boolean().optional(),
  evidence_status: z.string().min(1).optional(),
  missing_capabilities: z.array(z.string().min(1)).optional(),
  pilot: z.boolean().optional(),
  contract_ref: z.string().min(1).optional(),
  artifact: z.object({}).passthrough().optional(),
  before_artifact: z.object({}).passthrough().optional(),
  expected_return: z.unknown().optional(),
  review_context: z.enum(['fixture', 'pilot']).optional(),
  include_proposed: z.boolean().optional(),
  review_goal: CONTRACT_VALUE_SCHEMA.optional(),
}).passthrough();

const CONTRACT_SELECTION_SCHEMA = z.object({
  recommendation: z.object({
    contract_ref: z.string().min(1),
    surface: z.string().min(1).optional(),
    sub_mode: z.string().min(1).optional(),
  }).passthrough(),
  handoff: z.object({
    contract_input: z.unknown(),
    expected_return: z.unknown(),
    capability_plan: z.object({
      version: z.string().min(1),
      grants: z.array(z.unknown()),
    }).passthrough(),
    principal: z.string().min(1).optional(),
    session: z.string().min(1).optional(),
    idempotency_key: z.string().min(1),
    custody: z.object({
      evidence: z.array(z.object({}).passthrough()),
      assumptions: z.array(z.object({}).passthrough()),
      unknowns: z.array(z.object({}).passthrough()),
      counterevidence: z.array(z.object({}).passthrough()),
    }).passthrough(),
  }).passthrough(),
  capability_requests: z.array(z.unknown()).optional(),
}).passthrough();

const CONTRACT_APPROVAL_SCHEMA = z.object({
  approved: z.boolean(),
  approval_ref: z.string().min(1),
  contract_ref: z.string().min(1),
  handoff_hash: z.string().min(1),
  principal: z.string().min(1).optional(),
  session: z.string().min(1).optional(),
  idempotency_key: z.string().min(1),
}).passthrough();

function contractRequestToSequencerInput(request) {
  const source = request || {};
  const input = {
    representation: source.representation,
    measured_gap: source.gap,
    missing_artifact: source.needs,
    available_artifacts: Array.isArray(source.has) ? source.has : [],
    return_to_use_case: source.return_to,
  };
  ['evidence_available', 'evidence_status', 'missing_capabilities'].forEach(function (field) {
    if (Object.prototype.hasOwnProperty.call(source, field)) input[field] = source[field];
  });
  return input;
}

const SEQUENCE_REQUEST_FIELDS = Object.freeze([
  'representation', 'gap', 'needs', 'has', 'return_to',
  'evidence_available', 'evidence_status', 'missing_capabilities', 'pilot',
]);
const DIRECT_REVIEW_FIELDS = Object.freeze([
  'contract_ref', 'artifact', 'before_artifact', 'expected_return',
  'review_context', 'include_proposed', 'review_goal',
]);

function hasOwnRequestField(request, fields) {
  return fields.some(function (field) {
    return Object.prototype.hasOwnProperty.call(request || {}, field);
  });
}

function contractRequestFailure(mode, code, pathValue, message, contractRef) {
  return {
    status: 'fail',
    mode: mode,
    contract_ref: contractRef || null,
    audit: null,
    recommendation: null,
    read_only: true,
    requires_approval: false,
    materializable: false,
    findings: [{ code: code, path: pathValue, message: message, severity: 'error' }],
  };
}

function resolveContractRequest(request, options) {
  const source = request || {};
  const opts = options || {};
  const directReview = source.mode === 'direct_review';
  let machine;
  let input;

  if (directReview && hasOwnRequestField(source, SEQUENCE_REQUEST_FIELDS)) {
    machine = contractRequestFailure(
      'direct_application',
      'CONTRACT_REQUEST_MODE_CONFLICT',
      '$.contract_request',
      'Direct review fields are mutually exclusive with gap-driven sequencing fields.',
      source.contract_ref
    );
    input = {};
  } else if (!directReview && hasOwnRequestField(source, DIRECT_REVIEW_FIELDS)) {
    machine = contractRequestFailure(
      'sequence',
      'DIRECT_REVIEW_MODE_REQUIRED',
      '$.contract_request.mode',
      'Set mode to direct_review when naming an exact contract and supplied artifact.',
      source.contract_ref
    );
    input = {};
  } else if (directReview) {
    machine = frameworkContracts.reviewDirectApplication({
      contract_ref: source.contract_ref,
      artifact: source.artifact,
      before_artifact: source.before_artifact,
      expected_return: source.expected_return,
      review_context: source.review_context,
      include_proposed: source.include_proposed === true,
    });
    const directExpected = machine && machine.recommendation
      ? machine.recommendation.expected_return : source.expected_return;
    const directArtifactType = Array.isArray(directExpected)
      ? directExpected.find(function (value) { return typeof value === 'string' && value.length > 0; })
      : (typeof directExpected === 'string'
        ? directExpected
        : directExpected && (directExpected.artifact_type || directExpected.type));
    input = {
      measured_gap: { statement: 'The named method must be checked against the supplied work before any material run.' },
      available_artifacts: source.artifact ? [source.artifact] : [],
      missing_artifact: directArtifactType,
      return_to_use_case: source.review_goal,
    };
  } else {
    input = contractRequestToSequencerInput(source);
    const sequenceOptions = { include_proposed: Boolean(source.pilot === true) };
    if (opts.validation_receipt_store instanceof Map) {
      sequenceOptions.validation_receipt_store = opts.validation_receipt_store;
    }
    machine = frameworkContracts.sequenceNext(input, sequenceOptions);
  }

  return frameworkContracts.presentFrameworkResult(machine, { input: input });
}

// -----------------------------------------------------------------------
// The default onStep: chain_run's WIRED executor for the material step it
// halts on. Phase 237-08 (REACH-01): this used to be a log-only stub
// (deleted, see the module header's own Phase 237-08 note) that wrote
// one memory_event and unconditionally reported a fabricated top verdict
// without ever resolving step.command to anything runnable -- see
// 237-RESEARCH.md's REACH-01 section for the full defect writeup this
// rewire closes.
//
// It is now lib/core/chain-step-dispatcher.cjs's two-tier honest
// dispatcher (Phase 237-07): a script-backed step (TIER_EXECUTABLE)
// genuinely spawns via a bounded, argv-array child process and verifies
// its declared artifact exists on disk afterward -- the top verdict is
// reported ONLY on a verified real execution, never fabricated. A
// prompt-backed (methodology) step (TIER_HOST_DISPATCH) returns a null
// verdict (NEVER the top one) plus a requires_host_dispatch directive
// naming agents/framework-runner.md, because the MCP server cannot
// invoke a Claude Code subagent or slash command -- no server-initiated
// slash-command execution, no MCP sampling (confirmed against the
// official Claude Code MCP docs, 237-RESEARCH.md). A caller (a test, or a
// future richer dispatcher) may inject its own onStep via opts.onStep;
// this default is only the wired fallback.
// -----------------------------------------------------------------------

// -----------------------------------------------------------------------
// T-198-10-pattern / T-198-12 mitigation: the resume ledger now lives in
// lib/mcp/gate-ledger.cjs -- the SAME session-keyed, single-use, TTL-bounded
// ledger gate_answer consumes from (238-RESEARCH.md Finding 1: chain_run
// used to mint its gate id into a private Map here while gate_answer looked
// in gate.cjs's own _liveGates, so the documented resume flow failed at step
// two with unknown_or_expired_gate). A gate_answer verdict naming a gate_id
// this process never minted (forged, replayed, or belonging to a different
// tool's gate) is rejected before any step executes. _mintResumeLedger and
// _consumeResumeLedger below are thin named wrappers over the shared
// module's mintGate/consumeGate, kept so existing tests and this file's own
// _internal export keep resolving without a rename.
// -----------------------------------------------------------------------
function _mintResumeLedger(gateId, entry) {
  // Quick 261005-mux: an entry that names no renderer (a direct mint) stores 'none'.
  gateLedger.mintGate(gateId, Object.assign({ renderer: 'none' }, entry));
}

function _consumeResumeLedger(gateId, sessionId) {
  return gateLedger.consumeGate(gateId, sessionId);
}

// Phase 289 (D-04, LEDGER289-02/04): the non-consuming read the resume path
// uses to run its refusals before it takes the gate. Same return contract as
// _consumeResumeLedger (null / { ok:false, reason:'session_mismatch' } / entry).
function _peekResumeLedger(gateId, sessionId) {
  return gateLedger.peekGate(gateId, sessionId);
}

/**
 * _buildMaterialStepCard(step, nodeCtx) -> the gate superset card composed
 * for a halted material step. Options' ids ARE the gate_answer verdict
 * vocabulary (approve/reject/defer) so renderGate's verdictFor identity-maps
 * the chosen option straight to the verdict -- no extra translation layer.
 *
 * quick task 260903-h27: `nodeCtx` is an optional second parameter carrying
 * caller-supplied provenance ({ subjectNodeId, evidenceNodeIds }) threaded
 * from the halt site below. Absent or malformed nodeCtx defaults the card's
 * subject_node_id to null and evidence_node_ids to [] -- normalizeCard
 * (gate-render.cjs) is what actually enforces those defaults/degradation;
 * this function only forwards what it was given.
 */
function _buildMaterialStepCard(step, nodeCtx, haltInfo) {
  const label = (step && (step.command || step.framework)) || ('step ' + (step && step.step));
  const ctx = (nodeCtx && typeof nodeCtx === 'object') ? nodeCtx : {};
  const notice = _constraintNotice(haltInfo);
  return {
    header: 'Confirm material step: ' + label,
    kind: 'general',
    select_mode: 'single',
    options: [
      { id: 'approve', label: 'Approve - run ' + label },
      { id: 'reject', label: 'Reject - do not run this step' },
      { id: 'defer', label: 'Defer - decide later' },
    ],
    subject_node_id: (typeof ctx.subjectNodeId === 'string' && ctx.subjectNodeId.length > 0) ? ctx.subjectNodeId : null,
    evidence_node_ids: Array.isArray(ctx.evidenceNodeIds) ? ctx.evidenceNodeIds : [],
    notice: notice,
  };
}

// Phase 365 D-12 / D-15: the one plain line a constraint halt adds to the Shape F
// material-step card. It names the entry and its why (the why is shown on this local
// card only, never in a log or a trip) and always ends with the floor sentence. The
// card normalizer caps a notice at 400 characters, so the why is trimmed to keep the
// floor sentence whole. null for every other halt (the card stays byte-identical).
const _NOTICE_CAP = 400;
function _constraintNotice(haltInfo) {
  const h = (haltInfo && typeof haltInfo === 'object') ? haltInfo : null;
  if (!h) return null;
  const floor = roomConstraints.FLOOR_SENTENCE;
  if (h.reason === 'constraints_malformed') {
    return "This room's never-do list could not be read, so every unattended step stops until .mindrian/never-do.json is fixed. " + floor;
  }
  if (h.reason === 'constraint_named' && h.constraint && typeof h.constraint === 'object') {
    const c = h.constraint;
    const head = "This room's never-do list names this step: " + c.kind + ' ' + c.value + '.';
    const fixed = head.length + 1 + floor.length;
    const whyPrefix = ' Why: ';
    let why = String(c.why || '').replace(/\s+/g, ' ').trim();
    const budget = _NOTICE_CAP - fixed - whyPrefix.length - 1;
    if (why.length > budget) why = budget > 3 ? (why.slice(0, budget - 3) + '...') : '';
    return head + (why ? whyPrefix + why : '') + ' ' + floor;
  }
  return null;
}

// ---------------------------------------------------------------------------
// SHARED-07 (Phase 347-08, 347-RESEARCH.md Pitfall 7): the resume remainder,
// resolved by step id through the SAME chainExecutor.resolveSuccessor the
// loop uses -- not a second successor authority, just the one the loop
// already has, called from the one file away it used to be forgotten in.
//
// The old `list.slice()` arithmetic on a reference-found index (chain.cjs
// :321-322, pre-347-08: `idx + 1` fed straight into `.slice`) was the second
// linear assumption in this system: it assumed a halted chain's remainder is
// "everything after this array position," which stopped being true the
// moment 347-07 taught composeWorkflow/chain-executor.cjs to branch
// (on_pass/on_fail/fan_out). It was also reference-equality based
// (`findIndex((s) => s === haltedStep)`), which silently resolves to the
// FIRST occurrence when the same step object appears more than once in the
// list (the fan-out engine's own synthetic cell trace entries,
// `{step: fan_out_step_id, fan_out_of: coordinator_id}`, are never `===` any
// `list` member -- they carry the SAME declared id, never the SAME
// reference). 347-07 and 347-08 landed as a pair for exactly this reason:
// teaching the loop to branch without teaching the resume path the same
// routing would make a halted branch resume the wrong remainder, silently
// (T-347-08-01).
// ---------------------------------------------------------------------------

// Local id/index lookup mirroring chain-executor.cjs's own _stepIdOf /
// _stepIndexById (347-07) exactly. NOT a second successor authority -- these
// two helpers only materialize the ids chainExecutor.resolveSuccessor names;
// they never decide WHAT the successor is.
function _stepIdOf(s) {
  if (!s || typeof s !== 'object') return undefined;
  if (s.id !== undefined) return s.id;
  if (s.step !== undefined) return s.step;
  return undefined;
}

function _stepIndexById(list, id) {
  if (id === null || id === undefined) return -1;
  for (let i = 0; i < list.length; i += 1) {
    if (_stepIdOf(list[i]) === id) return i;
  }
  return -1;
}

/**
 * _findHaltedIndex(list, haltedStep) -> the halted step's position in
 * `list`, or -1 when it cannot be found by either identity.
 *
 * Reference identity is tried FIRST (the common case: `haltedStep` IS the
 * exact `list` element the loop halted on -- the precise, unambiguous
 * signal when it resolves). Declared-id identity is the FALLBACK, reached
 * only when the reference is absent from `list` -- e.g. a fan-out cell's
 * synthetic step object, which names an existing declared step id but is
 * never the same object instance as that step's own `list` entry.
 */
function _findHaltedIndex(list, haltedStep) {
  const byRef = list.findIndex(function (s) { return s === haltedStep; });
  if (byRef >= 0) return byRef;
  return _stepIndexById(list, _stepIdOf(haltedStep));
}

/**
 * _buildResumeRemainder(list, haltedStep) -> { restSteps, reason, haltedIndex }.
 *
 * `reason` is non-null ONLY when the halted step could not be located in
 * `list` at all (neither by reference nor by declared id) -- preserves
 * today's `idx >= 0` guard exactly (T-347-08-04): an empty remainder, a
 * named reason, never a throw.
 *
 * `haltedIndex` (CR-02, 347 code review) is the halted step's own position
 * in `list` (the SAME value `_findHaltedIndex` resolves internally, exposed
 * rather than recomputed by the caller), or -1 when `reason` names
 * 'halted_step_not_found'. `chainRun` uses it to anchor the halted step's
 * own chain_state record and to compute the continuation's absolute
 * step_index offset -- both relative to `list`'s own numbering, which the
 * caller must add its own already-in-effect offset to for a nested resume.
 *
 * Two remainder shapes, chosen by the halted step's own declaration:
 *
 *   1. `fan_out` declared: resolveSuccessor has no fan-out opinion (it only
 *      knows on_pass / on_fail / index+1 -- chain-executor.cjs dispatches
 *      fan-out as its own routing shape immediately after the coordinator's
 *      trace entry, never through resolveSuccessor). The remainder IS the
 *      declared fan-out targets, in declared order, looked up by id.
 *
 *   2. Otherwise: a forward walk through chainExecutor.resolveSuccessor,
 *      one hop at a time, collecting the ordered step objects until it
 *      returns null or a step id repeats (T-347-08-03: the walk is bounded
 *      by a visited-id set, so a cyclic route can never build an unbounded
 *      remainder at resume time -- the loop's own EXEC-06 maxSteps brake is
 *      what actually stops a live back-edge; this guard only stops the
 *      RESUME-TIME PREVIEW walk from looping forever).
 *
 * `verdict` is passed as `null` on every hop: the halted step has not (yet)
 * executed at halt time (gate_halt / forced_material / budget_brake never
 * call onStep before halting -- see chain-executor.cjs's own halt sites),
 * so there is no captured quality to feed resolveSuccessor. `null` takes
 * the SAME non-failed branch a real 'high'/'medium' quality would
 * (_verdictFailed only treats the literal 'low' string, or a verdict object
 * naming it, as failed) -- a declared on_pass wins, otherwise the plain
 * `index + 1` floor. For the one halt reason where the step DID already
 * execute (quality_early_stop), 347-07 already guarantees `on_fail` is
 * absent whenever that halt fires (the loop defers to the back-edge instead
 * of halting when on_fail IS declared), so resolveSuccessor's failed branch
 * would fall through to the exact same `index + 1` default `null` produces
 * here -- passing `null` uniformly is provably equivalent, not a shortcut.
 */
function _buildResumeRemainder(list, haltedStep) {
  const haltedIndex = _findHaltedIndex(list, haltedStep);
  if (haltedIndex < 0) {
    return { restSteps: [], reason: 'halted_step_not_found', haltedIndex: -1 };
  }

  if (Array.isArray(haltedStep && haltedStep.fan_out) && haltedStep.fan_out.length > 0) {
    const fanOutRemainder = [];
    haltedStep.fan_out.forEach(function (targetId) {
      const idx = _stepIndexById(list, targetId);
      if (idx >= 0) fanOutRemainder.push(list[idx]);
    });
    return { restSteps: fanOutRemainder, reason: null, haltedIndex: haltedIndex };
  }

  const restSteps = [];
  const visited = new Set([_stepIdOf(list[haltedIndex])]);
  let currentIndex = haltedIndex;
  for (;;) {
    const nextId = chainExecutor.resolveSuccessor(list[currentIndex], null, list, currentIndex);
    if (nextId === null || nextId === undefined) break;
    if (visited.has(nextId)) break; // T-347-08-03: bounded walk, never unbounded on a cycle.
    const nextIndex = _stepIndexById(list, nextId);
    if (nextIndex < 0) break;
    visited.add(nextId);
    restSteps.push(list[nextIndex]);
    currentIndex = nextIndex;
  }
  return { restSteps: restSteps, reason: null, haltedIndex: haltedIndex };
}

/**
 * chainRun(steps, opts) -> the SPEC-3 core. Two modes, selected by
 * opts.gateAnswer:
 *
 *   START (opts.gateAnswer absent): wraps chain-executor.cjs::runChain over
 *   `steps` (the composeWorkflow shape: { step, framework, command, optional }
 *   entries). Runs the autonomous_safe prefix (posture resolved by
 *   chain-executor.cjs's own `_defaultPostureFn`, which resolves to
 *   recipe-maps.cjs's exported posture-authority function, the ONE autonomy
 *   authority, unless opts.postureFn overrides -- this file mints no posture
 *   authority of its own; see the Phase 237-02 module header note). HALTS at
 *   the first material step -- the SHIPPED gate
 *   predicate (chain-executor.cjs's makeGateFn, via runChain's own default)
 *   decides this, not a second gate re-implementation here. On halt, renders
 *   a gate (lib/mcp/gate-render.cjs::renderGate, the SAME ladder gate_render
 *   uses) and mints a single-use resume-ledger entry keyed by the minted
 *   gate_id, capturing the halted step + the remaining chain + the folded
 *   previousOutput so a later RESUME call can continue exactly where the
 *   chain stopped.
 *
 *   RESUME (opts.gateAnswer present, shape { gate_id, chosen, verdict }):
 *   `steps` is ignored. The gate_id is consumed from THIS process's resume
 *   ledger (T-198-12: an unknown/expired gate_id resumes nothing). A
 *   non-approve verdict returns without executing the material step
 *   (executed:false). An approve verdict executes the halted step directly
 *   (the gate already resolved it -- this does NOT re-run it through the
 *   gate) via the SAME onStep the original call used, then continues any
 *   remaining steps through a recursive chainRun (so a further material step
 *   later in the chain halts through the identical path).
 *
 * @param {Array<{step:number, framework?:string, command:string|null, optional?:boolean}>} steps
 * @param {{
 *   roomDir?: string, sessionId?: string, onStep?: Function,
 *   postureFn?: Function, maxSteps?: number, gateRenderCtx?: object,
 *   gateAnswer?: {gate_id: string, chosen: string[], verdict: string},
 *   runId?: string, stepIndexOffset?: number,
 * }} opts
 */
async function chainRun(steps, opts) {
  const o = opts || {};

  if (o.gateAnswer) {
    return _resumeFromGateAnswer(o.gateAnswer, o.sessionId);
  }

  const list = Array.isArray(steps) ? steps : [];
  const roomDir = (typeof o.roomDir === 'string' && o.roomDir.length > 0) ? o.roomDir : process.cwd();
  // CR-01 (347 code review): mint (or accept, on a resumed continuation) the
  // ONE run_id for this invocation BEFORE the dispatcher closure is built,
  // and hand the SAME value to both the dispatcher (the read side of
  // SHARED-04's predecessor lookup) and chain-executor.cjs's own runChain
  // call (the write side, chain-executor.cjs:955/:1289 CR-01 fix) below --
  // this is the wiring chain-step-dispatcher.cjs's own doc comment names as
  // "the phase 347-05 seam ... a later plan's scope" that no later plan ever
  // closed. o.runId lets a resumed continuation (_executeResumedEntry below)
  // reuse the ORIGINAL halted run's id instead of starting a new one
  // (CR-02): every step of one logical chain -- pre-halt, the approved gate
  // step, and the post-halt remainder -- lands under one shared run_id.
  const runId = (typeof o.runId === 'string' && o.runId.length > 0)
    ? o.runId
    : ('run:' + Date.now() + ':' + crypto.randomBytes(4).toString('hex'));
  // CR-02: the absolute step_index a resumed continuation's OWN i=0 maps to,
  // so chain-executor.cjs's write loop continues the ORIGINAL chain's
  // numbering instead of restarting at 0. 0 on a fresh (non-resumed) START
  // call -- byte-identical write behavior to before this fix.
  const stepIndexOffset = (typeof o.stepIndexOffset === 'number' && o.stepIndexOffset >= 0)
    ? Math.floor(o.stepIndexOffset) : 0;
  const onStepFn = (typeof o.onStep === 'function') ? o.onStep : makeChainStepDispatcher(roomDir, { sessionId: o.sessionId, targetSection: (typeof o.targetSection === 'string' && o.targetSection.length > 0) ? o.targetSection : null, runId: runId });
  // Phase 237-02 (REACH-02): NO local default here. `undefined` falls through
  // to chain-executor.cjs's own `_defaultPostureFn`, which resolves to
  // recipe-maps.cjs's exported posture-authority function (the ONE autonomy
  // authority) -- confirmed by reading chain-executor.cjs's own opts
  // handling: `(typeof o.postureFn === 'function') ? o.postureFn :
  // _defaultPostureFn`, so passing `postureFn: undefined` here correctly
  // resolves to the shared default rather than installing `undefined` as a
  // callable. opts.postureFn stays an injectable seam: a caller/test that
  // supplies one still wins.
  const postureFn = (typeof o.postureFn === 'function') ? o.postureFn : undefined;
  const gateRenderCtx = (o.gateRenderCtx && typeof o.gateRenderCtx === 'object') ? o.gateRenderCtx : {};

  const result = await chainExecutor.runChain(list, {
    postureFn: postureFn,
    onStep: onStepFn,
    maxSteps: o.maxSteps,
    // Forces chain-executor.cjs's async resilient path (o.roomDir !== undefined)
    // so onStep's real async navigation.cjs work is genuinely awaited -- the
    // legacy synchronous runChain path never awaits onStep (Wave-2 contract).
    roomDir: roomDir,
    // Phase 365 D-11: the declared target section the never-do check reads.
    targetSection: (typeof o.targetSection === 'string' && o.targetSection.length > 0) ? o.targetSection : undefined,
    // CR-01 / CR-02: the SAME run_id the dispatcher closure above reads from,
    // and the absolute step_index offset for a resumed continuation.
    runId: runId,
    stepIndexOffset: stepIndexOffset,
    onHalt: function (_step, _contexts) {
      // Synchronous by design (runChain never awaits onHalt): the async gate
      // render happens AFTER runChain returns, reading result.haltedAt below.
      // Return a non-'run' verb so the chain halts cleanly. Never [stop] --
      // this is a genuine material-step gate, not a kill switch.
      return 'defer';
    },
  });

  if (result.completed) {
    return { ok: true, completed: true, halted: false, trace: result.trace };
  }

  const haltedStep = result.haltedAt && result.haltedAt.step;
  if (!haltedStep) {
    // A budget brake or a callback fault with no specific step -- nothing to
    // gate; surface the halt reason as-is.
    return { ok: true, completed: false, halted: false, trace: result.trace, halted_at: result.haltedAt };
  }

  const remainder = _buildResumeRemainder(list, haltedStep);
  const restSteps = remainder.restSteps;
  // CR-02: `remainder.haltedIndex` is relative to THIS call's own `list`; add
  // this call's own `stepIndexOffset` (0 on a fresh START, the prior halt's
  // continuation offset on a resumed one) to get the ABSOLUTE step_index the
  // halted step occupies in the original chain's numbering. null when the
  // halted step could not be located at all (remainder.reason names why) --
  // _executeResumedEntry below skips the approved-step record write rather
  // than anchoring it at a fabricated index.
  const absoluteHaltedIndex = (typeof remainder.haltedIndex === 'number' && remainder.haltedIndex >= 0)
    ? (stepIndexOffset + remainder.haltedIndex)
    : null;
  const previousOutput = result.trace.length > 0 ? result.trace[result.trace.length - 1].chain_output : null;

  const card = _buildMaterialStepCard(haltedStep, { subjectNodeId: o.subjectNodeId, evidenceNodeIds: o.evidenceNodeIds }, result.haltedAt);
  const renderCtxWithVerdict = Object.assign(
    { verdictFor: function (chosenIds) { return (Array.isArray(chosenIds) && chosenIds[0]) || 'defer'; } },
    gateRenderCtx
  );

  let rendered;
  try {
    rendered = await gateRender.renderGate(card, renderCtxWithVerdict);
  } catch (e) {
    return { ok: false, reason: 'gate_render_failed', detail: String((e && e.message) || e) };
  }

  const gateId = rendered.card.gate_id;
  // Phase 237-02: the ledger carries `postureFn` UNCHANGED, including a raw
  // `undefined` when no override was supplied. This is deliberately not
  // pre-resolved here: `_resumeFromGateAnswer` below continues the chain by
  // calling THIS SAME `chainRun` entry point again (not chain-executor.cjs
  // directly), so the identical `(typeof o.postureFn === 'function') ?
  // o.postureFn : undefined` line above re-applies on resume exactly as it
  // did on the original START call -- an `undefined` ledger value cascades
  // to chain-executor.cjs's own default on EVERY re-entry, not just the
  // first. A caller/test that supplied a real override still carries it
  // through unchanged (it is already a function, so this branch is a no-op
  // for that case).
  const resumeEntry = {
    haltedStep: haltedStep,
    // Phase 365-13: why the chain halted and the section it targets, so a Reject on this
    // card can offer the pre-filled "Reject and never do this" follow-up (D-14).
    haltReason: result.haltedAt.reason,
    targetSection: (typeof o.targetSection === 'string' && o.targetSection.length > 0) ? o.targetSection : null,
    restSteps: restSteps,
    previousOutput: previousOutput,
    roomDir: roomDir,
    sessionId: o.sessionId,
    onStepFn: onStepFn,
    postureFn: postureFn,
    maxSteps: o.maxSteps,
    gateRenderCtx: gateRenderCtx,
    // CR-01 / CR-02 (347 code review): the ONE run_id this whole logical
    // chain shares, and the halted step's own ABSOLUTE step_index (null when
    // unresolvable). _executeResumedEntry uses `runId` to write the approved
    // step's own chain_state record and to re-thread the continuation's
    // opts.runId (so the remainder's records land under the SAME run rather
    // than an unrelated newly-minted one), and `haltedIndex` both to anchor
    // that record and to compute the continuation's opts.stepIndexOffset.
    runId: runId,
    haltedIndex: absoluteHaltedIndex,
    // quick task 260903-h27: carried alongside gateRenderCtx and re-passed
    // into the recursive chainRun opts at the tail-continuation call below
    // (_executeResumedEntry). Without this, a SECOND material halt later in
    // the same chain would silently render a card with empty provenance
    // even though the first halt had it -- the caller-supplied node ids
    // would only ever reach the FIRST gate, not any that follow.
    subjectNodeId: o.subjectNodeId,
    evidenceNodeIds: o.evidenceNodeIds,
    // GATE-01 G-2: the NORMALIZED card renderGate returned, not the
    // pre-render card from _buildMaterialStepCard -- its option ids are
    // canonical and its gate_id is the id being minted. Carried so the
    // resume path can validate a submitted `chosen` against the actual
    // minted options instead of ignoring it.
    card: rendered.card,
    kind: 'material_step',
    // Phase 289 review CR-01: the card's option ids ARE the verdict vocabulary,
    // so only the approve option approves. Both consumers check the answer's
    // verdict against this before the consume.
    approving: ['approve'],
    // Quick 261005-mux: the rung that showed this halt card. chain_run does not consume an inline elicitation
    // answer (the halt is resumed through gate_answer), so a dialog the navigator ACCEPTED is recorded as
    // elicited_answer: gate_answer then lets a relay that names exactly that choice through, and refuses any
    // other relayed answer on an elicitation gate (card_pending).
    renderer: gateRender.ledgerRenderer(rendered, renderCtxWithVerdict),
    elicited_answer: (rendered.answer && Array.isArray(rendered.answer.chosen)) ? rendered.answer.chosen.slice() : null,
  };

  // Doctrine comment (quick task 260819-c55, Task 1) -- why minting a
  // callable resumeFn onto this entry is safe:
  // (1) mintGate (lib/mcp/gate-ledger.cjs) Object.assigns `resumeEntry` into
  //     a NEW object before storing it, so the stored entry and this
  //     closed-over `resumeEntry` end up as two distinct objects carrying
  //     the same field values. `resumeFn` below always closes over THIS
  //     `resumeEntry`, never the stored copy, and _executeResumedEntry only
  //     ever reads fields both objects carry (card, haltedStep, restSteps,
  //     onStepFn, roomDir, sessionId, postureFn, maxSteps, gateRenderCtx) --
  //     never `mintedAt` or `sessionKey`, the two fields only the STORED
  //     copy carries. The two objects are therefore interchangeable by
  //     construction for every field this function reads.
  // (2) `resumeEntry.resumeFn` is the ONE way another lib/mcp/tools/*.cjs
  //     module (gate.cjs) reaches this execution path without requiring
  //     chain.cjs at all -- the disjoint-file contract (both module
  //     headers) forbids a lib/mcp/tools/*.cjs module from requiring
  //     another lib/mcp/tools/*.cjs module. A function reference minted
  //     here and carried on the ledger entry is the seam; gate.cjs invokes
  //     `live.resumeFn(...)`, never `require('./chain.cjs')`.
  // (3) Minting resumeFn does NOT itself add a new execution authority: the
  //     entry it closes over is UNREACHABLE until someone consumes it out
  //     of gate-ledger.cjs's single-use Map (gateLedger.consumeGate deletes
  //     on lookup), and the ledger permits exactly one consumer per
  //     gate_id. Whichever caller wins that single consume -- gate_answer
  //     invoking `live.resumeFn(...)`, or chain_run's own gateAnswer path
  //     calling `_executeResumedEntry` directly -- is the only caller whose
  //     execution ladder ever runs; the other is refused with
  //     unknown_or_expired_gate before either resumeFn or
  //     _executeResumedEntry is ever reached.
  resumeEntry.resumeFn = function (gateAnswerPayload) {
    return _executeResumedEntry(resumeEntry, gateAnswerPayload);
  };

  _mintResumeLedger(gateId, resumeEntry);

  const haltedAtOut = { step: haltedStep, reason: result.haltedAt.reason };
  const namedByRoom = result.haltedAt.reason === 'constraint_named' || result.haltedAt.reason === 'constraints_malformed';
  if (result.haltedAt.constraint) {
    haltedAtOut.constraint = { kind: result.haltedAt.constraint.kind, value: result.haltedAt.constraint.value };
  }
  const response = {
    ok: true,
    completed: false,
    halted: true,
    trace: result.trace,
    halted_at: haltedAtOut,
    gate: { gate_id: gateId, renderer: rendered.renderer, rendered: rendered.rendered, card: rendered.card, approving: ['approve'] },
  };
  // Phase 365 D-14: every other halt grows the list. A pre-filled never-do proposal
  // from the step's declared fields; a halt the list already caused carries none.
  if (!namedByRoom) {
    let proposal = null;
    try {
      proposal = roomConstraints.proposalFromFields(
        roomConstraints.declaredFieldsOfChainStep(haltedStep, {
          targetSection: (typeof o.targetSection === 'string' && o.targetSection.length > 0) ? o.targetSection : null,
        }),
        { surface: 'chain_run' }
      );
    } catch (_e) { proposal = null; }
    if (proposal) response.never_do_proposal = proposal;
  }
  return response;
}

// Phase 365-13: the follow-up gate for a rejected material step. The proposal is
// pre-filled from the halted step's declared fields; a halt the list itself caused
// (constraint_named, constraints_malformed) offers nothing, because the list already
// knows. Never throws: any failure simply omits the offer.
async function _offerNeverDo(entry) {
  try {
    if (entry.haltReason === 'constraint_named' || entry.haltReason === 'constraints_malformed') return null;
    if (!entry.haltedStep || typeof entry.roomDir !== 'string' || entry.roomDir.length === 0) return null;
    const proposal = roomConstraints.proposalFromFields(
      roomConstraints.declaredFieldsOfChainStep(entry.haltedStep, { targetSection: entry.targetSection || null }),
      { surface: 'chain_run' }
    );
    if (!proposal) return null;
    const caps = (entry.gateRenderCtx && entry.gateRenderCtx.capabilities) || {};
    const surface = (entry.gateRenderCtx && entry.gateRenderCtx.surface) || null;
    const minted = await neverDoGate.mintProposalGate(proposal, {
      roomDir: entry.roomDir,
      sessionId: entry.sessionId,
      capabilities: caps,
      surface: surface,
    });
    if (!minted.ok) return null;
    return {
      gate_id: minted.gate_id,
      renderer: minted.renderer,
      rendered: minted.rendered,
      proposal: minted.proposal,
      next_step: "The navigator rejected this step. never_do_gate offers to add it to this room's never-do list: show its card and answer it with gate_answer. " + roomConstraints.FLOOR_SENTENCE,
    };
  } catch (_e) {
    return null;
  }
}

/**
 * _executeResumedEntry(entry, gateAnswer) -- the ONE execution authority for
 * a halted material step (quick task 260819-c55). Takes an ALREADY-CONSUMED
 * ledger entry -- the caller (`_resumeFromGateAnswer` below, for the direct
 * chain_run path, OR `resumeFn` closed over the entry at mint time and
 * invoked by gate.cjs's gate_answer handler, for the MCP-surface path) has
 * already pulled it out of the single-use ledger via
 * `gateLedger.consumeGate` -- and `gateAnswer` ({gate_id, chosen, verdict}),
 * then runs the identical execution ladder every resume path must run, in
 * this exact order:
 *   1. chosen validated against the entry's OWN minted card
 *      (validateChosenAgainstCard) -> chosen_not_in_card_options reject.
 *      An entry with no card at all (minted before Phase 238-04, still
 *      inside the TTL during a rolling restart) fails closed the same way
 *      rather than skipping the check.
 *   2. non-approve verdict -> executed:false, reject without running
 *      anything.
 *   3. only then: entry.onStepFn runs, wrapped in try/catch ->
 *      onStep_fault on a thrown error.
 *   4. entry.restSteps.length === 0 -> completed:true, executed:true.
 *   5. otherwise, the tail continues through THIS SAME chainRun entry point
 *      (a further material step later in the chain halts through the
 *      identical path -- no second gate/executor is minted for the tail).
 *
 * This function never touches the ledger itself -- consuming is always the
 * caller's job. That split is what lets gate.cjs delegate here through a
 * plain function reference (`live.resumeFn`) without ever requiring
 * chain.cjs (see the doctrine comment above `resumeEntry.resumeFn`'s
 * assignment in `chainRun`, above, for why minting that reference adds no
 * new execution authority).
 */
async function _executeResumedEntry(entry, gateAnswer) {
  const ga = gateAnswer || {};

  // GATE-01 G-2 (chain side, the worse instance): this used to read only
  // the gate id and the verdict, never `chosen` at all -- a payload of
  // verdict:approve with ANY arbitrary `chosen` executed the halted
  // material step. A missing card fails closed with the same reason rather
  // than skipping the check -- the conservative direction, matching the
  // verdict-cannot-be-overridden doctrine.
  const validChosen = entry.card ? gateRender.validateChosenAgainstCard(entry.card, ga.chosen) : null;
  if (!validChosen) {
    return {
      ok: false,
      reason: 'chosen_not_in_card_options',
      gate_id: ga.gate_id,
      valid_option_ids: (entry.card && Array.isArray(entry.card.options)) ? entry.card.options.map((o) => o.id) : [],
    };
  }

  if (ga.verdict !== 'approve') {
    const notExecuted = {
      ok: true,
      completed: false,
      halted: true,
      executed: false,
      verdict: ga.verdict,
      gate_id: ga.gate_id,
      note: 'Material step NOT executed (verdict was not approve).',
    };
    // Phase 365-13 (D-14): a Reject on a halt the room's list did not cause offers the
    // pre-filled "Reject and never do this" follow-up. Response data only.
    if (ga.verdict === 'reject') {
      const offer = await _offerNeverDo(entry);
      if (offer) notExecuted.never_do_gate = offer;
    }
    return notExecuted;
  }

  // Execute the approved material step directly -- the gate already resolved
  // it; this call does NOT re-run it through the gate predicate again.
  let stepResult;
  try {
    stepResult = await entry.onStepFn(entry.haltedStep, entry.previousOutput);
  } catch (e) {
    return { ok: false, reason: 'onStep_fault', detail: String((e && e.message) || e) };
  }
  stepResult = stepResult || {};
  const chainOutput = (stepResult.chain_output !== undefined) ? stepResult.chain_output : null;

  // CR-02 (347 code review): the one chain_state record neither runChain
  // loop's own write call site ever reaches -- this direct onStepFn call sits
  // OUTSIDE both loops, so the approved material step (the one step every
  // halted chain stops on) would otherwise get NO anchored record at all.
  // Written under the SAME run_id the pre-halt prefix used, at the halted
  // step's own ABSOLUTE step_index, so readChainState's FEEDS_INTO walk finds
  // it in between the prefix and the remainder rather than a hole. Best-
  // effort (writeApprovedStepRecord degrades to null on any refusal/fault,
  // exactly like the loop's own writer) -- a failed or unanchorable write
  // never blocks the approved step from executing or the chain from
  // continuing (T-347-04-01's own discipline, unchanged).
  if (typeof entry.runId === 'string' && entry.runId.length > 0
    && typeof entry.haltedIndex === 'number' && entry.haltedIndex >= 0) {
    chainExecutor.writeApprovedStepRecord({
      roomDir: entry.roomDir,
      runId: entry.runId,
      stepIndex: entry.haltedIndex,
      step: entry.haltedStep,
      chainOutput: chainOutput,
      quality: (typeof stepResult.quality === 'string') ? stepResult.quality : null,
      subjectNodeId: entry.subjectNodeId,
    });
  }

  if (entry.restSteps.length === 0) {
    return { ok: true, completed: true, halted: false, executed: true, gate_id: ga.gate_id, chain_output: chainOutput };
  }

  // Continue the remaining chain through the SAME chainRun entry point (a
  // further material step later in the chain halts through the identical
  // path -- no second gate/executor is minted for the tail).
  const rest = await chainRun(entry.restSteps, {
    roomDir: entry.roomDir,
    sessionId: entry.sessionId,
    onStep: entry.onStepFn,
    postureFn: entry.postureFn,
    maxSteps: entry.maxSteps,
    gateRenderCtx: entry.gateRenderCtx,
    // quick task 260903-h27: re-thread the caller-supplied node ids onto the
    // tail continuation, or a second material halt later in this same chain
    // would silently lose them (see the doctrine comment on resumeEntry
    // above, in chainRun).
    subjectNodeId: entry.subjectNodeId,
    evidenceNodeIds: entry.evidenceNodeIds,
    // CR-01 (365 review): forward the saved section so an explicit one survives
    // the halt boundary (null saves as undefined; the step's own declared
    // section still applies when none was supplied).
    targetSection: entry.targetSection || undefined,
    // CR-02: reuse the SAME run_id (never re-mint one for the remainder), and
    // continue the ABSOLUTE step numbering one past the approved gate step --
    // so the remainder's own chain_state records land contiguously after it
    // under the one shared run, instead of fragmenting across an unrelated
    // new run restarting at step_index 0.
    runId: entry.runId,
    stepIndexOffset: (typeof entry.haltedIndex === 'number' && entry.haltedIndex >= 0) ? (entry.haltedIndex + 1) : undefined,
  });
  return Object.assign({ executed: true, resumed_step_output: chainOutput, gate_id: ga.gate_id }, rest);
}

/**
 * _resumeFromGateAnswer(gateAnswer, sessionId) -- the CONSUME half of
 * chain_run's direct programmatic resume path (see chainRun's own doc
 * comment). Never executes without consuming a gate_id THIS process
 * actually minted via a prior halt (T-198-12), never for a session other
 * than the one that minted it (GATE-03 half A, chain side). All EXECUTION
 * ladder logic (chosen validation, verdict check, onStepFn, tail
 * continuation) now lives in `_executeResumedEntry`, above -- this function
 * only owns the consume-and-dispatch half.
 *
 * `sessionId` is the CALLER's session id -- threaded in from chainRun's own
 * `opts.sessionId`, which the registered `chain_run` handler populates from
 * its `resolveEffectiveSessionId(undefined, extra)` call (see `register`
 * below). It is NEVER read off the consumed ledger entry: comparing the
 * entry to itself would pass vacuously (the same shape as the source-
 * presence-grep anti-pattern this repo already learned the hard way).
 *
 * Failure ladder, in order, because the ordering decides whether the
 * halted material step can run (Phase 289, D-04: peek, refuse, then take;
 * a refused answer leaves the entry so the rightful owner can still answer):
 *   1. missing gate_id -> reject, nothing consumed.
 *   2. peek(gate_id, sessionId): null -> unknown_or_expired_gate;
 *      {ok:false, reason:'session_mismatch'} -> session_mismatch reject.
 *      Nothing consumed.
 *   2b. the peeked entry must be a material chain-step gate (kind
 *      material_step with onStepFn and restSteps) -> not_a_chain_gate reject
 *      (Phase 289 review WR-01). Nothing consumed.
 *   3. chosen validated against the PEEKED card (a missing card fails closed
 *      the same way) -> chosen_not_in_card_options reject. Nothing consumed.
 *   3b. the verdict must agree with chosen (the entry declares its approving
 *      ids) -> chosen_not_approving / verdict_chosen_mismatch (Phase 289
 *      review CR-01). Nothing consumed.
 *   4. consume(gate_id, sessionId), then delegate to _executeResumedEntry,
 *      which owns every remaining step of the ladder (its own chosen check
 *      stays as a harmless second check).
 *
 * Everything from the peek to the consume is synchronous; adding any await
 * between them reopens a double-resume race. A step that throws after the
 * consume still loses the gate: durable consumption after commit is Phase 369
 * plan 26.
 */
async function _resumeFromGateAnswer(gateAnswer, sessionId) {
  const ga = gateAnswer || {};
  if (typeof ga.gate_id !== 'string' || ga.gate_id.length === 0) {
    return { ok: false, reason: 'missing_gate_id' };
  }
  const peeked = _peekResumeLedger(ga.gate_id, sessionId);
  if (!peeked) {
    return { ok: false, reason: 'unknown_or_expired_gate', gate_id: ga.gate_id };
  }
  if (peeked.ok === false && peeked.reason === 'session_mismatch') {
    return { ok: false, reason: 'session_mismatch', gate_id: ga.gate_id };
  }
  // Phase 289 review WR-01: chain_run can only execute a material chain-step
  // gate (kind material_step carrying the halted step's onStepFn and the
  // restSteps). Any other gate in the ledger (a gate_render card, a binding
  // card, a research or release gate) must not be consumed here: answering it
  // through chain_run would burn the owner's gate and run nothing. Refused
  // before the consume, so the gate stays answerable through gate_answer.
  if (peeked.kind !== 'material_step' || typeof peeked.onStepFn !== 'function' || !Array.isArray(peeked.restSteps)) {
    return { ok: false, reason: 'not_a_chain_gate', gate_id: ga.gate_id };
  }
  const validChosen = peeked.card ? gateRender.validateChosenAgainstCard(peeked.card, ga.chosen) : null;
  if (!validChosen) {
    return {
      ok: false,
      reason: 'chosen_not_in_card_options',
      gate_id: ga.gate_id,
      valid_option_ids: (peeked.card && Array.isArray(peeked.card.options)) ? peeked.card.options.map((o) => o.id) : [],
    };
  }
  // Phase 289 review CR-01: verdict and chosen must agree, refused before the
  // consume (same check gate_answer runs; the entry declares its approving ids).
  const incoherent = gateRender.checkVerdictAgainstApproving(peeked, validChosen, ga.verdict);
  if (incoherent) {
    return { ok: false, reason: incoherent, gate_id: ga.gate_id };
  }
  const entry = _consumeResumeLedger(ga.gate_id, sessionId);
  if (!entry || entry.ok === false) {
    return { ok: false, reason: 'unknown_or_expired_gate', gate_id: ga.gate_id };
  }
  return _executeResumedEntry(entry, ga);
}

// -----------------------------------------------------------------------
// MCP tool registration.
// -----------------------------------------------------------------------
function register(server, ctx) {
  gateApp.registerGateApp(server);
  server.registerTool(
    'chain_resolve',
    {
      title: 'Chain Resolve',
      description: "Resolve an ordered framework-name chain to its command plan via lib/workflow/command-resolver.cjs::composeWorkflow -- the ONE governed reach path (R4: mints no second resolver). Read-only: executes nothing.",
      inputSchema: z.object({
        chain: z.array(z.string().min(1)).min(1).optional()
          .describe('Ordered list of framework names (the same names lib/workflow/command-resolver.cjs\'s registry indexes).'),
        contract_request: CONTRACT_REQUEST_SCHEMA.optional()
          .describe('Framework Contract v2 sequencing request. Mutually exclusive with chain; read-only and never starts research or execution.'),
      }),
    },
    async ({ chain, contract_request }) => {
      if (contract_request !== undefined && chain !== undefined) {
        return textResponse({ ok: false, reason: 'contract_branch_conflict' }, true);
      }
      if (contract_request !== undefined) {
        return textResponse(resolveContractRequest(contract_request, {
          validation_receipt_store: ctx && ctx.frameworkContractValidationReceiptStore,
        }));
      }
      if (!Array.isArray(chain) || chain.length === 0) {
        return textResponse({ ok: false, reason: 'missing_chain_or_contract_request' }, true);
      }
      const workflow = chainResolve(chain);
      return textResponse({ ok: true, workflow: workflow });
    }
  );

  server.registerTool(
    'chain_run',
    {
      title: 'Chain Run',
      _meta: gateApp.TOOL_META,
      description: "Execute an ordered framework-name chain server-side, WRAPPING the shipped lib/core/chain-executor.cjs::runChain (Phase 166) -- mints no second executor. Runs the autonomous_safe prefix (posture resolved from the ONE shared autonomy authority in lib/core/recipe-maps.cjs, never re-derived); HALTS at the first material step and returns a gate_id minted into the shared gate ledger instead of executing it unattended. To resume, call gate_answer with that gate_id: it ratifies the decision AND runs the approved step and continues the chain in that SAME call, returning the real execution result. Do NOT then thread the answer back into chain_run -- the gate is single-use, so the second caller for that gate_id is refused with unknown_or_expired_gate and nothing re-runs. `chosen` must be an option id or an option label from the returned card, or the resume is rejected without executing the step. Only the session that halted the chain can resume it; a different session's gate_answer for the same gate_id is rejected. An approve verdict executes the halted step and continues; reject/defer leaves it unexecuted.",
      inputSchema: z.object({
        chain: z.array(z.string().min(1)).min(1).optional()
          .describe('Ordered framework-name chain to resolve and run. Required to START a chain; omit when resuming via gate_answer.'),
        gate_answer: z.object({
          gate_id: z.string().min(1),
          chosen: z.array(z.string().min(1)).min(1),
          verdict: z.enum(['approve', 'reject', 'defer']),
        }).optional()
          .describe('The DIRECT programmatic resume path for a caller driving chainRun in-process (not through the gate_answer MCP tool) -- it consumes the SAME single-use ledger entry and runs the SAME execution path the gate_answer tool invokes. `chosen` must match an option id or label from the halt gate\'s own card, and must come from the SAME session that halted the chain, or the resume is rejected before the step runs. A caller uses ONE verb or the other for a given gate_id, never both: whichever of gate_answer or this parameter consumes the entry first is the only one that executes; the other is refused with unknown_or_expired_gate.'),
        subject_node_id: z.string().min(1).optional()
          .describe('Opaque LOCAL room-graph node id, provenance only. Carried onto the halt card if this chain halts at a material step; nothing consumes it yet. Not used on the gate_answer resume branch (that path consumes a ledger entry that already carries it). Canon Part 8: must never be a Brain identifier or room content.'),
        evidence_node_ids: z.array(z.string().min(1)).optional()
          .describe('Opaque LOCAL room-graph node ids, provenance only. Carried onto the halt card if this chain halts at a material step; nothing consumes it yet. Not used on the gate_answer resume branch (that path consumes a ledger entry that already carries it). Canon Part 8: must never be Brain identifiers or room content.'),
        contract_selection: CONTRACT_SELECTION_SCHEMA.optional()
          .describe('Framework Contract v2 selection and normalized handoff. Mutually exclusive with chain and gate_answer.'),
        contract_approval: CONTRACT_APPROVAL_SCHEMA.optional()
          .describe('Approval bound to the exact contract selection, handoff hash, identity, and idempotency key.'),
      }),
    },
    async ({ chain, gate_answer, subject_node_id, evidence_node_ids, contract_selection, contract_approval }, extra) => {
      const sessionId = resolveEffectiveSessionId(undefined, extra);
      const contractBranch = contract_selection !== undefined || contract_approval !== undefined;

      if (contractBranch && (chain !== undefined || gate_answer !== undefined)) {
        return textResponse({ ok: false, reason: 'contract_branch_conflict' }, true);
      }

      if (contractBranch) {
        // These dependencies come only from the server-owned registration
        // context. The MCP request cannot install its own verifier. Production
        // currently supplies none, so approved-looking requests fail closed.
        const materializationOptions = { session: sessionId };
        if (ctx && typeof ctx.frameworkContractApprovalVerifier === 'function') {
          materializationOptions.approval_verifier = ctx.frameworkContractApprovalVerifier;
        }
        if (ctx && ctx.frameworkContractApprovalStore) {
          materializationOptions.approval_store = ctx.frameworkContractApprovalStore;
        }
        if (ctx && ctx.frameworkContractIdempotencyRegistry instanceof Map) {
          materializationOptions.idempotency_registry = ctx.frameworkContractIdempotencyRegistry;
        }
        const materialized = contract_approval === undefined
          ? frameworkContracts.prepareMaterialization(contract_selection, materializationOptions)
          : frameworkContracts.materializeApprovedSelection(
            contract_selection,
            contract_approval,
            materializationOptions
          );
        if (materialized.status !== 'ready') {
          return textResponse(materialized, materialized.status === 'fail');
        }

        const executionClaim = contractMaterialization.claimExecutionReceipt(
          materialized,
          materializationOptions
        );
        if (executionClaim.status === 'reused') {
          return textResponse(
            executionClaim.receipt,
            executionClaim.receipt.ok === false || executionClaim.receipt.status === 'fail'
          );
        }
        if (executionClaim.status === 'blocked') {
          return textResponse(executionClaim.error, true);
        }

        const contractWriteRoom = resolveMcpWriteRoom({ sessionId: sessionId, ctx: ctx });
        if (!contractWriteRoom.ok) {
          const roomFailure = frameworkContractExecutionFailure(
            materialized,
            'V2_WRITE_ROOM_UNAVAILABLE',
            '$.room',
            'The server could not resolve an authorized write room; no host dispatch was produced.'
          );
          roomFailure.room_refusal = contractWriteRoom.refusal;
          return receiptResponse(materialized, materializationOptions, roomFailure);
        }
        const contractRoomDir = contractWriteRoom.dir;

        const locallyExecutableStep = materialized.workflow.find(function (step) {
          return !!chainStepDispatcher.resolveExecutable(step && step.command);
        });
        if (locallyExecutableStep) {
          return receiptResponse(
            materialized,
            materializationOptions,
            frameworkContractExecutionFailure(
              materialized,
              'V2_LOCAL_EXECUTION_FORBIDDEN',
              '$.workflow',
              'The materialized command resolves to a local executable. Framework Contract v2 permits only a Tier-2 host dispatch.'
            )
          );
        }

        let contractRunResult;
        try {
          // Approval and materialization already resolved the v2 authority.
          // Dispatch the host-only workflow directly so a material legacy
          // posture (for example /mos:bono) cannot create a second gate.
          // The dedicated dispatcher still refuses every Tier-1 executable.
          contractRunResult = await dispatchApprovedFrameworkContract(
            materialized,
            contractRoomDir,
            {
              sessionId: sessionId,
            }
          );
        } catch (error) {
          return receiptResponse(
            materialized,
            materializationOptions,
            frameworkContractExecutionFailure(
              materialized,
              'V2_HOST_DISPATCH_FAILED',
              '$.workflow',
              'The host-dispatch boundary failed before it could return a valid receipt; re-execution with this idempotency key was refused.'
            )
          );
        }
        const receiptFailure = validateFrameworkContractDispatchReceipt(
          contractRunResult,
          materialized
        );
        if (receiptFailure) {
          return receiptResponse(materialized, materializationOptions, receiptFailure);
        }
        const contractResponse = Object.assign({}, contractRunResult, {
          contract_ref: materialized.contract_ref,
          contract_profile: materialized.contract_profile,
          approval_ref: materialized.approval_ref,
          handoff_hash: materialized.handoff_hash,
          adapter: {
            surface: materialized.adapter.surface,
            sub_mode: materialized.adapter.sub_mode,
          },
          execution_boundary: 'host_dispatch_only',
          provider_execution_status: 'not_started',
          provider_output_audited: false,
          output_audit_status: 'not_run',
        });
        return receiptResponse(materialized, materializationOptions, contractResponse);
      }

      const roomDir = resolveSessionRoomDir(sessionId, ctx);

      if (gate_answer) {
        const result = await chainRun(null, { gateAnswer: gate_answer, sessionId: sessionId });
        return textResponse(result, result.ok === false);
      }

      if (!Array.isArray(chain) || chain.length === 0) {
        return textResponse({ ok: false, reason: 'missing_chain' }, true);
      }

      // RCA desktop-session-binding-fallback: starting a chain records chain
      // state into the room, so an unbound session must not run it against the
      // registry's active room; refuse no_bound_room. (The gate_answer resume
      // branch above carries the room the halted chain already had.)
      const writeRoom = resolveMcpWriteRoom({ sessionId: sessionId, ctx: ctx });
      if (!writeRoom.ok) return textResponse(writeRoom.refusal, true);

      const capabilities = detectClientCapabilities(server, ctx);
      const renderCtx = { capabilities: capabilities, sessionId: sessionId, surface: (ctx && typeof ctx.surface === 'string') ? ctx.surface : null };
      if (capabilities.elicitation && server && server.server && typeof server.server.elicitInput === 'function') {
        renderCtx.elicitInput = function (params) { return server.server.elicitInput(params); };
      }

      const workflow = chainResolve(chain);
      const result = await chainRun(workflow, { roomDir: roomDir, sessionId: sessionId, gateRenderCtx: renderCtx, subjectNodeId: subject_node_id, evidenceNodeIds: evidence_node_ids });
      return textResponse(result, result.ok === false);
    }
  );
}

// Born-wired SOURCE of truth (Part 11 R1/R16). chain_resolve is a pure read
// (hitl_shape 'none'); chain_run reaches a genuine material-step fork
// (hitl_shape 'F.1', the same shape gate_render/gate_answer/framework_run
// carry -- it halts and renders a gate rather than executing unattended).
// The born-wired registry generator discovers this export and regenerates
// data/mcp-tool-connectors.json plus its sibling per-surface reach-dial
// manifest from it; never hand-edit either generated file.
const connectors = [
  {
    tool: 'chain_resolve',
    surface: 'chain_resolve',
    connector: 'mcp-tool',
    hitl_shape: 'none',
    hitl_why: 'Pure read: resolves a framework chain via composeWorkflow, no execution, no fork.',
    layer: 'graph',
    layer_why: 'Resolves a framework chain across candidate methodologies before any execution; the chain-resolution coordination step, the rubric\'s own step 1 signal.',
  },
  {
    tool: 'chain_run',
    surface: 'chain_run',
    connector: 'mcp-tool',
    hitl_shape: 'F.1',
    hitl_why: 'Executes the autonomous_safe prefix server-side (wrapping the shipped runChain) and halts at the first material step, rendering a genuine Decision-Gate fork through the SAME gate-render.cjs ladder gate_render uses, instead of executing it unattended.',
    layer: 'graph',
    layer_why: 'Executes a multi-step chain prefix and halts at the first material step; multi-step coordination over shared state, the rubric\'s own step 1 signal verbatim.',
  },
];

module.exports = {
  register: register,
  connectors: connectors,
  chainResolve: chainResolve,
  chainRun: chainRun,
  // Phase 237-02 (REACH-02): this module's own local posture/autonomy
  // classifier export is DELETED, not renamed. This is a deliberate breaking
  // export change -- chain.cjs mints no posture authority of its own
  // anymore. The one true authority is recipe-maps.cjs's own exported
  // posture-authority function.
  _internal: {
    resolveSessionRoomDir: resolveSessionRoomDir,
    detectClientCapabilities: detectClientCapabilities,
    contractRequestToSequencerInput: contractRequestToSequencerInput,
    resolveContractRequest: resolveContractRequest,
    validateFrameworkContractDispatchReceipt: validateFrameworkContractDispatchReceipt,
    completeFrameworkContractBinding: completeFrameworkContractBinding,
    dispatchApprovedFrameworkContract: dispatchApprovedFrameworkContract,
    // Re-pointed onto the shared module's own Map (238-04): this is the
    // SAME object gate.cjs's ledger now resolves against, not a private
    // mirror -- the identity probe in 238-04-SUMMARY.md proves this.
    _resumeLedger: gateLedger._internal._ledger,
    _mintResumeLedger: _mintResumeLedger,
    _consumeResumeLedger: _consumeResumeLedger,
    _peekResumeLedger: _peekResumeLedger,
    _resumeFromGateAnswer: _resumeFromGateAnswer,
    // quick task 260903-h27: exported so the T2 gate-card node-fields test
    // can drive the card builder directly (no-nodeCtx defaults vs. a
    // populated nodeCtx) without standing up a full chain halt.
    _buildMaterialStepCard: _buildMaterialStepCard,
    // quick task 260819-c55: the ONE execution authority for a halted
    // material step, exported so gate.cjs's resumeFn delegation (a plain
    // function reference carried on the ledger entry, never a require of
    // this module) and tests/test-c55-one-resume-owner.cjs can both reach
    // it without duplicating the ladder.
    _executeResumedEntry: _executeResumedEntry,
    // Phase 347-08 (SHARED-07): exported so
    // tests/test-347-resume-nonlinear.cjs can drive the id-based remainder
    // computation directly (linear floor, on_pass, fan_out, not-found,
    // duplicate-object fallback) without standing up a full chain halt for
    // every case.
    _buildResumeRemainder: _buildResumeRemainder,
  },
};
