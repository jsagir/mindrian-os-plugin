'use strict';

const { finding, isPlainObject } = require('./schema.cjs');

const CUSTODY_FIELDS = Object.freeze(['evidence', 'assumptions', 'unknowns', 'counterevidence']);
const PROTECTED_FIELDS = Object.freeze([
  'id', 'evidence_id',
  'source_status', 'status', 'claim_status', 'epistemic_status',
  'verification_status', 'verification_state', 'evidence_base_id',
  'underlying_evidence_id', 'confidence', 'text', 'content', 'content_hash',
  'url', 'source_ref', 'source_id', 'passage', 'locator', 'claim_id',
  'linked_claim_id', 'claim_linkage', 'linkage',
]);
const EVIDENCE_STATUS_FIELDS = Object.freeze([
  'source_status', 'status', 'claim_status', 'epistemic_status',
  'verification_status', 'verification_state',
]);

function defineOwn(target, key, value) {
  Object.defineProperty(target, key, {
    value: value,
    enumerable: true,
    configurable: true,
    writable: true,
  });
  return target;
}

function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (isPlainObject(value)) {
    const out = {};
    Object.keys(value).forEach(function (key) {
      defineOwn(out, key, clone(value[key]));
    });
    return out;
  }
  return value;
}

function mergeRecords(left, right) {
  const out = {};
  [left, right].forEach(function (source) {
    if (!isPlainObject(source)) return;
    Object.keys(source).forEach(function (key) {
      defineOwn(out, key, clone(source[key]));
    });
  });
  return out;
}

function itemsFor(artifact, field) {
  if (!artifact || typeof artifact !== 'object') return [];
  if (artifact.custody && Array.isArray(artifact.custody[field])) return artifact.custody[field];
  return Array.isArray(artifact[field]) ? artifact[field] : [];
}

function stableKey(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(stableKey).join(',') + ']';
  return '{' + Object.keys(value).sort().map(function (key) {
    return JSON.stringify(key) + ':' + stableKey(value[key]);
  }).join(',') + '}';
}

function ownNonEmptyString(value, key) {
  if (!isPlainObject(value) || !Object.prototype.hasOwnProperty.call(value, key)) return null;
  const candidate = value[key];
  return typeof candidate === 'string' && candidate.trim().length > 0
    ? candidate.trim() : null;
}

function identity(value) {
  if (!isPlainObject(value)) return stableKey(value);
  const keys = ['id', 'claim_id', 'source_id', 'evidence_id', 'url', 'locator', 'text'];
  const key = keys.map(function (name) { return ownNonEmptyString(value, name); }).find(Boolean);
  return key || stableKey(value);
}

function evidenceId(value) {
  return ownNonEmptyString(value, 'id') || ownNonEmptyString(value, 'evidence_id');
}

function recordId(value) {
  return ownNonEmptyString(value, 'id')
    || ownNonEmptyString(value, 'evidence_id')
    || ownNonEmptyString(value, 'claim_id')
    || ownNonEmptyString(value, 'source_id');
}

function evidenceStatus(value) {
  if (!isPlainObject(value)) return null;
  return EVIDENCE_STATUS_FIELDS
    .map(function (field) { return ownNonEmptyString(value, field); })
    .find(Boolean) || null;
}

function isValidEvidenceRecord(value) {
  return isPlainObject(value) && !!evidenceId(value) && !!evidenceStatus(value);
}

function validateCustody(artifact) {
  const findings = [];
  CUSTODY_FIELDS.forEach(function (field) {
    const ids = new Set();
    itemsFor(artifact, field).forEach(function (item, index) {
      const path = '$.custody.' + field + '[' + index + ']';
      if (!isPlainObject(item)) {
        findings.push(finding(
          'CUSTODY_RECORD_INVALID',
          path,
          'Every custody entry must be a non-null JSON object; primitives and arrays are not custody records.'
        ));
        return;
      }
      const id = field === 'evidence' ? evidenceId(item) : recordId(item);
      if (!id) {
        findings.push(finding(
          field === 'evidence' ? 'CUSTODY_EVIDENCE_ID_REQUIRED' : 'CUSTODY_RECORD_ID_REQUIRED',
          path,
          'Every structured custody record requires a stable id, evidence_id, claim_id, or source_id.'
        ));
        return;
      }
      if (ids.has(id)) {
        findings.push(finding(
          field === 'evidence' ? 'CUSTODY_EVIDENCE_ID_DUPLICATE' : 'CUSTODY_RECORD_ID_DUPLICATE',
          path,
          'Structured custody record IDs must be unique within their category.'
        ));
        return;
      }
      ids.add(id);
      if ((field === 'evidence' || field === 'counterevidence') && !evidenceStatus(item)) {
        findings.push(finding(
          'CUSTODY_EVIDENCE_STATUS_REQUIRED',
          path,
          'Evidence and counterevidence custody records require an explicit source, verification, claim, or epistemic status.'
        ));
      }
    });
  });
  return findings;
}

