'use strict';

const crypto = require('node:crypto');
const path = require('node:path');
const {
  ALLOWED_CAPABILITY_KINDS,
  deepFreeze,
  finding,
  isApprovedContract,
  isPlainObject,
  nonEmptyString,
} = require('./schema.cjs');
const {
  loadCatalog, getContract, loadAdapters, validateAdapter,
} = require('./registry.cjs');
const { auditArtifact } = require('./audit.cjs');
const { validateCustody } = require('./custody.cjs');

const CUSTODY_FIELDS = Object.freeze(['evidence', 'assumptions', 'unknowns', 'counterevidence']);
const GRANT_KEYS = new Set([
  'request_id', 'contract_ref', 'kind', 'slot_id', 'approved', 'auto_run',
  'approval_ref', 'audited_need',
]);
const NEED_KEYS = new Set(['code', 'path', 'reason']);

function selectedRef(selection) {
  if (!selection || typeof selection !== 'object') return null;
  if (nonEmptyString(selection.contract_ref)) return selection.contract_ref;
  if (selection.recommendation && nonEmptyString(selection.recommendation.contract_ref)) {
    return selection.recommendation.contract_ref;
  }
  if (selection.selected && nonEmptyString(selection.selected.contract_ref)) {
    return selection.selected.contract_ref;
  }
  return null;
}

function selectedAdapterPin(selection) {
  if (!selection || typeof selection !== 'object') return { surface: null, sub_mode: null };
  const source = selection.recommendation && typeof selection.recommendation === 'object'
    ? selection.recommendation : selection;
  return {
    surface: nonEmptyString(source.surface) ? source.surface : null,
    sub_mode: nonEmptyString(source.sub_mode) ? source.sub_mode : null,
  };
}

function failure(ref, code, pathValue, message, extra) {
  return deepFreeze(Object.assign({
    status: 'fail',
    contract_ref: ref || null,
    workflow: [],
    adapter: null,
    findings: [finding(code, pathValue, message)],
  }, extra || {}));
}

function failureFromFindings(ref, findings, extra) {
  return deepFreeze(Object.assign({
    status: 'fail',
    contract_ref: ref || null,
    workflow: [],
    adapter: null,
    findings: findings.slice(),
  }, extra || {}));
}

function jsonClone(value, ancestors) {
  const seen = ancestors || new WeakSet();
  if (value && typeof value === 'object') {
    if (seen.has(value)) throw new TypeError('Circular JSON value');
    seen.add(value);
  }
  if (Array.isArray(value)) {
    const arrayOut = value.map(function (item) { return jsonClone(item, seen); });
    seen.delete(value);
    return arrayOut;
  }
  if (isPlainObject(value)) {
    const out = {};
    Object.keys(value).sort().forEach(function (key) {
      const cloned = jsonClone(value[key], seen);
      if (cloned !== undefined) {
        // Assignment to an own __proto__ key invokes Object.prototype's
        // legacy setter and silently turns attacker-controlled JSON into the
        // clone's prototype. Define every key as data instead. This also
        // keeps constructor/prototype-shaped keys as ordinary canonical JSON
        // fields, so they remain bound by approval and replay digests.
        Object.defineProperty(out, key, {
          value: cloned,
          enumerable: true,
          configurable: true,
          writable: true,
        });
      }
    });
    seen.delete(value);
    return out;
  }
  if (value && typeof value === 'object') seen.delete(value);
  if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) return value;
  return undefined;
}

function stableStringify(value) {
  return JSON.stringify(jsonClone(value));
}

function isJsonValue(value, ancestors) {
  const seen = ancestors || new WeakSet();
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (!value || typeof value !== 'object' || seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) {
    const validArray = value.every(function (item) { return isJsonValue(item, seen); });
    seen.delete(value);
    return validArray;
  }
  if (isPlainObject(value)) {
    const validObject = Object.keys(value).every(function (key) {
      return isJsonValue(value[key], seen);
    });
    seen.delete(value);
    return validObject;
  }
  seen.delete(value);
  return false;
}

function canonicalHash(value) {
  return crypto.createHash('sha256').update(stableStringify(value), 'utf8').digest('hex');
}

