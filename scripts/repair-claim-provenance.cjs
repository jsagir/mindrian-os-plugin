#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-k2m (handoff item 4, existing rooms): the claim provenance repair command.
 *
 * Usage: node scripts/repair-claim-provenance.cjs <room-dir> [<room-dir> ...] [--apply] [--json]
 *
 * A dry run by default: it opens room.db read-only and lists, per room, each claim it would link to its source
 * (claim id, target id, via, basis) and each claim it cannot resolve, grouped by a typed reason with the remedy.
 * --apply writes exactly those links, in one write unit per room, through lib/core/claim-provenance-repair.cjs.
 * --json prints { rooms: [{ room, ok, reason?, plan | apply }] }.
 *
 * Owner rule (SQLite graph mending, 2026-12-02): dry run by default, fail closed, edges only, one atomic unit per
 * room, idempotent. A folder with no .mindrian/room.db is refused (room_db_missing) and never gets one. One
 * room's failure never stops the next room.
 *
 * Canon Part 8: local only; the report prints ids and reasons, never claim text.
 * Canon Part 9: edges only; no node changes and no claim is promoted.
 *
 * Exit 0 when every room succeeds (and every apply recheck shows 0 left to link), 1 when a room fails, 2 on a
 * usage error. No em or en dashes.
 */

const path = require('node:path');
const navigation = require('../lib/core/navigation.cjs');
const roomRoot = require('../lib/core/room-root.cjs');
const repair = require('../lib/core/claim-provenance-repair.cjs');

const USAGE = 'usage: node scripts/repair-claim-provenance.cjs <room-dir> [<room-dir> ...] [--apply] [--json]';
const MAX_SHOWN = 20;

function parseArgs(argv) {
  const out = { rooms: [], apply: false, json: false, error: null };
  for (const a of argv) {
    switch (a) {
      case '--apply':
        out.apply = true;
        break;
      case '--json':
        out.json = true;
        break;
      case '-h':
      case '--help':
        out.error = 'help';
        break;
      default:
        if (a.indexOf('-') === 0) out.error = 'unknown flag: ' + a;
        else out.rooms.push(a);
    }
  }
  if (!out.error && out.rooms.length === 0) out.error = 'no room folder given';
  return out;
}

function repairRoom(dir, apply) {
  const room = path.resolve(dir);
  if (!roomRoot.roomDbPresent(room)) return { room: room, ok: false, reason: 'room_db_missing' };
  if (!apply) {
    const db = navigation.openRoomDbReadOnlyForCaller(room);
    if (!db) return { room: room, ok: false, reason: 'room_db_unreadable' };
    try {
      const plan = repair.planRoomRepair(db, room);
      if (!plan.ok) return { room: room, ok: false, reason: plan.reason };
      return { room: room, ok: true, plan: plan };
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }
  const sink = [];
  const db = navigation.openRoomDbForCaller(room, { reasonSink: sink });
  if (!db) return { room: room, ok: false, reason: sink[0] || 'room_db_open_failed' };
  try {
    const plan = repair.planRoomRepair(db, room);
    const res = repair.applyRoomRepair(db, room);
    if (!res.ok) {
      const out = { room: room, ok: false, reason: res.reason };
      if (res.retryable) out.retryable = true;
      if (res.claim_id) out.claim_id = res.claim_id;
      if (res.detail) out.detail = res.detail;
      return out;
    }
    return { room: room, ok: true, apply: res, plan: plan.ok ? plan : null };
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
}

function linkLine(l) {
  return '  ' + l.claim_id + ' -> ' + l.target_id + ' (via ' + l.via + ', basis ' + l.basis + ')';
}

function printList(lines, all) {
  lines.slice(0, MAX_SHOWN).forEach((l) => console.log(l));
  if (all > MAX_SHOWN) console.log('  and ' + (all - MAX_SHOWN) + ' more (use --json)');
}

function printUnresolved(unresolved) {
  console.log('Cannot resolve: ' + unresolved.length);
  const groups = new Map();
  for (const u of unresolved) {
    if (!groups.has(u.reason)) groups.set(u.reason, []);
    groups.get(u.reason).push(u);
  }
  for (const [reason, items] of groups) {
    // Name the one meeting or artifact in the sentence when the whole group shares it.
    const mids = new Set(items.map((i) => i.meeting_id || ''));
    const aids = new Set(items.map((i) => i.artifact_id || ''));
    const sample = (mids.size === 1 && aids.size === 1) ? items[0] : {};
    console.log('  ' + reason + ' (' + items.length + '): ' + repair.reasonText(reason, sample));
    const lines = items.map((i) => '    ' + i.claim_id
      + (i.meeting_id ? ' (meeting ' + i.meeting_id + ')' : '')
      + (i.artifact_id ? ' (artifact ' + i.artifact_id + ')' : ''));
    lines.slice(0, MAX_SHOWN).forEach((l) => console.log(l));
    if (items.length > MAX_SHOWN) console.log('    and ' + (items.length - MAX_SHOWN) + ' more (use --json)');
  }
}

function printRoom(r, apply) {
  console.log('Room: ' + r.room);
  console.log('Mode: ' + (apply ? 'apply' : 'dry run'));
  if (!r.ok) {
    console.log('Failed: ' + r.reason + (r.retryable ? ' (retryable)' : '') + (r.claim_id ? ' at ' + r.claim_id : '')
      + (r.detail ? ' (' + r.detail + ')' : '') + '. Nothing was written.');
    return;
  }
  const plan = r.plan;
  if (plan) {
    console.log('Claims checked: ' + plan.claims_checked);
    console.log('Already linked: ' + plan.already_linked);
  }
  if (!apply) {
    console.log('Would link: ' + plan.linkable.length);
    printList(plan.linkable.map(linkLine), plan.linkable.length);
  } else {
    console.log('Wrote: ' + r.apply.linked);
    printList(r.apply.links.map(linkLine), r.apply.links.length);
  }
  if (plan) {
    console.log('Other provenance: ' + plan.other_provenance);
    // Quick 261211-m7q (D17): the room birth claim has no source by design; it is counted, not a failure.
    console.log('Room birth claims (no source by design): ' + (Array.isArray(plan.room_birth) ? plan.room_birth.length : 0));
    printUnresolved(plan.unresolved);
  }
  if (!apply) {
    console.log('Dry run: nothing written.');
    console.log('Run again with --apply to write ' + plan.linkable.length + ' link(s).');
  } else {
    const rc = r.apply.recheck;
    console.log('Wrote ' + r.apply.linked + ' link(s) in one transaction. Recheck: ' + rc.linkable + ' left to link, '
      + rc.unresolved + ' cannot be resolved.');
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.error) {
    if (args.error !== 'help') console.error(args.error);
    console.error(USAGE);
    process.exit(args.error === 'help' ? 0 : 2);
  }
  const results = [];
  for (const dir of args.rooms) {
    let r;
    try {
      r = repairRoom(dir, args.apply);
    } catch (e) {
      r = { room: path.resolve(dir), ok: false, reason: 'repair_failed', detail: String((e && e.message) || e).slice(0, 80) };
    }
    results.push(r);
  }
  if (args.json) {
    console.log(JSON.stringify({ rooms: results }, null, 2));
  } else {
    results.forEach((r, i) => {
      if (i > 0) console.log('');
      printRoom(r, args.apply);
    });
  }
  const allOk = results.every((r) => r.ok && (!args.apply || (r.apply && r.apply.recheck.linkable === 0)));
  process.exit(allOk ? 0 : 1);
}

main();
