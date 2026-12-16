'use strict';
/*
 * Phase 415 plan 02 (design slice S2, D-M2, R-M7): the sentinel-block helper.
 *
 * lib/core/sentinel-block.cjs splices, strips and reads a block of raw bytes between
 * a whole-line sentinel pair. Owner ruling 3: hand notes live between sentinels and
 * the generator never touches them. feyminto/feynman-blocks.cjs is not reused (it is
 * list-shaped, appends at the end and hard-codes the FEYNMAN sentinels).
 *
 * Legs:
 *   B1 splice into text without the pair (top and bottom); body bytes byte-identical
 *      (multi-byte UTF-8, CRLF lines, a 10,000-line body).
 *   B2 splice into text with the pair replaces only the bytes between the sentinels.
 *   B3 stripBlock removes the pair and its body; no pair gives the text unchanged.
 *   B4 readBlock returns the body, or null when the pair is absent.
 *   B5 a quoted sentinel (code span) or a sentinel plus other text is not a sentinel.
 *   B6 an unbalanced or out-of-order pair throws code sentinel_unbalanced.
 *   B7 the four pair constants, metaLine and readMeta.
 *
 * Canon Part 8: local text only, no network. Hyphens only, no em dash.
 */

const assert = require('node:assert/strict');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const MOD = path.join(REPO, 'lib', 'core', 'sentinel-block.cjs');

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try {
    fn();
    console.log('  ok - ' + name);
    passed += 1;
  } catch (e) {
    console.log('  FAIL - ' + name + ': ' + String(e && e.message ? e.message : e).split('\n')[0]);
    failed += 1;
  }
}

let sb;
try {
  sb = require(MOD);
} catch (e) {
  console.log('FAIL - cannot load lib/core/sentinel-block.cjs: ' + String(e && e.message ? e.message : e).split('\n')[0]);
  console.log('Phase 415-02 sentinel-block: 0 passed, 1 failed');
  process.exit(1);
}

const { spliceBlock, stripBlock, readBlock, HUB_GENERATED, HUB_HAND, ONTOLOGY_GENERATED, ONTOLOGY_HAND, metaLine, readMeta } = sb;
const P = HUB_GENERATED;

function throwsUnbalanced(fn) {
  let caught = null;
  try { fn(); } catch (e) { caught = e; }
  assert.ok(caught instanceof Error, 'expected an Error');
  assert.equal(caught.code, 'sentinel_unbalanced');
}

console.log('Phase 415-02: sentinel-block helper');

// ---------- B1 ----------
leg('B1 top splice into text without the pair: start, body, end, then the original text', () => {
  const original = '# Title\n\nhand text\n';
  const out = spliceBlock(original, P, 'generated body\n', { position: 'top' });
  assert.ok(out.startsWith(P.start + '\n'), 'starts with the start sentinel line');
  assert.ok(out.endsWith(original), 'original text follows the block unchanged');
  const head = out.slice(0, out.length - original.length);
  assert.ok(head.includes('generated body\n'));
  assert.ok(head.trimEnd().endsWith(P.end), 'end sentinel closes the block');
  assert.equal(readBlock(out, P), 'generated body\n');
});

leg('B1 default position is top', () => {
  const out = spliceBlock('x\n', P, 'b');
  assert.ok(out.startsWith(P.start + '\n'));
  assert.ok(out.endsWith('x\n'));
});

leg('B1 bottom splice appends after the original text', () => {
  const original = 'line one\nline two\n';
  const out = spliceBlock(original, P, 'tail', { position: 'bottom' });
  assert.ok(out.startsWith(original), 'original text is the prefix');
  assert.ok(out.trimEnd().endsWith(P.end));
  assert.equal(readBlock(out, P), 'tail');
});

leg('B1 bottom splice on text without a final newline keeps every original byte', () => {
  const original = 'no newline at end';
  const out = spliceBlock(original, P, 'tail', { position: 'bottom' });
  assert.ok(out.startsWith(original));
  assert.equal(readBlock(out, P), 'tail');
});

leg('B1 splice into empty text', () => {
  const out = spliceBlock('', P, 'only body\n');
  assert.equal(readBlock(out, P), 'only body\n');
  assert.equal(stripBlock(out, P), '');
});

