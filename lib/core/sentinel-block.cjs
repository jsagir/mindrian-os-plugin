'use strict';
/*
 * lib/core/sentinel-block.cjs
 *
 * Phase 415 design slice S2 (D-M2, R-M7): one helper that splices, strips and reads a
 * block of raw bytes between a sentinel pair. Owner ruling 3: hand notes live inside
 * AGENTS.md and ONTOLOGY.md between sentinels, and the generator never touches them.
 * The four sentinel pairs and the meta line live here, so lib/core/room-hub.cjs (plan
 * 415-05) and lib/core/scaffold-predicate.cjs (plan 415-04) read one source. This
 * module requires nothing, so it adds no load-time cycle.
 *
 * Why lib/core/feyminto/feynman-blocks.cjs is not reused: it is list-shaped, it appends
 * at the end of a file and it hard-codes the FEYNMAN sentinels. The hub needs a block at
 * the top, raw bytes with no line cap, and four different pairs. That file is not changed.
 *
 * Contract:
 *   - A sentinel matches only as a whole line: the line, with one trailing CR removed,
 *     equals the sentinel string. A sentinel quoted in a code span, indented, or with
 *     other text on the line is not a sentinel.
 *   - The block written is: start line, LF, body bytes, LF, end line. readBlock returns
 *     the bytes between the start line and the end line minus that one separator line
 *     break (CRLF or LF), so the body comes back byte for byte. Limit: a body that ends
 *     in a lone CR loses that CR on read.
 *   - Every byte outside the pair is kept as is. No trim, no line cap.
 *   - A start line without an end line (or the reverse), two start or end lines, an end
 *     line before the start line, or a body that holds a whole-line sentinel of the same
 *     pair throws an Error with code 'sentinel_unbalanced'. Nothing is spliced into a
 *     malformed file; the caller reports and leaves the file alone.
 *
 * Canon Part 8: local text only. No file read, no network, no Brain call.
 */

function makePair(name) {
  return Object.freeze({
    start: '<!-- mos:' + name + ':start -->',
    end: '<!-- mos:' + name + ':end -->',
  });
}

const HUB_GENERATED = makePair('hub:generated');
const HUB_HAND = makePair('hub:hand');
const ONTOLOGY_GENERATED = makePair('ontology:generated');
const ONTOLOGY_HAND = makePair('ontology:hand');

const META_RE = /^<!-- mos:hub:meta v=(\S+) fp=(\S+) -->$/;

function unbalanced(pair, detail) {
  const err = new Error('sentinel_unbalanced: ' + detail + ' (' + pair.start + ')');
  err.code = 'sentinel_unbalanced';
  return err;
}

function checkPair(pair) {
  if (!pair || typeof pair.start !== 'string' || typeof pair.end !== 'string' ||
      !pair.start || !pair.end || pair.start === pair.end ||
      /[\r\n]/.test(pair.start) || /[\r\n]/.test(pair.end)) {
    throw new TypeError('sentinel-block: pair must be {start, end}, two different one-line strings');
  }
}

function checkText(text, what) {
  if (typeof text !== 'string') throw new TypeError('sentinel-block: ' + what + ' must be a string');
}

// Every line of text with its byte offsets. lineStart: first char; contentEnd: the
// index of the LF (or text.length); nextStart: the first char of the next line.
function eachLine(text, fn) {
  let pos = 0;
  const n = text.length;
  while (pos < n) {
    const lf = text.indexOf('\n', pos);
    const contentEnd = lf === -1 ? n : lf;
    const nextStart = lf === -1 ? n : lf + 1;
    let line = text.slice(pos, contentEnd);
    if (line.endsWith('\r')) line = line.slice(0, -1);
    fn(line, pos, nextStart);
    pos = nextStart;
  }
}

// Find the one pair in text. Returns null when no sentinel line of the pair exists.
function locate(text, pair) {
  const starts = [];
  const ends = [];
  eachLine(text, (line, lineStart, nextStart) => {
    if (line === pair.start) starts.push({ lineStart, nextStart });
    else if (line === pair.end) ends.push({ lineStart, nextStart });
  });
  if (starts.length === 0 && ends.length === 0) return null;
  if (starts.length !== 1) throw unbalanced(pair, starts.length === 0 ? 'end line without a start line' : 'more than one start line');
  if (ends.length !== 1) throw unbalanced(pair, ends.length === 0 ? 'start line without an end line' : 'more than one end line');
  if (ends[0].lineStart < starts[0].lineStart) throw unbalanced(pair, 'end line before the start line');
  return {
    startLineStart: starts[0].lineStart,
    bodyStart: starts[0].nextStart,
    endLineStart: ends[0].lineStart,
    afterEnd: ends[0].nextStart,
  };
}

function checkBody(body, pair) {
  if (typeof body !== 'string') throw new TypeError('sentinel-block: body must be a string');
  let hit = false;
  eachLine(body, (line) => { if (line === pair.start || line === pair.end) hit = true; });
  if (hit) throw unbalanced(pair, 'the body holds a whole-line sentinel of the same pair');
}

/**
 * Insert or replace the block of `pair` in `text`.
 * opts.position: 'top' (default) or 'bottom'; used only when the pair is absent.
 * Returns the new text. Throws code sentinel_unbalanced on a malformed pair.
 */
function spliceBlock(text, pair, body, opts) {
  checkText(text, 'text');
  checkPair(pair);
  checkBody(body, pair);
  const loc = locate(text, pair);
  if (loc) {
    return text.slice(0, loc.bodyStart) + body + '\n' + text.slice(loc.endLineStart);
  }
  const block = pair.start + '\n' + body + '\n' + pair.end + '\n';
  const position = opts && opts.position === 'bottom' ? 'bottom' : 'top';
  if (position === 'top') return block + text;
  const sep = text === '' || text.endsWith('\n') ? '' : '\n';
  return text + sep + block;
}

/**
 * Remove the two sentinel lines of `pair` and the body between them.
 * Text without the pair comes back unchanged.
 */
function stripBlock(text, pair) {
  checkText(text, 'text');
  checkPair(pair);
  const loc = locate(text, pair);
  if (!loc) return text;
  return text.slice(0, loc.startLineStart) + text.slice(loc.afterEnd);
}

/**
 * The body between the sentinel lines of `pair`, or null when the pair is absent.
 */
function readBlock(text, pair) {
  checkText(text, 'text');
  checkPair(pair);
  const loc = locate(text, pair);
  if (!loc) return null;
  const raw = text.slice(loc.bodyStart, loc.endLineStart);
  if (raw.endsWith('\r\n')) return raw.slice(0, -2);
  if (raw.endsWith('\n')) return raw.slice(0, -1);
  return raw;
}

/** The meta comment line that sits inside a generated block. */
function metaLine(gen, fp) {
  return '<!-- mos:hub:meta v=' + String(gen) + ' fp=' + String(fp) + ' -->';
}

/** {v, fp} from the first whole-line meta comment in blockText, or null. */
function readMeta(blockText) {
  if (typeof blockText !== 'string') return null;
  let found = null;
  eachLine(blockText, (line) => {
    if (found) return;
    const m = META_RE.exec(line);
    if (m) found = { v: m[1], fp: m[2] };
  });
  return found;
}

module.exports = {
  spliceBlock,
  stripBlock,
  readBlock,
  HUB_GENERATED,
  HUB_HAND,
  ONTOLOGY_GENERATED,
  ONTOLOGY_HAND,
  metaLine,
  readMeta,
};
