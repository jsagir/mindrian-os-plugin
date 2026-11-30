'use strict';

const assert = require('node:assert/strict');

const runtime = require('../lib/core/framework-contract/index.cjs');
const sequencer = require('../lib/core/framework-contract/sequencer.cjs');
const resolver = require('../lib/workflow/command-resolver.cjs');

const cases = [];
function test(name, fn) { cases.push([name, fn]); }

function contract(id, produces, accepts, overrides) {
  return Object.assign({
    schema_version: '2.0',
    id: id,
    version: '1.0.0',
    title: 'Produce ' + produces,
    framework: 'Six Thinking Hats',
    profile: 'pws-mece-partition',
    status: 'approved',
    authority: {
      kind: 'methodology-source',
      commit: '222aa196f8260d3e55121b867a3714360ef88ecc',
      path: 'chapters/bono-validation.md',
      source_status: 'source-backed',
      strength: 'relative-methodology-authority',
    },
    ratification: {
      reviewer: 'Test methodology owner',
      date: '2026-11-30',
      source_ref: 'test-ratification',
      status: 'ratified',
    },
    accepts: accepts,
    produces: [produces],
    steps: [{
      id: 'produce',
      title: 'Produce the artifact',
      input: accepts.slice(),
      output: [produces],
      completion: 'The output is reviewed.',
    }],
    controls: [],
    evidence_rules: {},
    capability_slots: [],
    completion: {
      complete_when: ['The output is reviewed.'],
      partial_when: ['A required capability is outstanding.'],
      must_return: ['status', produces],
    },
  }, overrides || {});
}

function semanticReview() {
  return {
    reviewer: 'Test semantic reviewer',
    date: '2026-11-30',
    control_results: [
      { control_id: 'single-basis', status: 'pass', rationale: 'The fixture uses one partition basis.' },
      { control_id: 'material-exclusivity', status: 'pass', rationale: 'The fixture records no material overlap.' },
      { control_id: 'material-coverage', status: 'pass', rationale: 'The fixture records no material gap.' },
    ],
  };
}

function validContractInput() {
  return {
    artifact_type: 'system_map',
    same_kind: true,
    material_overlap: false,
    material_gap: false,
    order: 'causal',
    semantic_review: semanticReview(),
  };
}

function input(overrides) {
  return Object.assign({
    representation: { artifact_type: 'system_map' },
    measured_gap: {
      statement: 'Completion is 9 points below target.',
      current: 61,
      target: 70,
      evidence_refs: ['metric-1'],
      measure: 'onboarding completion rate',
      unit: 'percentage points',
      population: 'comparison cohort',
      time_period: 'four comparative weeks',
    },
    missing_artifact: 'decision_review',
    available_artifacts: [{ artifact_type: 'system_map' }],
    return_to_use_case: { decision: 'Whether to continue the rollout' },
  }, overrides || {});
}

function catalog(contracts) { return { contracts: contracts, findings: [] }; }

function withHandoff(selection, overrides) {
  return Object.assign({}, selection, {
    handoff: Object.assign({
      contract_input: validContractInput(),
      expected_return: { decision: 'Whether to continue the rollout' },
      capability_plan: { version: '1.0.0', grants: [] },
      session: 'test-session',
      idempotency_key: 'test-run-1',
      custody: { evidence: [], assumptions: [], unknowns: [], counterevidence: [] },
    }, overrides || {}),
  });
}

function approvalFor(prepared, overrides) {
  return Object.assign({
    approved: true,
    approval_ref: 'approval-1',
    contract_ref: prepared.contract_ref,
    handoff_hash: prepared.handoff_hash,
    principal: prepared.bound_handoff.principal,
    session: prepared.bound_handoff.session,
    idempotency_key: prepared.bound_handoff.idempotency_key,
  }, overrides || {});
}

