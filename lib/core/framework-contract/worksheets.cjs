'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  SCHEMA_VERSION,
  finding,
  isPlainObject,
  nonEmptyString,
  deepFreeze,
} = require('./schema.cjs');
const { loadCatalog, getContract } = require('./registry.cjs');

const ROOT = path.join(__dirname, '..', '..', '..');
const DEFAULT_WORKSHEETS_FILE = path.join(ROOT, 'data', 'framework-contract-worksheets.json');
const WORKSHEET_PRIMITIVES = Object.freeze([
  'ordered_sequence',
  'repeatable_list',
  'named_matrix',
  'declared_universe_partition',
  'claim_evidence_tree',
  'causal_graph',
  'gate_set',
]);
const EPISTEMIC_STATUSES = Object.freeze([
  'evidence',
  'assumption',
  'unknown',
  'counterevidence',
  'feeling',
  'provocation',
]);
const CONTRIBUTION_ORIGINS = Object.freeze(['learner', 'imported', 'ai_suggested']);
const VALIDATION_STATUSES = Object.freeze(['pass', 'fail', 'incomplete', 'not_tested']);
const EMPIRICAL_VALIDITY_VALUES = Object.freeze([
  'supported',
  'partially_supported',
  'contradicted',
  'unverified',
  'not_applicable',
]);
const CONTRIBUTION_FIELDS = Object.freeze(['content', 'epistemic_status', 'evidence_refs', 'origin']);
const REVISION_REQUIRED_FIELDS = Object.freeze(['revision_id', 'created_at', 'created_by', 'change_note']);
const REVISION_OPTIONAL_FIELDS = Object.freeze(['parent_revision_id', 'source_locators']);
const HANDOFF_REQUIRED_FIELDS = Object.freeze([
  'handoff_id',
  'status',
  'capability_kind',
  'input_refs',
  'expected_output',
]);
const HANDOFF_OPTIONAL_FIELDS = Object.freeze(['slot_id', 'approval_ref', 'result_refs']);

const TOP_LEVEL_KEYS = new Set([
  'schema_version', 'authority_commit', 'primitives', 'contribution_schema',
  'validation_schema', 'revision_schema', 'handoff_schema', 'worksheets',
]);
const CONTRIBUTION_SCHEMA_KEYS = new Set(['required_fields', 'epistemic_statuses', 'origins']);
const VALIDATION_SCHEMA_KEYS = new Set([
  'status_field', 'statuses', 'empirical_validity_field', 'empirical_validity_values',
  'separation_rule',
]);
const FIELD_SCHEMA_KEYS = new Set(['required_fields', 'optional_fields']);
const WORKSHEET_KEYS = new Set([
  'id', 'version', 'contract_ref', 'profile', 'title', 'authority',
  'source_cautions', 'completion_hints', 'revision_fields', 'handoff_fields', 'steps',
]);
const AUTHORITY_KEYS = new Set(['kind', 'commit', 'path', 'source_status', 'strength']);
const STEP_KEYS = new Set([
  'id', 'contract_step_id', 'title', 'primitive', 'required_fields',
  'optional_fields', 'completion_hint',
]);

function unknownKeys(value, allowed, basePath, code) {
  if (!isPlainObject(value)) return [];
  return Object.keys(value)
    .filter(function (key) { return !allowed.has(key); })
    .sort()
    .map(function (key) {
      return finding(code || 'WORKSHEET_UNKNOWN_FIELD', basePath + '.' + key, 'Unknown worksheet field.');
    });
}

function validateStringArray(value, fieldPath, findings, options) {
  const opts = options || {};
  if (!Array.isArray(value) || (!opts.allow_empty && value.length === 0)) {
    findings.push(finding('WORKSHEET_FIELD_TYPE', fieldPath, 'Expected ' + (opts.allow_empty ? 'an array' : 'a non-empty array') + ' of strings.'));
    return;
  }
  value.forEach(function (item, index) {
    if (!nonEmptyString(item)) {
      findings.push(finding('WORKSHEET_FIELD_TYPE', fieldPath + '[' + index + ']', 'Expected a non-empty string.'));
    }
  });
  if (new Set(value).size !== value.length) {
    findings.push(finding('WORKSHEET_DUPLICATE_VALUE', fieldPath, 'Values must be unique.'));
  }
}

function sameArray(actual, expected) {
  return Array.isArray(actual)
    && actual.length === expected.length
    && actual.every(function (value, index) { return value === expected[index]; });
}

