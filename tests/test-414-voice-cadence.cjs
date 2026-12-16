#!/usr/bin/env node
'use strict';
/*
 * Phase 414 plans 04 and 05: the voice reminder automatic revert (OR-414-7,
 * design 3.4 "Automatic revert", MJ-3) and the voice reminder cadence.
 *
 * Revert legs (414-04):
 *   R1   first run, rich version 7 data: baseline 0.01 over 300 rows, mode cadence.
 *   R2   first run, thin or no version 7 data: baseline 0.008.
 *   R3   the stored baseline survives rotation of the live file.
 *   R4   revert at 2.1 times the baseline (room rows, 1000 evaluated).
 *   R5   no revert at 1.9 times.
 *   R6   no revert under 200 evaluated or under 5 misses.
 *   R7   rows with room_bound false do not count.
 *   R8   mode every is never re-armed by the check.
 *   R9   the SessionStart coordinator runs the check on both flag values.
 *   R10  check-voice-style writes room_bound true in a room, false outside.
 *
 * Every leg uses its own scratch HOME and MINDRIAN_HOME; the operator's real
 * ~/.mindrian is never read or written. Fixture rows are written through fs with
 * explicit template_version strings, so the legs do not depend on the current
 * larry-identity VERSION. Output: "PASS <ID>: <text>" or "FAIL <ID>: <text> --
 * <why>"; exit 1 on any FAIL. Hyphens only.
 */

const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const LOG_MOD = path.join(REPO, 'lib', 'hmi', 'voice-style-log.cjs');
const COORD = path.join(REPO, 'scripts', 'sessionstart-coordinator.cjs');
const CHECK = path.join(REPO, 'scripts', 'check-voice-style.cjs');
const iso = require(path.join(REPO, 'scripts', 'isolate-larry-voice.cjs'));

let passed = 0;
let failed = 0;
function leg(id, text, fn) {
  try {
    fn();
    passed += 1;
    console.log('PASS ' + id + ': ' + text);
  } catch (e) {
    failed += 1;
    const msg = e && e.message ? e.message.split('\n')[0] : String(e);
    console.log('FAIL ' + id + ': ' + text + ' -- ' + msg);
  }
}

const scratches = [];
function scratch(prefix) {
  const s = iso.makeScratch(prefix || 'vc414-');
  scratches.push(s);
  return s;
}

// ---------------------------------------------------------------------------
// In-process fixture helpers (R1 to R8)
// ---------------------------------------------------------------------------
const SAVED = { HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE, MINDRIAN_HOME: process.env.MINDRIAN_HOME };

// useHome() -> the .mindrian folder of a fresh scratch HOME, applied to process.env.
function useHome() {
  const s = scratch('vc414-r-');
  process.env.HOME = s.home;
  process.env.USERPROFILE = s.home;
  process.env.MINDRIAN_HOME = path.join(s.home, '.mindrian');
  fs.mkdirSync(process.env.MINDRIAN_HOME, { recursive: true });
  return process.env.MINDRIAN_HOME;
}

function restoreHome() {
  Object.keys(SAVED).forEach(function (k) {
    if (SAVED[k] === undefined) delete process.env[k];
    else process.env[k] = SAVED[k];
  });
}

// rows(tv, evaluated, misses, roomBound) -> evaluated denominator rows plus glyph-miss rows.
function rows(tv, evaluated, misses, roomBound) {
  const out = [];
  function extra(r) {
    if (roomBound !== undefined) r.room_bound = roomBound;
    return r;
  }
  for (let i = 0; i < evaluated; i += 1) {
    out.push(extra({ ts: i, policy_id: 'voice-turn-evaluated', template_version: tv, result: 'evaluated', session_id: 's' }));
  }
  for (let i = 0; i < misses; i += 1) {
    out.push(extra({ ts: i, policy_id: 'voice-glyph-present', template_version: tv, result: 'fire', session_id: 's' }));
  }
  return out;
}

function writeRows(fp, list) {
  fs.writeFileSync(fp, list.map(function (r) { return JSON.stringify(r); }).join('\n') + (list.length ? '\n' : ''), 'utf8');
}

function livePath(home) { return path.join(home, 'voice-style.jsonl'); }
function modePath(home) { return path.join(home, 'voice-reminder-mode.json'); }
function readMode(home) { return JSON.parse(fs.readFileSync(modePath(home), 'utf8')); }