test('v2 absence leaves legacy behavior untouched', function () {
  const result = runtime.sequenceNext();
  assert.equal(result.handled, false);
  assert.equal(result.status, 'legacy');
});

test('representation and measured gap are gates before framework selection', function () {
  const noRepresentation = runtime.sequenceNext(input({ representation: null }), { catalog: catalog([]) });
  assert.equal(noRepresentation.findings[0].code, 'REPRESENTATION_REQUIRED');
  const noGap = runtime.sequenceNext(input({ measured_gap: null }), { catalog: catalog([]) });
  assert.equal(noGap.findings[0].code, 'GAP_NOT_ESTABLISHED');
  const unsourced = runtime.sequenceNext(input({ measured_gap: { statement: 'Nine points below target', current: 61, target: 70 } }), { catalog: catalog([]) });
  assert.equal(unsourced.findings[0].code, 'GAP_SOURCE_REQUIRED');
});

test('default output is one plain-language next hire, not a framework dump', function () {
  const c = contract('test/review', 'decision_review', ['system_map']);
  const result = runtime.sequenceNext(input(), { catalog: catalog([c]) });
  assert.equal(result.status, 'recommendation');
  assert.equal(result.recommendation.contract_ref, 'test/review@1.0.0');
  assert.equal(result.recommendation.requires_approval, true);
  assert.match(result.recommendation.rationale, /available system_map work/);
  assert.equal(Object.prototype.hasOwnProperty.call(result, 'candidates'), false);
});

test('a true equal-fit ambiguity becomes a bounded human gate', function () {
  const contracts = ['d', 'b', 'a', 'c'].map(function (id) { return contract('test/' + id, 'decision_review', ['system_map']); });
  const result = runtime.sequenceNext(input(), { catalog: catalog(contracts) });
  assert.equal(result.status, 'needs_decision');
  assert.equal(result.decision_gate.requires_human_choice, true);
  assert.equal(result.decision_gate.options.length, 3);
  assert.deepEqual(result.decision_gate.options.map(function (x) { return x.contract_ref; }), [
    'test/a@1.0.0', 'test/b@1.0.0', 'test/c@1.0.0',
  ]);
});

test('no approved local fit is unresolved and requests framework search without auto-run', function () {
  const proposed = contract('test/proposed', 'decision_review', ['system_map'], { status: 'proposed' });
  const result = runtime.sequenceNext(input(), { catalog: catalog([proposed]) });
  assert.equal(result.status, 'unresolved');
  assert.equal(result.recommendation, null);
  assert.equal(result.capability_requests[0].kind, 'framework_search');
  assert.equal(result.capability_requests[0].auto_run, false);
  assert.equal(result.findings[0].code, 'NO_APPROVED_CONTRACT_FIT');
});

test('proposed contracts require an explicit pilot opt-in and still cannot materialize', function () {
  const proposed = contract('test/proposed', 'decision_review', ['system_map'], { status: 'proposed' });
  const defaultResult = runtime.sequenceNext(input(), { catalog: catalog([proposed]) });
  assert.equal(defaultResult.status, 'unresolved');
  const pilot = runtime.sequenceNext(input(), { catalog: catalog([proposed]), include_proposed: true });
  assert.equal(pilot.status, 'review_only');
  assert.equal(pilot.recommendation.contract_ref, 'test/proposed@1.0.0');
  assert.equal(pilot.recommendation.pilot_status, 'proposed_contract');
  const approval = { approved: true, approval_ref: 'pilot-approval', contract_ref: 'test/proposed@1.0.0' };
  assert.equal(runtime.materializeApprovedSelection(pilot, approval, {
    catalog: catalog([proposed]), adapters: { adapters: [] }, session: 'test-session', idempotency_registry: new Map(),
  }).findings[0].code, 'PROPOSED_REVIEW_ONLY');
});

