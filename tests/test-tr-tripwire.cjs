#!/usr/bin/env node
'use strict';
/**
 * tests/test-tr-tripwire.cjs (Phase 409, design r5 Section 6 and Section 21)
 *
 * "Offered once per room and job", across sessions. Plan P6a holds the write legs (T3, T3b, T5, T6, T7, T7b, T7c,
 * T11). Plan P6b holds the pull legs (T1, T2, T4, T8, T9, T9b, T10, T12) and G1 (the Phase 405 OR-28 gate).
 * The pull legs run the method tools against a local capture server (tests/helpers/brain-capture-server.cjs).
 *
 * Fixtures (F7, D5): every transcript line is JSON.stringify of a real record copied from the r5 P0 session
 * tests/fixtures/409-tripwire/p0-r5-a1-records.json (records of A-1.jsonl). Only room_dir, the cwd and the
 * tool ids are replaced; a negative leg changes one named field more and says which. No hand-written JSONL.
 *
 * Scratch rooms only. No network beyond 127.0.0.1. No em dash or en dash.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const FIXTURE = path.join(ROOT, 'tests', 'fixtures', '409-tripwire', 'p0-r5-a1-records.json');
const ON_STOP = path.join(ROOT, 'scripts', 'on-stop');
const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), 'tr-tripwire-'));

process.env.MINDRIAN_ROOMS_HOME = path.join(SCRATCH, 'rooms-home');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_MCP_FIRST;

const offersMod = require(path.join(ROOT, 'lib', 'core', 'theo-recipe-offers.cjs'));
const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
const roomDbMod = require(path.join(ROOT, 'lib', 'core', 'room-db.cjs'));
const { JOB_VOCABULARY } = require(path.join(ROOT, 'lib', 'core', 'section-registry.cjs'));

let passed = 0;
let failed = 0;
const pending = [];
function check(name, fn) {
  pending.push({ name, fn });
}
async function runAll() {
  for (const t of pending) {
    try {
      await t.fn();
      passed += 1;
      process.stdout.write('  ok   ' + t.name + '\n');
    } catch (e) {
      failed += 1;
      process.stdout.write('  FAIL ' + t.name + '\n       ' + String((e && e.stack) || e).split('\n').slice(0, 4).join('\n       ') + '\n');
    }
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}

// ---- fixtures ---------------------------------------------------------------------------------------------------
const FIX = JSON.parse(fs.readFileSync(FIXTURE, 'utf8')).records;
const PIN = offersMod.loadPin();
let idSeq = 0;

function mkRoom(name, withDb) {
  const dir = path.join(SCRATCH, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, '.room-root'), '');
  if (withDb !== false) roomDbMod.closeRoomDb(roomDbMod.openRoomDb(dir));
  return dir;
}

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

// Set room_dir in a tool-result text (the result is JSON inside the record), and run an optional edit on it.
function editResultText(text, roomDir, edit) {
  let o;
  try { o = JSON.parse(text); } catch (_e) { return text; }
  if (!o || typeof o !== 'object' || o.room_dir !== '__ROOM_DIR__') return text;
  o.room_dir = roomDir;
  if (edit) {
    // An edit that returns a string replaces the whole result text (T4: the exact text of a real server reply).
    const replaced = edit(o);
    if (typeof replaced === 'string') return replaced;
  }
  return JSON.stringify(o);
}

function fixRecord(rec, roomDir, opts) {
  const o = opts || {};
  const r = clone(rec);
  if (r.cwd === '__CWD__') r.cwd = roomDir;
  const content = r.message && Array.isArray(r.message.content) ? r.message.content : [];
  for (const b of content) {
    if (b.type === 'tool_use') {
      b.id = o.ids[b.id] || b.id;
      if (o.toolName && /suggest_next$/.test(b.name)) b.name = o.toolName;
    }
    if (b.type === 'tool_result') {
      b.tool_use_id = o.ids[b.tool_use_id] || b.tool_use_id;
      if (Array.isArray(b.content)) for (const part of b.content) if (part.type === 'text') part.text = editResultText(part.text, roomDir, o.edit);
    }
  }
  if (Array.isArray(r.toolUseResult)) for (const part of r.toolUseResult) if (part.type === 'text') part.text = editResultText(part.text, roomDir, o.edit);
  if (r.wireToolInputs) {
    const w = {};
    for (const k of Object.keys(r.wireToolInputs)) w[o.ids[k] || k] = r.wireToolInputs[k];
    r.wireToolInputs = w;
  }
  return r;
}

// A transcript file: optional padding lines first, then the four real records (brain_ask pair, suggest_next pair).
function writeTranscript(file, roomDir, opts) {
  const o = Object.assign({}, opts || {});
  const ids = {};
  for (const rec of FIX) {
    for (const b of (rec.message && rec.message.content) || []) {
      if (b.type === 'tool_use') ids[b.id] = 'toolu_tr' + String(++idSeq).padStart(6, '0');
    }
  }
  o.ids = ids;
  const lines = FIX.map((rec) => JSON.stringify(fixRecord(rec, roomDir, o)));
  let head = '';
  if (o.padBytes) {
    // Padding: the real brain_ask records again under new ids, until the size is reached.
    const pad = [];
    let size = 0;
    while (size < o.padBytes) {
      const pids = {};
      for (const rec of FIX.slice(0, 2)) for (const b of rec.message.content) if (b.type === 'tool_use') pids[b.id] = 'toolu_pad' + String(++idSeq).padStart(6, '0');
      for (const rec of FIX.slice(0, 2)) {
        const l = JSON.stringify(fixRecord(rec, roomDir, { ids: pids }));
        pad.push(l);
        size += l.length + 1;
      }
    }
    head = pad.join('\n') + '\n';
  }
  fs.writeFileSync(file, head + lines.join('\n') + '\n');
  return file;
}

function rowsOf(roomDir) {
  const db = navigation.openRoomDbReadOnlyForCaller(roomDir);
  if (!db) return [];
  try {
    return navigation.findRecentChanges(db, 0, { eventType: 'theo_recipe_offered', limit: 500 });
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
}

const EXPECT = { recipe_id: 'decision-audit', job_id: 'compare-options' };

// ---- T3: offersFromTranscript ---------------------------------------------------------------------------------
check('T3 pin present, fixture job is in JOB_VOCABULARY and in the decision-audit user_jobs', () => {
  assert(PIN && Array.isArray(PIN.recipes), 'pin loads');
  const r = PIN.recipes.find((x) => x.recipe_id === 'decision-audit');
  assert(r && r.title === 'Decision audit', 'decision-audit pinned with title Decision audit');
  assert(JOB_VOCABULARY.indexOf('compare-options') !== -1 && r.user_jobs.indexOf('compare-options') !== -1, 'job checks');
});

check('T3 the real fixture gives one offer for its room', () => {
  const room = mkRoom('t3-room');
  const t = writeTranscript(path.join(SCRATCH, 't3.jsonl'), room);
  const out = offersMod.offersFromTranscript(t, room, PIN);
  assert(JSON.stringify(out) === JSON.stringify([EXPECT]), 'got ' + JSON.stringify(out));
});

check('T3 the bare tool name mcp__mindrian-os__suggest_next passes', () => {
  const room = mkRoom('t3-bare');
  const t = writeTranscript(path.join(SCRATCH, 't3-bare.jsonl'), room, { toolName: 'mcp__mindrian-os__suggest_next' });
  assert(offersMod.offersFromTranscript(t, room, PIN).length === 1, 'bare name passes');
});

check('T3 duplicate pinned titles cannot resolve to a Stop offer', () => {
  const room = mkRoom('t3-duplicate');
  const t = writeTranscript(path.join(SCRATCH, 't3-duplicate.jsonl'), room);
  const pin = clone(PIN);
  pin.recipes[1].title = pin.recipes[0].title;
  assert(offersMod.offersFromTranscript(t, room, pin).length === 0, 'duplicate title skipped');
});

check('T3 another room offer is ignored', () => {
  const room = mkRoom('t3-mine');
  const other = mkRoom('t3-other');
  const t = writeTranscript(path.join(SCRATCH, 't3-other.jsonl'), other);
  assert(offersMod.offersFromTranscript(t, room, PIN).length === 0, 'other room ignored');
});

check('T3 a non-suggest_next result is ignored (tool name changed to brain_ask)', () => {
  const room = mkRoom('t3-ask');
  const t = writeTranscript(path.join(SCRATCH, 't3-ask.jsonl'), room, { toolName: 'mcp__plugin_mos_mindrian-brain__brain_ask' });
  assert(offersMod.offersFromTranscript(t, room, PIN).length === 0, 'brain_ask ignored');
});

check('T3 a tool name mcp__other_mindrian-os__suggest_next is ignored', () => {
  const room = mkRoom('t3-foreign');
  const t = writeTranscript(path.join(SCRATCH, 't3-foreign.jsonl'), room, { toolName: 'mcp__other_mindrian-os__suggest_next' });
  assert(offersMod.offersFromTranscript(t, room, PIN).length === 0, 'foreign prefix ignored');
});

check('T3 a result over 256 KB is skipped (note field padded)', () => {
  const room = mkRoom('t3-big');
  const t = writeTranscript(path.join(SCRATCH, 't3-big.jsonl'), room, { edit: (o) => { o.note = 'x'.repeat(offersMod.MAX_RESULT_BYTES); } });
  assert(offersMod.offersFromTranscript(t, room, PIN).length === 0, 'big result skipped');
});

check('T3 a job_id not in JOB_VOCABULARY is skipped', () => {
  const room = mkRoom('t3-novocab');
  const t = writeTranscript(path.join(SCRATCH, 't3-novocab.jsonl'), room, { edit: (o) => { o.goal_job.id = 'not-a-job-id'; } });
  assert(offersMod.offersFromTranscript(t, room, PIN).length === 0, 'unknown job skipped');
});

check('T3 a job_id not in the recipe user_jobs is skipped', () => {
  const room = mkRoom('t3-nojob');
  const r = PIN.recipes.find((x) => x.recipe_id === 'decision-audit');
  const job = JOB_VOCABULARY.find((j) => r.user_jobs.indexOf(j) === -1);
  assert(job, 'a vocabulary job outside the recipe exists');
  const t = writeTranscript(path.join(SCRATCH, 't3-nojob.jsonl'), room, { edit: (o) => { o.goal_job.id = job; } });
  assert(offersMod.offersFromTranscript(t, room, PIN).length === 0, 'job outside user_jobs skipped');
});

check('T3 no pin, or a transcript without recipe_offer, gives no offer', () => {
  const room = mkRoom('t3-nopin');
  const t = writeTranscript(path.join(SCRATCH, 't3-nopin.jsonl'), room);
  assert(offersMod.offersFromTranscript(t, room, null).length === 0, 'no pin');
  const plain = path.join(SCRATCH, 't3-plain.jsonl');
  fs.writeFileSync(plain, FIX.slice(0, 2).map((r) => JSON.stringify(fixRecord(r, room, { ids: {} }))).join('\n') + '\n');
  assert(offersMod.offersFromTranscript(plain, room, PIN).length === 0, 'no recipe_offer');
  assert(offersMod.offersFromTranscript(path.join(SCRATCH, 'missing.jsonl'), room, PIN).length === 0, 'missing file');
});

// ---- T3b: the bash pre-check of the on-stop line --------------------------------------------------------------
function onStopLine() {
  const lines = fs.readFileSync(ON_STOP, 'utf8').split('\n').filter((l) => l.includes('record-recipe-offers.cjs'));
  assert(lines.length === 1, 'exactly one on-stop line names record-recipe-offers.cjs, got ' + lines.length);
  return lines[0];
}

function runLine(scriptDir, transcript, roomDir, opts = {}) {
  const script = 'set -euo pipefail\nSCRIPT_DIR=' + JSON.stringify(scriptDir) + '\nROOM_DIR=' + JSON.stringify(roomDir) +
    '\nHOOK_SESSION=' + JSON.stringify(opts.session || '') + '\nWORK_DIR="$PWD"\nexport MINDRIAN_TRANSCRIPT_PATH=' + JSON.stringify(transcript) + '\n' + onStopLine() + '\necho AFTER_LINE\n';
  return spawnSync('bash', ['-c', script], { cwd: opts.cwd || roomDir, encoding: 'utf8', env: Object.assign({}, process.env), timeout: 20000 });
}

function stubDir(name) {
  const dir = path.join(SCRATCH, name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'record-recipe-offers.cjs'), "require('fs').writeFileSync(require('path').join(__dirname, 'STARTED'), process.argv.slice(2).join(' '));\n");
  return dir;
}

check('T3b the on-stop line sits right after ROOM_DIR is resolved, outside the room block, with process substitution', () => {
  const all = fs.readFileSync(ON_STOP, 'utf8').split('\n');
  const i = all.findIndex((l) => l.includes('record-recipe-offers.cjs'));
  assert(/^ROOM_DIR=\$\(/.test(all[i - 1]), 'previous line resolves ROOM_DIR');
  assert(/^if \[ -d "\$ROOM_DIR" \]/.test(all[i + 2]) || /^if \[ -d "\$ROOM_DIR" \]/.test(all[i + 1]), 'the room block follows');
  const line = all[i];
  assert(line.includes('<(tail -c 8388608'), 'process substitution');
  assert(!/tail[^<]*\|\s*grep/.test(line), 'no tail | grep pipe');
  assert(line.includes("grep -qF 'recipe_offer\\\"'"), 'pre-check ends in the escaped quote of the JSONL (P8 run 8)');
});

check('T3b the pre-check matches the real fixture (escaped quotes) and starts the script', () => {
  const room = mkRoom('t3b-yes');
  const t = writeTranscript(path.join(SCRATCH, 't3b-yes.jsonl'), room);
  assert(fs.readFileSync(t, 'utf8').indexOf('"recipe_offer"') === -1, 'the fixture holds only escaped quotes');
  const dir = stubDir('stub-yes');
  const r = runLine(dir, t, room);
  assert(r.status === 0 && /AFTER_LINE/.test(r.stdout), 'line exits 0 and the hook goes on: ' + r.status + ' ' + r.stderr);
  assert(fs.existsSync(path.join(dir, 'STARTED')), 'script started');
  assert(fs.readFileSync(path.join(dir, 'STARTED'), 'utf8') === '--session  --cwd ' + room, 'args');
});

check('T3b no recipe_offer in the transcript: no match, no node start', () => {
  const room = mkRoom('t3b-no');
  const plain = path.join(SCRATCH, 't3b-no.jsonl');
  fs.writeFileSync(plain, FIX.slice(0, 2).map((r) => JSON.stringify(fixRecord(r, room, { ids: {} }))).join('\n') + '\n');
  const dir = stubDir('stub-no');
  const r = runLine(dir, plain, room);
  assert(r.status === 0 && /AFTER_LINE/.test(r.stdout), 'line exits 0');
  assert(!fs.existsSync(path.join(dir, 'STARTED')), 'no node start');
  const r2 = runLine(dir, path.join(SCRATCH, 'absent.jsonl'), room);
  assert(r2.status === 0 && /AFTER_LINE/.test(r2.stdout) && !fs.existsSync(path.join(dir, 'STARTED')), 'absent transcript');
});

check('T3b a transcript holding only the theo_recipe_offered event (context_assemble output), no offer: no node start', () => {
  // P8 2026-12-12, live run 8 step 12: the bare pattern matched theo_recipe_offered on every turn after the first offer.
  const room = mkRoom('t3b-event');
  const f = path.join(SCRATCH, 't3b-event.jsonl');
  const inner = JSON.stringify({ ok: true, memory: [{ event_type: 'theo_recipe_offered', dedupe_key: 'theo_recipe_offered:decision-audit:compare-options' }] }, null, 2);
  fs.writeFileSync(f, JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', content: [{ type: 'text', text: inner }] }] } }) + '\n');
  assert(fs.readFileSync(f, 'utf8').includes('theo_recipe_offered'), 'fixture holds the event name');
  const dir = stubDir('stub-event');
  const r = runLine(dir, f, room);
  assert(r.status === 0 && /AFTER_LINE/.test(r.stdout), 'line exits 0');
  assert(!fs.existsSync(path.join(dir, 'STARTED')), 'no node start');
});

check('T3b a 9 MB transcript with the offer in the last 8 MB matches (E1), and the module finds it', () => {
  const room = mkRoom('t3b-big');
  const t = writeTranscript(path.join(SCRATCH, 't3b-big.jsonl'), room, { padBytes: 9 * 1024 * 1024 });
  assert(fs.statSync(t).size > 9 * 1024 * 1024, 'over 9 MB');
  const dir = stubDir('stub-big');
  const r = runLine(dir, t, room);
  assert(r.status === 0 && /AFTER_LINE/.test(r.stdout), 'line exits 0: ' + r.stderr);
  assert(fs.existsSync(path.join(dir, 'STARTED')), 'script started');
  assert(offersMod.offersFromTranscript(t, room, PIN).length === 1, 'module finds the offer in the tail');
});

check('T3b the real script through the line writes one row with source_path ...:stop-hook', () => {
  const room = mkRoom('t3b-real');
  const t = writeTranscript(path.join(SCRATCH, 't3b-real.jsonl'), room);
  const r = runLine(path.join(ROOT, 'scripts'), t, room);
  assert(r.status === 0 && /AFTER_LINE/.test(r.stdout), 'line exits 0: ' + r.stderr);
  const rows = rowsOf(room);
  assert(rows.length === 1, 'one row, got ' + rows.length);
  assert(rows[0].sourcePath === 'system:theo-recipe-offers:stop-hook', 'source path ' + rows[0].sourcePath);
  assert(rows[0].properties.recipe_id === EXPECT.recipe_id && rows[0].properties.job_id === EXPECT.job_id, 'ids');
});

check('T3c Stop honors ownership refusal and verifies its fallback from cwd', () => {
  const active = mkRoom('t3c-active');
  const cwdRoom = mkRoom('t3c-cwd');
  const outside = path.join(SCRATCH, 't3c-outside');
  fs.mkdirSync(outside);
  const dir = path.join(process.env.MINDRIAN_ROOMS_HOME, '.rooms');
  fs.mkdirSync(dir, { recursive: true });
  const registry = path.join(dir, 'registry.json');
  fs.writeFileSync(registry, JSON.stringify({
    active: 't3c-active',
    active_session: 'another-session',
    active_session_pid: process.pid,
    rooms: { 't3c-active': { path: active } },
  }));
  try {
    const scripts = path.join(ROOT, 'scripts');
    const opts = { session: 'unbound-session', cwd: outside };
    const foreign = writeTranscript(path.join(SCRATCH, 't3c-active.jsonl'), active);
    assert(runLine(scripts, foreign, active, opts).status === 0, 'foreign Stop exits successfully');
    assert(rowsOf(active).length === 0, 'ownership refusal leaves the active room alone');
    const local = writeTranscript(path.join(SCRATCH, 't3c-cwd.jsonl'), cwdRoom);
    const nested = path.join(cwdRoom, 'nested');
    fs.mkdirSync(nested);
    assert(runLine(scripts, local, active, { ...opts, cwd: nested }).status === 0, 'local Stop exits successfully');
    assert(rowsOf(cwdRoom).length === 1, 'Stop writes to the verified cwd room');
    const unowned = JSON.parse(fs.readFileSync(registry, 'utf8'));
    delete unowned.active_session;
    fs.writeFileSync(registry, JSON.stringify(unowned));
    assert(runLine(scripts, foreign, active, opts).status === 0, 'unbound Stop exits successfully');
    assert(rowsOf(active).length === 0, 'an unowned active room still cannot substitute for cwd');
  } finally {
    fs.rmSync(registry);
  }
});

// ---- T5, T6, T7: the close-out ----------------------------------------------------------------------------------
check('T5 handleStopEvent with transcript_path writes 1 row (...:close-out); a fresh isOffered is true', async () => {
  const handler = require(path.join(ROOT, 'lib', 'mcp', 'stop-gate-handler.cjs'));
  const room = mkRoom('t5-room');
  const t = writeTranscript(path.join(SCRATCH, 't5.jsonl'), room);
  offersMod._resetForTest();
  assert(offersMod.isOffered(room, EXPECT.recipe_id, EXPECT.job_id) === false, 'not offered before');
  // The handler resolves the room with no floor; the operator pin (CLAUDE_ACTIVE_ROOM) binds the scratch room.
  process.env.CLAUDE_ACTIVE_ROOM = room;
  try {
    await handler.handleStopEvent('sess-tr-t5', { transcript_path: t, output_text: '' });
  } finally {
    delete process.env.CLAUDE_ACTIVE_ROOM;
  }
  const rows = rowsOf(room);
  assert(rows.length === 1, 'one row, got ' + rows.length);
  assert(rows[0].sourcePath === 'system:theo-recipe-offers:close-out', 'source path ' + rows[0].sourcePath);
  offersMod._resetForTest();
  assert(offersMod.isOffered(room, EXPECT.recipe_id, EXPECT.job_id) === true, 'offered after');
  assert(offersMod.isOffered(room, EXPECT.recipe_id, 'decide-pursue') === false, 'another job not offered');
});

check('T6 a hookless close-out (process note, no transcript) writes 1 row', () => {
  const handler = require(path.join(ROOT, 'lib', 'mcp', 'stop-gate-handler.cjs'));
  const room = mkRoom('t6-room');
  offersMod._resetForTest();
  offersMod.noteOffered(room, EXPECT.recipe_id, EXPECT.job_id);
  assert(offersMod.isOffered(room, EXPECT.recipe_id, EXPECT.job_id) === true, 'the note answers');
  const out = handler.closeOutRoom(room, 'sess-tr-t6');
  assert(out && out.room_dir === room, 'return shape unchanged');
  const rows = rowsOf(room);
  assert(rows.length === 1, 'one row, got ' + rows.length);
  assert(offersMod.takeNoted(room).length === 0, 'the note was taken');
});

check('T7 a second Stop over the same transcript writes no second row', () => {
  const handler = require(path.join(ROOT, 'lib', 'mcp', 'stop-gate-handler.cjs'));
  const room = mkRoom('t7-room');
  const t = writeTranscript(path.join(SCRATCH, 't7.jsonl'), room);
  handler.closeOutRoom(room, 'sess-tr-t7', { transcriptPath: t });
  handler.closeOutRoom(room, 'sess-tr-t7', { transcriptPath: t });
  const offers = offersMod.offersFromTranscript(t, room, PIN);
  const second = offersMod.recordOffers(room, offers, { via: 'stop-hook' });
  assert(second.written === 0 && second.skipped === 0, 'row check, not only the 60 s dedupe: ' + JSON.stringify(second));
  assert(rowsOf(room).length === 1, 'one row, got ' + rowsOf(room).length);
});

check('T7b recordOffers with an empty list opens no door (no .mindrian/ is created)', () => {
  const room = mkRoom('t7b-room', false);
  const out = offersMod.recordOffers(room, [], { via: 'close-out' });
  assert(out.written === 0 && out.skipped === 0, 'zero counts');
  assert(!fs.existsSync(path.join(room, '.mindrian')), 'no .mindrian/');
});

check('T7c a held write lock gives skipped and no throw; the next Stop writes the row', () => {
  const room = mkRoom('t7c-room');
  const t = writeTranscript(path.join(SCRATCH, 't7c.jsonl'), room);
  const offers = offersMod.offersFromTranscript(t, room, PIN);
  assert(offers.length === 1, 'one offer');
  const { DatabaseSync } = require('node:sqlite');
  const holder = new DatabaseSync(path.join(room, '.mindrian', 'room.db'));
  holder.exec('BEGIN IMMEDIATE');
  let first;
  try {
    first = offersMod.recordOffers(room, offers, { via: 'stop-hook', busyMs: 200 });
  } finally {
    holder.exec('ROLLBACK');
    holder.close();
  }
  assert(first.written === 0 && first.skipped === 1, 'skipped: ' + JSON.stringify(first));
  assert(rowsOf(room).length === 0, 'no row yet');
  const second = offersMod.recordOffers(room, offersMod.offersFromTranscript(t, room, PIN), { via: 'stop-hook' });
  assert(second.written === 1, 'written on the next Stop: ' + JSON.stringify(second));
  assert(rowsOf(room).length === 1, 'one row');
});

// ---- T11: no meter counts the new type --------------------------------------------------------------------------
check('T11 goal-cadence and gate-density give equal values with and without a row; the change feed lists it as a memory_event', () => {
  const goalCadence = require(path.join(ROOT, 'lib', 'core', 'strategy', 'goal-cadence.cjs'));
  const gateDensity = require(path.join(ROOT, 'lib', 'core', 'meter', 'gate-density-reader.cjs'));
  const room = mkRoom('t11-room');
  const measure = () => {
    const db = navigation.openRoomDbReadOnlyForCaller(room);
    try {
      return JSON.stringify([goalCadence.computeStrategyCounts(db, 0), gateDensity.computeInvocationDensity(db, 0, {})]);
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  };
  const before = measure();
  const w = offersMod.recordOffers(room, [EXPECT], { via: 'close-out' });
  assert(w.written === 1, 'row written');
  assert(measure() === before, 'meters unchanged: ' + before + ' vs ' + measure());
  const db = navigation.openRoomDbReadOnlyForCaller(room);
  try {
    const feed = navigation.readChanges(db, { collection: 'activity', after: 0, limit: 500 });
    const hit = (feed.changes || []).filter((c) => JSON.stringify(c).indexOf('theo_recipe_offered') !== -1);
    assert(hit.length === 1, 'one activity change, got ' + hit.length);
    assert(JSON.stringify(hit[0]).indexOf('memory_event') !== -1, 'a plain memory_event');
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
});

// ================================================================================================================
// Plan P6b: the pull legs (T1, T2, T4, T8, T9, T9b, T10, T12, and G1 for the Desktop rule of Phase 405, OR-28).
// The method tools answer from the P0 recordings of hosted Theo (tests/fixtures/409-theo-readers/) through the
// shared capture server (tests/helpers/brain-capture-server.cjs). The stub counts every method read on the wire.
// ================================================================================================================
const crypto = require('node:crypto');
const cp = require('node:child_process');
const capture = require(path.join(ROOT, 'tests', 'helpers', 'brain-capture-server.cjs'));

const RFIX = path.join(ROOT, 'tests', 'fixtures', '409-theo-readers');
const recFix = (n) => JSON.parse(fs.readFileSync(path.join(RFIX, n + '.json'), 'utf8'));
const DA = recFix('method_recipe.decision-audit');
const BIASES_FIX = {
  'Assumption Challenging': recFix('method_biases.Assumption-Challenging'),
  'The Pyramid Principle': recFix('method_biases.The-Pyramid-Principle'),
};
const P_BC = path.join(ROOT, 'lib', 'core', 'brain-client.cjs');
const P_CR = path.join(ROOT, 'lib', 'brain', 'chain-recommender.cjs');
const P_READER = path.join(ROOT, 'lib', 'brain', 'method-context-reader.cjs');
const P_SENSORS = path.join(ROOT, 'lib', 'mcp', 'tools', 'sensors.cjs');
const MCP_SERVER = path.join(ROOT, 'scripts', 'mindrian-mcp-server.cjs');
const GOAL = 'decide-pursue'; // only the decision-audit recipe holds this job (pin and live recording)
const PULL = { recipe_id: 'decision-audit', job_id: GOAL };

function sseOf(payload) {
  return 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } }) + '\n';
}
const ERR_BODY = 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, error: { code: -32602, message: 'Unknown tool' } }) + '\n';
const CHAIN = { tool: 'recommend_chain', grounded: true, chain: ['Assumption Challenging', 'Root Cause Analysis'].map((n, i) => ({ step: i + 1, framework: n, rank: i + 1, degree: 10 - i })) };
const chainOfferOf = (names) => ({ problem_type: 'ill-defined', grounded: true, chain: names.map((n, i) => ({ step: i + 1, framework: n, rank: i + 1 })), unmapped_count: 0, chain_input: names, note: null });

// recipeBody: the method_recipe reply for decision-audit (a recorded served answer by default).
function stubReplies(opts) {
  const o = opts || {};
  capture.resetCaptured();
  capture.resetToolScript();
  capture.resetToolList();
  capture.setToolReplies({
    recommend_chain: { body: sseOf(CHAIN) },
    theo_health: { body: sseOf({ ok: true }) },
    method_recipe: (args) => (args.recipe_id === 'decision-audit' ? { body: o.recipeBody || sseOf(DA) } : { body: ERR_BODY }),
    method_biases: (args) => (BIASES_FIX[args.framework] ? { body: sseOf(BIASES_FIX[args.framework]) } : { body: ERR_BODY }),
    method_claims: () => ({ body: ERR_BODY }),
  });
}
const methodReads = () => capture.captured.filter((c) => /^method_|^vocabulary_snapshot$/.test(c.name));

let CAP = null;
let BC = null;
let CR = null;
let SENSORS = null;
async function pullSetup() {
  if (CAP) return;
  CAP = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = CAP.url;
  process.env.MINDRIAN_BRAIN_KEY = 'test-key-not-real';
  process.env.MINDRIAN_DISABLE_AUTO_REGISTER = '1';
  for (const p of [P_BC, P_CR, P_READER, P_SENSORS]) delete require.cache[p];
  BC = require(P_BC);
  CR = require(P_CR);
  SENSORS = require(P_SENSORS);
}
function freshState() {
  BC._resetMethodCache();
  offersMod._resetForTest();
}

function goalRoom(name, jobId) {
  const room = mkRoom(name);
  if (jobId) {
    const out = require(path.join(ROOT, 'lib', 'core', 'strategy', 'goal-gate.cjs')).applyGoalFile(room, { jtbd: jobId });
    assert(out.goal_written === true, 'goal written: ' + JSON.stringify(out));
  }
  return room;
}

// The real suggest_next handler from the real register() (the test-c8j idiom), bound to the room by fallbackRoomDir.
async function pullVia(room) {
  const handlers = new Map();
  SENSORS.register({
    tool: (n, _d, a, b) => handlers.set(n, typeof b === 'function' ? b : a),
    registerTool: (n, _c, h) => handlers.set(n, h),
    server: { getClientCapabilities() { return {}; } },
  }, { fallbackRoomDir: room });
  const r = await handlers.get('suggest_next')({}, {});
  return JSON.parse(r.content[0].text);
}

function dbHash(room) {
  const p = path.join(room, '.mindrian', 'room.db');
  return fs.existsSync(p) ? crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex') : null;
}
function mindrianFiles(room) {
  const sidecar = /-(?:wal|shm)$/;
  return fs.readdirSync(path.join(room, '.mindrian')).filter((n) => !sidecar.test(n)).sort();
}

check('T1 a goal match offers the recipe once in one process: kind recipe_offer, 2 method reads, the process note set', async () => {
  await pullSetup();
  freshState();
  stubReplies();
  const room = goalRoom('t1-room', GOAL);
  const out = await pullVia(room);
  assert(out.goal_job && out.goal_job.state === 'set' && out.goal_job.id === GOAL, 'goal set: ' + JSON.stringify(out.goal_job));
  const mc = out.method_context;
  assert(mc && mc.kind === 'recipe_offer' && mc.status === 'served', 'recipe offer: ' + JSON.stringify(mc));
  assert(mc.recipe && mc.recipe.title === 'Decision audit' && mc.recipe.step.number === 1, 'Decision audit step 1');
  assert(mc.say[0] === "Theo's Decision audit recipe, its wording approved by the PwS owner.", 'say[0] ' + mc.say[0]);
  assert(Object.keys(out).indexOf('method_context') !== -1, 'top-level key');
  const reads = methodReads();
  assert(reads.length === 2, 'two method reads, got ' + reads.length);
  assert(JSON.stringify(reads.map((c) => c.name).sort()) === JSON.stringify(['method_biases', 'method_recipe']), 'recipe and biases');
  assert(offersMod.isOffered(room, PULL.recipe_id, PULL.job_id) === true, 'the process note answers');
  assert(rowsOf(room).length === 0, 'suggest_next writes no row');
});

check('T2 the process note stops a second offer: the second pull has no recipe_offer and sends no method_recipe', async () => {
  await pullSetup();
  freshState();
  stubReplies();
  const room = goalRoom('t2-room', GOAL);
  const first = await pullVia(room);
  assert(first.method_context && first.method_context.kind === 'recipe_offer', 'first pull offers');
  capture.resetCaptured();
  const second = await pullVia(room);
  assert(!second.method_context || second.method_context.kind !== 'recipe_offer', 'no second offer: ' + JSON.stringify(second.method_context));
  assert(methodReads().filter((c) => c.name === 'method_recipe').length === 0, 'no recipe read on the second pull');
});

check('T8 no goal, or the goal explore, gives the framework view of the chain (fallback); no chain gives null and no read', async () => {
  await pullSetup();
  freshState();
  stubReplies();
  const room = goalRoom('t8-room', null);
  const offer = chainOfferOf(['Assumption Challenging', 'The Pyramid Principle']);
  const mc = await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'not_set', id: null }, chainOffer: offer });
  assert(mc && mc.kind === 'framework' && mc.framework === 'Assumption Challenging' && mc.status === 'served', 'framework view: ' + JSON.stringify(mc));
  assert(mc.say[0] === "Assumption Challenging is step 1 of Theo's Decision audit recipe, its wording approved by the PwS owner.", 'say[0] ' + mc.say[0]);
  assert(methodReads().length <= 2, 'at most 2 reads');
  freshState();
  stubReplies();
  const ex = await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'set', id: 'explore' }, chainOffer: offer });
  assert(ex && ex.kind === 'framework', 'explore gives the fallback');
  freshState();
  stubReplies();
  const none = await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'not_set', id: null }, chainOffer: null });
  assert(none === null && methodReads().length === 0, 'no chain, no goal: null and no read');
  const ungrounded = await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'not_set', id: null }, chainOffer: Object.assign(chainOfferOf(['Assumption Challenging']), { grounded: false }) });
  assert(ungrounded === null && methodReads().length === 0, 'an ungrounded chain offer gives null and no read');
});

check('T9 a failed live read makes no offer and no note; the fallback reads only the cache: at most 2 method reads in the pull', async () => {
  await pullSetup();
  const offer = chainOfferOf(['Assumption Challenging']);
  // (a) the recipe read fails.
  freshState();
  stubReplies({ recipeBody: ERR_BODY });
  const room = goalRoom('t9-room', GOAL);
  const a = await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'set', id: GOAL }, chainOffer: offer });
  assert(!a || a.kind !== 'recipe_offer', 'no offer on a failed read');
  assert(methodReads().length <= 2, 'at most 2 reads, got ' + methodReads().length);
  assert(offersMod.isOffered(room, PULL.recipe_id, PULL.job_id) === false, 'no note');
  // (b) the live user_jobs disagree with the goal job.
  freshState();
  const other = clone(DA);
  other.recipes[0].user_jobs = other.recipes[0].user_jobs.filter((j) => j !== GOAL);
  stubReplies({ recipeBody: sseOf(other) });
  const b = await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'set', id: GOAL }, chainOffer: offer });
  assert(!b || b.kind !== 'recipe_offer', 'no offer when the live user_jobs disagree');
  assert(methodReads().length <= 2, 'at most 2 reads, got ' + methodReads().length);
  assert(offersMod.isOffered(room, PULL.recipe_id, PULL.job_id) === false, 'no note');
  // (c) a cold cache: the fallback after the failed offer sends nothing and gives no view.
  freshState();
  stubReplies({ recipeBody: ERR_BODY });
  const c = await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'set', id: GOAL }, chainOffer: chainOfferOf(['Root Cause Analysis']) });
  assert(c === null, 'a cold cache gives no fallback view after a failed offer: ' + JSON.stringify(c));
  assert(methodReads().length === 2, 'exactly the 2 reads of the offer attempt, got ' + methodReads().length);
});

check('T9b a cache warmed with the chain first framework gives a fallback view after a failed offer, still at most 2 reads', async () => {
  await pullSetup();
  freshState();
  stubReplies({ recipeBody: ERR_BODY });
  const warm = await BC.methodBiases('The Pyramid Principle');
  assert(warm.status === 'served', 'cache warmed: ' + warm.status);
  capture.resetCaptured();
  const room = goalRoom('t9b-room', GOAL);
  const mc = await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'set', id: GOAL }, chainOffer: chainOfferOf(['The Pyramid Principle']) });
  assert(mc && mc.kind === 'framework' && mc.framework === 'The Pyramid Principle', 'fallback view from cache: ' + JSON.stringify(mc));
  assert(mc.status === 'partial' && mc.missing.some((x) => x.part === 'recipe'), 'partial, the recipe missing');
  const reads = methodReads();
  assert(reads.length <= 2, 'at most 2 reads, got ' + reads.length);
  assert(reads.every((c) => !(c.name === 'method_biases' && c.arguments.framework === 'The Pyramid Principle')), 'the fallback sent nothing');
});

check('T10 suggest_next opens only the read-only door: room.db sha256 and the .mindrian/ file list are unchanged by an offering pull', async () => {
  await pullSetup();
  freshState();
  stubReplies();
  const room = goalRoom('t10-room', GOAL);
  const before = dbHash(room);
  const filesBefore = mindrianFiles(room);
  const out = await pullVia(room);
  assert(out.method_context && out.method_context.kind === 'recipe_offer', 'the pull offered');
  assert(dbHash(room) === before, 'room.db unchanged');
  assert(JSON.stringify(mindrianFiles(room)) === JSON.stringify(filesBefore), 'no new file in .mindrian/ (WAL sidecars aside)');
});

check('T12 no wire argument holds the job id or the room path', async () => {
  await pullSetup();
  freshState();
  stubReplies();
  const room = goalRoom('t12-room', GOAL);
  await pullVia(room);
  await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'set', id: GOAL }, chainOffer: chainOfferOf(['Assumption Challenging']) });
  assert(capture.captured.length > 0, 'calls were captured');
  for (const c of capture.captured) {
    const s = JSON.stringify(c.arguments || {});
    for (const job of JOB_VOCABULARY) assert(s.indexOf('"' + job + '"') === -1, c.name + ' argument holds job id ' + job + ': ' + s);
    assert(s.indexOf(room) === -1 && s.indexOf(SCRATCH) === -1, c.name + ' argument holds the room path');
  }
});

check('G1 (Phase 405 OR-28) with the chain gate off, the chain offer and the method reads both send nothing: 0 calls', async () => {
  await pullSetup();
  freshState();
  stubReplies();
  const room = goalRoom('g1-room', GOAL);
  const live = require(P_BC); // the instance chain-recommender holds
  assert(live === BC, 'one brain-client instance');
  const saved = live.isAvailable;
  live.isAvailable = () => false;
  try {
    const reach = { companions: ['brain_framework_chain:ill-defined'] };
    const offer = await CR.chainOfferForReach(reach, {});
    assert(offer && offer.grounded === false && offer.note === 'brain_unavailable', 'the chain offer is gated: ' + JSON.stringify(offer));
    const mc = await CR.methodContextForPull({ roomDir: room, goalJob: { state: 'set', id: GOAL }, chainOffer: chainOfferOf(['Assumption Challenging']) });
    assert(mc === null, 'the pull path is gated: ' + JSON.stringify(mc));
    const out = await pullVia(room);
    assert(out.method_context === undefined, 'suggest_next carries no method_context');
    assert(methodReads().length === 0, 'the stub counts 0 method reads, got ' + methodReads().length);
    assert(capture.captured.length === 0, 'no Theo call at all, got ' + capture.captured.map((c) => c.name).join());
  } finally {
    live.isAvailable = saved;
  }
  assert(offersMod.isOffered(room, PULL.recipe_id, PULL.job_id) === false, 'no note while gated');
});

// ---- T4: two real server processes and the real on-stop script ------------------------------------------------
function spawnServer(sessionId, env) {
  const proc = cp.spawn(process.execPath, [MCP_SERVER], { stdio: ['pipe', 'pipe', 'pipe'], env: Object.assign({}, env, { CLAUDE_CODE_SESSION_ID: sessionId }), cwd: ROOT });
  let buf = '';
  let errBuf = '';
  const waiting = new Map();
  let nextId = 1;
  proc.stdout.on('data', (c) => {
    buf += c.toString('utf8');
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let obj;
      try { obj = JSON.parse(line); } catch (_e) { continue; }
      if (obj && waiting.has(obj.id)) { const w = waiting.get(obj.id); waiting.delete(obj.id); clearTimeout(w.t); w.resolve(obj); }
    }
  });
  proc.stderr.on('data', (c) => { errBuf += c.toString('utf8'); });
  function request(method, params) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => { waiting.delete(id); reject(new Error('timeout ' + method + '; stderr: ' + errBuf.slice(-600))); }, 60000);
      waiting.set(id, { resolve, t });
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
  }
  async function init() {
    await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test-tr-tripwire', version: '1.0.0' } });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  }
  async function call(name, args) {
    const resp = await request('tools/call', { name, arguments: args || {} });
    const c = resp && resp.result && resp.result.content && resp.result.content[0];
    return c && c.type === 'text' ? c.text : '';
  }
  function kill() {
    return new Promise((resolve) => {
      if (proc.exitCode !== null) { resolve(); return; }
      proc.once('exit', () => resolve());
      proc.kill('SIGTERM');
      setTimeout(() => { try { proc.kill('SIGKILL'); } catch (_e) { /* gone */ } }, 3000).unref();
    });
  }
  return { proc, init, call, kill };
}

