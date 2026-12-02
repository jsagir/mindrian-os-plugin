'use strict';
/*
 * lib/core/doctor/graph-catchup-health-module.cjs -- Phase 367 plan 10, Task 3.
 *
 * WHAT check() DOES: the warn rule of design section 7. It warns when a room's
 * last graph catch-up run failed or died (catchup_state 3 failed, 5 the
 * status file says running but the runner process is gone), or when a card
 * answer has waited in the room's card spool for more than 24 hours. Else ok.
 *
 * WHY A SEPARATE MODULE: room-graph-integrity-module.cjs reports the same
 * numbers but is pinned never-warn (Phase 343, SEED-074: counts only, no claim
 * in either direction). The owner chose "New small check (Rec.)" on
 * 2026-11-27 (367-OWNER-RULINGS-2026-11-27.md ruling 3): this module carries
 * the warn, and room-graph-integrity keeps its contract. The numbers come from
 * room-graph-integrity's exported measureCatchup, so the two modules cannot
 * disagree about a room.
 *
 * Scope: the active room by default, every registered room under
 * --cascade-rooms (ctx.flags.cascadeRooms), the room-graph-integrity rule.
 *
 * Contract: check(ctx) -> { status: 'ok'|'warn'|'skip', detail, scope, rooms }.
 * The payload holds room names and integers only (T-343-02). Read-only: a
 * status file read, a lock read and file stats; it opens no room.db (the warn
 * fields need none). There is no fix. Canon Part 8: no network, no Brain.
 * Hyphens only. CJS.
 */

const { readRegistry } = require('./shared.cjs');
const integrity = require('./room-graph-integrity-module.cjs');

const CARD_WAIT_WARN_S = 24 * 60 * 60;
const STATE_FAILED = 3;
const STATE_RUN_PID_DEAD = 5;

function plural(n, one, many) {
  return n + ' ' + (n === 1 ? one : many);
}

/**
 * check(ctx) -- warn on a failed or dead catch-up run, or a card answer older
 * than 24 h. Never throws for one room.
 *
 * @param {object} ctx - { flags: { cascadeRooms?: boolean } }
 */
function check(ctx) {
  const c = ctx || {};
  const cascade = !!(c.flags && c.flags.cascadeRooms);
  const scope = cascade ? 'fleet' : 'active-room';

  const reg = readRegistry();
  if (!reg) {
    return { status: 'skip', detail: 'no room registry, so no room to check for graph catch-up runs', scope, rooms: [] };
  }
  const roomsHome = reg.roomsHome;
  const registeredRooms = (reg.registry && reg.registry.rooms) || {};
  const activeName = (reg.registry && reg.registry.active) || null;

  let names;
  if (cascade) {
    names = Object.keys(registeredRooms);
  } else if (activeName && registeredRooms[activeName]) {
    names = [activeName];
  } else {
    return { status: 'skip', detail: 'no active room in the registry, so no room to check for graph catch-up runs', scope, rooms: [] };
  }

  const rooms = [];
  let runProblems = 0;
  let oldCards = 0;
  for (const name of names) {
    try {
      const roomPath = integrity.resolveRoomPath(roomsHome, registeredRooms[name]);
      if (!roomPath) continue;
      const m = integrity.measureCatchup(roomPath, null);
      const runProblem = m.catchup_state === STATE_FAILED || m.catchup_state === STATE_RUN_PID_DEAD;
      const oldCard = typeof m.card_ledger_oldest_age_s === 'number' && m.card_ledger_oldest_age_s > CARD_WAIT_WARN_S;
      if (runProblem) runProblems += 1;
      if (oldCard) oldCards += 1;
      rooms.push({
        room: name,
        catchup_state: m.catchup_state,
        catchup_age_s: m.catchup_age_s,
        card_ledger_pending: m.card_ledger_pending,
        card_ledger_oldest_age_s: m.card_ledger_oldest_age_s,
      });
    } catch (_e) {
      rooms.push({ room: name, catchup_state: null, catchup_age_s: null, card_ledger_pending: null, card_ledger_oldest_age_s: null });
    }
  }

  const detail = plural(runProblems, 'room', 'rooms') + ' with a failed or dead graph catch-up run, '
    + plural(oldCards, 'room', 'rooms') + ' with a card answer older than 24 h ('
    + plural(rooms.length, 'room', 'rooms') + ' checked, ' + scope + ')';
  return {
    status: runProblems > 0 || oldCards > 0 ? 'warn' : 'ok',
    detail,
    scope,
    rooms,
  };
}

module.exports = { check };