function revert(now) {
  const mod = require(LOG_MOD);
  assert.strictEqual(typeof mod.checkReminderRevert, 'function', 'checkReminderRevert is not exported');
  return mod.checkReminderRevert({ now: now || Date.parse('2026-12-16T10:00:00Z') });
}

// seedBaseline(home, tv7evaluated, tv7misses) -> runs the first check so the baseline is stored.
function seedBaseline(home, ev, miss) {
  writeRows(livePath(home), rows('7', ev, miss));
  revert();
  return readMode(home);
}

// ---------------------------------------------------------------------------
// Revert legs (414-04)
// ---------------------------------------------------------------------------
try {
  leg('R1', 'first run with 300 evaluated v7 rows and 3 misses stores baseline 0.01, mode cadence', function () {
    const home = useHome();
    writeRows(livePath(home), rows('7', 300, 3));
    revert();
    const m = readMode(home);
    assert.strictEqual(m.mode, 'cadence');
    assert.ok(Math.abs(m.baseline_rate - 0.01) < 1e-9, 'baseline_rate ' + m.baseline_rate);
    assert.strictEqual(m.baseline_n, 300);
    assert.ok(typeof m.at === 'string' && m.at.length > 0, 'at is missing');
  });

  leg('R2', 'thin v7 data (under 200 evaluated) or no v7 data gives baseline 0.008', function () {
    let home = useHome();
    writeRows(livePath(home), rows('7', 150, 9));
    revert();
    assert.strictEqual(readMode(home).baseline_rate, 0.008, 'thin case');
    home = useHome();
    revert();
    const m = readMode(home);
    assert.strictEqual(m.baseline_rate, 0.008, 'no data case');
    assert.strictEqual(m.mode, 'cadence');
  });

  leg('R3', 'the stored baseline 0.01 survives rotation when no v7 row is left', function () {
    const home = useHome();
    seedBaseline(home, 300, 3);
    fs.renameSync(livePath(home), livePath(home) + '.1');
    writeRows(livePath(home) + '.1', rows('8', 50, 0, true)); // a second rotation drops every v7 row
    writeRows(livePath(home), rows('8', 50, 0, true));
    revert();
    const m = readMode(home);
    assert.ok(Math.abs(m.baseline_rate - 0.01) < 1e-9, 'baseline_rate ' + m.baseline_rate);
    assert.strictEqual(m.baseline_n, 300);
    assert.strictEqual(m.mode, 'cadence');
  });

  leg('R4', 'v8 room rows at 2.1 times the baseline revert to mode every with reverted_at and v8_rate', function () {
    const home = useHome();
    seedBaseline(home, 300, 3);
    writeRows(livePath(home), rows('7', 300, 3).concat(rows('8', 1000, 21, true)));
    const now = Date.parse('2026-12-16T11:00:00Z');
    const rec = revert(now);
    const m = readMode(home);
    assert.strictEqual(m.mode, 'every');
    assert.ok(Math.abs(m.v8_rate - 0.021) < 1e-9, 'v8_rate ' + m.v8_rate);
    assert.strictEqual(m.reverted_at, new Date(now).toISOString());
    assert.ok(Math.abs(m.baseline_rate - 0.01) < 1e-9, 'baseline kept');
    assert.strictEqual(rec && rec.mode, 'every', 'the return value is the record');
  });

  leg('R5', 'v8 room rows at 1.9 times the baseline do not revert', function () {
    const home = useHome();
    seedBaseline(home, 300, 3);
    writeRows(livePath(home), rows('8', 1000, 19, true));
    revert();
    assert.strictEqual(readMode(home).mode, 'cadence');
  });

  leg('R6', 'no revert under 200 evaluated or under 5 misses', function () {
    let home = useHome();
    seedBaseline(home, 300, 3);
    writeRows(livePath(home), rows('8', 150, 10, true));
    revert();
    assert.strictEqual(readMode(home).mode, 'cadence', 'under 200 evaluated');
    home = useHome();
    seedBaseline(home, 0, 0); // baseline 0.008
    writeRows(livePath(home), rows('8', 200, 4, true)); // rate 0.02 > 0.016, but 4 misses
    revert();
    assert.strictEqual(readMode(home).mode, 'cadence', 'under 5 misses');
  });

  leg('R7', 'v8 rows with room_bound false and a high miss rate do not revert', function () {
    const home = useHome();
    seedBaseline(home, 300, 3);
    writeRows(livePath(home), rows('8', 1000, 100, false).concat(rows('8', 50, 0, true)));
    revert();
    assert.strictEqual(readMode(home).mode, 'cadence');
  });

  leg('R8', 'with mode every stored, a low rate leaves mode every (no re-arm)', function () {
    const home = useHome();
    const stored = { mode: 'every', baseline_rate: 0.01, baseline_n: 300, at: '2026-12-01T00:00:00.000Z', reverted_at: '2026-12-02T00:00:00.000Z', v8_rate: 0.03 };
    fs.writeFileSync(modePath(home), JSON.stringify(stored), 'utf8');
    writeRows(livePath(home), rows('8', 1000, 0, true));
    const rec = revert();
    assert.deepStrictEqual(readMode(home), stored);
    assert.strictEqual(rec && rec.mode, 'every');
  });
} finally {
  restoreHome();
}

