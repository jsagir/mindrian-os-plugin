#!/usr/bin/env node
'use strict';

/*
 * tests/test-367-card-ledger.cjs -- Phase 367 plans 04 and 08.
 *
 * OR-1 (owner card 2026-11-26): a CLI card answer is the human's approve. Design
 * section 6 (host-attested card answers): the PostToolUse AskUserQuestion hook
 * scripts/card-answer-ledger.cjs writes signed spool files under
 * ~/.mindrian/card-answers/<room key>/; the catch-up runner (plan 367-08) turns
 * each valid file into one confirmed decision.
 *
 * Groups (argv[2]): keys (K1-K5), hook (H1-H12), drain (plan 367-08), all.
 *
 * Canon Part 8: every leg runs under an isolated HOME (mkdtemp; HOME and
 * USERPROFILE set for children) and an isolated MINDRIAN_ROOMS_HOME. No
 * network, no Brain.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync, spawn } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const ROOM_KEY = path.join(REPO, 'lib', 'core', 'room-key.cjs');
const PKF = path.join(REPO, 'lib', 'core', 'private-key-file.cjs');
const HOOK = path.join(REPO, 'scripts', 'card-answer-ledger.cjs');
const FIX = path.join(REPO, 'tests', 'fixtures', '367');

// ---------------------------------------------------------------- harness

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + detail : '')); }
}

const ROOTS = [];
process.on('exit', () => {
  for (const r of ROOTS) {
    try { fs.rmSync(r, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  }
});

function mkTmp(label) {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-367-card-' + label + '-'));
  ROOTS.push(r);
  return r;
}

// One isolated HOME for this process and every child. Set before any lib
// module computes os.homedir().
const HOME = mkTmp('home');
const ROOMS_HOME = path.join(HOME, 'rooms');
fs.mkdirSync(ROOMS_HOME, { recursive: true });
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS_HOME;
process.env.MOS_NO_GRAPH_CATCHUP = '1';
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_ACTIVE_SESSION_ID;

function childEnv(extra) {
  const env = Object.assign({}, process.env, { HOME, USERPROFILE: HOME, MINDRIAN_ROOMS_HOME: ROOMS_HOME });
  delete env.CLAUDE_CODE_SESSION_ID;
  delete env.MINDRIAN_ACTIVE_SESSION_ID;
  return Object.assign(env, extra || {});
}

function tryRequire(p) {
  try { return require(p); } catch (e) { return { __error: e }; }
}

function mode(p) { return fs.statSync(p).mode & 0o777; }

// ---------------------------------------------------------------- group keys

function groupKeys() {
  console.log('\n# keys (K1-K5)');
  const rk = tryRequire(ROOM_KEY);
  const pk = tryRequire(PKF);
  if (rk.__error || pk.__error) {
    check('K0 room-key.cjs and private-key-file.cjs load', false, String((rk.__error || pk.__error).message));
    return;
  }

  // K1
  const base = mkTmp('k1');
  const dirA = path.join(base, 'roomA');
  fs.mkdirSync(dirA);
  fs.writeFileSync(path.join(dirA, 'f.txt'), 'x');
  const expect = crypto.createHash('sha256').update(fs.realpathSync(dirA)).digest('hex');
  check('K1 roomKey is sha256 hex of realpath', rk.roomKey(dirA) === expect, rk.roomKey(dirA));
  const copy = path.join(base, 'roomA-copy');
  fs.cpSync(dirA, copy, { recursive: true });
  check('K1 a copied folder gets a different key', rk.roomKey(copy) !== rk.roomKey(dirA));
  const link = path.join(base, 'roomA-link');
  let linked = true;
  try { fs.symlinkSync(dirA, link, 'dir'); } catch (_e) { linked = false; }
  if (linked) check('K1 a symlink to the folder gets the same key', rk.roomKey(link) === rk.roomKey(dirA));
  check('K1 a missing folder gives null', rk.roomKey(path.join(base, 'nope')) === null);
  check('K1 cardSpoolDirFor joins the spool root and the key',
    rk.cardSpoolDirFor(dirA) === path.join(HOME, '.mindrian', 'card-answers', expect));
  check('K1 cardSpoolDirFor of a missing folder is null', rk.cardSpoolDirFor(path.join(base, 'nope')) === null);
  check('K1 cardSpoolRoot and cardKeyPath sit under ~/.mindrian',
    rk.cardSpoolRoot() === path.join(HOME, '.mindrian', 'card-answers')
      && rk.cardKeyPath() === path.join(HOME, '.mindrian', 'card-key'));

  // K2
  const cj = rk.canonicalJson({ b: 1, a: { d: [3, { z: 1, y: 2 }], c: 'x' } });
  check('K2 canonicalJson sorts keys at every level and keeps array order',
    cj === '{"a":{"c":"x","d":[3,{"y":2,"z":1}]},"b":1}', cj);
  const keyHex = crypto.randomBytes(32).toString('hex');
  const rec = { v: 1, room_key: 'k', chosen: 'Alpha', question: 'Q?' };
  const want = crypto.createHmac('sha256', Buffer.from(keyHex, 'hex'))
    .update(Buffer.from(rk.canonicalJson(rec), 'utf8')).digest('hex');
  const mac1 = rk.cardMac(keyHex, rec);
  const mac2 = rk.cardMac(keyHex, Object.assign({ mac: 'whatever' }, rec));
  check('K2 cardMac equals HMAC-SHA256 over canonicalJson', mac1 === want, mac1);
  check('K2 cardMac ignores the mac field', mac2 === want);
  check('K2 a changed field changes the mac', rk.cardMac(keyHex, Object.assign({}, rec, { chosen: 'Beta' })) !== want);

  // K3
  const kdir = path.join(mkTmp('k3'), 'sub', 'keys');
  const kfile = path.join(kdir, 'card-key');
  const r1 = pk.createPrivateFileOnce(kfile, 'first');
  check('K3 first create returns created true', r1 && r1.ok === true && r1.created === true, JSON.stringify(r1));
  if (process.platform !== 'win32') {
    check('K3 the file is 0600', mode(kfile) === 0o600, mode(kfile).toString(8));
    check('K3 the folder is 0700', mode(kdir) === 0o700, mode(kdir).toString(8));
  }
  const r2 = pk.createPrivateFileOnce(kfile, 'second');
  check('K3 a second call returns created false', r2 && r2.ok === true && r2.created === false, JSON.stringify(r2));
  check('K3 the bytes are unchanged', fs.readFileSync(kfile, 'utf8') === 'first');
  check('K3 no temp file is left behind', fs.readdirSync(kdir).length === 1, fs.readdirSync(kdir).join(','));
  // Concurrent creators.
  const cdir = path.join(mkTmp('k3c'), 'k');
  const cfile = path.join(cdir, 'card-key');
  const script = 'const pk=require(' + JSON.stringify(PKF) + ');const r=pk.createPrivateFileOnce(' + JSON.stringify(cfile)
    + ',String(process.pid));process.stdout.write(JSON.stringify(r));';
  const kids = [];
  for (let i = 0; i < 2; i++) kids.push(spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', env: childEnv() }));
  // spawnSync is serial; run a true race with async children too.
  const results = kids.map((k) => { try { return JSON.parse(k.stdout); } catch (_e) { return null; } });
  check('K3 two serial children give exactly one creator',
    results.filter((r) => r && r.ok && r.created).length === 1, JSON.stringify(results));
  return raceK3(pk, rk).then(() => {
    // K4
    const k4 = mkTmp('k4');
    const good = path.join(k4, 'good');
    fs.writeFileSync(good, '  secret-text \n', { mode: 0o600 });
    fs.chmodSync(good, 0o600);
    check('K4 readPrivateFileUtf8 returns the trimmed text', pk.readPrivateFileUtf8(good) === 'secret-text');
    const ln = path.join(k4, 'link');
    let ok = true;
    try { fs.symlinkSync(good, ln); } catch (_e) { ok = false; }
    if (ok) check('K4 a symlink gives null', pk.readPrivateFileUtf8(ln) === null);
    if (process.platform !== 'win32') {
      const loose = path.join(k4, 'loose');
      fs.writeFileSync(loose, 'x');
      fs.chmodSync(loose, 0o644);
      check('K4 group or other bits give null', pk.readPrivateFileUtf8(loose) === null);
      const grp = path.join(k4, 'grp');
      fs.writeFileSync(grp, 'x');
      fs.chmodSync(grp, 0o640);
      check('K4 a group read bit gives null', pk.readPrivateFileUtf8(grp) === null);
    }
    check('K4 a missing file gives null', pk.readPrivateFileUtf8(path.join(k4, 'missing')) === null);
    const empty = path.join(k4, 'empty');
    fs.writeFileSync(empty, '  \n', { mode: 0o600 });
    check('K4 an empty file gives null', pk.readPrivateFileUtf8(empty) === null);

    // K5
    const av2 = spawnSync(process.execPath, [path.join(REPO, 'tests', 'test-av2-answered-via.cjs')],
      { encoding: 'utf8', env: childEnv(), timeout: 120000 });
    check('K5 tests/test-av2-answered-via.cjs passes after the answer-route refactor', av2.status === 0,
      (av2.stdout || '').split('\n').filter((l) => /FAIL/.test(l)).slice(0, 3).join(' | '));
    const src = fs.readFileSync(path.join(REPO, 'lib', 'mcp', 'answer-route.cjs'), 'utf8');
    check('K5 answer-route reads the token through readPrivateFileUtf8', /readPrivateFileUtf8\(/.test(src));
  });
}

function raceK3(pk) {
  const dir = path.join(mkTmp('k3r'), 'k');
  const file = path.join(dir, 'card-key');
  const script = 'const pk=require(' + JSON.stringify(PKF) + ');'
    + 'const t=Date.now()+300;while(Date.now()<t){}'
    + 'const r=pk.createPrivateFileOnce(' + JSON.stringify(file) + ',String(process.pid));process.stdout.write(JSON.stringify(r));';
  const runs = [0, 1, 2, 3].map(() => new Promise((resolve) => {
    const c = spawn(process.execPath, ['-e', script], { env: childEnv() });
    let out = '';
    c.stdout.on('data', (d) => { out += d; });
    c.on('close', () => { try { resolve(JSON.parse(out)); } catch (_e) { resolve(null); } });
  }));
  return Promise.all(runs).then((rs) => {
    check('K3 four concurrent children give exactly one creator',
      rs.filter((r) => r && r.ok && r.created).length === 1 && rs.every((r) => r && r.ok), JSON.stringify(rs));
    const content = fs.readFileSync(file, 'utf8');
    check('K3 the winner bytes are one pid', /^\d+$/.test(content), content);
  });
}

// ---------------------------------------------------------------- group hook

function fixture(name) {
  return JSON.parse(fs.readFileSync(path.join(FIX, name), 'utf8'));
}

// A minimal room for the hook legs: a folder with a .room-root sentinel (the hook opens no room.db).
function mkRoom(slug, parentDir) {
  const dir = path.join(parentDir || ROOMS_HOME, slug);
  fs.mkdirSync(path.join(dir, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.room-root'), slug + '\n');
  fs.writeFileSync(path.join(dir, 'ROOM.md'), '# ' + slug + '\n');
  return dir;
}

function writeRegistry(rooms, active) {
  const reg = { version: 1, rooms: {} };
  for (const r of rooms) reg.rooms[r.slug] = { path: path.relative(ROOMS_HOME, r.dir), parent: r.parent || null };
  if (active) reg.active = active;
  fs.mkdirSync(path.join(ROOMS_HOME, '.rooms'), { recursive: true });
  fs.writeFileSync(path.join(ROOMS_HOME, '.rooms', 'registry.json'), JSON.stringify(reg, null, 2));
}

function bindSession(sessionId, slug) {
  const sb = require(path.join(REPO, 'lib', 'core', 'session-binding.cjs'));
  return sb.writeSessionBinding(sessionId, { bound: [slug], primary: slug }, { home: ROOMS_HOME });
}

function unbindAll() {
  try { fs.rmSync(path.join(ROOMS_HOME, '.rooms', 'sessions'), { recursive: true, force: true }); } catch (_e) { /* ignore */ }
}