check('T4 two real processes: A offers, the real on-stop writes 1 row (...:stop-hook), B does not offer', async () => {
  await pullSetup();
  stubReplies();
  const home = path.join(SCRATCH, 't4-home');
  const roomsHome = path.join(SCRATCH, 't4-rooms');
  fs.mkdirSync(home, { recursive: true });
  const slug = 't4-room';
  const room = path.join(roomsHome, slug);
  fs.mkdirSync(room, { recursive: true });
  roomDbMod.closeRoomDb(roomDbMod.openRoomDb(room));
  const goal = require(path.join(ROOT, 'lib', 'core', 'strategy', 'goal-gate.cjs')).applyGoalFile(room, { jtbd: GOAL });
  assert(goal.goal_written === true, 'goal seeded');
  const env = {
    PATH: process.env.PATH, HOME: home, USERPROFILE: home, MINDRIAN_ROOMS_HOME: roomsHome,
    MINDRIAN_BRAIN_URL: CAP.url, MINDRIAN_BRAIN_KEY: 'test-key-not-real', MINDRIAN_DISABLE_AUTO_REGISTER: '1', MINDRIAN_MCP_FIRST: 'all',
  };
  const sid = 'sess-tr-t4-a';
  const a = spawnServer(sid, env);
  let textA;
  try {
    await a.init();
    const bound = JSON.parse(await a.call('room_bind', { room: slug }).then((t) => t.split('\n\n## Suggested Next')[0]));
    assert(bound.ok === true, 'A bound: ' + JSON.stringify(bound).slice(0, 300));
    textA = await a.call('suggest_next', {});
    const outA = JSON.parse(textA);
    assert(fs.realpathSync(outA.room_dir) === fs.realpathSync(room), 'A pulled in the room');
    assert(outA.method_context && outA.method_context.kind === 'recipe_offer', 'A offers: ' + JSON.stringify(outA.method_context));
  } finally {
    await a.kill();
  }
  assert(methodReads().length === 2, 'A made 2 method reads, got ' + methodReads().length);
  assert(rowsOf(room).length === 0, 'no row before the Stop hook, got ' + JSON.stringify(rowsOf(room).map((r) => r.sourcePath)));

  // The transcript: the real P0 records, the suggest_next result text replaced by the exact text of A.
  const t = writeTranscript(path.join(SCRATCH, 't4.jsonl'), room, { edit: () => textA });
  assert(offersMod.offersFromTranscript(t, room, PIN).length === 1, 'the transcript holds the offer of A');
  const stop = spawnSync('bash', [ON_STOP], {
    input: JSON.stringify({ transcript_path: t, cwd: room, session_id: sid }),
    // The legacy Stop body is the CLI default (design 5.d): no MINDRIAN_MCP_FIRST, so the flag branch does not run.
    cwd: room, env: Object.assign({}, env, { MINDRIAN_MCP_FIRST: '' }), encoding: 'utf8', timeout: 60000,
  });
  assert(stop.status === 0, 'on-stop exit 0: ' + stop.status + ' ' + String(stop.stderr).slice(-400));
  const rows = rowsOf(room);
  assert(rows.length === 1, 'one row, got ' + rows.length);
  assert(rows[0].sourcePath === 'system:theo-recipe-offers:stop-hook', 'source path ' + rows[0].sourcePath);
  assert(rows[0].properties.recipe_id === PULL.recipe_id && rows[0].properties.job_id === PULL.job_id, 'ids');

  capture.resetCaptured();
  const b = spawnServer('sess-tr-t4-b', env);
  try {
    await b.init();
    const bound = JSON.parse((await b.call('room_bind', { room: slug })).split('\n\n## Suggested Next')[0]);
    assert(bound.ok === true, 'B bound');
    const outB = JSON.parse(await b.call('suggest_next', {}));
    assert(!outB.method_context || outB.method_context.kind !== 'recipe_offer', 'B does not offer: ' + JSON.stringify(outB.method_context));
  } finally {
    await b.kill();
  }
  assert(methodReads().filter((c) => c.name === 'method_recipe').length === 0, 'B sent no recipe read');
  assert(rowsOf(room).length === 1, 'still exactly 1 row');
});

