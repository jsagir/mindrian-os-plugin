'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const runtime = require('../lib/core/framework-contract/index.cjs');
const worksheets = require('../lib/core/framework-contract/worksheets.cjs');

const SOURCE_COMMIT = '222aa196f8260d3e55121b867a3714360ef88ecc';
const DATA_FILE = path.join(__dirname, '..', 'data', 'framework-contract-worksheets.json');
const cases = [];

function test(name, fn) { cases.push([name, fn]); }
function clone(value) { return JSON.parse(JSON.stringify(value)); }
function documentFixture() { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
function findView(document, ref) {
  return document.worksheets.find(function (worksheet) { return worksheet.contract_ref === ref; });
}
function codes(findings) { return findings.map(function (item) { return item.code; }); }

test('the shipped loader returns one valid view for each of the eight contracts', function () {
  const catalog = runtime.loadCatalog();
  const loaded = worksheets.loadWorksheets({ catalog: catalog });
  assert.deepEqual(loaded.findings, []);
  assert.equal(catalog.contracts.length, 8);
  assert.equal(loaded.worksheets.length, 8);
  assert.equal(loaded.authority_commit, SOURCE_COMMIT);
  catalog.contracts.forEach(function (contract) {
    const ref = runtime.contractRef(contract);
    const view = worksheets.getWorksheet(loaded, ref);
    assert.ok(view, ref);
    assert.equal(view.profile, contract.profile);
    assert.deepEqual(view.authority, contract.authority);
    assert.deepEqual(
      view.steps.map(function (step) { return step.contract_step_id; }),
      contract.steps.map(function (step) { return step.id; })
    );
  });
});

test('the UI-neutral vocabulary and contribution custody are closed and explicit', function () {
  const loaded = worksheets.loadWorksheets({ catalog: runtime.loadCatalog() });
  assert.deepEqual(loaded.primitives, [
    'ordered_sequence',
    'repeatable_list',
    'named_matrix',
    'declared_universe_partition',
    'claim_evidence_tree',
    'causal_graph',
    'gate_set',
  ]);
  assert.deepEqual(loaded.contribution_schema.required_fields, [
    'content', 'epistemic_status', 'evidence_refs', 'origin',
  ]);
  assert.deepEqual(loaded.contribution_schema.epistemic_statuses, [
    'evidence', 'assumption', 'unknown', 'counterevidence', 'feeling', 'provocation',
  ]);
  assert.deepEqual(loaded.contribution_schema.origins, ['learner', 'imported', 'ai_suggested']);
  assert.deepEqual(loaded.validation_schema.statuses, ['pass', 'fail', 'incomplete', 'not_tested']);
  assert.equal(loaded.validation_schema.empirical_validity_field, 'empirical_validity');
  assert.ok(!loaded.validation_schema.empirical_validity_values.includes('pass'));
  assert.match(loaded.validation_schema.separation_rule, /never upgrades the empirical validity/);
  assert.deepEqual(loaded.revision_schema.required_fields, ['revision_id', 'created_at', 'created_by', 'change_note']);
  assert.deepEqual(loaded.handoff_schema.required_fields, [
    'handoff_id', 'status', 'capability_kind', 'input_refs', 'expected_output',
  ]);
});

test('Pyramid and MECE expose source-backed structure without conflating their authority', function () {
  const document = documentFixture();
  const pyramid = findView(document, 'pws/pyramid-principle@0.1.0');
  const mece = findView(document, 'pws/mece-partition@0.1.0');
  assert.ok(pyramid.source_cautions.some(function (item) { return /Two to four/.test(item); }));
  assert.ok(pyramid.steps.find(function (step) { return step.id === 'state-governing-answer'; }).required_fields.includes('reader_prediction'));
  assert.equal(pyramid.steps.find(function (step) { return step.id === 'anchor-evidence'; }).primitive, 'claim_evidence_tree');
  const boundary = mece.steps.find(function (step) { return step.id === 'declare-boundary'; });
  assert.deepEqual(boundary.required_fields, ['parent_claim', 'parent_question', 'declared_universe', 'membership_rule']);
  assert.ok(mece.steps.find(function (step) { return step.id === 'test-exclusivity'; }).required_fields.includes('overlap_findings'));
  assert.ok(mece.steps.find(function (step) { return step.id === 'test-coverage'; }).required_fields.includes('gap_findings'));
  assert.ok(mece.source_cautions.some(function (item) { return /never establishes empirical truth/.test(item); }));
});

test('BONO keeps one hypothesis, six ordered lenses, evidence policy, verdict, and world test', function () {
  const bono = findView(documentFixture(), 'pws/bono-validation@0.1.0');
  assert.deepEqual(bono.steps.slice(1, 7).map(function (step) { return step.contract_step_id; }), [
    'white-facts', 'red-feeling', 'black-disconfirmation',
    'yellow-value', 'green-provocations', 'blue-ruling',
  ]);
  assert.ok(bono.steps[0].required_fields.includes('falsifying_observation'));
  assert.ok(bono.steps.find(function (step) { return step.id === 'blue-ruling'; }).required_fields.includes('verdict_paragraph'));
  assert.ok(bono.steps.find(function (step) { return step.id === 'trace-final-claims'; }).required_fields.includes('world_test_assumption'));
  assert.ok(bono.source_cautions.some(function (item) { return /not a generic Six Thinking Hats/.test(item); }));
});

test('knowns and unknowns names four PWS cells, highlights unknown-known, and rejects Johari input', function () {
  const view = findView(documentFixture(), 'pws/knowns-unknowns@0.1.0');
  assert.ok(view.source_cautions.some(function (item) { return /Johari/.test(item) && /variant mismatch/.test(item); }));
  assert.ok(view.steps.find(function (step) { return step.id === 'set-boundary'; }).required_fields.includes('cell_names'));
  assert.ok(view.steps.find(function (step) { return step.id === 'surface-unknown-knowns'; }).required_fields.includes('highlighted_unknown_known'));
  const johari = runtime.validateProfile('pws-knowns-unknowns', {
    variant: 'Johari self-known and other-known axes',
    quadrants: {},
  });
  assert.ok(codes(johari.findings).includes('VARIANT_MISMATCH'));
});

test('systems view uses a causal graph and leaves missing loops incomplete', function () {
  const view = findView(documentFixture(), 'pws/systems-map@0.1.0');
  const loopStep = view.steps.find(function (step) { return step.id === 'close-loops'; });
  assert.equal(loopStep.primitive, 'causal_graph');
  assert.ok(loopStep.required_fields.includes('reinforcing_loop'));
  assert.ok(loopStep.required_fields.includes('balancing_loop'));
  assert.ok(view.steps.find(function (step) { return step.id === 'annotate-dynamics'; }).required_fields.includes('delays'));
  assert.ok(view.source_cautions.some(function (item) { return /incomplete rather than fabricated/.test(item); }));
  assert.equal(view.authority.source_status, 'owner-review-draft');
  assert.equal(view.authority.strength, 'ai-derived');
});

test('value build and screen remain separate views with ordered moves and independent gates', function () {
  const document = documentFixture();
  const build = findView(document, 'pws/value-proposition-build@0.1.0');
  const screen = findView(document, 'pws/value-proposition-screen@0.1.0');
  assert.deepEqual(build.steps.slice(0, 5).map(function (step) { return step.contract_step_id; }), [
    'select-first-segment', 'map-job-pains-gains', 'name-alternatives',
    'write-reason-to-buy', 'test-with-buyers',
  ]);
  assert.ok(build.steps.find(function (step) { return step.id === 'map-job-pains-gains'; }).required_fields.includes('heard_or_assumed'));
  assert.ok(screen.steps.slice(0, 3).every(function (step) { return step.primitive === 'gate_set'; }));
  assert.ok(screen.steps.find(function (step) { return step.id === 'find-weakest-answer'; }).required_fields.includes('no_average_check'));
  assert.ok(screen.source_cautions.some(function (item) { return /must not be averaged/.test(item); }));
});

test('combining view preserves representation, gap, approved hire, return, and custody', function () {
  const view = findView(documentFixture(), 'pws/combining-tools@0.1.0');
  assert.deepEqual(view.steps.map(function (step) { return step.contract_step_id; }), [
    'represent-domain', 'establish-gap', 'select-by-io-fit',
    'approve-handoff', 'consume-hired-output', 'return-to-use-case',
  ]);
  assert.ok(view.steps.find(function (step) { return step.id === 'approve-handoff'; }).required_fields.includes('approval_ref'));
  assert.ok(view.steps.find(function (step) { return step.id === 'consume-hired-output'; }).required_fields.includes('custody_check'));
  assert.ok(view.source_cautions.some(function (item) { return /do not auto-run/.test(item); }));
});

test('validator rejects an unknown contract ref, step, primitive, and duplicate worksheet ID', function () {
  const catalog = runtime.loadCatalog();

  const unknownRef = documentFixture();
  unknownRef.worksheets[0].contract_ref = 'pws/missing@0.1.0';
  assert.ok(codes(worksheets.validateWorksheetCatalog(unknownRef, catalog)).includes('WORKSHEET_CONTRACT_NOT_FOUND'));

  const unknownStep = documentFixture();
  unknownStep.worksheets[0].steps[0].contract_step_id = 'not-a-contract-step';
  const unknownStepCodes = codes(worksheets.validateWorksheetCatalog(unknownStep, catalog));
  assert.ok(unknownStepCodes.includes('WORKSHEET_CONTRACT_STEP_NOT_FOUND'));
  assert.ok(unknownStepCodes.includes('WORKSHEET_CONTRACT_STEP_UNMAPPED'));

  const unknownPrimitive = documentFixture();
  unknownPrimitive.worksheets[0].steps[0].primitive = 'freeform_canvas';
  assert.ok(codes(worksheets.validateWorksheetCatalog(unknownPrimitive, catalog)).includes('WORKSHEET_PRIMITIVE_INVALID'));

  const duplicate = documentFixture();
  duplicate.worksheets[1].id = duplicate.worksheets[0].id;
  duplicate.worksheets[1].version = duplicate.worksheets[0].version;
  assert.ok(codes(worksheets.validateWorksheetCatalog(duplicate, catalog)).includes('WORKSHEET_ID_DUPLICATE'));
});

test('worksheet provenance cannot upgrade a proposed contract authority', function () {
  const catalog = runtime.loadCatalog();
  const document = documentFixture();
  document.worksheets.forEach(function (worksheet) {
    const contract = runtime.getContract(catalog, worksheet.contract_ref);
    assert.equal(contract.status, 'proposed');
    assert.deepEqual(worksheet.authority, contract.authority);
    assert.equal(runtime.isApprovedContract(contract), false);
  });
  document.worksheets[0].authority.source_status = 'ratified';
  document.worksheets[0].authority.strength = 'validated';
  const findings = worksheets.validateWorksheetCatalog(document, catalog);
  assert.ok(codes(findings).includes('WORKSHEET_AUTHORITY_MISMATCH'));
  assert.equal(runtime.getContract(catalog, document.worksheets[0].contract_ref).status, 'proposed');
});

test('new worksheet files contain no em dash', function () {
  const moduleSource = fs.readFileSync(path.join(__dirname, '..', 'lib', 'core', 'framework-contract', 'worksheets.cjs'), 'utf8');
  const dataSource = fs.readFileSync(DATA_FILE, 'utf8');
  const testSource = fs.readFileSync(__filename, 'utf8');
  assert.equal(moduleSource.includes('\u2014'), false);
  assert.equal(dataSource.includes('\u2014'), false);
  assert.equal(testSource.includes('\u2014'), false);
});

test('worksheet loading deep-freezes valid rows and excludes every duplicate-id row', function () {
  const shipped = worksheets.loadWorksheets({ catalog: runtime.loadCatalog() });
  assert.equal(Object.isFrozen(shipped.worksheets[0]), true);
  assert.equal(Object.isFrozen(shipped.worksheets[0].steps), true);
  assert.equal(Object.isFrozen(shipped.contribution_schema), true);
  assert.equal(Object.isFrozen(shipped.validation_schema.statuses), true);

  const document = documentFixture();
  const firstRef = document.worksheets[0].contract_ref;
  const secondRef = document.worksheets[1].contract_ref;
  document.worksheets[1].id = document.worksheets[0].id;
  document.worksheets[1].version = document.worksheets[0].version;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'framework-worksheets-'));
  const file = path.join(dir, 'worksheets.json');
  fs.writeFileSync(file, JSON.stringify(document));
  const loaded = worksheets.loadWorksheets({ file: file, catalog: runtime.loadCatalog() });
  assert.ok(loaded.findings.some(function (item) { return item.code === 'WORKSHEET_ID_DUPLICATE'; }));
  assert.equal(worksheets.getWorksheet(loaded, firstRef), null);
  assert.equal(worksheets.getWorksheet(loaded, secondRef), null);
  assert.equal(loaded.worksheets.length, 6);
  fs.rmSync(dir, { recursive: true, force: true });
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
  console.log('framework contract worksheets: ' + passed + ' passed, ' + failed + ' failed');
  if (failed > 0) process.exitCode = 1;
}());
