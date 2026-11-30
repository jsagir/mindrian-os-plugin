'use strict';

const assert = require('node:assert/strict');

const runtime = require('../lib/core/framework-contract/index.cjs');
const materialization = require('../lib/core/framework-contract/materialize.cjs');

const cases = [];
function test(name, fn) { cases.push([name, fn]); }
function clone(value) { return JSON.parse(JSON.stringify(value)); }

function contract(id, overrides) {
  return Object.assign({
    schema_version: '2.0',
    id: id,
    version: '1.0.0',
    title: 'Review supporting reasons',
    framework: 'Six Thinking Hats',
    profile: 'pws-mece-partition',
    status: 'approved',
    authority: {
      kind: 'methodology-source',
      commit: '222aa196f8260d3e55121b867a3714360ef88ecc',
      path: 'chapters/test.md',
      source_status: 'source-backed',
      strength: 'relative-methodology-authority',
    },
    ratification: {
      reviewer: 'Test methodology owner',
      date: '2026-11-30',
      source_ref: 'test-ratification',
      status: 'ratified',
    },
    accepts: ['domain.representation'],
    produces: ['argument.partition.mece'],
    steps: [{
      id: 'review',
      title: 'Review the reasons',
      input: ['domain.representation'],
      output: ['argument.partition.mece'],
      completion: 'The reasons have one basis, no material overlap, and no material gap.',
    }],
    controls: [{
      id: 'coverage',
      rule: 'Material coverage is explicit.',
      failure_code: 'MATERIAL_GAP',
    }],
    evidence_rules: { source: 'Preserve the source attached to each reason.' },
    capability_slots: [],
    completion: {
      complete_when: ['The partition has no material overlap or gap.'],
      partial_when: ['A material question remains unresolved.'],
      must_return: ['status', 'argument.partition.mece'],
    },
  }, overrides || {});
}

function semanticReview(controlIds) {
  return {
    reviewer: 'Test semantic reviewer',
    date: '2026-11-30',
    control_results: controlIds.map(function (controlId) {
      return { control_id: controlId, status: 'pass', rationale: 'The fixture explicitly demonstrates this control.' };
    }),
  };
}

function meceArtifact() {
  return {
    same_kind: true,
    material_overlap: false,
    material_gap: false,
    order: 'causal',
    semantic_review: semanticReview(['single-basis', 'material-exclusivity', 'material-coverage']),
  };
}

function measuredGap(overrides) {
  return Object.assign({
    statement: 'Completion is nine percentage points below target.',
    current: '61',
    target: '70',
    evidence_refs: ['metric-1'],
    measure: 'onboarding completion rate',
    unit: 'percentage points',
    population: 'comparison cohort',
    time_period: 'four comparative weeks',
  }, overrides || {});
}

function sequenceInput(overrides) {
  return Object.assign({
    representation: { artifact_type: 'domain.representation' },
    measured_gap: measuredGap(),
    missing_artifact: 'argument.partition.mece',
    available_artifacts: [{ artifact_type: 'domain.representation' }],
    return_to_use_case: { decision: 'Whether to continue the rollout' },
  }, overrides || {});
}

function catalog(contracts) { return { contracts: contracts, findings: [] }; }

function resolverStub(command) {
  const calls = [];
  return {
    calls: calls,
    resolveFrameworkName: function () { return { commands: [command] }; },
    composeWorkflow: function (commands) {
      calls.push(commands.slice());
      return commands.map(function (item) {
        return { command: item, unresolved: false, params: {}, source: 'test-resolver' };
      });
    },
  };
}

function adapterFor(c, command) {
  return {
    adapters: [{
      surface: command,
      sub_mode: 'contract-review',
      profile_id: c.profile,
      profile_version: c.version,
      contract_refs: [runtime.contractRef(c)],
    }],
    findings: [],
  };
}

