#!/usr/bin/env node
'use strict';

/*
 * Spike 012 (Phase 367 S1): the stand-in child.
 *
 *   node stand-in-child.cjs <statusFile> <holdMs>
 *
 * Writes {schema: 1, state: 'running', pid, started_at} by temp file plus
 * rename, sleeps holdMs, then writes {schema: 1, state: 'complete', pid,
 * started_at, last_run_at} the same way and exits 0. The status file has the
 * same name and the same state words as the real runner
 * (scripts/graph-catchup.cjs writes <room>/.mindrian/graph-catchup.json).
 *
 * Survival depends on the spawn options and on how the host ends the
 * server's process tree, not on the child's code (plan 367-07 facts).
 * No room.db, no lib/core module, no network, no Brain (Canon Part 8).
 */

const fs = require('node:fs');
const path = require('node:path');

function writeAtomic(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + '\n');
  fs.renameSync(tmp, file);
}

function main() {
  const file = process.argv[2];
  const holdMs = Number(process.argv[3]);
  if (!file) { process.exitCode = 2; return; }
  const hold = Number.isFinite(holdMs) && holdMs >= 0 ? Math.min(holdMs, 60000) : 5000;
  const startedAt = new Date().toISOString();
  writeAtomic(file, { schema: 1, state: 'running', pid: process.pid, started_at: startedAt });
  setTimeout(() => {
    writeAtomic(file, {
      schema: 1,
      state: 'complete',
      pid: process.pid,
      started_at: startedAt,
      last_run_at: new Date().toISOString(),
    });
    process.exit(0);
  }, hold);
}

try { main(); } catch (_e) { process.exitCode = 1; }
