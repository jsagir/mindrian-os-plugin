'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  SCHEMA_VERSION,
  finding,
  isPlainObject,
  deepFreeze,
  validateContract,
  contractRef,
} = require('./schema.cjs');

const ROOT = path.join(__dirname, '..', '..', '..');
const DEFAULT_CONTRACTS_DIR = path.join(ROOT, 'data', 'framework-contracts');
const DEFAULT_ADAPTERS_FILE = path.join(ROOT, 'data', 'framework-contract-adapters.json');
const ADAPTER_KEYS = new Set([
  'surface', 'sub_mode', 'profile_id', 'profile_version', 'contract_refs', 'filing', 'hooks',
]);
const ADAPTER_CATALOG_KEYS = new Set(['schema_version', 'adapters']);

function sourceContracts(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (isPlainObject(parsed) && Array.isArray(parsed.contracts)) return parsed.contracts;
  return [parsed];
}

function loadCatalog(options) {
  const opts = options || {};
  const dir = opts.dir || process.env.MINDRIAN_FRAMEWORK_CONTRACTS_DIR || DEFAULT_CONTRACTS_DIR;
  const findings = [];
  const contracts = [];
  let files = [];
  try {
    files = fs.readdirSync(dir, { withFileTypes: true })
      .filter(function (entry) { return entry.isFile() && entry.name.endsWith('.json'); })
      .map(function (entry) { return entry.name; })
      .sort();
  } catch (error) {
    findings.push(finding('CONTRACT_CATALOG_UNAVAILABLE', dir, 'Contract catalog could not be read: ' + error.message));
  }

  files.forEach(function (name) {
    const file = path.join(dir, name);
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (error) {
      findings.push(finding('CONTRACT_JSON_INVALID', file, 'Contract JSON could not be parsed: ' + error.message));
      return;
    }
    sourceContracts(parsed).forEach(function (contract, index) {
      const source = file + (sourceContracts(parsed).length > 1 ? '[' + index + ']' : '');
      const errors = validateContract(contract, source);
      findings.push.apply(findings, errors);
      if (errors.length === 0) contracts.push(deepFreeze(contract));
    });
  });

  const grouped = new Map();
  contracts.forEach(function (contract) {
    const ref = contractRef(contract);
    if (!grouped.has(ref)) grouped.set(ref, []);
    grouped.get(ref).push(contract);
  });
  const byRef = new Map();
  grouped.forEach(function (rows, ref) {
    if (rows.length !== 1) {
      findings.push(finding('CONTRACT_REF_DUPLICATE', ref, 'Contract references must be unique across the catalog.'));
      return;
    }
    byRef.set(ref, rows[0]);
  });
  const unique = Array.from(byRef.values()).sort(function (a, b) {
    return contractRef(a).localeCompare(contractRef(b));
  });
  return Object.freeze({
    schema_version: SCHEMA_VERSION,
    dir: dir,
    contracts: Object.freeze(unique),
    by_ref: Object.freeze(byRef),
    findings: Object.freeze(findings),
  });
}

function getContract(catalog, ref) {
  if (!catalog || typeof ref !== 'string') return null;
  const contracts = Array.isArray(catalog.contracts) ? catalog.contracts : [];
  return contracts.find(function (contract) { return contractRef(contract) === ref; }) || null;
}

function adapterFinding(code, base, message) {
  return finding(code, base, message);
}

