'use strict';
/*
 * lib/core/doctor/theo-method-pin-module.cjs: Phase 409 P1 (Theo readers, design Section 17).
 *
 * Doctor point theo-method-pin (the design names it theo_method_pin; the registry needs kebab-case ids).
 * A cadence:always, fix_supported:false, flag:null module (the check(ctx) contract of
 * capability-ledger-module.cjs).
 *
 * Offline part (always): WARN when data/theo-method-pin.json is absent, when it fails the --check rules of
 * lib/core/theo-method-pin.cjs (schema, types, sorted lists, digest, recipe sidecar ids), or when its
 * user_job_ids do not equal JOB_VOCABULARY. Each WARN names the fix line (a maintainer step in the plugin
 * source repo: the canon snapshot refresh with --live).
 *
 * Online part: the doctor engine runs check(ctx) synchronously and makes no Theo call on this path. When a caller
 * that already read Theo passes ctx.theoBuildSha (the live theo_health build_stamp.sha), the module WARNs
 * when it differs from the pin theo_stamp.build_sha. Without it the online compare is reported as not run.
 * Phase 412 plan 10 (design 5.6, D-04): ctx.theoVocabularySha256 (the live vocabulary_snapshot vocabulary_sha256)
 * and ctx.theoCanonSha256 (the live theo_health nest_contract.canon_sha256) are compared with the pin too, and
 * check() WARNs with every reason found. class-m-brain-smoke.cjs fills the three values under --brain-smoke and
 * attaches the result as the point theo-method-pin-live.
 *
 * checkSectionCanon(pin) (R4, O1): compares the pinned Theo section jobs with data/section-job-canon.json. It is a
 * separate point (section-job-canon-drift), so the known personas drift stays visible while theo-method-pin-live is
 * clean on the release sha. A doctor point reports; it never blocks a call.
 *
 * Canon Part 8: zero network calls. It reads two local files and the job vocabulary. No em-dashes (house rule).
 *
 * Contract: check(ctx) -> { status: 'ok'|'warn'|'error', detail, action_lines? }. No fix export.
 */

const fs = require('node:fs');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const FIX_LINE = 'In the plugin source repo, run the canon snapshot refresh with --live while Theo is reachable, then commit data/theo-method-pin.json (RULE 5 place 9).';

function loadRefresh() {
  return require(path.join(REPO_ROOT, 'lib', 'core', 'theo-method-pin.cjs'));
}

// compareBuildSha(pin, liveSha) -> null when equal or not comparable, else a one-line reason.
function compareBuildSha(pin, liveSha) {
  if (typeof liveSha !== 'string' || liveSha.length === 0) return null;
  const pinned = pin && pin.theo_stamp && typeof pin.theo_stamp.build_sha === 'string' ? pin.theo_stamp.build_sha : null;
  if (pinned === liveSha) return null;
  return 'the live Theo build ' + liveSha.slice(0, 12) + ' differs from the pinned build ' + (pinned ? pinned.slice(0, 12) : '(none)');
}

// compareVocabularySha(pin, liveSha) -> null when equal or not comparable, else a one-line reason (D-04).
function compareVocabularySha(pin, liveSha) {
  if (typeof liveSha !== 'string' || liveSha.length === 0) return null;
  const pinned = pin && typeof pin.vocabulary_sha256 === 'string' ? pin.vocabulary_sha256 : null;
  if (pinned === liveSha) return null;
  if (!pinned) return 'the live vocabulary sha ' + liveSha.slice(0, 12) + ' is not pinned';
  return 'the live vocabulary sha ' + liveSha.slice(0, 12) + ' differs from the pinned vocabulary sha ' + pinned.slice(0, 12);
}

function pinnedCanon(pin) {
  const nc = pin && pin.nest_contract && typeof pin.nest_contract === 'object' ? pin.nest_contract : null;
  const sjc = nc && nc.section_job_canon && typeof nc.section_job_canon === 'object' ? nc.section_job_canon : null;
  return sjc;
}

// compareCanonSha(pin, liveSha) -> null when equal or not comparable, else a one-line reason (D-04).
// The pinned value is pin.nest_contract.section_job_canon.sha256 (plan 01 fixture; the committed pin gets it in plan 18).
function compareCanonSha(pin, liveSha) {
  if (typeof liveSha !== 'string' || liveSha.length === 0) return null;
  const sjc = pinnedCanon(pin);
  const pinned = sjc && typeof sjc.sha256 === 'string' ? sjc.sha256 : null;
  if (pinned === liveSha) return null;
  if (!pinned) return 'the live canon sha ' + liveSha.slice(0, 12) + ' is not pinned (no nest_contract.section_job_canon.sha256)';
  return 'the live canon sha ' + liveSha.slice(0, 12) + ' differs from the pinned canon sha ' + pinned.slice(0, 12);
}

const SECTION_CANON_PATH = path.join(REPO_ROOT, 'data', 'section-job-canon.json');

