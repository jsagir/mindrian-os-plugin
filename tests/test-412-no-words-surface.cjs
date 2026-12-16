#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 14: no model-facing words-leg surface ships in 412, and the
 * one-picker, one-minter, one-reader rules hold (design 412-DESIGN.md section
 * 5.11; requirements JOBK-40 and JOBK-28).
 *
 * LEGS
 *   NS1 (JOBK-40) the shim brain_ask inputSchema has no need_text key; the
 *       Larry skill has no marking rule; the three commands call no
 *       needTextCall; data/part8-activations.json has words_leg false; no lib
 *       file exports NEED_TEXT_OFF_LINE
 *   NS2 (JOBK-28, grep legs, tests/ and comment lines excluded) CORE_SECTIONS
 *       is not in the nestHandles body; under lib/ only brain-client.cjs has
 *       randomUUID within 3 lines of request_id, once; part8-activations.json
 *       is named only in part8-egress-guard.cjs; jobScopeFor has no
 *       "activation"
 *
 * Reads files only. No network. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const REPO = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(REPO, rel), 'utf8');

// A line that is only a comment (// or a block comment line).
function isComment(line) {
  return /^\s*(\/\/|\/\*|\*)/.test(line);
}
function codeLines(text) {
  return text.split('\n').map((l, i) => ({ l, n: i + 1 })).filter((x) => !isComment(x.l));
}

// The body of a top-level function: from its declaration line to the first
// line that is exactly "}".
function functionBody(text, name) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => new RegExp('^(async )?function ' + name + '\\(').test(l));
  assert.ok(start !== -1, 'function ' + name + ' found');
  let end = start + 1;
  while (end < lines.length && lines[end] !== '}') end += 1;
  return lines.slice(start, end + 1).join('\n');
}

function libFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name === 'tests' || e.name === 'test') continue;
      out.push(...libFiles(p));
    } else if (/\.(c|m)?(j|t)s$/.test(e.name) && !/^test-|\.test\./.test(e.name)) {
      out.push(p);
    }
  }
  return out;
}

test('NS1 JOBK-40: no model-facing words-leg field, rule or command step ships', () => {
  const shim = read('scripts/mindrian-brain-mcp-client.cjs');
  const start = shim.indexOf("'brain_ask',");
  assert.ok(start !== -1, 'the shim registers brain_ask');
  const handler = shim.indexOf('async (', start);
  assert.ok(handler > start, 'the brain_ask handler follows its schema');
  const schema = shim.slice(start, handler);
  assert.ok(schema.includes('inputSchema'), 'the brain_ask schema block is found');
  assert.equal(/need_text/.test(schema), false, 'the shim brain_ask inputSchema has no need_text key');
  assert.equal(/need_text/.test(shim), false, 'the shim names no need_text anywhere');

  assert.equal(read('skills/larry-personality/SKILL.md').includes('need_text'), false, 'the Larry skill has no marking rule');
  for (const c of ['commands/find-bottlenecks.md', 'commands/whitespace.md', 'commands/persona.md']) {
    assert.equal(read(c).includes('needTextCall'), false, c + ' calls no needTextCall');
  }
  const act = JSON.parse(read('data/part8-activations.json'));
  assert.equal(act.words_leg, false, 'words_leg is false');
  // Phase 412 plan 20: the owner signature (2026-12-17) turns the job channel on; words_leg stays off.
  assert.equal(act.job_key_channel, true, 'job_key_channel is true after the plan 412-20 activation');

  for (const f of libFiles(path.join(REPO, 'lib'))) {
    const hits = codeLines(fs.readFileSync(f, 'utf8')).filter((x) => x.l.includes('NEED_TEXT_OFF_LINE'));
    assert.equal(hits.length, 0, path.relative(REPO, f) + ' names NEED_TEXT_OFF_LINE in code: ' + JSON.stringify(hits));
  }
});

test('NS2 JOBK-28: one picker, one minting point, one activation reader', () => {
  const theoAsk = read('lib/core/feyminto/theo-ask.cjs');
  const nh = codeLines(functionBody(theoAsk, 'nestHandles')).map((x) => x.l).join('\n');
  assert.equal(nh.includes('CORE_SECTIONS'), false, 'nestHandles picks no section from CORE_SECTIONS');

  const minting = [];
  const naming = [];
  for (const f of libFiles(path.join(REPO, 'lib'))) {
    const rel = path.relative(REPO, f).split(path.sep).join('/');
    const lines = codeLines(fs.readFileSync(f, 'utf8'));
    const all = fs.readFileSync(f, 'utf8').split('\n');
    for (const x of lines) {
      if (x.l.includes('randomUUID')) {
        const near = all.slice(Math.max(0, x.n - 4), x.n + 3).join('\n');
        if (near.includes('request_id')) minting.push(rel + ':' + x.n);
      }
      if (x.l.includes('part8-activations.json')) naming.push(rel);
    }
  }
  assert.equal(minting.length, 1, 'one minting point: ' + JSON.stringify(minting));
  assert.ok(minting[0].startsWith('lib/core/brain-client.cjs:'), 'the minting point is brain-client.cjs: ' + minting[0]);
  assert.deepEqual([...new Set(naming)], ['lib/core/part8-egress-guard.cjs'], 'one activation reader: ' + JSON.stringify(naming));

  const js = functionBody(theoAsk, 'jobScopeFor');
  assert.equal(js.includes('activation'), false, 'jobScopeFor reads no activation bit');
});
