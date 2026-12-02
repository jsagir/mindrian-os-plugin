#!/usr/bin/env node
'use strict';

/*
 * Phase 405 slice 0: stage and measure the 0.1 payload (design task 0.1) and
 * start the staged real server offline (design task 0.1b, gap G5).
 * Plan 405-00a Task 3 Step 1.
 *
 *   node .planning/spikes/405-desktop/measure-payload.cjs run
 *   node .planning/spikes/405-desktop/measure-payload.cjs start-check
 *   node .planning/spikes/405-desktop/measure-payload.cjs check
 *
 * Mode run: buildDesktopPayload (the release Step 6.8 copy) into
 * <homedir>/.mindrian/spike-405/stage/full, then npm ci --omit=dev in that
 * tree, then the prunes that r4.1 3.7a "Bundled dependencies" (a) and design
 * 3.7 "Payload" name, then the three sqlite-vec platform packages checked
 * against the root npm-shrinkwrap.json integrity. It does not work around a
 * gate of the builder: a builder error is recorded and the mode ends.
 *
 * Mode start-check: the real server entry of the staged tree, over stdio,
 * with a temp HOME, a temp rooms home, a temp MINDRIAN_HOME and a Brain
 * address that cannot be reached. Handshake and tools/list only; no tool
 * call. Then the same handshake on the repo's own entry as the baseline.
 * No stderr text enters results.json (it can hold a path).
 *
 * Every tool output line that enters results.json has the home folder
 * replaced with <home> and the temp folder with <tmp>. The npm registry is
 * reached only through the npm CLI (npm ci, npm pack); this file opens no
 * socket of its own.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn, spawnSync } = require('node:child_process');

const KIT = __dirname;
const REPO = path.resolve(KIT, '..', '..', '..');
const HOME = os.homedir();
const TMP = fs.realpathSync(os.tmpdir());
const ROOT = path.join(HOME, '.mindrian', 'spike-405');
const STAGE_FULL = path.join(ROOT, 'stage', 'full');
const RESULTS = path.join(KIT, 'results.json');
const SHRINKWRAP = path.join(REPO, 'npm-shrinkwrap.json');
const ENTRY_REL = path.join('scripts', 'mindrian-mcp-server.cjs');

const CAP_FILES = 4500;
const CAP_BYTES = 180000000;
const CAP_MB = 180;
const DROP_TOP = ['next', 'react', 'react-dom'];
const VEC_ADD = ['sqlite-vec-darwin-arm64', 'sqlite-vec-darwin-x64', 'sqlite-vec-windows-x64'];
const VEC_VERSION = '0.1.9';
const PROBE_FILES = ['probe-lib.cjs', 'probe-server.cjs', 'stand-in-child.cjs', 'card.html'];
const START_TIMEOUT_MS = 60000;

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function scrub(text) {
  let s = String(text == null ? '' : text);
  const tmps = Array.from(new Set([TMP, os.tmpdir()])).sort((a, b) => b.length - a.length);
  for (const t of tmps) s = s.split(t).join('<tmp>');
  s = s.split(HOME).join('<home>');
  s = s.replace(/[^\x09\x0a\x0d\x20-\x7e]/g, '');
  return s;
}

function lines(text) {
  return scrub(text).split(/\r?\n/).map((l) => l.trimEnd()).filter((l) => l.length > 0);
}

function readJson(f) { return JSON.parse(fs.readFileSync(f, 'utf8')); }
function writeJson(f, v) { fs.writeFileSync(f, JSON.stringify(v, null, 2) + '\n'); }

function readResults() {
  try { return readJson(RESULTS); } catch (_e) { return { spike: '405-desktop' }; }
}

function mergeResults(patch) {
  const r = readResults();
  for (const [k, v] of Object.entries(patch)) {
    if (k === 'pack') r.pack = Object.assign({}, r.pack || {}, v);
    else r[k] = v;
  }
  writeJson(RESULTS, r);
}

// Refuse any remove outside the spike-405 folder or a mos405- temp folder.
function safeRm(p) {
  const abs = path.resolve(p);
  const okRoot = abs.startsWith(ROOT + path.sep);
  const okTmp = abs.startsWith(TMP + path.sep) && path.basename(abs).startsWith('mos405-');
  if (!okRoot && !okTmp) throw new Error('refused remove outside the spike folders');
  fs.rmSync(abs, { recursive: true, force: true });
}

function mkTemp(tag) {
  return fs.mkdtempSync(path.join(TMP, 'mos405-' + tag + '-'));
}

// Regular files, bytes, symlinks (never followed) and folders named .bin.
function measure(root) {
  let files = 0;
  let bytes = 0;
  let symlinks = 0;
  let binFolders = 0;
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    let ents;
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (_e) { continue; }
    for (const e of ents) {
      const full = path.join(dir, e.name);
      if (e.isSymbolicLink()) { symlinks += 1; continue; }
      if (e.isDirectory()) {
        if (e.name === '.bin') binFolders += 1;
        stack.push(full);
        continue;
      }
      if (e.isFile()) {
        files += 1;
        try { bytes += fs.statSync(full).size; } catch (_e) { /* ignore */ }
      }
    }
  }
  return { files, bytes, mb: Math.round(bytes / 10000) / 100, symlinks, bin_folders: binFolders };
}

