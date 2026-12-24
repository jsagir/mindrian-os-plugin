'use strict';
/**
 * lib/core/safe-slice.cjs (quick 261224-bkw)
 *
 * Cut a text at whole characters.
 *
 * Why this module exists (Canon Part 7, reuse before build): the helper already existed as a private function
 * of the session context module (lib/core/session-context-envelope.cjs). It was moved here unchanged, so that
 * low-level modules can share it without loading that module. This file loads nothing.
 */

// Do not end a cut between the two halves of a surrogate pair.
function safeSliceEnd(text, end) {
  let e = Math.max(0, Math.min(end, text.length));
  if (e > 0 && e < text.length) {
    const c = text.charCodeAt(e - 1);
    if (c >= 0xd800 && c <= 0xdbff) e -= 1;
  }
  return e;
}

// The first max characters of the text, or one less when the cut would split a pair.
function safeSlice(text, max) {
  return text.slice(0, safeSliceEnd(text, max));
}

module.exports = { safeSliceEnd, safeSlice };
