'use strict';

const { finding, validateContract, contractRef, isApprovedContract } = require('./schema.cjs');
const { validateProfile } = require('./profiles.cjs');
const { compareCustody, validateCustody } = require('./custody.cjs');
const { requestsForNeeds } = require('./capability.cjs');

function artifactType(artifact) {
  if (!artifact || typeof artifact !== 'object') return null;
  return artifact.artifact_type || artifact.type || null;
}

function auditArtifact(contract, artifact, options) {
  const opts = options || {};
  const findings = validateContract(contract, '$.contract').slice();
  const ref = contractRef(contract);
  const proposed = contract && contract.status === 'proposed';
  const labeledReview = opts.allow_proposed_review === true
    && (opts.review_context === 'fixture' || opts.review_context === 'pilot');
  if (proposed) {
    findings.push(finding(
      'PROPOSED_REVIEW_ONLY',
      '$.contract.status',
      'This proposed contract may be reviewed only in an explicitly labeled fixture or pilot and cannot materialize or execute.',
      labeledReview ? 'warning' : 'error'
    ));
  } else if (opts.require_approved !== false && !isApprovedContract(contract)) {
    findings.push(finding('CONTRACT_NOT_APPROVED', '$.contract.status', 'Only a validated, approved contract can govern a production run.'));
  }
  const type = artifactType(artifact);
  if (opts.require_artifact_type === true
    && Array.isArray(contract && contract.accepts)
    && contract.accepts.length > 0
    && !type) {
    findings.push(finding('ARTIFACT_TYPE_REQUIRED', '$.artifact_type', 'A materialized contract input must name its artifact type.'));
  }
  if (type && Array.isArray(contract && contract.accepts) && contract.accepts.length > 0 && !contract.accepts.includes(type)) {
    findings.push(finding('ARTIFACT_TYPE_NOT_ACCEPTED', '$.artifact_type', 'Contract ' + ref + ' does not accept artifact type "' + type + '".'));
  }
  const profileResult = validateProfile(contract && contract.profile, artifact || {}, opts);
  findings.push.apply(findings, profileResult.findings);
  findings.push.apply(findings, validateCustody(artifact || {}));
  if (opts.before_artifact) findings.push.apply(findings, compareCustody(opts.before_artifact, artifact || {}, opts));

  const allNeeds = profileResult.needs.concat(Array.isArray(opts.needs) ? opts.needs : []);
  const capabilities = requestsForNeeds(contract, allNeeds, ref);
  capabilities.unmatched.forEach(function (need) {
    findings.push(finding(
      need.resolution_code || 'CAPABILITY_SLOT_UNDECLARED',
      need.path || '$',
      'The profile requires ' + need.kind + ' but the named capability slot is not declared by this contract.'
    ));
  });
  capabilities.ambiguous.forEach(function (need) {
    findings.push(finding(
      'CAPABILITY_SLOT_AMBIGUOUS',
      need.path || '$',
      'More than one ' + need.kind + ' slot is declared; the need must name one stable slot_id.'
    ));
  });
  const hasError = findings.some(function (item) { return item.severity !== 'warning'; });
  const status = hasError ? 'fail' : (capabilities.requests.length > 0 ? 'needs_capability' : 'pass');
  return Object.freeze({
    status: status,
    contract_ref: ref,
    profile: contract && contract.profile || null,
    findings: Object.freeze(findings),
    capability_requests: Object.freeze(capabilities.requests),
    execution_policy: proposed ? 'review_only' : 'approved_only',
    materializable: proposed ? false : isApprovedContract(contract),
    artifact: artifact || {},
    open_items: Object.freeze(allNeeds.slice()),
  });
}

module.exports = { auditArtifact: auditArtifact };