test('research is hired only when the selected contract needs missing evidence', function () {
  const c = contract('test/review', 'decision_review', ['system_map'], {
    capability_slots: [{ id: 'research-gap', kind: 'research', trigger: 'missing_evidence', required_input: ['gap claim'], produces: ['inspected evidence'] }],
  });
  const noResearch = runtime.sequenceNext(input(), { catalog: catalog([c]) });
  assert.equal(noResearch.status, 'recommendation');
  const needsResearch = runtime.sequenceNext(input({ evidence_available: false }), { catalog: catalog([c]) });
  assert.equal(needsResearch.status, 'needs_capability');
  assert.equal(needsResearch.capability_requests[0].kind, 'research');
  assert.equal(needsResearch.capability_requests[0].auto_run, false);
});

test('a declared research slot is matched by capability kind even when its trigger is prose', function () {
  const c = contract('test/review', 'decision_review', ['system_map'], {
    capability_slots: [{ id: 'research-gap', kind: 'research', trigger: 'When the worksheet has claims but no inspected support', required_input: ['claim'], produces: ['inspected evidence'] }],
  });
  const result = runtime.sequenceNext(input({ evidence_status: 'missing' }), { catalog: catalog([c]) });
  assert.equal(result.status, 'needs_capability');
  assert.equal(result.capability_requests[0].slot_id, 'research-gap');
});

test('every shipped adapter is an exact contract pin and a real resolver output', function () {
  const catalog = runtime.loadCatalog();
  const adapters = runtime.loadAdapters();
  assert.deepEqual(adapters.findings, []);
  adapters.adapters.forEach(function (adapter) {
    assert.equal(adapter.contract_refs.length, 1);
    const shipped = runtime.getContract(catalog, adapter.contract_refs[0]);
    assert.ok(shipped, adapter.contract_refs[0]);
    assert.equal(adapter.profile_id, shipped.profile);
    assert.equal(adapter.profile_version, shipped.version);
    assert.ok(resolver.resolveFrameworkName(shipped.framework).commands.includes(adapter.surface), adapter.surface);
  });
  const combining = runtime.getContract(catalog, 'pws/combining-tools@0.1.0');
  assert.ok(combining);
  assert.deepEqual(resolver.resolveFrameworkName(combining.framework).commands, []);
  assert.equal(adapters.adapters.some(function (adapter) {
    return adapter.contract_refs.includes('pws/combining-tools@0.1.0');
  }), false);
});

test('an existing artifact needs a server receipt bound to its exact digest', function () {
  const c = contract('test/review', 'decision_review', ['system_map']);
  const unreviewed = runtime.sequenceNext(input({
    available_artifacts: [{ artifact_type: 'system_map' }, { artifact_type: 'decision_review' }],
  }), { catalog: catalog([c]) });
  assert.equal(unreviewed.status, 'present_unreviewed');

  const spoofed = {
    artifact_type: 'decision_review',
    validation_status: 'pass',
    contract_ref: runtime.contractRef(c),
    validation_receipt_ref: 'validation-receipt-1',
    same_kind: true,
    material_overlap: false,
    material_gap: true,
    order: 'causal',
    semantic_review: semanticReview(),
  };
  const spoofedResult = runtime.sequenceNext(input({
    available_artifacts: [{ artifact_type: 'system_map' }, spoofed],
  }), {
    catalog: catalog([c]),
    validation_receipt_store: new Map(),
  });
  assert.equal(spoofedResult.status, 'present_unreviewed');

  const validated = Object.assign({}, spoofed, { material_gap: false });
  const receipts = new Map([['validation-receipt-1', {
    receipt_id: 'validation-receipt-1',
    validation_status: 'pass',
    contract_ref: runtime.contractRef(c),
    artifact_type: 'decision_review',
    artifact_digest: sequencer.artifactValidationDigest(validated),
  }]]);
  const copiedReceiptSpoof = runtime.sequenceNext(input({
    available_artifacts: [{ artifact_type: 'system_map' }, spoofed],
  }), { catalog: catalog([c]), validation_receipt_store: receipts });
  assert.equal(copiedReceiptSpoof.status, 'present_unreviewed');

  const result = runtime.sequenceNext(input({
    available_artifacts: [{ artifact_type: 'system_map' }, validated],
  }), { catalog: catalog([c]), validation_receipt_store: receipts });
  assert.equal(result.status, 'complete');
  assert.equal(result.stage, 'return');
  assert.match(result.rationale, /no additional framework/);
});