function clearSpool() {
  try { fs.rmSync(path.join(HOME, '.mindrian', 'card-answers'), { recursive: true, force: true }); } catch (_e) { /* ignore */ }
}

function runHook(stdinObj, extraEnv) {
  const input = typeof stdinObj === 'string' ? stdinObj : JSON.stringify(stdinObj);
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [HOOK], { input, encoding: 'utf8', env: childEnv(extraEnv), timeout: 10000 });
  r.ms = Date.now() - t0;
  return r;
}

function spoolFiles(dir) {
  try { return fs.readdirSync(dir).filter((n) => n.endsWith('.json')).sort(); } catch (_e) { return []; }
}

function counter(name) {
  try { return parseInt(fs.readFileSync(path.join(HOME, '.mindrian', 'card-answers', name + '.count'), 'utf8'), 10); }
  catch (_e) { return 0; }
}

function listing(dir) {
  try {
    return fs.readdirSync(dir).sort().map((n) => n + ':' + fs.statSync(path.join(dir, n)).mtimeMs).join('|');
  } catch (_e) { return ''; }
}

function withCwd(fx, cwd, sessionId) {
  const o = JSON.parse(JSON.stringify(fx));
  o.cwd = cwd;
  if (sessionId !== undefined) o.session_id = sessionId;
  return o;
}

