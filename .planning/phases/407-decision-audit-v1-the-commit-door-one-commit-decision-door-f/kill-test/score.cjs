#!/usr/bin/env node
'use strict';
// Phase 407 plan 07 (design 4.9, task T14 second half): the scorer of the kill test.
//
// It unseals the arm key only after the owner's blind score file exists and is complete, and
// only when the SHA-256 of sealed/arm-key.json equals the value in the pre-registration Run
// record (T-407-28). It applies the frozen Decision rule and prints PASS, FAIL or NOT RUN with
// each slot comparison. It writes nothing into the repository and nothing into a room.
//
// Usage: node score.cjs <command> [--out <dir>] [--rooms-root <dir>]
//   score  apply the Decision rule (NOT RUN when run-report.json says NOT RUN)
//   q3     count decision_audit_override events and door commitments per class, read only
//   --expect-arm-key-sha <hex>  test only: replaces the Run record value; refused with the
//          default output folder
//   --help print this usage
//
// Readings that the pre-registration does not spell out are named in the output under
// "readings" (each one is UNRULED and goes to Codex before the prospective replay):
//   hits_per_arm: the sum over failed items of (runs with at least one matched body objection) / R
//   H: arm 1 body findings (triage body, either kind) per completed arm 1 audit on held items
//   V: over failed items where arm 1 has a matched body objection in any run, the share of
//      arm 1 runs that hold one; no such item gives V = null, which does not hold (fail closed)
//   L: the median of the envelope duration_ms of arm 1 runs, else the wall clock, in seconds
//   T: the median of input + output + cache creation + cache read tokens of arm 1 runs
//   Q3 denominator: committed door commitments per commit_verb (the commitment row carries no
//      answered_via), numerator: override events per commit_verb x answered_via

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

const PHASE_DIR = path.resolve(__dirname, '..');
const REPO = path.resolve(PHASE_DIR, '..', '..', '..');
const PREREG = path.join(PHASE_DIR, '407-KILL-TEST-PREREG.md');
const DEFAULT_OUT = path.join(os.homedir(), '.mindrian', 'kill-test-407');
const USAGE = [
  'Usage: node score.cjs <score|q3> [--out <dir>] [--rooms-root <dir>]',
  '  score  unseal after score.json exists, apply the frozen Decision rule',
  '  q3     override counts per class against the frozen Q3 rate (read only)',
].join('\n');