// ---------------------------------------------------------------------------
// Spawned legs (R9, R10)
// ---------------------------------------------------------------------------
function killDaemon(env) {
  try {
    const pf = path.join(env.MINDRIAN_ROOMS_HOME, '.rooms', 'daemon', 'mcp-daemon.json');
    const rec = JSON.parse(fs.readFileSync(pf, 'utf8'));
    if (rec && Number.isInteger(rec.pid) && rec.pid > 1) process.kill(rec.pid, 'SIGTERM');
  } catch (_e) { /* no daemon */ }
}

leg('R9', 'the coordinator writes the mode file with MINDRIAN_MCP_FIRST=cli and with it unset', function () {
  [true, false].forEach(function (cli) {
    const s = scratch('vc414-r9-');
    const env = iso.isolatedEnv(s);
    if (cli) env.MINDRIAN_MCP_FIRST = 'cli';
    else delete env.MINDRIAN_MCP_FIRST;
    let res;
    try {
      res = spawnSync(path.join(s.bin, 'node'), [COORD], {
        cwd: s.root, env: env, input: JSON.stringify({ source: 'startup', session_id: 'sess-414-04-r9' }),
        encoding: 'utf8', timeout: 60000,
      });
    } finally {
      if (cli) killDaemon(env);
    }
    const tag = cli ? 'cli' : 'unset';
    assert.strictEqual(res.status, 0, tag + ' exit ' + res.status);
    JSON.parse(res.stdout); // exactly one JSON envelope
    const mp = path.join(env.MINDRIAN_HOME, 'voice-reminder-mode.json');
    assert.ok(fs.existsSync(mp), tag + ': mode file missing');
    assert.strictEqual(JSON.parse(fs.readFileSync(mp, 'utf8')).mode, 'cadence', tag);
  });
});

leg('R10', 'check-voice-style rows carry room_bound true in a room cwd and false outside any room', function () {
  const s = scratch('vc414-r10-');
  const env = iso.isolatedEnv(s);
  const room = path.join(s.rooms, 'room-414-04');
  fs.mkdirSync(room, { recursive: true });
  fs.writeFileSync(path.join(room, '.room-root'), '', 'utf8');
  const outside = path.join(s.root, 'elsewhere');
  fs.mkdirSync(outside, { recursive: true });
  const logPath = path.join(env.MINDRIAN_HOME, 'voice-style.jsonl');
  const BLUE = '\u{1F7E6}';
  function stop(cwd, sid) {
    const fp = path.join(s.root, 'transcript-' + sid + '.jsonl');
    const lines = [
      { type: 'user', message: { role: 'user', content: 'What should I test first?' } },
      { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: BLUE + ' Larry | MindrianOS\n\nStart with the riskiest belief.' }] } },
    ];
    fs.writeFileSync(fp, lines.map(function (l) { return JSON.stringify(l); }).join('\n') + '\n', 'utf8');
    const before = fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf8').split('\n').filter(Boolean).length : 0;
    const res = spawnSync(path.join(s.bin, 'node'), [CHECK], {
      cwd: cwd, env: env, encoding: 'utf8', timeout: 60000,
      input: JSON.stringify({ hook_event_name: 'Stop', transcript_path: fp, session_id: sid, cwd: cwd }),
    });
    assert.strictEqual(res.status, 0, 'exit ' + res.status);
    const all = fs.readFileSync(logPath, 'utf8').split('\n').filter(Boolean).map(function (l) { return JSON.parse(l); });
    const fresh = all.slice(before);
    assert.ok(fresh.length > 0, 'no new row for ' + sid);
    return fresh;
  }
  const inRoom = stop(room, 'sess-414-04-in');
  inRoom.forEach(function (r) { assert.strictEqual(r.room_bound, true, 'in room: ' + JSON.stringify(r.room_bound)); });
  const noRoom = stop(outside, 'sess-414-04-out');
  noRoom.forEach(function (r) { assert.strictEqual(r.room_bound, false, 'no room: ' + JSON.stringify(r.room_bound)); });
});