test('materialization waits for approval and uses only resolver-selected commands', function () {
  const c = contract('test/review', 'decision_review', ['system_map']);
  const cat = catalog([c]);
  const selection = withHandoff(runtime.sequenceNext(input(), { catalog: cat }));
  const resolverCommands = resolver.resolveFrameworkName(c.framework).commands;
  const command = resolverCommands[1] || resolverCommands[0];
  assert.ok(command);
  const adapters = {
    adapters: [{
      surface: command,
      sub_mode: 'evidence-review',
      profile_id: c.profile,
      profile_version: c.version,
      contract_refs: ['test/review@1.0.0'],
    }],
    findings: [],
  };
  const options = {
    catalog: cat,
    adapters: adapters,
    session: 'test-session',
    approval_verifier: function () { return true; },
    idempotency_registry: new Map(),
  };
  const prepared = runtime.prepareMaterialization(selection, options);
  assert.equal(prepared.status, 'approval_pending');
  let run = runtime.materializeApprovedSelection(selection, null, options);
  assert.equal(run.findings[0].code, 'APPROVAL_REQUIRED');
  run = runtime.materializeApprovedSelection(selection, approvalFor(prepared, {
    contract_ref: 'test/other@1.0.0',
  }), options);
  assert.equal(run.findings[0].code, 'STALE_APPROVAL');
  run = runtime.materializeApprovedSelection(selection, approvalFor(prepared), options);
  assert.equal(run.status, 'ready');
  assert.equal(run.workflow[0].command, command);
  assert.ok(resolver.resolveFrameworkName(c.framework).commands.includes(run.workflow[0].command));
  assert.equal(run.adapter.surface, run.workflow[0].command);
});

test('materialization rejects ambiguous or mismatched adapter pins and a pending capability', function () {
  const c = contract('test/review', 'decision_review', ['system_map']);
  const cat = catalog([c]);
  const selection = withHandoff(runtime.sequenceNext(input(), { catalog: cat }));
  const approval = {
    approved: true, approval_ref: 'approval-1', contract_ref: 'test/review@1.0.0',
    handoff_hash: 'unused-before-adapter-validation', session: 'test-session', idempotency_key: 'test-run-1',
  };
  const command = resolver.resolveFrameworkName(c.framework).commands[0];
  const wrong = {
    adapters: [{ surface: '/mos:not-from-resolver', sub_mode: 'x', profile_id: c.profile, profile_version: c.version, contract_refs: ['test/review@1.0.0'] }],
  };
  assert.equal(runtime.materializeApprovedSelection(selection, approval, {
    catalog: cat, adapters: wrong, session: 'test-session', idempotency_registry: new Map(),
  }).findings[0].code, 'ADAPTER_SURFACE_NOT_RESOLVER_OUTPUT');
  const mismatched = {
    adapters: [{ surface: command, sub_mode: 'x', profile_id: 'wrong-profile', profile_version: c.version, contract_refs: ['test/review@1.0.0'] }],
  };
  assert.equal(runtime.materializeApprovedSelection(selection, approval, {
    catalog: cat, adapters: mismatched, session: 'test-session', idempotency_registry: new Map(),
  }).findings[0].code, 'ADAPTER_PROFILE_MISMATCH');
  const exact = { surface: command, sub_mode: 'first', profile_id: c.profile, profile_version: c.version, contract_refs: ['test/review@1.0.0'] };
  const ambiguous = { adapters: [exact, Object.assign({}, exact, { sub_mode: 'second' })] };
  assert.equal(runtime.materializeApprovedSelection(selection, approval, {
    catalog: cat, adapters: ambiguous, session: 'test-session', idempotency_registry: new Map(),
  }).findings[0].code, 'ADAPTER_PIN_AMBIGUOUS');
  const pinnedSelection = Object.assign({}, selection, {
    recommendation: Object.assign({}, selection.recommendation, { sub_mode: 'second' }),
  });
  const trusted = {
    catalog: cat,
    adapters: ambiguous,
    session: 'test-session',
    approval_verifier: function () { return true; },
    idempotency_registry: new Map(),
  };
  const pinnedPrepared = runtime.prepareMaterialization(pinnedSelection, trusted);
  assert.equal(runtime.materializeApprovedSelection(
    pinnedSelection,
    approvalFor(pinnedPrepared),
    trusted
  ).status, 'ready');
  const pending = Object.assign({}, selection, { capability_requests: [runtime.capabilityRequest('research', { reason: 'Need evidence' })] });
  assert.equal(runtime.materializeApprovedSelection(pending, approval, {
    catalog: cat, adapters: wrong, session: 'test-session', idempotency_registry: new Map(),
  }).findings[0].code, 'CAPABILITY_PENDING');
});