// ---- Phase 409 P8, CTO decision 1 (owner rule OR-A, literal): one recipe offer per room and JOB ----------------
// Live run 5 step 7: goal compare-options is held by decision-audit and minto-opportunity-pyramid; after the
// decision-audit offer a later session offered the minto recipe for the same job. The match is now on the job.
check('T13 one offer per room and job: a row or a note for one recipe stops every other recipe for that job', async () => {
  await pullSetup();
  freshState();
  stubReplies();
  const job = 'compare-options';
  const matched = PIN.recipes.filter((r) => r.user_jobs.indexOf(job) !== -1).map((r) => r.recipe_id).sort();
  assert(JSON.stringify(matched) === JSON.stringify(['decision-audit', 'minto-opportunity-pyramid']), 'two recipes hold the job: ' + matched);
  // The row side: one row for decision-audit answers for minto too; another job stays free.
  const room = goalRoom('t13-room', job);
  const w = offersMod.recordOffers(room, [{ recipe_id: 'decision-audit', job_id: job }], { via: 'close-out' });
  assert(w.written === 1, 'one row written');
  assert(offersMod.isOffered(room, 'minto-opportunity-pyramid', job) === true, 'the job row answers for the other recipe');
  assert(offersMod.isOffered(room, 'decision-audit', 'decide-pursue') === false, 'another job is not offered');
  // recordOffers: a second recipe for a recorded job writes nothing; two recipes for one new job write one row.
  const w2 = offersMod.recordOffers(room, [{ recipe_id: 'minto-opportunity-pyramid', job_id: job }], { via: 'close-out' });
  assert(w2.written === 0 && w2.skipped === 0, 'no second row for the job: ' + JSON.stringify(w2));
  const w3 = offersMod.recordOffers(room, [{ recipe_id: 'decision-audit', job_id: 'decide-pursue' }, { recipe_id: 'file-a-source', job_id: 'decide-pursue' }], { via: 'close-out' });
  assert(w3.written === 1, 'one row per new job: ' + JSON.stringify(w3));
  const rows = rowsOf(room);
  assert(rows.length === 2, 'two rows in all, got ' + rows.length);
  assert(rows.every((r) => typeof r.properties.recipe_id === 'string' && r.properties.recipe_id.length > 0), 'the row keeps its recipe_id for provenance');
  // The pull: no recipe offer for the job and no recipe read on the wire.
  capture.resetCaptured();
  const out = await pullVia(room);
  assert(!out.method_context || out.method_context.kind !== 'recipe_offer', 'no offer for the job: ' + JSON.stringify(out.method_context));
  assert(methodReads().filter((c) => c.name === 'method_recipe' && c.arguments.recipe_id !== 'decision-audit').length === 0, 'no read of the other recipe');
  // The note side (hookless surfaces, one process): a note for one recipe answers for the other.
  freshState();
  const room2 = goalRoom('t13-room-2', job);
  offersMod.noteOffered(room2, 'decision-audit', job);
  assert(offersMod.isOffered(room2, 'minto-opportunity-pyramid', job) === true, 'the note answers for the other recipe');
  offersMod.noteOffered(room2, 'minto-opportunity-pyramid', job);
  assert(offersMod.takeNoted(room2).length === 1, 'the note keeps one offer per job');
});