// checkSectionCanon(pin, opts?) -> {status: 'ok'|'warn'|'error', detail}. R4 and O1: the pinned Theo sections
// against the plugin section canon, by section kind, on job_id. A section on one side only is named too.
function checkSectionCanon(pin, opts) {
  const o = opts || {};
  const sjc = pinnedCanon(pin);
  const sections = sjc && Array.isArray(sjc.sections) ? sjc.sections : null;
  if (!sections || sections.length === 0) {
    return { status: 'ok', detail: 'section-job-canon-drift: not comparable (no pinned sections)' };
  }
  let canon;
  try {
    canon = JSON.parse(fs.readFileSync(typeof o.canonPath === 'string' && o.canonPath ? o.canonPath : SECTION_CANON_PATH, 'utf8'));
  } catch (e) {
    return { status: 'error', detail: 'section-job-canon-drift: the plugin section canon cannot be read (' + ((e && e.message) || e) + ')' };
  }
  const plugin = canon && canon.sections && typeof canon.sections === 'object' ? canon.sections : {};
  const diffs = [];
  const seen = new Set();
  for (const s of sections) {
    const kind = s && typeof s.section_kind === 'string' ? s.section_kind : null;
    if (!kind) continue;
    seen.add(kind);
    const mine = Object.prototype.hasOwnProperty.call(plugin, kind) ? plugin[kind] : null;
    if (!mine) {
      diffs.push(kind + ': pinned Theo job ' + s.job_id + ', no plugin section');
    } else if (mine.job_id !== s.job_id) {
      diffs.push(kind + ': plugin job ' + mine.job_id + ', pinned Theo job ' + s.job_id);
    }
  }
  for (const kind of Object.keys(plugin)) {
    if (!seen.has(kind)) diffs.push(kind + ': plugin job ' + plugin[kind].job_id + ', no pinned Theo section');
  }
  if (diffs.length === 0) {
    return { status: 'ok', detail: 'section-job-canon-drift: ' + sections.length + ' pinned sections equal data/section-job-canon.json' };
  }
  return {
    status: 'warn',
    detail: 'section-job-canon-drift: the pinned Theo sections differ from data/section-job-canon.json (known, O1)\n'
      + diffs.slice(0, 12).map((d) => '  ' + d).join('\n'),
  };
}

// readPin(ctx) -> {pin, pinPath} or {error}. The same pinPath and _refresh seams as check().
function readPin(ctx) {
  const c = ctx || {};
  try {
    const refresh = c._refresh || loadRefresh();
    const pinPath = typeof c.pinPath === 'string' && c.pinPath ? c.pinPath : refresh.DEFAULT_PIN_PATH;
    return { pin: JSON.parse(fs.readFileSync(pinPath, 'utf8')), pinPath: pinPath };
  } catch (e) {
    return { error: (e && e.message) || String(e) };
  }
}

function warn(detail, reasons) {
  const lines = (reasons || []).slice(0, 5).map((r) => '  ' + r);
  lines.push('  Fix: ' + FIX_LINE);
  return { status: 'warn', detail: 'theo-method-pin: ' + detail + '\n' + lines.join('\n'), action_lines: [FIX_LINE] };
}

function check(ctx) {
  const c = ctx || {};
  let refresh;
  try {
    refresh = c._refresh || loadRefresh();
  } catch (e) {
    return { status: 'error', detail: 'theo-method-pin: could not load the pin validator (' + ((e && e.message) || e) + ')' };
  }
  const pinPath = typeof c.pinPath === 'string' && c.pinPath ? c.pinPath : refresh.DEFAULT_PIN_PATH;
  // ctx.pin: a pin the caller already parsed (class-m reads it once for both live points, codex round 1 m1).
  let pin = c.pin && typeof c.pin === 'object' ? c.pin : null;
  if (!pin) {
    if (!fs.existsSync(pinPath)) {
      return warn('the Theo method pin is absent (' + pinPath + ')', []);
    }
    try {
      pin = JSON.parse(fs.readFileSync(pinPath, 'utf8'));
    } catch (e) {
      return warn('the Theo method pin cannot be parsed', [(e && e.message) || String(e)]);
    }
  }
  const shapeErrors = refresh.validateMethodPin(pin);
  const driftErrors = refresh.pinDriftErrors(pin, { sidecarPaths: c.sidecarPaths, jobVocabulary: c.jobVocabulary });
  const errors = shapeErrors.concat(driftErrors);
  if (errors.length > 0) {
    const vocabOnly = shapeErrors.length === 0 && driftErrors.every((e) => /JOB_VOCABULARY/.test(e));
    return warn(vocabOnly ? 'the pinned user jobs do not equal JOB_VOCABULARY' : 'the Theo method pin fails --check', errors);
  }
  const online = [
    compareBuildSha(pin, c.theoBuildSha),
    compareVocabularySha(pin, c.theoVocabularySha256),
    compareCanonSha(pin, c.theoCanonSha256),
    // Codex round 1 M1: theo_health answered but vocabulary_snapshot did not, so the D-04 compare did not run.
    c.theoVocabularyUnavailable === true ? 'the live vocabulary sha could not be read (vocabulary_snapshot failed or timed out), so the vocabulary compare did not run' : null,
  ].filter(Boolean);
  if (online.length > 0) {
    const buildOnly = online.length === 1 && /live Theo build/.test(online[0]);
    return warn(buildOnly ? 'the pin is older than the live Theo build' : 'the pin differs from the live Theo', online);
  }
  const notes = [];
  if (c.theoHealthUnavailable === true) notes.push('live compares not run (theo_health unreachable)');
  else notes.push(typeof c.theoBuildSha === 'string' && c.theoBuildSha ? 'live build equal' : 'live build compare not run (no Theo read on this path)');
  if (typeof c.theoVocabularySha256 === 'string' && c.theoVocabularySha256) notes.push('live vocabulary sha equal');
  if (typeof c.theoCanonSha256 === 'string' && c.theoCanonSha256) notes.push('live canon sha equal');
  const onlineNote = notes.join(', ');
  return {
    status: 'ok',
    detail:
      'theo-method-pin: ' +
      pin.recipes.length +
      ' recipes, ' +
      pin.user_job_ids.length +
      ' user jobs equal JOB_VOCABULARY, digest verified, mapped_by ' +
      pin.theo_stamp.mapped_by +
      '; ' +
      onlineNote,
  };
}

module.exports = { check, compareBuildSha, compareVocabularySha, compareCanonSha, checkSectionCanon, readPin, FIX_LINE, SECTION_CANON_PATH };
