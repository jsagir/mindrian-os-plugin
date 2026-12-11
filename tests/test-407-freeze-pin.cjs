#!/usr/bin/env node
'use strict';
// Phase 407 gap closure (DA407-14): pin kill-test arm 1 to the Codex freeze.
//
// WHY THIS TEST EXISTS. agents/decision-auditor.md is arm 1 of the Phase 407 kill test. Codex froze it in
// 407-KILL-TEST-PREREG.md (git blob and body SHA-256). kill-test/run-arms.cjs refuses the prospective replay
// when the file differs from the frozen values. Plan 407-12 edited the file after the freeze and no test went
// red. This test goes red on any change to the agent file, at commit time, not at replay time.
//
// Legs:
//   F1 git hash-object of the agent equals the agent blob in the pre-registration
//   F2 the SHA-256 of the agent body (every line after the second "---" line) equals the frozen body value
//   F3 the FROZEN values in kill-test/run-arms.cjs equal the pre-registration values
//   F4 mutation control: a one-byte change to the agent text gives a different blob and body hash
//
// A change to the agent file needs a Codex re-freeze of 407-KILL-TEST-PREREG.md (and of run-arms.cjs FROZEN).
// The Theo recipe citation lives in data/decision-audit-theo-recipe.json, so it never changes the agent file.
// Hyphens only, no em dash or en dash. Read only: this test writes no file.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const AGENT_REL = 'agents/decision-auditor.md';
const PHASE_DIR = path.join(ROOT, '.planning', 'phases', '407-decision-audit-v1-the-commit-door-one-commit-decision-door-f');
const PREREG = path.join(PHASE_DIR, '407-KILL-TEST-PREREG.md');
const RUN_ARMS = path.join(PHASE_DIR, 'kill-test', 'run-arms.cjs');
const REFREEZE = 'a change to agents/decision-auditor.md needs a Codex re-freeze of 407-KILL-TEST-PREREG.md '
  + '(and of FROZEN in kill-test/run-arms.cjs); restore the frozen file with: git show <frozen blob> > ' + AGENT_REL;

function sha256(text) { return crypto.createHash('sha256').update(Buffer.from(text, 'utf8')).digest('hex'); }
// The git blob id of a text, computed the way git hash-object does: sha1 of "blob <bytes>\0<content>".
function blobOf(text) {
  const buf = Buffer.from(text, 'utf8');
  return crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob ' + buf.length + '\0'), buf])).digest('hex');
}
// The same body rule as agentBody in kill-test/run-arms.cjs.
function agentBody(text) {
  const lines = text.split('\n');
  let seen = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i] === '---') { seen += 1; if (seen === 2) return lines.slice(i + 1).join('\n'); }
  }
  return null;
}

function frozenFromPrereg() {
  const md = fs.readFileSync(PREREG, 'utf8');
  const blob = md.match(/decision-auditor\.md git blob sha: `([0-9a-f]{40})`/);
  const body = md.match(/sha256 of that body: `([0-9a-f]{64})`/);
  if (!blob || !body) throw new Error('the pre-registration lacks the arm 1 blob or body sha256 line');
  if (!/^- frozen_by: \S/m.test(md)) throw new Error('the pre-registration has no frozen_by line');
  return { agent_blob: blob[1], agent_body_sha256: body[1] };
}

function main() {
  let failed = 0;
  function check(label, fn) {
    try {
      fn();
      console.log('ok: ' + label);
    } catch (e) {
      failed += 1;
      console.log('FAIL: ' + label + ' -- ' + (e && e.message ? e.message : String(e)));
    }
  }
  if (!fs.existsSync(PREREG)) {
    // .planning is not shipped; a checkout without it cannot check the freeze.
    console.log('SKIP: ' + path.relative(ROOT, PREREG) + ' is not on disk (ENV GAP)');
    process.exit(77);
  }
  const frozen = frozenFromPrereg();
  const text = fs.readFileSync(path.join(ROOT, AGENT_REL), 'utf8');

  check('F1 git hash-object of the agent equals the frozen agent blob', () => {
    const got = execFileSync('git', ['-C', ROOT, 'hash-object', AGENT_REL], { encoding: 'utf8' }).trim();
    assert.equal(got, frozen.agent_blob, 'agent blob ' + got + ' differs from the frozen blob ' + frozen.agent_blob + '; ' + REFREEZE);
  });
  check('F2 the agent body sha256 equals the frozen body sha256', () => {
    const body = agentBody(text);
    assert.notEqual(body, null, 'the agent has no closing frontmatter fence');
    const got = sha256(body);
    assert.equal(got, frozen.agent_body_sha256, 'agent body sha256 ' + got + ' differs from the frozen value; ' + REFREEZE);
  });
  check('F3 FROZEN in kill-test/run-arms.cjs equals the pre-registration', () => {
    const src = fs.readFileSync(RUN_ARMS, 'utf8');
    const blob = src.match(/agent_blob: '([0-9a-f]{40})'/);
    const body = src.match(/agent_body_sha256: '([0-9a-f]{64})'/);
    assert.ok(blob && body, 'run-arms.cjs FROZEN lacks agent_blob or agent_body_sha256');
    assert.equal(blob[1], frozen.agent_blob, 'run-arms.cjs agent_blob differs from the pre-registration');
    assert.equal(body[1], frozen.agent_body_sha256, 'run-arms.cjs agent_body_sha256 differs from the pre-registration');
  });
  check('F4 mutation control: a one-byte change gives a different blob and body sha256', () => {
    assert.equal(blobOf(text), execFileSync('git', ['-C', ROOT, 'hash-object', AGENT_REL], { encoding: 'utf8' }).trim(),
      'blobOf does not match git hash-object');
    const mutated = text + ' ';
    assert.notEqual(blobOf(mutated), blobOf(text), 'the blob check missed the one-byte change');
    assert.notEqual(sha256(agentBody(mutated)), sha256(agentBody(text)), 'the body check missed the one-byte change');
  });

  if (failed) {
    console.log(failed + ' FAILED');
    process.exit(1);
  }
  console.log('all passed');
}

main();
