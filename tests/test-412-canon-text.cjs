#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 13 (JOBK-24): the canon text of Phase 412.
 *
 *   X1 Appendix D entry 45 carries Amendment 1 (ACTIVE 2026-12-17, plan 412-20) with its five labels,
 *      the three nest reads, section_kind, request_id and "never both".
 *   X2 entry 48 (the need-text channel, ACTIVATION PENDING COUNSEL, not in force) follows entry 47.
 *   X3 canon header and footer read at least v1.31; docs/CANON-PHASE-MAP.md references at least
 *      v1.31, has a Phase 412 row and a v1.31 version-history row.
 *   X4 no em dash and no en dash in the amendment and entry 48.
 *   X5 docs/legal/412-counsel-brief.md: DRAFT for counsel, the three asks, the residual gap
 *      sentence, Appendix A with the 12 section kinds in Theo's order and the request_id pattern.
 *   X6 the Part 8 body is byte-unchanged against the plan base commit ea9c5bef2.
 *   X7 the ruling replacements R1 to R10 (owner rulings 2026-12-15): no original sentence is left
 *      and each new text appears exactly once in its target.
 *   X8 entry 49 (added to plan 13 by the main session) records the owner rulings of 2026-12-15 in
 *      the owner's words, the kept refusals and the switch in lib/core/part8-disposition.cjs.
 *
 * Every new or amended passage carries the line "DRAFT pending Canon Custodian signature
 * (plan 412-20)": the owner signs the canon text at plan 20. node:test, CJS. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { test } = require('node:test');

const REPO = path.resolve(__dirname, '..');
const CANON_PATH = path.join(REPO, 'docs', 'MINDRIAN-CANON.md');
const MAP_PATH = path.join(REPO, 'docs', 'CANON-PHASE-MAP.md');
const BRIEF_PATH = path.join(REPO, 'docs', 'legal', '412-counsel-brief.md');
const PIN_PATH = path.join(REPO, 'tests', 'fixtures', '412', 'pin-nest-contract.json');
const BASE_COMMIT = 'ea9c5bef2';
const DRAFT_LINE = 'DRAFT pending Canon Custodian signature (plan 412-20)';
const AMENDMENT_HEAD = '**Amendment 1 (Phase 412, 2026-12-15, owner as Canon Custodian; ACTIVE 2026-12-17).**';
// Phase 412 plan 20: the owner signed the evidence pack as Canon Custodian on 2026-12-17, so
// entry 45 carries the signed line, the ACTIVE markers and the activation sentence.
const SIGNED_LINE = 'SIGNED by the owner as Canon Custodian on 2026-12-17 (plan 412-20)';
const ACTIVATION_SENTENCE = 'Activated on 2026-12-17: the owner signed the Phase 412 evidence pack as Canon Custodian (Theo release sha b365daea5fc9bf94624a37a76eb8b61156d45225).';
const DASH_RE = /[\u2013\u2014]/;

const canon = fs.readFileSync(CANON_PATH, 'utf8');
const map = fs.readFileSync(MAP_PATH, 'utf8');
const brief = fs.existsSync(BRIEF_PATH) ? fs.readFileSync(BRIEF_PATH, 'utf8') : '';

function sliceBetween(text, startRe, endRe) {
  const s = startRe.exec(text);
  if (!s) return '';
  const rest = text.slice(s.index);
  const e = endRe.exec(rest.slice(s[0].length));
  return e ? rest.slice(0, s[0].length + e.index) : rest;
}

function count(hay, needle) {
  if (!needle) return 0;
  let n = 0;
  let i = hay.indexOf(needle);
  while (i !== -1) {
    n += 1;
    i = hay.indexOf(needle, i + needle.length);
  }
  return n;
}

function versionAtLeast(major, minor, maj, min) {
  return maj > major || (maj === major && min >= minor);
}