function preserveCustody(before, after) {
  const out = clone(after || {});
  const custody = isPlainObject(out.custody) ? clone(out.custody) : {};
  CUSTODY_FIELDS.forEach(function (field) {
    const byIdentity = new Map();
    itemsFor(before, field).forEach(function (item) { byIdentity.set(identity(item), clone(item)); });
    itemsFor(after, field).forEach(function (item) {
      const key = identity(item);
      const carried = byIdentity.get(key);
      byIdentity.set(key, isPlainObject(carried) && isPlainObject(item)
        ? mergeRecords(carried, item)
        : clone(item));
    });
    custody[field] = Array.from(byIdentity.values());
  });
  out.custody = custody;
  return out;
}

function transitionRecords(item) {
  return item && Array.isArray(item.transitions) ? item.transitions : [];
}

function evidenceReferenceResolves(record, artifact, options) {
  const ids = new Set(itemsFor(artifact, 'evidence').map(evidenceId).filter(Boolean));
  if (ids.has(record.evidence_ref)) return true;
  const verifier = options && options.transition_evidence_verifier;
  if (typeof verifier !== 'function') return false;
  try {
    return verifier(record.evidence_ref, record, artifact) === true;
  } catch (error) {
    return false;
  }
}

function validTransition(records, itemId, field, from, to, artifact, options) {
  return records.some(function (record) {
    if (!record || typeof record !== 'object') return false;
    return typeof record.item_id === 'string' && record.item_id === itemId
      && record.field === field
      && stableKey(record.from) === stableKey(from)
      && stableKey(record.to) === stableKey(to)
      && typeof record.reason === 'string' && record.reason.trim().length > 0
      && typeof record.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.date)
      && typeof record.evidence_ref === 'string' && record.evidence_ref.trim().length > 0
      && evidenceReferenceResolves(record, artifact, options);
  });
}

function fieldCode(field) {
  return field.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
}

function compareCustody(before, after, options) {
  const findings = validateCustody(before).concat(validateCustody(after));
  CUSTODY_FIELDS.forEach(function (field) {
    const afterByIdentity = new Map(itemsFor(after, field).map(function (item) { return [identity(item), item]; }));
    itemsFor(before, field).forEach(function (item, index) {
      const key = identity(item);
      if (!afterByIdentity.has(key)) {
        findings.push(finding(
          'CUSTODY_' + field.toUpperCase() + '_DROPPED',
          '$.' + field + '[' + index + ']',
          'The handoff dropped a ' + field + ' item.',
          'error'
        ));
        return;
      }
      if (!item || typeof item !== 'object') return;
      const carried = afterByIdentity.get(key);
      PROTECTED_FIELDS.forEach(function (protectedField) {
        if (!Object.prototype.hasOwnProperty.call(item, protectedField)) return;
        const beforeValue = item[protectedField];
        const afterValue = carried && carried[protectedField];
        if (stableKey(beforeValue) === stableKey(afterValue)) return;
        const records = transitionRecords(carried);
        if (validTransition(records, key, protectedField, beforeValue, afterValue, after, options)) return;
        findings.push(finding(
          'CUSTODY_' + fieldCode(protectedField) + '_CHANGED',
          '$.' + field + '[' + index + '].' + protectedField,
          'A protected epistemic field changed without a dated reason and evidence reference.',
          'error'
        ));
      });
    });
  });
  return findings;
}

module.exports = {
  CUSTODY_FIELDS: CUSTODY_FIELDS,
  PROTECTED_FIELDS: PROTECTED_FIELDS,
  preserveCustody: preserveCustody,
  validateCustody: validateCustody,
  compareCustody: compareCustody,
  isValidEvidenceRecord: isValidEvidenceRecord,
};