test('a preferred equal-fit contract still passes through capability resolution', function () {
  const first = contract('test/first', 'decision_review', ['system_map'], {
    capability_slots: [{ id: 'research-gap', kind: 'research', trigger: 'Missing evidence', required_input: ['claim'], produces: ['evidence'] }],
  });
  const second = contract('test/second', 'decision_review', ['system_map'], {
    capability_slots: [{ id: 'research-gap', kind: 'research', trigger: 'Missing evidence', required_input: ['claim'], produces: ['evidence'] }],
  });
  const result = runtime.sequenceNext(input({ missing_capabilities: ['research'] }), {
    catalog: catalog([first, second]),
    preferred_contract_ref: runtime.contractRef(second),
  });
  assert.equal(result.status, 'needs_capability');
  assert.equal(result.recommendation.contract_ref, runtime.contractRef(second));
  assert.equal(result.capability_requests[0].slot_id, 'research-gap');
  assert.equal(result.machine_audit.tie_breaker.kind, 'declared_preference');
});

test('every shared capability kind resolves generically through a declared stable slot', function () {
  const slots = runtime.ALLOWED_CAPABILITY_KINDS.map(function (kind) {
    return {
      id: kind + '-slot',
      kind: kind,
      trigger: 'The audited input requires ' + kind + '.',
      required_input: ['audited need'],
      produces: ['audited result'],
    };
  });
  const c = contract('test/all-capabilities', 'decision_review', ['system_map'], {
    capability_slots: slots,
  });
  const result = runtime.sequenceNext(input({
    missing_capabilities: runtime.ALLOWED_CAPABILITY_KINDS.slice(),
  }), { catalog: catalog([c]) });
  assert.equal(result.status, 'needs_capability');
  assert.deepEqual(result.capability_requests.map(function (request) { return request.kind; }).sort(),
    runtime.ALLOWED_CAPABILITY_KINDS.slice().sort());
  result.capability_requests.forEach(function (request) {
    assert.equal(request.slot_id, request.kind + '-slot');
    assert.equal(request.auto_run, false);
  });
});

(async function run() {
  let passed = 0;
  let failed = 0;
  for (const entry of cases) {
    try {
      await entry[1]();
      passed += 1;
      console.log('ok ' + entry[0]);
    } catch (error) {
      failed += 1;
      console.error('FAIL ' + entry[0] + ': ' + error.stack);
    }
  }
  console.log('framework sequencer v2: ' + passed + ' passed, ' + failed + ' failed');
  if (failed > 0) process.exitCode = 1;
}());