function resolverFor(options) {
  let candidate = options && options.resolver ? options.resolver : null;
  if (!candidate) {
    try {
      candidate = require(path.join(__dirname, '..', '..', 'workflow', 'command-resolver.cjs'));
    } catch (error) {
      return null;
    }
  }
  if (!candidate || typeof candidate.resolveFrameworkName !== 'function'
    || typeof candidate.composeWorkflow !== 'function') return null;
  return candidate;
}

function resolveIdentity(handoff, options, ref) {
  const opts = options || {};
  const suppliedPrincipal = nonEmptyString(handoff && handoff.principal) ? handoff.principal : null;
  const suppliedSession = nonEmptyString(handoff && handoff.session) ? handoff.session : null;
  const trustedPrincipal = nonEmptyString(opts.principal) ? opts.principal : null;
  const trustedSession = nonEmptyString(opts.session) ? opts.session : null;
  if (!trustedPrincipal && !trustedSession) {
    return { error: failure(ref, 'TRUSTED_IDENTITY_REQUIRED', '$.options', 'A trusted runtime principal or session is required; handoff identity is not authority.') };
  }
  if (trustedPrincipal && suppliedPrincipal && trustedPrincipal !== suppliedPrincipal) {
    return { error: failure(ref, 'PRINCIPAL_MISMATCH', '$.selection.handoff.principal', 'The supplied principal does not match the trusted runtime principal.') };
  }
  if (trustedSession && suppliedSession && trustedSession !== suppliedSession) {
    return { error: failure(ref, 'SESSION_MISMATCH', '$.selection.handoff.session', 'The supplied session does not match the trusted runtime session.') };
  }
  return { principal: trustedPrincipal, session: trustedSession };
}

function validateCapabilityGrants(contract, grants, ref) {
  const findings = [];
  const slots = Array.isArray(contract.capability_slots) ? contract.capability_slots : [];
  const seen = new Set();
  grants.forEach(function (grant, index) {
    const base = '$.selection.handoff.capability_plan.grants[' + index + ']';
    if (!isPlainObject(grant)) {
      findings.push(finding('CAPABILITY_GRANT_INVALID', base, 'A capability grant must be a structured object.'));
      return;
    }
    if (Object.keys(grant).some(function (key) { return !GRANT_KEYS.has(key); })) {
      findings.push(finding('CAPABILITY_GRANT_INVALID', base, 'A capability grant contains an undeclared field.'));
    }
    if (!ALLOWED_CAPABILITY_KINDS.includes(grant.kind) || !nonEmptyString(grant.slot_id)) {
      findings.push(finding('CAPABILITY_GRANT_INVALID', base, 'A capability grant requires an allowed kind and stable slot_id.'));
    }
    const slot = slots.find(function (candidate) {
      return candidate && candidate.id === grant.slot_id && candidate.kind === grant.kind;
    });
    if (!slot) {
      findings.push(finding('CAPABILITY_GRANT_INVALID', base, 'The grant kind and slot_id must exactly match a declared contract capability slot.'));
    }
    if (grant.contract_ref !== undefined && grant.contract_ref !== ref) {
      findings.push(finding('CAPABILITY_GRANT_INVALID', base + '.contract_ref', 'A grant cannot be reused across contract versions.'));
    }
    if (grant.approved !== true || grant.auto_run !== false || !nonEmptyString(grant.approval_ref)) {
      findings.push(finding('CAPABILITY_GRANT_INVALID', base, 'A grant requires approved true, auto_run false, and a non-empty approval_ref.'));
    }
    if (!isPlainObject(grant.audited_need)
      || Object.keys(grant.audited_need).some(function (key) { return !NEED_KEYS.has(key); })
      || !nonEmptyString(grant.audited_need.code)
      || !nonEmptyString(grant.audited_need.path)
      || !nonEmptyString(grant.audited_need.reason)) {
      findings.push(finding('CAPABILITY_GRANT_INVALID', base + '.audited_need', 'A grant must bind a structured audited need with code, path, and reason.'));
    }
    if (nonEmptyString(grant.slot_id)) {
      if (seen.has(grant.slot_id)) {
        findings.push(finding('CAPABILITY_GRANT_INVALID', base + '.slot_id', 'A capability slot may be granted only once in a plan.'));
      }
      seen.add(grant.slot_id);
    }
  });
  return findings;
}