function validateAdapter(adapter, base) {
  const findings = [];
  if (!isPlainObject(adapter)) return [adapterFinding('ADAPTER_NOT_OBJECT', base, 'An adapter must be an object.')];
  Object.keys(adapter).filter(function (key) { return !ADAPTER_KEYS.has(key); }).sort().forEach(function (key) {
    findings.push(adapterFinding('ADAPTER_UNKNOWN_FIELD', base + '.' + key, 'Unknown adapter field.'));
  });
  ['surface', 'sub_mode', 'profile_id', 'profile_version'].forEach(function (key) {
    if (typeof adapter[key] !== 'string' || adapter[key].trim().length === 0) {
      findings.push(adapterFinding('ADAPTER_FIELD_REQUIRED', base + '.' + key, 'Expected a non-empty string.'));
    }
  });
  if (typeof adapter.surface === 'string' && !adapter.surface.startsWith('/mos:')) {
    findings.push(adapterFinding('ADAPTER_SURFACE_INVALID', base + '.surface', 'Adapter surface must be a /mos: command.'));
  }
  if (typeof adapter.profile_version === 'string' && !/^\d+\.\d+\.\d+$/.test(adapter.profile_version)) {
    findings.push(adapterFinding('ADAPTER_PROFILE_VERSION_INVALID', base + '.profile_version', 'Adapter profile_version must be exact major.minor.patch.'));
  }
  if (!Array.isArray(adapter.contract_refs) || adapter.contract_refs.length === 0
    || adapter.contract_refs.some(function (ref) {
      return typeof ref !== 'string' || !/^.+@\d+\.\d+\.\d+$/.test(ref);
    })) {
    findings.push(adapterFinding('ADAPTER_CONTRACT_REFS_INVALID', base + '.contract_refs', 'Adapter contract_refs must contain versioned contract references.'));
  }
  if (Array.isArray(adapter.contract_refs) && adapter.contract_refs.length !== 1) {
    findings.push(adapterFinding('ADAPTER_CONTRACT_PIN_AMBIGUOUS', base + '.contract_refs', 'A v2 adapter row must pin exactly one contract version.'));
  }
  if (adapter.filing !== undefined && (typeof adapter.filing !== 'string' || adapter.filing.trim().length === 0)) {
    findings.push(adapterFinding('ADAPTER_FILING_INVALID', base + '.filing', 'Optional filing must be a non-empty operation name.'));
  }
  if (adapter.hooks !== undefined && (!Array.isArray(adapter.hooks)
    || adapter.hooks.length === 0
    || adapter.hooks.some(function (hook) { return typeof hook !== 'string' || hook.trim().length === 0; })
    || new Set(adapter.hooks).size !== adapter.hooks.length)) {
    findings.push(adapterFinding('ADAPTER_HOOKS_INVALID', base + '.hooks', 'Optional hooks must be a unique non-empty string array.'));
  }
  return findings;
}

function loadAdapters(options) {
  const opts = options || {};
  const file = opts.file || process.env.MINDRIAN_FRAMEWORK_ADAPTERS || DEFAULT_ADAPTERS_FILE;
  const findings = [];
  let parsed = null;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    findings.push(finding('ADAPTER_CATALOG_UNAVAILABLE', file, 'Adapter catalog could not be read: ' + error.message));
  }
  if (!isPlainObject(parsed) || parsed.schema_version !== SCHEMA_VERSION || !Array.isArray(parsed.adapters)) {
    if (parsed !== null) findings.push(finding('ADAPTER_CATALOG_INVALID', file, 'Expected schema_version "2.0" and an adapters array.'));
    return Object.freeze({ schema_version: SCHEMA_VERSION, file: file, adapters: Object.freeze([]), findings: Object.freeze(findings) });
  }
  const catalogUnknown = Object.keys(parsed).filter(function (key) { return !ADAPTER_CATALOG_KEYS.has(key); });
  if (catalogUnknown.length > 0) {
    findings.push(finding('ADAPTER_CATALOG_INVALID', file, 'The adapter catalog contains unknown top-level fields.'));
    return Object.freeze({ schema_version: SCHEMA_VERSION, file: file, adapters: Object.freeze([]), findings: Object.freeze(findings) });
  }
  const accepted = [];
  parsed.adapters.forEach(function (adapter, index) {
    const rowFindings = validateAdapter(adapter, file + '.adapters[' + index + ']');
    findings.push.apply(findings, rowFindings);
    if (rowFindings.length === 0) accepted.push(deepFreeze(adapter));
  });
  const grouped = new Map();
  accepted.forEach(function (adapter) {
    const key = [adapter.surface, adapter.sub_mode, adapter.profile_id, adapter.profile_version]
      .concat(adapter.contract_refs).join('|');
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(adapter);
  });
  const unique = [];
  grouped.forEach(function (rows) {
    if (rows.length !== 1) {
      findings.push(finding('ADAPTER_ROW_DUPLICATE', file, 'Duplicate adapter rows are excluded from the operational catalog.'));
      return;
    }
    unique.push(rows[0]);
  });
  const adapters = unique.sort(function (a, b) {
    return String(a.surface).localeCompare(String(b.surface)) || String(a.sub_mode).localeCompare(String(b.sub_mode));
  });
  return Object.freeze({
    schema_version: SCHEMA_VERSION,
    file: file,
    adapters: Object.freeze(adapters),
    findings: Object.freeze(findings),
  });
}

module.exports = {
  DEFAULT_CONTRACTS_DIR: DEFAULT_CONTRACTS_DIR,
  DEFAULT_ADAPTERS_FILE: DEFAULT_ADAPTERS_FILE,
  loadCatalog: loadCatalog,
  getContract: getContract,
  loadAdapters: loadAdapters,
  validateAdapter: validateAdapter,
};
