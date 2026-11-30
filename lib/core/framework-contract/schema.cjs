'use strict';

const { isRegisteredProfile } = require('./profile-registry.cjs');

const SCHEMA_VERSION = '2.0';
const STATUSES = Object.freeze(['proposed', 'approved', 'retired']);
const ALLOWED_CAPABILITY_KINDS = Object.freeze([
  'research', 'search', 'framework_search', 'fieldwork', 'user_input', 'framework_contract',
]);
const ALLOWED_AUTHORITY_KINDS = Object.freeze(['pws-book-chapter', 'methodology-source']);
const ALLOWED_SOURCE_STATUSES = Object.freeze([
  'draft-v1', 'draft-v3-enriched', 'owner-review-draft', 'source-backed', 'ratified',
]);
const ALLOWED_AUTHORITY_STRENGTHS = Object.freeze([
  'source-backed-draft', 'proposed-policy-from-source-sequence',
  'strongly-grounded-draft', 'ai-derived',
  'relative-methodology-authority', 'ratified-methodology-authority',
]);
const APPROVED_SOURCE_STATUSES = Object.freeze(['source-backed', 'ratified']);
const APPROVED_AUTHORITY_STRENGTHS = Object.freeze([
  'relative-methodology-authority', 'ratified-methodology-authority',
]);
const TOP_LEVEL_KEYS = new Set([
  'schema_version', 'id', 'version', 'title', 'framework', 'profile',
  'status', 'authority', 'accepts', 'produces', 'steps', 'controls',
  'evidence_rules', 'capability_slots', 'completion', 'ratification',
]);
const AUTHORITY_KEYS = new Set(['kind', 'commit', 'path', 'source_status', 'strength']);
const STEP_KEYS = new Set(['id', 'title', 'input', 'output', 'completion']);
const CONTROL_KEYS = new Set(['id', 'rule', 'failure_code']);
const CAPABILITY_KEYS = new Set(['id', 'kind', 'trigger', 'required_input', 'produces']);
const COMPLETION_KEYS = new Set(['complete_when', 'partial_when', 'must_return']);
const RATIFICATION_KEYS = new Set(['reviewer', 'date', 'source_ref', 'status']);

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function nonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.keys(value).forEach(function (key) { deepFreeze(value[key]); });
  return Object.freeze(value);
}

function finding(code, path, message, severity) {
  return Object.freeze({
    code: code,
    path: path || '$',
    message: message,
    severity: severity || 'error',
  });
}

function unknownKeys(value, allowed, basePath) {
  if (!isPlainObject(value)) return [];
  return Object.keys(value)
    .filter(function (key) { return !allowed.has(key); })
    .sort()
    .map(function (key) {
      return finding('CONTRACT_UNKNOWN_FIELD', basePath + '.' + key, 'Unknown field is not part of Framework Contract v2.');
    });
}

function validateStringArray(value, fieldPath, findings, allowEmpty) {
  if (!Array.isArray(value) || (!allowEmpty && value.length === 0)) {
    findings.push(finding('CONTRACT_FIELD_TYPE', fieldPath, 'Expected ' + (allowEmpty ? 'an array' : 'a non-empty array') + ' of artifact type strings.'));
    return;
  }
  value.forEach(function (item, index) {
    if (!nonEmptyString(item)) {
      findings.push(finding('CONTRACT_FIELD_TYPE', fieldPath + '[' + index + ']', 'Expected a non-empty string.'));
    }
  });
  if (new Set(value).size !== value.length) {
    findings.push(finding('CONTRACT_DUPLICATE_VALUE', fieldPath, 'Artifact type entries must be unique.'));
  }
}

