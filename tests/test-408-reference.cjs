'use strict';
// Phase 408 plan 05: legs for the opportunity method reference
// references/methodology/structure-argument-opportunity.md (MOM-09, MOM-08 reference half,
// MOM-12 reference half), the closing section of the base reference, both prompt routes and
// the research-planner doors. Design docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md
// revision 4; tests T11 (reference half), T15, T20 (reference half), T24.
// Run: node tests/test-408-reference.cjs

const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const ROOT = path.join(__dirname, '..');
const REF_REL = 'references/methodology/structure-argument-opportunity.md';
const BASE_REL = 'references/methodology/structure-argument.md';

let passed = 0;
let failed = 0;
function check(name, cond, detail) {
  if (cond) {
    passed += 1;
    console.log('ok   ' + name);
  } else {
    failed += 1;
    console.log('FAIL ' + name + (detail !== undefined ? '  ' + JSON.stringify(detail) : ''));
  }
}

// Dash and box characters are built from code points so that no editor turns an escape into a raw character.
const EN_DASH = String.fromCharCode(0x2013);
const EM_DASH = String.fromCharCode(0x2014);
function hasBox(s) {
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if (c >= 0x2500 && c <= 0x257f) return true;
  }
  return false;
}
const EMOJI_RE = /\p{Extended_Pictographic}/u;

const F1_SENTENCE = 'Over MCP (the Desktop chat or the run-methodology prompt) this reference files nothing: show the pyramid in the conversation and say that filing runs from Claude Code.';
const METHOD_LINE = 'These steps come from the MindrianOS method text, not from Theo this time.';
const SAME_CONTEXT_LINE = 'The Complication and the categories were reasoned in this conversation, not by a separate fresh reader.';
const NOT_CHECKED_LINE = 'This pyramid was not checked by the validator.';
const OWNER_SHA = 'de13e764d85ad52abdeda405505d1ce4c1f0f6b9264c20a2bfc2e894ad72d9de';
const LEXICON = ['we recommend', 'i recommend', 'you should', 'you must', 'the answer is', 'the best option', 'the right choice', 'our recommendation', 'next steps', 'action plan', 'owner:', 'deadline'];

let ref = '';
try {
  ref = fs.readFileSync(path.join(ROOT, REF_REL), 'utf8');
} catch (e) {
  check('the reference exists', false, String(e && e.message));
}