function groupHook() {
  console.log('\n# hook (H1-H12)');
  if (!fs.existsSync(HOOK)) { check('H0 scripts/card-answer-ledger.cjs exists', false); return; }
  const rk = require(ROOM_KEY);
  const pk = require(PKF);
  const outside = mkTmp('outside');
  const roomA = mkRoom('room-a');
  const roomB = mkRoom('room-b');
  const roomP = mkRoom('room-p');
  const roomS = mkRoom('room-s', path.join(roomP, 'sub-rooms'));
  writeRegistry([{ slug: 'room-a', dir: roomA }, { slug: 'room-b', dir: roomB }, { slug: 'room-p', dir: roomP },
    { slug: 'room-s', dir: roomS, parent: 'room-p' }], null);
  const answered = fixture('posttooluse-askuserquestion-answered.json');

  // H1
  clearSpool(); unbindAll();
  const beforeMos = listing(path.join(roomA, '.mindrian'));
  const r1 = runHook(withCwd(answered, path.join(roomA)));
  const dirA = rk.cardSpoolDirFor(roomA);
  const files1 = spoolFiles(dirA);
  check('H1 exit 0, stdout and stderr empty', r1.status === 0 && r1.stdout === '' && r1.stderr === '', JSON.stringify([r1.status, r1.stdout, r1.stderr]));
  check('H1 one spool file per answered question', files1.length === 1 && files1[0] === 'toolu_367_answered.0.json', files1.join(','));
  if (files1.length === 1) {
    const f = path.join(dirA, files1[0]);
    if (process.platform !== 'win32') {
      check('H1 file mode 0600', mode(f) === 0o600, mode(f).toString(8));
      check('H1 folder mode 0700', mode(dirA) === 0o700, mode(dirA).toString(8));
    }
    const rec = JSON.parse(fs.readFileSync(f, 'utf8'));
    const want = ['v', 'room_key', 'tool_use_id', 'q_index', 'session_id', 'header', 'labels', 'question', 'chosen', 'answered_at', 'mac'];
    check('H1 the record has every design-6 field', want.every((k) => Object.prototype.hasOwnProperty.call(rec, k)), Object.keys(rec).join(','));
    check('H1 field values', rec.v === 1 && rec.room_key === rk.roomKey(roomA) && rec.tool_use_id === 'toolu_367_answered'
      && rec.q_index === 0 && rec.session_id === 's-367-fixture-1' && rec.header === 'Fixture one'
      && JSON.stringify(rec.labels) === '["Option A","Option B"]' && rec.question === 'Fixture question one: pick an option.'
      && rec.chosen === 'Option A' && rec.answer_kind === 'label' && !Number.isNaN(Date.parse(rec.answered_at)), JSON.stringify(rec));
    const key = pk.readPrivateFileUtf8(rk.cardKeyPath());
    check('H1 the card key exists, 64 hex, 0600', !!key && /^[0-9a-f]{64}$/.test(key));
    check('H1 cardMac verifies with the key file', !!key && rk.cardMac(key, rec) === rec.mac);
  }

  // H1b: the Other fixture keeps the typed text untrimmed and is classified other (S0 finding 2).
  clearSpool();
  const other = fixture('posttooluse-askuserquestion-other.json');
  runHook(withCwd(other, roomA));
  const fo = spoolFiles(dirA);
  if (fo.length === 1) {
    const rec = JSON.parse(fs.readFileSync(path.join(dirA, fo[0]), 'utf8'));
    const typed = other.tool_response.answers[other.tool_input.questions[0].question];
    check('H1b Other: chosen is the typed text, untrimmed; answer_kind other', rec.chosen === typed && rec.answer_kind === 'other',
      JSON.stringify([rec.chosen, rec.answer_kind]));
  } else check('H1b Other: one spool file', false, fo.join(','));

  // H2 caps
  clearSpool();
  const longQ = 'Q'.repeat(700);
  const big = JSON.parse(JSON.stringify(answered));
  big.tool_use_id = 'toolu_367_caps';
  const qs = [{ question: longQ, header: 'H'.repeat(300), options: [{ label: 'L'.repeat(300) }, { label: 'short' }], multiSelect: false }];
  big.tool_input.questions = qs; big.tool_response.questions = qs;
  big.tool_input.answers = {}; big.tool_input.answers[longQ] = 'C'.repeat(700);
  big.tool_response.answers = big.tool_input.answers;
  runHook(withCwd(big, roomA));
  const f2 = spoolFiles(dirA);
  if (f2.length === 1) {
    const rec = JSON.parse(fs.readFileSync(path.join(dirA, f2[0]), 'utf8'));
    check('H2 question and chosen cut to 500', rec.question.length === 500 && rec.chosen.length === 500);
    check('H2 header and each label cut to 200', rec.header.length === 200 && rec.labels[0].length === 200 && rec.labels[1] === 'short');
  } else check('H2 one spool file', false, f2.join(','));

  // H3 two questions with the same text
  clearSpool();
  const dup = JSON.parse(JSON.stringify(answered));
  dup.tool_use_id = 'toolu_367_dup';
  const q0 = dup.tool_input.questions[0];
  dup.tool_input.questions = [q0, Object.assign({}, q0, { header: 'Second' })];
  dup.tool_response.questions = dup.tool_input.questions;
  runHook(withCwd(dup, roomA));
  const f3 = spoolFiles(dirA);
  check('H3 two questions with the same text give q_index 0 and 1', f3.join(',') === 'toolu_367_dup.0.json,toolu_367_dup.1.json', f3.join(','));

  // H4 skipped
  clearSpool();
  const noAns = JSON.parse(JSON.stringify(answered)); delete noAns.tool_response.answers;
  runHook(withCwd(noAns, roomA));
  const c1 = counter('skipped');
  const emptyAns = JSON.parse(JSON.stringify(answered)); emptyAns.tool_response.answers = {};
  runHook(withCwd(emptyAns, roomA));
  const c2 = counter('skipped');
  const noId = JSON.parse(JSON.stringify(answered)); delete noId.tool_use_id;
  runHook(withCwd(noId, roomA));
  const c3 = counter('skipped');
  check('H4 no answers, empty answers, no tool_use_id: no spool file', spoolFiles(dirA).length === 0, spoolFiles(dirA).join(','));
  check('H4 skipped.count is 1, 2, 3', c1 === 1 && c2 === 2 && c3 === 3, [c1, c2, c3].join(','));

  // H5 the same stdin twice
  clearSpool();
  runHook(withCwd(answered, roomA));
  const firstBytes = fs.readFileSync(path.join(dirA, 'toolu_367_answered.0.json'));
  runHook(withCwd(answered, roomA));
  const f5 = spoolFiles(dirA);
  check('H5 the same stdin twice gives one file, byte-identical',
    f5.length === 1 && Buffer.compare(firstBytes, fs.readFileSync(path.join(dirA, f5[0]))) === 0, f5.join(','));

  // H6 cancelled
  clearSpool();
  const cancelled = fixture('posttooluse-askuserquestion-cancelled.json');
  const r6 = runHook(Object.assign({}, cancelled, { cwd: roomA }));
  check('H6 the cancelled fixture writes no spool file, exit 0', r6.status === 0 && !fs.existsSync(dirA)
    && spoolFiles(rk.cardSpoolRoot()).length === 0);

  // H7 bound to A, cwd outside any room
  clearSpool(); unbindAll();
  bindSession('s-367-fixture-1', 'room-a');
  runHook(withCwd(answered, outside));
  check('H7 bound to A, cwd outside: the file lands under A', spoolFiles(dirA).length === 1);

  // H8 bound to P, cwd in its sub-room S
  clearSpool(); unbindAll();
  bindSession('s-367-fixture-1', 'room-p');
  runHook(withCwd(answered, roomS));
  check('H8 bound to P, cwd in sub-room S: the file lands under P',
    spoolFiles(rk.cardSpoolDirFor(roomP)).length === 1 && spoolFiles(rk.cardSpoolDirFor(roomS)).length === 0);

  // H9 bound to A, cwd in room B
  clearSpool(); unbindAll();
  bindSession('s-367-fixture-1', 'room-a');
  runHook(withCwd(answered, roomB));
  check('H9 bound to A, cwd in B: no file', spoolFiles(dirA).length === 0 && spoolFiles(rk.cardSpoolDirFor(roomB)).length === 0);
  check('H9 room_conflict.count is 1', counter('room_conflict') === 1, counter('room_conflict'));

  // H10 no binding, cwd outside
  clearSpool(); unbindAll();
  runHook(withCwd(answered, outside));
  const anyJson = fs.existsSync(rk.cardSpoolRoot()) ? fs.readdirSync(rk.cardSpoolRoot()).filter((n) => !n.endsWith('.count')) : [];
  check('H10 no binding, cwd outside: no file', anyJson.length === 0, anyJson.join(','));
  check('H10 no_room.count is 1', counter('no_room') === 1, counter('no_room'));

  // H11 registry active room B, no binding, cwd in A
  clearSpool(); unbindAll();
  writeRegistry([{ slug: 'room-a', dir: roomA }, { slug: 'room-b', dir: roomB }, { slug: 'room-p', dir: roomP },
    { slug: 'room-s', dir: roomS, parent: 'room-p' }], 'room-b');
  runHook(withCwd(answered, roomA));
  check('H11 registry active B, cwd in A: the file lands under A only',
    spoolFiles(dirA).length === 1 && spoolFiles(rk.cardSpoolDirFor(roomB)).length === 0);
  writeRegistry([{ slug: 'room-a', dir: roomA }, { slug: 'room-b', dir: roomB }, { slug: 'room-p', dir: roomP },
    { slug: 'room-s', dir: roomS, parent: 'room-p' }], null);

  // H12 no room.db, time budget
  clearSpool(); unbindAll();
  const r12 = runHook(withCwd(answered, roomA));
  const afterMos = listing(path.join(roomA, '.mindrian'));
  check('H12 the room .mindrian listing is unchanged (no room.db opened)', beforeMos === afterMos && !fs.existsSync(path.join(roomA, '.mindrian', 'room.db')),
    beforeMos + ' -> ' + afterMos);
  check('H12 the hook ends in under 1500 ms', r12.ms < 1500, r12.ms + ' ms');
  const src = fs.readFileSync(HOOK, 'utf8');
  check('H12 the hook requires no graph module and no network module',
    !/lazygraph-ops|navigation\.cjs|room-db\.cjs|https?:|fetch\(/.test(src));
}

// ---------------------------------------------------------------- dispatch

const GROUPS = { keys: groupKeys, hook: groupHook };

async function main() {
  const which = process.argv[2] || 'all';
  const order = which === 'all' ? Object.keys(GROUPS) : [which];
  for (const g of order) {
    if (!GROUPS[g]) { console.log('FAIL: unknown group ' + g); failed += 1; continue; }
    await GROUPS[g]();
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => { console.log('FAIL: harness threw :: ' + (e && e.stack)); process.exit(1); });