function requireStandardArray(actual, expected, fieldPath, findings) {
  if (!sameArray(actual, expected)) {
    findings.push(finding(
      'WORKSHEET_STANDARD_DRIFT',
      fieldPath,
      'Expected the canonical ordered values: ' + expected.join(', ') + '.'
    ));
  }
}

function validateFieldSchema(value, fieldPath, findings, expectedRequired, expectedOptional) {
  if (!isPlainObject(value)) {
    findings.push(finding('WORKSHEET_FIELD_SCHEMA_REQUIRED', fieldPath, 'Expected required_fields and optional_fields.'));
    return;
  }
  findings.push.apply(findings, unknownKeys(value, FIELD_SCHEMA_KEYS, fieldPath));
  requireStandardArray(value.required_fields, expectedRequired, fieldPath + '.required_fields', findings);
  requireStandardArray(value.optional_fields, expectedOptional, fieldPath + '.optional_fields', findings);
}

function validateStandards(document, prefix, findings) {
  requireStandardArray(document.primitives, WORKSHEET_PRIMITIVES, prefix + '.primitives', findings);

  if (!isPlainObject(document.contribution_schema)) {
    findings.push(finding('WORKSHEET_CONTRIBUTION_SCHEMA_REQUIRED', prefix + '.contribution_schema', 'A contribution schema is required.'));
  } else {
    findings.push.apply(findings, unknownKeys(document.contribution_schema, CONTRIBUTION_SCHEMA_KEYS, prefix + '.contribution_schema'));
    requireStandardArray(document.contribution_schema.required_fields, CONTRIBUTION_FIELDS, prefix + '.contribution_schema.required_fields', findings);
    requireStandardArray(document.contribution_schema.epistemic_statuses, EPISTEMIC_STATUSES, prefix + '.contribution_schema.epistemic_statuses', findings);
    requireStandardArray(document.contribution_schema.origins, CONTRIBUTION_ORIGINS, prefix + '.contribution_schema.origins', findings);
  }

  if (!isPlainObject(document.validation_schema)) {
    findings.push(finding('WORKSHEET_VALIDATION_SCHEMA_REQUIRED', prefix + '.validation_schema', 'A validation schema is required.'));
  } else {
    const validation = document.validation_schema;
    findings.push.apply(findings, unknownKeys(validation, VALIDATION_SCHEMA_KEYS, prefix + '.validation_schema'));
    if (validation.status_field !== 'validation_status') {
      findings.push(finding('WORKSHEET_VALIDATION_STATUS_FIELD', prefix + '.validation_schema.status_field', 'Expected validation_status.'));
    }
    requireStandardArray(validation.statuses, VALIDATION_STATUSES, prefix + '.validation_schema.statuses', findings);
    if (validation.empirical_validity_field !== 'empirical_validity') {
      findings.push(finding('WORKSHEET_EMPIRICAL_VALIDITY_FIELD', prefix + '.validation_schema.empirical_validity_field', 'Expected empirical_validity.'));
    }
    requireStandardArray(validation.empirical_validity_values, EMPIRICAL_VALIDITY_VALUES, prefix + '.validation_schema.empirical_validity_values', findings);
    if (!nonEmptyString(validation.separation_rule)) {
      findings.push(finding('WORKSHEET_SEPARATION_RULE_REQUIRED', prefix + '.validation_schema.separation_rule', 'Structural completion must be kept separate from empirical validity.'));
    }
  }

  validateFieldSchema(document.revision_schema, prefix + '.revision_schema', findings, REVISION_REQUIRED_FIELDS, REVISION_OPTIONAL_FIELDS);
  validateFieldSchema(document.handoff_schema, prefix + '.handoff_schema', findings, HANDOFF_REQUIRED_FIELDS, HANDOFF_OPTIONAL_FIELDS);
}

function validateAuthority(worksheet, contract, base, findings) {
  if (!isPlainObject(worksheet.authority)) {
    findings.push(finding('WORKSHEET_AUTHORITY_REQUIRED', base + '.authority', 'Worksheet source provenance is required.'));
    return;
  }
  findings.push.apply(findings, unknownKeys(worksheet.authority, AUTHORITY_KEYS, base + '.authority'));
  AUTHORITY_KEYS.forEach(function (key) {
    if (!nonEmptyString(worksheet.authority[key])) {
      findings.push(finding('WORKSHEET_FIELD_REQUIRED', base + '.authority.' + key, 'Expected a non-empty source value.'));
    }
    if (contract && contract.authority && worksheet.authority[key] !== contract.authority[key]) {
      findings.push(finding(
        'WORKSHEET_AUTHORITY_MISMATCH',
        base + '.authority.' + key,
        'Worksheet provenance must match the pinned contract authority.'
      ));
    }
  });
}