// Cadence legs (414-05)
//   C1  shouldEmitVoiceReminder(text, env, ctx) truth table.
//   C2  20 room prompts emit the line on prompts 1, 6, 11 and 16; a slash prompt does not count.
//       C2 and C3 check the counter first, then the emission; the emission part needs the rule of Task 3.
//   C3  a .compact file resets the count: prompt 4 emits, the file is gone, prompt 9 emits next.
//   C4  the turn marker holds nc after endTurn; a marker without nc reads as 0.
//   C5  the voice line comes before ## GRAPH FINDINGS (D-16 place).
//   C6  20 prompts with no room emit 0 lines.
//   C7  the coordinator writes the .compact file only for source compact and a safe id.
//   C8  mode every in voice-reminder-mode.json: 20 of 20 in a room, 0 with no room.
//   C9  the revert still runs with MINDRIAN_MCP_FIRST=cli (a compact payload on stdin).
const DISPATCH = path.join(REPO, 'scripts', 'userprompt-dispatch.cjs');
const ID = require(path.join(REPO, 'lib', 'hmi', 'larry-identity.cjs'));
const LINE = ID.REMINDER_LINE;

function countLine(hay) {
  let n = 0;
  let i = hay.indexOf(LINE);
  while (i !== -1) { n += 1; i = hay.indexOf(LINE, i + LINE.length); }
  return n;
}

// cadenceBox() -> a scratch with an isolated env (flag unset), one room with a .room-root sentinel and an outside folder.
function cadenceBox() {
  const s = scratch('vc414-c-');
  const env = iso.isolatedEnv(s);
  delete env.MINDRIAN_MCP_FIRST;
  const room = path.join(s.rooms, 'room-414-05');
  fs.mkdirSync(room, { recursive: true });
  fs.writeFileSync(path.join(room, '.room-root'), '', 'utf8');
  const outside = path.join(s.root, 'elsewhere');
  fs.mkdirSync(outside, { recursive: true });
  return { s: s, env: env, room: room, outside: outside, turns: path.join(s.home, '.mindrian', 'userprompt-turns') };
}

// prompt(box, cwd, sid, text) -> { n: count of the line in additionalContext, ctx, res }.
function prompt(box, cwd, sid, text) {
  const res = spawnSync(path.join(box.s.bin, 'node'), [DISPATCH], {
    cwd: cwd, env: box.env, encoding: 'utf8', timeout: 60000,
    input: JSON.stringify({ hook_event_name: 'UserPromptSubmit', prompt: text, session_id: sid, cwd: cwd }),
  });
  let ctx = '';
  try {
    const o = JSON.parse(res.stdout);
    ctx = o && o.hookSpecificOutput && typeof o.hookSpecificOutput.additionalContext === 'string' ? o.hookSpecificOutput.additionalContext : '';
  } catch (_e) { ctx = res.stdout || ''; }
  return { n: countLine(ctx), ctx: ctx, res: res };
}

// series(box, cwd, sid, count, hook) -> the 1-based run numbers that emitted the line. series.nc holds the marker nc
// read after each run (null when absent), so a leg can check the counter apart from the rule.
function series(box, cwd, sid, count, hook) {
  const hits = [];
  series.nc = [];
  for (let i = 1; i <= count; i += 1) {
    if (hook) hook(i);
    if (prompt(box, cwd, sid, 'what should I test first, step ' + i).n > 0) hits.push(i);
    let nc = null;
    try { nc = JSON.parse(fs.readFileSync(path.join(box.turns, sid + '.json'), 'utf8')).nc; } catch (_e) { nc = null; }
    series.nc.push(nc === undefined ? null : nc);
  }
  return hits;
}
function range(a, b) { const out = []; for (let i = a; i <= b; i += 1) out.push(i); return out; }

