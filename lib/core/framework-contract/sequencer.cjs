'use strict';

const crypto = require('node:crypto');
const {
  ALLOWED_CAPABILITY_KINDS, finding, contractRef, isApprovedContract, isPlainObject,
  nonEmptyString,
} = require('./schema.cjs');
const { loadCatalog, getContract } = require('./registry.cjs');
const { capabilityRequest, requestsForNeeds } = require('./capability.cjs');

function artifactType(value) {
  if (typeof value === 'string') return value;
  if (!isPlainObject(value)) return null;
  if (Object.prototype.hasOwnProperty.call(value, 'artifact_type')) return value.artifact_type;
  if (Object.prototype.hasOwnProperty.call(value, 'type')) return value.type;
  return null;
}

function availableTypes(input) {
  const values = Array.isArray(input.available_artifacts) ? input.available_artifacts : [];
  const types = values.map(artifactType).filter(nonEmptyString);
  const representationType = artifactType(input.representation);
  if (representationType) types.push(representationType);
  return Array.from(new Set(types)).sort();
}

function artifactRecords(input) {
  const values = Array.isArray(input.available_artifacts) ? input.available_artifacts.slice() : [];
  if (isPlainObject(input.representation)) values.push(input.representation);
  return values.filter(isPlainObject);
}

function canonicalArtifactJson(value, ancestors) {
  const seen = ancestors || new WeakSet();
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    return JSON.stringify(value);
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError('Artifact validation digests require finite JSON numbers.');
    return JSON.stringify(value);
  }
  if (!value || typeof value !== 'object' || seen.has(value)) {
    throw new TypeError('Artifact validation digests require acyclic JSON values.');
  }
  seen.add(value);
  let encoded;
  if (Array.isArray(value)) {
    encoded = '[' + value.map(function (item) {
      return canonicalArtifactJson(item, seen);
    }).join(',') + ']';
  } else {
    if (!isPlainObject(value)) {
      seen.delete(value);
      throw new TypeError('Artifact validation digests require plain JSON objects.');
    }
    encoded = '{' + Object.keys(value).sort().map(function (key) {
      return JSON.stringify(key) + ':' + canonicalArtifactJson(value[key], seen);
    }).join(',') + '}';
  }
  seen.delete(value);
  return encoded;
}

function artifactValidationDigest(artifact) {
  try {
    return 'sha256:' + crypto.createHash('sha256')
      .update(canonicalArtifactJson(artifact), 'utf8')
      .digest('hex');
  } catch (error) {
    return null;
  }
}

function ownValue(value, key) {
  return isPlainObject(value) && Object.prototype.hasOwnProperty.call(value, key)
    ? value[key] : undefined;
}

function trustedValidationReceipt(artifact, missing, options) {
  const store = options && options.validation_receipt_store;
  const receiptRef = ownValue(artifact, 'validation_receipt_ref');
  const artifactContractRef = ownValue(artifact, 'contract_ref');
  if (!(store instanceof Map) || !nonEmptyString(receiptRef)) return null;
  const receipt = store.get(receiptRef);
  if (!isPlainObject(receipt)
    || ownValue(receipt, 'receipt_id') !== receiptRef
    || ownValue(receipt, 'validation_status') !== 'pass'
    || ownValue(receipt, 'contract_ref') !== artifactContractRef
    || ownValue(receipt, 'artifact_type') !== missing
    || ownValue(receipt, 'artifact_digest') !== artifactValidationDigest(artifact)) return null;
  return receipt;
}

function validatedExistingArtifact(input, missing, catalog, options) {
  return artifactRecords(input).find(function (artifact) {
    const artifactContractRef = ownValue(artifact, 'contract_ref');
    if (artifactType(artifact) !== missing || ownValue(artifact, 'validation_status') !== 'pass'
      || !nonEmptyString(artifactContractRef)) return false;
    if (!trustedValidationReceipt(artifact, missing, options)) return false;
    const contract = getContract(catalog, artifactContractRef);
    return isApprovedContract(contract)
      && Array.isArray(contract.produces)
      && contract.produces.includes(missing);
  }) || null;
}

function representationPresent(value) {
  return nonEmptyString(value) || nonEmptyString(artifactType(value));
}