function validateWorksheet(worksheet, catalog, source) {
  const findings = [];
  const base = source || '$';
  if (!isPlainObject(worksheet)) {
    return [finding('WORKSHEET_NOT_OBJECT', base, 'A worksheet view must be an object.')];
  }
  findings.push.apply(findings, unknownKeys(worksheet, WORKSHEET_KEYS, base));
  ['id', 'version', 'contract_ref', 'profile', 'title'].forEach(function (key) {
    if (!nonEmptyString(worksheet[key])) {
      findings.push(finding('WORKSHEET_FIELD_REQUIRED', base + '.' + key, 'Expected a non-empty string.'));
    }
  });
  if (nonEmptyString(worksheet.version) && !/^\d+\.\d+\.\d+$/.test(worksheet.version)) {
    findings.push(finding('WORKSHEET_VERSION_INVALID', base + '.version', 'Expected a semantic version.'));
  }

  const contract = catalog && nonEmptyString(worksheet.contract_ref)
    ? getContract(catalog, worksheet.contract_ref)
    : null;
  if (!contract) {
    findings.push(finding('WORKSHEET_CONTRACT_NOT_FOUND', base + '.contract_ref', 'The pinned contract reference does not exist in the supplied catalog.'));
  } else if (worksheet.profile !== contract.profile) {
    findings.push(finding('WORKSHEET_PROFILE_MISMATCH', base + '.profile', 'Worksheet profile must match the pinned contract.'));
  }
  validateAuthority(worksheet, contract, base, findings);

  validateStringArray(worksheet.source_cautions, base + '.source_cautions', findings);
  validateStringArray(worksheet.completion_hints, base + '.completion_hints', findings);
  requireStandardArray(
    worksheet.revision_fields,
    REVISION_REQUIRED_FIELDS.concat(REVISION_OPTIONAL_FIELDS),
    base + '.revision_fields',
    findings
  );
  requireStandardArray(
    worksheet.handoff_fields,
    HANDOFF_REQUIRED_FIELDS.concat(HANDOFF_OPTIONAL_FIELDS),
    base + '.handoff_fields',
    findings
  );

  if (!Array.isArray(worksheet.steps) || worksheet.steps.length === 0) {
    findings.push(finding('WORKSHEET_STEPS_REQUIRED', base + '.steps', 'At least one contract-backed worksheet step is required.'));
    return findings;
  }
  const worksheetStepIds = new Set();
  const contractStepIds = new Set();
  worksheet.steps.forEach(function (step, index) {
    const stepPath = base + '.steps[' + index + ']';
    if (!isPlainObject(step)) {
      findings.push(finding('WORKSHEET_STEP_INVALID', stepPath, 'A worksheet step must be an object.'));
      return;
    }
    findings.push.apply(findings, unknownKeys(step, STEP_KEYS, stepPath));
    ['id', 'contract_step_id', 'title', 'primitive', 'completion_hint'].forEach(function (key) {
      if (!nonEmptyString(step[key])) {
        findings.push(finding('WORKSHEET_FIELD_REQUIRED', stepPath + '.' + key, 'Expected a non-empty string.'));
      }
    });
    if (nonEmptyString(step.id)) {
      if (worksheetStepIds.has(step.id)) {
        findings.push(finding('WORKSHEET_STEP_ID_DUPLICATE', stepPath + '.id', 'Worksheet step IDs must be unique.'));
      }
      worksheetStepIds.add(step.id);
    }
    if (nonEmptyString(step.contract_step_id)) {
      if (contractStepIds.has(step.contract_step_id)) {
        findings.push(finding('WORKSHEET_CONTRACT_STEP_DUPLICATE', stepPath + '.contract_step_id', 'A contract step can be mapped only once.'));
      }
      contractStepIds.add(step.contract_step_id);
      if (contract && !contract.steps.some(function (candidate) { return candidate.id === step.contract_step_id; })) {
        findings.push(finding('WORKSHEET_CONTRACT_STEP_NOT_FOUND', stepPath + '.contract_step_id', 'The mapped step does not exist in the pinned contract.'));
      }
    }
    if (nonEmptyString(step.primitive) && !WORKSHEET_PRIMITIVES.includes(step.primitive)) {
      findings.push(finding('WORKSHEET_PRIMITIVE_INVALID', stepPath + '.primitive', 'Primitive is not part of the UI-neutral worksheet vocabulary.'));
    }
    validateStringArray(step.required_fields, stepPath + '.required_fields', findings);
    validateStringArray(step.optional_fields, stepPath + '.optional_fields', findings, { allow_empty: true });
    if (Array.isArray(step.required_fields) && Array.isArray(step.optional_fields)) {
      step.required_fields.filter(function (field) { return step.optional_fields.includes(field); }).forEach(function (field) {
        findings.push(finding('WORKSHEET_FIELD_REQUIREMENT_CONFLICT', stepPath, 'Field is both required and optional: ' + field + '.'));
      });
    }
  });

  if (contract) {
    const expected = contract.steps.map(function (step) { return step.id; });
    const actual = worksheet.steps.map(function (step) { return step && step.contract_step_id; });
    expected.filter(function (id) { return !contractStepIds.has(id); }).forEach(function (id) {
      findings.push(finding('WORKSHEET_CONTRACT_STEP_UNMAPPED', base + '.steps', 'Contract step is not represented by the worksheet: ' + id + '.'));
    });
    if (expected.length === actual.length && expected.some(function (id, index) { return actual[index] !== id; })) {
      findings.push(finding('WORKSHEET_STEP_ORDER_MISMATCH', base + '.steps', 'Worksheet steps must preserve the pinned contract step order.'));
    }
  }
  return findings;
}

