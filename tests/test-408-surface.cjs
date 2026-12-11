#!/usr/bin/env node
'use strict';
// Phase 408 plan 08: legs for the command surface of the opportunity mode of
// /mos:structure-argument (MOM-12 block half, MOM-13, MOM-14, MOM-15). Design
// docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md revision 4, sections 1, 2, 3.2, 9,
// 11.2 to 11.4; tests T1, T2 (block half), T3, T11 (block half), T21 and the cross-checks.
// Reads text and runs local generators in --check mode only. No network, no Brain call.
// Run: node tests/test-408-surface.cjs

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const CMD_REL = 'commands/structure-argument.md';
const SKILL_REL = 'skills/structure-argument/SKILL.md';
const CMD = path.join(ROOT, CMD_REL);
const SKILL = path.join(ROOT, SKILL_REL);

let passed = 0;
let failed = 0;
function check(name, cond, detail) {
  if (cond) {
    passed += 1;
    console.log('ok   ' + name);
  } else {
    failed += 1;
    console.log('FAIL ' + name + (detail !== undefined ? '  ' + JSON.stringify(detail).slice(0, 400) : ''));
  }
}

// Dash characters are built from code points so that no editor turns an escape into a raw character.
const EN_DASH = String.fromCharCode(0x2013);
const EM_DASH = String.fromCharCode(0x2014);
const EMOJI_RE = /\p{Extended_Pictographic}/u;

const OPP_START = '<!-- opportunity:start -->';
const OPP_END = '<!-- opportunity:end -->';
const SEED_START = '<!-- seed:start -->';
const SEED_END = '<!-- seed:end -->';

// Fixed lines (design sections 1, 2, 9 and decision 18), verbatim.
const FORK = 'Quick pass, deep dive, seed, or opportunity?';
const FENCE = 'The opportunity mode is never taken inside a chain run, because a chain has no person at the cards.';
const IGNORE = 'Ignore the quick pass, deep dive and Seed instructions in this command.';
const S14_LINE = 'The candidates are saved as proposed opportunities. The qualify step is not live yet, so they wait.';
const METHOD_LINE = 'These steps come from the MindrianOS method text, not from Theo this time.';
const LABEL_SAME = 'The Complication and the categories were reasoned in this conversation, not by a separate fresh reader.';
const LABEL_VALIDATOR = 'This pyramid was not checked by the validator.';
const SETUP_1 = 'For the quick pass, the deep dive and the Seed, read `${CLAUDE_PLUGIN_ROOT}/references/methodology/structure-argument.md` for framework details. The opportunity mode does not read it.';
const SETUP_5 = 'The opportunity mode\'s script is `${CLAUDE_PLUGIN_ROOT}/scripts/opportunity-pyramid-run.cjs` and its reference is `${CLAUDE_PLUGIN_ROOT}/references/methodology/structure-argument-opportunity.md`; the opportunity block calls them by bare name.';
const STATE_LINE = 'Read `room/STATE.md` for venture context (if exists)';
const FILING_LINE = 'Ask: "File this to problem-definition?" before writing.';
const ARG_RULE = 'If the command argument is `opportunity`, do not ask the fork question; run the opportunity block below.';

// The F8 tool identifiers of plan 408-05 (tests/test-408-reference.cjs).
const TOOL_RES = [/\bbrain_[a-z_]+/, /mcp__/, /\bWebFetch\b/, /\bWebSearch\b/, /\bsuggest_next\b/, /\bchain_(run|resolve|state)\b/, /\bresearch_[a-z_]+/, /\btheo_[a-z_]+/i, /\bmethod_recipe\b/, /\bframework_steps\b/];