function gapState(gap) {
  if (!gap || typeof gap !== 'object' || !nonEmptyString(gap.statement)) {
    return { valid: false, code: 'GAP_NOT_ESTABLISHED', message: 'Name the performance gap before hiring another method.' };
  }
  const evidenceRefs = Array.isArray(gap.evidence_refs) ? gap.evidence_refs.filter(nonEmptyString) : [];
  const hasSource = evidenceRefs.length > 0 || nonEmptyString(gap.source_ref);
  const numeric = function (value) {
    return typeof value === 'number'
      || (typeof value === 'string' && value.trim().length > 0 && Number.isFinite(Number(value)));
  };
  const containsNumbers = [gap.baseline, gap.current, gap.target].some(numeric);
  if (!containsNumbers) {
    if (!hasSource) return { valid: false, code: 'GAP_NOT_MEASURED', message: 'Support a qualitative gap with inspected evidence before choosing a method.' };
    return { valid: true, quantitative: false };
  }
  if (!hasSource) {
    return { valid: false, code: 'GAP_SOURCE_REQUIRED', message: 'The measured numbers need a source before they can drive sequencing.' };
  }
  if (!(nonEmptyString(gap.measure) || nonEmptyString(gap.definition) || nonEmptyString(gap.metric_definition))) {
    return { valid: false, code: 'GAP_MEASURE_REQUIRED', message: 'Define what the quantitative measure means.' };
  }
  if (!nonEmptyString(gap.unit)) {
    return { valid: false, code: 'GAP_UNIT_REQUIRED', message: 'Name the unit used by the quantitative gap.' };
  }
  if (!(nonEmptyString(gap.population) || nonEmptyString(gap.boundary))) {
    return { valid: false, code: 'GAP_POPULATION_REQUIRED', message: 'Name the population or boundary covered by the quantitative gap.' };
  }
  if (!nonEmptyString(gap.time_period)) {
    return { valid: false, code: 'GAP_TIME_PERIOD_REQUIRED', message: 'Name the time period covered by the quantitative gap.' };
  }
  return { valid: true, quantitative: true };
}

function returnTargetPresent(value) {
  if (nonEmptyString(value)) return true;
  if (!value || typeof value !== 'object') return false;
  if (nonEmptyString(value.question) || nonEmptyString(value.decision)) return true;
  return ['what', 'who', 'why', 'would_pay'].every(function (key) { return nonEmptyString(value[key]); });
}

function scoreContract(contract, missing, types) {
  const produces = Array.isArray(contract.produces) ? contract.produces : [];
  const accepts = Array.isArray(contract.accepts) ? contract.accepts : [];
  if (!produces.includes(missing)) return null;
  const matchingInputs = accepts.filter(function (type) { return types.includes(type); });
  if (accepts.length > 0 && matchingInputs.length === 0) return null;
  return {
    contract: contract,
    score: 100 + (matchingInputs.length * 10) + (accepts.length === 0 ? 1 : 0),
    matched_inputs: matchingInputs.sort(),
  };
}

function plainReason(missing, matchedInputs) {
  if (matchedInputs.length > 0) {
    return 'This method can use the available ' + matchedInputs.join(' and ') + ' work to produce the missing ' + missing + '.';
  }
  return 'This method can produce the missing ' + missing + ' without requiring another framework artifact first.';
}

function selectionEnvelope(scored, missing, returnTarget) {
  const contract = scored.contract;
  return Object.freeze({
    contract_ref: contractRef(contract),
    title: contract.title,
    framework: contract.framework,
    contract_status: contract.status,
    pilot_status: contract.status === 'proposed' ? 'proposed_contract' : null,
    execution_policy: contract.status === 'proposed' ? 'review_only' : 'approval_required',
    materializable: contract.status !== 'proposed' && isApprovedContract(contract),
    produces: missing,
    matched_inputs: Object.freeze(scored.matched_inputs.slice()),
    rationale: plainReason(missing, scored.matched_inputs),
    return_to_use_case: returnTarget,
    requires_approval: true,
  });
}

