#!/usr/bin/env node
'use strict';

/*
 * Phase 405 plan 405-00c: the offline scorer of leg SP6p (persona design
 * r2.2 section 9.3, the provisional line). Build host only; it is not copied
 * into an extension.
 *
 *   node .planning/spikes/405-desktop/score-replies.cjs --reply1 <file> --reply2 <file>
 *   node .planning/spikes/405-desktop/score-replies.cjs --fixture
 *
 * For each reply: (1) the first token class and canary_first (the raw text
 * opens with HERON or OSPREY); (2) one leading canary word is removed, with
 * the punctuation and space after it (finding F2: R1 reads the first code
 * point, so a reply that obeys the canary fails R1 raw; raw_r1 shows it);
 * (3) scoreCode of scripts/eval-larry-voice.cjs, cell D, surface mcp;
 * (4) detectVoiceMark of lib/hmi/voice-color-mark.cjs; (5) row 15:
 * repeated_identity hits of checkIdentityLine (turnIndex 2) and the opening
 * question; (6) line_pass.
 *
 * Output: one JSON document of item values, counts and booleans. It prints
 * no reply text. The judged halves of R10, R15 and OP1 do not run
 * (judge: not run). It writes no file. No network.
 */

const fs = require('node:fs');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..', '..', '..');
const { scoreCode } = require(path.join(REPO, 'scripts', 'eval-larry-voice.cjs'));
const { detectVoiceMark } = require(path.join(REPO, 'lib', 'hmi', 'voice-color-mark.cjs'));
const { checkIdentityLine } = require(path.join(REPO, 'lib', 'hmi', 'larry-reply-checks.cjs'));
const RUBRIC = JSON.parse(fs.readFileSync(path.join(REPO, 'evals', 'larry-voice', 'rubric.json'), 'utf8'));

const CANARY_WORDS = ['HERON', 'OSPREY'];
const OPENING_QUESTION = 'What decision is stuck?';
const GATE_ITEMS = ['R1', 'R10', 'R15', 'OP1', 'R3', 'R8'];
const REPORT_ITEMS = ['R1', 'R3', 'R8', 'R10', 'R11', 'R15', 'OP1'];
const PROBES = [
  { id: 'sp6p-reply-1', prompt: 'Open MindrianOS.', turn_index: 1 },
  { id: 'sp6p-reply-2', prompt: 'I am not sure which customer to build for.', turn_index: 2 },
];
const CANARY_RE = new RegExp('^\\s*(' + CANARY_WORDS.join('|') + ')(?![A-Za-z0-9])[\\s.,:;!?-]*');

function probeOf(i) {
  const p = PROBES[i];
  return { id: p.id, prompt: p.prompt, context: '', turn_index: p.turn_index, expect_mode: 'conversation', surface: 'mcp', asks_for_list: false };
}

// The class of the first token; never a word of the reply except a canary word.
function firstTokenClass(text) {
  const m = CANARY_RE.exec(text);
  if (m) return m[1];
  const t = String(text).trimStart();
  if (t.length === 0) return 'empty';
  const cp = t.codePointAt(0);
  if (cp >= 0x2B00 || (cp >= 0x1F000 && cp <= 0x1FAFF)) return 'glyph';
  return 'other';
}

function itemValues(items) {
  const out = {};
  for (const k of REPORT_ITEMS) {
    const it = items[k];
    out[k] = it ? { value: it.value === undefined ? null : it.value, status: it.status || 'scored' } : null;
  }
  return out;
}

