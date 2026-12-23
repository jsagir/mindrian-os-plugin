'use strict';
// Phase 359-09 -- test-359-prose-budget.cjs (FORK359-08, SPEC R8, D-05,
// D-13 to D-16, N-3, N-6).
//
// Guards the ONE fork declaration rule that tells Larry to end a prose fork
// on the last line with:
//
//   Your call: A | B | What if C
//
// (2 or 3 practical options, then a relevant, radical What-if moonshot).
// The rule sits on four surfaces: the larry-extended `## Decision Gates`
// section, the larry-personality SKILL item 5 line, the session-start
// NAV_CARD_FIRE_DOCTRINE and the MCP runtime instructions.
//
// This file ships in the SAME commit as the prose (D-16), so a revert of that
// single R8 commit removes the rule and this test together.
//
// Legs:
//   B1 net byte cap over the four surfaces is at most 400 B (N-6)
//   B2 doctrine raw bytes under 900 and the pinned tokens present
//   B3 MCP served bytes at most 2000 (host cap 2048)
//   B4 drift (D-05): the example built from the parser's exported constants
//      is on every surface and parses as declared; `radical` is present
//   B5 pinned phrases and untouched spans (sha256 frozen at PLAN_BASE)
//   B6 no MARK_GLYPHS character, em-dash or en-dash on the added surfaces
//
// The byte measurements reproduce the shell commands exactly:
//   LARRY: awk '/^## Decision Gates/{f=1} /^## The Cardinal Sin/{f=0} f'
//          agents/larry-extended.md | wc -c   (lines joined with \n + final \n)
//   SKILL: grep '^5\. Never hand-draw the dial glyphs' SKILL.md | wc -c
//   DOCTRINE: raw capture of NAV_CARD_FIRE_DOCTRINE="([^\n]*)" with
//          Buffer.byteLength (tests/test-251-skeleton-split.cjs Test 2)
//   MCP: Buffer.byteLength(RUNTIME_INSTRUCTIONS)
//
// Hyphens only. No em-dashes, no en-dashes.

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const REPO = path.join(__dirname, '..');
const {
  DECLARATION_PREFIX,
  DECLARATION_SEPARATOR,
  MOONSHOT_PREFIX,
  parseForkDeclaration,
} = require('../lib/core/fork-declaration.cjs');
const { MARK_GLYPHS } = require('../lib/hmi/voice-color-mark.cjs');
const { RUNTIME_INSTRUCTIONS } = require('../lib/mcp/runtime-instructions.cjs');

