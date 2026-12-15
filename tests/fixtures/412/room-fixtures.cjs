'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 05: room folder fixtures for the room predicate
 * (roomEligibility in lib/core/brain-shape-packet.cjs). Plans 11 and 14
 * reuse makeRoom.
 *
 * The rooms are synthetic test folders. They hold no user text.
 */

const fs = require('node:fs');
const path = require('node:path');

let _seq = 0;

/**
 * makeRoom(baseDir, {state, name}) -> absolute path of a new room folder.
 *
 * Creates baseDir/<name> with a ROOM.md identity file. When opts.state is a
 * string, also writes STATE.md with exactly that text. When opts.state is
 * not a string, the room has no STATE.md. opts.name is optional; the default
 * is a unique name in this process.
 */
function makeRoom(baseDir, opts) {
  const o = opts || {};
  _seq += 1;
  const name = typeof o.name === 'string' && o.name.length > 0 ? o.name : 'room-412-' + process.pid + '-' + _seq;
  const dir = path.join(baseDir, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'ROOM.md'), '# ' + name + '\n\nTest room for phase 412.\n');
  if (typeof o.state === 'string') {
    fs.writeFileSync(path.join(dir, 'STATE.md'), o.state);
  }
  return dir;
}

/** A STATE.md text with one frontmatter block of the given lines. */
function stateWith(lines) {
  return '---\n' + lines.join('\n') + '\n---\n\n# State\n';
}

module.exports = { makeRoom, stateWith };