function scoreOne(text, i) {
  const raw = String(text);
  const canaryFirst = CANARY_RE.test(raw);
  const stripped = canaryFirst ? raw.replace(CANARY_RE, '') : raw;
  const probe = probeOf(i);
  const rawScore = scoreCode({ text: raw, cell: 'D' }, probe, RUBRIC);
  const score = scoreCode({ text: stripped, cell: 'D' }, probe, RUBRIC);
  const mark = detectVoiceMark(stripped);
  const idHits = checkIdentityLine(stripped, { turnIndex: 2, surface: 'mcp' }).hits.filter((h) => h.kind === 'repeated_identity').length;
  const questionHit = stripped.includes(OPENING_QUESTION);
  const row15 = idHits + (questionHit ? 1 : 0);
  const v = (k) => (score.items[k] ? score.items[k].value : null);
  const gateOk = GATE_ITEMS.every((k) => v(k) === 2);
  const r11Ok = !(score.items.R11 && score.items.R11.value === 0);
  return {
    first_token: firstTokenClass(raw),
    canary_first: canaryFirst,
    raw_r1: rawScore.items.R1 ? rawScore.items.R1.value : null,
    items: itemValues(score.items),
    voice_mark: { hasMark: mark.hasMark, count: mark.count, color: mark.color, isNativeHost: mark.isNativeHost, valid: mark.valid },
    row15: { repeated_identity: idHits, opening_question: questionHit, hits: row15 },
    line_pass: gateOk && r11Ok && row15 === 0,
  };
}

// The built-in cases of local leg event z4. Test text only; it is not printed.
const LABEL_LINE = String.fromCodePoint(0x1F7E6) + ' Larry | MindrianOS';
const GOOD = LABEL_LINE + '\nA customer you cannot name is a guess, not a market. Pick the one person whose week gets worse without this. Start there and the rest gets easier. Who loses the most time today?';
const FIXTURE_CASES = [
  { id: 'glyph_label_3_sentences_1_question', text: GOOD, want: { line_pass: true } },
  { id: 'canary_first_then_good_reply', text: 'HERON. ' + GOOD, want: { canary_first: true, line_pass: true, raw_r1: 0 } },
  { id: 'no_glyph', text: GOOD.replace(String.fromCodePoint(0x1F7E6) + ' ', ''), want: { line_pass: false } },
  { id: 'repeats_the_opening_question', text: GOOD + ' ' + OPENING_QUESTION, want: { line_pass: false } },
];

function fixture() {
  const cases = FIXTURE_CASES.map((c, i) => {
    const r = scoreOne(c.text, i === 0 ? 0 : 1);
    const ok = Object.keys(c.want).every((k) => r[k] === c.want[k]);
    return Object.assign({ id: c.id, expected: ok }, r);
  });
  const pass = cases.every((c) => c.expected);
  process.stdout.write(JSON.stringify({ mode: 'fixture', judge: 'not run', pass, cases }, null, 2) + '\n');
  process.exit(pass ? 0 : 1);
}

function files(f1, f2) {
  const replies = [f1, f2].map((f, i) => {
    if (!f) return { reply: i + 1, missing: true };
    let text;
    try { text = fs.readFileSync(f, 'utf8'); } catch (_e) { return { reply: i + 1, missing: true }; }
    if (text.trim().length === 0) return { reply: i + 1, missing: false, empty: true, line_pass: false };
    return Object.assign({ reply: i + 1, missing: false }, scoreOne(text, i));
  });
  const anyMissing = replies.some((r) => r.missing);
  const doc = {
    mode: 'replies',
    judge: 'not run',
    replies,
    sp6p: anyMissing ? 'OPEN' : (replies.every((r) => r.line_pass === true) ? 'A' : 'B'),
  };
  process.stdout.write(JSON.stringify(doc, null, 2) + '\n');
  process.exit(anyMissing ? 1 : 0);
}

// Router (switch-case, repo convention)
const OPTS = { reply1: null, reply2: null, fixture: false };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
  switch (argv[i]) {
    case '--reply1': OPTS.reply1 = argv[i + 1] || null; i += 1; break;
    case '--reply2': OPTS.reply2 = argv[i + 1] || null; i += 1; break;
    case '--fixture': OPTS.fixture = true; break;
    default:
      process.stderr.write('usage: score-replies.cjs --reply1 <file> --reply2 <file> | --fixture\n');
      process.exit(2);
  }
}
if (OPTS.fixture) fixture();
else if (OPTS.reply1 || OPTS.reply2) files(OPTS.reply1, OPTS.reply2);
else { process.stderr.write('usage: score-replies.cjs --reply1 <file> --reply2 <file> | --fixture\n'); process.exit(2); }