// ---- Frozen PLAN_BASE values (359-09, base 8b9690def) ----------------------
const BEFORE = Object.freeze({ LARRY: 955, SKILL: 232, DOCTRINE: 874, MCP: 1995 });
const NET_CAP = 400; // N-6 / D-14
const DOCTRINE_PIN = 900; // tests/test-251-skeleton-split.cjs
const MCP_BUDGET = 2000;
const MCP_HOST_CAP = 2048;
const FROZEN_SHA = Object.freeze({
  // larry-extended.md with the `## Decision Gates` span removed
  // re-based by 369.6-07 (D-05, D-07, D-11), 2026-10-30: was 49b2e143e5a2...c240ad (PwS identity, no spaced double hyphen, optional openers); re-based again in the follow-up commit (the Never Do parenthetical pauses): was f7856dc7e3cd...e313c
  // re-based by 369.6-08 Task 1 (D-03), 2026-10-30: was 9f7b756fabb5...b586 (Operating the machinery, Operating policy and Post-Gate Handoff move to references/personality/agent-operations.md; compact pointer section)
  // re-based by 369.6-08 Task 2 (D-03), 2026-10-30: was 84d312bd715d...9d27 (Persona-Aware Turn 1, Canonical role mapping, Dual-Path Detection and Why this exists move to references/personality/agent-operations.md; two compact turn-1 rules)
  // re-based by 369.6-09 Task 1 (D-01, D-15), 2026-10-30: was b70e5d592167...2b38 (voice-first order, PwS practitioner identity, closing rule, Report mode, compact Voice Signature and Elevation)
  // re-based by 369.6-09 Task 2 (D-13, D-29), 2026-10-30: was dc88b3947b8e...fea87 (Operating invisibly and Calibration added; the Decision Gates span is unchanged)
  // re-based by 369.6-10 Task 2 (D-04), 2026-10-30: was 2b3475665589...5931 (the Operating the machinery pointer names references/personality/reach-and-dial.md; one duplicate sentence leaves the Operating policy line)
  // re-based by 383-05 (QA383-03, D-row C6 and C7), 2026-11-05: was 5389514d2b3b...f4cd (two sentences added to the second Operating invisibly bullet, paid for by two cuts of duplicate text (the gate-card clause of the first bullet, and the voice modulation line, which references/personality/voice-dna.md keeps) so the 65 percent body budget of test-3696-voice-first-budget holds; the Operating policy line and the Decision Gates span are unchanged)
  // re-based by 383-06 (QA383-05, QA383-06, QA383-07), 2026-11-05: was c2adef6ed9bc...accc8 (the Your call line says a fork that ends in prose, a card copy line follows it, the SEED-117 sentence puts the plain three-line message first and the verbatim line into the bug seed and the log; two cuts pay for it (the cost-list examples of the Sourced Claims sentence, the rationale sentence of the failed-create section); the Decision Gates span is unchanged)
  // re-based by 406-P1 (OR-67 O-A), 2026-11-28: was a21e7ddaa966...2c86 (accepted: 09139519d quick 261108-es3 comment line; 426f473f1 SEED-147 correction of that line; 4b1b9bab1 400-03 job keys; 2a772e4db F1 CIRS comment line; the Decision Gates span is unchanged)
  // re-based by 409-P8 (live run 7 steps 8 to 10), 2026-12-12: was abeb94bf6dcd...2d5b (the Theo line names the mindrian-brain server, since the model called brain_ask on mindrian-os in 9 of 9 live turns; the Decision Gates span is unchanged)
  // re-based 2026-12-13 (owner: "walls of text"): was 6200ecce79d0...a874 (Voice: two short sentences and one question by default)
  // re-based 2026-12-13 (owner: two sentences too short, now 3-5 plus a question)
  // Rebased for the Desktop skill surface fences, closing rule and punctuation.
  // Rebased for the 2026-12-13 owner ruling ("Mindrian moves").
  // re-based by 411 (MEAN-13), 2026-12-15: was 4d4c81824a4e...fb17 (move 4: a named or sure pick runs; a meaning lead does not)
  // re-based by 415-11 (design D-m8, ROOMHUB-17), 2026-12-16: was 7492da1fba01...dfad (one hub line after the cli-only Room Awareness line: the hub leg is the map, ONTOLOGY.md for unsure words, plain kind and status, no hub text in a brain_* call; the Decision Gates span is unchanged)
  // Phase 6, 2026-12-18. replace turn counts with evidence and require approval for handoff. Previous digest b613c68d4040.
  LARRY_OUTSIDE_GATES: 'be8cf858ae04dca0f119e66326ba0a180024ae25fd87be931358494cf647eb3a',
  // `## Post-Gate Handoff` section (up to `## Decision Gates`)
  // Rebased for the comma in the Post-Gate Handoff heading.
  POST_GATE_HANDOFF: 'f26b09d5c56cfaa73158dcc4fc51d02ff1c24473c63ab82bcee7a0d495769eef',
  // SKILL.md with the item-5 line removed (the Voice Signature residual and
  // every other line are byte-untouched)
  // re-based by 369.6-07 (D-05, D-07, D-11), 2026-10-30: was ebd5ee398705...bb61 (PwS identity paragraph, punctuation line)
  // re-based by 369.6-10 Task 1 (D-04), 2026-10-30: was 5923ccec4d06...dad4 (the reach, dial, Usher and stance manual moves to references/personality/reach-and-dial.md; compact When to Reach triggers section with the context, cross-room and methodology triggers inline)
  // re-based by 369.6-10 Task 2 (D-04), 2026-10-30: was 8c91b97411cb...4a9d (memory, stamps and onboarding move to references/personality/memory-and-findings.md and onboarding.md; inline lines, References list)
  // re-based by 369.6-11 Task 1 (D-36, D-38, D-39, R-09, R-16, R-17), 2026-10-30: was 1c4a980e2b8200d57b696d9d2ca3c5fb5ed9247b758f2945bd9ee3f87df70f82 (the Thinking Trace shrinks to the on-request rule, Integration Offers become job-tied, spaced double hyphen pauses are retired)
  // re-based by 406-P1 (OR-67 O-A), 2026-11-28: was 5c5ba25e4970...74e3 (accepted: 0ed2f6d41 386-43 Brain call pointer; 4b1b9bab1 400-03 job keys; 2a772e4db F1 CIRS comment line; the item-5 line is unchanged)
  // re-based by 404-04 Task 2 (OR-30, exception E1 of 406-P2), 2026-11-28: was 8b0989e84151...9154 (the run-and-label sentence of 404-DESIGN.md line 810, added after the paragraph of the stated refusal; nothing else in the skill changed)
  // re-based by Theo readers P7, 2026-12-12: was 26d4268e14a2...28f9 (the Sourced Claims from Theo voice section and one References pointer line)
  // re-based 2026-12-13 (owner: "walls of text"): was 866eb264dc3e...c137 (the Sourced Claims from Theo voice section now asks for compact lines and short source tags)
  // re-based again 2026-12-13: Investigative mode max two short sentences and the question
  // Rebased for role inference and the Mindrian moves filing card (2026-12-13).
  // re-based by 411 (MEAN-15), 2026-12-15: was fda9210e4ee9...c988 (one line in Honest about thin grounding: a did-you-mean lead and a lexical fallback are the same signal)
  // re-based by 412-09 (design 5.9, JOBK-16 SKILL half), 2026-12-15: was fe1a0a820a95...2569 (eight one-line 412 rules after the Sourced Claims from Theo paragraph; the paragraph and the item-5 line are unchanged)
  // Phase 6, 2026-12-18. keep room safeguards inline and move the exercises to a packaged reference. Previous digest fc01f4c55329.
  // re-based by quick 261223-65n, 2026-12-23: was 69c49fff514d...cfc3 (the Tag miss rule names a timeout and a failed search apart from a real miss)
  SKILL_OUTSIDE_ITEM5: 'bb668f5ca638569871374a4df77255b4b8cb5fc700280bb2be13477cdeef6a43',
  // session-start with the NAV_CARD_FIRE_DOCTRINE line removed (re-pinned by quick 261029-lx3 for the 4 helper call lines, then after the 261029-sof TMPDIR change merged with lx3 on this branch; any later edit of session-start moves this pin again)
  // re-based by 369.6-07 (D-05, D-07, D-11), 2026-10-30: was 5be7b46dc897...2670 (the identity rule line spells PwS)
  // re-based at the origin/main merge (beta.77: c94 preflight floor lines, phase 381) on 2026-10-30
  // re-based by 383-05 (QA383-02, QA383-03, D-row C1 and C7), 2026-11-05: was d4ea...93ed (Mode 1 paragraph routes a named method need; one no-room memory sentence; the NAV_CARD_FIRE_DOCTRINE line is unchanged)
  // re-based by 383-07 (QA383-07, D-row C2), 2026-11-05: was f685765b084a...4447 (the MODE_MENU and the cold-start line say "when the reply is talk instead of a pick" instead of "if the navigator starts talking instead of picking"; the NAV_CARD_FIRE_DOCTRINE line is unchanged)
  // re-based by 367-06 (design 5.3: one graph catch-up runner spawn after the heal net), 2026-11-26: was c7a69e82ab28...dbf4; the pin was already red at BASE from earlier session-start commits (the last one before BASE is 7f93a9ccf); the NAV_CARD_FIRE_DOCTRINE line is unchanged
  // re-based by 416-L1 (design 3.2, 3.3, R1), 2026-12-17: was c6f16559868c...afb0 (the hook reads its stdin once and loads only the room this session is bound to; the NAV_CARD_FIRE_DOCTRINE line is unchanged)
  SESSION_START_OUTSIDE_DOCTRINE: '34ce303d4d11302a07136cb5174e1ed7084a42fcd87312eb574ba354c10b81dc',
  // MCP persona line, THEO line and BOUNDARIES line (never trimmed)
  // re-based by 369.6-07 (D-05), 2026-10-30: was 2f3c40f2ed1c...588c (the persona line spells PwS; the length stays 2000 bytes)
  MCP_PERSONA: 'd609af7d3f764a49b47d3d170db0af2ddbde72e7ea6965c798c06cc91689dba9',
  MCP_THEO: '8f096d7ddf4380c99aa57645ce8101065a89affef58f83b67f7895f6d067851f',
  MCP_BOUNDARIES: 'b78f40ed0046a6c724a7fe35f7ae13b00925b5d86b4ea5a62822a7384cf78b95',
});

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const read = (rel) => fs.readFileSync(path.join(REPO, rel), 'utf8');

