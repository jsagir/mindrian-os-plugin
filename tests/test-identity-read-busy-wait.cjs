#!/usr/bin/env node
'use strict';
/*
 * Regression: the room-identity read waits a bounded time for a lock held a moment ago.
 *
 * Found 2026-12-02 while integrating the Phase 367 background catch-up: room_bind right after a write was refused
 * with "room.db is in use by another process" (tests/test-startup-flows.cjs flaked) because the read-only opener
 * sets no busy timeout. The opener now sets PRAGMA busy_timeout (READ_ONLY_BUSY_MS), capped in hook processes.
 *
 * Arms:
 *   A1 a writer holds an exclusive lock for ~600 ms; the read waits and does NOT answer room_db_unreadable.
 *   A2 the wait is bounded: a lock held far longer than the wait still ends in room_db_unreadable.
 *   A3 the shared read-only opener (navigation.openRoomDbReadOnlyForCaller) itself waits, so every caller gets it.
 *
 * Node built-ins only. CJS. No framework.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const { readRoomIdentity } = require(path.join(ROOT, 'lib/core/navigation/room-identity.cjs'));

let failed = 0;
function check(name, fn) {
  return Promise.resolve().then(fn).then(
    () => console.log('  ok   ' + name),
    (e) => { failed++; console.log('  FAIL ' + name + '\n       ' + String((e && e.message) || e).split('\n')[0]); });
}

function makeRoom() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'identity-busy-'));
  fs.mkdirSync(path.join(dir, '.mindrian'));
  const dbPath = path.join(dir, '.mindrian', 'room.db');
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(dbPath); // rollback-journal mode: a reader is blocked by an exclusive writer
  db.exec('CREATE TABLE identity (key TEXT PRIMARY KEY, value TEXT); CREATE TABLE nodes (id TEXT PRIMARY KEY);');
  db.close();
  return { dir, dbPath };
}

// A child process that takes an exclusive lock, prints READY, holds it for holdMs, then releases it.
function holdLock(dbPath, holdMs) {
  const src = "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(process.argv[1]);" +
    "db.exec('BEGIN EXCLUSIVE');console.log('READY');setTimeout(()=>{db.exec('COMMIT');db.close();process.exit(0)},Number(process.argv[2]));";
  const child = spawn(process.execPath, ['-e', src, dbPath, String(holdMs)], { stdio: ['ignore', 'pipe', 'ignore'] });
  return new Promise((resolve, reject) => {
    child.stdout.once('data', () => resolve(child));
    child.once('error', reject);
  });
}

(async () => {
  console.log('identity-read-busy-wait');

  await check('A1 a short lock is waited out, not reported as an unreadable room.db', async () => {
    const { dir, dbPath } = makeRoom();
    const child = await holdLock(dbPath, 600);
    const t0 = Date.now();
    const res = readRoomIdentity(dir, { door: 'in_place', checkRegistry: false });
    const waited = Date.now() - t0;
    child.kill();
    if (res.reason === 'room_db_unreadable') throw new Error('refused as unreadable after ' + waited + ' ms: ' + res.detail);
    if (waited < 300) throw new Error('returned in ' + waited + ' ms, so the lock was not held during the read');
  });

  await check('A2 the wait is bounded: a lock held well past the wait still refuses', async () => {
    const { dir, dbPath } = makeRoom();
    const child = await holdLock(dbPath, 6000);
    const t0 = Date.now();
    const res = readRoomIdentity(dir, { door: 'in_place', checkRegistry: false });
    const waited = Date.now() - t0;
    child.kill();
    if (res.reason !== 'room_db_unreadable') throw new Error('expected room_db_unreadable, got ' + res.reason);
    if (waited > 4500) throw new Error('waited ' + waited + ' ms, longer than the bound');
  });

  await check('A3 the shared read-only opener waits out a short lock and then reads', async () => {
    const { dir, dbPath } = makeRoom();
    const child = await holdLock(dbPath, 600);
    const nav = require(path.join(ROOT, 'lib/core/navigation.cjs'));
    const t0 = Date.now();
    const ro = nav.openRoomDbReadOnlyForCaller(dir);
    if (!ro) throw new Error('the opener returned no handle');
    try {
      ro.prepare('SELECT count(*) AS n FROM identity').get();
    } finally { try { ro.close(); } catch (_e) { /* best effort */ } child.kill(); }
    if (Date.now() - t0 < 300) throw new Error('read in ' + (Date.now() - t0) + ' ms, so the lock was not held');
  });

  console.log('identity-read-busy-wait: ' + (failed ? failed + ' FAILED' : 'all passed'));
  process.exit(failed ? 1 : 0);
})();
