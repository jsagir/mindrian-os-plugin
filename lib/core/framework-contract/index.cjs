'use strict';

const schema = require('./schema.cjs');
const registry = require('./registry.cjs');
const custody = require('./custody.cjs');
const profiles = require('./profiles.cjs');
const capability = require('./capability.cjs');
const audit = require('./audit.cjs');
const sequencer = require('./sequencer.cjs');
const materialize = require('./materialize.cjs');
const presenter = require('./presenter.cjs');
const directApplication = require('./direct-application.cjs');
const worksheets = require('./worksheets.cjs');
const profileRegistry = require('./profile-registry.cjs');

module.exports = Object.freeze({
  SCHEMA_VERSION: schema.SCHEMA_VERSION,
  ALLOWED_CAPABILITY_KINDS: schema.ALLOWED_CAPABILITY_KINDS,
  ALLOWED_AUTHORITY_KINDS: schema.ALLOWED_AUTHORITY_KINDS,
  ALLOWED_SOURCE_STATUSES: schema.ALLOWED_SOURCE_STATUSES,
  ALLOWED_AUTHORITY_STRENGTHS: schema.ALLOWED_AUTHORITY_STRENGTHS,
  REGISTERED_PROFILE_IDS: profileRegistry.REGISTERED_PROFILE_IDS,
  validateContract: schema.validateContract,
  contractRef: schema.contractRef,
  isApprovedContract: schema.isApprovedContract,
  loadCatalog: registry.loadCatalog,
  getContract: registry.getContract,
  loadAdapters: registry.loadAdapters,
  validateProfile: profiles.validateProfile,
  auditArtifact: audit.auditArtifact,
  preserveCustody: custody.preserveCustody,
  validateCustody: custody.validateCustody,
  compareCustody: custody.compareCustody,
  capabilityRequest: capability.capabilityRequest,
  requestsForNeeds: capability.requestsForNeeds,
  resolveNeedSlot: capability.resolveNeedSlot,
  sequenceNext: sequencer.sequenceNext,
  gapState: sequencer.gapState,
  prepareMaterialization: materialize.prepareMaterialization,
  materializeApprovedSelection: materialize.materializeApprovedSelection,
  canonicalHandoffHash: materialize.canonicalHash,
  ARTIFACT_LABELS: presenter.ARTIFACT_LABELS,
  artifactLabel: presenter.artifactLabel,
  presentFrameworkResult: presenter.presentResult,
  reviewDirectApplication: directApplication.reviewDirectApplication,
  DEFAULT_WORKSHEETS_FILE: worksheets.DEFAULT_WORKSHEETS_FILE,
  WORKSHEET_PRIMITIVES: worksheets.WORKSHEET_PRIMITIVES,
  EPISTEMIC_STATUSES: worksheets.EPISTEMIC_STATUSES,
  CONTRIBUTION_ORIGINS: worksheets.CONTRIBUTION_ORIGINS,
  VALIDATION_STATUSES: worksheets.VALIDATION_STATUSES,
  EMPIRICAL_VALIDITY_VALUES: worksheets.EMPIRICAL_VALIDITY_VALUES,
  validateWorksheet: worksheets.validateWorksheet,
  validateWorksheetCatalog: worksheets.validateWorksheetCatalog,
  loadWorksheets: worksheets.loadWorksheets,
  getWorksheet: worksheets.getWorksheet,
});
