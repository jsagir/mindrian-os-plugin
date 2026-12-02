#!/usr/bin/env node
'use strict';
/*
 * The job matcher may hand a Theo route only the fixed values of Canon Appendix D entry 45 (counsel-approved with
 * conditions 2026-12-02, activation pending). This test pins the builder lib/core/intent/job-key-payload.cjs to that
 * closed set. It runs the real matcher (switch on, in-process only) and checks every payload it can yield.
 *
 * Arms:
 *   K1 the 20 job ids equal data/job-vocabulary.json and the entry-45 list; the enums are exactly as approved.
 *   K2 a payload has only the keys job_id, problem_type, cynefin_domain; every value is an enum member.
 *   K3 fail closed: an unknown or missing job id gives null, not an invented id.
 *   K4 no input key is copied: extra fields, reason words and sentences never reach the payload.
 *   K5 unknown problem_type or cynefin_domain is omitted; disorder needs an explicit classification.
 *   K6 jobKeyFromMatch ignores reason_tokens: no reason word of the real matcher appears in any payload value.
 *   K7 phase_id and framework_id are never sent until the schema lists exist.
 *   K9 docs/legal/job-key-fixed-values-annex.md lists exactly the values in the code (the annex counsel signs cannot drift).
 *   K8 the default is off: with the switch unset the matcher yields no job id, so no payload.
 *
 * Node built-ins only. CJS. No framework.
 */
const assert = require('node:assert/strict');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const builder = require(path.join(ROOT, 'lib/core/intent/job-key-payload.cjs'));
const matcher = require(path.join(ROOT, 'lib/core/intent/job-match.cjs'));
const vocabulary = require(path.join(ROOT, 'data/job-vocabulary.json'));

const ENTRY_45_JOB_IDS = ['audit-room', 'build', 'compare-options', 'connect-domains', 'decide-pursue', 'explore', 'file-meeting',
  'find-bottleneck', 'find-problem', 'navigate', 'plan-execution', 'prepare-pitch', 'surface-contradiction', 'temporal-correction',
  'understand-market', 'validate-idea', 'design-solution', 'model-business', 'model-finances', 'protect-assets'];

let failed = 0;
function check(name, fn) {
  try { fn(); console.log('  ok   ' + name); } catch (e) { failed++; console.log('  FAIL ' + name + '\n       ' + String((e && e.message) || e).split('\n')[0]); }
}

const MESSAGES = [
  'I need to decide whether this venture is worth pursuing, what is the evidence for it',
  'find the bottleneck that is holding the whole project back',
  'prepare the pitch for the investors meeting next week',
  'compare these three options for the product',
  'file the meeting notes from today',
  'what is the problem worth solving here',
];

console.log('job-key-payload');

check('K1 job ids equal the vocabulary and the entry-45 list; enums are as approved', () => {
  assert.deepEqual([...builder.JOB_IDS].sort(), [...vocabulary.ids].sort());
  assert.deepEqual([...builder.JOB_IDS].sort(), [...ENTRY_45_JOB_IDS].sort());
  assert.equal(builder.JOB_IDS.length, 20);
  assert.deepEqual([...builder.PROBLEM_TYPES], ['Undefined', 'Ill-Defined', 'Well-Defined', 'Wicked']);
  assert.deepEqual([...builder.CYNEFIN_DOMAINS], ['clear', 'complicated', 'complex', 'chaotic', 'disorder']);
});

check('K2 a payload has only the fixed keys and enum values', () => {
  for (const job of builder.JOB_IDS) {
    for (const pt of [undefined, ...builder.PROBLEM_TYPES]) {
      for (const cd of [undefined, ...builder.CYNEFIN_DOMAINS]) {
        const p = builder.buildJobKeyPayload({ job_id: job, problem_type: pt, cynefin_domain: cd, cynefin_explicit: true });
        assert.ok(p, 'no payload for ' + job);
        for (const key of Object.keys(p)) assert.ok(builder.PAYLOAD_KEYS.includes(key), 'key outside the closed set: ' + key);
        assert.ok(builder.JOB_IDS.includes(p.job_id));
        if ('problem_type' in p) assert.ok(builder.PROBLEM_TYPES.includes(p.problem_type));
        if ('cynefin_domain' in p) assert.ok(builder.CYNEFIN_DOMAINS.includes(p.cynefin_domain));
      }
    }
  }
});

check('K3 an unknown or missing job id fails closed', () => {
  for (const bad of [undefined, null, '', 'invented-job', 'EXPLORE', 'explore ', 42, {}, ['explore']]) {
    assert.equal(builder.buildJobKeyPayload({ job_id: bad }), null, 'payload for ' + JSON.stringify(bad));
  }
  assert.equal(builder.buildJobKeyPayload(null), null);
  assert.equal(builder.buildJobKeyPayload('explore'), null);
  assert.equal(builder.jobKeyFromMatch({ ids: [], reason_tokens: ['evidence'] }), null);
  assert.equal(builder.jobKeyFromMatch(null), null);
});