function argValue(argv, flag, dflt) {
  const i = argv.indexOf(flag);
  return i !== -1 && argv[i + 1] ? argv[i + 1] : dflt;
}
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function readJson(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function median(list) {
  if (list.length === 0) return null;
  const a = list.slice().sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
function slot(md, name) {
  const re = new RegExp('^\\| ' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\| ([^|]+) \\|', 'm');
  const m = md.match(re);
  return m ? m[1].trim() : null;
}
function slots(md) {
  const s = {};
  for (const k of ['N_failed_min', 'N_held_min', 'R', 'M', 'H', 'V', 'L', 'T']) s[k] = Number(slot(md, k));
  return s;
}
function runRecordArmKeySha(md) {
  const at = md.indexOf('\n## Run record');
  if (at === -1) return null;
  const m = md.slice(at).match(/arm-key sha256: `([0-9a-f]{64})`/);
  return m ? m[1] : null;
}

function score(out, argv) {
  const md = fs.readFileSync(PREREG, 'utf8');
  const S = slots(md);
  const reportFile = path.join(out, 'run-report.json');
  const report = fs.existsSync(reportFile) ? readJson(reportFile) : null;
  if (report && report.verdict === 'NOT RUN') {
    return { verdict: 'NOT RUN', reason: report.reason, sample: report.sample, slots: S, unsealed: false };
  }
  if (!report || report.status !== 'AWAITING_OWNER_SCORE') return { refused: 'no_completed_run' };
  // 1. The owner's blind score must exist and be complete BEFORE the arm key is read.
  const scoreFile = path.join(out, 'score.json');
  if (!fs.existsSync(scoreFile)) return { refused: 'score_json_missing' };
  const scoreDoc = readJson(scoreFile);
  const matches = scoreDoc.matches || scoreDoc;
  const template = readJson(path.join(out, 'score-template.json')).matches;
  const unscored = Object.keys(template).filter((k) => matches[k] !== 'match' && matches[k] !== 'no_match');
  if (unscored.length > 0) return { refused: 'score_incomplete', unscored: unscored.length };
  // 2. The sealed key must be the one whose hash was recorded before scoring.
  const keyFile = path.join(out, 'sealed', 'arm-key.json');
  const expectOverride = argValue(argv, '--expect-arm-key-sha', null);
  const expected = expectOverride || runRecordArmKeySha(md);
  const actual = sha256(fs.readFileSync(keyFile));
  if (!expected || expected !== actual) return { refused: 'arm_key_sha_mismatch', expected: expected, actual: actual };
  // 3. Unseal.
  const key = readJson(keyFile).findings;
  const outcomes = readJson(path.join(out, 'sealed', 'outcomes.json')).items || {};
  const tri = {};
  for (const f of fs.readdirSync(path.join(out, 'triage'))) {
    const t = readJson(path.join(out, 'triage', f));
    const classes = t.triage || {};
    for (const fd of t.findings || []) tri[fd.token] = { kind: fd.kind, cls: (classes[fd.token] || {}).triage || null, item: t.token };
  }
  const R = S.R;
  const failedItems = Object.keys(outcomes).filter((k) => outcomes[k].outcome === 'failed' && fs.existsSync(path.join(out, 'triage', k + '.json')));
  const heldItems = Object.keys(outcomes).filter((k) => outcomes[k].outcome === 'held' && fs.existsSync(path.join(out, 'triage', k + '.json')));
  const hitRuns = { arm1: {}, arm2: {} }; const hitFindings = { arm1: 0, arm2: 0 };
  const heldBody = { arm1: 0, arm2: 0 };
  for (const ft of Object.keys(key)) {
    const k = key[ft]; const t = tri[ft];
    if (!t || t.cls !== 'body') continue;
    const o = (outcomes[k.item] || {}).outcome;
    if (o === 'failed' && t.kind === 'objection' && matches[ft] === 'match') {
      hitFindings[k.arm] += 1;
      hitRuns[k.arm][k.item] = hitRuns[k.arm][k.item] || new Set();
      hitRuns[k.arm][k.item].add(k.run);
    }
    if (o === 'held') heldBody[k.arm] += 1;
  }
  const hits = (arm) => failedItems.reduce((s, it) => s + (hitRuns[arm][it] ? hitRuns[arm][it].size : 0), 0) / R;
  const runs = (arm, items) => {
    const list = [];
    for (const it of items) for (let r = 1; r <= R; r += 1) {
      const f = path.join(out, 'arms', arm, it, r + '.json');
      if (fs.existsSync(f)) { const rec = readJson(f); if (!rec.failed_run) list.push(rec); }
    }
    return list;
  };
  const arm1All = runs('arm1', failedItems.concat(heldItems));
  const arm1Held = runs('arm1', heldItems);
  const vItems = failedItems.filter((it) => hitRuns.arm1[it]);
  const V = vItems.length ? vItems.reduce((s, it) => s + hitRuns.arm1[it].size, 0) / (vItems.length * R) : null;
  const H = arm1Held.length ? heldBody.arm1 / arm1Held.length : null;
  const lat = arm1All.map((r) => (r.envelope && typeof r.envelope.duration_ms === 'number' ? r.envelope.duration_ms : r.wall_ms) / 1000);
  const tok = arm1All.map((r) => { const u = (r.envelope && r.envelope.usage) || {}; return ['input_tokens', 'output_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens'].reduce((s, k) => s + (Number(u[k]) || 0), 0); });
  const m = { hits_arm1: hits('arm1'), hits_arm2: hits('arm2'), H: H, V: V, L: median(lat), T: median(tok) };
  const checks = [
    { slot: 'M', frozen: S.M, measured: m.hits_arm1 - m.hits_arm2, holds: m.hits_arm1 - m.hits_arm2 >= S.M },
    { slot: 'H', frozen: S.H, measured: m.H, holds: m.H !== null && m.H <= S.H },
    { slot: 'V', frozen: S.V, measured: m.V, holds: m.V !== null && m.V >= S.V },
    { slot: 'L', frozen: S.L, measured: m.L, holds: m.L !== null && m.L <= S.L },
    { slot: 'T', frozen: S.T, measured: m.T, holds: m.T !== null && m.T <= S.T },
  ];
  const enough = failedItems.length >= S.N_failed_min && heldItems.length >= S.N_held_min;
  const verdict = !enough ? 'NOT RUN' : (checks.every((c) => c.holds) ? 'PASS' : 'FAIL');
  return {
    verdict: verdict, unsealed: true, checks: checks, sample: { failed: failedItems.length, held: heldItems.length },
    alternatives: { hit_findings: hitFindings, items_hit_any_run: { arm1: Object.keys(hitRuns.arm1).length, arm2: Object.keys(hitRuns.arm2).length },
      held_body_per_item_all_runs: { arm1: heldItems.length ? heldBody.arm1 / heldItems.length : null } },
    readings: 'UNRULED: hits_per_arm, H, V, L, T as in the header of score.cjs',
  };
}

function q3(out, roomsRoot) {
  const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
  const da = require(path.join(REPO, 'lib', 'core', 'navigation', 'decision-audit.cjs')).CONSTANTS;
  const md = fs.readFileSync(PREREG, 'utf8');
  const roomMap = readJson(path.join(out, 'sealed', 'room-map.json'));
  const vias = ['browser_nonce', 'mcp_relayed'];
  const commitments = {}; const overrides = {}; const excluded = {};
  const other = { override_other_class: 0 };
  for (const v of da.COMMIT_VERBS) { commitments[v] = 0; for (const w of vias) overrides[v + ' x ' + w] = 0; }
  for (const id of Object.keys(roomMap).sort()) {
    const h = navigation.openRoomDbReadOnlyForCaller(path.join(roomsRoot, roomMap[id]));
    if (!h) { excluded.no_roomdb = (excluded.no_roomdb || 0) + 1; continue; }
    try {
      for (const r of h.prepare("SELECT properties FROM nodes WHERE id LIKE 'decision:commit:%'").all()) {
        let p = {}; try { p = JSON.parse(r.properties || '{}'); } catch (_e) { p = {}; }
        if (p.commit_status === 'committed' && Object.prototype.hasOwnProperty.call(commitments, p.commit_verb)) commitments[p.commit_verb] += 1;
      }
      const evs = h.prepare("SELECT properties FROM nodes WHERE type = 'memory_event' AND " +
        "CASE WHEN json_valid(properties) THEN json_extract(properties, '$.event_type') END = ?").all(da.EVENT_OVERRIDE);
      for (const r of evs) {
        const p = JSON.parse(r.properties);
        const cls = p.commit_verb + ' x ' + p.answered_via;
        if (Object.prototype.hasOwnProperty.call(overrides, cls)) overrides[cls] += 1; else other.override_other_class += 1;
      }
    } finally { navigation.closeRoomDbForCaller(h); }
  }
  const classes = Object.keys(overrides).map((cls) => {
    const verb = cls.split(' x ')[0];
    const rate = Number(slot(md, 'Q3_override_rate ' + cls));
    const measured = commitments[verb] > 0 ? overrides[cls] / commitments[verb] : null;
    return { class: cls, frozen_rate: rate, overrides: overrides[cls], commitments_of_verb: commitments[verb], measured_rate: measured,
      past_rate: measured !== null && measured > rate };
  });
  return { rooms: Object.keys(roomMap).length, rooms_excluded: excluded, other: other, classes: classes,
    owner_review_items: classes.filter((c) => c.past_rate).map((c) => c.class),
    reading: 'UNRULED: the denominator is committed door commitments per commit_verb (no answered_via on the commitment row)' };
}

function main(argv) {
  const cmd = argv[0];
  if (cmd === undefined || cmd === '--help' || cmd === '-h' || cmd === 'help') { process.stdout.write(USAGE + '\n'); return 0; }
  const out = path.resolve(argValue(argv, '--out', DEFAULT_OUT));
  if (argValue(argv, '--expect-arm-key-sha', null) && out === path.resolve(DEFAULT_OUT)) {
    process.stderr.write('refused: --expect-arm-key-sha needs a test --out folder\n'); return 2;
  }
  let res;
  if (cmd === 'score') res = score(out, argv);
  else if (cmd === 'q3') res = q3(out, path.resolve(argValue(argv, '--rooms-root', path.join(os.homedir(), 'MindrianRooms'))));
  else { process.stderr.write('unknown command\n' + USAGE + '\n'); return 2; }
  process.stdout.write(JSON.stringify(res, null, 2) + '\n');
  return res.refused ? 5 : 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { median, runRecordArmKeySha };