function validateHandoff(selection, options, contract, ref) {
  const handoff = selection && selection.handoff;
  if (!isPlainObject(handoff)) {
    return { error: failure(ref, 'HANDOFF_REQUIRED', '$.selection.handoff', 'Materialization requires the normalized contract input and expected return.') };
  }
  const identity = resolveIdentity(handoff, options, ref);
  if (identity.error) return identity;
  if (!Object.prototype.hasOwnProperty.call(handoff, 'contract_input')) {
    return { error: failure(ref, 'CONTRACT_INPUT_REQUIRED', '$.selection.handoff.contract_input', 'The handoff must bind the exact contract input.') };
  }
  if (!Object.prototype.hasOwnProperty.call(handoff, 'expected_return')) {
    return { error: failure(ref, 'EXPECTED_RETURN_REQUIRED', '$.selection.handoff.expected_return', 'The handoff must bind the expected return to the originating use case.') };
  }
  if (!isJsonValue(handoff.contract_input) || !isJsonValue(handoff.expected_return)) {
    return { error: failure(ref, 'HANDOFF_JSON_INVALID', '$.selection.handoff', 'Contract input and expected return must be finite JSON values.') };
  }
  const capabilityPlan = handoff.capability_plan;
  if (!isPlainObject(capabilityPlan) || !/^\d+\.\d+\.\d+$/.test(String(capabilityPlan.version || ''))
    || !Array.isArray(capabilityPlan.grants) || !isJsonValue(capabilityPlan.grants)) {
    return { error: failure(ref, 'CAPABILITY_PLAN_REQUIRED', '$.selection.handoff.capability_plan', 'A semantic-versioned capability plan with a grants array is required.') };
  }
  const grantFindings = validateCapabilityGrants(contract, capabilityPlan.grants, ref);
  if (grantFindings.length > 0) return { error: failureFromFindings(ref, grantFindings) };
  if (!nonEmptyString(handoff.idempotency_key)) {
    return { error: failure(ref, 'IDEMPOTENCY_KEY_REQUIRED', '$.selection.handoff.idempotency_key', 'A non-empty idempotency key is required.') };
  }
  if (!isPlainObject(handoff.custody) || !isJsonValue(handoff.custody) || CUSTODY_FIELDS.some(function (field) {
    return !Array.isArray(handoff.custody[field]);
  })) {
    return { error: failure(ref, 'CUSTODY_REQUIRED', '$.selection.handoff.custody', 'Custody must carry evidence, assumptions, unknowns, and counterevidence arrays.') };
  }
  const custodyFindings = validateCustody({ custody: handoff.custody });
  if (custodyFindings.length > 0) return { error: failureFromFindings(ref, custodyFindings) };
  return {
    value: {
      contract_input: jsonClone(handoff.contract_input),
      expected_return: jsonClone(handoff.expected_return),
      capability_plan: {
        version: capabilityPlan.version.trim(),
        grants: jsonClone(capabilityPlan.grants),
      },
      principal: identity.principal,
      session: identity.session,
      idempotency_key: handoff.idempotency_key.trim(),
      custody: jsonClone(handoff.custody),
    },
  };
}

