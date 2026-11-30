'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const runtime = require('../lib/core/framework-contract/index.cjs');

const cases = [];
function test(name, fn) { cases.push([name, fn]); }
function clone(value) { return JSON.parse(JSON.stringify(value)); }

function makeContract(profile, overrides) {
  const base = {
    schema_version: '2.0',
    id: 'test/' + profile,
    version: '1.0.0',
    title: 'Test ' + profile,
    framework: 'Six Thinking Hats',
    profile: profile,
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
    accepts: ['brief'],
    produces: ['review'],
    steps: [{ id: 'review', title: 'Review the worksheet', input: ['brief'], output: ['review'], completion: 'Checks pass' }],
    controls: [],
    evidence_rules: { preserve_source_status: 'Preserve source status across handoffs.' },
    capability_slots: [],
    completion: {
      complete_when: ['Checks pass.'],
      partial_when: ['A required input is missing.'],
      must_return: ['status', 'review'],
    },
  };
  return Object.assign(base, overrides || {});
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

function validBono() {
  const hats = {};
  ['red', 'black', 'yellow', 'green', 'blue'].forEach(function (name) {
    hats[name] = [{ claim_id: 'claim-1', text: name }];
  });
  hats.white = [{ claim_id: 'claim-1', source_ref: 'source-1', text: 'Measured fact' }];
  return {
    artifact_type: 'brief',
    hypothesis: 'If the intervention is used, completion rises in the measured setting.',
    hats: hats,
    verdict: 'supported',
    claims: ['a', 'b', 'c'],
    world_test_assumption: 'The measurement survives a second cohort.',
  };
}

function validKnowns() {
  return {
    variant: 'pws-four-knowledge-states',
    quadrants: {
      known_knowns: [{ text: 'Observed rate', evidence_ref: 's1' }],
      known_unknowns: [{ text: 'Whether seasonality matters' }],
      unknown_unknowns: [{ text: 'External shock' }],
      unknown_knowns: [{ text: 'Operator workaround', plausible_source: 'front-line operators' }],
    },
  };
}

function validSystem() {
  return {
    problem_type: 'systems',
    behavior_over_time: 'Rework rises after each release and then partly recovers.',
    evidence: [{ id: 'e1', source_status: 'inspected' }],
    boundary: { included: 'release to support', excluded: 'supplier manufacturing' },
    causal_story: 'Pressure increases shortcuts, which increase defects and later rework.',
    loops: [
      { id: 'r1', kind: 'R', closed: true, variables: ['pressure', 'shortcuts', 'defects', 'pressure'] },
      { id: 'b1', kind: 'B', closed: true, variables: ['defects', 'review', 'repairs', 'defects'] },
    ],
  };
}

test('schema is closed, versioned, and refuses unsupported approval', function () {
  const valid = makeContract('pws-bono');
  assert.deepEqual(runtime.validateContract(valid), []);
  assert.equal(runtime.contractRef(valid), 'test/pws-bono@1.0.0');
  assert.equal(runtime.isApprovedContract(valid), true);

  const extra = clone(valid);
  extra.command = '/mos:bono';
  assert.ok(runtime.validateContract(extra).some(function (f) { return f.code === 'CONTRACT_UNKNOWN_FIELD'; }));

  const unvalidated = clone(valid);
  unvalidated.authority.source_status = 'unvalidated';
  assert.ok(runtime.validateContract(unvalidated).some(function (f) { return f.code === 'CONTRACT_APPROVAL_UNSUPPORTED'; }));
  assert.equal(runtime.isApprovedContract(unvalidated), false);
});

test('catalog loading is deterministic and rejects duplicate refs', function () {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'framework-contracts-'));
  const a = makeContract('pws-bono', { id: 'test/z' });
  const b = makeContract('pws-knowns-unknowns', { id: 'test/a' });
  fs.writeFileSync(path.join(dir, 'b.json'), JSON.stringify(a));
  fs.writeFileSync(path.join(dir, 'a.json'), JSON.stringify(b));
  let catalog = runtime.loadCatalog({ dir: dir });
  assert.deepEqual(catalog.contracts.map(runtime.contractRef), ['test/a@1.0.0', 'test/z@1.0.0']);
  assert.equal(runtime.getContract(catalog, 'test/a@1.0.0').profile, 'pws-knowns-unknowns');
  fs.writeFileSync(path.join(dir, 'duplicate.json'), JSON.stringify(b));
  catalog = runtime.loadCatalog({ dir: dir });
  assert.ok(catalog.findings.some(function (f) { return f.code === 'CONTRACT_REF_DUPLICATE'; }));
  assert.equal(runtime.getContract(catalog, 'test/a@1.0.0'), null);
  assert.equal(catalog.contracts.length, 1);
  assert.equal(Object.isFrozen(catalog.contracts[0]), true);
  assert.equal(Object.isFrozen(catalog.contracts[0].authority), true);
  catalog.by_ref.set('test/injected@1.0.0', makeContract('pws-bono', { id: 'test/injected' }));
  assert.equal(runtime.getContract(catalog, 'test/injected@1.0.0'), null);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('adapter loading excludes malformed and duplicate rows and freezes accepted rows', function () {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'framework-adapters-'));
  const file = path.join(dir, 'adapters.json');
  const duplicate = {
    surface: '/mos:duplicate', sub_mode: 'review', profile_id: 'pws-mece-partition',
    profile_version: '1.0.0', contract_refs: ['test/mece@1.0.0'],
  };
  const accepted = {
    surface: '/mos:accepted', sub_mode: 'review', profile_id: 'pws-mece-partition',
    profile_version: '1.0.0', contract_refs: ['test/accepted@1.0.0'],
    hooks: ['audit'],
  };
  fs.writeFileSync(file, JSON.stringify({
    schema_version: '2.0',
    adapters: [duplicate, clone(duplicate), accepted, Object.assign({}, accepted, { extra: true })],
  }));
  const loaded = runtime.loadAdapters({ file: file });
  assert.deepEqual(loaded.adapters.map(function (row) { return row.surface; }), ['/mos:accepted']);
  assert.equal(Object.isFrozen(loaded.adapters[0]), true);
  assert.equal(Object.isFrozen(loaded.adapters[0].hooks), true);
  assert.ok(loaded.findings.some(function (item) { return item.code === 'ADAPTER_ROW_DUPLICATE'; }));
  assert.ok(loaded.findings.some(function (item) { return item.code === 'ADAPTER_UNKNOWN_FIELD'; }));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('all eight shipped contract profile IDs resolve to deterministic validators', function () {
  const catalog = runtime.loadCatalog();
  assert.equal(catalog.contracts.length, 8, catalog.findings.map(function (f) { return f.code + ':' + f.path; }).join('\n'));
  catalog.contracts.forEach(function (contract) {
    const review = runtime.validateProfile(contract.profile, {});
    assert.equal(review.findings.some(function (f) { return f.code === 'PROFILE_VALIDATOR_MISSING'; }), false, contract.profile);
  });
});

test('PWS BONO enforces one hypothesis, sourced White facts, and a precise undecided result', function () {
  assert.deepEqual(runtime.validateProfile('pws-bono', validBono()).findings, []);
  const bad = validBono();
  bad.hypotheses = ['one', 'two'];
  delete bad.hypothesis;
  delete bad.hats.white[0].source_ref;
  bad.verdict = 'undecided';
  const codes = runtime.validateProfile('pws-bono', bad).findings.map(function (f) { return f.code; });
  assert.ok(codes.includes('ONE_HYPOTHESIS_REQUIRED'));
  assert.ok(codes.includes('WHITE_SOURCE_OR_RETRACTION_REQUIRED'));
  assert.ok(codes.includes('NAMED_UNKNOWN_REQUIRED'));
});

test('PWS knowns and unknowns preserves its four-state variant and rejects Johari coercion', function () {
  assert.deepEqual(runtime.validateProfile('pws-knowns-unknowns', validKnowns()).findings, []);
  const johari = { variant: 'Johari self/others matrix', quadrants: validKnowns().quadrants };
  assert.equal(runtime.validateProfile('pws-knowns-unknowns', johari).findings[0].code, 'VARIANT_MISMATCH');
  const unsupported = validKnowns();
  delete unsupported.quadrants.known_knowns[0].evidence_ref;
  assert.ok(runtime.validateProfile('pws-knowns-unknowns', unsupported).findings.some(function (f) {
    return f.code === 'KNOWN_REQUIRES_EVIDENCE';
  }));
});

test('PWS systems distinguishes technical stops, closed loops, and evidence capability gaps', function () {
  assert.deepEqual(runtime.validateProfile('pws-systems-map', validSystem()).findings, []);
  assert.deepEqual(runtime.validateProfile('pws-systems-map', { problem_type: 'technical', technical_stop: 'Replace the broken fan.' }).findings, []);
  const contract = makeContract('pws-systems-map', {
    capability_slots: [{ id: 'domain-research', kind: 'research', trigger: 'missing_evidence', required_input: ['behavior claim'], produces: ['inspected evidence'] }],
  });
  const noEvidence = validSystem();
  noEvidence.evidence = [];
  const audit = runtime.auditArtifact(contract, noEvidence);
  assert.equal(audit.status, 'needs_capability');
  assert.equal(audit.capability_requests[0].kind, 'research');
  assert.equal(audit.capability_requests[0].auto_run, false);
  const open = validSystem();
  open.loops = [{ kind: 'R', variables: ['a', 'b', 'c'] }];
  assert.ok(runtime.validateProfile('pws-systems-map', open).findings.some(function (f) { return f.code === 'CLOSED_LOOP_REQUIRED'; }));
});

test('PWS value proposition build and screen do not average away a definite no', function () {
  const build = {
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
    revision: { what_changed: 'Narrowed the promise to at-risk appointments.', evidence_ref: 'buyer-2' },
  };
  assert.deepEqual(runtime.validateProfile('pws-value-proposition-build', build).findings, []);
  const screen = {
    dimensions: { real: 'yes', win: 'no', worth: 'yes' },
    verdict: 'go_ahead',
    aggregate_method: 'average',
    weakest_answer: 'Win',
  };
  assert.ok(runtime.validateProfile('pws-value-proposition-screen', screen).findings.some(function (f) {
    return f.code === 'DEFINITE_NO_CANNOT_BE_AVERAGED';
  }));
  const full = {
    problem_well_defined: true,
    proposition: 'Act earlier on appointments at risk.',
    dimensions: {
      real: { verdict: 'unresolved', evidence: [], assumptions: [], execution_mode: 'fieldwork' },
      win: {
        verdict: 'yes', evidence: ['c1'], assumptions: [], required_resources: ['staff'],
        obtainable_resources: ['staff'], alternatives: ['vendor'], risks: ['adoption'], risk_responses: ['pilot'],
      },
      worth: {
        verdict: 'yes', evidence: ['c2'], assumptions: [], expected_return: '10%', basis: 'pilot',
        costs: '100', time: 'one month', opportunity_cost: 'other rollout',
      },
    },
    verdict: 'rethink',
    weakest_answer: 'Real',
    return_target: { gate: 'real', artifact: 'buyer evidence' },
  };
  assert.equal(runtime.validateProfile('pws-value-proposition-screen', full).needs[0].kind, 'fieldwork');
});

test('pyramid, MECE, and combining tools remain independently auditable', function () {
  const pyramid = {
    semantic_review: semanticReview(['scqa-fit', 'vertical-support', 'mece-custody']),
    question: 'Should we proceed?',
    governing_answer: 'Proceed conditionally.',
    reasons: [{ claim: 'Observed completion was higher.', evidence_ref: 's1' }],
  };
  assert.deepEqual(runtime.validateProfile('pyramid', pyramid).findings, []);
  assert.deepEqual(runtime.validateProfile('mece', {
    same_kind: true,
    material_overlap: false,
    material_gap: false,
    order: 'chronological',
    semantic_review: semanticReview(['single-basis', 'material-exclusivity', 'material-coverage']),
  }).findings, []);
  const combining = {
    semantic_review: semanticReview(['io-fit-not-name-adjacency', 'return-required']),
    representation: { artifact_type: 'system_map' },
    measured_gap: {
      statement: 'Cycle time is 8 days above target.',
      current: 12,
      target: 4,
      evidence_refs: ['s1'],
      measure: 'release cycle time',
      unit: 'days',
      population: 'product releases',
      time_period: 'Q3',
    },
    hire: { contract_ref: 'pws/value-proposition@1.0.0' },
    return_to_use_case: { decision: 'Whether to launch the service' },
  };
  assert.deepEqual(runtime.validateProfile('pws-combining-tools', combining).findings, []);
  const noGap = clone(combining);
  delete noGap.measured_gap;
  assert.ok(runtime.validateProfile('pws-combining-tools', noGap).findings.some(function (f) { return f.code === 'GAP_NOT_ESTABLISHED'; }));
});

test('audit result is exactly pass, fail, or needs_capability', function () {
  const contract = makeContract('pws-bono');
  assert.equal(runtime.auditArtifact(contract, validBono()).status, 'pass');
  const bad = validBono();
  bad.hypotheses = ['a', 'b'];
  delete bad.hypothesis;
  assert.equal(runtime.auditArtifact(contract, bad).status, 'fail');
  const proposed = makeContract('pws-bono', { status: 'proposed' });
  assert.equal(runtime.auditArtifact(proposed, validBono()).status, 'fail');
});

test('evidence, assumptions, unknowns, counterevidence, and source status survive handoff', function () {
  const before = {
    evidence: [{ id: 'e1', source_status: 'inspected', text: 'Observed result' }],
    assumptions: [{ id: 'a1', source_status: 'assumed', text: 'Transferability' }],
    unknowns: [{ id: 'u1', source_status: 'unknown', text: 'rollout setting' }],
    counterevidence: [{ id: 'c1', source_status: 'inspected', text: 'Opposite site result' }],
  };
  const carried = runtime.preserveCustody(before, { artifact_type: 'review' });
  assert.deepEqual(runtime.compareCustody(before, carried), []);
  carried.custody.evidence[0].source_status = 'verified';
  assert.ok(runtime.compareCustody(before, carried).some(function (f) { return f.code === 'CUSTODY_SOURCE_STATUS_CHANGED'; }));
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
  console.log('framework contract v2: ' + passed + ' passed, ' + failed + ' failed');
  if (failed > 0) process.exitCode = 1;
}());
