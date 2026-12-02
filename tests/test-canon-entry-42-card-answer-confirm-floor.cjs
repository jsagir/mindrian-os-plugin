'use strict';
/*
 * Phase 367-09 - the Appendix D entry 42 CARD-ANSWER CONFIRM FLOOR test
 * (Canon Part 9; requirement GCU367-11; owner ruling OR-1, owner card
 * 2026-11-26: "A CLI card answer is the human's approve: it lands as a
 * confirmed decision"; the owner chose "Full amendment (Rec.)" on the 367-09
 * card, 367-OWNER-RULINGS-2026-11-27.md ruling 2; version target
 * v1.28 -> v1.29; entry-31 released the same way entries 32-41 recorded it).
 *
 * WHAT A FLOOR TEST IS FOR IN THIS REPO: it pins the amendment's load-bearing
 * text so a later edit cannot silently weaken it, it is SLICE-SCOPED so a
 * correct sentence pasted into the wrong Part fails it, and it NEVER asserts
 * a raw Appendix D entry COUNT because the count is not a contract - only
 * per-number membership is.
 *
 * Mirrors tests/test-canon-entry-41-supersession-narrowing-floor.cjs.
 *
 *   Test 1 (Part 9 placement proof): the Part 9 slice carries the widening
 *           paragraph: its heading phrase (Phase 367, Appendix D entry 42,
 *           OR-1), the one-input scope, confirmNode, the PostToolUse hook
 *           record, the never-mint list and the "Nothing else widens" clause.
 *   Test 2 (order): the widening paragraph follows the entry 41 narrowing
 *           paragraph inside the Truth states (canonical) subsection.
 *   Test 3 (Part 9 non-regression): role 5, the closed status list, the
 *           propose/promote sentence and the entry 41 paragraph stay.
 *   Test 4 (entry 42 body isolation): numbered 42, names Phase 367 and OR-1,
 *           quotes the ruling, names card-answer-ledger and confirmNode, the
 *           entry-31 release, the mints-nothing statement, the frozen-scalar
 *           restatement and GCU367-11.
 *   Test 5 (prior entries 1-41 preserved), per number, in the Appendix D slice.
 *   Test 6 (frozen scalars byte-present).
 *   Test 7 (version floor): the live header and footer version >= 1.29 by a
 *           numeric compare (a later amendment does not break this floor).
 *   Test 8 (CANON-PHASE-MAP): a v1.29 version-history row naming entry 42,
 *           and a Phase 367 row in the Part 9 map table.
 *
 * NEVER asserts a raw count of Appendix D entries.
 * House rule: hyphens only, no em-dashes. Canon Part 8: zero Brain / network.
 */

const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

const REPO_ROOT = path.resolve(__dirname, '..');
const CANON_PATH = path.join(REPO_ROOT, 'docs', 'MINDRIAN-CANON.md');
const MAP_PATH = path.join(REPO_ROOT, 'docs', 'CANON-PHASE-MAP.md');

let pass = 0;
function ok(name, cond) { assert.ok(cond, name); console.log('  ok - ' + name); pass++; }

const canon = fs.readFileSync(CANON_PATH, 'utf8');
const map = fs.readFileSync(MAP_PATH, 'utf8');

function sliceByHeader(text, headerRe, nextRe) {
  const lines = text.split('\n');
  let start = -1;
  for (let i = 0; i < lines.length; i++) { if (headerRe.test(lines[i])) { start = i; break; } }
  if (start === -1) return '';
  let end = lines.length;
  const stop = nextRe || /^## /;
  for (let i = start + 1; i < lines.length; i++) { if (stop.test(lines[i])) { end = i; break; } }
  return lines.slice(start, end).join('\n');
}
const collapse = (s) => s.replace(/\s+/g, ' ');