function validateWorksheetCatalog(document, catalog, source) {
  const findings = [];
  const prefix = source || '$';
  if (!isPlainObject(document)) {
    return [finding('WORKSHEET_CATALOG_NOT_OBJECT', prefix, 'The worksheet catalog must be a JSON object.')];
  }
  findings.push.apply(findings, unknownKeys(document, TOP_LEVEL_KEYS, prefix));
  if (document.schema_version !== SCHEMA_VERSION) {
    findings.push(finding('WORKSHEET_SCHEMA_VERSION', prefix + '.schema_version', 'Expected schema_version "' + SCHEMA_VERSION + '".'));
  }
  if (!nonEmptyString(document.authority_commit)) {
    findings.push(finding('WORKSHEET_AUTHORITY_COMMIT_REQUIRED', prefix + '.authority_commit', 'The frozen methodology commit is required.'));
  }
  validateStandards(document, prefix, findings);
  if (!Array.isArray(document.worksheets) || document.worksheets.length === 0) {
    findings.push(finding('WORKSHEET_CATALOG_EMPTY', prefix + '.worksheets', 'At least one worksheet view is required.'));
    return findings;
  }

  const ids = new Set();
  const refs = new Set();
  document.worksheets.forEach(function (worksheet, index) {
    const base = prefix + '.worksheets[' + index + ']';
    findings.push.apply(findings, validateWorksheet(worksheet, catalog, base));
    if (isPlainObject(worksheet) && nonEmptyString(worksheet.id)) {
      const versionedId = worksheet.id + '@' + worksheet.version;
      if (ids.has(versionedId)) findings.push(finding('WORKSHEET_ID_DUPLICATE', base + '.id', 'Versioned worksheet IDs must be unique.'));
      ids.add(versionedId);
    }
    if (isPlainObject(worksheet) && nonEmptyString(worksheet.contract_ref)) {
      if (refs.has(worksheet.contract_ref)) findings.push(finding('WORKSHEET_CONTRACT_REF_DUPLICATE', base + '.contract_ref', 'Each contract version has one worksheet view.'));
      refs.add(worksheet.contract_ref);
    }
    if (isPlainObject(worksheet) && isPlainObject(worksheet.authority)
      && nonEmptyString(document.authority_commit)
      && worksheet.authority.commit !== document.authority_commit) {
      findings.push(finding('WORKSHEET_AUTHORITY_COMMIT_MISMATCH', base + '.authority.commit', 'Worksheet authority must use the catalog authority_commit.'));
    }
  });

  if (catalog && Array.isArray(catalog.contracts)) {
    catalog.contracts.forEach(function (contract) {
      const ref = contract.id + '@' + contract.version;
      if (!refs.has(ref)) {
        findings.push(finding('WORKSHEET_CONTRACT_UNMAPPED', prefix + '.worksheets', 'No worksheet view is pinned to contract ' + ref + '.'));
      }
    });
  }
  return findings;
}