function resolveContractAndAdapter(selection, options) {
  const opts = options || {};
  const ref = selectedRef(selection);
  if (!ref) return { error: failure(null, 'SELECTION_REQUIRED', '$.selection', 'A versioned contract selection is required.') };
  if (selection && Array.isArray(selection.capability_requests) && selection.capability_requests.length > 0) {
    return { error: failure(ref, 'CAPABILITY_PENDING', '$.selection.capability_requests', 'Resolve the declared capability before materializing the framework run.') };
  }
  const catalog = opts.catalog || loadCatalog(opts.catalog_options);
  const contract = getContract(catalog, ref);
  if (!contract) return { error: failure(ref, 'CONTRACT_NOT_FOUND', '$.selection.contract_ref', 'The selected contract version is not in the local catalog.') };
  if (contract.status === 'proposed') {
    return { error: failure(ref, 'PROPOSED_REVIEW_ONLY', '$.contract.status', 'Proposed contracts are review-only and cannot be materialized.') };
  }
  if (!isApprovedContract(contract)) {
    return { error: failure(ref, 'CONTRACT_NOT_APPROVED', '$.contract.status', 'Only a ratified, validated, approved contract can be materialized.') };
  }
  const activeResolver = resolverFor(opts);
  if (!activeResolver) {
    return { error: failure(ref, 'RESOLVER_INVALID', '$.options.resolver', 'The injected resolver must expose resolveFrameworkName and composeWorkflow.') };
  }
  let resolverNameResult;
  try {
    resolverNameResult = activeResolver.resolveFrameworkName(contract.framework);
  } catch (error) {
    return { error: failure(ref, 'RESOLVER_FAILURE', '$.contract.framework', 'The command resolver failed while resolving the framework label.') };
  }
  if (!resolverNameResult || !Array.isArray(resolverNameResult.commands)
    || resolverNameResult.commands.length === 0
    || resolverNameResult.commands.some(function (command) { return !nonEmptyString(command); })) {
    return { error: failure(ref, 'RESOLVER_COMMAND_UNAVAILABLE', '$.contract.framework', 'The existing command resolver has no command for this framework label.') };
  }
  const adapterCatalog = opts.adapters || loadAdapters(opts.adapter_options);
  const adapters = Array.isArray(adapterCatalog.adapters)
    ? adapterCatalog.adapters.filter(function (adapter, index) {
      return validateAdapter(adapter, '$.adapters[' + index + ']').length === 0;
    }) : [];
  const contractPins = adapters.filter(function (adapter) {
    return Array.isArray(adapter.contract_refs) && adapter.contract_refs.includes(ref);
  });
  if (contractPins.length === 0) return { error: failure(ref, 'ADAPTER_PIN_MISSING', '$.adapters', 'No adapter pins this exact contract version.') };
  const profilePins = contractPins.filter(function (adapter) {
    return adapter.profile_id === contract.profile && adapter.profile_version === contract.version;
  });
  if (profilePins.length === 0) return { error: failure(ref, 'ADAPTER_PROFILE_MISMATCH', '$.adapters', 'The adapter profile pin does not match the selected contract profile and version.') };
  const requested = selectedAdapterPin(selection);
  const matching = profilePins.filter(function (adapter) {
    if (requested.surface && adapter.surface !== requested.surface) return false;
    if (requested.sub_mode && adapter.sub_mode !== requested.sub_mode) return false;
    return true;
  });
  if (matching.length === 0) return { error: failure(ref, 'ADAPTER_PIN_MISSING', '$.selection', 'The selected adapter surface or sub-mode is not pinned to this contract version.') };
  if (matching.length !== 1 || matching[0].contract_refs.length !== 1) {
    return { error: failure(ref, 'ADAPTER_PIN_AMBIGUOUS', '$.adapters', 'Materialization requires one exact adapter row; pin the surface or sub-mode when more than one fits.') };
  }
  const adapter = matching[0];
  if (!resolverNameResult.commands.includes(adapter.surface)) {
    return { error: failure(ref, 'ADAPTER_SURFACE_NOT_RESOLVER_OUTPUT', '$.adapters.surface', 'The adapter surface is not a resolver output for this framework.') };
  }
  let workflow;
  try {
    workflow = activeResolver.composeWorkflow([adapter.surface], opts.resolver_options);
  } catch (error) {
    return { error: failure(ref, 'RESOLVER_FAILURE', '$.workflow', 'The command resolver failed while composing the approved surface.') };
  }
  if (!Array.isArray(workflow) || workflow.length !== 1 || !isPlainObject(workflow[0])
    || workflow[0].command !== adapter.surface || workflow[0].unresolved === true
    || !isJsonValue(workflow[0])) {
    return { error: failure(ref, 'RESOLVER_OUTPUT_MISMATCH', '$.workflow', 'The resolver must return exactly one resolved step for the exact adapter surface.') };
  }
  return {
    ref: ref,
    contract: contract,
    adapter: adapter,
    resolver_result: {
      framework: contract.framework,
      commands: resolverNameResult.commands.slice(),
      workflow: jsonClone(workflow),
    },
  };
}

function idempotencyScope(bound) {
  return (bound.principal || '') + '|' + (bound.session || '') + '|' + bound.idempotency_key;
}

function selectionRequestDigest(selection, identity) {
  return canonicalHash({
    selection: jsonClone(selection),
    trusted_identity: { principal: identity.principal || null, session: identity.session || null },
  });
}