const part9 = sliceByHeader(canon, /^## Part 9 - /);
const appendixD = sliceByHeader(canon, /^## Appendix D/);
const truthStates = sliceByHeader(canon, /^### Truth states \(canonical\)/, /^#{2,3} /);
ok('Part 9 slice is non-empty', part9.length > 0);
ok('Appendix D slice is non-empty', appendixD.length > 0);
ok('Truth states (canonical) subsection is non-empty', truthStates.length > 0);

const part9Flat = collapse(part9);
const appendixDFlat = collapse(appendixD);

function sliceEntry(flatAppendix, n) {
  const startRe = new RegExp('(^|\\s)' + n + '\\.\\s+\\*\\*');
  const m = startRe.exec(flatAppendix);
  if (!m) return '';
  const startIdx = m.index + m[0].indexOf(n + '.');
  const nextRe = new RegExp('\\s' + (n + 1) + '\\.\\s+\\*\\*');
  const nm = nextRe.exec(flatAppendix.slice(startIdx + 1));
  const endIdx = nm ? startIdx + 1 + nm.index : flatAppendix.length;
  return flatAppendix.slice(startIdx, endIdx);
}
const entry42 = sliceEntry(appendixDFlat, 42);

// Test 1: Part 9 placement proof.
ok('Part 9 carries the widening heading phrase naming Phase 367, entry 42 and OR-1',
  /Widening for an answered terminal card \(Phase 367, Appendix D entry 42, owner ruling OR-1\)/.test(part9Flat));
ok('Part 9 widening is scoped to one input (an AskUserQuestion card answered in the CLI terminal)',
  /For one input only, the human decision of role 5 may be a card that the navigator answered in the CLI terminal \(an AskUserQuestion card\)/.test(part9Flat));
ok('Part 9 widening names the confirmNode chokepoint and the USER.md navigator',
  /promoted to `confirmed` through the confirmNode chokepoint, attributed to the room's USER\.md navigator/.test(part9Flat));
ok('Part 9 widening requires a record the host PostToolUse hook wrote and signed',
  /only from a record that the host's PostToolUse hook wrote and signed for that room/.test(part9Flat));
ok('Part 9 widening lists what never mints it',
  /Transcript text, MCP tool arguments and room files never mint it\./.test(part9Flat));
ok('Part 9 widening states that nothing else widens',
  /Nothing else widens: no agent writes a confirmed truth-claim node directly, and every other truth-claim node keeps the gate route\./.test(part9Flat));
ok('Part 9 widening names the hook and the runner',
  /scripts\/card-answer-ledger\.cjs/.test(part9Flat) && /scripts\/graph-catchup\.cjs/.test(part9Flat));

// Test 2: order inside Truth states.
const iNarrow = truthStates.indexOf('**Narrowing for `superseded` (Phase 348, Appendix D entry 41).**');
const iWiden = truthStates.indexOf('**Widening for an answered terminal card (Phase 367, Appendix D entry 42, owner ruling OR-1).**');
ok('the entry 41 narrowing paragraph is in Truth states', iNarrow >= 0);
ok('the entry 42 widening paragraph follows it in Truth states', iWiden > iNarrow);

// Test 3: Part 9 non-regression.
ok('role 5 is byte-present',
  /5\. \*\*The human confirms truth\.\*\* Promotion of a TRUTH-CLAIM node from `proposed` to `confirmed` requires a human decision - APPROVE, REJECT \(with reason captured\), or DEFER \(per Part 3 Decision Gate\)\./.test(part9Flat));
ok('the closed eight-value status list stays',
  /proposed \| confirmed \| rejected \| stale \| superseded \| needs_evidence \| validated \| invalidated/.test(part9Flat));
ok('the propose/promote sentence stays byte-identical',
  /Brain may \*propose\* a status; only user confirmation or system rules can \*promote\* a status\./.test(part9Flat));
ok('the Audit-node carve-out subsection heading stays', /### Audit-node carve-out/.test(part9));

// Test 4: entry 42 body isolation.
ok('Appendix D entry 42 heading is present', /^42\.\s+\*\*/m.test(appendixD));
ok('entry 42 names Phase 367 and OR-1', /Phase 367/.test(entry42) && /OR-1/.test(entry42));
ok('entry 42 quotes the ruling verbatim',
  entry42.includes('"A CLI card answer is the human\'s approve: it lands as a confirmed decision."'));
ok('entry 42 names the hook, the runner and confirmNode',
  /card-answer-ledger/.test(entry42) && /graph-catchup/.test(entry42) && /confirmNode/.test(entry42));
ok('entry 42 states what does NOT widen',
  /What does NOT widen/.test(entry42) && /no agent writes a confirmed truth-claim node directly/.test(entry42));
ok('entry 42 carries the navigator-approval language', /navigator-APPROVED/.test(entry42) && /Full amendment \(Rec\.\)/.test(entry42));
ok('entry 42 carries the entry-31 self-binding release language',
  /Entry 31.?s self-binding clause/.test(entry42) && /RELEASED/.test(entry42)
    && /no two-gauge reading was taken or fabricated/.test(entry42));
ok('entry 42 carries the mints-nothing statement',
  /mints NO new reach/.test(entry42) && /NO new edge type/.test(entry42) && /NO new node type/.test(entry42) && /NO Brain wire/.test(entry42));
ok('entry 42 restates the frozen scalars byte-identical', entry42.includes('MAX_K=3, DIAL_REACH_K=6, the 0.70/0.15 gate'));
ok('entry 42 names requirement id GCU367-11', /GCU367-11/.test(entry42));

// Test 5: prior entries 1-41 preserved (per number, never a count).
for (let n = 1; n <= 41; n++) {
  const re = new RegExp('^' + n + '\\.\\s+\\*\\*', 'm');
  ok('prior Appendix D entry ' + n + ' is still present', re.test(appendixD));
}

// Test 6: frozen scalars.
ok('frozen scalar MAX_K=3 is byte-present', /MAX_K=3/.test(canon));
ok('frozen scalar DIAL_REACH_K=6 is byte-present', /DIAL_REACH_K=6/.test(canon));
ok('the frozen 0.70/0.15 gate is byte-present', /0\.70\/0\.15/.test(canon));

// Test 7: version floor (numeric, monotonic).
function versionNum(s) {
  const m = /^(\d+)\.(\d+)$/.exec(s || '');
  return m ? Number(m[1]) * 1000 + Number(m[2]) : -1;
}
const head = /^Version: (\d+\.\d+)$/m.exec(canon);
const foot = /_Mindrian Canon v(\d+\.\d+) - MindrianOS Plugin_/.exec(canon);
ok('header version is >= 1.29', !!head && versionNum(head[1]) >= versionNum('1.29'));
ok('footer version is >= 1.29', !!foot && versionNum(foot[1]) >= versionNum('1.29'));
ok('header and footer versions agree', !!head && !!foot && head[1] === foot[1]);

// Test 8: CANON-PHASE-MAP.
ok('CANON-PHASE-MAP has a v1.29 version-history row naming entry 42', /\|\s*v1\.29\s*\|[^\n]*entry 42/.test(map));
const mapPart9 = sliceByHeader(map, /^### Part 9 - /, /^### /);
ok('CANON-PHASE-MAP Part 9 table has a Phase 367 row naming entry 42',
  /\|[^\n]*Phase 367 newborn-room-graph-connected-no-repair[^\n]*Appendix D entry 42/.test(mapPart9));

console.log('');
console.log('PASS ' + pass + ' assertions');
console.log('>>> test-canon-entry-42-card-answer-confirm-floor.cjs: PASSED');
