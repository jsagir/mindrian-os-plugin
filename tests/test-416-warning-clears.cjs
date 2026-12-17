#!/usr/bin/env node
'use strict';
/*
 * tests/test-416-warning-clears.cjs
 *
 * Phase 416 lane L3 (F2, ruling R5): a warning clears when its check passes, and names only a current failure.
 *
 *   W1 plant local {ok:false, failed_points:['install-state']} in a healthy isolated home, version unchanged, run
 *      the preflight: local.ok becomes true, no systemMessage, the status line segment has no warning glyph.
 *   W2 the same plant with a real failure (DOCTOR_TEST_FAIL_POINT): the record names only that point and the hook
 *      emits the exact line of design 5.3.
 *   W3 the recheck keeps the wire, theo, insight and eureka_optin keys.
 *   W4 doctor --fix (test mode) rewrites local through recordLocalCheck.
 *   W5 checkSurface on a settings file that holds the JSON-escaped statusline command returns ok true.
 *   W6 recordLocalCheck writes only local and verified_at_ms.
 *
 * Hermetic: every child runs in an isolated home (tests/helpers/isolated-home-36925.cjs) with HOME,
 * MINDRIAN_ROOMS_HOME and MOS_SESSION_VERIFY_HOME in scratch folders. The detached probe is off
 * (MOS_SESSION_VERIFY_NO_PROBE=1). Zero network.
 */

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { mkIsolatedHome } = require('./helpers/isolated-home-36925.cjs');

const REPO = path.resolve(__dirname, '..');
const HOOK = path.join(REPO, 'scripts', 'sessionstart-post-update-preflight.cjs');
const DOCTOR = path.join(REPO, 'scripts', 'doctor.cjs');
const VERSION = JSON.parse(fs.readFileSync(path.join(REPO, '.claude-plugin', 'plugin.json'), 'utf8')).version;
const GLYPH_WARN = String.fromCharCode(0x26a0);

let PASS = 0;
let FAIL = 0;
function arm(name, fn) {
  try { fn(); PASS += 1; console.log('PASS: ' + name); }
  catch (e) { FAIL += 1; console.log('FAIL: ' + name + '\n  ' + (e && e.message ? e.message : e)); }
}
function must(cond, label) { if (!cond) throw new Error(label || 'assertion failed'); }

function makeHome(prefix) {
  const iso = mkIsolatedHome('416w-' + prefix);
  const dir = path.join(iso.home, '.claude', 'plugins');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'installed_plugins.json'), JSON.stringify({
    version: 2,
    plugins: { 'mos@mindrian-marketplace': [{ scope: 'user', installPath: '/x/mos/' + VERSION, version: VERSION }] },
  }), 'utf8');
  iso.env.MOS_SESSION_VERIFY_HOME = iso.home;
  iso.env.MOS_SESSION_VERIFY_NO_PROBE = '1';
  iso.env.MOS_NO_COLOR = '1';
  iso.env.MINDRIAN_ACCEPTANCE_PROGRESS = '0';
  delete iso.env.DOCTOR_TEST_FAIL_POINT;
  delete iso.env.DOCTOR_TEST_ONLY_POINTS;
  delete iso.env.DOCTOR_TEST_MODE;
  return iso;
}
function statePath(iso) { return path.join(iso.home, '.mindrian', 'session-verify', 'state.json'); }
function plant(iso, obj) {
  fs.mkdirSync(path.dirname(statePath(iso)), { recursive: true });
  fs.writeFileSync(statePath(iso), JSON.stringify(obj), 'utf8');
}
function readState(iso) {
  try { return JSON.parse(fs.readFileSync(statePath(iso), 'utf8')); } catch (_e) { return null; }
}
const PLANTED = {
  schema: 'mos-session-verify/1',
  last_seen_version: VERSION,
  verified_at_ms: 1000,
  local: { ok: false, ran: true, failed_count: 1, failed_points: ['install-state'], total: 4, mode: 'session-start' },
  wire: 'ok',
  theo: 'reachable',
  insight: { pending: false, text: 'kept' },
  eureka_optin: { choice: 'never', version: VERSION },
};

function runHook(iso, extraEnv) {
  const env = Object.assign({}, iso.env, { CLAUDE_PLUGIN_ROOT: REPO }, extraEnv || {});
  const r = spawnSync(process.execPath, [HOOK], { env: env, encoding: 'utf8', timeout: 30000, input: '' });
  let json = null;
  try { json = JSON.parse((r.stdout || '').trim()); } catch (_e) { json = null; }
  return { status: r.status, json: json, stdout: r.stdout, stderr: r.stderr };
}
function segment(iso) {
  const prev = process.env.MOS_SESSION_VERIFY_HOME;
  process.env.MOS_SESSION_VERIFY_HOME = iso.home;
  try {
    const vs = require(path.join(REPO, 'lib', 'core', 'session-verify-state.cjs'));
    return vs.buildStatuslineSegment(vs.readVerifyState());
  } finally {
    if (prev === undefined) delete process.env.MOS_SESSION_VERIFY_HOME; else process.env.MOS_SESSION_VERIFY_HOME = prev;
  }
}