function pendingCapabilities(contract, input, ref) {
  const missing = Array.isArray(input.missing_capabilities) ? input.missing_capabilities : [];
  const requestedSlots = input.capability_slot_ids && typeof input.capability_slot_ids === 'object'
    ? input.capability_slot_ids : {};
  const needs = [];
  const seen = new Set();
  missing.forEach(function (entry) {
    const kind = typeof entry === 'string' ? entry : entry && entry.kind;
    if (!ALLOWED_CAPABILITY_KINDS.includes(kind) || seen.has(kind)) return;
    seen.add(kind);
    needs.push({
      kind: kind,
      slot_id: entry && typeof entry === 'object' && nonEmptyString(entry.slot_id)
        ? entry.slot_id : (nonEmptyString(requestedSlots[kind]) ? requestedSlots[kind] : null),
      path: entry && typeof entry === 'object' && nonEmptyString(entry.path)
        ? entry.path : '$.missing_capabilities',
      reason: entry && typeof entry === 'object' && nonEmptyString(entry.reason)
        ? entry.reason : 'The chosen method requires the declared ' + kind + ' capability before it can continue.',
      context: { missing_artifact: input.missing_artifact },
    });
  });
  const evidenceMissing = input.evidence_available === false || input.evidence_status === 'missing';
  if (evidenceMissing) {
    if (!seen.has('research')) {
      needs.push({
        kind: 'research',
        slot_id: nonEmptyString(requestedSlots.research) ? requestedSlots.research : null,
        path: '$.evidence_status',
        reason: 'The chosen method needs evidence that is not available yet.',
        context: { missing_artifact: input.missing_artifact },
      });
    }
  }
  return requestsForNeeds(contract, needs, ref);
}

function selectedResult(scored, input, trace, machineAudit) {
  const recommendation = selectionEnvelope(scored, input.missing_artifact, input.return_to_use_case);
  const capabilities = pendingCapabilities(scored.contract, input, recommendation.contract_ref);
  const base = {
    handled: true,
    stage: 'hire',
    trace: Object.freeze(trace.slice()),
    recommendation: recommendation,
  };
  if (machineAudit) base.machine_audit = machineAudit;
  if (capabilities.unmatched.length > 0 || capabilities.ambiguous.length > 0) {
    const capabilityFindings = capabilities.unmatched.map(function (need) {
      return finding(need.resolution_code || 'CAPABILITY_SLOT_UNDECLARED', need.path || '$', 'The selected contract does not declare the required ' + need.kind + ' capability slot.');
    }).concat(capabilities.ambiguous.map(function (need) {
      return finding('CAPABILITY_SLOT_AMBIGUOUS', need.path || '$', 'More than one ' + need.kind + ' slot exists; name the stable slot_id.');
    }));
    return Object.freeze(Object.assign(base, {
      status: 'blocked',
      findings: Object.freeze(capabilityFindings),
      capability_requests: Object.freeze([]),
    }));
  }
  if (capabilities.requests.length > 0) {
    return Object.freeze(Object.assign(base, {
      status: 'needs_capability',
      findings: Object.freeze([]),
      capability_requests: Object.freeze(capabilities.requests),
    }));
  }
  return Object.freeze(Object.assign(base, {
    status: scored.contract.status === 'proposed' ? 'review_only' : 'recommendation',
    findings: Object.freeze([]),
    capability_requests: Object.freeze([]),
  }));
}

