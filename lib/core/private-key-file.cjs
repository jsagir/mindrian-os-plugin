'use strict';

/**
 * lib/core/private-key-file.cjs -- Phase 367 plan 04 (design section 6, "Key").
 *
 * One home for the guards that read and create a private key file of this user:
 *   readPrivateFileUtf8(file)   lstat (refuse a symbolic link and a non-file), open with
 *                               O_RDONLY | O_NOFOLLOW, fstat, owner uid equals this process uid,
 *                               no group or other mode bits (the two mode checks are skipped on
 *                               win32), read utf8 and trim. Returns the text, or null on any refusal.
 *   createPrivateFileOnce(file, text)
 *                               mkdir the folder 0700, write a temp file (flag wx, mode 0600), link it
 *                               to the final name, unlink the temp. EEXIST from the link means another
 *                               writer won: {ok: true, created: false}. Success: {ok: true, created:
 *                               true}. Any other error: {ok: false, error: <code>}.
 *
 * Users: lib/mcp/answer-route.cjs readControlToken (the shell control token) and the card-answer
 * hook, runner and doctor of Phase 367 (the card key ~/.mindrian/card-key).
 *
 * Node built-ins only (no lib require, no network). Nothing here logs, stores or returns the text
 * except to the caller. Canon Part 8: no Brain call. Hyphens only. CJS.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

function readPrivateFileUtf8(file) {
  let fd = null;
  try {
    const lst = fs.lstatSync(file);
    if (lst.isSymbolicLink() || !lst.isFile()) return null;
    fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
    const st = fs.fstatSync(fd);
    if (typeof process.getuid === 'function' && st.uid !== process.getuid()) return null;
    if (process.platform !== 'win32' && (st.mode & 0o077) !== 0) return null;
    const text = fs.readFileSync(fd, 'utf8').trim();
    return text || null;
  } catch (_e) {
    return null;
  } finally {
    if (fd !== null) {
      try { fs.closeSync(fd); } catch (_e) { /* ignore */ }
    }
  }
}

function createPrivateFileOnce(file, text) {
  let temp = null;
  try {
    const dir = path.dirname(file);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    temp = file + '.' + process.pid + '.' + crypto.randomBytes(6).toString('hex') + '.tmp';
    fs.writeFileSync(temp, String(text), { flag: 'wx', mode: 0o600 });
    try {
      fs.linkSync(temp, file);
    } catch (e) {
      if (e && e.code === 'EEXIST') return { ok: true, created: false };
      return { ok: false, error: (e && e.code) || 'ERROR' };
    }
    return { ok: true, created: true };
  } catch (e) {
    return { ok: false, error: (e && e.code) || 'ERROR' };
  } finally {
    if (temp !== null) {
      try { fs.unlinkSync(temp); } catch (_e) { /* ignore */ }
    }
  }
}

module.exports = { readPrivateFileUtf8, createPrivateFileOnce };
