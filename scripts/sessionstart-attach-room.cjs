#!/usr/bin/env node
'use strict';
// Phase 416: gives a starting session its room before anything reads it.
//   1. linkSessionStart: the window has a new session id; after /clear the room goes along.
//   2. bindFolderRoom: a session with no binding that starts in a listed room folder gets that room.
// Callers: scripts/session-start and scripts/sessionstart-coordinator.cjs (hooks may run at the same time; both calls
// are safe to repeat). As a program it is the whole SessionStart hook for source "resume": it records the id of the
// resumed talk and prints nothing. A resumed talk keeps its own room, so the folder step is left out there.
// Local files only, no network. Never throws, always exits 0. No em or en dashes.

const path = require('node:path');
const LIB = path.join(__dirname, '..', 'lib', 'core');

function attachSessionRoom(opts) {
  try {
    const o = opts || {};
    require(path.join(LIB, 'session-binding.cjs')).linkSessionStart({
      sessionId: o.sessionId, source: o.source, hostPid: process.env.CLAUDE_PID });
    if (o.source === 'resume') return;
    require(path.join(LIB, 'session-room-truth.cjs')).bindFolderRoom({
      sessionId: o.sessionId, cwd: o.cwd || process.cwd() });
  } catch (_e) { /* the session stays as it was */ }
}

function main() {
  let buf = '';
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    try {
      const ev = JSON.parse(buf || '{}') || {};
      attachSessionRoom({ sessionId: ev.session_id, source: ev.source, cwd: ev.cwd });
    } catch (_e) { /* nothing to record */ }
    process.exit(0);
  };
  if (process.stdin.isTTY) return finish();
  setTimeout(finish, 1500);
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (d) => { buf += d; });
  process.stdin.on('end', finish);
  process.stdin.on('error', finish);
  return undefined;
}

module.exports = { attachSessionRoom };

if (require.main === module) main();
