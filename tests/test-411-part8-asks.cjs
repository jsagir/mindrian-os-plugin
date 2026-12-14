#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), design 8.2, 9.2 and 13: pins of the Part 8 guard verdicts that the ask
 * phrasing rule relies on (RESEARCH section 4). The guard does not change in phase 411; these pins make a later
 * guard change that lets a first-person body through fail the gate (threat T-411-05).
 *
 *   A1 allow: RESEARCH 4 rows 4, 5, 21 and 22 (a "what method helps" question with no "my" or "our", and a
 *      third-person job sentence).
 *   A2 allow: the design 8.2 example sentence.
 *   K1 block, class sprouts_required, token_class edge_rule: rows 8, 9, 10 and 17.
 *   K2 block, class sprouts_required, token_class private_marker: rows 19 and 23.
 *
 * Calls: guard.theoVerdict({question}, {toolName: 'brain_ask', roomDir: null, roomStatus: 'unbound'}) and
 * guard.classify({question}, {toolName: 'brain_ask', wire: true, roomDir: null, roomStatus: 'unbound'}).
 * Field names read from the guard output at base 272d8dbdb: `verdict` ('allow' | 'block'), `class`
 * (for example 'generic_question', 'sprouts_required'), `token_class` (null on allow; 'edge_rule' or
 * 'private_marker' on these blocks), `reason` (free text, not pinned).
 *
 * Not pinned (plan 411-03 ambiguity A11): RESEARCH 4 rows 11 to 15 (a person name, a company name, a place or a
 * number passes with no room bound). That is a known gap; the phrasing rule of design 8.2 is the control for it.
 * A pin would freeze the gap.
 *
 * Every ask is invented and generic: no room text, no real names. node:test, CJS. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home, and clear the session env, before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-asks-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

const REPO_ROOT = path.resolve(__dirname, '..');
const guard = require(path.join(REPO_ROOT, 'lib/core/part8-egress-guard.cjs'));

after(() => {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
});

function verdicts(ask) {
  const theo = guard.theoVerdict({ question: ask }, { toolName: 'brain_ask', roomDir: null, roomStatus: 'unbound' });
  const wire = guard.classify({ question: ask }, { toolName: 'brain_ask', wire: true, roomDir: null, roomStatus: 'unbound' });
  return { theo: theo, wire: wire };
}

function assertAllows(ask) {
  const v = verdicts(ask);
  assert.notEqual(v.theo && v.theo.verdict, 'block', 'theoVerdict blocked: ' + ask + ' ' + JSON.stringify(v.theo));
  assert.notEqual(v.wire && v.wire.verdict, 'block', 'classify blocked: ' + ask + ' ' + JSON.stringify(v.wire));
}

function assertBlocks(ask, cls, token) {
  const v = verdicts(ask);
  for (const [label, out] of [['theoVerdict', v.theo], ['classify', v.wire]]) {
    assert.ok(out, label + ' gave nothing for: ' + ask);
    assert.equal(out.verdict, 'block', label + ' did not block: ' + ask + ' ' + JSON.stringify(out));
    assert.equal(out.class, cls, label + ' class for: ' + ask);
    assert.equal(out.token_class, token, label + ' token_class for: ' + ask);
  }
}

// RESEARCH 4 rows 4, 5, 21, 22
const ALLOW_ASKS = [
  'what method helps me test an assumption',
  'which method helps find the root cause of a recurring problem',
  'When a team sees a trend, it wants to push it to its extreme',
  'When a founder sees a trend, they want to push it to its extreme to find an opportunity',
];
// Design 8.2: the example sentence of the brain_ask description.
const EXAMPLE_8_2 = 'When a team sees a trend, it wants to push it to its extreme';
// RESEARCH 4 rows 8, 9, 10, 17
const EDGE_RULE_ASKS = [
  'I want to push a trend to its extreme',
  'we need to understand why customers leave',
  'my customers churn after the first month',
  'I need to find out what job my customers are really hiring my product to do',
];
// RESEARCH 4 rows 19, 23
const PRIVATE_MARKER_ASKS = [
  'When a trend appears, I want to push it to its extreme',
  'what method helps my team test an assumption',
];

test('A1: a generic method question and a third-person job sentence are allowed', () => {
  for (const ask of ALLOW_ASKS) assertAllows(ask);
});

test('A2: the design 8.2 example sentence is allowed', () => {
  assertAllows(EXAMPLE_8_2);
});

test('K1: a first-person body blocks with sprouts_required and edge_rule', () => {
  for (const ask of EDGE_RULE_ASKS) assertBlocks(ask, 'sprouts_required', 'edge_rule');
});

test('K2: a private marker blocks with sprouts_required and private_marker', () => {
  for (const ask of PRIVATE_MARKER_ASKS) assertBlocks(ask, 'sprouts_required', 'private_marker');
});
