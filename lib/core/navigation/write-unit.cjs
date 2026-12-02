'use strict';
/*
 * Quick 261202-ijz -- write-unit: the fail-closed, atomic, nest-safe write unit for room.db.
 *
 * The SQLite graph mending rule (navigator, 2026-12-02):
 *   1. Fail closed. If a transaction cannot open (busy or locked), never run the writes outside it.
 *      Retry a bounded number of times, then raise an error.
 *   2. Open write transactions with BEGIN IMMEDIATE. (The busy timeout lives on the connection:
 *      lib/core/room-db.cjs sets it on the same construction that turns foreign keys on.)
 *   3. Keep every multi-row change in one atomic unit. Use a savepoint when a transaction is already open.
 *
 * Why this file exists: writeClaimNode used to set owns = false when BEGIN IMMEDIATE failed and run its writes
 * outside a transaction, and it used no savepoint inside a caller transaction. Both paths could leave a claim
 * family with two current rows. The birth STEP 2 transaction needed the same bounded retry.
 *
 * Why withRoomTx (room-change-log.cjs) is not reused: when a transaction is open it runs its function with no
 * savepoint, and it has no bounded retry. Changing it would change every withRoomTx caller.
 *
 * Worst-case wait: BEGIN_MAX_ATTEMPTS times the connection busy timeout, plus the backoff of 75 ms
 * (3 x 5000 + 75 = 15075 ms for a default 5000 ms handle). A hook process is capped by hook-busy-cap.cjs:
 * its handle waits at most HOOK_BUSY_MS, and after the first trip it does not wait at all. On exhaustion this
 * module calls noteBusy() so the cap trips.
 *
 * Canon Part 8: an error carries scalars only (attempts, errcode, a fixed message). No SQL text, no row content.
 * This module is an allow-listed navigation submodule: it takes a caller-owned handle and NEVER requires
 * node:sqlite. Its only require is hook-busy-cap.cjs, which has zero requires.
 *
 * NO em-dashes anywhere in this file (CLAUDE.md HARD RULE).
 */

const hookBusyCap = require('../hook-busy-cap.cjs');

const BEGIN_MAX_ATTEMPTS = 3;
// The wait before attempt 2 and before attempt 3.
const BEGIN_BACKOFF_MS = Object.freeze([25, 50]);

// The one busy test of the plugin (Canon Part 7): re-exported, not rebuilt.
const isBusyError = hookBusyCap.isBusyError;

// Constant savepoint names only. The name is spliced into SQL, so it must match this shape.
const UNIT_NAME_RE = /^[a-z][a-z0-9_]{0,40}$/;

class WriteUnitBusyError extends Error {
  constructor(attempts, cause) {
    super('write lock not acquired after ' + attempts + ' attempts: database is locked');
    this.name = 'WriteUnitBusyError';
    this.code = 'EWRITEUNITBUSY';
    // Copied from the last SQLite cause so isBusyError(this) is true by its primary result code.
    this.errcode = (cause && typeof cause.errcode === 'number') ? cause.errcode : 5;
    this.attempts = attempts;
  }
}

// Synchronous sleep. Same Atomics.wait idiom as lib/core/write-lock.cjs sleepSync. Callers are sync code paths
// with no event loop to yield to.
function sleepSync(ms) {
  if (ms <= 0) return;
  try {
    const view = new Int32Array(new SharedArrayBuffer(4));
    Atomics.wait(view, 0, 0, ms);
  } catch (_e) {
    const deadline = Date.now() + ms;
    while (Date.now() < deadline) { /* busy wait */ }
  }
}

// BEGIN IMMEDIATE with a bounded retry on a busy or locked result. Returns { attempts }.
// A non-busy error is rethrown at once, unchanged. After the last busy attempt: noteBusy(), then
// WriteUnitBusyError. Nesting goes through openWriteUnit, never through this function.
function beginImmediateWithRetry(db) {
  if (db.isTransaction === true) {
    throw new Error('beginImmediateWithRetry: a transaction is already open (use openWriteUnit)');
  }
  let last = null;
  for (let attempt = 1; attempt <= BEGIN_MAX_ATTEMPTS; attempt += 1) {
    try {
      db.exec('BEGIN IMMEDIATE');
      return { attempts: attempt };
    } catch (e) {
      if (!isBusyError(e)) throw e;
      last = e;
      if (attempt < BEGIN_MAX_ATTEMPTS) sleepSync(BEGIN_BACKOFF_MS[attempt - 1]);
    }
  }
  hookBusyCap.noteBusy();
  throw new WriteUnitBusyError(BEGIN_MAX_ATTEMPTS, last);
}

// Open one atomic unit: a SAVEPOINT when the caller already holds a transaction, else BEGIN IMMEDIATE.
function openWriteUnit(db, name) {
  if (typeof name !== 'string' || !UNIT_NAME_RE.test(name)) {
    throw new TypeError('openWriteUnit: name must match ' + String(UNIT_NAME_RE));
  }
  if (db.isTransaction === true) {
    db.exec('SAVEPOINT ' + name);
    return { kind: 'savepoint', name: name, attempts: 0 };
  }
  const begun = beginImmediateWithRetry(db);
  return { kind: 'transaction', name: name, attempts: begun.attempts };
}

function commitWriteUnit(db, unit) {
  if (unit.kind === 'savepoint') db.exec('RELEASE ' + unit.name);
  else db.exec('COMMIT');
}

// Never throws. A savepoint rolls back to its mark and then releases it, each in its own try, so the caller
// transaction stays open. A transaction rolls back only when one is open.
function abortWriteUnit(db, unit) {
  if (unit.kind === 'savepoint') {
    try { db.exec('ROLLBACK TO ' + unit.name); } catch (_e) { /* nothing to roll back */ }
    try { db.exec('RELEASE ' + unit.name); } catch (_e) { /* already released */ }
    return;
  }
  try {
    if (db.isTransaction === true) db.exec('ROLLBACK');
  } catch (_e) { /* the transaction is already gone */ }
}

function asWriteUnitBusyError(err, attempts) {
  if (err instanceof WriteUnitBusyError || (err && err.name === 'WriteUnitBusyError')) return err;
  return new WriteUnitBusyError(typeof attempts === 'number' ? attempts : 0, err);
}

module.exports = {
  beginImmediateWithRetry, openWriteUnit, commitWriteUnit, abortWriteUnit, asWriteUnitBusyError,
  isBusyError, WriteUnitBusyError, BEGIN_MAX_ATTEMPTS, BEGIN_BACKOFF_MS,
};