leg('B1 body bytes survive byte for byte: multi-byte UTF-8, CRLF and 10,000 lines', () => {
  const utf8 = 'Hebrew שלום, emoji \u{1F9ED}, CJK 漢字\n';
  const crlf = 'a\r\nb\r\nc\r\n';
  const big = Array.from({ length: 10000 }, (_, i) => 'row ' + i).join('\n') + '\n';
  for (const body of [utf8, crlf, big, 'no trailing newline', '', '\n\n']) {
    const out = spliceBlock('hand\n', P, body, { position: 'top' });
    const got = readBlock(out, P);
    assert.ok(Buffer.from(got, 'utf8').equals(Buffer.from(body, 'utf8')), 'body bytes differ for a ' + body.length + '-char body');
  }
  const outBig = spliceBlock('hand\n', P, big);
  assert.equal(readBlock(outBig, P).split('\n').length, 10001, 'no line cap');
});

// ---------- B2 ----------
leg('B2 splice into text with the pair replaces only the bytes between the sentinels', () => {
  const before = 'pre line\r\nsecond pre\n';
  const after = '\nafter text é\nlast';
  const text = before + P.start + '\n' + 'old body\nold line 2\n' + P.end + after;
  const out = spliceBlock(text, P, 'new body\n');
  assert.ok(out.startsWith(before + P.start + '\n'), 'bytes before the pair unchanged');
  assert.ok(out.endsWith(P.end + after), 'bytes after the pair unchanged');
  assert.equal(readBlock(out, P), 'new body\n');
  assert.ok(!out.includes('old body'));
});

leg('B2 position is ignored when the pair exists (replace in place)', () => {
  const text = 'top\n' + P.start + '\nold\n' + P.end + '\nbottom\n';
  const out = spliceBlock(text, P, 'new', { position: 'bottom' });
  assert.equal(out, 'top\n' + P.start + '\nnew\n' + P.end + '\nbottom\n');
});

leg('B2 a second splice with the same body is idempotent', () => {
  const once = spliceBlock('hand\n', P, 'body\n');
  const twice = spliceBlock(once, P, 'body\n');
  assert.equal(twice, once);
});

leg('B2 a CRLF file keeps its CRLF bytes outside the pair', () => {
  const text = 'a\r\n' + P.start + '\r\nold\r\n' + P.end + '\r\nz\r\n';
  const out = spliceBlock(text, P, 'new\r\n');
  assert.ok(out.startsWith('a\r\n' + P.start + '\r\n'));
  assert.ok(out.endsWith(P.end + '\r\nz\r\n'));
  assert.equal(readBlock(out, P), 'new\r\n');
});

leg('B2 other pairs in the same file are not touched', () => {
  const hand = HUB_HAND.start + '\nmy notes\n' + HUB_HAND.end + '\n';
  const text = spliceBlock(hand, P, 'gen v1\n');
  const out = spliceBlock(text, P, 'gen v2\n');
  // The one LF before the end line is the separator line break, not body bytes.
  assert.equal(readBlock(out, HUB_HAND), 'my notes');
  assert.ok(out.endsWith(hand));
});

// ---------- B3 ----------
leg('B3 stripBlock removes the two sentinel lines and the body', () => {
  const original = '# Title\nhand\n';
  const out = spliceBlock(original, P, 'gen\nmore gen\n');
  assert.equal(stripBlock(out, P), original);
  const mid = 'a\n' + P.start + '\nbody\n' + P.end + '\nb\n';
  assert.equal(stripBlock(mid, P), 'a\nb\n');
});

leg('B3 stripBlock on text without the pair returns the text unchanged', () => {
  const text = 'nothing here\r\nש\n';
  assert.equal(stripBlock(text, P), text);
});

// ---------- B4 ----------
leg('B4 readBlock returns the body, or null when the pair is absent', () => {
  assert.equal(readBlock('plain text\n', P), null);
  assert.equal(readBlock('', P), null);
  const text = 'x\n' + P.start + '\nthe body\n' + P.end + '\n';
  assert.equal(readBlock(text, P), 'the body');
  const empty = P.start + '\n' + P.end + '\n';
  assert.equal(readBlock(empty, P), '');
});

// ---------- B5 ----------
leg('B5 a sentinel quoted in a code span is not a sentinel', () => {
  const quoted = 'Use `' + P.start + '` to mark the block.\n';
  assert.equal(readBlock(quoted, P), null);
  const out = spliceBlock(quoted, P, 'gen\n');
  assert.ok(out.startsWith(P.start + '\n'), 'a real pair is added at the top');
  assert.ok(out.endsWith(quoted), 'the quoted line is unchanged');
  assert.equal(readBlock(out, P), 'gen\n');
});