function headSha() {
  const r = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: REPO, encoding: 'utf8' });
  return r.status === 0 ? String(r.stdout).trim() : null;
}

function npm(args, cwd, timeout) {
  const r = spawnSync('npm', args, {
    cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: timeout || 900000, maxBuffer: 64 * 1024 * 1024,
  });
  return { code: r.status, signal: r.signal || null, out: r.stdout || '', err: r.stderr || '', error: r.error ? r.error.code : null };
}

function sriSha512(file) {
  return 'sha512-' + crypto.createHash('sha512').update(fs.readFileSync(file)).digest('base64');
}

// ---------------------------------------------------------------------------
// The closure of r4.1 3.7a "Bundled dependencies" (a)
// ---------------------------------------------------------------------------

// Node resolution of a dependency name from a lock key of a package.
function resolveKey(packages, fromKey, name) {
  let base = fromKey;
  for (;;) {
    const cand = (base ? base + '/' : '') + 'node_modules/' + name;
    if (Object.prototype.hasOwnProperty.call(packages, cand)) return cand;
    if (!base) return null;
    const idx = base.lastIndexOf('/node_modules/');
    if (idx >= 0) base = base.slice(0, idx);
    else base = '';
  }
}

function closure(packages, rootNames) {
  const keep = new Set();
  const missing = [];
  const queue = [];
  for (const n of rootNames) {
    const k = resolveKey(packages, '', n);
    if (k) queue.push(k); else missing.push(n);
  }
  while (queue.length) {
    const k = queue.shift();
    if (keep.has(k)) continue;
    keep.add(k);
    const e = packages[k] || {};
    const names = [];
    for (const n of Object.keys(e.dependencies || {})) names.push(n);
    for (const n of Object.keys(e.optionalDependencies || {})) names.push(n);
    const meta = e.peerDependenciesMeta || {};
    for (const n of Object.keys(e.peerDependencies || {})) {
      if (meta[n] && meta[n].optional) continue;
      names.push(n);
    }
    for (const n of names) {
      const c = resolveKey(packages, k, n);
      if (c && !keep.has(c)) queue.push(c);
    }
  }
  return { keep, missing };
}

function nameOfKey(k) {
  const idx = k.lastIndexOf('node_modules/');
  return k.slice(idx + 'node_modules/'.length);
}

// ---------------------------------------------------------------------------
// Mode: run (design task 0.1)
// ---------------------------------------------------------------------------

