'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 * Phase 407 plan 02 -- the door foundations (design 407-DESIGN.md revision 5,
 * section 0 "Forged anchors", section 4.3, tasks T2, T3 and T4).
 *
 * Legs:
 *   E1..E3 (T2) the two door event types are accepted; an unknown type is refused.
 *   R1..R5 (T3) the public memory_event tool refuses the reserved dedupe prefixes
 *               on both input routes; other keys are unchanged.
 *   D1..D6 (T4) readDoorEvent finds a row by event type and dedupe key, with no
 *               time window; a same-key row of another type is never found.
 *
 * Plain node:assert/strict, zero deps, a temp room under os.tmpdir().
 * Hyphens only. Exit 0 all ok, 1 any not ok.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos407-02-'));
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
process.env.MINDRIAN_BRAIN_TIMEOUT_MS = '500';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_TEST_MODE;
process.chdir(TMP);

const REPO = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const roomDbMod = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));

const ROOM = path.join(process.env.MINDRIAN_ROOMS_HOME, 'door-room');
fs.mkdirSync(ROOM, { recursive: true });
roomDbMod.closeRoomDb(roomDbMod.openRoomDb(ROOM));

let passed = 0;
let failed = 0;
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('ok - ' + name);
  } catch (err) {
    failed += 1;
    console.log('not ok - ' + name + ' (' + String(err && err.message ? err.message : err).split('\n')[0] + ')');
  }
}

