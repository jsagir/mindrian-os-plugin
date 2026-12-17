#!/usr/bin/env node
'use strict';
/*
 * Phase 416 lane L1b (416-DESIGN 3.2, 3.3, 3.5; ruling R1): scripts/session-start shows the room THIS session
 * is bound to, read through lib/core/session-room-truth.cjs, never registry.active.
 *
 * B1  session A bound to room-a, registry.active room-b, cwd ~      -> context names room-a, not room-b
 * B2  session C unbound, cwd ~, two rooms                          -> NO_ROOM_WORDS + HINT_MANY, no menus
 * B3  session C unbound, cwd ~, one room                           -> HINT_ONE names it
 * B4  empty registry                                               -> the cold start is kept
 * B5  cwd inside room-a, no binding                                -> binding written, context names room-a
 * B5s cwd inside a sealed room, no binding                         -> no binding written, no room context
 * B5u cwd inside an unlisted room folder                           -> no binding written
 * B6  stdin an open pipe that is never closed                      -> the hook still ends; env id is used
 * B6t stdin /dev/null and no id at all                             -> ends, unbound words
 * B7  install-state snapshot uses checkSurface: the JSON-escaped statusLine command reads ok true
 * B8  the graph catch-up call passes --session with the hook stdin session id
 *
 * Each run gets its own isolated home (tests/helpers/isolated-home-36925.cjs). MINDRIAN_ROOMS_HOME and
 * MINDRIAN_ROOMS_ROOT are the rooms home of that isolated home. Runs go in parallel; stdout and stderr go
 * to files so a detached background job cannot hold the call open.
 */
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const HOOK = path.join(ROOT, 'scripts', 'session-start');
const { mkIsolatedHome, dashGuard } = require('./helpers/isolated-home-36925.cjs');
const truth = require(path.join(ROOT, 'lib', 'core', 'session-room-truth.cjs'));
const { addSessionRoom } = require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs'));

const MODE_MENU_TEXT = 'Just Talk';
const COLD_MENU_TEXT = 'Get started:';
const TAIL = 'Nothing from this talk is filed until a room is bound.';