function registerPrepared(prepared, selection, options) {
  const registry = options && options.idempotency_registry;
  if (!(registry instanceof Map)) return null;
  const scope = idempotencyScope(prepared.bound_handoff);
  const requestDigest = selectionRequestDigest(selection, prepared.bound_handoff);
  const current = registry.get(scope);
  if (current) {
    if (current.request_digest === requestDigest && current.handoff_hash === prepared.handoff_hash
      && current.prepared) return { prepared: current.prepared };
    return { error: failure(prepared.contract_ref, 'IDEMPOTENCY_CONFLICT', '$.selection.handoff.idempotency_key', 'This idempotency key is already bound to a different request or handoff.') };
  }
  registry.set(scope, deepFreeze({
    state: 'approval_pending',
    request_digest: requestDigest,
    handoff_hash: prepared.handoff_hash,
    prepared: prepared,
    ready: null,
  }));
  return null;
}

function prepareMaterialization(selection, options) {
  const opts = options || {};
  const cached = replayEntry(selection, null, opts);
  if (cached && cached.error) return cached.error;
  if (cached && cached.entry && cached.entry.prepared) return cached.entry.prepared;
  const resolved = resolveContractAndAdapter(selection, opts);
  if (resolved.error) return resolved.error;
  const checked = validateHandoff(selection, opts, resolved.contract, resolved.ref);
  if (checked.error) return checked.error;
  const auditOptions = Object.assign({}, opts.audit_options || {}, {
    require_approved: true,
    allow_proposed_review: false,
    require_artifact_type: true,
  });
  const inputAudit = auditArtifact(resolved.contract, checked.value.contract_input, auditOptions);
  if (inputAudit.status === 'fail') {
    return failure(resolved.ref, 'CONTRACT_INPUT_AUDIT_FAILED', '$.selection.handoff.contract_input', 'The normalized contract input failed the selected profile audit.', {
      input_audit: inputAudit,
    });
  }
  if (inputAudit.status === 'needs_capability') {
    return failure(resolved.ref, 'CONTRACT_INPUT_CAPABILITY_PENDING', '$.selection.handoff.contract_input', 'The normalized contract input still requires an audited capability.', {
      input_audit: inputAudit,
    });
  }
  const contractDigest = canonicalHash(resolved.contract);
  const authorityDigest = canonicalHash({
    authority: resolved.contract.authority,
    ratification: resolved.contract.ratification,
  });
  const adapterDigest = canonicalHash(resolved.adapter);
  const resolverDigest = canonicalHash(resolved.resolver_result);
  const auditDigest = canonicalHash(inputAudit);
  const handoff = Object.assign({
    contract_ref: resolved.ref,
    contract_profile: resolved.contract.profile,
    contract_version: resolved.contract.version,
    contract_digest: contractDigest,
    authority_digest: authorityDigest,
    adapter: {
      surface: resolved.adapter.surface,
      sub_mode: resolved.adapter.sub_mode,
    },
    adapter_digest: adapterDigest,
    resolver_digest: resolverDigest,
    audit_digest: auditDigest,
  }, checked.value);
  const hash = canonicalHash(handoff);
  const prepared = deepFreeze({
    status: 'approval_pending',
    contract_ref: resolved.ref,
    contract_profile: resolved.contract.profile,
    handoff_hash: hash,
    bound_handoff: handoff,
    adapter: jsonClone(resolved.adapter),
    resolved_workflow: resolved.resolver_result.workflow,
    input_audit: inputAudit,
    workflow: [],
    findings: [],
  });
  const registration = registerPrepared(prepared, selection, opts);
  if (registration && registration.error) return registration.error;
  if (registration && registration.prepared) return registration.prepared;
  return prepared;
}

function approvalBinding(prepared, approval) {
  const bound = prepared.bound_handoff;
  return {
    approval_ref: approval.approval_ref,
    contract_ref: prepared.contract_ref,
    handoff_hash: prepared.handoff_hash,
    principal: bound.principal || null,
    session: bound.session || null,
    idempotency_key: bound.idempotency_key,
  };
}

