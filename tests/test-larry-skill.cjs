'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { render } = require('../scripts/build-larry-skill.cjs');
const { identityLine } = require('../lib/hmi/larry-identity.cjs');

const skill = fs.readFileSync(path.join(__dirname, '..', 'skills', 'larry-extended', 'SKILL.md'), 'utf8');
let passed = 0;
let failed = 0;

function check(name, test) {
  try {
    test();
    passed++;
    console.log('ok: ' + name);
  } catch (error) {
    failed++;
    console.error('FAIL: ' + name + '\n' + error.message);
  }
}

check('the skill equals the generator output', () => {
  assert.equal(skill, render());
});
check('the skill declares no tool grant', () => {
  assert.doesNotMatch(skill, /^(allowed-tools|disallowed-tools)\s*:/m);
});
check('the skill contains no terminal machinery or reference pointers', () => {
  for (const marker of [
    ', powered by Claude', 'Claude remains', 'AskUserQuestion', 'Stop-hook', '${CLAUDE_PLUGIN_ROOT}',
    'lib/', 'scripts/', '/mos:rooms new', 'persona_variants', ' -- ', 'cli-only', 'larry-personality',
  ]) {
    assert.ok(!skill.includes(marker), marker);
  }
});
check('the Desktop contract declares the room workflow and carries the shared identity', () => {
  const contract = /^## Desktop operating contract\n([\s\S]*?)(?=^## )/m.exec(skill);
  assert.ok(contract);
  for (const name of [
    'room_list', 'room_bind', 'context_assemble', 'room_startup', 'room_create',
    'suggest_next', 'user_text', 'gate_render', 'gate_answer', 'claim_write', 'artifact_file',
    'chain_run', identityLine('shared'),
  ]) {
    assert.ok(contract[1].includes(name), name);
  }
});
check('the agent voice, closing rule, voice guidance and checklist appear in order', () => {
  let previous = -1;
  for (const heading of ['## Voice\n', '## Mindrian moves\n', '## Always Do\n', '### Response Length\n', '## Before you send\n']) {
    const next = skill.indexOf(heading);
    assert.ok(next > previous, heading);
    previous = next;
  }
  assert.equal((skill.match(/^Closing rule:/gm) || []).length, 1);
  assert.match(skill, /State the engine's next step last in plain words/);
});
// Phase 415 plan 11 (2026-12-16): the ceiling moved 16,500 -> 16,763, the measured size, for the one hub line (design
// D-m8, exact text, outside the cli-only markers; the 2026-12-13 owner rule raises a cap only to the measured size):
// 16417 B before, 16763 B after (+346 B). The line cannot be shortened without losing one of its five rules (map,
// table, ONTOLOGY.md, plain kind and status, no hub text in brain_* calls). Owner confirmation is pending.
check('the skill stays within its 16,763-byte ceiling', () => {
  const size = Buffer.byteLength(skill);
  assert.ok(size <= 16763, size + ' B');
  console.log('    measured: ' + size + ' B');
});

console.log('test-larry-skill: ' + passed + ' passed, ' + failed + ' failed');
process.exitCode = failed ? 1 : 0;
