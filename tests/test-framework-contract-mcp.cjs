#!/usr/bin/env node
'use strict';

// Framework Contract v2 MCP acceptance. Hermetic: local fixtures, a temporary
// migrated room, no provider calls, no search, and no network.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..');
const runtime = require(path.join(REPO_ROOT, 'lib', 'core', 'framework-contract', 'index.cjs'));
const chainTool = require(path.join(REPO_ROOT, 'lib', 'mcp', 'tools', 'chain.cjs'));
const roomDb = require(path.join(REPO_ROOT, 'lib', 'core', 'room-db.cjs'));

const CONTRACT_REF = 'test/pyramid-review@1.0.0';
const LOCAL_EXECUTABLE_CONTRACT_REF = 'test/local-executable@1.0.0';
const BONO_CONTRACT_REF = 'pws/bono-validation@0.1.0';
const SESSION_ID = 'session-contract-v2';
const CONTRACT_FIELDS = Object.freeze([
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

function approvedContract() {
  return {
    schema_version: '2.0',
    id: 'test/pyramid-review',
    version: '1.0.0',
    title: 'Test Pyramid Review',
    framework: 'The Pyramid Principle',
    profile: 'pws-pyramid-principle',
    status: 'approved',
    authority: {
      kind: 'methodology-source',
      commit: '222aa196f8260d3e55121b867a3714360ef88ecc',
      path: 'chapters/test-pyramid.md',
      source_status: 'source-backed',
      strength: 'relative-methodology-authority',
    },
    ratification: {
      reviewer: 'fixture-contract-owner',
      date: '2026-11-30',
      source_ref: 'fixture://test-pyramid-contract',
      status: 'ratified',
    },
    accepts: ['argument.draft'],
    produces: ['argument.pyramid'],
    steps: [{
      id: 'review',
      title: 'Review the supplied argument',
      input: ['argument.draft'],
      output: ['argument.pyramid'],
      completion: 'The bounded argument review is returned.',
    }],
    controls: [],
    evidence_rules: { preserve_source_status: 'Preserve source status across handoffs.' },
    capability_slots: [],
    completion: {
      complete_when: ['The argument review is returned.'],
      partial_when: ['A required input is missing.'],
      must_return: ['status', 'argument.pyramid'],
    },
  };
}

function localExecutableContract() {
  return Object.assign({}, approvedContract(), {
    id: 'test/local-executable',
    title: 'Test Local Executable Refusal',
    framework: 'snapshot',
  });
}

function approvedBonoContract() {
  const shipped = JSON.parse(fs.readFileSync(
    path.join(REPO_ROOT, 'data', 'framework-contracts', 'pws-bono-validation-0.1.0.json'),
    'utf8'
  ));
  assert.equal(shipped.status, 'proposed', 'the shipped BONO contract remains proposed');
  shipped.status = 'approved';
  shipped.authority.source_status = 'source-backed';
  shipped.authority.strength = 'relative-methodology-authority';
  shipped.ratification = {
    reviewer: 'fixture-bono-owner',
    date: '2026-11-30',
    source_ref: 'fixture://approved-bono-contract',
    status: 'ratified',
  };
  return shipped;
}

function makeSelection(ref, surface, subMode, contractInput) {
  return {
    recommendation: {
      contract_ref: ref,
      surface: surface,
      sub_mode: subMode,
    },
    handoff: {
      contract_input: contractInput || validPyramidArtifact(),
      expected_return: { artifact_type: 'argument.pyramid', decision: 'Choose the next onboarding test.' },
      capability_plan: { version: '1.0.0', grants: [] },
      idempotency_key: 'contract-mcp-idem-1',
      custody: {
        evidence: [{ id: 'e-1', source_status: 'inspected' }],
        assumptions: [{ id: 'a-1', text: 'The aggregate rate hides segment differences.' }],
        unknowns: [{ id: 'u-1', text: 'Which step causes abandonment?' }],
        counterevidence: [{ id: 'c-1', source_status: 'unverified' }],
      },
    },
  };
}

function writeFixtureCatalog(root) {
  const contractsDir = path.join(root, 'contracts');
  fs.mkdirSync(contractsDir, { recursive: true });
  fs.writeFileSync(path.join(contractsDir, 'approved.json'), JSON.stringify(approvedContract()), 'utf8');
  fs.writeFileSync(
    path.join(contractsDir, 'local-executable.json'),
    JSON.stringify(localExecutableContract()),
    'utf8'
  );
  fs.writeFileSync(
    path.join(contractsDir, 'approved-bono.json'),
    JSON.stringify(approvedBonoContract()),
    'utf8'
  );
  const proposedPyramid = JSON.parse(fs.readFileSync(
    path.join(REPO_ROOT, 'data', 'framework-contracts', 'pws-pyramid-principle-0.1.0.json'),
    'utf8'
  ));
  fs.writeFileSync(path.join(contractsDir, 'pyramid.json'), JSON.stringify(proposedPyramid), 'utf8');
  const adaptersFile = path.join(root, 'adapters.json');
  fs.writeFileSync(adaptersFile, JSON.stringify({
    schema_version: '2.0',
    adapters: [{
      surface: '/mos:structure-argument',
      sub_mode: 'pyramid-argument',
      profile_id: 'pws-pyramid-principle',
      profile_version: '1.0.0',
      contract_refs: [CONTRACT_REF],
      filing: 'fileEvidenceWithReadback',
    }, {
      surface: '/mos:snapshot',
      sub_mode: 'contract-review',
      profile_id: 'pws-pyramid-principle',
      profile_version: '1.0.0',
      contract_refs: [LOCAL_EXECUTABLE_CONTRACT_REF],
      filing: 'fileEvidenceWithReadback',
    }, {
      surface: '/mos:bono',
      sub_mode: 'bono',
      profile_id: 'pws-bono-validation',
      profile_version: '0.1.0',
      contract_refs: [BONO_CONTRACT_REF],
      filing: 'fileEvidenceWithReadback',
    }],
  }), 'utf8');
  return { contractsDir: contractsDir, adaptersFile: adaptersFile };
}

function makeRoom(root) {
  const roomDir = path.join(root, 'room');
  fs.mkdirSync(path.join(roomDir, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(roomDir, '.room-root'), '', 'utf8');
  fs.writeFileSync(path.join(roomDir, 'STATE.md'), '# Contract test room\n', 'utf8');
  const db = roomDb.openRoomDb(roomDir);
  roomDb.closeRoomDb(db);
  return roomDir;
}

function memoryEventCount(roomDir) {
  const db = roomDb.openRoomDb(roomDir);
  try {
    return Number(db.prepare(`SELECT COUNT(*) AS c FROM nodes WHERE type = 'memory_event'`).get().c);
  } finally {
    roomDb.closeRoomDb(db);
  }
}

function registerHandlers(roomDir, options) {
  const tools = {};
  const server = {
    server: {},
    registerTool(name, config, handler) {
      tools[name] = { config: config, handler: handler };
    },
  };
  const context = Object.assign({ fallbackRoomDir: roomDir, surface: 'test' }, options || {});
  chainTool.register(server, context);
  return tools;
}

async function call(tool, args, extra) {
  const response = await tool.handler(
    args,
    extra === undefined ? { sessionId: SESSION_ID } : extra
  );
  assert.deepEqual(response.structuredContent, JSON.parse(response.content[0].text));
  return response;
}

function validPyramidArtifact() {
  return {
    artifact_type: 'argument.draft',
    question: 'Should we run the bounded onboarding test?',
    governing_answer: 'Run the bounded test before a broad rollout.',
    reasons: [
      { claim: 'The measured comparison is bounded to four weeks.', evidence_ref: 's-1' },
      { claim: 'The causal mechanism remains untested.', evidence_limitation: 'No randomized assignment was supplied.' },
    ],
    semantic_review: {
      reviewer: 'fixture-semantic-reviewer',
      date: '2026-11-30',
      control_results: [
        { control_id: 'scqa-fit', status: 'pass', rationale: 'The complication raises the stated decision question.' },
        { control_id: 'vertical-support', status: 'pass', rationale: 'The bounded reasons support only the bounded answer.' },
        { control_id: 'mece-custody', status: 'pass', rationale: 'The reasons are distinct and the causal limitation remains explicit.' },
      ],
    },
  };
}

function validBonoArtifact() {
  return {
    artifact_type: 'hypothesis.what_if',
    hypothesis: 'If onboarding is shortened, completion will improve for the comparison cohort.',
    hats: {
      white: [{ claim_id: 'claim-1', source_ref: 'e-1' }],
      red: [{ hypothesis_ref: 'hypothesis-1', reaction: 'The shorter flow feels less risky.' }],
      black: [{ claim_id: 'claim-2', trace_ref: 'hypothesis-1' }],
      yellow: [{ claim_id: 'claim-3', evidence_ref: 'e-1' }],
      green: [{ hypothesis_ref: 'hypothesis-1', provocation: 'Remove one optional step.' }],
      blue: [{ trace_ref: 'hypothesis-1', ruling: 'Run the bounded test.' }],
    },
    verdict: 'supported',
    claims: [
      { id: 'claim-1', text: 'The measured gap is bounded.' },
      { id: 'claim-2', text: 'The causal mechanism remains testable.' },
      { id: 'claim-3', text: 'A shorter flow is reversible.' },
    ],
    world_test_assumption: 'Removing one optional step will not reduce qualification quality.',
  };
}

async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'framework-contract-mcp-'));
  const prior = {
    contracts: process.env.MINDRIAN_FRAMEWORK_CONTRACTS_DIR,
    adapters: process.env.MINDRIAN_FRAMEWORK_ADAPTERS,
    rooms: process.env.MINDRIAN_ROOMS_HOME,
    active: process.env.CLAUDE_ACTIVE_ROOM,
    session: process.env.CLAUDE_CODE_SESSION_ID,
  };
  try {
    const fixture = writeFixtureCatalog(tmp);
    const roomDir = makeRoom(tmp);
    process.env.MINDRIAN_FRAMEWORK_CONTRACTS_DIR = fixture.contractsDir;
    process.env.MINDRIAN_FRAMEWORK_ADAPTERS = fixture.adaptersFile;
    process.env.MINDRIAN_ROOMS_HOME = path.join(tmp, 'rooms-home');
    delete process.env.CLAUDE_ACTIVE_ROOM;
    delete process.env.CLAUDE_CODE_SESSION_ID;

    const tools = registerHandlers(roomDir);
    assert.ok(tools.chain_resolve && tools.chain_run);
    assert.equal(memoryEventCount(roomDir), 0);

    const legacyResolved = await call(tools.chain_resolve, { chain: ['Jobs to Be Done (JTBD)'] });
    assert.deepEqual(legacyResolved.structuredContent, {
      ok: true,
      workflow: chainTool.chainResolve(['Jobs to Be Done (JTBD)']),
    });

    const sequenceRequest = {
      representation: { artifact_type: 'brief' },
      gap: { statement: 'Completion remains below target.', source_ref: 'e-1' },
      needs: 'review',
      has: [{ artifact_type: 'brief' }],
      return_to: { decision: 'Choose the next onboarding test.' },
    };
    const sequenceConflict = await call(tools.chain_resolve, {
      chain: ['Jobs to Be Done (JTBD)'],
      contract_request: sequenceRequest,
    });
    assert.equal(sequenceConflict.structuredContent.reason, 'contract_branch_conflict');
    assert.equal(sequenceConflict.isError, true);

    const sequencerInput = chainTool._internal.contractRequestToSequencerInput(sequenceRequest);
    const expectedMachine = runtime.sequenceNext(sequencerInput, { include_proposed: false });
    const sequenceResult = await call(tools.chain_resolve, { contract_request: sequenceRequest });
    assert.deepEqual(sequenceResult.structuredContent.machine, expectedMachine);
    assert.deepEqual(
      sequenceResult.structuredContent,
      runtime.presentFrameworkResult(expectedMachine, { input: sequencerInput })
    );
    assert.equal(sequenceResult.structuredContent.state, 'unresolved');
    assert.equal(sequenceResult.structuredContent.machine.findings[0].code, 'NO_APPROVED_CONTRACT_FIT');
    assert.equal(sequenceResult.structuredContent.machine.capability_requests[0].auto_run, false);
    assert.ok(sequenceResult.structuredContent.navigator.next_move.includes('Search'));
    assert.equal(Object.prototype.hasOwnProperty.call(sequenceResult.structuredContent, 'contract_ref'), false);
    assert.equal(memoryEventCount(roomDir), 0, 'chain_resolve must remain read-only');

    const directConflict = await call(tools.chain_resolve, {
      contract_request: {
        mode: 'direct_review',
        contract_ref: 'pws/pyramid-principle@0.1.0',
        artifact: validPyramidArtifact(),
        gap: { statement: 'This field belongs to sequencing.', source_ref: 'e-1' },
      },
    });
    assert.equal(directConflict.structuredContent.machine.findings[0].code, 'CONTRACT_REQUEST_MODE_CONFLICT');

    const unlabeledProposed = await call(tools.chain_resolve, {
      contract_request: {
        mode: 'direct_review',
        contract_ref: 'pws/pyramid-principle@0.1.0',
        artifact: validPyramidArtifact(),
        include_proposed: true,
      },
    });
    assert.equal(unlabeledProposed.structuredContent.machine.status, 'fail');
    assert.ok(unlabeledProposed.structuredContent.machine.findings.some(function (finding) {
      return finding.code === 'PROPOSED_REVIEW_ONLY';
    }));

    const directReview = await call(tools.chain_resolve, {
      contract_request: {
        mode: 'direct_review',
        contract_ref: 'pws/pyramid-principle@0.1.0',
        artifact: validPyramidArtifact(),
        include_proposed: true,
        review_context: 'fixture',
        review_goal: { decision: 'Decide whether this argument is ready for a pilot.' },
      },
    });
    assert.equal(directReview.structuredContent.machine.status, 'proposed_review_only');
    assert.equal(directReview.structuredContent.machine.mode, 'direct_application');
    assert.equal(directReview.structuredContent.machine.materializable, false);
    assert.equal(directReview.structuredContent.gate.execution_allowed, false);
    assert.equal(directReview.structuredContent.artifact.type, 'argument.pyramid');
    assert.equal(directReview.structuredContent.artifact.label, 'structured argument');
    assert.notEqual(directReview.structuredContent.artifact.label, 'work product');
    assert.equal(Object.prototype.hasOwnProperty.call(directReview.structuredContent, 'contract_ref'), false);
    assert.equal(memoryEventCount(roomDir), 0, 'direct review must remain read-only');

    const selection = makeSelection(CONTRACT_REF, '/mos:structure-argument', 'pyramid-argument');
    const branchConflict = await call(tools.chain_run, {
      chain: ['Jobs to Be Done (JTBD)'],
      contract_selection: selection,
    });
    assert.equal(branchConflict.structuredContent.reason, 'contract_branch_conflict');
    assert.equal(memoryEventCount(roomDir), 0);

    const pending = await call(tools.chain_run, { contract_selection: selection });
    assert.equal(
      pending.structuredContent.status,
      'approval_pending',
      JSON.stringify(pending.structuredContent)
    );
    assert.equal(pending.structuredContent.contract_ref, CONTRACT_REF);
    assert.ok(pending.structuredContent.handoff_hash);
    assert.deepEqual(pending.structuredContent.workflow, []);
    assert.equal(memoryEventCount(roomDir), 0, 'approval_pending must precede every room write');

    const approval = {
      approved: true,
      approval_ref: 'approval-contract-mcp-1',
      contract_ref: CONTRACT_REF,
      handoff_hash: pending.structuredContent.handoff_hash,
      session: SESSION_ID,
      idempotency_key: 'contract-mcp-idem-1',
    };
    const guardedTools = registerHandlers(roomDir, {
      frameworkContractIdempotencyRegistry: new Map(),
    });
    const stale = await call(guardedTools.chain_run, {
      contract_selection: selection,
      contract_approval: Object.assign({}, approval, { handoff_hash: 'stale-handoff-hash' }),
    });
    assert.equal(stale.structuredContent.status, 'fail');
    assert.equal(stale.structuredContent.findings[0].code, 'STALE_APPROVAL');
    assert.equal(memoryEventCount(roomDir), 0, 'stale approval must precede every room write');

    const proposedSelection = makeSelection(
      'pws/pyramid-principle@0.1.0',
      '/mos:structure-argument',
      'pyramid-argument'
    );
    const proposedRun = await call(tools.chain_run, { contract_selection: proposedSelection });
    assert.equal(proposedRun.structuredContent.status, 'fail');
    assert.equal(proposedRun.structuredContent.findings[0].code, 'PROPOSED_REVIEW_ONLY');
    assert.deepEqual(proposedRun.structuredContent.workflow, []);
    assert.equal(memoryEventCount(roomDir), 0, 'a shipped proposed contract must never execute');

    const missingIdentity = await call(
      tools.chain_run,
      { contract_selection: selection },
      {}
    );
    assert.equal(missingIdentity.structuredContent.status, 'fail');
    assert.equal(missingIdentity.structuredContent.findings[0].code, 'TRUSTED_IDENTITY_REQUIRED');
    assert.equal(memoryEventCount(roomDir), 0, 'request fields cannot establish trusted identity');

    const noRegistryRun = await call(tools.chain_run, {
      contract_selection: selection,
      contract_approval: approval,
    });
    assert.equal(noRegistryRun.structuredContent.status, 'fail');
    assert.equal(noRegistryRun.structuredContent.findings[0].code, 'IDEMPOTENCY_REGISTRY_REQUIRED');
    assert.equal(memoryEventCount(roomDir), 0, 'missing server idempotency state cannot authorize a write');

    const unverifiedRun = await call(guardedTools.chain_run, {
      contract_selection: selection,
      contract_approval: approval,
    });
    assert.equal(unverifiedRun.structuredContent.status, 'fail');
    assert.equal(unverifiedRun.structuredContent.findings[0].code, 'APPROVAL_VERIFIER_REQUIRED');
    assert.equal(memoryEventCount(roomDir), 0, 'client-supplied approval cannot verify itself');

    const asyncVerifierTools = registerHandlers(roomDir, {
      frameworkContractApprovalVerifier: async function () { return true; },
      frameworkContractIdempotencyRegistry: new Map(),
    });
    const asyncVerifierRun = await call(asyncVerifierTools.chain_run, {
      contract_selection: selection,
      contract_approval: approval,
    });
    assert.equal(asyncVerifierRun.structuredContent.status, 'fail');
    assert.equal(asyncVerifierRun.structuredContent.findings[0].code, 'APPROVAL_VERIFIER_ASYNC_UNSUPPORTED');
    assert.equal(memoryEventCount(roomDir), 0, 'an unsupported verifier cannot authorize a write');

    const verifiedCalls = [];
    const verifiedTools = registerHandlers(roomDir, {
      frameworkContractApprovalVerifier: function (binding, suppliedApproval) {
        verifiedCalls.push({ binding: binding, approval: suppliedApproval });
        return true;
      },
      frameworkContractIdempotencyRegistry: new Map(),
    });
    const verifiedRun = await call(verifiedTools.chain_run, {
      contract_selection: selection,
      contract_approval: approval,
    });
    assert.equal(verifiedCalls.length, 1);
    assert.deepEqual(verifiedCalls[0].binding, {
      approval_ref: approval.approval_ref,
      contract_ref: CONTRACT_REF,
      handoff_hash: approval.handoff_hash,
      principal: null,
      session: SESSION_ID,
      idempotency_key: approval.idempotency_key,
    });
    assert.deepEqual(verifiedCalls[0].approval, approval);
    const run = verifiedRun.structuredContent;
    assert.equal(run.ok, true);
    assert.equal(run.completed, true);
    assert.equal(run.halted, false);
    assert.equal(run.contract_ref, CONTRACT_REF);
    assert.equal(run.contract_profile, 'pws-pyramid-principle');
    assert.equal(run.approval_ref, approval.approval_ref);
    assert.equal(run.handoff_hash, approval.handoff_hash);
    assert.deepEqual(run.adapter, { surface: '/mos:structure-argument', sub_mode: 'pyramid-argument' });
    assert.equal(run.trace.length, 1);
    assert.equal(run.trace[0].step.command, '/mos:structure-argument');
    assert.equal(run.trace[0].chain_output.tier, 'host_dispatch');
    assert.equal(run.trace[0].chain_output.requires_host_dispatch, true);
    assert.equal(run.trace[0].chain_output.executed, false);
    assert.equal(run.trace[0].chain_output.dispatch.agent, 'framework-runner');
    assert.equal(run.trace[0].quality, null);
    assert.equal(run.execution_boundary, 'host_dispatch_only');
    assert.equal(run.provider_execution_status, 'not_started');
    assert.equal(run.provider_output_audited, false);
    assert.equal(run.output_audit_status, 'not_run');
    CONTRACT_FIELDS.forEach(function (field) {
      assert.ok(Object.prototype.hasOwnProperty.call(run.trace[0].step, field), 'step missing ' + field);
      assert.deepEqual(run.trace[0].chain_output[field], run.trace[0].step[field]);
      assert.deepEqual(run.trace[0].chain_output.dispatch[field], run.trace[0].step[field]);
    });
    assert.equal(memoryEventCount(roomDir), 1, 'the approved Tier-2 dispatch writes exactly one event');

    const replayedRun = await call(verifiedTools.chain_run, {
      contract_selection: selection,
      contract_approval: approval,
    });
    assert.deepEqual(
      replayedRun.structuredContent,
      verifiedRun.structuredContent,
      'an idempotent replay returns the first stored receipt byte-for-byte'
    );
    assert.equal(
      memoryEventCount(roomDir),
      1,
      'an idempotent replay must not dispatch, execute, or write a second event'
    );

    const localExecutionViolation = chainTool._internal.validateFrameworkContractDispatchReceipt({
      ok: true,
      completed: true,
      halted: false,
      trace: [{
        chain_output: { tier: 'executable', executed: true },
        quality: 'high',
      }],
    }, {
      contract_ref: CONTRACT_REF,
      contract_profile: 'pws-pyramid-principle',
      approval_ref: approval.approval_ref,
      handoff_hash: approval.handoff_hash,
      workflow: [{}],
    });
    assert.equal(localExecutionViolation.ok, false);
    assert.equal(localExecutionViolation.findings[0].code, 'V2_LOCAL_EXECUTION_FORBIDDEN');
    assert.equal(localExecutionViolation.provider_output_audited, false);

    const incompleteDispatch = JSON.parse(JSON.stringify(run));
    delete incompleteDispatch.trace[0].chain_output.dispatch.approval_ref;
    const incompleteBindingFailure = chainTool._internal.validateFrameworkContractDispatchReceipt(
      incompleteDispatch,
      {
        contract_ref: run.contract_ref,
        contract_profile: run.contract_profile,
        approval_ref: run.approval_ref,
        handoff_hash: run.handoff_hash,
        workflow: [run.trace[0].step],
      }
    );
    assert.equal(incompleteBindingFailure.ok, false);
    assert.equal(
      incompleteBindingFailure.findings[0].code,
      'V2_HOST_DISPATCH_BINDING_INVALID'
    );
    assert.equal(incompleteBindingFailure.provider_output_audited, false);

    const runnerContract = fs.readFileSync(
      path.join(REPO_ROOT, 'agents', 'framework-runner.md'),
      'utf8'
    );
    assert.doesNotMatch(runnerContract, /contract_ref` is the only switch/);
    assert.match(runnerContract, /MATERIALIZED_BINDING_REQUIRED/);
    assert.match(runnerContract, /Label the attempted invocation `unverified`/);
    assert.match(runnerContract, /provider_output_audited: false/);
    assert.match(runnerContract, /output_audit_status: not_run/);

    const localSelection = makeSelection(
      LOCAL_EXECUTABLE_CONTRACT_REF,
      '/mos:snapshot',
      'contract-review'
    );
    localSelection.handoff.idempotency_key = 'contract-mcp-local-executable-idem';
    const localPending = await call(verifiedTools.chain_run, {
      contract_selection: localSelection,
    });
    const localApproval = {
      approved: true,
      approval_ref: 'approval-contract-mcp-local-executable',
      contract_ref: LOCAL_EXECUTABLE_CONTRACT_REF,
      handoff_hash: localPending.structuredContent.handoff_hash,
      session: SESSION_ID,
      idempotency_key: localSelection.handoff.idempotency_key,
    };
    const localRefusal = await call(verifiedTools.chain_run, {
      contract_selection: localSelection,
      contract_approval: localApproval,
    });
    assert.equal(localRefusal.structuredContent.ok, false);
    assert.equal(
      localRefusal.structuredContent.findings[0].code,
      'V2_LOCAL_EXECUTION_FORBIDDEN'
    );
    assert.equal(localRefusal.structuredContent.provider_output_audited, false);
    assert.equal(
      fs.existsSync(path.join(roomDir, 'exports', 'hub.html')),
      false,
      'the v2 local-executable refusal occurs before the executable can create its artifact'
    );
    assert.equal(
      memoryEventCount(roomDir),
      1,
      'the v2 local-executable refusal creates no dispatch or execution event'
    );
    const replayedLocalRefusal = await call(verifiedTools.chain_run, {
      contract_selection: localSelection,
      contract_approval: localApproval,
    });
    assert.deepEqual(replayedLocalRefusal.structuredContent, localRefusal.structuredContent);
    assert.equal(memoryEventCount(roomDir), 1);

    const bonoSelection = makeSelection(
      BONO_CONTRACT_REF,
      '/mos:bono',
      'bono',
      validBonoArtifact()
    );
    bonoSelection.handoff.idempotency_key = 'contract-mcp-approved-bono-idem';
    const bonoPending = await call(verifiedTools.chain_run, {
      contract_selection: bonoSelection,
    });
    assert.equal(bonoPending.structuredContent.status, 'approval_pending');
    const bonoApproval = {
      approved: true,
      approval_ref: 'approval-contract-mcp-approved-bono',
      contract_ref: BONO_CONTRACT_REF,
      handoff_hash: bonoPending.structuredContent.handoff_hash,
      session: SESSION_ID,
      idempotency_key: bonoSelection.handoff.idempotency_key,
    };
    const bonoEventsBefore = memoryEventCount(roomDir);
    const bonoRun = await call(verifiedTools.chain_run, {
      contract_selection: bonoSelection,
      contract_approval: bonoApproval,
    });
    assert.equal(bonoRun.structuredContent.ok, true);
    assert.equal(bonoRun.structuredContent.completed, true);
    assert.equal(bonoRun.structuredContent.halted, false);
    assert.equal(bonoRun.structuredContent.contract_ref, BONO_CONTRACT_REF);
    assert.equal(bonoRun.structuredContent.trace.length, 1);
    assert.equal(bonoRun.structuredContent.trace[0].step.command, '/mos:bono');
    assert.equal(bonoRun.structuredContent.trace[0].chain_output.tier, 'host_dispatch');
    assert.equal(bonoRun.structuredContent.trace[0].chain_output.executed, false);
    assert.equal(bonoRun.structuredContent.trace[0].chain_output.requires_host_dispatch, true);
    assert.equal(bonoRun.structuredContent.trace[0].quality, null);
    assert.equal(bonoRun.structuredContent.provider_execution_status, 'not_started');
    assert.equal(bonoRun.structuredContent.provider_output_audited, false);
    assert.equal(
      memoryEventCount(roomDir),
      bonoEventsBefore + 1,
      'approved material BONO produces exactly one Tier-2 dispatch event'
    );
    const replayedBono = await call(verifiedTools.chain_run, {
      contract_selection: bonoSelection,
      contract_approval: bonoApproval,
    });
    assert.deepEqual(replayedBono.structuredContent, bonoRun.structuredContent);
    assert.equal(
      memoryEventCount(roomDir),
      bonoEventsBefore + 1,
      'approved BONO replay cannot dispatch a second time'
    );

    const legacyRun = await call(tools.chain_run, { chain: ['Jobs to Be Done (JTBD)'] });
    assert.equal(legacyRun.structuredContent.ok, true);
    assert.equal(Object.prototype.hasOwnProperty.call(legacyRun.structuredContent, 'contract_ref'), false);
    assert.equal(legacyRun.structuredContent.trace.length, 1);
    assert.equal(CONTRACT_FIELDS.some(function (field) {
      return Object.prototype.hasOwnProperty.call(legacyRun.structuredContent.trace[0].chain_output, field);
    }), false, 'legacy Tier-2 output must not gain contract metadata');

    process.stdout.write('PASS: test-framework-contract-mcp\n');
  } finally {
    if (prior.contracts === undefined) delete process.env.MINDRIAN_FRAMEWORK_CONTRACTS_DIR;
    else process.env.MINDRIAN_FRAMEWORK_CONTRACTS_DIR = prior.contracts;
    if (prior.adapters === undefined) delete process.env.MINDRIAN_FRAMEWORK_ADAPTERS;
    else process.env.MINDRIAN_FRAMEWORK_ADAPTERS = prior.adapters;
    if (prior.rooms === undefined) delete process.env.MINDRIAN_ROOMS_HOME;
    else process.env.MINDRIAN_ROOMS_HOME = prior.rooms;
    if (prior.active === undefined) delete process.env.CLAUDE_ACTIVE_ROOM;
    else process.env.CLAUDE_ACTIVE_ROOM = prior.active;
    if (prior.session === undefined) delete process.env.CLAUDE_CODE_SESSION_ID;
    else process.env.CLAUDE_CODE_SESSION_ID = prior.session;
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch(function (error) {
  process.stderr.write((error && error.stack ? error.stack : String(error)) + '\n');
  process.exit(1);
});