function validateContract(contract, source) {
  const findings = [];
  const prefix = source || '$';
  if (!isPlainObject(contract)) {
    return [finding('CONTRACT_NOT_OBJECT', prefix, 'A framework contract must be a JSON object.')];
  }
  findings.push.apply(findings, unknownKeys(contract, TOP_LEVEL_KEYS, prefix));

  if (contract.schema_version !== SCHEMA_VERSION) {
    findings.push(finding('CONTRACT_SCHEMA_VERSION', prefix + '.schema_version', 'Expected schema_version "' + SCHEMA_VERSION + '".'));
  }
  ['id', 'version', 'title', 'framework', 'profile'].forEach(function (key) {
    if (!nonEmptyString(contract[key])) {
      findings.push(finding('CONTRACT_FIELD_REQUIRED', prefix + '.' + key, 'Expected a non-empty string.'));
    }
  });
  if (nonEmptyString(contract.version) && !/^\d+\.\d+\.\d+$/.test(contract.version)) {
    findings.push(finding('CONTRACT_VERSION_INVALID', prefix + '.version', 'Contract version must be an exact major.minor.patch value.'));
  }
  if (!STATUSES.includes(contract.status)) {
    findings.push(finding('CONTRACT_STATUS_INVALID', prefix + '.status', 'Expected proposed, approved, or retired.'));
  }

  if (!isPlainObject(contract.authority)) {
    findings.push(finding('CONTRACT_AUTHORITY_REQUIRED', prefix + '.authority', 'Authority provenance is required.'));
  } else {
    findings.push.apply(findings, unknownKeys(contract.authority, AUTHORITY_KEYS, prefix + '.authority'));
    ['kind', 'commit', 'path', 'source_status', 'strength'].forEach(function (key) {
      if (!nonEmptyString(contract.authority[key])) {
        findings.push(finding('CONTRACT_FIELD_REQUIRED', prefix + '.authority.' + key, 'Expected a non-empty provenance string.'));
      }
    });
    if (nonEmptyString(contract.authority.kind)
      && !ALLOWED_AUTHORITY_KINDS.includes(contract.authority.kind)) {
      findings.push(finding('CONTRACT_AUTHORITY_KIND_INVALID', prefix + '.authority.kind', 'Authority kind is not in the exact allowed enum.'));
    }
    if (nonEmptyString(contract.authority.source_status)
      && !ALLOWED_SOURCE_STATUSES.includes(contract.authority.source_status)) {
      findings.push(finding('CONTRACT_SOURCE_STATUS_INVALID', prefix + '.authority.source_status', 'Authority source_status is not in the exact allowed enum.'));
    }
    if (nonEmptyString(contract.authority.strength)
      && !ALLOWED_AUTHORITY_STRENGTHS.includes(contract.authority.strength)) {
      findings.push(finding('CONTRACT_AUTHORITY_STRENGTH_INVALID', prefix + '.authority.strength', 'Authority strength is not in the exact allowed enum.'));
    }
  }

  if (contract.ratification !== undefined) {
    if (!isPlainObject(contract.ratification)) {
      findings.push(finding('CONTRACT_RATIFICATION_INVALID', prefix + '.ratification', 'Ratification must be an object.'));
    } else {
      findings.push.apply(findings, unknownKeys(contract.ratification, RATIFICATION_KEYS, prefix + '.ratification'));
      ['reviewer', 'date', 'source_ref', 'status'].forEach(function (key) {
        if (!nonEmptyString(contract.ratification[key])) {
          findings.push(finding('CONTRACT_FIELD_REQUIRED', prefix + '.ratification.' + key, 'Expected a non-empty ratification value.'));
        }
      });
      if (nonEmptyString(contract.ratification.date)
        && !/^\d{4}-\d{2}-\d{2}$/.test(contract.ratification.date)) {
        findings.push(finding('CONTRACT_RATIFICATION_DATE_INVALID', prefix + '.ratification.date', 'Ratification date must be YYYY-MM-DD.'));
      }
      if (nonEmptyString(contract.ratification.status) && contract.ratification.status !== 'ratified') {
        findings.push(finding('CONTRACT_RATIFICATION_STATUS_INVALID', prefix + '.ratification.status', 'Ratification status must be exactly ratified.'));
      }
    }
  }

  validateStringArray(contract.accepts, prefix + '.accepts', findings, true);
  validateStringArray(contract.produces, prefix + '.produces', findings, false);

  if (!Array.isArray(contract.steps) || contract.steps.length === 0) {
    findings.push(finding('CONTRACT_STEPS_REQUIRED', prefix + '.steps', 'At least one method step is required.'));
  } else {
    const stepIds = new Set();
    contract.steps.forEach(function (step, index) {
      const stepPath = prefix + '.steps[' + index + ']';
      if (!isPlainObject(step)) {
        findings.push(finding('CONTRACT_STEP_INVALID', stepPath, 'A step must be an object.'));
        return;
      }
      findings.push.apply(findings, unknownKeys(step, STEP_KEYS, stepPath));
      ['id', 'title'].forEach(function (key) {
        if (!nonEmptyString(step[key])) findings.push(finding('CONTRACT_FIELD_REQUIRED', stepPath + '.' + key, 'Expected a non-empty string.'));
      });
      validateStringArray(step.input, stepPath + '.input', findings, true);
      validateStringArray(step.output, stepPath + '.output', findings, false);
      if (!nonEmptyString(step.completion)) {
        findings.push(finding('CONTRACT_STEP_COMPLETION_REQUIRED', stepPath + '.completion', 'Each step needs an observable completion statement.'));
      }
      if (nonEmptyString(step.id)) {
        if (stepIds.has(step.id)) findings.push(finding('CONTRACT_STEP_ID_DUPLICATE', stepPath + '.id', 'Step IDs must be unique within a contract.'));
        stepIds.add(step.id);
      }
    });
  }

  if (!Array.isArray(contract.controls)) {
    findings.push(finding('CONTRACT_CONTROLS_REQUIRED', prefix + '.controls', 'Controls must be an array, even when empty.'));
  } else {
    const controlIds = new Set();
    contract.controls.forEach(function (control, index) {
      const controlPath = prefix + '.controls[' + index + ']';
      if (!isPlainObject(control)) {
        findings.push(finding('CONTRACT_CONTROL_INVALID', controlPath, 'A control must be an object.'));
        return;
      }
      findings.push.apply(findings, unknownKeys(control, CONTROL_KEYS, controlPath));
      ['id', 'rule', 'failure_code'].forEach(function (key) {
        if (!nonEmptyString(control[key])) findings.push(finding('CONTRACT_FIELD_REQUIRED', controlPath + '.' + key, 'Expected a non-empty string.'));
      });
      if (nonEmptyString(control.id)) {
        if (controlIds.has(control.id)) findings.push(finding('CONTRACT_CONTROL_ID_DUPLICATE', controlPath + '.id', 'Control IDs must be unique within a contract.'));
        controlIds.add(control.id);
      }
    });
  }
  if (!isPlainObject(contract.evidence_rules)) {
    findings.push(finding('CONTRACT_EVIDENCE_RULES_REQUIRED', prefix + '.evidence_rules', 'Evidence rules must be an object.'));
  } else {
    Object.keys(contract.evidence_rules).forEach(function (key) {
      if (!nonEmptyString(contract.evidence_rules[key])) {
        findings.push(finding('CONTRACT_EVIDENCE_RULE_INVALID', prefix + '.evidence_rules.' + key, 'Evidence rules must be non-empty strings.'));
      }
    });
  }
  if (!Array.isArray(contract.capability_slots)) {
    findings.push(finding('CONTRACT_CAPABILITY_SLOTS_REQUIRED', prefix + '.capability_slots', 'Capability slots must be an array, even when empty.'));
  } else {
    const slotIds = new Set();
    contract.capability_slots.forEach(function (slot, index) {
      const slotPath = prefix + '.capability_slots[' + index + ']';
      if (!isPlainObject(slot)) {
        findings.push(finding('CONTRACT_CAPABILITY_SLOT_INVALID', slotPath, 'A capability slot must be an object.'));
        return;
      }
      findings.push.apply(findings, unknownKeys(slot, CAPABILITY_KEYS, slotPath));
      ['id', 'kind', 'trigger'].forEach(function (key) {
        if (!nonEmptyString(slot[key])) findings.push(finding('CONTRACT_FIELD_REQUIRED', slotPath + '.' + key, 'Expected a non-empty string.'));
      });
      if (nonEmptyString(slot.kind) && !ALLOWED_CAPABILITY_KINDS.includes(slot.kind)) {
        findings.push(finding('CONTRACT_CAPABILITY_KIND_INVALID', slotPath + '.kind', 'Capability kind is not in the shared allowed enum.'));
      }
      validateStringArray(slot.required_input, slotPath + '.required_input', findings, false);
      validateStringArray(slot.produces, slotPath + '.produces', findings, false);
      if (nonEmptyString(slot.id)) {
        if (slotIds.has(slot.id)) findings.push(finding('CONTRACT_CAPABILITY_ID_DUPLICATE', slotPath + '.id', 'Capability slot IDs must be unique.'));
        slotIds.add(slot.id);
      }
    });
  }
  if (!isPlainObject(contract.completion)) {
    findings.push(finding('CONTRACT_COMPLETION_REQUIRED', prefix + '.completion', 'Completion must be an object.'));
  } else {
    findings.push.apply(findings, unknownKeys(contract.completion, COMPLETION_KEYS, prefix + '.completion'));
    ['complete_when', 'partial_when', 'must_return'].forEach(function (key) {
      validateStringArray(contract.completion[key], prefix + '.completion.' + key, findings, false);
    });
  }

  if (contract.status === 'approved') {
    if (!authorityIsValidated(contract.authority)) {
      findings.push(finding(
        'CONTRACT_APPROVAL_UNSUPPORTED',
        prefix + '.authority',
        'Approved contracts require an exact approved source_status and authority strength.'
      ));
    }
    if (!isPlainObject(contract.ratification)
      || contract.ratification.status !== 'ratified'
      || !nonEmptyString(contract.ratification.reviewer)
      || !nonEmptyString(contract.ratification.source_ref)
      || !/^\d{4}-\d{2}-\d{2}$/.test(String(contract.ratification.date || ''))) {
      findings.push(finding('CONTRACT_RATIFICATION_REQUIRED', prefix + '.ratification', 'Approved contracts require reviewer, date, source_ref, and status ratified.'));
    }
    if (!isRegisteredProfile(contract.profile)) {
      findings.push(finding('CONTRACT_PROFILE_UNREGISTERED', prefix + '.profile', 'Approved contracts require a registered deterministic profile validator.'));
    }
  }
  return findings;
}