function mkRoom(roomsHome, slug, project) {
  const dir = path.join(roomsHome, slug);
  fs.mkdirSync(path.join(dir, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.room-root'), '');
  fs.writeFileSync(path.join(dir, 'STATE.md'), '---\nproject: ' + project + '\n---\n# ' + slug + '\n');
  return dir;
}

function writeRegistry(roomsHome, active, slugs, extra) {
  const rooms = {};
  for (const s of slugs) rooms[s] = Object.assign({ path: path.join(roomsHome, s), status: 'active' }, (extra && extra[s]) || {});
  fs.mkdirSync(path.join(roomsHome, '.rooms'), { recursive: true });
  fs.writeFileSync(path.join(roomsHome, '.rooms', 'registry.json'), JSON.stringify({ active, rooms }, null, 2));
}

function bind(roomsHome, sessionId, slug) {
  const r = addSessionRoom(sessionId, slug, { home: roomsHome });
  assert.ok(r && r.effective === true, 'fixture bind failed: ' + JSON.stringify(r));
}

function bindingPrimary(roomsHome, sessionId) {
  try {
    return JSON.parse(fs.readFileSync(path.join(roomsHome, '.rooms', 'sessions', sessionId + '.json'), 'utf8')).primary || null;
  } catch (_e) { return null; }
}

// Spawn the hook. opts: { iso, cwd, stdin: string|'open'|'ignore', env }
function runHook(key, opts) {
  const o = opts || {};
  const iso = o.iso;
  const runDir = path.join(iso.home, 'runs', key);
  fs.mkdirSync(runDir, { recursive: true });
  const tmp = path.join(iso.home, 'tmp');
  fs.mkdirSync(tmp, { recursive: true });
  const env = {
    PATH: process.env.PATH || '/usr/bin:/bin',
    HOME: iso.home,
    USERPROFILE: iso.home,
    TMPDIR: tmp,
    PWD: o.cwd,
    MINDRIAN_ROOMS_HOME: iso.roomsHome,
    MINDRIAN_ROOMS_ROOT: iso.roomsHome,
    CLAUDE_PLUGIN_ROOT: ROOT,
    SESSION_START_NODE_PREFLIGHT_SKIP: '1',
    MINDRIAN_DOGFOOD_DRAIN_SKIP: '1',
    SCOUT_CADENCE_SKIP: '1',
    MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9',
    MINDRIAN_BRAIN_PREWARM_TIMEOUT_MS: '1000',
  };
  Object.assign(env, o.env || {});
  const outPath = path.join(runDir, 'stdout');
  const errPath = path.join(runDir, 'stderr');
  const outFd = fs.openSync(outPath, 'w');
  const errFd = fs.openSync(errPath, 'w');
  const stdinMode = (o.stdin === 'ignore') ? 'ignore' : 'pipe';
  const t0 = Date.now();
  return new Promise((resolve) => {
    const child = spawn('bash', [HOOK], { cwd: o.cwd, env, stdio: [stdinMode, outFd, errFd] });
    fs.closeSync(outFd);
    fs.closeSync(errFd);
    let killed = false;
    const timer = setTimeout(() => { killed = true; try { child.kill('SIGKILL'); } catch (_e) { /* gone */ } }, o.timeoutMs || 300000);
    if (stdinMode === 'pipe') {
      child.stdin.on('error', () => { /* the hook may close its end first */ });
      if (o.stdin !== 'open') child.stdin.end(typeof o.stdin === 'string' ? o.stdin : '');
    }
    child.on('exit', (code, signal) => {
      clearTimeout(timer);
      if (stdinMode === 'pipe' && o.stdin === 'open') { try { child.stdin.destroy(); } catch (_e) { /* closed */ } }
      const ms = Date.now() - t0;
      const stdout = fs.readFileSync(outPath, 'utf8');
      let ctx = null;
      try {
        const p = JSON.parse(stdout);
        ctx = (p.hookSpecificOutput && p.hookSpecificOutput.additionalContext) || p.additional_context || '';
      } catch (_e) { ctx = null; }
      resolve({ key, code, signal, killed, ms, stdout, stderr: fs.readFileSync(errPath, 'utf8'), ctx });
    });
  });
}

function hookJson(sessionId, cwd) {
  return JSON.stringify({ session_id: sessionId, transcript_path: '/dev/null', cwd: cwd, hook_event_name: 'SessionStart', source: 'startup' });
}

function assertRan(r) {
  assert.ok(!r.killed, r.key + ': killed after ' + r.ms + ' ms (hang)');
  assert.strictEqual(r.code, 0, r.key + ': exit ' + r.code + ' signal ' + r.signal + ' stderr tail: ' + r.stderr.slice(-400));
  assert.ok(typeof r.ctx === 'string', r.key + ': stdout is not the JSON envelope: ' + r.stdout.slice(0, 200));
}

async function main() {
  const results = [];
  let pass = 0;
  let fail = 0;
  function check(name, fn) {
    try { fn(); pass += 1; console.log('  ok   ' + name); }
    catch (e) { fail += 1; console.log('  FAIL ' + name + '\n       ' + String((e && e.message) || e).split('\n').join('\n       ')); }
  }

  // ---- fixtures ------------------------------------------------------------
  // Two rooms, registry.active room-b (another session's room).
  const two = mkIsolatedHome('416ss-two');
  mkRoom(two.roomsHome, 'room-a', 'Alpha Venture');
  mkRoom(two.roomsHome, 'room-b', 'Beta Venture');
  writeRegistry(two.roomsHome, 'room-b', ['room-a', 'room-b']);
  bind(two.roomsHome, 'sess-a', 'room-a');

  const one = mkIsolatedHome('416ss-one');
  mkRoom(one.roomsHome, 'room-a', 'Alpha Venture');
  writeRegistry(one.roomsHome, 'room-a', ['room-a']);

  const none = mkIsolatedHome('416ss-none');
  writeRegistry(none.roomsHome, '', []);

  const folder = mkIsolatedHome('416ss-folder');
  const folderA = mkRoom(folder.roomsHome, 'room-a', 'Alpha Venture');
  mkRoom(folder.roomsHome, 'room-b', 'Beta Venture');
  const sealedDir = mkRoom(folder.roomsHome, 'room-s', 'Sealed Venture');
  fs.writeFileSync(path.join(sealedDir, 'GUARDRAIL.md'), '# Guardrail\n\nDo not share.\n');
  const unlistedDir = mkRoom(folder.roomsHome, 'room-u', 'Unlisted Venture');
  writeRegistry(folder.roomsHome, 'room-b', ['room-a', 'room-b', 'room-s']);
  fs.mkdirSync(path.join(folderA, 'problem-definition'), { recursive: true });

  const surf = mkIsolatedHome('416ss-surface');
  writeRegistry(surf.roomsHome, '', []);
  fs.mkdirSync(path.join(surf.home, '.claude'), { recursive: true });
  const expectedCmd = 'bash "' + surf.home + '/.claude/statusline-mos"';
  fs.writeFileSync(path.join(surf.home, '.claude', 'settings.json'),
    JSON.stringify({ statusLine: { type: 'command', command: expectedCmd } }, null, 2));

  // ---- runs (a small pool: the hook is heavy and the machine may be loaded) --
  const jobs = [
    () => runHook('B1', { iso: two, cwd: two.home, stdin: hookJson('sess-a', two.home) }),
    () => runHook('B2', { iso: two, cwd: two.home, stdin: hookJson('sess-c', two.home) }),
    () => runHook('B3', { iso: one, cwd: one.home, stdin: hookJson('sess-c', one.home) }),
    () => runHook('B4', { iso: none, cwd: none.home, stdin: hookJson('sess-c', none.home) }),
    () => runHook('B5', { iso: folder, cwd: path.join(folderA, 'problem-definition'), stdin: hookJson('sess-d', path.join(folderA, 'problem-definition')) }),
    () => runHook('B5s', { iso: folder, cwd: sealedDir, stdin: hookJson('sess-s', sealedDir) }),
    () => runHook('B5u', { iso: folder, cwd: unlistedDir, stdin: hookJson('sess-u', unlistedDir) }),
    () => runHook('B6', { iso: two, cwd: two.home, stdin: 'open', env: { CLAUDE_CODE_SESSION_ID: 'sess-a' }, timeoutMs: 300000 }),
    () => runHook('B6t', { iso: two, cwd: two.home, stdin: 'ignore' }),
    () => runHook('B7', { iso: surf, cwd: surf.home, stdin: hookJson('sess-z', surf.home) }),
  ];
  const POOL = Number(process.env.T416_POOL || 3);
  const runs = [];
  let next = 0;
  await Promise.all(Array.from({ length: POOL }, async () => {
    while (next < jobs.length) { const j = jobs[next++]; runs.push(await j()); }
  }));
  const by = {};
  for (const r of runs) { by[r.key] = r; results.push(r.key + '=' + r.ms + 'ms'); }

  console.log('test-416-session-start-room (Phase 416 L1b)');
  console.log('  run times: ' + results.join(' '));

  check('B1 bound session A gets room-a whatever registry.active says', () => {
    const r = by.B1; assertRan(r);
    assert.ok(r.ctx.includes('You are scoped to the room: room-a'), 'B1: context does not name room-a');
    assert.ok(r.ctx.includes('Alpha Venture'), 'B1: context lacks the room-a project');
    assert.ok(!r.ctx.includes('scoped to the room: room-b'), 'B1: context names registry.active room-b');
    assert.ok(!r.ctx.includes(truth.NO_ROOM_WORDS), 'B1: a bound session got the no-room words');
  });

  check('B2 unbound session in ~ with two rooms gets the short no-room text and HINT_MANY', () => {
    const r = by.B2; assertRan(r);
    assert.ok(r.ctx.includes('[MindrianOS] ' + truth.NO_ROOM_WORDS + ' ' + truth.hintMany(2) + ' ' + TAIL),
      'B2: the no-room line is missing or not exact: ' + r.ctx.slice(-600));
    assert.ok(!r.ctx.includes(MODE_MENU_TEXT), 'B2: MODE_MENU text present');
    assert.ok(!r.ctx.includes(COLD_MENU_TEXT), 'B2: COLD_START_MENU text present');
    assert.ok(!r.ctx.includes('First install detected'), 'B2: new-user onboarding present');
    assert.ok(!r.ctx.includes('ACTIVE ROOM CONTEXT'), 'B2: a room context block is present');
    assert.ok(!r.ctx.includes('room-b') && !r.ctx.includes('Beta Venture'), 'B2: another session room (registry.active room-b) leaked');
  });

  check('B3 unbound session with one room gets HINT_ONE naming it', () => {
    const r = by.B3; assertRan(r);
    assert.ok(r.ctx.includes(truth.NO_ROOM_WORDS + ' ' + truth.hintOne('room-a') + ' ' + TAIL), 'B3: HINT_ONE line missing');
    assert.ok(!r.ctx.includes('ACTIVE ROOM CONTEXT'), 'B3: registry.active room-a injected without a binding');
    assert.ok(!r.ctx.includes(MODE_MENU_TEXT), 'B3: MODE_MENU text present');
  });

  check('B4 a machine with no rooms keeps the cold start onboarding', () => {
    const r = by.B4; assertRan(r);
    assert.ok(r.ctx.includes('[MindrianOS Onboarding] First install detected.') || r.ctx.includes('[MindrianOS Mode Routing]') || r.ctx.includes('[Update]'),
      'B4: cold start lost: ' + r.ctx.slice(-400));
    assert.ok(!r.ctx.includes(TAIL), 'B4: the no-room bind hint appeared with no rooms');
  });

  check('B5 a session started inside a listed room folder is bound to that room', () => {
    const r = by.B5; assertRan(r);
    assert.strictEqual(bindingPrimary(folder.roomsHome, 'sess-d'), 'room-a', 'B5: binding file not written for room-a');
    assert.ok(r.ctx.includes('You are scoped to the room: room-a'), 'B5: context does not name room-a');
  });

  check('B5s a sealed room folder is refused', () => {
    const r = by.B5s; assertRan(r);
    assert.strictEqual(bindingPrimary(folder.roomsHome, 'sess-s'), null, 'B5s: a sealed room was bound');
    assert.ok(!r.ctx.includes('ACTIVE ROOM CONTEXT'), 'B5s: room context injected for a sealed folder');
  });

  check('B5u an unlisted room folder is refused', () => {
    const r = by.B5u; assertRan(r);
    assert.strictEqual(bindingPrimary(folder.roomsHome, 'sess-u'), null, 'B5u: an unlisted folder was bound');
    assert.ok(!r.ctx.includes('scoped to the room: room-u'), 'B5u: room context injected for an unlisted folder');
  });

  check('B6 an open stdin pipe never hangs the hook; CLAUDE_CODE_SESSION_ID is the fallback id', () => {
    const r = by.B6; assertRan(r);
    assert.ok(r.ctx.includes('You are scoped to the room: room-a'), 'B6: env session id not used');
  });

  check('B6t stdin /dev/null and no id: the hook ends with the unbound words', () => {
    const r = by.B6t; assertRan(r);
    assert.ok(r.ctx.includes(truth.NO_ROOM_WORDS), 'B6t: no-room words missing');
    assert.ok(!r.ctx.includes('scoped to the room: room-b'), 'B6t: registry.active room-b injected');
  });

  check('B7 the install-state snapshot reads the JSON-escaped statusLine command as ok', () => {
    const r = by.B7; assertRan(r);
    const rec = JSON.parse(fs.readFileSync(path.join(surf.home, '.mindrian', 'install-state.json'), 'utf8'));
    const s = (rec.surfaces || []).find((x) => x.id === 'settings-statusline-command');
    assert.ok(s, 'B7: no settings-statusline-command surface in the snapshot');
    assert.strictEqual(s.ok, true, 'B7: ok is ' + s.ok + ', observed ' + JSON.stringify(s.observed));
    assert.strictEqual(s.observed, expectedCmd, 'B7: observed is not the statusLine.command value');
    for (const k of ['id', 'path', 'check_kind', 'expected', 'observed', 'ok']) assert.ok(k in s, 'B7: snapshot field ' + k + ' missing');
    assert.strictEqual(s.expected, 'bash "$HOME/.claude/statusline-mos"', 'B7: expected must stay the manifest value');
  });

  check('B8 the graph catch-up call passes --session with the hook session id', () => {
    const src = fs.readFileSync(HOOK, 'utf8');
    const line = src.split('\n').find((l) => l.includes('graph-catchup.cjs') && l.includes('--trigger session_start'));
    assert.ok(line, 'B8: graph-catchup call not found');
    assert.ok(/--session "\$\{?HOOK_SESSION/.test(line), 'B8: graph-catchup call lacks --session "$HOOK_SESSION": ' + line.trim());
  });

  check('no em or en dash in the hook or this test', () => {
    assert.deepStrictEqual(dashGuard([HOOK, __filename]), []);
  });

  console.log('test-416-session-start-room: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