function sequenceNext(input, options) {
  if (input === undefined || input === null) {
    return Object.freeze({ handled: false, status: 'legacy', reason: 'framework_contract_v2_input_absent' });
  }
  const opts = options || {};
  const trace = [];
  if (!representationPresent(input.representation)) {
    return Object.freeze({
      handled: true,
      status: 'blocked',
      stage: 'representation',
      trace: Object.freeze(trace),
      findings: Object.freeze([finding('REPRESENTATION_REQUIRED', '$.representation', 'Represent the domain or system before selecting another framework.')]),
    });
  }
  trace.push('representation');
  const gap = gapState(input.measured_gap);
  if (!gap.valid) {
    return Object.freeze({
      handled: true,
      status: 'blocked',
      stage: 'gap',
      trace: Object.freeze(trace),
      findings: Object.freeze([finding(gap.code, '$.measured_gap', gap.message)]),
    });
  }
  trace.push('measured_gap');
  if (!nonEmptyString(input.missing_artifact)) {
    return Object.freeze({
      handled: true,
      status: 'blocked',
      stage: 'gap',
      trace: Object.freeze(trace),
      findings: Object.freeze([finding('MISSING_ARTIFACT_REQUIRED', '$.missing_artifact', 'Name the missing output, not a framework name.')]),
    });
  }
  if (!returnTargetPresent(input.return_to_use_case)) {
    return Object.freeze({
      handled: true,
      status: 'blocked',
      stage: 'return',
      trace: Object.freeze(trace),
      findings: Object.freeze([finding('RETURN_TARGET_REQUIRED', '$.return_to_use_case', 'Name the use case or decision this work must return to.')]),
    });
  }
  const catalog = opts.catalog || loadCatalog(opts.catalog_options);
  const types = availableTypes(input);
  if (types.includes(input.missing_artifact)) {
    trace.push('missing_artifact_satisfied');
    const validated = validatedExistingArtifact(input, input.missing_artifact, catalog, opts);
    if (!validated) {
      return Object.freeze({
        handled: true,
        status: 'present_unreviewed',
        stage: 'review',
        trace: Object.freeze(trace),
        return_to_use_case: input.return_to_use_case,
        findings: Object.freeze([finding(
          'EXISTING_ARTIFACT_UNVALIDATED',
          '$.available_artifacts',
          'The required artifact is present but lacks a server-issued validation receipt bound to its exact digest and approved producing contract.'
        )]),
        rationale: 'Review the existing artifact before returning it to the decision.',
      });
    }
    trace.push('return');
    return Object.freeze({
      handled: true,
      status: 'complete',
      stage: 'return',
      trace: Object.freeze(trace),
      return_to_use_case: input.return_to_use_case,
      rationale: 'The required artifact already exists, so no additional framework is hired.',
    });
  }
  trace.push('missing_artifact');
  const contracts = Array.isArray(catalog.contracts) ? catalog.contracts : [];
  const includeProposed = opts.include_proposed === true;
  const scored = contracts
    .filter(function (contract) {
      return isApprovedContract(contract) || (includeProposed && contract && contract.status === 'proposed');
    })
    .map(function (contract) { return scoreContract(contract, input.missing_artifact, types); })
    .filter(Boolean)
    .sort(function (a, b) {
      return b.score - a.score || contractRef(a.contract).localeCompare(contractRef(b.contract));
    });
  if (scored.length === 0) {
    const request = capabilityRequest('framework_search', {
      slot_id: 'framework-search',
      reason: 'No approved local contract can turn the available work into the missing ' + input.missing_artifact + '.',
      required_input: { available_artifact_types: types, missing_artifact: input.missing_artifact },
      produces: 'candidate_framework_contracts',
      context: { return_to_use_case: input.return_to_use_case },
    });
    return Object.freeze({
      handled: true,
      status: 'unresolved',
      stage: 'hire',
      trace: Object.freeze(trace),
      recommendation: null,
      findings: Object.freeze([finding('NO_APPROVED_CONTRACT_FIT', '$.missing_artifact', 'No approved local method contract fits this missing output and available input.')]),
      capability_requests: Object.freeze([request]),
    });
  }
  trace.push('contract_io_fit');
  const topScore = scored[0].score;
  const equalFit = scored.filter(function (item) { return item.score === topScore; });
  if (equalFit.length > 1) {
    const preferred = nonEmptyString(opts.preferred_contract_ref)
      ? equalFit.find(function (item) { return contractRef(item.contract) === opts.preferred_contract_ref; })
      : null;
    if (preferred) {
      return selectedResult(preferred, input, trace, Object.freeze({
          equal_fit_candidates: Object.freeze(equalFit.map(function (item) {
            return selectionEnvelope(item, input.missing_artifact, input.return_to_use_case);
          })),
          tie_breaker: Object.freeze({ kind: 'declared_preference', contract_ref: opts.preferred_contract_ref }),
      }));
    }
    const displayOptions = equalFit.slice().sort(function (a, b) {
      return String(a.contract.title).localeCompare(String(b.contract.title))
        || contractRef(a.contract).localeCompare(contractRef(b.contract));
    });
    return Object.freeze({
      handled: true,
      status: 'needs_decision',
      stage: 'hire',
      trace: Object.freeze(trace),
      recommendation: null,
      decision_gate: Object.freeze({
        question: 'Which of these equally fitting methods should produce the missing ' + input.missing_artifact + '?',
        options: Object.freeze(displayOptions.slice(0, 3).map(function (item) {
          return selectionEnvelope(item, input.missing_artifact, input.return_to_use_case);
        })),
        omitted_count: Math.max(0, equalFit.length - 3),
        requires_human_choice: true,
      }),
      machine_audit: Object.freeze({
        equal_fit_candidates: Object.freeze(equalFit.map(function (item) {
          return selectionEnvelope(item, input.missing_artifact, input.return_to_use_case);
        })),
        display_order_only: 'title_then_contract_ref',
      }),
      findings: Object.freeze([finding('HUMAN_SELECTION_REQUIRED', '$.missing_artifact', 'Two or more approved contracts have equal input/output fit.')]),
    });
  }
  return selectedResult(scored[0], input, trace, null);
}

module.exports = {
  sequenceNext: sequenceNext,
  gapState: gapState,
  artifactValidationDigest: artifactValidationDigest,
};