function validateApproval(prepared, approval) {
  const ref = prepared.contract_ref;
  if (!approval || approval.approved !== true || !nonEmptyString(approval.approval_ref)) {
    return failure(ref, 'APPROVAL_REQUIRED', '$.approval', 'Material framework runs require an explicit approval reference.');
  }
  if (approval.contract_ref !== ref || approval.handoff_hash !== prepared.handoff_hash) {
    return failure(ref, 'STALE_APPROVAL', '$.approval', 'Approval is bound to a different contract version or handoff.');
  }
  const bound = prepared.bound_handoff;
  if (approval.idempotency_key !== bound.idempotency_key) {
    return failure(ref, 'IDEMPOTENCY_CONFLICT', '$.approval.idempotency_key', 'The approval idempotency key does not match the bound handoff.');
  }
  if ((bound.principal || null) !== (approval.principal || null)) {
    return failure(ref, 'APPROVAL_PRINCIPAL_MISMATCH', '$.approval.principal', 'Approval is bound to a different principal.');
  }
  if ((bound.session || null) !== (approval.session || null)) {
    return failure(ref, 'APPROVAL_SESSION_MISMATCH', '$.approval.session', 'Approval is bound to a different session.');
  }
  return null;
}

function exactBinding(record, expected) {
  if (!isPlainObject(record)) return false;
  const candidate = isPlainObject(record.binding) ? record.binding : record;
  return ['approval_ref', 'contract_ref', 'handoff_hash', 'principal', 'session', 'idempotency_key']
    .every(function (key) { return (candidate[key] || null) === (expected[key] || null); })
    && (record.approved === undefined || record.approved === true);
}

function verifyApproval(prepared, approval, options) {
  const opts = options || {};
  const binding = approvalBinding(prepared, approval);
  if (typeof opts.approval_verifier === 'function') {
    let verdict;
    try {
      verdict = opts.approval_verifier(deepFreeze(jsonClone(binding)), approval);
    } catch (error) {
      return failure(prepared.contract_ref, 'APPROVAL_VERIFICATION_FAILED', '$.approval', 'The approval verifier rejected or could not verify this binding.');
    }
    if (verdict && typeof verdict.then === 'function') {
      return failure(prepared.contract_ref, 'APPROVAL_VERIFIER_ASYNC_UNSUPPORTED', '$.options.approval_verifier', 'This synchronous runtime does not accept an asynchronous approval verifier.');
    }
    if (!(verdict === true || (isPlainObject(verdict) && verdict.verified === true))) {
      return failure(prepared.contract_ref, 'APPROVAL_VERIFICATION_FAILED', '$.approval', 'The approval verifier did not verify this exact binding.');
    }
    return null;
  }
  const store = opts.approval_store;
  if (store instanceof Map || (store && typeof store.get === 'function')) {
    let record;
    try {
      record = store.get(approval.approval_ref);
    } catch (error) {
      record = null;
    }
    if (!exactBinding(record, binding)) {
      return failure(prepared.contract_ref, 'APPROVAL_VERIFICATION_FAILED', '$.approval', 'The approval store does not contain this exact verified binding.');
    }
    return null;
  }
  return failure(prepared.contract_ref, 'APPROVAL_VERIFIER_REQUIRED', '$.options', 'Materialization requires a server-side approval verifier or approval store.');
}

function replayEntry(selection, approval, options) {
  const registry = options && options.idempotency_registry;
  if (!(registry instanceof Map)) return null;
  const handoff = selection && selection.handoff;
  if (!isPlainObject(handoff) || !nonEmptyString(handoff.idempotency_key)) return null;
  const ref = selectedRef(selection);
  const identity = resolveIdentity(handoff, options, ref);
  if (identity.error) return { error: identity.error };
  const scope = idempotencyScope({
    principal: identity.principal,
    session: identity.session,
    idempotency_key: handoff.idempotency_key.trim(),
  });
  const entry = registry.get(scope);
  if (!entry) return null;
  let requestDigest;
  try {
    requestDigest = selectionRequestDigest(selection, identity);
  } catch (error) {
    return { error: failure(ref, 'HANDOFF_JSON_INVALID', '$.selection.handoff', 'The selection must be a finite, acyclic JSON value.') };
  }
  if (!isPlainObject(entry) || entry.request_digest !== requestDigest) {
    return { error: failure(ref, 'IDEMPOTENCY_CONFLICT', '$.selection.handoff.idempotency_key', 'This idempotency key is already bound to a different request, approval, or handoff.') };
  }
  return { registry: registry, scope: scope, entry: entry };
}