function authorityIsValidated(authority) {
  if (!isPlainObject(authority)) return false;
  return APPROVED_SOURCE_STATUSES.includes(authority.source_status)
    && APPROVED_AUTHORITY_STRENGTHS.includes(authority.strength);
}

function contractRef(contract) {
  if (!contract || !nonEmptyString(contract.id) || !nonEmptyString(contract.version)) return null;
  return contract.id + '@' + contract.version;
}

function isApprovedContract(contract) {
  return !!(contract && contract.status === 'approved' && authorityIsValidated(contract.authority)
    && validateContract(contract).length === 0);
}

module.exports = {
  SCHEMA_VERSION: SCHEMA_VERSION,
  STATUSES: STATUSES,
  ALLOWED_CAPABILITY_KINDS: ALLOWED_CAPABILITY_KINDS,
  ALLOWED_AUTHORITY_KINDS: ALLOWED_AUTHORITY_KINDS,
  ALLOWED_SOURCE_STATUSES: ALLOWED_SOURCE_STATUSES,
  ALLOWED_AUTHORITY_STRENGTHS: ALLOWED_AUTHORITY_STRENGTHS,
  finding: finding,
  isPlainObject: isPlainObject,
  nonEmptyString: nonEmptyString,
  deepFreeze: deepFreeze,
  validateContract: validateContract,
  authorityIsValidated: authorityIsValidated,
  contractRef: contractRef,
  isApprovedContract: isApprovedContract,
};