function selectionFor(c, command, overrides) {
  const base = {
    recommendation: {
      contract_ref: runtime.contractRef(c),
      surface: command,
      sub_mode: 'contract-review',
    },
    capability_requests: [],
    handoff: {
      contract_input: Object.assign({ artifact_type: 'domain.representation' }, meceArtifact()),
      expected_return: { decision: 'Whether to continue the rollout' },
      capability_plan: { version: '1.0.0', grants: [] },
      session: 'trusted-session',
      idempotency_key: 'run-1',
      custody: {
        evidence: [{ id: 'e1', source_status: 'inspected' }],
        assumptions: [],
        unknowns: [],
        counterevidence: [],
      },
    },
  };
  const extra = overrides || {};
  if (extra.recommendation) Object.assign(base.recommendation, extra.recommendation);
  if (extra.handoff) Object.assign(base.handoff, extra.handoff);
  return base;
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

function validBuild() {
  return {
    problem_well_defined: true,
    completed_moves: [
      'select-first-segment',
      'map-job-pains-gains',
      'name-alternatives',
      'write-reason-to-buy',
      'test-with-buyers',
    ],
    segment: 'Independent clinics',
    job: 'Reduce missed appointments',
    pains: [{ text: 'Idle staff time', status: 'heard' }],
    gains: [{ text: 'Predictable utilization', status: 'assumed' }],
    alternatives: ['Existing reminder service', 'Do nothing'],
    one_breath_reason: 'Act earlier on appointments at risk.',
    buyer_conversations: [
      { id: 'b1', evidence_ref: 'buyer-1', date: '2026-11-29', segment: 'Independent clinics', results: 'Missed appointments create idle staff time.' },
      { id: 'b2', evidence_ref: 'buyer-2', date: '2026-11-30', segment: 'Independent clinics', results: 'Earlier intervention is preferred.' },
    ],
    revision: { what_changed: 'Narrowed the promise.', evidence_ref: 'buyer-2' },
  };
}

function dimension(verdict) {
  return { verdict: verdict, evidence: ['e1'], assumptions: [] };
}

function validScreen() {
  return {
    problem_well_defined: true,
    proposition: 'Act earlier on appointments at risk.',
    dimensions: {
      real: dimension('yes'),
      win: Object.assign(dimension('yes'), {
        required_resources: ['staff'],
        obtainable_resources: ['staff'],
        alternatives: ['vendor'],
        risks: ['adoption'],
        risk_responses: ['pilot'],
      }),
      worth: Object.assign(dimension('yes'), {
        expected_return: '10%',
        basis: 'pilot',
        costs: '100',
        time: 'one month',
        opportunity_cost: 'other rollout',
      }),
    },
    verdict: 'go_ahead',
    weakest_answer: 'Worth',
  };
}

test('closed schema validates controls, step arrays, completion, and capability kinds', function () {
  const malformed = contract('test/schema');
  malformed.controls = [{ id: 'x', rule: '', failure_code: 'X', extra: true }];
  malformed.steps[0].input = 'domain.representation';
  malformed.capability_slots = [{
    id: 'browser',
    kind: 'browser',
    trigger: 'Any prose',
    required_input: 'brief',
    produces: ['page'],
  }];
  malformed.completion = { complete_when: 'done', partial_when: [], must_return: ['status'] };
  const findings = runtime.validateContract(malformed);
  const codes = findings.map(function (item) { return item.code; });
  assert.ok(codes.includes('CONTRACT_UNKNOWN_FIELD'));
  assert.ok(codes.includes('CONTRACT_FIELD_REQUIRED'));
  assert.ok(codes.includes('CONTRACT_FIELD_TYPE'));
  assert.ok(codes.includes('CONTRACT_CAPABILITY_KIND_INVALID'));
});

test('capability needs use stable slot IDs and reject same-kind ambiguity', function () {
  const c = contract('test/capability', {
    capability_slots: [
      { id: 'first-research', kind: 'research', trigger: 'First prose rule', required_input: ['claim'], produces: ['evidence'] },
      { id: 'second-research', kind: 'research', trigger: 'Second prose rule', required_input: ['claim'], produces: ['evidence'] },
    ],
  });
  const ambiguous = runtime.requestsForNeeds(c, [{ kind: 'research', reason: 'Need support.' }], runtime.contractRef(c));
  assert.equal(ambiguous.requests.length, 0);
  assert.equal(ambiguous.ambiguous[0].resolution_code, 'CAPABILITY_SLOT_AMBIGUOUS');
  const exact = runtime.requestsForNeeds(c, [{
    kind: 'research', slot_id: 'second-research', reason: 'Need support.',
  }], runtime.contractRef(c));
  assert.equal(exact.requests[0].slot_id, 'second-research');
  assert.equal(exact.requests[0].auto_run, false);
});

test('numeric strings trigger the full quantitative gap contract while evidenced qualitative gaps pass', function () {
  assert.equal(runtime.gapState(measuredGap({ evidence_refs: [] })).code, 'GAP_SOURCE_REQUIRED');
  assert.equal(runtime.gapState(measuredGap({ measure: undefined })).code, 'GAP_MEASURE_REQUIRED');
  assert.equal(runtime.gapState(measuredGap({ unit: undefined })).code, 'GAP_UNIT_REQUIRED');
  assert.equal(runtime.gapState(measuredGap({ population: undefined })).code, 'GAP_POPULATION_REQUIRED');
  assert.equal(runtime.gapState(measuredGap({ time_period: undefined })).code, 'GAP_TIME_PERIOD_REQUIRED');
  assert.equal(runtime.gapState(measuredGap()).valid, true);
  assert.deepEqual(runtime.gapState({
    statement: 'Operators report recurring rework.',
    evidence_refs: ['interview-1'],
  }), { valid: true, quantitative: false });
});

test('equal-fit audit is complete while the human gate stays at three choices', function () {
  const contracts = ['d', 'b', 'a', 'c'].map(function (id) {
    return contract('test/' + id, { title: 'Method ' + id.toUpperCase() });
  });
  const result = runtime.sequenceNext(sequenceInput(), { catalog: catalog(contracts) });
  assert.equal(result.status, 'needs_decision');
  assert.equal(result.decision_gate.options.length, 3);
  assert.equal(result.decision_gate.omitted_count, 1);
  assert.equal(result.machine_audit.equal_fit_candidates.length, 4);
  assert.equal(result.machine_audit.display_order_only, 'title_then_contract_ref');
});

test('presenter keeps machine vocabulary out of navigator copy and labels every shipped artifact type', function () {
  const contracts = ['a', 'b'].map(function (id) { return contract('test/' + id); });
  const input = sequenceInput();
  const result = runtime.sequenceNext(input, { catalog: catalog(contracts) });
  const presented = runtime.presentFrameworkResult(result, { input: input });
  const navigator = JSON.stringify(presented.navigator);
  assert.equal(navigator.includes('argument.partition.mece'), false);
  assert.equal(navigator.includes('domain.representation'), false);
  assert.equal(navigator.includes('contract_ref'), false);
  assert.equal(presented.gate.choices.length, 2);

  const shipped = runtime.loadCatalog();
  const types = new Set();
  shipped.contracts.forEach(function (item) {
    item.accepts.concat(item.produces).forEach(function (type) { types.add(type); });
  });
  types.forEach(function (type) {
    const label = runtime.artifactLabel(type);
    assert.equal(label.includes('.'), false, type + ' leaked as ' + label);
    assert.equal(label.includes('_'), false, type + ' leaked as ' + label);
  });
  assert.equal(runtime.artifactLabel('argument.partition.mece'), 'reviewed supporting reasons');
  assert.equal(runtime.artifactLabel('system.causal_loop_map'), 'map of feedback loops');
});

test('direct named-contract review bypasses sequencing gates but remains read-only and approval-gated', function () {
  const approved = contract('test/direct');
  const reviewed = runtime.reviewDirectApplication({
    contract_ref: runtime.contractRef(approved),
    artifact: meceArtifact(),
  }, { catalog: catalog([approved]) });
  assert.equal(reviewed.status, 'reviewed');
  assert.equal(reviewed.read_only, true);
  assert.equal(reviewed.requires_approval, true);
  assert.equal(reviewed.materializable, true);
  assert.equal(Object.prototype.hasOwnProperty.call(reviewed.recommendation.contract_input, 'representation'), false);
  const card = runtime.presentFrameworkResult(reviewed);
  assert.equal(card.state, 'reviewed');
  assert.equal(card.gate.kind, 'approval');

  const proposed = contract('test/proposed', {
    status: 'proposed',
    authority: {
      kind: 'methodology-source',
      commit: '222aa196f8260d3e55121b867a3714360ef88ecc',
      path: 'chapters/test.md',
      source_status: 'owner-review-draft',
      strength: 'ai-derived',
    },
  });
  const pilot = runtime.reviewDirectApplication({
    contract_ref: runtime.contractRef(proposed),
    artifact: meceArtifact(),
    include_proposed: true,
    review_context: 'pilot',
  }, { catalog: catalog([proposed]) });
  assert.equal(pilot.status, 'proposed_review_only');
  assert.equal(pilot.materializable, false);
  assert.equal(runtime.presentFrameworkResult(pilot).gate.execution_allowed, false);
});

test('proposed contracts are review-only and never materialize', function () {
  const proposed = contract('test/proposed-materialize', {
    status: 'proposed',
    authority: {
      kind: 'methodology-source',
      commit: '222aa196f8260d3e55121b867a3714360ef88ecc',
      path: 'chapters/test.md',
      source_status: 'owner-review-draft',
      strength: 'ai-derived',
    },
  });
  const defaultAudit = runtime.auditArtifact(proposed, meceArtifact());
  assert.equal(defaultAudit.status, 'fail');
  assert.equal(defaultAudit.findings[0].code, 'PROPOSED_REVIEW_ONLY');
  const pilotAudit = runtime.auditArtifact(proposed, meceArtifact(), {
    allow_proposed_review: true,
    review_context: 'fixture',
  });
  assert.equal(pilotAudit.status, 'pass');
  assert.equal(pilotAudit.materializable, false);
  const selection = selectionFor(proposed, '/mos:test');
  const run = runtime.materializeApprovedSelection(selection, {}, {
    catalog: catalog([proposed]),
    adapters: adapterFor(proposed, '/mos:test'),
    resolver: resolverStub('/mos:test'),
    session: 'trusted-session',
    idempotency_registry: new Map(),
  });
  assert.equal(run.findings[0].code, 'PROPOSED_REVIEW_ONLY');
});

test('approval binds normalized input, return, plan, adapter, identity, and idempotency', function () {
  const c = contract('test/materialize');
  const command = '/mos:test-contract';
  const resolver = resolverStub(command);
  const options = {
    catalog: catalog([c]),
    adapters: adapterFor(c, command),
    resolver: resolver,
    session: 'trusted-session',
    approval_verifier: function () { return true; },
    idempotency_registry: new Map(),
  };
  const selection = selectionFor(c, command);
  const prepared = runtime.prepareMaterialization(selection, options);
  assert.equal(prepared.status, 'approval_pending');
  const reordered = selectionFor(c, command, {
    handoff: {
      contract_input: Object.assign({ artifact_type: 'domain.representation' }, meceArtifact()),
    },
  });
  assert.equal(runtime.prepareMaterialization(reordered, options).handoff_hash, prepared.handoff_hash);

  const approval = approvalFor(prepared);
  const ready = runtime.materializeApprovedSelection(selection, approval, options);
  assert.equal(ready.status, 'ready');
  assert.equal(resolver.calls.length, 1);
  const reused = runtime.materializeApprovedSelection(selection, approval, options);
  assert.equal(reused.status, 'ready');
  assert.equal(reused.reused, true);
  assert.equal(resolver.calls.length, 1);
  let executionCount = 0;
  const claimed = materialization.claimExecutionReceipt(ready, options);
  assert.equal(claimed.status, 'claimed');
  const concurrent = materialization.claimExecutionReceipt(reused, options);
  assert.equal(concurrent.status, 'blocked');
  assert.equal(concurrent.error.findings[0].code, 'IDEMPOTENT_EXECUTION_IN_PROGRESS');
  executionCount += 1;
  const firstReceipt = {
    ok: true,
    execution_boundary: 'host_dispatch_only',
    provider_output_audited: false,
  };
  const stored = materialization.completeExecutionReceipt(ready, firstReceipt, options);
  assert.equal(stored.status, 'stored');
  const replayedReceipt = materialization.claimExecutionReceipt(reused, options);
  assert.equal(replayedReceipt.status, 'reused');
  assert.deepEqual(replayedReceipt.receipt, firstReceipt);
  assert.equal(executionCount, 1);
  assert.equal(resolver.calls.length, 1);
  const step = ready.workflow[0];
  assert.equal(step.contract_ref, runtime.contractRef(c));
  assert.equal(step.contract_profile, c.profile);
  assert.deepEqual(step.contract_input, selection.handoff.contract_input);
  assert.deepEqual(step.expected_return, selection.handoff.expected_return);
  assert.deepEqual(step.capability_grants, []);
  assert.equal(step.approval_ref, 'approval-1');
  assert.deepEqual(step.custody, selection.handoff.custody);

  const changedReturn = selectionFor(c, command, {
    handoff: { expected_return: { decision: 'A changed decision' } },
  });
  assert.equal(runtime.materializeApprovedSelection(changedReturn, approval, options).findings[0].code, 'IDEMPOTENCY_CONFLICT');
  const changedPlan = selectionFor(c, command, {
    handoff: { capability_plan: { version: '2.0.0', grants: [] } },
  });
  assert.equal(runtime.materializeApprovedSelection(changedPlan, approval, options).findings[0].code, 'IDEMPOTENCY_CONFLICT');
  assert.equal(runtime.materializeApprovedSelection(
    selection,
    approvalFor(prepared, { idempotency_key: 'other' }),
    options
  ).findings[0].code, 'IDEMPOTENCY_CONFLICT');

  const wrongSession = runtime.prepareMaterialization(selection, Object.assign({}, options, { session: 'other-session' }));
  assert.equal(wrongSession.findings[0].code, 'SESSION_MISMATCH');
  const nonJson = selectionFor(c, command, { handoff: { contract_input: { bad: undefined } } });
  assert.equal(runtime.prepareMaterialization(nonJson, Object.assign({}, options, {
    idempotency_registry: new Map(),
  })).findings[0].code, 'HANDOFF_JSON_INVALID');

  const registry = new Map();
  const registered = Object.assign({}, options, { idempotency_registry: registry });
  assert.equal(runtime.materializeApprovedSelection(selection, approval, registered).status, 'ready');
  const changedPrepared = runtime.prepareMaterialization(changedReturn, registered);
  assert.equal(changedPrepared.findings[0].code, 'IDEMPOTENCY_CONFLICT');
  assert.equal(runtime.materializeApprovedSelection(selection, approval, Object.assign({}, options, {
    idempotency_registry: null,
  })).findings[0].code, 'IDEMPOTENCY_REGISTRY_REQUIRED');
});

test('dangerous own keys stay data, inherited profile fields do not pass, and replay binds them', function () {
  function dangerousPayload(marker) {
    const payload = { constructor: { prototype: { flag: 'a' } } };
    Object.defineProperty(payload, '__proto__', {
      value: { marker: marker },
      enumerable: true,
      configurable: true,
      writable: true,
    });
    return { payload: payload };
  }
  const firstDangerous = dangerousPayload('first');
  const secondDangerous = dangerousPayload('second');
  assert.notEqual(
    runtime.canonicalHandoffHash(firstDangerous),
    runtime.canonicalHandoffHash(secondDangerous),
    'an own __proto__ payload must participate in the canonical digest'
  );

  const c = contract('test/prototype-hardening');
  const command = '/mos:prototype-hardening';
  const baseOptions = {
    catalog: catalog([c]),
    adapters: adapterFor(c, command),
    resolver: resolverStub(command),
    session: 'trusted-session',
  };
  const inheritedOnly = selectionFor(c, command);
  inheritedOnly.handoff.contract_input = { artifact_type: 'domain.representation' };
  Object.defineProperty(inheritedOnly.handoff.contract_input, '__proto__', {
    value: meceArtifact(),
    enumerable: true,
    configurable: true,
    writable: true,
  });
  const inheritedResult = runtime.prepareMaterialization(inheritedOnly, Object.assign({}, baseOptions, {
    idempotency_registry: new Map(),
  }));
  assert.equal(inheritedResult.status, 'fail');
  assert.equal(inheritedResult.findings[0].code, 'CONTRACT_INPUT_AUDIT_FAILED');

  function markedSelection(marker) {
    const selection = selectionFor(c, command);
    Object.defineProperty(selection.handoff.contract_input, '__proto__', {
      value: { marker: marker },
      enumerable: true,
      configurable: true,
      writable: true,
    });
    return selection;
  }
  const replayOptions = Object.assign({}, baseOptions, { idempotency_registry: new Map() });
  const first = runtime.prepareMaterialization(markedSelection('first'), replayOptions);
  assert.equal(first.status, 'approval_pending');
  const conflict = runtime.prepareMaterialization(markedSelection('second'), replayOptions);
  assert.equal(conflict.status, 'fail');
  assert.equal(conflict.findings[0].code, 'IDEMPOTENCY_CONFLICT');
});

test('custody rejects every non-object record and invalid evidence cannot suppress research', function () {
  const custodyFindings = runtime.validateCustody({ custody: {
    evidence: [
      'primitive',
      null,
      [],
      { id: 'e-valid', source_status: 'inspected' },
      { id: 'e-no-status' },
    ],
    assumptions: [42],
    unknowns: [false],
    counterevidence: [{ id: 'c-valid', verification_status: 'unverified' }],
  } });
  assert.equal(custodyFindings.filter(function (item) {
    return item.code === 'CUSTODY_RECORD_INVALID';
  }).length, 5);
  assert.ok(custodyFindings.some(function (item) {
    return item.code === 'CUSTODY_EVIDENCE_STATUS_REQUIRED';
  }));

  const systemsArtifact = {
    problem_type: 'systems',
    behavior_over_time: 'Rework recurs each week.',
    custody: { evidence: ['primitive'], assumptions: [], unknowns: [], counterevidence: [] },
    boundary: { included: 'Onboarding', excluded: 'Acquisition' },
    causal_story: 'Delay increases rework, which creates more delay.',
    loops: [
      { kind: 'R', variables: ['delay', 'rework', 'delay'] },
      { kind: 'B', variables: ['rework', 'review', 'rework'] },
    ],
  };
  const profile = runtime.validateProfile('pws-systems-map', systemsArtifact);
  assert.equal(profile.needs.length, 1);
  assert.equal(profile.needs[0].kind, 'research');

  const c = contract('test/primitive-custody');
  const command = '/mos:primitive-custody';
  const selection = selectionFor(c, command);
  selection.handoff.custody.evidence = ['primitive'];
  const rejected = runtime.prepareMaterialization(selection, {
    catalog: catalog([c]),
    adapters: adapterFor(c, command),
    resolver: resolverStub(command),
    session: 'trusted-session',
    idempotency_registry: new Map(),
  });
  assert.equal(rejected.status, 'fail');
  assert.equal(rejected.findings[0].code, 'CUSTODY_RECORD_INVALID');
});

test('custody protects epistemic status, evidence identity, verification, and confidence', function () {
  const before = {
    evidence: [{
      id: 'e1',
      claim_status: 'open',
      epistemic_status: 'evidence',
      verification_status: 'inspected',
      evidence_base_id: 'study-1',
      confidence: 'low',
      text: 'Observed result',
    }],
  };
  const carried = runtime.preserveCustody(before, { evidence: [
    { id: 'e1' },
    { id: 'e2', source_status: 'inspected', text: 'Independent corroboration' },
  ] });
  assert.equal(carried.custody.evidence[0].evidence_base_id, 'study-1');
  assert.equal(carried.custody.evidence[0].confidence, 'low');
  carried.custody.evidence[0].confidence = 'high';
  assert.ok(runtime.compareCustody(before, carried).some(function (item) {
    return item.code === 'CUSTODY_CONFIDENCE_CHANGED';
  }));
  carried.custody.evidence[0].transitions = [{
    item_id: 'e1',
    field: 'confidence',
    from: 'low',
    to: 'high',
    reason: 'A second independent measurement corroborated the result.',
    date: '2026-11-30',
    evidence_ref: 'e2',
  }];
  assert.equal(runtime.compareCustody(before, carried).some(function (item) {
    return item.code === 'CUSTODY_CONFIDENCE_CHANGED';
  }), false);
  const changedBase = runtime.preserveCustody(before, {});
  changedBase.custody.evidence[0].evidence_base_id = 'study-2';
  assert.ok(runtime.compareCustody(before, changedBase).some(function (item) {
    return item.code === 'CUSTODY_EVIDENCE_BASE_ID_CHANGED';
  }));
});

test('value Build and Screen enforce separate controls and stable capability slots', function () {
  assert.deepEqual(runtime.validateProfile('pws-value-proposition-build', validBuild()), {
    findings: [],
    needs: [],
  });
  const missingBuyerWork = validBuild();
  missingBuyerWork.buyer_conversations = [{ id: 'b1', evidence_ref: 'buyer-1' }];
  const buildNeed = runtime.validateProfile('pws-value-proposition-build', missingBuyerWork);
  assert.equal(buildNeed.needs[0].kind, 'fieldwork');
  assert.equal(buildNeed.needs[0].slot_id, 'buyer-fieldwork');
  const missingAlternatives = validBuild();
  missingAlternatives.alternatives = [];
  const searchNeed = runtime.validateProfile('pws-value-proposition-build', missingAlternatives);
  assert.equal(searchNeed.needs[0].slot_id, 'alternative-search');

  assert.deepEqual(runtime.validateProfile('pws-value-proposition-screen', validScreen()), {
    findings: [],
    needs: [],
  });
  const unresolved = validScreen();
  unresolved.dimensions.real = {
    verdict: 'unresolved',
    evidence: [],
    assumptions: [],
    execution_mode: 'fieldwork',
  };
  unresolved.verdict = 'rethink';
  unresolved.weakest_answer = 'Real';
  unresolved.return_target = { gate: 'real', artifact: 'buyer evidence' };
  const screenNeed = runtime.validateProfile('pws-value-proposition-screen', unresolved);
  assert.equal(screenNeed.needs[0].kind, 'fieldwork');
  assert.equal(screenNeed.needs[0].slot_id, 'screen-fieldwork');
  const averaged = validScreen();
  averaged.aggregate_method = 'average';
  assert.ok(runtime.validateProfile('pws-value-proposition-screen', averaged).findings.some(function (item) {
    return item.code === 'DEFINITE_NO_CANNOT_BE_AVERAGED';
  }));
});

test('approved authority uses exact enums, ratification, and a registered profile', function () {
  const suffix = contract('test/authority-suffix');
  suffix.authority.source_status = 'source-backed-approved';
  assert.ok(runtime.validateContract(suffix).some(function (item) {
    return item.code === 'CONTRACT_SOURCE_STATUS_INVALID';
  }));
  const inventedKind = contract('test/authority-kind');
  inventedKind.authority.kind = 'methodology-source-approved';
  assert.ok(runtime.validateContract(inventedKind).some(function (item) {
    return item.code === 'CONTRACT_AUTHORITY_KIND_INVALID';
  }));
  const noRatification = contract('test/no-ratification');
  delete noRatification.ratification;
  assert.ok(runtime.validateContract(noRatification).some(function (item) {
    return item.code === 'CONTRACT_RATIFICATION_REQUIRED';
  }));
  const unknownProfile = contract('test/unknown-profile', { profile: 'invented-profile' });
  assert.ok(runtime.validateContract(unknownProfile).some(function (item) {
    return item.code === 'CONTRACT_PROFILE_UNREGISTERED';
  }));
});

test('semantic profiles reject self-certified structure and incomplete field evidence', function () {
  const bareMece = { same_kind: true, material_overlap: false, material_gap: false, order: 'causal' };
  assert.ok(runtime.validateProfile('mece', bareMece).findings.some(function (item) {
    return item.code === 'SEMANTIC_REVIEW_REQUIRED';
  }));
  const incompleteSystem = {
    problem_type: 'systems',
    behavior_over_time: 'The pattern recurs.',
    evidence: [{ id: 'e1' }],
    boundary: { included: 'team', excluded: 'supplier' },
    causal_story: 'Pressure changes behavior.',
    loops: [],
    loop_limitation: { reason: 'No loop is yet demonstrated.', evidence_gap: 'Direction data', next_step: 'Collect event history.' },
  };
  assert.ok(runtime.validateProfile('pws-systems-map', incompleteSystem).findings.some(function (item) {
    return item.code === 'SYSTEM_MAP_INCOMPLETE';
  }));
  const duplicateConversations = validBuild();
  duplicateConversations.buyer_conversations[1].id = 'b1';
  assert.ok(runtime.validateProfile('pws-value-proposition-build', duplicateConversations).needs.some(function (item) {
    return item.code === 'BUYER_FIELDWORK_REQUIRED';
  }));
  const unsupportedYes = validScreen();
  unsupportedYes.dimensions.real.evidence = [];
  assert.ok(runtime.validateProfile('pws-value-proposition-screen', unsupportedYes).findings.some(function (item) {
    return item.code === 'DIMENSION_EVIDENCE_REQUIRED';
  }));
});

test('materialization requires trusted identity, verified approval, audited input, and valid grants', function () {
  const c = contract('test/fail-closed');
  const command = '/mos:fail-closed';
  const selection = selectionFor(c, command);
  const base = {
    catalog: catalog([c]),
    adapters: adapterFor(c, command),
    resolver: resolverStub(command),
    session: 'trusted-session',
    idempotency_registry: new Map(),
  };
  assert.equal(runtime.prepareMaterialization(selection, Object.assign({}, base, {
    session: undefined,
  })).findings[0].code, 'TRUSTED_IDENTITY_REQUIRED');
  const prepared = runtime.prepareMaterialization(selection, base);
  const approval = approvalFor(prepared);
  assert.equal(runtime.materializeApprovedSelection(selection, approval, base).findings[0].code, 'APPROVAL_VERIFIER_REQUIRED');
  assert.equal(runtime.materializeApprovedSelection(selection, approval, Object.assign({}, base, {
    approval_verifier: function () { return false; },
  })).findings[0].code, 'APPROVAL_VERIFICATION_FAILED');
  assert.equal(runtime.materializeApprovedSelection(selection, approval, Object.assign({}, base, {
    approval_verifier: function () { return Promise.resolve(true); },
  })).findings[0].code, 'APPROVAL_VERIFIER_ASYNC_UNSUPPORTED');

  const storedOptions = Object.assign({}, base, { idempotency_registry: new Map() });
  const storedPrepared = runtime.prepareMaterialization(selection, storedOptions);
  const storedApproval = approvalFor(storedPrepared);
  storedOptions.approval_store = new Map([[
    storedApproval.approval_ref,
    {
      approval_ref: storedApproval.approval_ref,
      contract_ref: storedPrepared.contract_ref,
      handoff_hash: storedPrepared.handoff_hash,
      principal: storedPrepared.bound_handoff.principal,
      session: storedPrepared.bound_handoff.session,
      idempotency_key: storedPrepared.bound_handoff.idempotency_key,
      approved: true,
    },
  ]]);
  assert.equal(runtime.materializeApprovedSelection(selection, storedApproval, storedOptions).status, 'ready');

  const invalidInput = selectionFor(c, command, { handoff: { contract_input: { artifact_type: 'domain.representation' } } });
  assert.equal(runtime.prepareMaterialization(invalidInput, Object.assign({}, base, {
    idempotency_registry: new Map(),
  })).findings[0].code, 'CONTRACT_INPUT_AUDIT_FAILED');

  const withSlot = contract('test/grant', {
    capability_slots: [{ id: 'research-gap', kind: 'research', trigger: 'Audited evidence gap', required_input: ['claim'], produces: ['evidence'] }],
  });
  const grantSelection = selectionFor(withSlot, command, { handoff: {
    capability_plan: { version: '1.0.0', grants: [{
      kind: 'research',
      slot_id: 'research-gap',
      approved: true,
      auto_run: true,
      approval_ref: 'grant-approval',
      audited_need: { code: 'NEEDS_EVIDENCE', path: '$.claim', reason: 'Claim is open.' },
    }] },
  } });
  assert.equal(runtime.prepareMaterialization(grantSelection, {
    catalog: catalog([withSlot]),
    adapters: adapterFor(withSlot, command),
    resolver: resolverStub(command),
    session: 'trusted-session',
    idempotency_registry: new Map(),
  }).findings[0].code, 'CAPABILITY_GRANT_INVALID');
});

test('approval hash binds authority, adapter, audit, and exactly one resolver step', function () {
  const c = contract('test/digests');
  const command = '/mos:digest';
  const selection = selectionFor(c, command);
  function prepare(contractValue, adapterValue, resolverValue, selected) {
    return runtime.prepareMaterialization(selected || selection, {
      catalog: catalog([contractValue]),
      adapters: adapterValue,
      resolver: resolverValue,
      session: 'trusted-session',
      idempotency_registry: new Map(),
    });
  }
  const first = prepare(c, adapterFor(c, command), resolverStub(command));
  ['contract_digest', 'authority_digest', 'adapter_digest', 'resolver_digest', 'audit_digest'].forEach(function (field) {
    assert.match(first.bound_handoff[field], /^[0-9a-f]{64}$/);
  });
  const changedAuthority = clone(c);
  changedAuthority.ratification.source_ref = 'another-ratification-record';
  const authorityPrepared = prepare(changedAuthority, adapterFor(changedAuthority, command), resolverStub(command));
  assert.notEqual(authorityPrepared.handoff_hash, first.handoff_hash);

  const changedAdapter = adapterFor(c, command);
  changedAdapter.adapters[0].sub_mode = 'another-mode';
  const changedSelection = selectionFor(c, command, { recommendation: { sub_mode: 'another-mode' } });
  const adapterPrepared = prepare(c, changedAdapter, resolverStub(command), changedSelection);
  assert.notEqual(adapterPrepared.handoff_hash, first.handoff_hash);

  const changedResolver = resolverStub(command);
  changedResolver.composeWorkflow = function (commands) {
    return [{ command: commands[0], unresolved: false, params: {}, source: 'changed-resolver' }];
  };
  const resolverPrepared = prepare(c, adapterFor(c, command), changedResolver);
  assert.notEqual(resolverPrepared.handoff_hash, first.handoff_hash);

  const multiple = resolverStub(command);
  multiple.composeWorkflow = function () {
    return [
      { command: command, unresolved: false, params: {} },
      { command: command, unresolved: false, params: {} },
    ];
  };
  assert.equal(prepare(c, adapterFor(c, command), multiple).findings[0].code, 'RESOLVER_OUTPUT_MISMATCH');
});

test('custody blocks content and linkage rewrites and ignores global transition claims', function () {
  const before = { evidence: [{
    id: 'e1',
    text: 'Original passage',
    url: 'https://example.test/source',
    source_ref: 'source-1',
    passage: 'Original passage',
    locator: 'p. 3',
    claim_id: 'claim-1',
  }] };
  const after = runtime.preserveCustody(before, {});
  after.custody.evidence[0].text = 'Rewritten passage';
  after.transition_records = [{
    item_id: 'e1', field: 'text', from: 'Original passage', to: 'Rewritten passage',
    reason: 'A global record should not authorize this rewrite.', date: '2026-11-30', evidence_ref: 'e1',
  }];
  assert.ok(runtime.compareCustody(before, after).some(function (item) {
    return item.code === 'CUSTODY_TEXT_CHANGED';
  }));
  assert.equal(runtime.validateCustody({ custody: {
    evidence: [
      { id: 'e1', source_status: 'inspected' },
      { id: 'e1', source_status: 'inspected' },
    ],
    assumptions: [{ text: 'Missing stable identifier' }],
    unknowns: [],
    counterevidence: [],
  } }).length, 2);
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
  console.log('framework contract hardening: ' + passed + ' passed, ' + failed + ' failed');
  if (failed > 0) process.exitCode = 1;
}());
