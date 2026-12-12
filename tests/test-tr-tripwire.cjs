#!/usr/bin/env node
'use strict';
/**
 * tests/test-tr-tripwire.cjs (Phase 409, design r5 Section 6 and Section 21)
 *
 * "Offered once per room and job", across sessions. Plan P6a holds the write legs (T3, T3b, T5, T6, T7, T7b, T7c,
 * T11). Plan P6b adds the pull legs (T1, T2, T4, T8 to T10, T12) to this file.
 *
 * Fixtures (F7, D5): every transcript line is JSON.stringify of a real record copied from the r5 P0 session
 * tests/fixtures/409-tripwire/p0-r5-a1-records.json (records of A-1.jsonl). Only room_dir, the cwd and the
 * tool ids are replaced; a negative leg changes one named field more and says which. No hand-written JSONL.
 *
 * Scratch rooms only. No network. No em dash or en dash.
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
  if (edit) edit(o);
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

function runLine(scriptDir, transcript, roomDir) {
  const script = 'set -euo pipefail\nSCRIPT_DIR=' + JSON.stringify(scriptDir) + '\nROOM_DIR=' + JSON.stringify(roomDir) +
    '\nHOOK_SESSION=""\nexport MINDRIAN_TRANSCRIPT_PATH=' + JSON.stringify(transcript) + '\n' + onStopLine() + '\necho AFTER_LINE\n';
  return spawnSync('bash', ['-c', script], { encoding: 'utf8', env: Object.assign({}, process.env), timeout: 20000 });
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
  assert(line.includes('grep -qF recipe_offer'), 'pre-check without quotes');
});

check('T3b the pre-check matches the real fixture (escaped quotes) and starts the script', () => {
  const room = mkRoom('t3b-yes');
  const t = writeTranscript(path.join(SCRATCH, 't3b-yes.jsonl'), room);
  assert(fs.readFileSync(t, 'utf8').indexOf('"recipe_offer"') === -1, 'the fixture holds only escaped quotes');
  const dir = stubDir('stub-yes');
  const r = runLine(dir, t, room);
  assert(r.status === 0 && /AFTER_LINE/.test(r.stdout), 'line exits 0 and the hook goes on: ' + r.status + ' ' + r.stderr);
  assert(fs.existsSync(path.join(dir, 'STARTED')), 'script started');
  assert(fs.readFileSync(path.join(dir, 'STARTED'), 'utf8') === '--session  --cwd-room ' + room, 'args');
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

(async () => {
  await runAll();
  try { fs.rmSync(SCRATCH, { recursive: true, force: true }); } catch (_e) { /* tolerant */ }
  process.stdout.write('\ntest-tr-tripwire: ' + passed + ' passed, ' + failed + ' failed\n');
  process.exit(failed === 0 ? 0 : 1);
})();
