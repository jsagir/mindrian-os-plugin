'use strict';
/*
 * lib/core/theo-method-pin.cjs: Phase 409 P1 (Theo readers, pin and drift, design Section 17).
 *
 * The pure functions of the Theo method pin (data/theo-method-pin.json): build it from a vocabulary_snapshot
 * payload and the method_recipe recipe objects, compute its digest, validate its shape, and check its drift
 * against the recipe sidecars and JOB_VOCABULARY. The drift check reads the sidecar files and the job
 * vocabulary from disk; nothing else does I/O. No network module is required, ever (Canon Part 8). The canon
 * snapshot refresh script writes the pin with these functions; the doctor point theo-method-pin and the release
 * gate read it with them.
 *
 * Names and ids only. A recipe row carries exactly PIN_RECIPE_KEYS; the pin carries exactly PIN_TOP_KEYS. Every
 * sorted list uses the default JavaScript sort (UTF-16 code unit order), the order JOB_VOCABULARY uses.
 *
 * No em-dashes (house rule). Hyphens only.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_PIN_PATH = path.join(REPO_ROOT, 'data', 'theo-method-pin.json');
const DEFAULT_SIDECAR_PATHS = Object.freeze([
  path.join(REPO_ROOT, 'data', 'decision-audit-theo-recipe.json'),
  path.join(REPO_ROOT, 'data', 'minto-opportunity-theo-recipe.json'),
]);

const PIN_SCHEMA = 'mos.theo-method-pin/1';
const PIN_TOP_KEYS = Object.freeze(['schema', 'theo_stamp', 'vocabulary_sha256', 'recipes', 'user_job_ids', 'bias_ids', 'claim_types_used', 'digest']);
const PIN_STAMP_KEYS = Object.freeze(['mapped_by', 'plugin_version', 'refreshed_at', 'build_sha']);
const PIN_RECIPE_KEYS = Object.freeze(['recipe_id', 'version', 'status', 'title', 'user_jobs', 'step_frameworks']);
const PIN_CLAIM_TYPES = Object.freeze(['anatomy']);
const RECIPE_ID_RE = /^[a-z0-9-]{1,64}$/;
const HEX64_RE = /^[0-9a-f]{64}$/;
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

// canonicalJson(v): object keys in sorted order at every depth, arrays in stored order, no whitespace,
// JSON.stringify escaping for strings and numbers.
function canonicalJson(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
  if (Array.isArray(v)) return '[' + v.map((x) => canonicalJson(x)).join(',') + ']';
  const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonicalJson(v[k])).join(',') + '}';
}

// pinDigest(pin): sha256 hex of the UTF-8 bytes of canonicalJson({ recipes, user_job_ids, bias_ids }).
function pinDigest(pin) {
  const p = pin || {};
  const body = canonicalJson({ recipes: p.recipes, user_job_ids: p.user_job_ids, bias_ids: p.bias_ids });
  return crypto.createHash('sha256').update(Buffer.from(body, 'utf8')).digest('hex');
}

function sortedUniqueStrings(list) {
  const out = new Set();
  for (const x of Array.isArray(list) ? list : []) {
    if (typeof x === 'string' && x.length > 0) out.add(x);
  }
  return Array.from(out).sort();
}

function idsOf(list) {
  return sortedUniqueStrings((Array.isArray(list) ? list : []).map((x) => (x && typeof x.id === 'string' ? x.id : null)));
}

// pinRecipe(recipe, snapshotRow): one pin row from one method_recipe recipe object. Only the allowlisted keys.
function pinRecipe(recipe, snapshotRow) {
  const r = recipe || {};
  const row = snapshotRow || {};
  const steps = (Array.isArray(r.steps) ? r.steps.slice() : []).sort((a, b) => {
    const ai = a && Number.isInteger(a.step_index) ? a.step_index : 0;
    const bi = b && Number.isInteger(b.step_index) ? b.step_index : 0;
    return ai - bi;
  });
  const stepFrameworks = steps.map((st) => {
    const fws = (st && Array.isArray(st.frameworks) ? st.frameworks.slice() : []).sort((a, b) => {
      const ap = a && Number.isFinite(a.position) ? a.position : 0;
      const bp = b && Number.isFinite(b.position) ? b.position : 0;
      return ap - bp;
    });
    return fws.map((f) => (f && typeof f.name === 'string' ? f.name : null)).filter((n) => typeof n === 'string' && n.length > 0);
  });
  const id = typeof r.recipe_id === 'string' ? r.recipe_id : typeof r.id === 'string' ? r.id : row.id;
  const version = Number.isInteger(r.version) ? r.version : Number.isInteger(row.version) ? row.version : null;
  const status = typeof r.status === 'string' ? r.status : typeof row.status === 'string' ? row.status : null;
  const title = typeof r.title === 'string' ? r.title : typeof row.title === 'string' ? row.title : '';
  return {
    recipe_id: id,
    version: version,
    status: status,
    title: title,
    user_jobs: sortedUniqueStrings(r.user_jobs),
    step_frameworks: stepFrameworks,
  };
}

// buildMethodPin(snapshot, recipes, stamp) -> Pin. Pure (no I/O). snapshot is the vocabulary_snapshot payload;
// recipes is the list of method_recipe recipe objects (one per snapshot recipe); stamp is
// { mapped_by, plugin_version, refreshed_at }. build_sha comes from snapshot.build_stamp.sha.
function buildMethodPin(snapshot, recipes, stamp) {
  const snap = snapshot || {};
  const st = stamp || {};
  const snapRows = new Map();
  for (const row of Array.isArray(snap.recipes) ? snap.recipes : []) {
    if (row && typeof row.id === 'string') snapRows.set(row.id, row);
  }
  const rows = (Array.isArray(recipes) ? recipes : [])
    .map((r) => pinRecipe(r, snapRows.get(r && (r.recipe_id || r.id))))
    .sort((a, b) => (a.recipe_id < b.recipe_id ? -1 : a.recipe_id > b.recipe_id ? 1 : 0));
  const buildSha = snap.build_stamp && typeof snap.build_stamp.sha === 'string' && snap.build_stamp.sha ? snap.build_stamp.sha : null;
  const vocabSha = typeof snap.vocabulary_sha256 === 'string' && HEX64_RE.test(snap.vocabulary_sha256) ? snap.vocabulary_sha256 : null;
  const pin = {
    schema: PIN_SCHEMA,
    theo_stamp: {
      mapped_by: typeof st.mapped_by === 'string' ? st.mapped_by : '',
      plugin_version: typeof st.plugin_version === 'string' ? st.plugin_version : '',
      refreshed_at: typeof st.refreshed_at === 'string' ? st.refreshed_at : '',
      build_sha: buildSha,
    },
    vocabulary_sha256: vocabSha,
    recipes: rows,
    user_job_ids: idsOf(snap.user_jobs),
    bias_ids: idsOf(snap.biases),
    claim_types_used: PIN_CLAIM_TYPES.slice(),
  };
  pin.digest = pinDigest(pin);
  return pin;
}

function isSortedUniqueStrings(list) {
  if (!Array.isArray(list)) return false;
  for (let i = 0; i < list.length; i++) {
    if (typeof list[i] !== 'string' || list[i].length === 0) return false;
    if (i > 0 && !(list[i - 1] < list[i])) return false;
  }
  return true;
}

function sameKeys(obj, keys) {
  const got = Object.keys(obj).sort();
  const want = keys.slice().sort();
  return got.length === want.length && got.every((k, i) => k === want[i]);
}

// validateMethodPin(pin, opts) -> string[] (empty when valid). Offline, pure. opts.allowMissingMappedBy lets the
// release gate tell an unstamped pin (LAGGING) from a broken one (READ FAILURE).
function validateMethodPin(pin, opts) {
  const o = opts || {};
  const errors = [];
  if (!pin || typeof pin !== 'object' || Array.isArray(pin)) return ['pin is not an object'];
  if (!sameKeys(pin, PIN_TOP_KEYS)) errors.push('pin keys must be exactly ' + PIN_TOP_KEYS.join(', ') + '; got ' + Object.keys(pin).join(', '));
  if (pin.schema !== PIN_SCHEMA) errors.push('schema must be ' + PIN_SCHEMA);

  const st = pin.theo_stamp;
  if (!st || typeof st !== 'object' || Array.isArray(st)) {
    errors.push('theo_stamp is not an object');
  } else {
    const stampKeys = o.allowMissingMappedBy && !Object.prototype.hasOwnProperty.call(st, 'mapped_by')
      ? PIN_STAMP_KEYS.filter((key) => key !== 'mapped_by')
      : PIN_STAMP_KEYS;
    if (!sameKeys(st, stampKeys)) errors.push('theo_stamp keys must be exactly ' + PIN_STAMP_KEYS.join(', '));
    if (!(typeof st.mapped_by === 'string' && st.mapped_by.length > 0) && !(o.allowMissingMappedBy && (st.mapped_by === undefined || st.mapped_by === ''))) {
      errors.push('theo_stamp.mapped_by must be a non-empty string');
    }
    if (typeof st.plugin_version !== 'string' || st.plugin_version.length === 0) errors.push('theo_stamp.plugin_version must be a non-empty string');
    if (typeof st.refreshed_at !== 'string' || !ISO_RE.test(st.refreshed_at)) errors.push('theo_stamp.refreshed_at must be an ISO 8601 string');
    if (!(st.build_sha === null || (typeof st.build_sha === 'string' && st.build_sha.length > 0))) errors.push('theo_stamp.build_sha must be a string or null');
  }
  if (!(pin.vocabulary_sha256 === null || (typeof pin.vocabulary_sha256 === 'string' && HEX64_RE.test(pin.vocabulary_sha256)))) {
    errors.push('vocabulary_sha256 must be 64 hex or null');
  }

  if (!Array.isArray(pin.recipes)) {
    errors.push('recipes is not an array');
  } else {
    let prev = null;
    for (const r of pin.recipes) {
      if (!r || typeof r !== 'object' || Array.isArray(r)) {
        errors.push('a recipe row is not an object');
        continue;
      }
      const label = 'recipe ' + JSON.stringify(r.recipe_id);
      if (!sameKeys(r, PIN_RECIPE_KEYS)) errors.push(label + ' keys must be exactly ' + PIN_RECIPE_KEYS.join(', ') + '; got ' + Object.keys(r).join(', '));
      if (typeof r.recipe_id !== 'string' || !RECIPE_ID_RE.test(r.recipe_id)) errors.push(label + ': recipe_id must match ' + RECIPE_ID_RE);
      else {
        if (prev !== null && !(prev < r.recipe_id)) errors.push('recipes must be sorted by recipe_id and unique (' + prev + ', ' + r.recipe_id + ')');
        prev = r.recipe_id;
      }
      if (!(r.version === null || Number.isInteger(r.version))) errors.push(label + ': version must be an integer or null');
      if (!(r.status === null || typeof r.status === 'string')) errors.push(label + ': status must be a string or null');
      if (typeof r.title !== 'string' || r.title.length < 1 || r.title.length > 80) errors.push(label + ': title must be 1 to 80 characters');
      if (!isSortedUniqueStrings(r.user_jobs)) errors.push(label + ': user_jobs must be sorted, unique, non-empty strings');
      if (!Array.isArray(r.step_frameworks) || !r.step_frameworks.every((s) => Array.isArray(s) && s.every((n) => typeof n === 'string' && n.length > 0 && n.length <= 128))) {
        errors.push(label + ': step_frameworks must be an array of string arrays');
      }
    }
  }
  if (!isSortedUniqueStrings(pin.user_job_ids)) errors.push('user_job_ids must be sorted, unique, non-empty strings');
  if (!isSortedUniqueStrings(pin.bias_ids)) errors.push('bias_ids must be sorted, unique, non-empty strings');
  if (!Array.isArray(pin.claim_types_used) || canonicalJson(pin.claim_types_used) !== canonicalJson(PIN_CLAIM_TYPES)) {
    errors.push('claim_types_used must be ["anatomy"]');
  }
  if (typeof pin.digest !== 'string' || !HEX64_RE.test(pin.digest)) errors.push('digest must be 64 hex');
  else if (errors.length === 0 && pin.digest !== pinDigest(pin)) errors.push('digest mismatch: got ' + pin.digest + ', expected ' + pinDigest(pin));
  return errors;
}

// pinDriftErrors(pin, opts): the --check and doctor drift checks beyond the shape: every recipe sidecar id is in
// the pin, and user_job_ids equals JOB_VOCABULARY. opts: { sidecarPaths, jobVocabulary }. Offline.
function pinDriftErrors(pin, opts) {
  const o = opts || {};
  const errors = [];
  const ids = new Set((pin && Array.isArray(pin.recipes) ? pin.recipes : []).map((r) => r && r.recipe_id));
  for (const p of Array.isArray(o.sidecarPaths) ? o.sidecarPaths : DEFAULT_SIDECAR_PATHS) {
    let side = null;
    try {
      side = JSON.parse(fs.readFileSync(p, 'utf8'));
    } catch (_e) {
      errors.push('cannot read recipe sidecar ' + p);
      continue;
    }
    if (!side || typeof side.recipe_id !== 'string' || !ids.has(side.recipe_id)) {
      errors.push('recipe sidecar ' + path.basename(p) + ' names ' + JSON.stringify(side && side.recipe_id) + ', which is not in the pin');
    }
  }
  let vocab = o.jobVocabulary;
  if (!Array.isArray(vocab)) {
    try {
      vocab = require('./section-registry.cjs').JOB_VOCABULARY;
    } catch (_e) {
      vocab = null;
    }
  }
  if (!Array.isArray(vocab)) {
    errors.push('JOB_VOCABULARY could not be read');
  } else {
    const want = Array.from(vocab).sort();
    const got = pin && Array.isArray(pin.user_job_ids) ? pin.user_job_ids : [];
    if (canonicalJson(want) !== canonicalJson(got)) {
      const missing = want.filter((j) => got.indexOf(j) === -1);
      const extra = got.filter((j) => want.indexOf(j) === -1);
      errors.push('user_job_ids does not equal JOB_VOCABULARY (missing: ' + (missing.join(', ') || 'none') + '; extra: ' + (extra.join(', ') || 'none') + ')');
    }
  }
  return errors;
}

module.exports = {
  PIN_SCHEMA,
  PIN_TOP_KEYS,
  PIN_STAMP_KEYS,
  PIN_RECIPE_KEYS,
  PIN_CLAIM_TYPES,
  RECIPE_ID_RE,
  DEFAULT_PIN_PATH,
  DEFAULT_SIDECAR_PATHS,
  canonicalJson,
  pinDigest,
  buildMethodPin,
  validateMethodPin,
  pinDriftErrors,
};
