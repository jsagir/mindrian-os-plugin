'use strict';

const crypto = require('node:crypto');
const { ALLOWED_CAPABILITY_KINDS, nonEmptyString } = require('./schema.cjs');

const CAPABILITY_KINDS = ALLOWED_CAPABILITY_KINDS;

function stable(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
  return '{' + Object.keys(value).sort().map(function (key) {
    return JSON.stringify(key) + ':' + stable(value[key]);
  }).join(',') + '}';
}

function capabilityRequest(kind, details) {
  if (!CAPABILITY_KINDS.includes(kind)) throw new TypeError('Unknown framework capability kind: ' + kind);
  const source = details || {};
  const body = {
    kind: kind,
    contract_ref: source.contract_ref || null,
    slot_id: source.slot_id || null,
    reason: source.reason || 'A declared capability is required before the framework can continue.',
    required_input: source.required_input || null,
    produces: source.produces || null,
    context: source.context || null,
    plan_version: source.plan_version || null,
    auto_run: false,
  };
  body.request_id = 'cap_' + crypto.createHash('sha256').update(stable(body)).digest('hex').slice(0, 16);
  return Object.freeze(body);
}

function resolveNeedSlot(contract, need) {
  const slots = Array.isArray(contract && contract.capability_slots) ? contract.capability_slots : [];
  const candidates = slots.filter(function (slot) { return slot && slot.kind === need.kind; });
  if (nonEmptyString(need.slot_id)) {
    const exact = candidates.find(function (slot) { return slot.id === need.slot_id; });
    return exact
      ? { slot: exact, code: null }
      : { slot: null, code: 'CAPABILITY_SLOT_NOT_FOUND' };
  }
  if (candidates.length === 1) return { slot: candidates[0], code: null };
  if (candidates.length > 1) return { slot: null, code: 'CAPABILITY_SLOT_AMBIGUOUS', candidates: candidates.map(function (slot) { return slot.id; }) };
  return { slot: null, code: 'CAPABILITY_SLOT_UNDECLARED' };
}

function requestsForNeeds(contract, needs, contractReference) {
  const requests = [];
  const unmatched = [];
  const ambiguous = [];
  (Array.isArray(needs) ? needs : []).forEach(function (need) {
    const resolution = resolveNeedSlot(contract, need);
    if (!resolution.slot) {
      const record = Object.assign({}, need, {
        resolution_code: resolution.code,
        candidate_slot_ids: resolution.candidates || [],
      });
      if (resolution.code === 'CAPABILITY_SLOT_AMBIGUOUS') ambiguous.push(record);
      else unmatched.push(record);
      return;
    }
    const slot = resolution.slot;
    requests.push(capabilityRequest(need.kind, {
      contract_ref: contractReference,
      slot_id: slot.id,
      reason: need.reason,
      required_input: slot.required_input || null,
      produces: slot.produces || null,
      context: { code: need.code, path: need.path || '$' },
      plan_version: need.plan_version || null,
    }));
  });
  return { requests: requests, unmatched: unmatched, ambiguous: ambiguous };
}

module.exports = {
  CAPABILITY_KINDS: CAPABILITY_KINDS,
  capabilityRequest: capabilityRequest,
  resolveNeedSlot: resolveNeedSlot,
  requestsForNeeds: requestsForNeeds,
};