check('K4 no input key is copied: extra fields, reasons and sentences stay out', () => {
  const p = builder.buildJobKeyPayload({
    job_id: 'explore', problem_type: 'Wicked', reason: 'evidence', reason_tokens: ['evidence'], message: 'a sentence from the room',
    room: 'venture-x', person: 'a name', summary: 'text', evidence: { source: 'x' }, phase_id: 'p1', framework_id: 'f1', numeric_cynefin: 3,
  });
  assert.deepEqual(Object.keys(p).sort(), ['job_id', 'problem_type']);
  assert.equal(JSON.stringify(p), '{"job_id":"explore","problem_type":"Wicked"}');
});

check('K5 unknown values are omitted; disorder needs an explicit classification', () => {
  assert.deepEqual({ ...builder.buildJobKeyPayload({ job_id: 'build', problem_type: 'maybe wicked', cynefin_domain: 'murky' }) }, { job_id: 'build' });
  assert.deepEqual({ ...builder.buildJobKeyPayload({ job_id: 'build', cynefin_domain: 'disorder' }) }, { job_id: 'build' });
  assert.deepEqual({ ...builder.buildJobKeyPayload({ job_id: 'build', cynefin_domain: 'disorder', cynefin_explicit: true }) }, { job_id: 'build', cynefin_domain: 'disorder' });
  assert.deepEqual({ ...builder.buildJobKeyPayload({ job_id: 'build', cynefin_domain: 'complex' }) }, { job_id: 'build', cynefin_domain: 'complex' });
});

check('K6 no reason word of the real matcher reaches a payload value', () => {
  const on = { env: { MINDRIAN_INTENT_MATCH: 'on' } };
  let payloads = 0;
  for (const message of MESSAGES) {
    const match = matcher.matchJobs(message, on);
    const p = builder.jobKeyFromMatch(match, { problem_type: 'Ill-Defined' });
    if (!p) continue;
    payloads++;
    // Every value must be a member of an approved enum, so no free word (a reason token included) can be present.
    const enums = [...builder.JOB_IDS, ...builder.PROBLEM_TYPES, ...builder.CYNEFIN_DOMAINS];
    for (const value of Object.values(p)) assert.ok(enums.includes(value), 'value outside the approved enums: ' + value);
    assert.deepEqual(Object.keys(p).sort(), ['job_id', 'problem_type']);
    assert.ok(!JSON.stringify(p).includes('reason'));
  }
  assert.ok(payloads > 0, 'the matcher produced no payload for any test message, so the arm checked nothing');
});

check('K7 phase_id and framework_id are never sent before the schema lists exist', () => {
  assert.deepEqual([...builder.NOT_SENT_UNTIL_SCHEMA], ['phase_id', 'framework_id']);
  const p = builder.buildJobKeyPayload({ job_id: 'explore', phase_id: 'any', framework_id: 'any' });
  assert.ok(!('phase_id' in p) && !('framework_id' in p));
});

check('K8 the default is off: with the switch unset the matcher gives no job id and so no payload', () => {
  const saved = process.env.MINDRIAN_INTENT_MATCH;
  delete process.env.MINDRIAN_INTENT_MATCH;
  try {
    assert.equal(matcher.matchEnabled(), false);
    for (const message of MESSAGES) assert.equal(builder.jobKeyFromMatch(matcher.matchJobs(message)), null);
  } finally { if (saved !== undefined) process.env.MINDRIAN_INTENT_MATCH = saved; }
});

check('K9 the signed annex lists exactly the values in the code', () => {
  const text = require('node:fs').readFileSync(path.join(ROOT, 'docs/legal/job-key-fixed-values-annex.md'), 'utf8');
  const section = (n) => {
    const m = text.split(new RegExp('^## ' + n + '\\. ', 'm'))[1];
    assert.ok(m, 'annex section ' + n + ' missing');
    return m.split('\n').slice(1).find((l) => l.trim().length > 0).split(',').map((s) => s.trim());
  };
  assert.deepEqual(section(1).sort(), [...builder.JOB_IDS].sort());
  assert.deepEqual(section(2).sort(), [...builder.PROBLEM_TYPES].sort());
  assert.deepEqual(section(3).sort(), [...builder.CYNEFIN_DOMAINS].sort());
  assert.ok(/phase_id.*not sent/i.test(text) && /framework_id.*not sent/i.test(text), 'annex must say phase_id and framework_id are not sent');
});

console.log('job-key-payload: ' + (failed ? failed + ' FAILED' : 'all passed'));
process.exit(failed ? 1 : 0);