// ---- Phase 409 P8, CTO decision 2: one next step, not two -------------------------------------------------------
// Live run 5 step 4: suggest_next returned a recipe_offer and a separate next_move (compare-ventures); Larry
// followed next_move and never said the say lines. With a recipe offer, next_move is the recipe's first step.
check('T14 a recipe offer is the one next step: next_move is the step line, the resolved move is next_move_after', async () => {
  await pullSetup();
  freshState();
  stubReplies();
  const room = goalRoom('t14-room', GOAL);
  const out = await pullVia(room);
  assert(out.method_context && out.method_context.kind === 'recipe_offer', 'offer: ' + JSON.stringify(out.method_context));
  assert(out.next_move === "Begin Theo's Decision audit recipe. Step 1: Recompute the starting case.", 'next_move ' + JSON.stringify(out.next_move));
  assert(out.next_move_source === 'theo_recipe_offer', 'source ' + out.next_move_source);
  assert(out.method_context.say.indexOf('Step 1: Recompute the starting case.') !== -1, 'the step line is a say line');
  assert(!/decision-audit|decide-pursue|recipe_id/.test(out.next_move), 'no id in the line');
  const after = out.next_move_after;
  assert(after && typeof after === 'object' && after.next_move && typeof after.next_move === 'object', 'next_move_after holds the resolved move: ' + JSON.stringify(after));
  assert(typeof after.next_move_source === 'string' && after.next_move_source !== 'theo_recipe_offer', 'after source ' + after.next_move_source);
  assert(/Theo recipe in method_context/.test(out.note), 'the note names the recipe step: ' + out.note);
  // The next pull of the process offers nothing: the reply has no next_move_after and its own next_move.
  const second = await pullVia(room);
  assert(!second.method_context || second.method_context.kind !== 'recipe_offer', 'no second offer');
  assert(second.next_move_source !== 'theo_recipe_offer', 'resolved source on the second pull');
  assert(!Object.prototype.hasOwnProperty.call(second, 'next_move_after'), 'no next_move_after without an offer');
  assert(second.next_move && typeof second.next_move === 'object', 'the resolved move object');
});