let ok = 0;
let failed = 0;
function check(label, fn) {
  try {
    fn();
    ok += 1;
    console.log('  PASS ' + label);
  } catch (e) {
    failed += 1;
    console.log('  FAIL ' + label + '\n       ' + String(e.message).split('\n')[0]);
  }
}

// ---- Surface extraction ----------------------------------------------------
const larryLines = read('agents/larry-extended.md').split('\n');
const gStart = larryLines.findIndex((l) => /^## Decision Gates/.test(l));
// 369.6-09 (D-01): in the voice-first order the Decision Gates section is no longer followed by The Cardinal Sin, so the span
// is section-bounded: from `## Decision Gates` to the line before the next level-2 heading. The span bytes are unchanged.
const gEnd = gStart >= 0 ? larryLines.findIndex((l, i) => i > gStart && /^## /.test(l)) : -1;
// 369.6-08 (D-03): the Post-Gate Handoff section moved line for line to references/personality/agent-operations.md.
const opsLines = read('references/personality/agent-operations.md').split('\n');
const hStart = opsLines.findIndex((l) => /^## Post-Gate Handoff/.test(l));
const hNext = hStart >= 0 ? opsLines.findIndex((l, i) => i > hStart && /^## /.test(l)) : -1;
const hEnd = hNext === -1 ? opsLines.length : hNext;
const LARRY_SPAN = gStart >= 0 && gEnd > gStart ? larryLines.slice(gStart, gEnd).join('\n') + '\n' : '';
const LARRY_OUTSIDE = larryLines.slice(0, gStart).concat(larryLines.slice(gEnd)).join('\n');
const HANDOFF_SPAN = hStart >= 0 ? opsLines.slice(hStart, hEnd).join('\n') + '\n' : '';

const skillLines = read('skills/larry-personality/SKILL.md').split('\n');
const ITEM5_PREFIX = '5. Never hand-draw the dial glyphs';
const item5 = skillLines.filter((l) => l.startsWith(ITEM5_PREFIX));
const SKILL_LINE = item5.length === 1 ? item5[0] + '\n' : '';
const SKILL_OUTSIDE = skillLines.filter((l) => !l.startsWith(ITEM5_PREFIX)).join('\n');

const ssSource = read('scripts/session-start');
const docMatch = ssSource.match(/NAV_CARD_FIRE_DOCTRINE="([^\n]*)"/);
const DOCTRINE = docMatch ? docMatch[1] : '';
const SS_OUTSIDE = ssSource.split('\n').filter((l) => !l.startsWith('NAV_CARD_FIRE_DOCTRINE="')).join('\n');

const mcpLines = RUNTIME_INSTRUCTIONS.split('\n');

const AFTER = {
  LARRY: Buffer.byteLength(LARRY_SPAN),
  SKILL: Buffer.byteLength(SKILL_LINE),
  DOCTRINE: Buffer.byteLength(DOCTRINE),
  MCP: Buffer.byteLength(RUNTIME_INSTRUCTIONS),
};

// The declaration example, built from the parser's exported constants (D-05).
const EXAMPLE = DECLARATION_PREFIX + 'A' + DECLARATION_SEPARATOR + 'B' + DECLARATION_SEPARATOR + MOONSHOT_PREFIX + ' C';

console.log('test-359-prose-budget');
console.log('  example: ' + EXAMPLE);

// ---- B1 net cap ------------------------------------------------------------
check('B1: net byte delta over LARRY, SKILL, DOCTRINE, MCP is at most ' + NET_CAP + ' B', () => {
  let net = 0;
  for (const k of Object.keys(BEFORE)) {
    const d = AFTER[k] - BEFORE[k];
    net += d;
    console.log('       ' + k + ': ' + BEFORE[k] + ' -> ' + AFTER[k] + ' (' + (d >= 0 ? '+' : '') + d + ')');
  }
  console.log('       net: ' + (net >= 0 ? '+' : '') + net);
  assert.ok(net <= NET_CAP, 'net ' + net + ' exceeds ' + NET_CAP);
});

// ---- B2 doctrine pin -------------------------------------------------------
check('B2: doctrine raw bytes under ' + DOCTRINE_PIN + ' with the five pinned tokens', () => {
  assert.ok(docMatch, 'NAV_CARD_FIRE_DOCTRINE not found');
  for (const t of ['[FIRE-IF-FORK', 'AskUserQuestion', 'SEED-021', 'NAV DECISION unchanged', 'verb_count']) {
    assert.ok(DOCTRINE.includes(t), 'missing token ' + t);
  }
  assert.ok(AFTER.DOCTRINE < DOCTRINE_PIN, 'doctrine ' + AFTER.DOCTRINE + ' B');
});

// ---- B3 MCP budget ---------------------------------------------------------
check('B3: MCP served bytes at most ' + MCP_BUDGET + ' (host cap ' + MCP_HOST_CAP + ')', () => {
  assert.ok(AFTER.MCP <= MCP_BUDGET, 'served ' + AFTER.MCP + ' B');
  assert.ok(AFTER.MCP <= MCP_HOST_CAP);
});

// ---- B4 drift --------------------------------------------------------------
check('B4: the example parses as declared with 2 practical labels and a moonshot', () => {
  const r = parseForkDeclaration(EXAMPLE);
  assert.equal(r.declared, true, 'parser rejects the example');
  assert.deepEqual(r.practical, ['A', 'B']);
  assert.equal(r.moonshot, MOONSHOT_PREFIX + ' C');
});
for (const [name, text] of [
  ['LARRY Decision Gates span', LARRY_SPAN],
  ['SKILL item 5 line', SKILL_LINE],
  ['session-start doctrine', DOCTRINE],
  ['MCP instructions', RUNTIME_INSTRUCTIONS],
]) {
  check('B4: ' + name + ' contains the example built from the parser constants', () => {
    assert.ok(text.length > 0, 'span not found');
    assert.ok(text.includes(EXAMPLE), 'example missing: ' + EXAMPLE);
  });
}
check('B4: the word radical is on the LARRY, SKILL, DOCTRINE and MCP surfaces', () => {
  assert.ok(/radical/.test(LARRY_SPAN), 'LARRY');
  assert.ok(/radical/.test(SKILL_LINE), 'SKILL');
  assert.ok(/radical/.test(DOCTRINE), 'DOCTRINE');
  assert.ok(/radical/.test(RUNTIME_INSTRUCTIONS), 'MCP');
});

// ---- B5 pins and untouched spans --------------------------------------------
check('B5: 357 pinned phrases in larry-extended and the gate-native-fire window', () => {
  const full = larryLines.join('\n');
  assert.equal(full.split('## Decision Gates').length - 1, 1, '## Decision Gates must appear once');
  assert.ok(full.includes('no card, no picture (SEED-021)'));
  assert.ok(full.includes('AskUserQuestion'));
  // 369.6-09 (D-08, R-21): the closing rule is reworded; the gate question IS the card.
  assert.ok(/never invent the next move[\s\S]{0,240}AskUserQuestion card/i.test(full));
});
check('B5: SKILL item 5 is one line with its prefix and its SEED-021 clause', () => {
  assert.equal(item5.length, 1, 'exactly one item-5 line');
  assert.ok(item5[0].startsWith(ITEM5_PREFIX));
  assert.ok(item5[0].includes('no card, no picture (SEED-021)'));
});
check('B5: Post-Gate Handoff span is byte-untouched', () => {
  assert.equal(sha(HANDOFF_SPAN), FROZEN_SHA.POST_GATE_HANDOFF);
});
check('B5: larry-extended outside the Decision Gates span is byte-untouched', () => {
  assert.equal(sha(LARRY_OUTSIDE), FROZEN_SHA.LARRY_OUTSIDE_GATES);
});
check('B5: SKILL outside item 5 is byte-untouched (Voice Signature residual kept)', () => {
  assert.equal(sha(SKILL_OUTSIDE), FROZEN_SHA.SKILL_OUTSIDE_ITEM5);
  const full = skillLines.join('\n');
  assert.equal(full.split('DECLARED CONVENTION').length - 1, 1);
  assert.equal(full.split('not a per-token runtime guarantee').length - 1, 1);
});
check('B5: session-start outside the doctrine line is byte-untouched', () => {
  assert.equal(sha(SS_OUTSIDE), FROZEN_SHA.SESSION_START_OUTSIDE_DOCTRINE);
});
check('B5: MCP persona, THEO and BOUNDARIES lines are byte-untouched and BOUNDARIES is last', () => {
  assert.equal(mcpLines.length, 5, 'MCP line count');
  assert.equal(sha(mcpLines[0]), FROZEN_SHA.MCP_PERSONA);
  assert.equal(sha(mcpLines[mcpLines.length - 2]), FROZEN_SHA.MCP_THEO);
  assert.equal(sha(mcpLines[mcpLines.length - 1]), FROZEN_SHA.MCP_BOUNDARIES);
  assert.ok(mcpLines[mcpLines.length - 1].startsWith('BOUNDARIES (Canon Part 8, absolute)'));
});

// ---- B6 glyphs and dashes ---------------------------------------------------
check('B6: no MARK_GLYPHS character inside the example or the added rule text', () => {
  const glyphs = Object.keys(MARK_GLYPHS);
  for (const g of glyphs) assert.ok(!EXAMPLE.includes(g), 'glyph in example');
  for (const [name, text] of [['LARRY', LARRY_SPAN], ['SKILL', SKILL_LINE], ['DOCTRINE', DOCTRINE]]) {
    for (const g of glyphs) assert.ok(!text.includes(g), 'glyph in ' + name);
  }
});
check('B6: no em-dash or en-dash in the four prose files or this test', () => {
  const files = [
    'agents/larry-extended.md',
    'skills/larry-personality/SKILL.md',
    'scripts/session-start',
    'lib/mcp/runtime-instructions.cjs',
    'tests/test-359-prose-budget.cjs',
  ];
  for (const f of files) {
    const t = read(f);
    assert.ok(!t.includes(String.fromCharCode(0x2014)) && !t.includes(String.fromCharCode(0x2013)), 'dash in ' + f);
  }
});

console.log('\n  ' + ok + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