leg('B5 a sentinel plus other text on the line is not a sentinel', () => {
  const lines = [
    'note: ' + P.start,
    P.start + ' trailing',
    '  ' + P.start,
    P.end + ' x',
  ].join('\n') + '\n';
  assert.equal(readBlock(lines, P), null);
  assert.equal(stripBlock(lines, P), lines);
  const out = spliceBlock(lines, P, 'gen');
  assert.ok(out.endsWith(lines));
  assert.equal(readBlock(out, P), 'gen');
});

leg('B5 a whole-line sentinel with a trailing CR is a sentinel', () => {
  const text = P.start + '\r\nbody\r\n' + P.end + '\r\n';
  assert.equal(readBlock(text, P), 'body');
});

// ---------- B6 ----------
leg('B6 a start line without an end line throws sentinel_unbalanced', () => {
  const text = 'a\n' + P.start + '\nbody\n';
  throwsUnbalanced(() => spliceBlock(text, P, 'x'));
  throwsUnbalanced(() => stripBlock(text, P));
  throwsUnbalanced(() => readBlock(text, P));
});

leg('B6 an end line without a start line throws sentinel_unbalanced', () => {
  const text = 'a\n' + P.end + '\n';
  throwsUnbalanced(() => spliceBlock(text, P, 'x'));
  throwsUnbalanced(() => stripBlock(text, P));
  throwsUnbalanced(() => readBlock(text, P));
});

leg('B6 two start lines throw sentinel_unbalanced', () => {
  const text = P.start + '\n' + P.start + '\nbody\n' + P.end + '\n';
  throwsUnbalanced(() => spliceBlock(text, P, 'x'));
  throwsUnbalanced(() => stripBlock(text, P));
  throwsUnbalanced(() => readBlock(text, P));
});

leg('B6 two complete pairs throw sentinel_unbalanced', () => {
  const one = P.start + '\na\n' + P.end + '\n';
  const text = one + one;
  throwsUnbalanced(() => spliceBlock(text, P, 'x'));
  throwsUnbalanced(() => readBlock(text, P));
});

leg('B6 an end line before the start line throws sentinel_unbalanced', () => {
  const text = P.end + '\nbody\n' + P.start + '\n';
  throwsUnbalanced(() => spliceBlock(text, P, 'x'));
  throwsUnbalanced(() => stripBlock(text, P));
  throwsUnbalanced(() => readBlock(text, P));
});

// ---------- B7 ----------
leg('B7 HUB_GENERATED and HUB_HAND pairs', () => {
  assert.deepEqual({ ...HUB_GENERATED }, { start: '<!-- mos:hub:generated:start -->', end: '<!-- mos:hub:generated:end -->' });
  assert.deepEqual({ ...HUB_HAND }, { start: '<!-- mos:hub:hand:start -->', end: '<!-- mos:hub:hand:end -->' });
});

leg('B7 ONTOLOGY_GENERATED and ONTOLOGY_HAND pairs', () => {
  assert.deepEqual({ ...ONTOLOGY_GENERATED }, { start: '<!-- mos:ontology:generated:start -->', end: '<!-- mos:ontology:generated:end -->' });
  assert.deepEqual({ ...ONTOLOGY_HAND }, { start: '<!-- mos:ontology:hand:start -->', end: '<!-- mos:ontology:hand:end -->' });
});

leg('B7 the four pairs are frozen', () => {
  for (const pair of [HUB_GENERATED, HUB_HAND, ONTOLOGY_GENERATED, ONTOLOGY_HAND]) {
    assert.ok(Object.isFrozen(pair));
  }
});

leg('B7 metaLine(3, abc) and readMeta', () => {
  assert.equal(metaLine(3, 'abc'), '<!-- mos:hub:meta v=3 fp=abc -->');
  const block = '# Room\n' + metaLine(3, 'abc') + '\nrow\n';
  assert.deepEqual(readMeta(block), { v: '3', fp: 'abc' });
  assert.equal(readMeta('# Room\nno meta here\n'), null);
  assert.equal(readMeta('see `' + metaLine(3, 'abc') + '`\n'), null, 'a quoted meta line is not a meta line');
  assert.equal(readMeta(null), null);
});

console.log('Phase 415-02 sentinel-block: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