const HEALTHY_POINTS = { DOCTOR_TEST_MODE: '1', DOCTOR_TEST_ONLY_POINTS: 'eureka-optin-state,harness-policies' };

arm('W1 healthy home, planted failure, version unchanged: the preflight clears the record and stays silent', () => {
  const iso = makeHome('w1');
  plant(iso, PLANTED);
  must(segment(iso).indexOf(GLYPH_WARN) !== -1, 'precondition: the planted record must show the warning glyph');
  const r = runHook(iso, HEALTHY_POINTS);
  must(r.status === 0 && r.json && r.json.continue === true, 'hook did not continue: ' + r.stdout);
  const m = readState(iso);
  must(m.local && m.local.ok === true, 'local not cleared: ' + JSON.stringify(m.local));
  must(m.verified_at_ms > 1000, 'verified_at_ms not refreshed');
  must(r.json.systemMessage === undefined && r.json.hookSpecificOutput === undefined, 'a pass must be silent: ' + r.stdout);
  must(segment(iso).indexOf(GLYPH_WARN) === -1, 'status line still warns: ' + segment(iso));
});

arm('W2 real failure: the record names only that point and the hook says the exact line', () => {
  const iso = makeHome('w2');
  plant(iso, Object.assign({}, PLANTED, { local: { ok: false, ran: true, failed_count: 2, failed_points: ['old-a', 'old-b'], total: 4 } }));
  const r = runHook(iso, { DOCTOR_TEST_MODE: '1', DOCTOR_TEST_FAIL_POINT: 'install-state', DOCTOR_TEST_ONLY_POINTS: 'install-state,eureka-optin-state' });
  must(r.status === 0 && r.json && r.json.continue === true, 'hook did not continue: ' + r.stdout);
  const m = readState(iso);
  must(m.local.ok === false, 'local ' + JSON.stringify(m.local));
  must(JSON.stringify(m.local.failed_points) === JSON.stringify(['install-state']), 'stale names kept: ' + JSON.stringify(m.local.failed_points));
  const line = 'MindrianOS checked itself again: 1 local check needs attention (install-state). Run /mos:doctor --fix.';
  must(r.json.systemMessage === line, 'systemMessage: ' + JSON.stringify(r.json.systemMessage));
  must(r.json.hookSpecificOutput && r.json.hookSpecificOutput.additionalContext.indexOf(line) !== -1, 'additionalContext lacks the line');
});

arm('W2b a check that cannot finish changes nothing: the warning stays', () => {
  const iso = makeHome('w2b');
  plant(iso, PLANTED);
  const preload = path.join(iso.home, 'no-doctor.cjs');
  fs.writeFileSync(preload, "const cp=require('node:child_process');const s=cp.spawnSync;cp.spawnSync=function(c,a,o){if(Array.isArray(a)&&a.some((x)=>/doctor\\.cjs$/.test(String(x))))return {status:null,stdout:'',stderr:'',error:Object.assign(new Error('timed out'),{code:'ETIMEDOUT'})};return s.apply(this,arguments);};");
  const r = runHook(iso, { NODE_OPTIONS: '--require ' + preload });
  must(r.status === 0 && r.json && r.json.systemMessage === undefined, 'hook spoke: ' + r.stdout);
  must(readState(iso).local.ok === false, 'the failed record was lost: ' + JSON.stringify(readState(iso).local));
  must(segment(iso).indexOf(GLYPH_WARN) !== -1, 'the warning went away with no passing check');
});

arm('W3 the recheck keeps wire, theo, insight, eureka_optin and last_seen_version', () => {
  const iso = makeHome('w3');
  plant(iso, PLANTED);
  runHook(iso, HEALTHY_POINTS);
  const m = readState(iso);
  must(m.wire === 'ok' && m.theo === 'reachable', 'wire/theo ' + m.wire + '/' + m.theo);
  must(m.insight && m.insight.text === 'kept', 'insight lost');
  must(m.eureka_optin && m.eureka_optin.choice === 'never', 'eureka_optin lost');
  must(m.last_seen_version === VERSION, 'last_seen_version ' + m.last_seen_version);
});