function read(p) { return fs.readFileSync(p, 'utf8'); }
function count(text, needle) { return text.split(needle).length - 1; }
function cut(text, a, b) {
  if (count(text, a) !== 1 || count(text, b) !== 1) return null;
  const i = text.indexOf(a);
  const j = text.indexOf(b);
  if (j < i) return null;
  return text.slice(i, j + b.length);
}
function without(text, blockText) {
  if (!blockText) return text;
  const i = text.indexOf(blockText);
  return i === -1 ? text : text.slice(0, i) + text.slice(i + blockText.length);
}
function bodyOf(text) {
  const m = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(text);
  return m ? text.slice(m[0].length) : text;
}
function paragraphs(text) {
  return String(text || '').split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean);
}
function sentences(p) {
  return String(p).replace(/\s+/g, ' ').split(/(?<=[.?!])\s+/);
}
const flat = (s) => String(s || '').replace(/\s+/g, ' ');
function paraStarting(blockText, label) {
  return paragraphs(blockText).find((p) => p.startsWith(label)) || '';
}
function run(args) {
  return spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

const cmdText = read(CMD);
const skillText = read(SKILL);
const cmdBlock = cut(cmdText, OPP_START, OPP_END);
const skillBlock = cut(skillText, OPP_START, OPP_END);
const seedBlock = cut(cmdText, SEED_START, SEED_END);
const blk = cmdBlock || '';
const fblk = flat(blk);

// ---------------------------------------------------------------- U1 (T1): one block, placed, mirrored
(function u1() {
  check('U1 the command holds one opportunity:start and one opportunity:end', count(cmdText, OPP_START) === 1 && count(cmdText, OPP_END) === 1);
  const iSeedEnd = cmdText.indexOf(SEED_END);
  const iStart = cmdText.indexOf(OPP_START);
  const iEnd = cmdText.indexOf(OPP_END);
  const iDone = cmdText.indexOf('## When Complete');
  check('U1 the block sits after seed:end and before "## When Complete"', iSeedEnd !== -1 && iSeedEnd < iStart && iStart < iEnd && iEnd < iDone, { iSeedEnd, iStart, iEnd, iDone });
  check('U1 the skill holds one opportunity block', skillBlock !== null);
  check('U1 the skill block is byte-equal to the command block', cmdBlock !== null && cmdBlock === skillBlock);
  const r = run([path.join(ROOT, 'scripts/build-skill-mirrors.cjs'), '--check']);
  check('U1 build-skill-mirrors --check exits 0', r.status === 0, (r.stdout + r.stderr).slice(-300));
})();

// ---------------------------------------------------------------- U2 (T1): the text outside the block
(function u2() {
  const rest = without(cmdText, cmdBlock);
  const frest = flat(rest);
  check('U2 the fork reads "' + FORK + '"', frest.includes(FORK));
  check('U2 the old fork text is gone', !frest.includes('Quick pass, deep dive, or seed?'));
  check('U2 the argument opportunity skips the fork', frest.includes(ARG_RULE));
  check('U2 Setup step 1 reads the base reference only for the quick pass, the deep dive and the Seed', frest.includes('1. ' + SETUP_1));
  check('U2 Setup step 5 is verbatim', frest.includes('5. ' + SETUP_5));
  check('U2 the STATE.md line is kept verbatim', rest.includes(STATE_LINE));
  check('U2 the filing question line is kept verbatim', rest.includes(FILING_LINE));
  check('U2 the block holds no ${CLAUDE_PLUGIN_ROOT}', cmdBlock !== null && !blk.includes('${CLAUDE_PLUGIN_ROOT}'));
  check('U2 the Seed line names the opportunity value', seedBlock !== null && flat(seedBlock).includes('The Seed is one value of the fork: quick pass, deep dive, seed or opportunity.'));
})();

// ---------------------------------------------------------------- U3 (T2 block half): fence and ignore line
(function u3() {
  check('U3 the block holds the chain-run fence verbatim', fblk.includes(FENCE));
  check('U3 the block holds the ignore line verbatim', fblk.includes(IGNORE));
})();

// ---------------------------------------------------------------- U4 (T3): answer-first text stays outside
(function u4() {
  const ANSWER_RE = /answer first|answer on top|Put the answer first|Lead with the answer/i;
  const body = bodyOf(cmdText);
  const inBlock = paragraphs(cmdBlock).filter((p) => sentences(p).some((s) => ANSWER_RE.test(s)));
  check('U4 no answer-first sentence inside the block', cmdBlock !== null && inBlock.length === 0, inBlock);
  const restNoSeed = without(without(body, cmdBlock), seedBlock);
  const bad = paragraphs(restNoSeed).filter((p) => sentences(p).some((s) => ANSWER_RE.test(s)) && !/quick pass|deep dive/i.test(p));
  check('U4 every answer-first sentence outside the Seed block sits in a quick pass or deep dive paragraph', bad.length === 0, bad);
  const seedHits = paragraphs(seedBlock).filter((p) => sentences(p).some((s) => ANSWER_RE.test(s)));
  check('U4 the Seed block keeps its answer-first sentences (Seed condition)', seedHits.length >= 1, seedHits.length);
  const p8020 = paragraphs(restNoSeed).filter((p) => /Apply 80\/20|apply 80\/20/.test(p));
  check('U4 the 80/20 sentence names the quick pass and the deep dive', p8020.length === 1 && /quick pass/i.test(p8020[0]) && /deep dive/i.test(p8020[0]), p8020);
  const pArt = paragraphs(restNoSeed).filter((p) => p.includes('Create the artifact using the template from the reference file'));
  check('U4 the artifact sentence sits in a paragraph that names the quick pass and the deep dive', pArt.length === 1 && /quick pass/i.test(pArt[0]) && /deep dive/i.test(pArt[0]), pArt);
  ['Lead with the answer', 'answer on top', 'problem-definition'].forEach((w) => {
    check('U4 the block holds no "' + w + '"', cmdBlock !== null && !fblk.toLowerCase().includes(w.toLowerCase()));
  });
})();

// ---------------------------------------------------------------- U5 (T3): the tool rule
const toolRule = paraStarting(blk, '**Tool rule.**');
(function u5() {
  const f = flat(toolRule);
  check('U5 the block holds one paragraph that starts with "**Tool rule.**"', !!toolRule && paragraphs(blk).filter((p) => p.startsWith('**Tool rule.**')).length === 1);
  check('U5 the tool rule names S0 and S14', /\bS0\b/.test(f) && /\bS14\b/.test(f));
  ['Read', 'Glob', 'Grep', 'Bash', 'web', 'Brain', 'Theo', 'research', 'room', 'suggest_next'].forEach((t) => {
    check('U5 the tool rule forbids ' + t, new RegExp('\\b' + t + '\\b').test(f));
  });
  check('U5 the tool rule allows the reasoner dispatch at S4 and S6', /opportunity-pyramid-reasoner/.test(f) && /\bS4\b/.test(f) && /\bS6\b/.test(f));
  check('U5 the tool rule allows the cards at S5a, S12 and S14', /\bS5a\b/.test(f) && /\bS12\b/.test(f));
  check('U5 the tool rule allows the script at S10 to S13', /S10 to S13/.test(f) && /opportunity-pyramid-run\.cjs/.test(f));
  check('U5 the tool rule ends when the S14 card is answered', /ends when the S14 card is answered/.test(f));
})();

// ---------------------------------------------------------------- U6 (T11 block half): no tool identifier
(function u6() {
  const rest = without(blk, toolRule);
  check('U6 the block without the tool rule is not empty', cmdBlock !== null && toolRule.length > 0 && rest.length > 200);
  TOOL_RES.forEach((re) => {
    const m = re.exec(rest);
    check('U6 the block outside the tool rule names no ' + re, !m, m ? m[0] : undefined);
  });
})();

// ---------------------------------------------------------------- U7: the steps S0 to S14
const STEPS = ['S0', 'S1', 'S2', 'S3', 'S4', 'S5', 'S5a', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13', 'S14'];
function stepPara(s) { return flat(paraStarting(blk, '**' + s + '.')); }
(function u7() {
  const idx = STEPS.map((s) => blk.indexOf('\n**' + s + '. '));
  check('U7 the block names every step S0 to S14 as a bold label', idx.every((i) => i !== -1), STEPS.filter((s, k) => idx[k] === -1));
  check('U7 the steps come in order', idx.every((i, k) => k === 0 || i > idx[k - 1]), idx);
  STEPS.forEach((s) => check('U7 step ' + s + ' is named once', count(blk, '\n**' + s + '. ') === 1));
  const s0 = stepPara('S0');
  check('U7 S0 reads room/STATE.md and room/MINTO.md once and runs sources', /room\/STATE\.md/.test(s0) && /room\/MINTO\.md/.test(s0) && /node <plugin root>\/scripts\/opportunity-pyramid-run\.cjs sources --room ROOM_DIR --files/.test(s0));
  check('U7 S0 names left-out files and a busy or missing room.db', /left out/i.test(s0) && /room\.db/.test(s0));
  const s4 = stepPara('S4');
  check('U7 S4 dispatches opportunity-pyramid-reasoner with first line job: complication', /subagent_type `?opportunity-pyramid-reasoner`?/.test(s4) && s4.includes('`job: complication`'));
  check('U7 S4 retries with the scoped name and falls back to same-context', /mos:opportunity-pyramid-reasoner/.test(s4) && /same-context/.test(s4) && /retry once/i.test(s4));
  const s5a = stepPara('S5a');
  check('U7 S5a is an AskUserQuestion F.1 card with keep, alternative 1, alternative 2, reword', /AskUserQuestion/.test(s5a) && /F\.1/.test(s5a) && /keep/i.test(s5a) && /alternative 1/i.test(s5a) && /alternative 2/i.test(s5a) && /reword/i.test(s5a));
  check('U7 S5a allows one reword round and then no stop until filing', /one reword round/i.test(s5a) && /no stop until filing/i.test(s5a));
  const s6 = stepPara('S6');
  check('U7 S6 dispatches opportunity-pyramid-reasoner with first line job: mece', /opportunity-pyramid-reasoner/.test(s6) && s6.includes('`job: mece`'));
  check('U7 S6 runs at most 3 dispatches and records the Phase 0 comparison', /at most 3/.test(s6) && /phase0_comparison/.test(s6));
  const s7 = stepPara('S7');
  check('U7 S7 tags every L3 point reasoning or room:<node_id> and bans a digit on a reasoning line', /`reasoning`/.test(s7) && /`room:<node_id>`/.test(s7) && /digit/.test(s7));
  check('U7 S8 regenerates at most 3 times', /at most 3/.test(stepPara('S8')));
  const s10 = stepPara('S10');
  check('U7 S10 runs check and offers no filing after 3 failed runs', /opportunity-pyramid-run\.cjs check --record FILE/.test(s10) && /at most 3/.test(s10) && /no filing/i.test(s10));
  check('U7 S11 runs render and shows the markdown unchanged', /opportunity-pyramid-run\.cjs render --record FILE/.test(stepPara('S11')) && /unchanged/.test(stepPara('S11')));
  const s12 = stepPara('S12');
  check('U7 S12 runs card and calls gate_render with the printed arguments unchanged', /opportunity-pyramid-run\.cjs card --record FILE --card 1 --attempt 1/.test(s12) && /gate_render/.test(s12) && /unchanged/.test(s12) && /gate_answer/.test(s12));
  check('U7 S12 draws card 2 after any approve on card 1 with 3 to 5 candidates', /card 2/.test(s12) && /3 to 5 candidates/.test(s12) && /approve/.test(s12));
  check('U7 S12 with no bound room files nothing and goes to S14', /no bound room/i.test(s12) && /S14/.test(s12));
  const s13 = stepPara('S13');
  check('U7 S13 runs file with the gate ids', /node <plugin root>\/scripts\/opportunity-pyramid-run\.cjs file --room ROOM_DIR --record FILE --gate/.test(s13) && /receipt/.test(s13));
  const s14 = stepPara('S14');
  check('U7 S14 is an AskUserQuestion F.1 card: challenge the assumptions, keep sharpening, stop', /AskUserQuestion/.test(s14) && /F\.1/.test(s14) && /\/mos:challenge-assumptions/.test(s14) && /keep sharpening/i.test(s14) && /\bstop\b/i.test(s14));
  check('U7 S14 holds the fixed line verbatim', s14.includes(S14_LINE));
  check('U7 the block says <plugin root> is the folder named in Setup step 5', /`<plugin root>` is the folder named in Setup step 5/.test(fblk));
  const subs = new Set();
  const re = /opportunity-pyramid-run\.cjs ([a-z]+)/g;
  let m;
  while ((m = re.exec(blk)) !== null) subs.add(m[1]);
  check('U7 the block names the five subcommands', ['sources', 'check', 'card', 'render', 'file'].every((s) => subs.has(s)), Array.from(subs));
})();

// ---------------------------------------------------------------- U8: the Desktop chat paragraph
(function u8() {
  const d = flat(paraStarting(blk, '**Desktop chat.**'));
  check('U8 the block holds a "**Desktop chat.**" paragraph', d.length > 0);
  check('U8 the Desktop chat paragraph holds the same-context label verbatim', d.includes(LABEL_SAME));
  check('U8 the Desktop chat paragraph holds the validator label verbatim', d.includes(LABEL_VALIDATOR));
  check('U8 the Desktop chat paragraph says filing runs from Claude Code', /filing runs from Claude Code/i.test(d));
  check('U8 the Desktop chat paragraph names run-methodology and structure-argument-opportunity', /run-methodology/.test(d) && /structure-argument-opportunity/.test(d));
  check('U8 the Desktop chat paragraph holds the method line', d.includes(METHOD_LINE));
  check('U8 the Desktop chat paragraph says nothing is filed', /nothing is filed/i.test(d));
})();

// ---------------------------------------------------------------- U9: house rules in the block
(function u9() {
  check('U9 the block holds no em dash or en dash', cmdBlock !== null && !blk.includes(EN_DASH) && !blk.includes(EM_DASH));
  check('U9 the block holds no emoji', cmdBlock !== null && !EMOJI_RE.test(blk));
  check('U9 the block does not hold the word "independent"', cmdBlock !== null && !/independent/i.test(blk));
})();

// ---------------------------------------------------------------- end
console.log('passed=' + passed + ' failed=' + failed);
process.exit(failed === 0 ? 0 : 1);