function run() {
  const t0 = Date.now();
  const prev = readResults().payload_measure || null;
  const rec = { head_sha: headSha(), cap_files: CAP_FILES, cap_mb: CAP_MB };

  // (a) the Step 6.8 copy. A builder error ends the mode; no work around a gate.
  let p0;
  try {
    const { buildDesktopPayload } = require(path.join(REPO, 'scripts', 'release-lib', 'build-desktop-artifact.cjs'));
    const b = buildDesktopPayload({ sourceDir: REPO, outDir: STAGE_FULL });
    p0 = { files: b.files, bytes: b.bytes, mb: Math.round(b.bytes / 10000) / 100, version: b.version };
  } catch (e) {
    const out = Object.assign(rec, { error: lines(e && e.message ? e.message : String(e)).slice(0, 40), measured_at: new Date().toISOString() });
    mergeResults({ payload_measure: out, pack: { full: { status: 'not_staged', reason: 'buildDesktopPayload threw; see payload_measure.error' } } });
    process.stdout.write(JSON.stringify(out, null, 2) + '\n');
    return;
  }
  rec.p0 = p0;

  // (b) the install of the payload tree.
  const ci = npm(['ci', '--omit=dev', '--ignore-scripts', '--no-bin-links', '--no-audit', '--no-fund'], STAGE_FULL);
  rec.npm_ci = { exit: ci.code, error: ci.error, tail: lines(ci.err).slice(-5) };
  if (ci.code !== 0) {
    rec.error = ['npm ci in the staged tree failed (exit ' + ci.code + ')'].concat(rec.npm_ci.tail);
    rec.measured_at = new Date().toISOString();
    mergeResults({ payload_measure: rec, pack: { full: { status: 'not_staged', reason: 'npm ci failed; see payload_measure.error' } } });
    process.stdout.write(JSON.stringify(rec, null, 2) + '\n');
    process.exit(1);
  }
  const nm = path.join(STAGE_FULL, 'node_modules');
  rec.m_installed = measure(STAGE_FULL);

  // (c) remove next, react, react-dom; measure M1.
  for (const n of DROP_TOP) fs.rmSync(path.join(nm, n), { recursive: true, force: true });
  rec.m1 = measure(STAGE_FULL);

  // (d) remove what is reachable only from the three; remove sqlite-vec-linux-*.
  const hidden = readJson(path.join(nm, '.package-lock.json'));
  const packages = hidden.packages || {};
  const pkg = readJson(path.join(STAGE_FULL, 'package.json'));
  const rootNames = Object.keys(Object.assign({}, pkg.dependencies || {}, pkg.optionalDependencies || {}))
    .filter((n) => !DROP_TOP.includes(n));
  const cl = closure(packages, rootNames);
  const removed = [];
  const reachedDropped = [];
  for (const k of Array.from(cl.keep)) {
    if (DROP_TOP.includes(nameOfKey(k)) && k === 'node_modules/' + nameOfKey(k)) reachedDropped.push(nameOfKey(k));
  }
  const keys = Object.keys(packages).filter((k) => k.startsWith('node_modules/')).sort((a, b) => a.length - b.length);
  for (const k of keys) {
    if (cl.keep.has(k)) continue;
    // A key under a removed parent is gone with the parent.
    const dir = path.join(STAGE_FULL, ...k.split('/'));
    const topDrop = DROP_TOP.some((n) => k === 'node_modules/' + n || k.startsWith('node_modules/' + n + '/'));
    if (!topDrop && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
      removed.push(k.replace(/^node_modules\//, ''));
    }
  }
  const vecRemoved = [];
  for (const n of fs.readdirSync(nm)) {
    if (/^sqlite-vec-linux-/.test(n)) {
      fs.rmSync(path.join(nm, n), { recursive: true, force: true });
      vecRemoved.push(n);
    }
  }
  rec.removed_packages = DROP_TOP.slice().concat(removed.sort(), vecRemoved.sort());
  rec.closure_missing_roots = cl.missing;
  rec.closure_reaches_dropped = reachedDropped;

  // (e) the three sqlite-vec platform packages, checked against the root shrinkwrap.
  const sw = readJson(SHRINKWRAP).packages || {};
  const added = [];
  const tmp = mkTemp('vec');
  try {
    for (const n of VEC_ADD) {
      const want = (sw['node_modules/' + n] || {}).integrity || null;
      const ver = (sw['node_modules/' + n] || {}).version || null;
      if (!want || ver !== VEC_VERSION) {
        rec.error = ['root npm-shrinkwrap.json has no ' + n + ' ' + VEC_VERSION + ' entry with an integrity value'];
        break;
      }
      const p = npm(['pack', n + '@' + VEC_VERSION, '--ignore-scripts', '--pack-destination', tmp, '--json'], tmp, 300000);
      if (p.code !== 0) {
        rec.error = ['npm pack ' + n + '@' + VEC_VERSION + ' failed (exit ' + p.code + ')'].concat(lines(p.err).slice(-3));
        break;
      }
      const tgz = fs.readdirSync(tmp).filter((f) => f.endsWith('.tgz') && f.startsWith(n + '-'));
      if (tgz.length !== 1) { rec.error = ['npm pack ' + n + ' gave ' + tgz.length + ' tarballs']; break; }
      const file = path.join(tmp, tgz[0]);
      const got = sriSha512(file);
      if (got !== want) {
        rec.error = ['integrity mismatch for ' + n + ': got ' + got + ' want ' + want];
        break;
      }
      const x = path.join(tmp, 'x-' + n);
      fs.mkdirSync(x, { recursive: true });
      const t = spawnSync('tar', ['-xzf', file, '-C', x, '--no-same-owner'], { encoding: 'utf8' });
      if (t.status !== 0) { rec.error = ['tar failed for ' + n]; break; }
      const dest = path.join(nm, n);
      fs.rmSync(dest, { recursive: true, force: true });
      fs.cpSync(path.join(x, 'package'), dest, { recursive: true });
      added.push({ name: n, version: VEC_VERSION, integrity: got, integrity_matches_shrinkwrap: true });
    }
  } finally {
    safeRm(tmp);
  }
  rec.added_packages = added;
  if (rec.error) {
    rec.measured_at = new Date().toISOString();
    mergeResults({ payload_measure: rec, pack: { full: { status: 'not_staged', reason: 'sqlite-vec add stopped; see payload_measure.error' } } });
    process.stdout.write(JSON.stringify(rec, null, 2) + '\n');
    process.exit(1);
  }

  // (f) M2 = the 0.1 payload.
  const m2 = measure(STAGE_FULL);
  rec.m2 = m2;
  rec.symlinks = m2.symlinks;
  rec.bin_folders = m2.bin_folders;
  rec.node_modules_packages_kept = fs.readdirSync(nm).reduce((n, d) => {
    if (d.startsWith('.')) return n;
    if (d.startsWith('@')) return n + fs.readdirSync(path.join(nm, d)).length;
    return n + 1;
  }, 0);
  rec.cap_exceeded = m2.files > CAP_FILES || m2.bytes > CAP_BYTES;
  rec.gate_files = Math.min(CAP_FILES, Math.ceil(m2.files * 1.25));
  rec.gate_mb = Math.min(CAP_MB, Math.ceil(m2.mb * 1.25 * 100) / 100);

  // (g) the probe sub-folder and the marker. No manifest (build-kit.cjs pack full writes it).
  const sub = path.join(STAGE_FULL, 'spike-405-probe');
  fs.mkdirSync(sub, { recursive: true });
  for (const f of PROBE_FILES) fs.copyFileSync(path.join(KIT, f), path.join(sub, f));
  fs.writeFileSync(path.join(STAGE_FULL, 'payload-root.marker'), '');

  // (h) the record.
  rec.measured_at = new Date().toISOString();
  rec.run_ms = Date.now() - t0;
  if (prev && prev.m2 && prev.p0) {
    const same = (a, b) => a && b && a.files === b.files && a.bytes === b.bytes;
    rec.previous_run = {
      measured_at: prev.measured_at || null,
      p0: { files: prev.p0.files, bytes: prev.p0.bytes },
      m1: prev.m1 ? { files: prev.m1.files, bytes: prev.m1.bytes } : null,
      m2: { files: prev.m2.files, bytes: prev.m2.bytes },
      moved: !(same(prev.p0, p0) && same(prev.m1, rec.m1) && same(prev.m2, m2)),
    };
  }
  mergeResults({ payload_measure: rec });
  process.stdout.write(JSON.stringify(rec, null, 2) + '\n');
}

// ---------------------------------------------------------------------------
// Mode: start-check (design task 0.1b)
// ---------------------------------------------------------------------------

function offlineEnv() {
  const { hermeticEnv } = require(path.join(REPO, 'tests', 'helpers', 'mcp-wire-267.cjs'));
  const h = hermeticEnv();
  const env = {};
  for (const [k, v] of Object.entries(h.env)) {
    if (k.startsWith('MINDRIAN_') || k.startsWith('CLAUDE_')) continue;
    env[k] = v;
  }
  // The helper's own values.
  env.HOME = h.dirs.home;
  env.MINDRIAN_ROOMS_HOME = h.dirs.roomsHome;
  env.MINDRIAN_ROOM = h.dirs.roomDir;
  env.MINDRIAN_TRANSPORT = 'stdio';
  env.MINDRIAN_BRAIN_URL = h.env.MINDRIAN_BRAIN_URL;
  // The changes of plan Task 3 Step 1.
  env.USERPROFILE = h.dirs.home;
  env.MINDRIAN_HOME = path.join(h.dirs.home, '.mindrian');
  return { env, cleanup: h.cleanup };
}

// initialize, notifications/initialized, tools/list; cwd is the folder given.
function handshake(entry, cwd) {
  const { env, cleanup } = offlineEnv();
  const started = Date.now();
  return new Promise((resolve) => {
    let child;
    let done = false;
    let buf = '';
    let stderrBytes = 0;
    let init = null;
    let tools = null;
    let timer = null;
    const finish = (why) => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      try { child.stdin.end(); } catch (_e) { /* closed */ }
      try { process.kill(child.pid, 'SIGKILL'); } catch (_e) { /* gone */ }
      setTimeout(() => {
        cleanup();
        const res = init && init.result ? init.result : null;
        resolve({
          initialize_ok: !!res,
          protocol_version: res ? res.protocolVersion || null : null,
          tools_count: tools && tools.result && Array.isArray(tools.result.tools) ? tools.result.tools.length : null,
          ms: Date.now() - started,
          stderr_bytes: stderrBytes,
          end: why,
        });
      }, 200);
    };
    try {
      child = spawn(process.execPath, [entry], { cwd, env, stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (_e) {
      cleanup();
      resolve({ initialize_ok: false, protocol_version: null, tools_count: null, ms: 0, stderr_bytes: 0, end: 'spawn_failed' });
      return;
    }
    timer = setTimeout(() => finish('timeout'), START_TIMEOUT_MS);
    child.stdout.on('data', (c) => {
      buf += c.toString('utf8');
      let nl;
      while ((nl = buf.indexOf('\n')) !== -1) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        let o;
        try { o = JSON.parse(line); } catch (_e) { continue; }
        if (!o || o.id === undefined || o.id === null) continue;
        if (o.id === 1) {
          init = o;
          child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
          child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\n');
          if (!o.result) finish('initialize_error');
        } else if (o.id === 2) {
          tools = o;
          finish('tools_list');
        }
      }
    });
    child.stderr.on('data', (c) => { stderrBytes += c.length; });
    child.on('error', () => finish('child_error'));
    child.on('exit', () => finish('child_exit'));
    child.stdin.write(JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'mos-405-start-check', version: '1' } },
    }) + '\n');
  });
}

