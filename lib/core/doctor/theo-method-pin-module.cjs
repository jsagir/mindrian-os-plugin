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
 * that already read Theo passes ctx.theoBuildSha (the live vocabulary_snapshot build_stamp.sha), the module WARNs
 * when it differs from the pin theo_stamp.build_sha. Without it the online compare is reported as not run.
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
  if (!fs.existsSync(pinPath)) {
    return warn('the Theo method pin is absent (' + pinPath + ')', []);
  }
  let pin;
  try {
    pin = JSON.parse(fs.readFileSync(pinPath, 'utf8'));
  } catch (e) {
    return warn('the Theo method pin cannot be parsed', [(e && e.message) || String(e)]);
  }
  const shapeErrors = refresh.validateMethodPin(pin);
  const driftErrors = refresh.pinDriftErrors(pin, { sidecarPaths: c.sidecarPaths, jobVocabulary: c.jobVocabulary });
  const errors = shapeErrors.concat(driftErrors);
  if (errors.length > 0) {
    const vocabOnly = shapeErrors.length === 0 && driftErrors.every((e) => /JOB_VOCABULARY/.test(e));
    return warn(vocabOnly ? 'the pinned user jobs do not equal JOB_VOCABULARY' : 'the Theo method pin fails --check', errors);
  }
  const online = compareBuildSha(pin, c.theoBuildSha);
  if (online) {
    return warn('the pin is older than the live Theo build', [online]);
  }
  const onlineNote = typeof c.theoBuildSha === 'string' && c.theoBuildSha ? 'live build equal' : 'live build compare not run (no Theo read on this path)';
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

module.exports = { check, compareBuildSha, FIX_LINE };