function readyResult(prepared, approval) {
  const bound = prepared.bound_handoff;
  const decorated = prepared.resolved_workflow.map(function (item) {
    return Object.assign({}, jsonClone(item), {
      contract_ref: prepared.contract_ref,
      contract_profile: prepared.contract_profile,
      contract_input: jsonClone(bound.contract_input),
      expected_return: jsonClone(bound.expected_return),
      capability_grants: jsonClone(bound.capability_plan.grants),
      capability_plan_version: bound.capability_plan.version,
      approval_ref: approval.approval_ref,
      handoff_hash: prepared.handoff_hash,
      idempotency_key: bound.idempotency_key,
      custody: jsonClone(bound.custody),
      contract_digest: bound.contract_digest,
      authority_digest: bound.authority_digest,
      adapter_digest: bound.adapter_digest,
      resolver_digest: bound.resolver_digest,
      audit_digest: bound.audit_digest,
    });
  });
  return deepFreeze({
    status: 'ready',
    reused: false,
    contract_ref: prepared.contract_ref,
    contract_profile: prepared.contract_profile,
    approval_ref: approval.approval_ref,
    handoff_hash: prepared.handoff_hash,
    bound_handoff: prepared.bound_handoff,
    workflow: decorated,
    adapter: prepared.adapter,
    findings: [],
  });
}

function materializeApprovedSelection(selection, approval, options) {
  const opts = options || {};
  if (!(opts.idempotency_registry instanceof Map)) {
    return failure(selectedRef(selection), 'IDEMPOTENCY_REGISTRY_REQUIRED', '$.options.idempotency_registry', 'Materialization requires a server-owned idempotency registry so repeated approvals reuse the stored result.');
  }
  const replay = replayEntry(selection, approval, opts);
  if (replay && replay.error) return replay.error;
  if (replay && replay.entry) {
    const preparedReplay = replay.entry.prepared;
    const approvalFailure = validateApproval(preparedReplay, approval);
    if (approvalFailure) return approvalFailure;
    const verificationFailure = verifyApproval(preparedReplay, approval, opts);
    if (verificationFailure) return verificationFailure;
    if (replay.entry.ready) {
      if (replay.entry.ready.approval_ref !== approval.approval_ref) {
        return failure(preparedReplay.contract_ref, 'IDEMPOTENCY_CONFLICT', '$.approval.approval_ref', 'A completed idempotent run cannot be rebound to another approval reference.');
      }
      return deepFreeze(Object.assign({}, replay.entry.ready, { reused: true }));
    }
    const readyReplay = readyResult(preparedReplay, approval);
    replay.registry.set(replay.scope, deepFreeze({
      state: 'ready',
      request_digest: replay.entry.request_digest,
      handoff_hash: replay.entry.handoff_hash,
      prepared: preparedReplay,
      ready: readyReplay,
    }));
    return readyReplay;
  }

  const prepared = prepareMaterialization(selection, opts);
  if (prepared.status === 'fail') return prepared;
  const approvalFailure = validateApproval(prepared, approval);
  if (approvalFailure) return approvalFailure;
  const verificationFailure = verifyApproval(prepared, approval, opts);
  if (verificationFailure) return verificationFailure;
  const ready = readyResult(prepared, approval);
  const registry = opts.idempotency_registry;
  if (registry instanceof Map) {
    const scope = idempotencyScope(prepared.bound_handoff);
    const current = registry.get(scope);
    registry.set(scope, deepFreeze({
      state: 'ready',
      request_digest: current && current.request_digest
        ? current.request_digest : selectionRequestDigest(selection, prepared.bound_handoff),
      handoff_hash: prepared.handoff_hash,
      prepared: prepared,
      ready: ready,
    }));
  }
  return ready;
}