function withDb(fn) {
  const db = navigation.openRoomDbForCaller(ROOM);
  assert.ok(db, 'room.db opens');
  try {
    return fn(db);
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
}

async function withDbAsync(fn) {
  const db = navigation.openRoomDbForCaller(ROOM);
  assert.ok(db, 'room.db opens');
  try {
    return await fn(db);
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
}

function propsOf(db, eventId) {
  const row = db.prepare('SELECT properties FROM nodes WHERE id = ?').get(eventId);
  assert.ok(row, 'row ' + eventId + ' exists');
  return JSON.parse(row.properties);
}

async function main() {
  // ---------------------------------------------------------------- T2
  await leg('E1 decision_audit_requested is accepted and stored with its event_type', () => withDb((db) => {
    const r = navigation.logMemoryEvent(db, 'decision_audit_requested', {
      run_id: 'dar_0000000000000001',
      dedupe_key: 'decision_audit:dar_0000000000000001',
    });
    assert.equal(r.ok, true, JSON.stringify(r));
    const props = propsOf(db, r.eventId);
    assert.equal(props.event_type, 'decision_audit_requested');
    assert.equal(props.run_id, 'dar_0000000000000001');
  }));

  await leg('E2 decision_audit_override is accepted', () => withDb((db) => {
    const r = navigation.logMemoryEvent(db, 'decision_audit_override', {
      commit_id: 'cmt_0000000000000001',
      commit_verb: 'pursue',
      answered_via: 'mcp_relayed',
      dedupe_key: 'decision_audit_override:cmt_0000000000000001',
    });
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.equal(propsOf(db, r.eventId).event_type, 'decision_audit_override');
  }));

  await leg('E3 an unknown event type is still refused with invalid_event_type', () => withDb((db) => {
    const r = navigation.logMemoryEvent(db, 'decision_audit_unknown', {});
    assert.equal(r.ok, false);
    assert.equal(r.reason, 'invalid_event_type');
  }));

  // ---------------------------------------------------------------- T3
  const graphTools = require(path.join(REPO, 'lib', 'mcp', 'tools', 'graph.cjs'));
  const countEvents = (db) => db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE type = 'memory_event'").get().n;
  const reservedBefore = withDb(countEvents);

  await leg('R1 memory_event refuses dedupeKey gate_answer: with reserved_dedupe_key and writes no row', () => withDbAsync(async (db) => {
    const n0 = countEvents(db);
    const r = await graphTools.memoryEvent(db, { label: 'x', dedupeKey: 'gate_answer:g1' });
    assert.equal(r.ok, false, JSON.stringify(r));
    assert.equal(r.reason, 'reserved_dedupe_key');
    assert.equal(r.prefix, 'gate_answer:');
    assert.equal(countEvents(db), n0);
  }));

  await leg('R2 memory_event refuses dedupeKey decision_audit: and decision_audit_override:', () => withDbAsync(async (db) => {
    const n0 = countEvents(db);
    const a = await graphTools.memoryEvent(db, { label: 'x', dedupeKey: 'decision_audit:dar_0000000000000001' });
    assert.equal(a.ok, false, JSON.stringify(a));
    assert.equal(a.reason, 'reserved_dedupe_key');
    assert.equal(a.prefix, 'decision_audit:');
    const b = await graphTools.memoryEvent(db, { label: 'x', dedupeKey: 'decision_audit_override:cmt_0000000000000001' });
    assert.equal(b.ok, false, JSON.stringify(b));
    assert.equal(b.reason, 'reserved_dedupe_key');
    assert.equal(b.prefix, 'decision_audit_override:');
    assert.equal(countEvents(db), n0);
  }));

  await leg('R3 memory_event refuses a reserved key that arrives inside payload.dedupe_key', () => withDbAsync(async (db) => {
    const n0 = countEvents(db);
    const r = await graphTools.memoryEvent(db, { label: 'x', payload: { dedupe_key: 'gate_answer:g1' } });
    assert.equal(r.ok, false, JSON.stringify(r));
    assert.equal(r.reason, 'reserved_dedupe_key');
    const r2 = await graphTools.memoryEvent(db, { label: 'x', payload: { dedupe_key: 'decision_audit:dar_0000000000000009' } });
    assert.equal(r2.ok, false, JSON.stringify(r2));
    assert.equal(r2.reason, 'reserved_dedupe_key');
    assert.equal(countEvents(db), n0);
  }));

  await leg('R4 other keys and no key still write one row each', () => withDbAsync(async (db) => {
    const n0 = countEvents(db);
    const a = await graphTools.memoryEvent(db, { label: 'x', dedupeKey: 'gate_raised_note:1' });
    assert.equal(a.ok, true, JSON.stringify(a));
    assert.equal(countEvents(db), n0 + 1);
    const b = await graphTools.memoryEvent(db, { label: 'x' });
    assert.equal(b.ok, true, JSON.stringify(b));
    assert.equal(countEvents(db), n0 + 2);
    assert.equal(propsOf(db, a.eventId).event_type, 'mcp_client_event_logged');
    assert.equal(propsOf(db, a.eventId).dedupe_key, 'gate_raised_note:1');
  }));

  await leg('R5 the memory_event row count is unchanged by the refused calls R1 to R3', () => withDb((db) => {
    // R4 wrote exactly 2 rows; R1 to R3 wrote none.
    assert.equal(countEvents(db), reservedBefore + 2);
    assert.ok(Array.isArray(graphTools.RESERVED_DEDUPE_PREFIXES), 'RESERVED_DEDUPE_PREFIXES is exported');
    // Phase 408 plan 02 (CTO-12, CTO-13): gate_raised: and opportunity_pyramid_filed: join the list.
    assert.deepEqual(Array.from(graphTools.RESERVED_DEDUPE_PREFIXES), ['gate_answer:', 'decision_audit:', 'decision_audit_override:', 'gate_raised:', 'opportunity_pyramid_filed:']);
    assert.equal(Object.isFrozen(graphTools.RESERVED_DEDUPE_PREFIXES), true);
  }));

  // ---------------------------------------------------------------- T4
  const readDoorEvent = (...args) => {
    assert.equal(typeof navigation.readDoorEvent, 'function', 'navigation.readDoorEvent is exported');
    return navigation.readDoorEvent(...args);
  };

  await leg('D1 readDoorEvent finds a decision_audit_requested row by type and key', () => withDb((db) => {
    const r = navigation.logMemoryEvent(db, 'decision_audit_requested', {
      dedupe_key: 'decision_audit:dar_0000000000000002',
      run_id: 'dar_0000000000000002',
      packet_hash: 'abc',
    });
    assert.equal(r.ok, true, JSON.stringify(r));
    const got = readDoorEvent(db, 'decision_audit_requested', 'decision_audit:dar_0000000000000002');
    assert.ok(got && typeof got === 'object', 'a row is found');
    assert.equal(got.run_id, 'dar_0000000000000002');
    assert.equal(got.packet_hash, 'abc');
  }));

  await leg('D2 a same-key row of type mcp_client_event_logged is not found for decision_audit_requested', () => withDb((db) => {
    const key = 'decision_audit:dar_0000000000000003';
    const r = navigation.logMemoryEvent(db, 'mcp_client_event_logged', { label: 'forged', dedupe_key: key, run_id: 'dar_0000000000000003' });
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.equal(readDoorEvent(db, 'decision_audit_requested', key), null);
    // The row exists: a read for its own type finds it.
    const own = readDoorEvent(db, 'mcp_client_event_logged', key);
    assert.ok(own && own.label === 'forged', 'the wrong-type row is in the table');
  }));

  await leg('D3 readDoorEvent returns null for an unknown key, a non-string key and an empty eventType', () => withDb((db) => {
    assert.equal(readDoorEvent(db, 'decision_audit_requested', 'decision_audit:dar_ffffffffffffffff'), null);
    assert.equal(readDoorEvent(db, 'decision_audit_requested', 42), null);
    assert.equal(readDoorEvent(db, 'decision_audit_requested', null), null);
    assert.equal(readDoorEvent(db, 'decision_audit_requested', ''), null);
    assert.equal(readDoorEvent(db, '', 'decision_audit:dar_0000000000000002'), null);
    assert.equal(readDoorEvent(db, null, 'decision_audit:dar_0000000000000002'), null);
  }));

  await leg('D4 a row older than 60 seconds is still found; the newest created_at wins', () => withDb((db) => {
    const key = 'decision_audit:dar_0000000000000004';
    const hourAgo = Date.now() - 3600000;
    const r = navigation.logMemoryEvent(db, 'decision_audit_requested', {
      dedupe_key: key, run_id: 'dar_0000000000000004', packet_hash: 'old',
    }, { now: () => hourAgo });
    assert.equal(r.ok, true, JSON.stringify(r));
    const got = readDoorEvent(db, 'decision_audit_requested', key);
    assert.ok(got, 'the backdated row is found');
    assert.equal(got.packet_hash, 'old');
    // Ordering: a row inserted later but with an older created_at does not win.
    const key2 = 'decision_audit:dar_0000000000000005';
    const now = Date.now();
    const a = navigation.logMemoryEvent(db, 'decision_audit_requested', { dedupe_key: key2, packet_hash: 'newest' }, { now: () => now });
    assert.equal(a.ok, true, JSON.stringify(a));
    db.prepare(
      "INSERT INTO nodes (id, type, properties, source_path, created_by, confidence, review_status, created_at, last_seen_at) " +
      "VALUES (?, 'memory_event', ?, 'system:default', 'system', NULL, 'confirmed', ?, ?)"
    ).run('memory_event:test407:older', JSON.stringify({ event_type: 'decision_audit_requested', dedupe_key: key2, packet_hash: 'older' }), now - 7200000, now - 7200000);
    assert.equal(readDoorEvent(db, 'decision_audit_requested', key2).packet_hash, 'newest');
  }));

  await leg('D5 a memory_event row with invalid JSON properties does not make readDoorEvent throw', () => withDb((db) => {
    const now = Date.now();
    db.prepare(
      "INSERT INTO nodes (id, type, properties, source_path, created_by, confidence, review_status, created_at, last_seen_at) " +
      "VALUES (?, 'memory_event', ?, 'system:default', 'system', NULL, 'confirmed', ?, ?)"
    ).run('memory_event:test407:malformed', '{not json', now, now);
    const got = readDoorEvent(db, 'decision_audit_requested', 'decision_audit:dar_0000000000000002');
    assert.ok(got && got.run_id === 'dar_0000000000000002', 'the valid row is still found');
    assert.equal(readDoorEvent(db, 'decision_audit_requested', 'decision_audit:dar_eeeeeeeeeeeeeeee'), null);
  }));

  await leg('D6 readDoorEvent works on a read-only handle', () => {
    const ro = navigation.openRoomDbReadOnlyForCaller(ROOM);
    assert.ok(ro, 'read-only handle opens');
    try {
      const got = readDoorEvent(ro, 'decision_audit_requested', 'decision_audit:dar_0000000000000002');
      assert.ok(got && got.packet_hash === 'abc', 'the row is found through the read-only door');
      assert.equal(readDoorEvent(ro, 'decision_audit_requested', 'decision_audit:dar_0000000000000003'), null);
    } finally {
      navigation.closeRoomDbForCaller(ro);
    }
  });

  console.log('PASSED=' + passed + ' FAILED=' + failed);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.log('not ok - harness (' + (err && err.stack ? err.stack : String(err)) + ')');
  process.exit(1);
});