function hostVecName() {
  const p = process.platform === 'win32' ? 'windows' : process.platform;
  return 'sqlite-vec-' + p + '-' + process.arch;
}

function presentTop(tree, names) {
  return names.filter((n) => fs.existsSync(path.join(tree, 'node_modules', n, 'package.json')));
}

// The install record of lib/core/dep-install-status.cjs (read only): state word only.
function healState(tree) {
  try {
    const st = require(path.join(REPO, 'lib', 'core', 'dep-install-status.cjs')).readStatus(tree);
    if (!st) return { state: 'absent', finished: false };
    return { state: typeof st.state === 'string' ? st.state : 'other', finished: !!st.finishedAt };
  } catch (_e) {
    return { state: 'unreadable', finished: false };
  }
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function startCheck() {
  const rec = { entry: ENTRY_REL.split(path.sep).join('/') };
  rec.host_sqlite_vec_pkg = hostVecName();
  rec.host_sqlite_vec_pkg_present = fs.existsSync(path.join(STAGE_FULL, 'node_modules', hostVecName(), 'package.json'));
  if (!fs.existsSync(path.join(STAGE_FULL, ENTRY_REL))) {
    Object.assign(rec, { initialize_ok: false, protocol_version: null, tools_count: null, ms: 0, stderr_bytes: 0, end: 'entry_not_staged' });
  } else {
    // The real server heals a dependency set that misses a name of package.json
    // dependencies (lib/core/mcp-dep-heal.cjs: productionDepNames, depsPresent,
    // ensureDepsPresent) with npm ci in its own folder. The start therefore runs on
    // a temp copy of the staged tree, so that stage/full stays the measured M2 tree
    // for build-kit.cjs pack full, and the record says whether the start changed it.
    const tree = mkTemp('start-full');
    try {
      fs.cpSync(STAGE_FULL, tree, { recursive: true });
      rec.run_folder = 'a temp copy of stage/full (the child working folder)';
      const before = measure(tree);
      rec.tree_before = { files: before.files, bytes: before.bytes, bin_folders: before.bin_folders };
      rec.dropped_present_before = presentTop(tree, DROP_TOP);
      Object.assign(rec, await handshake(path.join(tree, ENTRY_REL), tree));
      // Wait for a detached installer to finish before the tree is measured and removed.
      let hs = healState(tree);
      const until = Date.now() + 120000;
      while (hs.state === 'installing' && !hs.finished && Date.now() < until) {
        await sleep(1000);
        hs = healState(tree);
      }
      rec.heal_record = hs;
      const after = measure(tree);
      rec.tree_after = { files: after.files, bytes: after.bytes, bin_folders: after.bin_folders };
      rec.tree_changed_by_start = before.files !== after.files || before.bytes !== after.bytes;
      rec.dropped_present_after = presentTop(tree, DROP_TOP);
      rec.host_sqlite_vec_pkg_present_after_start = fs.existsSync(path.join(tree, 'node_modules', hostVecName(), 'package.json'));
      rec.added_vec_present_after_start = presentTop(tree, VEC_ADD);
    } finally {
      safeRm(tree);
    }
  }
  const base = await handshake(path.join(REPO, ENTRY_REL), REPO);
  rec.baseline_initialize_ok = base.initialize_ok;
  rec.baseline_tools_count = base.tools_count;
  rec.baseline_ms = base.ms;
  rec.same_count = rec.tools_count !== null && rec.tools_count === base.tools_count;
  rec.checked_at = new Date().toISOString();
  mergeResults({ start_check: rec });
  process.stdout.write(JSON.stringify(rec, null, 2) + '\n');
}

// ---------------------------------------------------------------------------
// Mode: check
// ---------------------------------------------------------------------------

function check() {
  const r = readResults();
  const problems = [];
  const pm = r.payload_measure;
  const pmKeys = ['p0', 'm1', 'm2', 'node_modules_packages_kept', 'removed_packages', 'added_packages', 'symlinks',
    'bin_folders', 'cap_files', 'cap_mb', 'cap_exceeded', 'gate_files', 'gate_mb', 'head_sha', 'measured_at'];
  if (!pm) problems.push('payload_measure missing');
  else if (!pm.error) for (const k of pmKeys) if (!(k in pm)) problems.push('payload_measure.' + k + ' missing');
  const sc = r.start_check;
  const scKeys = ['entry', 'initialize_ok', 'protocol_version', 'tools_count', 'ms', 'stderr_bytes', 'baseline_tools_count',
    'same_count', 'checked_at', 'host_sqlite_vec_pkg_present'];
  if (!sc) problems.push('start_check missing');
  else for (const k of scKeys) if (!(k in sc)) problems.push('start_check.' + k + ' missing');
  const doc = { check: 'measure-payload', status: problems.length ? 'fail' : 'pass', problems };
  process.stdout.write(JSON.stringify(doc, null, 2) + '\n');
  process.exit(problems.length ? 1 : 0);
}

// ---------------------------------------------------------------------------
// Router (switch-case, repo convention)
// ---------------------------------------------------------------------------

const mode = process.argv[2];
switch (mode) {
  case 'run':
    run();
    break;
  case 'start-check':
    startCheck().catch((e) => { process.stderr.write('start-check: ' + scrub(e && e.message) + '\n'); process.exit(1); });
    break;
  case 'check':
    check();
    break;
  default:
    process.stderr.write('usage: measure-payload.cjs run | start-check | check\n');
    process.exit(2);
}