function loadWorksheets(options) {
  const opts = options || {};
  const file = opts.file || process.env.MINDRIAN_FRAMEWORK_WORKSHEETS || DEFAULT_WORKSHEETS_FILE;
  const catalog = opts.catalog || loadCatalog(opts.contracts_dir ? { dir: opts.contracts_dir } : undefined);
  const findings = [];
  let parsed = null;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    findings.push(finding('WORKSHEET_CATALOG_UNAVAILABLE', file, 'Worksheet catalog could not be read: ' + error.message));
  }
  if (parsed !== null) findings.push.apply(findings, validateWorksheetCatalog(parsed, catalog, file));
  const worksheets = [];
  const globalInvalid = findings.some(function (item) {
    return typeof item.path === 'string' && !item.path.includes('.worksheets[')
      && item.code !== 'WORKSHEET_CONTRACT_UNMAPPED';
  });
  const seenIds = new Set();
  const seenRefs = new Set();
  if (!globalInvalid && parsed && Array.isArray(parsed.worksheets)) {
    const idCounts = new Map();
    const refCounts = new Map();
    parsed.worksheets.forEach(function (worksheet) {
      if (!isPlainObject(worksheet)) return;
      const versionedId = worksheet.id + '@' + worksheet.version;
      idCounts.set(versionedId, (idCounts.get(versionedId) || 0) + 1);
      refCounts.set(worksheet.contract_ref, (refCounts.get(worksheet.contract_ref) || 0) + 1);
    });
    parsed.worksheets.forEach(function (worksheet, index) {
      const rowFindings = validateWorksheet(worksheet, catalog, file + '.worksheets[' + index + ']');
      if (rowFindings.length > 0 || !isPlainObject(worksheet)) return;
      const versionedId = worksheet.id + '@' + worksheet.version;
      if (idCounts.get(versionedId) !== 1 || refCounts.get(worksheet.contract_ref) !== 1) return;
      if (seenIds.has(versionedId) || seenRefs.has(worksheet.contract_ref)) return;
      seenIds.add(versionedId);
      seenRefs.add(worksheet.contract_ref);
      worksheets.push(deepFreeze(worksheet));
    });
  }
  worksheets.sort(function (a, b) {
    return String(a.contract_ref).localeCompare(String(b.contract_ref));
  });
  const byId = new Map();
  const byContractRef = new Map();
  worksheets.forEach(function (worksheet) {
    if (!isPlainObject(worksheet)) return;
    const versionedId = worksheet.id + '@' + worksheet.version;
    if (!byId.has(versionedId)) byId.set(versionedId, worksheet);
    if (!byContractRef.has(worksheet.contract_ref)) byContractRef.set(worksheet.contract_ref, worksheet);
  });
  return Object.freeze({
    schema_version: SCHEMA_VERSION,
    file: file,
    authority_commit: parsed && parsed.authority_commit ? parsed.authority_commit : null,
    primitives: Object.freeze(parsed && Array.isArray(parsed.primitives) ? parsed.primitives.slice() : []),
    contribution_schema: parsed && parsed.contribution_schema ? deepFreeze(parsed.contribution_schema) : null,
    validation_schema: parsed && parsed.validation_schema ? deepFreeze(parsed.validation_schema) : null,
    revision_schema: parsed && parsed.revision_schema ? deepFreeze(parsed.revision_schema) : null,
    handoff_schema: parsed && parsed.handoff_schema ? deepFreeze(parsed.handoff_schema) : null,
    worksheets: Object.freeze(worksheets),
    by_id: Object.freeze(byId),
    by_contract_ref: Object.freeze(byContractRef),
    findings: Object.freeze(findings),
  });
}

function getWorksheet(catalog, contractRef) {
  if (!catalog || !nonEmptyString(contractRef)) return null;
  const worksheets = Array.isArray(catalog.worksheets) ? catalog.worksheets : [];
  return worksheets.find(function (worksheet) { return worksheet.contract_ref === contractRef; }) || null;
}

module.exports = {
  DEFAULT_WORKSHEETS_FILE: DEFAULT_WORKSHEETS_FILE,
  WORKSHEET_PRIMITIVES: WORKSHEET_PRIMITIVES,
  EPISTEMIC_STATUSES: EPISTEMIC_STATUSES,
  CONTRIBUTION_ORIGINS: CONTRIBUTION_ORIGINS,
  VALIDATION_STATUSES: VALIDATION_STATUSES,
  EMPIRICAL_VALIDITY_VALUES: EMPIRICAL_VALIDITY_VALUES,
  validateWorksheet: validateWorksheet,
  validateWorksheetCatalog: validateWorksheetCatalog,
  loadWorksheets: loadWorksheets,
  getWorksheet: getWorksheet,
};