check('T14b recipeOfferMove: no offer or no step line returns the resolved move unchanged (same object)', () => {
  const I = require(P_SENSORS)._internal;
  const resolved = { next_move: { primary: null, alternatives: [], outcomes_differ: false }, next_move_source: 'sensor_order', next_move_reason: 'no_active_nest' };
  assert(I.recipeOfferMove(null, resolved) === resolved, 'null context');
  assert(I.recipeOfferMove({ kind: 'framework', say: ["X is step 2 of Theo's Decision audit recipe, its wording approved by the PwS owner.", 'Step 2: Y.'] }, resolved) === resolved, 'framework view');
  assert(I.recipeOfferMove({ kind: 'recipe_offer', say: ["Theo's method material could not be read now."] }, resolved) === resolved, 'no step line');
  const moved = I.recipeOfferMove({ kind: 'recipe_offer', say: ["Theo's File a source recipe, its wording approved by the PwS owner.", 'Step 1: Name the source.'] }, resolved);
  assert(moved.next_move === "Begin Theo's File a source recipe. Step 1: Name the source.", moved.next_move);
  assert(moved.next_move_after.next_move === resolved.next_move && moved.next_move_after.next_move_reason === 'no_active_nest', 'after keeps the resolved fields');
});

(async () => {
  await runAll();
  if (CAP) { try { await capture.stopCaptureServer(CAP.server); } catch (_e) { /* tolerant */ } }
  try { fs.rmSync(SCRATCH, { recursive: true, force: true }); } catch (_e) { /* tolerant */ }
  process.stdout.write('\ntest-tr-tripwire: ' + passed + ' passed, ' + failed + ' failed\n');
  process.exit(failed === 0 ? 0 : 1);
})();