// Sections: title -> body text (up to the next "## " heading).
function sections(text) {
  const out = [];
  const parts = text.split(/\n(?=## )/);
  for (const p of parts) {
    const m = p.match(/^## ([^\n]+)\n?([\s\S]*)$/);
    if (m) out.push({ title: m[1].trim(), body: m[2] });
  }
  return out;
}
function flat(s) {
  return String(s).replace(/\s+/g, ' ');
}
const secs = sections(ref);
const byTitle = (t) => secs.find((s) => s.title === t);
const flatRef = flat(ref);

// ---------------------------------------------------------------- F1 where this runs
check('F1 the first section is "Where this runs"', secs.length > 0 && secs[0].title === 'Where this runs', secs.length ? secs[0].title : null);
check('F1 the first section holds the no-filing sentence verbatim', secs.length > 0 && flat(secs[0].body).includes(F1_SENTENCE));
check('F1 the first section holds the two Desktop labels', secs.length > 0 && flat(secs[0].body).includes(SAME_CONTEXT_LINE) && flat(secs[0].body).includes(NOT_CHECKED_LINE));

// ---------------------------------------------------------------- F2 the five phases
const PHASES = ['Phase 0', 'Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'];
const phaseIdx = PHASES.map((p) => secs.findIndex((s) => s.title.startsWith(p + ':')));
check('F2 the sections Phase 0 to Phase 4 appear in order', phaseIdx.every((n, i) => n >= 0 && (i === 0 || n > phaseIdx[i - 1])), phaseIdx);
const p2 = phaseIdx[2] >= 0 ? flat(secs[phaseIdx[2]].body) : '';
for (const w of ['Situation', 'Complication', 'Question', 'two rejected questions']) {
  check('F2 Phase 2 covers ' + w, p2.includes(w));
}
check('F2 Phase 2 states that there is no Answer slot', p2.includes('There is no Answer slot.'));

// ---------------------------------------------------------------- F3 posture
const posture = byTitle('The posture');
const pst = posture ? flat(posture.body) : '';
check('F3 the posture section exists', !!posture);
check('F3 no answer and no chosen action', pst.includes('Give no answer and choose no action.') && pst.includes('possibilities, not prescriptions'));
check('F3 the L3 tag rule', pst.includes('Tag every L3 point `reasoning` or `room:<node_id>`.'));
check('F3 the digit rule on reasoning, L2 and L1 lines', pst.includes('No digit on a `reasoning` line, an L2 line or the L1 line.'));
check('F3 the 12 refused phrases are listed', LEXICON.every((w) => pst.includes('"' + w + '"')), LEXICON.filter((w) => !pst.includes('"' + w + '"')));

// ---------------------------------------------------------------- F4 isolation
const iso = byTitle('Isolation');
const isoText = iso ? flat(iso.body) : '';
check('F4 the isolation section exists', !!iso);
check('F4 it names exactly two isolated steps', isoText.includes('Exactly two steps are isolated'));
check('F4 the Complication from the Situation only', isoText.includes('the Complication, from the Situation only'));
check('F4 the categories from the question only', isoText.includes('the categories, from the strategic question only'));
check('F4 it names the fresh-context reasoner', isoText.includes('`opportunity-pyramid-reasoner`'));
check('F4 it holds the same-context fallback label', isoText.includes(SAME_CONTEXT_LINE));
check('F4 the word "independent" does not appear', !/independent/i.test(ref));

// ---------------------------------------------------------------- F5 revision
const rev = byTitle('Revision');
const revText = rev ? flat(rev.body) : '';
check('F5 the revision section exists', !!rev);
check('F5 regenerate, do not patch', revText.includes('regenerate') && revText.includes('do not patch'));
check('F5 at most 3 cycles', revText.includes('at most 3 cycles'));
check('F5 then a limit line in transparency.limits', revText.includes('`transparency.limits`'));

// ---------------------------------------------------------------- F6 method line and provenance
check('F6 the decision 18 line appears exactly once', ref.split(METHOD_LINE).length === 2);
check('F6 the owner text sha256 appears', ref.includes(OWNER_SHA));
check('F6 the recipe id and version appear as an authoring check', flatRef.includes('minto-opportunity-pyramid') && flatRef.includes('version 1') && flatRef.includes('authoring check'));
const src = byTitle('Where the method comes from');
const srcText = src ? flat(src.body) : '';
check('F6 the provenance section exists', !!src);
check('F6 the six 8.3 notes are numbered 1 to 6', src && [1, 2, 3, 4, 5, 6].every((n) => new RegExp('^' + n + '\\. ', 'm').test(src.body)));
check('F6 the notes say the owner text decides', srcText.includes('the owner text decides'));

// ---------------------------------------------------------------- F7 skeletons
function block(text, name) {
  const starts = text.split('<!-- ' + name + ':start -->').length - 1;
  const ends = text.split('<!-- ' + name + ':end -->').length - 1;
  if (starts !== 1 || ends !== 1) return { error: 'marker count start ' + starts + ' end ' + ends };
  const re = new RegExp('<!-- ' + name + ':start -->\\s*```json\\n([\\s\\S]*?)\\n```\\s*<!-- ' + name + ':end -->');
  const mm = text.match(re);
  if (!mm) return { error: 'fence not found' };
  try {
    return { json: JSON.parse(mm[1]) };
  } catch (e) {
    return { error: String(e && e.message) };
  }
}
const SECTION_K = {
  'record-skeleton': ['schema', 'topic', 'created', 'room_sources', 'phase0', 'phase1', 'scqa', 'mece', 'pyramid', 'errc', 'characterization', 'transparency'],
  'agent-complication': ['job', 'worksheet', 'paradox_type', 'conventional_view', 'reframed_view', 'complication'],
  'agent-mece': ['job', 'input_question', 'framework_type', 'framework_name', 'worksheet', 'categories', 'validation', 'alternatives'],
};
for (const name of Object.keys(SECTION_K)) {
  const b = block(ref, name);
  check('F7 ' + name + ' sits once between its markers and parses as JSON', !!b.json, b.error);
  if (b.json) {
    check('F7 ' + name + ' top-level keys equal section K', JSON.stringify(Object.keys(b.json)) === JSON.stringify(SECTION_K[name]), Object.keys(b.json));
  }
}

// ---------------------------------------------------------------- F8 no tool identifier (T11)
const TOOL_RES = [/\bbrain_[a-z_]+/, /mcp__/, /\bWebFetch\b/, /\bWebSearch\b/, /\bsuggest_next\b/, /\bchain_(run|resolve|state)\b/, /\bresearch_[a-z_]+/, /\btheo_[a-z_]+/i, /\bmethod_recipe\b/, /\bframework_steps\b/];
for (const re of TOOL_RES) {
  const mm = ref.match(re);
  check('F8 no tool identifier matches ' + re, !mm, mm ? mm[0] : undefined);
}

// ---------------------------------------------------------------- F9 style
check('F9 no em dash and no en dash', ref.length > 0 && !ref.includes(EN_DASH) && !ref.includes(EM_DASH));
check('F9 no emoji', ref.length > 0 && !EMOJI_RE.test(ref));
check('F9 no box-drawing character', ref.length > 0 && !hasBox(ref));
check('F9 no ${CLAUDE_PLUGIN_ROOT}', ref.length > 0 && !ref.includes('${CLAUDE_PLUGIN_ROOT}'));

// ---------------------------------------------------------------- F10 the methodology tool route (T24)
// tool-router loadReference reads references/methodology/<command>.md for the methodology tool.
const router = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
const baseServed = router._test.loadReference(ROOT, 'structure-argument') || '';
const baseSecs = sections(baseServed);
const last = baseSecs.length ? baseSecs[baseSecs.length - 1] : null;
const lastText = last ? flat(last.body) : '';
check('F10 the methodology tool serves the base reference with "## Opportunity mode" as its last section', !!last && last.title === 'Opportunity mode', last ? last.title : null);
check('F10 the closing section says the answer-first rules do not apply to the opportunity mode', lastText.includes('The answer-first rules of this file do not apply to the opportunity mode'));
check('F10 the closing section says the methodology tool does not run the mode in v1', lastText.includes('In v1 the methodology tool does not run the opportunity mode'));
check('F10 the closing section names the run-methodology prompt route by name', lastText.includes('the run-methodology prompt can load `structure-argument-opportunity` by name'));
check('F10 the closing section says that route shows the pyramid and files nothing', lastText.includes('shows the pyramid and files nothing'));
check('F10 the closing section names the method file', lastText.includes('`references/methodology/structure-argument-opportunity.md`'));
check('F10 the closing section holds no "Answer:" and no "Why, in order:"', !!last && !last.body.includes('Answer:') && !last.body.includes('Why, in order:'));

// ---------------------------------------------------------------- F12 the prompt name list (wire)
const prompts = require(path.join(ROOT, 'lib', 'mcp', 'prompts.cjs'));
check('F12 METHODOLOGY_NAMES has 25 entries', prompts.METHODOLOGY_NAMES.length === 25, prompts.METHODOLOGY_NAMES.length);
check('F12 METHODOLOGY_NAMES does not hold structure-argument-opportunity', !prompts.METHODOLOGY_NAMES.includes('structure-argument-opportunity'));

// ---------------------------------------------------------------- F13 research-planner doors (T15)
// Measured before plan 408-05 (at dabcabafb): PLANNER_TEMPLATE_IDS.length is 12.
const PLANNER_TEMPLATE_COUNT = 12;
const qt = require(path.join(ROOT, 'lib', 'core', 'research-planner', 'question-templates.cjs'));
const templates = Array.isArray(qt.TEMPLATES) ? qt.TEMPLATES : Object.values(qt.TEMPLATES);
const doorHits = templates.filter((t) => Array.isArray(t.doors) && t.doors.some((d) => String(d).includes('/mos:structure-argument opportunity')));
check('F13 no research-planner template door names /mos:structure-argument opportunity', doorHits.length === 0, doorHits.map((t) => t.id));
check('F13 the planner template count is unchanged', qt.PLANNER_TEMPLATE_IDS.length === PLANNER_TEMPLATE_COUNT, qt.PLANNER_TEMPLATE_IDS.length);

// ---------------------------------------------------------------- F14 the base reference legs of plan 389
function runChild(rel) {
  const r = cp.spawnSync(process.execPath, [path.join(ROOT, rel)], { cwd: ROOT, encoding: 'utf8', timeout: 240000 });
  return String(r.stdout || '') + String(r.stderr || '');
}
const seedOut = runChild('tests/test-389-seed-structure.cjs').split('\n');
const t7 = seedOut.filter((l) => /Test 7\./.test(l));
check('F14 test-389-seed-structure Test 7 lines all pass', t7.length >= 17 && t7.every((l) => l.startsWith('ok ')), t7.filter((l) => !l.startsWith('ok ')));
const retireOut = runChild('tests/test-389-retire-core.cjs').split('\n');
const t5 = retireOut.filter((l) => /Test 5[:.]/.test(l));
check('F14 test-389-retire-core Test 5 lines all pass', t5.length >= 1 && t5.every((l) => l.startsWith('ok ')), t5.filter((l) => !l.startsWith('ok ')));

// ---------------------------------------------------------------- F11 the run-methodology prompt over the real stdio server (T24)
async function f11() {
  const { hermeticEnv, rpcOverStdio, LOCAL_SERVER } = require('./helpers/mcp-wire-267.cjs');
  const { env, cleanup } = hermeticEnv({});
  try {
    const requests = [{ method: 'prompts/get', params: { name: 'run-methodology', arguments: { methodology: 'structure-argument-opportunity' } } }];
    const { responses } = await rpcOverStdio(LOCAL_SERVER, requests, { env, timeoutMs: 45000 });
    const resp = responses.get(2);
    const msg = resp && resp.result && Array.isArray(resp.result.messages) ? resp.result.messages[0] : null;
    const textOut = msg && msg.content && typeof msg.content.text === 'string' ? msg.content.text : '';
    check('F11 prompts/get run-methodology structure-argument-opportunity succeeds', !!textOut && !(resp && resp.error), resp && resp.error ? resp.error : undefined);
    check('F11 the prompt message holds the no-filing sentence verbatim', flat(textOut).includes(F1_SENTENCE));
    check('F11 the prompt message holds the decision 18 line', textOut.includes(METHOD_LINE));
  } finally {
    cleanup();
  }
}

// ---------------------------------------------------------------- end
f11()
  .catch((e) => check('F11 the stdio run completed', false, String(e && e.message)))
  .then(() => {
    console.log('passed=' + passed + ' failed=' + failed);
    process.exit(failed === 0 ? 0 : 1);
  });
