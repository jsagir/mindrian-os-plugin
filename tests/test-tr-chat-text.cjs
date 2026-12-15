#!/usr/bin/env node
'use strict';

/**
 * Phase 409 P7 (Theo readers): Larry's words for Theo method material in Desktop chat.
 * Design 409-DESIGN.md r5, Sections 14, 15, 16 and 21 (P7).
 *
 *   K1  the three texts are present byte for byte: the SKILL.md voice section (before the 412 rule list and
 *       "## Thinking Trace (on request)"), the References pointer line (after the onboarding.md
 *       item), and references/personality/theo-chat.md.
 *   K2  each snake_case token of theo-chat.md is a theo-context tool, input field or vocabulary
 *       name (fixture copied from theo-context at 3ff97a0), or one of the two plugin tools
 *       suggest_next and brain_ask.
 *   K3  no U+2013, U+2014 or spaced double hyphen in the three texts.
 *   K4  the measure: SKILL.md at most 29,347 B; machinery share by measureFile at most 15; the voice
 *       section holds no snake_case token; SKILL.md holds none of the 7 connector names;
 *       theo-chat.md bytes are reported as machinery (outside the SKILL.md measure).
 *   K5  the D7h rule of tests/test-3696-operation-doctrine.cjs gives no hit on the three texts.
 *
 * No network. node --test, CJS. Hyphens only.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const ROOT = path.resolve(__dirname, '..');
const SKILL_REL = 'skills/larry-personality/SKILL.md';
const CHAT_REL = 'references/personality/theo-chat.md';
const NAMES = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', '409-theo-readers', 'theo-context-names.json'), 'utf8'));
const { measureFile } = require(path.join(ROOT, 'scripts', 'measure-larry-voice.cjs'));

const readRel = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// Section 15 piece 1 (686 B with its trailing blank line; 633 B before the 2026-12-13 compact rule).
const VOICE_SECTION = '## Sourced Claims from Theo in chat\n\n'
  + 'When you voice Theo method material in chat, keep it compact: one line per step, its source as a short tag in brackets, at most one warning, and three to five sentences and one question of your own; no note under a step. Use these tags, not the connector\'s tier text: owner and confirmed, "PwS method"; owner otherwise, "PwS method notes, not reviewed"; corpus, "PwS sources"; general, "general method"; a stated bias link, "a source states this, not reviewed"; an inferred one, "our reasoning, not reviewed". Never say an id, a tier name, a score or a count. Offer a recipe once in a conversation; when the person declines, do not offer it again.\n\n';

// Section 15 piece 2 (95 B).
const POINTER_LINE = '  - `theo-chat.md`: Desktop chat without MindrianOS tools: how to find and show a Theo recipe.\n';
const POINTER_AFTER = '  - `onboarding.md`: the ignite lane pick and the invoked mode.\n';

// Section 15 piece 3 (994 B).
const THEO_CHAT = [
  '# Theo recipes in Desktop chat',
  '',
  'Use this file only in chat without MindrianOS tools. When suggest_next or brain_ask is available, skip this file: those tool results carry the method material and its rules.',
  '',
  '1. Act only when the person states what they want to get done. Map that to exactly one job tag from glossary_taxonomy with vocabulary job_tags, and say which job you chose. With no stated goal, offer no recipe.',
  '2. Call theo_find_job with that one job tag, and the problem type when you know it.',
  '3. Offer the first recipe it returns once in the conversation. When the person declines, do not offer it again.',
  '4. On yes, call theo_method_step with that recipe_id and action view, and show one step.',
  '5. For one warning, call theo_explain_method with the method name.',
  '6. Show every step only when the person asks.',
  '7. Call theo_search_sources only with method, never with the person\'s words.',
  '8. Voice the result with the source phrases of the skill section "Sourced Claims from Theo in chat".',
  '',
].join('\n');

const CONNECTOR_NAMES = ['glossary_taxonomy', 'job_tags', 'recipe_id', 'theo_explain_method', 'theo_find_job', 'theo_method_step', 'theo_search_sources'];
const SNAKE_RE = /\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/g;
const snake = (s) => Array.from(new Set(String(s).match(SNAKE_RE) || [])).sort();

test('K1 the three texts are present byte for byte', () => {
  const skill = readRel(SKILL_REL);
  assert.equal(Buffer.byteLength(VOICE_SECTION, 'utf8'), 686);
  assert.equal(Buffer.byteLength(POINTER_LINE, 'utf8'), 95);
  assert.equal(Buffer.byteLength(THEO_CHAT, 'utf8'), 994);
  assert.equal(skill.split(VOICE_SECTION).length - 1, 1, 'the voice section appears once');
  // 412-09 (design 5.9, JOBK-16 SKILL half): the 412 rule list follows the voice paragraph, one rule per line, then
  // Thinking Trace. tests/test-412-wording.cjs W7 to W9 pin the list to the wording constants.
  const afterVoice = skill.slice(skill.indexOf(VOICE_SECTION) + VOICE_SECTION.length);
  const trace = afterVoice.indexOf('\n## Thinking Trace (on request)\n');
  assert.ok(trace !== -1, 'Thinking Trace follows the voice section');
  const list = afterVoice.slice(0, trace).split('\n').filter((l) => l !== '');
  // Codex 412-09 r1 M3: exactly the eight 412 rules, in this order, and nothing else.
  const RULE_LABELS = ['Tag lead', 'Tag miss', 'Statement tags', 'Job fit', 'Claim', 'Bias', 'Non-English need', 'Recipes'];
  assert.equal(afterVoice.slice(0, trace), list.join('\n') + '\n', 'the rule list is one block with no blank line inside');
  assert.deepEqual(list.map((l) => (l.match(/^- ([A-Za-z -]+): /) || [])[1]), RULE_LABELS, 'only the eight 412 rules sit between the voice paragraph and Thinking Trace');
  assert.ok(skill.includes(POINTER_AFTER + POINTER_LINE), 'the pointer line follows the onboarding.md item');
  const refs = skill.slice(skill.indexOf('\n## References\n'));
  assert.ok(refs.includes(POINTER_LINE), 'the pointer line is under ## References');
  assert.equal(readRel(CHAT_REL), THEO_CHAT);
});

test('K2 every snake_case token of theo-chat.md is a theo-context name or a plugin tool', () => {
  const known = new Set(NAMES.tools.concat(NAMES.vocabulary_names, NAMES.actions));
  Object.keys(NAMES.input_fields).forEach((t) => NAMES.input_fields[t].forEach((f) => known.add(f)));
  const plugin = new Set(['suggest_next', 'brain_ask']);
  const toks = snake(readRel(CHAT_REL));
  const unknown = toks.filter((t) => !known.has(t) && !plugin.has(t));
  assert.deepEqual(unknown, [], 'unknown names: ' + unknown.join(', '));
  CONNECTOR_NAMES.forEach((n) => assert.ok(toks.includes(n), n + ' is named in theo-chat.md'));
  ['theo_find_job', 'theo_method_step', 'theo_explain_method', 'theo_search_sources', 'glossary_taxonomy']
    .forEach((t) => assert.ok(NAMES.tools.includes(t), t + ' is a theo-context tool'));
  assert.deepEqual(toks.filter((t) => !plugin.has(t)), CONNECTOR_NAMES, 'exactly the 7 connector names');
});

test('K3 no U+2013, U+2014 or spaced double hyphen in the three texts', () => {
  const bad = new RegExp('[' + String.fromCodePoint(0x2013) + String.fromCodePoint(0x2014) + ']| ' + '-'.repeat(2) + ' ');
  [VOICE_SECTION, POINTER_LINE, readRel(CHAT_REL)].forEach((t, i) => assert.ok(!bad.test(t), 'text ' + (i + 1)));
});

test('K4 the measure: SKILL.md bytes, machinery share, snake_case tokens', () => {
  const skill = readRel(SKILL_REL);
  const bytes = Buffer.byteLength(skill, 'utf8');
  const m = measureFile(skill);
  const chatBytes = Buffer.byteLength(readRel(CHAT_REL), 'utf8');
  console.log('# K4 SKILL.md ' + bytes + ' B (cap 29347); voice ' + m.voice + ', brand ' + m.brand + ', machinery ' + m.machinery
    + ', total ' + m.total + '; machinery share ' + m.share.machinery + ' (cap 15); theo-chat.md ' + chatBytes + ' B, machinery, outside the SKILL.md measure');
  assert.ok(bytes <= 29347, 'SKILL.md ' + bytes + ' B');
  assert.ok(m.share.machinery <= 15, 'machinery share ' + m.share.machinery);
  assert.deepEqual(snake(VOICE_SECTION), []);
  assert.deepEqual(snake(POINTER_LINE), []);
  CONNECTOR_NAMES.forEach((n) => assert.ok(!new RegExp('\\b' + n + '\\b').test(skill), 'SKILL.md does not name ' + n));
});

test('K5 the D7h rule gives no hit on the three texts', () => {
  const connectors = JSON.parse(readRel('data/mcp-tool-connectors.json')).connectors;
  const ids = connectors.map((c) => String(c.surface || '').replace(/^mcp:/, '')).filter(Boolean);
  const toolRe = new RegExp('\\b(?:' + ids.join('|') + '|brain_[a-z_]+)\\b');
  const cmdRe = /\/mos:[a-z0-9-]+/;
  const verbRe = /\b(says?|tells?|names?|shows?|announces?|mentions?|suggests?|prints?|surfaces?|offers?)\b/i;
  const hits = [];
  [VOICE_SECTION, POINTER_LINE, readRel(CHAT_REL)].forEach((t) => t.split('\n').forEach((ln) => {
    if (/^\s*(\||```|#)/.test(ln)) return;
    if (verbRe.test(ln) && (toolRe.test(ln) || cmdRe.test(ln))) hits.push(ln.slice(0, 90));
  }));
  assert.deepEqual(hits, []);
});
