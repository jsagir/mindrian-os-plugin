'use strict';

const { finding, isApprovedContract, nonEmptyString } = require('./schema.cjs');
const { loadCatalog, getContract } = require('./registry.cjs');
const { auditArtifact } = require('./audit.cjs');

function directFailure(code, path, message) {
  return Object.freeze({
    status: 'fail',
    mode: 'direct_application',
    contract_ref: null,
    audit: null,
    recommendation: null,
    read_only: true,
    requires_approval: false,
    materializable: false,
    findings: Object.freeze([finding(code, path, message)]),
  });
}

function reviewDirectApplication(request, options) {
  const input = request || {};
  const opts = options || {};
  if (!nonEmptyString(input.contract_ref) || !input.contract_ref.includes('@')) {
    return directFailure('DIRECT_CONTRACT_REF_REQUIRED', '$.contract_ref', 'Direct application requires one exact versioned contract reference.');
  }
  const catalog = opts.catalog || loadCatalog(opts.catalog_options);
  const contract = getContract(catalog, input.contract_ref);
  if (!contract) {
    const missing = directFailure('CONTRACT_NOT_FOUND', '$.contract_ref', 'The named contract version is not in the local catalog.');
    return Object.freeze(Object.assign({}, missing, { contract_ref: input.contract_ref }));
  }
  const proposedReview = contract.status === 'proposed'
    && input.include_proposed === true
    && (input.review_context === 'fixture' || input.review_context === 'pilot');
  const audit = auditArtifact(contract, input.artifact || {}, {
    require_approved: !proposedReview,
    allow_proposed_review: proposedReview,
    review_context: input.review_context,
    needs: input.needs,
    before_artifact: input.before_artifact,
  });
  const materializable = isApprovedContract(contract) && audit.status !== 'fail'
    && audit.capability_requests.length === 0;
  const status = audit.status === 'fail'
    ? 'fail'
    : (proposedReview ? 'proposed_review_only' : (audit.status === 'pass' ? 'reviewed' : audit.status));
  return Object.freeze({
    status: status,
    mode: 'direct_application',
    contract_ref: input.contract_ref,
    audit: audit,
    recommendation: Object.freeze({
      contract_ref: input.contract_ref,
      title: contract.title,
      framework: contract.framework,
      contract_status: contract.status,
      contract_input: input.artifact || {},
      expected_return: input.expected_return || contract.produces,
      execution_policy: proposedReview ? 'review_only' : 'approval_required',
    }),
    read_only: true,
    requires_approval: materializable,
    materializable: materializable,
    findings: audit.findings,
  });
}

module.exports = { reviewDirectApplication: reviewDirectApplication };