// Execution receipt ownership deliberately lives beside materialization's
// server-owned idempotency record. A repeated approval may reuse a prepared
// handoff, but it must never turn that reuse into a second side effect. The
// MCP boundary claims the record synchronously before its first await, then
// stores the JSON receipt produced by that one execution. Concurrent callers
// fail closed while the first call is in progress; later callers receive the
// exact stored receipt.
function executionRecord(materialized, options) {
  const opts = options || {};
  const ref = materialized && materialized.contract_ref;
  const registry = opts.idempotency_registry;
  if (!(registry instanceof Map)) {
    return { error: failure(ref, 'IDEMPOTENCY_REGISTRY_REQUIRED', '$.options.idempotency_registry', 'Execution requires the same server-owned idempotency registry used for materialization.') };
  }
  if (!isPlainObject(materialized) || materialized.status !== 'ready'
    || !isPlainObject(materialized.bound_handoff)
    || !nonEmptyString(materialized.bound_handoff.idempotency_key)
    || !nonEmptyString(materialized.handoff_hash)) {
    return { error: failure(ref, 'EXECUTION_HANDOFF_INVALID', '$.materialized', 'Execution requires one validated ready handoff.') };
  }
  const identity = resolveIdentity(materialized.bound_handoff, opts, ref);
  if (identity.error) return identity;
  const scope = idempotencyScope({
    principal: identity.principal,
    session: identity.session,
    idempotency_key: materialized.bound_handoff.idempotency_key,
  });
  const entry = registry.get(scope);
  if (!isPlainObject(entry) || !entry.ready
    || entry.handoff_hash !== materialized.handoff_hash
    || entry.ready.handoff_hash !== materialized.handoff_hash
    || entry.ready.approval_ref !== materialized.approval_ref) {
    return { error: failure(ref, 'IDEMPOTENCY_EXECUTION_STATE_INVALID', '$.options.idempotency_registry', 'The server-owned execution record does not match this approved handoff.') };
  }
  return { registry: registry, scope: scope, entry: entry };
}

function replaceExecutionRecord(record, updates) {
  return deepFreeze(Object.assign({}, record, updates));
}

function claimExecutionReceipt(materialized, options) {
  const located = executionRecord(materialized, options);
  if (located.error) return { status: 'blocked', error: located.error };
  const entry = located.entry;
  if (entry.execution_receipt) {
    return deepFreeze({ status: 'reused', receipt: entry.execution_receipt });
  }
  if (entry.execution_state === 'in_progress') {
    return {
      status: 'blocked',
      error: failure(materialized.contract_ref, 'IDEMPOTENT_EXECUTION_IN_PROGRESS', '$.selection.handoff.idempotency_key', 'The first execution for this approved handoff is still in progress; a second execution was refused.'),
    };
  }
  if (entry.execution_state === 'completed') {
    return {
      status: 'blocked',
      error: failure(materialized.contract_ref, 'IDEMPOTENCY_EXECUTION_STATE_INVALID', '$.options.idempotency_registry', 'The execution record is complete but its receipt is unavailable; re-execution was refused.'),
    };
  }
  located.registry.set(located.scope, replaceExecutionRecord(entry, {
    state: 'executing',
    execution_state: 'in_progress',
    execution_receipt: null,
  }));
  return deepFreeze({ status: 'claimed', handoff_hash: materialized.handoff_hash });
}

function completeExecutionReceipt(materialized, receipt, options) {
  const located = executionRecord(materialized, options);
  if (located.error) return { status: 'blocked', error: located.error };
  if (located.entry.execution_receipt) {
    return deepFreeze({ status: 'reused', receipt: located.entry.execution_receipt });
  }
  if (located.entry.execution_state !== 'in_progress') {
    return {
      status: 'blocked',
      error: failure(materialized.contract_ref, 'IDEMPOTENCY_EXECUTION_STATE_INVALID', '$.options.idempotency_registry', 'No claimed execution exists for this approved handoff; a receipt cannot be attached.'),
    };
  }
  let storedReceipt;
  try {
    storedReceipt = jsonClone(receipt);
  } catch (error) {
    storedReceipt = undefined;
  }
  if (!isPlainObject(storedReceipt) || !isJsonValue(storedReceipt)) {
    return {
      status: 'blocked',
      error: failure(materialized.contract_ref, 'EXECUTION_RECEIPT_INVALID', '$.receipt', 'The execution receipt must be a finite, acyclic JSON object.'),
    };
  }
  const frozenReceipt = deepFreeze(storedReceipt);
  located.registry.set(located.scope, replaceExecutionRecord(located.entry, {
    state: 'completed',
    execution_state: 'completed',
    execution_receipt: frozenReceipt,
  }));
  return deepFreeze({ status: 'stored', receipt: frozenReceipt });
}

module.exports = {
  canonicalHash: canonicalHash,
  prepareMaterialization: prepareMaterialization,
  materializeApprovedSelection: materializeApprovedSelection,
  claimExecutionReceipt: claimExecutionReceipt,
  completeExecutionReceipt: completeExecutionReceipt,
};