leg('C1', 'shouldEmitVoiceReminder truth table (room, index, mode, env)', function () {
  const f = ID.shouldEmitVoiceReminder;
  const room = function (i, extra) { return Object.assign({ roomBound: true, promptIndex: i }, extra || {}); };
  assert.strictEqual(f('', {}, room(1)), false, 'empty');
  assert.strictEqual(f('  /mos:x', {}, room(1)), false, 'slash');
  assert.strictEqual(f('hi', { MINDRIAN_VOICE_REMINDER: '0' }, room(1)), false, 'env 0');
  assert.strictEqual(f('hi', { MINDRIAN_VOICE_REMINDER: '0' }, room(2, { mode: 'every' })), false, 'env 0 beats mode every');
  for (let i = 1; i <= 20; i += 1) {
    assert.strictEqual(f('hi', {}, { roomBound: false, promptIndex: i }), false, 'no room ' + i);
    assert.strictEqual(f('hi', {}, { roomBound: false, promptIndex: i, mode: 'every' }), false, 'no room every ' + i);
    assert.strictEqual(f('hi', { MINDRIAN_VOICE_REMINDER: 'every' }, { roomBound: false, promptIndex: i }), false, 'no room env every ' + i);
    assert.strictEqual(f('hi', {}, room(i)), [1, 6, 11, 16].indexOf(i) !== -1, 'room ' + i);
    assert.strictEqual(f('hi', {}, room(i, { mode: 'every' })), true, 'mode every ' + i);
    assert.strictEqual(f('hi', { MINDRIAN_VOICE_REMINDER: 'every' }, room(i)), true, 'env every ' + i);
  }
  assert.strictEqual(f('hi', {}, room(null)), true, 'null index');
  assert.strictEqual(f('hi', {}, { roomBound: true }), true, 'undefined index');
  assert.strictEqual(f('hi', {}), false, 'no ctx');
});

leg('C2', '20 room prompts emit on 1, 6, 11, 16; a slash prompt does not advance the count', function () {
  const box = cadenceBox();
  const sid = 'sess-414-05-c2';
  const hits = series(box, box.room, sid, 20, function (i) {
    if (i === 4) assert.strictEqual(prompt(box, box.room, sid, '/mos:status').n, 0, 'slash prompt line');
  });
  assert.deepStrictEqual(series.nc, range(1, 20), 'counter (plumbing)');
  assert.deepStrictEqual(hits, [1, 6, 11, 16], 'emission (rule)');
});

leg('C3', 'a .compact file resets the count: prompt 4 emits, the file is gone, prompt 9 emits next', function () {
  const box = cadenceBox();
  const sid = 'sess-414-05-c3';
  const compact = path.join(box.turns, sid + '.compact');
  const hits = series(box, box.room, sid, 10, function (i) {
    if (i === 4) fs.writeFileSync(compact, '', 'utf8');
    if (i === 5) assert.ok(!fs.existsSync(compact), 'the .compact file is still there after prompt 4');
  });
  assert.deepStrictEqual(series.nc, [1, 2, 3, 1, 2, 3, 4, 5, 6, 7], 'counter (plumbing)');
  assert.deepStrictEqual(hits, [1, 4, 9], 'emission (rule)');
});

leg('C4', 'the marker holds nc after endTurn; a marker without nc reads as 0', function () {
  const box = cadenceBox();
  const sid = 'sess-414-05-c4';
  prompt(box, box.room, sid, 'one');
  prompt(box, box.room, sid, '/mos:status');
  prompt(box, box.room, sid, 'two');
  const mp = path.join(box.turns, sid + '.json');
  let m = JSON.parse(fs.readFileSync(mp, 'utf8'));
  assert.strictEqual(m.state, 'done', 'state');
  assert.strictEqual(m.nc, 2, 'nc after 2 plain prompts and 1 slash prompt');
  fs.writeFileSync(mp, JSON.stringify({ v: 1, k: 7, state: 'done', pending: 0, at: Date.now() }), 'utf8');
  const r = prompt(box, box.room, sid, 'three');
  m = JSON.parse(fs.readFileSync(mp, 'utf8'));
  assert.strictEqual(m.k, 8, 'k advances from the old marker');
  assert.strictEqual(m.nc, 1, 'a marker without nc reads as 0');
  assert.strictEqual(r.n, 1, 'prompt index 1 emits');
});

