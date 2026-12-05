#!/usr/bin/env node
'use strict';
/*
 * Quick 261206-1jc D1 acceptance: the ALS room recall after the house-preamble strip.
 *
 *   A1  the CLI answers ok; plan.ok is true; plan.run_id is set
 *   A2  no title_a or title_b of the first 8 top rows matches the preamble pattern
 *   A3  for each of the first 8 pairs, the shared tokens are not mainly house words
 *       (status, proposed, read, observed, guess, labels)
 *   A4  things.jsonl keeps at least 1 preamble-only note (title equals id, chars 0)
 *       and no thing title matches the preamble pattern
 *   A5  among plan leaves eu-1 to eu-8, 2 or more are researchable (baseline 1,
 *       plan rp-2026-12-05-70c172ea); no queries[].q holds "Status:" or "Labels"
 *
 * The script writes nothing itself. The CLI writes only under the room's
 * .mindrian folder. room.db is opened read-only. Hyphens only.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..', '..', '..');
const ROOM = require('node:path').join(require('node:os').homedir(), 'MindrianRooms', 'als-decline-what-average-hides-2026-12');
const PREAMBLE_RE = /^\s*(status:|labels[.:])/i;
const HOUSE = ['status', 'proposed', 'read', 'observed', 'guess', 'labels'];

const results = [];
function check(id, pass, detail) {
  results.push(pass);
  process.stdout.write((pass ? 'PASS' : 'FAIL') + ' ' + id + (detail ? ' :: ' + detail : '') + '\n');
}

const run = spawnSync(process.execPath, [path.join(REPO, 'scripts', 'research-planner.cjs'), 'eureka-recall', '--room', ROOM, '--mode', 'quick'],
  { cwd: REPO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const stdout = String(run.stdout || '');
let out = null;
try { out = JSON.parse(stdout.slice(stdout.indexOf('{'))); } catch (e) {
  process.stdout.write('FAIL A1 :: stdout is not JSON (exit ' + run.status + '): ' + stdout.slice(0, 400) + ' ' + String(run.stderr || '').slice(0, 400) + '\n');
  process.exit(1);
}

// A1
const runId = out.plan && out.plan.run_id;
check('A1 ok, plan.ok, plan.run_id', out.ok === true && !!out.plan && out.plan.ok === true && !!runId,
  'run_tag ' + out.run_tag + ', run_id ' + runId + ', plan status ' + (out.plan && out.plan.status));

// A2
const top8 = (out.top || []).slice(0, 8);
const badTitles = top8.filter(function (r) { return PREAMBLE_RE.test(String(r.title_a)) || PREAMBLE_RE.test(String(r.title_b)); });
check('A2 no top-8 title starts with Status: or Labels', top8.length > 0 && badTitles.length === 0, top8.length + ' rows, ' + badTitles.length + ' bad');
top8.forEach(function (r, i) { process.stdout.write('  top ' + (i + 1) + ': [' + r.lanes.join(',') + '] ' + r.a + ' | ' + r.b + '\n    title_a: ' + r.title_a + '\n    title_b: ' + r.title_b + '\n'); });

// A3
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const eurekaRecall = require(path.join(REPO, 'lib', 'core', 'research-planner', 'perspectives', 'eureka-recall.cjs'));
const db = navigation.openRoomDbReadOnlyForCaller(ROOM);
let substrate;
try { substrate = eurekaRecall.buildSubstrate(db, { roomDir: ROOM }); } finally { try { db.close(); } catch (_e) { /* read-only */ } }
const byId = {};
substrate.things.forEach(function (t) { byId[t.id] = t; });
let a3Fail = 0;
top8.forEach(function (r, i) {
  const ta = byId[r.a]; const tb = byId[r.b];
  const sharedTokens = (ta && tb) ? Array.from(ta.tokens).filter(function (t) { return tb.tokens.has(t); }).sort() : [];
  const house = sharedTokens.filter(function (t) { return HOUSE.indexOf(t) !== -1; });
  const fail = house.length > 0 && house.length * 2 >= sharedTokens.length;
  if (fail) a3Fail += 1;
  process.stdout.write('  pair ' + (i + 1) + ' shared tokens (' + sharedTokens.length + '): ' + JSON.stringify(sharedTokens) + (fail ? '  <- mainly house words' : '') + '\n');
});
check('A3 no top-8 pair matches mainly on house words', a3Fail === 0, a3Fail + ' failing pairs');

// A4
const thingsFile = path.join(out.run_dir, '01_substrate', 'output', 'things.jsonl');
const things = fs.readFileSync(thingsFile, 'utf8').split('\n').filter(Boolean).map(function (l) { return JSON.parse(l); });
const kept = things.filter(function (t) { return t.title === t.id && t.chars === 0; });
const badThing = things.filter(function (t) { return PREAMBLE_RE.test(String(t.title)); });
check('A4 preamble-only notes kept by id; no thing title is preamble', kept.length >= 1 && badThing.length === 0,
  'kept ' + kept.length + ' of ' + things.length + ' things; preamble titles ' + badThing.length);

// A5
let a5ok = false; let detail = 'no plan';
if (runId) {
  const planFile = path.join(ROOM, '.mindrian', 'research-runs', runId, 'plan.json');
  const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
  const leaves = (plan.leaves || []).filter(function (l) { return /^eu-[1-8]$/.test(l.id); });
  const researchable = leaves.filter(function (l) { return l.researchable === true; });
  const withQuery = leaves.filter(function (l) { return Array.isArray(l.queries) && l.queries.length > 0; });
  const qs = [];
  leaves.forEach(function (l) { (l.queries || []).forEach(function (q) { qs.push(l.id + ': ' + (q && q.q)); }); });
  const badQ = qs.filter(function (q) { return q.indexOf('Status:') !== -1 || q.indexOf('Labels') !== -1; });
  a5ok = researchable.length >= 2 && badQ.length === 0;
  detail = leaves.length + ' leaves, researchable ' + researchable.length + ', with queries ' + withQuery.length + ', bad q ' + badQ.length;
  leaves.forEach(function (l) { process.stdout.write('  leaf ' + l.id + ' researchable ' + l.researchable + (l.not_researchable_reason ? ' (' + String(l.not_researchable_reason).slice(0, 120) + ')' : '') + '\n'); });
  qs.forEach(function (q) { process.stdout.write('  q ' + q + '\n'); });
}
check('A5 2 or more of eu-1 to eu-8 researchable; no q holds Status: or Labels', a5ok, detail);

process.exit(results.every(Boolean) ? 0 : 1);