const appendixD = sliceBetween(canon, /^## Appendix D - Canonization Provenance$/m, /^## Appendix E/m);
const entry45 = sliceBetween(appendixD, /^45\. \*\*/m, /^46\. \*\*/m);
const amendIdx = entry45.indexOf(AMENDMENT_HEAD);
const amendment = amendIdx === -1 ? '' : entry45.slice(amendIdx);
const entry48 = sliceBetween(appendixD, /^48\. \*\*Part 8 need-text channel/m, /^(49\. \*\*|Conversation transcript reference)/m);

// Ruling replacements R1 to R10 (412-13-PLAN.md, owner rulings 2026-12-15).
const R = [
  {
    id: 'R1', target: 'amendment',
    original: 'It refuses a scope from any caller. The plugin guard decides the scope before any other rule, on the exact bytes that are sent, and blocks a scope off the wire, any other key, any value outside the pinned lists and any scope on another read.',
    neu: 'It does not send a scope that a caller supplies; that request goes on without it. The plugin guard checks the scope before any other rule, on the exact bytes that are sent. It records a scope off the plugin\'s own request path, any other key, any value outside the pinned lists and any scope on another read in one disclosure line, and does not stop the request (owner ruling 2026-12-15).',
  },
  {
    id: 'R2', target: 'amendment',
    original: 'A scoped request does not follow a redirect.',
    neu: 'A scoped request does not follow a redirect; the plugin sends the request again without the scope.',
  },
  {
    id: 'R3', target: 'entry48',
    original: 'Today the guard sends such text only when it reads as a generic methodology question. This channel would also send a first-person need sentence.',
    neu: 'Since the owner ruling of 2026-12-15 the plugin guard stops no request: when such text does not read as a generic methodology question, the guard records it in one disclosure line and the request goes on. This channel is the plugin\'s own typed route for a first-person need sentence.',
  },
  {
    id: 'R4', target: 'entry48',
    original: 'While it is off, the model is shown no part of the channel, and the plugin guard refuses any marked sentence, and any such field on the three non-search tools, before any request.',
    neu: 'While it is off, the model is shown no part of the channel and no plugin tool marks a sentence. The plugin guard records any marked sentence, and any such field on the three non-search tools, in one disclosure line; it does not stop the request (owner ruling 2026-12-15).',
  },
  {
    id: 'R5', target: 'entry48',
    original: 'Only a room that is bound, has a readable state file and is not in the medicine domain can use the channel.',
    // Codex 412-13 round 1 B2: the words-leg check tests a bound room whose folder can be read; it has
    // no medicine-domain check (that check is on the job route only). The plan text claimed both.
    neu: 'A sentence from a room that is not bound, or whose room folder cannot be read, is recorded in one disclosure line, and the request goes on.',
  },
  {
    id: 'R6', target: 'entry48',
    original: 'It relaxes only the rules that refuse first-person or possessive grammar.',
    neu: 'It relaxes only the rules that flag first-person or possessive grammar. A check that fails is recorded in one disclosure line and does not stop the request.',
  },
  {
    id: 'R7', target: 'brief',
    original: 'The plugin builds these three values itself at the moment it sends, and refuses to send them from anywhere else.',
    neu: 'The plugin builds these three values itself at the moment it sends, and does not send such values when another part of the plugin supplies them. If the AI model writes such values into a request itself, the plugin records it in one disclosure line and the request goes on (owner ruling 2026-12-15).',
  },
  {
    id: 'R8', target: 'brief',
    original: 'Today the plugin sends that only if it reads as a generic method question.',
    neu: 'Since the owner ruling of 2026-12-15 the plugin does not stop such a sentence: when the AI model puts it in a request, the plugin records it in one disclosure line and sends it.',
  },
  {
    id: 'R9', target: 'brief',
    original: '- Controls in every form: shipped off and invisible to the AI model while off, turned on only by a plugin release, refused without any request while off, only the plugin\'s own tools can use it, only from an eligible room, a length cap, and separate checks for place names, emails, identifiers, keys, protected words such as "confidential", unknown proper names and the person\'s own room words, and no files attached.',
    // Codex 412-13 round 1 B1 and B2: the checks run in a fixed order and the first failed check gives
    // the one recorded verdict; the room check is a bound room whose folder can be read.
    neu: '- Controls in every form: shipped off and invisible to the AI model while off, turned on only by a plugin release, only the plugin\'s own tools can use it, a length cap, and separate checks for a bound room whose folder can be read, place names, emails, identifiers, keys, protected words such as "confidential", unknown proper names and the person\'s own room words, and no files attached. Since the owner ruling of 2026-12-15 the checks run in a fixed order, the first failed check is recorded in one disclosure line, and no check stops a request.',
  },
  {
    id: 'R10', target: 'brief',
    original: 'Part 8 itself does not change. Room content, meetings, files and decisions never go to Theo, except the person\'s own need sentence if you approve entry 48.',
    // Codex 412-13 round 1 B6: operational Theo tools carry room content by design
    // (data/theo-tool-classes.json), so the claim is scoped to the two channels of the brief.
    neu: 'Part 8 text does not change. Neither channel in this brief attaches room content, meetings, files or decisions to a Theo request. When the plugin guard finds such text in a method request, it does not stop the request (owner ruling 2026-12-15); it records the request in one disclosure line.',
  },
];

test('X1: entry 45 carries Amendment 1 with its labels, reads, handles and the never-both rule', () => {
  assert.ok(entry45.length > 0, 'entry 45 slice is non-empty');
  assert.ok(amendIdx !== -1, 'the Amendment 1 heading is in entry 45');
  for (const label of ['*Route.*', '*Values.*', '*Plugin controls.*', '*Theo controls.*', '*Activation.*']) {
    assert.ok(amendment.includes(label), 'amendment label ' + label);
  }
  for (const word of ['recommend_chain', 'commands_for_problem_type', 'find_frameworks_for_problem_type', 'section_kind', 'request_id', 'never both']) {
    assert.ok(amendment.includes(word), 'amendment names ' + word);
  }
  const signedIdx = entry45.indexOf(SIGNED_LINE);
  assert.ok(signedIdx !== -1 && signedIdx < amendIdx, 'the signed line stands before the amendment heading');
  assert.equal(entry45.includes(DRAFT_LINE), false, 'entry 45 no longer carries the draft line');
  assert.ok(entry45.includes('ACTIVE for Amendment 1 from 2026-12-17).**'), 'the entry 45 heading reads ACTIVE for Amendment 1');
  assert.equal(entry45.includes('ACTIVATION PENDING CONDITIONS'), false, 'no pending marker is left in entry 45');
  assert.ok(amendment.includes(ACTIVATION_SENTENCE), 'the activation sentence closes the Activation paragraph');
});

test('X2: entry 48 follows entry 47 and is pending counsel', () => {
  assert.ok(entry48.length > 0, 'entry 48 exists');
  const i47 = appendixD.search(/^47\. \*\*/m);
  const i48 = appendixD.search(/^48\. \*\*Part 8 need-text channel/m);
  assert.ok(i47 !== -1 && i48 > i47, 'entry 48 comes after entry 47');
  assert.ok(entry48.includes('ACTIVATION PENDING COUNSEL, not in force'), 'pending counsel marker');
  for (const label of ['*Scope.*', '*Controls while built.*', '*Known processing.*', '*Activation.*']) {
    assert.ok(entry48.includes(label), 'entry 48 label ' + label);
  }
  assert.ok(entry48.includes(DRAFT_LINE), 'entry 48 carries the draft line');
});

test('X3: canon v1.31 or later in header, footer and the phase map', () => {
  const h = /^Version: (\d+)\.(\d+)$/m.exec(canon);
  const f = /_Mindrian Canon v(\d+)\.(\d+) - MindrianOS Plugin_/.exec(canon);
  assert.ok(h && f, 'header and footer versions are present');
  assert.equal(h[1] + '.' + h[2], f[1] + '.' + f[2], 'header and footer agree');
  assert.ok(versionAtLeast(1, 31, Number(h[1]), Number(h[2])), 'canon version at least 1.31');
  const ref = /^Canon reference: docs\/MINDRIAN-CANON\.md \(v(\d+)\.(\d+)\)$/m.exec(map);
  assert.ok(ref && versionAtLeast(1, 31, Number(ref[1]), Number(ref[2])), 'phase map reference at least v1.31');
  assert.ok(/^\|.*Phase 412\b.*\|$/m.test(map), 'phase map has a Phase 412 row');
  const hist = map.split('\n').find((l) => /^\| v1\.31 /.test(l)) || '';
  assert.ok(hist.includes('entry 45 Amendment 1') && hist.includes('entry 48'), 'v1.31 history row names both entries');
});

test('X4: no em dash and no en dash in the amendment and entry 48', () => {
  assert.ok(amendment.length > 0 && entry48.length > 0, 'both slices exist');
  assert.ok(!DASH_RE.test(amendment), 'amendment holds no dash');
  assert.ok(!DASH_RE.test(entry48), 'entry 48 holds no dash');
  assert.ok(!DASH_RE.test(brief), 'brief holds no dash');
});

test('X5: the counsel brief', () => {
  assert.ok(brief.length > 0, 'docs/legal/412-counsel-brief.md exists');
  assert.ok(brief.includes('DRAFT for counsel'), 'DRAFT for counsel');
  assert.ok(brief.includes(DRAFT_LINE), 'the brief carries the draft line');
  assert.ok(brief.includes('1. Confirm that the job-key route may go live as amended'), 'ask 1');
  assert.ok(brief.includes('2. May the job code travel together with the shape packet you already allowed?'), 'ask 2');
  assert.ok(brief.includes('3. Rule on a new channel (entry 48)'), 'ask 3');
  assert.ok(brief.includes('One gap remains, and the owner accepts it in writing at sign-off: if Render rolls back to a Theo version older than these changes within 60 seconds of a passed check'), 'residual rollback gap sentence');
  const appIdx = brief.indexOf('Appendix A: fixed values on the job route');
  assert.ok(appIdx !== -1, 'Appendix A heading');
  const appendix = brief.slice(appIdx);
  const pin = JSON.parse(fs.readFileSync(PIN_PATH, 'utf8'));
  const kinds = pin.nest_contract.section_job_canon.sections.map((s) => s.section_kind);
  assert.equal(kinds.length, 12, 'the pin holds 12 section kinds');
  let last = -1;
  for (const k of kinds) {
    const i = appendix.indexOf('`' + k + '`');
    assert.ok(i > last, 'section kind ' + k + ' is listed in Theo order');
    last = i;
  }
  assert.ok(appendix.includes('^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'), 'request_id pattern');
  assert.ok(appendix.includes('docs/legal/job-key-fixed-values-annex.md'), 'annex pointer');
});

test('X6: the Part 8 body is byte-unchanged against the plan base', () => {
  const base = execFileSync('git', ['show', BASE_COMMIT + ':docs/MINDRIAN-CANON.md'], { cwd: REPO, encoding: 'utf8' });
  const part8 = (t) => sliceBetween(t, /^## Part 8 - The Graph Boundary \(Security Constitution\)$/m, /^## Part 9 - /m);
  assert.ok(part8(base).length > 1000, 'base Part 8 slice is non-empty');
  assert.equal(part8(canon), part8(base), 'Part 8 body unchanged');
});

test('X7: the ruling replacements R1 to R10', () => {
  const targets = { amendment, entry48, brief };
  const all = amendment + '\n' + entry48 + '\n' + brief;
  for (const r of R) {
    assert.equal(count(all, r.original), 0, r.id + ' original is gone');
    assert.equal(count(targets[r.target], r.neu), 1, r.id + ' new text appears once in ' + r.target);
  }
});

// X8 (added by the main session to plan 13): a draft Appendix D entry records the owner rulings of
// 2026-12-15 in the owner's own words, the kept refusals with their sources, and the enforcement in
// code, so the canon matches how the code behaves. Part 8 text stays unchanged (X6).
test('X8: entry 49 records the owner rulings of 2026-12-15 and the code that enforces them', () => {
  const entry49 = sliceBetween(appendixD, /^49\. \*\*/m, /^(50\. \*\*|Conversation transcript reference)/m);
  assert.ok(entry49.length > 0, 'entry 49 exists');
  const i48 = appendixD.search(/^48\. \*\*/m);
  const i49 = appendixD.search(/^49\. \*\*/m);
  assert.ok(i48 !== -1 && i49 > i48, 'entry 49 comes after entry 48');
  assert.ok(entry49.includes('SIGNED by the owner as Canon Custodian on 2026-12-17; ACTIVE from 2026-12-17') && !entry49.includes(DRAFT_LINE), 'entry 49 is signed and active (owner, 2026-12-17)');
  for (const quote of ['"do not block anything"', '"Part 8 cannot supersede the Mindrian world"', '"the Brain stores nothing"']) {
    assert.equal(count(entry49, quote), 1, 'entry 49 quotes ' + quote + ' once');
  }
  for (const word of ['2026-12-15', '2026-11-08', '`brain_write`', 'credential', 'OR-414-6', 'room isolation',
    '`lib/core/part8-disposition.cjs`', '`RUNTIME_BLOCKS = false`', 'one disclosure line', 'Part 8 text is unchanged by this entry']) {
    assert.ok(entry49.includes(word), 'entry 49 names ' + word);
  }
  assert.ok(!DASH_RE.test(entry49), 'entry 49 holds no dash');
  // Codex 412-13 round 1 B7: _writeLine catches a failed write and decide() ignores the result, so
  // the entry says the plugin tries to write the line and that a failed write changes nothing.
  assert.ok(entry49.includes('a failed write does not change the outcome'), 'entry 49 says a failed write changes nothing');
  assert.ok(!/(sends the request and|which|also sends the request and) writes (one disclosure|the) line/.test(entry49), 'entry 49 does not promise a written line');
  // Canon and code in lockstep: the switch the entry names is the switch the code holds.
  const disposition = fs.readFileSync(path.join(REPO, 'lib', 'core', 'part8-disposition.cjs'), 'utf8');
  assert.ok(/^const RUNTIME_BLOCKS = false;$/m.test(disposition), 'lib/core/part8-disposition.cjs holds RUNTIME_BLOCKS = false');
  assert.ok(/ALWAYS_REFUSED_CLASSES = Object\.freeze\(\['write_blocked'\]\)/.test(disposition), 'only the Brain write class keeps its refusal in the disposition module');
});