leg('C5', 'with a room cwd and graph findings on, the voice line comes before ## GRAPH FINDINGS', function () {
  const box = cadenceBox();
  fs.mkdirSync(path.join(box.s.rooms, '.rooms'), { recursive: true });
  fs.writeFileSync(path.join(box.s.rooms, '.rooms', 'registry.json'), JSON.stringify({ active: 'room-414-05', rooms: { 'room-414-05': { slug: 'room-414-05' } } }), 'utf8');
  fs.writeFileSync(path.join(box.room, '.proactive-intelligence.json'), JSON.stringify({ insights: [{ type: 'gap', message: 'fixture finding', confidence: 'high', times_shown: 0 }] }), 'utf8');
  const r = prompt(box, box.room, 'sess-414-05-c5', 'what should I test first');
  const at = r.ctx.indexOf(LINE);
  const gf = r.ctx.indexOf('## GRAPH FINDINGS');
  assert.strictEqual(r.n, 1, 'line count ' + r.n);
  assert.ok(gf !== -1, 'no GRAPH FINDINGS block rendered (fixture finding missing or over the 200 ms findings budget)');
  assert.ok(at < gf, 'the line comes after GRAPH FINDINGS');
});

leg('C6', '20 prompts with no room emit 0 lines', function () {
  const box = cadenceBox();
  const hits = series(box, box.outside, 'sess-414-05-c6', 20);
  assert.deepStrictEqual(hits, []);
});

function coordinator(box, payload, cli) {
  const env = Object.assign({}, box.env);
  if (cli) env.MINDRIAN_MCP_FIRST = 'cli';
  else delete env.MINDRIAN_MCP_FIRST;
  let res;
  try {
    res = spawnSync(path.join(box.s.bin, 'node'), [COORD], {
      cwd: box.s.root, env: env, encoding: 'utf8', timeout: 60000, input: JSON.stringify(payload),
    });
  } finally {
    if (cli) killDaemon(env);
  }
  assert.strictEqual(res.status, 0, 'coordinator exit ' + res.status);
  JSON.parse(res.stdout);
  return res;
}

leg('C7', 'the coordinator writes .compact only for source compact and a safe session id', function () {
  const box = cadenceBox();
  coordinator(box, { source: 'compact', session_id: 'sess-414-05-c7' });
  assert.ok(fs.existsSync(path.join(box.turns, 'sess-414-05-c7.compact')), 'compact: no file');
  coordinator(box, { source: 'startup', session_id: 'sess-414-05-c7b' });
  assert.ok(!fs.existsSync(path.join(box.turns, 'sess-414-05-c7b.compact')), 'startup: a file');
  coordinator(box, { source: 'compact', session_id: '../escape' });
  const names = fs.existsSync(box.turns) ? fs.readdirSync(box.turns) : [];
  assert.deepStrictEqual(names.filter(function (n) { return /escape/.test(n); }), [], 'unsafe id wrote a file');
  assert.ok(!fs.existsSync(path.join(box.s.home, '.mindrian', 'escape.compact')), 'unsafe id escaped the folder');
});

leg('C8', 'mode every: 20 of 20 room prompts emit, 0 of 20 with no room', function () {
  const box = cadenceBox();
  fs.mkdirSync(box.env.MINDRIAN_HOME, { recursive: true });
  fs.writeFileSync(path.join(box.env.MINDRIAN_HOME, 'voice-reminder-mode.json'), JSON.stringify({ mode: 'every' }), 'utf8');
  assert.strictEqual(series(box, box.room, 'sess-414-05-c8', 20).length, 20, 'room');
  assert.strictEqual(series(box, box.outside, 'sess-414-05-c8b', 20).length, 0, 'no room');
});

leg('C9', 'the revert still runs with MINDRIAN_MCP_FIRST=cli and a compact payload', function () {
  const box = cadenceBox();
  coordinator(box, { source: 'compact', session_id: 'sess-414-05-c9' }, true);
  const mp = path.join(box.env.MINDRIAN_HOME, 'voice-reminder-mode.json');
  assert.ok(fs.existsSync(mp), 'mode file missing');
  assert.strictEqual(JSON.parse(fs.readFileSync(mp, 'utf8')).mode, 'cadence');
});

// ---------------------------------------------------------------------------
scratches.forEach(function (s) {
  try { fs.rmSync(s.root, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
});
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
