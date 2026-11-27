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

// ---------------------------------------------------------------- dispatch

const GROUPS = { keys: groupKeys };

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