arm('W3b version unchanged and local.ok true: the doctor does not run again', () => {
  const iso = makeHome('w3b');
  plant(iso, Object.assign({}, PLANTED, { local: { ok: true, ran: true, failed_count: 0, failed_points: [], total: 4 } }));
  const r = runHook(iso, HEALTHY_POINTS);
  must(r.json && r.json.systemMessage === undefined, 'common path spoke');
  must(readState(iso).verified_at_ms === 1000, 'verified_at_ms changed on the common path');
});

arm('W4 doctor --fix in test mode rewrites local', () => {
  const iso = makeHome('w4');
  plant(iso, PLANTED);
  const env = Object.assign({}, iso.env, HEALTHY_POINTS);
  const r = spawnSync(process.execPath, [DOCTOR, '--fix', '--json'], { cwd: REPO, env: env, encoding: 'utf8', timeout: 120000, input: '' });
  must(r.status === 0, 'doctor exit ' + r.status + ': ' + String(r.stderr).slice(-400));
  const m = readState(iso);
  must(m.local && m.local.ok === true && m.local.ran === true && m.local.mode === 'session-start', 'local ' + JSON.stringify(m.local));
  must(m.local.failed_count === 0 && Array.isArray(m.local.failed_points) && m.local.failed_points.length === 0, 'counts ' + JSON.stringify(m.local));
  must(m.wire === 'ok' && m.eureka_optin && m.eureka_optin.choice === 'never', 'other keys lost');
  let j = null;
  try { j = JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))); } catch (_e) { j = null; }
  must(j && typeof j === 'object', 'doctor --json stdout is no longer clean JSON');
});

arm('W5 checkSurface reads the JSON-escaped statusline command as ok', () => {
  const iso = makeHome('w5');
  const mod = require(path.join(REPO, 'lib', 'core', 'doctor', 'deployment-surfaces-module.cjs'));
  must(typeof mod.checkSurface === 'function', 'checkSurface is not exported');
  const settings = path.join(iso.home, '.claude', 'settings.json');
  const cmd = 'bash "' + iso.home + '/.claude/statusline-mos"';
  fs.writeFileSync(settings, JSON.stringify({ statusLine: { type: 'command', command: cmd } }, null, 2), 'utf8');
  must(fs.readFileSync(settings, 'utf8').indexOf('\\"') !== -1, 'precondition: the file holds the escaped form');
  const manifest = JSON.parse(fs.readFileSync(path.join(REPO, 'data', 'deployment-surfaces.json'), 'utf8'));
  const s = manifest.surfaces.find((x) => x.id === 'settings-statusline-command');
  const res = mod.checkSurface(s, { home: iso.home, activeVersion: VERSION, activeRoot: REPO, topology: 'marketplace' });
  must(res && res.ok === true, 'result ' + JSON.stringify(res));
  must(res.id === s.id && res.check_kind === 'exact-value' && res.observed === cmd, 'shape ' + JSON.stringify(res));
  fs.writeFileSync(settings, JSON.stringify({ statusLine: { command: 'bash "/elsewhere"' } }), 'utf8');
  const bad = mod.checkSurface(s, { home: iso.home, activeVersion: VERSION, activeRoot: REPO, topology: 'marketplace' });
  must(bad.ok === false && typeof bad.finding === 'string', 'drift not reported: ' + JSON.stringify(bad));
});

arm('W6 recordLocalCheck writes only local and verified_at_ms', () => {
  const iso = makeHome('w6');
  plant(iso, PLANTED);
  const prev = process.env.MOS_SESSION_VERIFY_HOME;
  process.env.MOS_SESSION_VERIFY_HOME = iso.home;
  try {
    const vs = require(path.join(REPO, 'lib', 'core', 'session-verify-state.cjs'));
    must(typeof vs.recordLocalCheck === 'function', 'recordLocalCheck is not exported');
    must(vs.recordLocalCheck({ ok: true, ran: true, failed_count: 0, failed_points: [], total: 2 }) === true, 'write failed');
  } finally {
    if (prev === undefined) delete process.env.MOS_SESSION_VERIFY_HOME; else process.env.MOS_SESSION_VERIFY_HOME = prev;
  }
  const m = readState(iso);
  const keys = Object.keys(m).sort().join(',');
  must(keys === Object.keys(PLANTED).sort().join(','), 'keys ' + keys);
  must(m.local.ok === true && m.verified_at_ms > 1000 && m.last_seen_version === VERSION && m.theo === 'reachable', JSON.stringify(m));
});

console.log('\nwarning-clears: PASS=' + PASS + ' FAIL=' + FAIL);
process.exit(FAIL === 0 ? 0 : 1);
