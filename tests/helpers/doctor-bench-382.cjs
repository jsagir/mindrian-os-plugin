'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 382 Plan 02: bench for "doctor.cjs --all". CommonJS, node built-ins only, switch-case argv router.
 *
 * Subcommands
 *   tree --sha <sha> --out <dir>
 *       A full git archive of one commit (every tracked path: hooks/, commands/ and skills/ are read by
 *       doctor --all) with node_modules symlinked to the worktree node_modules.
 *   build-home --out <dir> --rooms K [--drift sentinel]
 *       A fixture HOME copy (<dir>/home, steady-state, from makeSandbox of scripts/measure-hook-cold-start.cjs)
 *       and a fixture rooms home (<dir>/rooms-home) with K rooms. Each room is a copy of tests/fixtures/release-room
 *       born through birthRoom (the pattern of scripts/release-lib/large-room-leg.cjs birthRoomDb), distinct slugs,
 *       with the registry paths made relative, so a whole <dir> can be copied without a change.
 *       "--drift sentinel" removes the .room-root sentinel of the last room. That is the drift of class B
 *       (--cascade-rooms, lib/core/doctor/cascade-rooms-module.cjs: a registered room without a .room-root file).
 *       birthRoom writes a .room-root file, so the removal is a real drift.
 *   copy-real --out <dir>
 *       Copy the real rooms home to <dir>/rooms-home (assertSafeTarget first), rewrite each registry path under the
 *       real rooms home to the same place in the copy, copy each room whose registry path is under /mnt/ to
 *       the Windows Temp class (9p) and rewrite its entry, copy the HOME state to <dir>/home (.mindrian without
 *       backups/ and legacy-install-backup-*, ~/.claude/settings.json, ~/.claude/plugins). Prints counts only.
 *   clean --out <dir>
 *       Delete <dir> and every Windows Temp copy that <dir>/manifest.json names.
 *   run --tree <dir> [--tree-b <dir>] --home <dir> --rooms-home <dir> --runs N [--timeout-ms 900000]
 *       [--cpus N|all] [--args "--all --json"] [--offline-brain] [--probe] [--probe-timing] [--prof cpu|v8]
 *       [--load-wait-s 1800] --out <file>
 *       N runs per side, interleaved A B, B A, A B (one lock: flock -w 7200 on ~/.cache/mos-perf-382.lock, taken by
 *       re-exec), quiet-host gate (load1 below 2, poll 15 s), no run-all process during the block, taskset cap of
 *       min(4, cores), "/usr/bin/time -f '%e %U %S %M'" per run. Stores wall ms, CPU ms, peak RSS MB, exit code,
 *       timed_out and the drift count (summary.drift of the JSON, or "unparsed"). Never keeps stdout beyond
 *       those numbers unless --keep-stdout <dir> is given (scratch only).
 *   verify <file>   exit 1 when n is below 7 on a side, a machine field is missing, or load1_start is 2 or more
 *   self-test       the stats, the interleave order and the verify rule on synthetic numbers
 *
 * Isolation (R4): every doctor run gets HOME, MINDRIAN_ROOMS_HOME and MINDRIAN_ROOMS_ROOT of a copy. Every copy
 * target passes assertSafeTarget. A probe pass sets MOS_DOCTOR_PROBE_* so a write into the original rooms home or
 * the original HOME throws (tests/helpers/doctor-probe-382.cjs).
 *
 * Part 8: results hold counts, timings, ids and enum strings. They never hold a room name, a room path or room text.
 * Hyphens only. No network, except what doctor --all itself does (brainSmoke); --offline-brain points the Brain
 * URL at a closed loopback port.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..', '..');
const PROBE = path.join(__dirname, 'doctor-probe-382.cjs');
const LOCK = path.join(os.homedir(), '.cache', 'mos-perf-382.lock');
const RELEASE_ROOM = path.join(REPO, 'tests', 'fixtures', 'release-room');
const MIN_RUNS = 7;
const QUIET_LOAD1 = 2;

const { assertSafeTarget } = require(path.join(REPO, 'tests', 'fixtures', 'room-381', 'build-fixture.cjs'));
const { makeSandbox } = require(path.join(REPO, 'scripts', 'measure-hook-cold-start.cjs'));

// ---------------------------------------------------------------------------
// stats
// ---------------------------------------------------------------------------
function sortedNums(a) { return a.slice().sort((x, y) => x - y); }
function median(a) {
  if (!a.length) return null;
  const s = sortedNums(a);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function p95(a) {
  if (!a.length) return null;
  const s = sortedNums(a);
  return s[Math.floor(0.95 * (s.length - 1))];
}
function statsOf(a) {
  if (!a.length) return { n: 0, median: null, p95: null, min: null, max: null, range: null };
  const s = sortedNums(a);
  return { n: a.length, median: median(a), p95: p95(a), min: s[0], max: s[s.length - 1], range: s[s.length - 1] - s[0] };
}
// A B, B A, A B, ... (pair i is reversed when i is odd). Returns [{side, idx}] for n runs per side.
function interleave(n, twoSided) {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    if (!twoSided) { out.push({ side: 'A', idx: i }); continue; }
    if (i % 2 === 0) { out.push({ side: 'A', idx: i }); out.push({ side: 'B', idx: i }); } else { out.push({ side: 'B', idx: i }); out.push({ side: 'A', idx: i }); }
  }
  return out;
}

// ---------------------------------------------------------------------------
// host
// ---------------------------------------------------------------------------
function load1() {
  try { return Number(fs.readFileSync('/proc/loadavg', 'utf8').split(' ')[0]); } catch (_e) { return os.loadavg()[0]; }
}
function runAllProcesses() {
  const out = [];
  let ents = [];
  try { ents = fs.readdirSync('/proc'); } catch (_e) { return out; }
  for (const e of ents) {
    if (!/^[0-9]+$/.test(e) || Number(e) === process.pid) continue;
    try {
      const c = fs.readFileSync('/proc/' + e + '/cmdline', 'utf8');
      if (c.indexOf('tests/run-all-') !== -1) out.push(Number(e));
    } catch (_e) { /* gone */ }
  }
  return out;
}
function sleepMs(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function waitQuiet(maxS) {
  const t0 = Date.now();
  for (;;) {
    const l = load1();
    const ra = runAllProcesses();
    if (l < QUIET_LOAD1 && ra.length === 0) return { ok: true, load1: l, waited_s: Math.round((Date.now() - t0) / 1000) };
    if ((Date.now() - t0) / 1000 >= maxS) return { ok: false, load1: l, run_all: ra.length, waited_s: Math.round((Date.now() - t0) / 1000) };
    await sleepMs(15000);
  }
}
function headSha() {
  const r = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: REPO, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}
function machineRecord(cap) {
  return { cores: os.cpus().length, node: process.version, kernel: os.release(), head_sha: headSha(), cpus_cap: cap, platform: process.platform, arch: process.arch };
}
function capFor(arg) {
  const cores = os.cpus().length;
  if (arg === 'all') return cores;
  if (/^[1-9][0-9]*$/.test(arg || '')) return Math.min(Number(arg), cores);
  return Math.min(4, cores);
}

// ---------------------------------------------------------------------------
// trees
// ---------------------------------------------------------------------------
function buildTree(sha, out) {
  assertSafeTarget(out);
  fs.mkdirSync(out, { recursive: true });
  const tar = path.join(out, '.tree.tar');
  const a = spawnSync('git', ['archive', '-o', tar, sha], { cwd: REPO, stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
  if (a.status !== 0) throw new Error('git archive failed: ' + String(a.stderr || '').trim());
  const x = spawnSync('tar', ['-xf', tar, '-C', out], { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
  if (x.status !== 0) throw new Error('tar failed: ' + String(x.stderr || '').trim());
  fs.rmSync(tar, { force: true });
  const nm = path.join(REPO, 'node_modules');
  if (fs.existsSync(nm)) fs.symlinkSync(fs.realpathSync(nm), path.join(out, 'node_modules'), 'dir');
  return out;
}

// ---------------------------------------------------------------------------
// fixture home
// ---------------------------------------------------------------------------
function cpA(src, dst) {
  assertSafeTarget(dst);
  const r = spawnSync('cp', ['-a', src, dst], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('cp -a failed: ' + String(r.stderr || '').trim());
}

const BIRTH_SCRIPT = [
  'const path = require("node:path");',
  'const j = JSON.parse(process.argv[1]);',
  'const birth = require(path.join(j.repo, "lib", "core", "navigation", "room-birth.cjs")).birthRoom;',
  'let ok = 0;',
  'for (const s of j.slugs) {',
  '  const r = birth({ slug: s, roomDir: path.join(j.roomsHome, s), sessionId: "bench-382", ventureText: "a generated room for the doctor bench",',
  '    jtbd: "", approvedBy: "doctor-bench-382", canonicalRole: "founder", vname: s, vstage: "Pre-Opportunity" });',
  '  if (r && r.ok === true) ok += 1; else process.stderr.write("birth_failed " + (r && r.reason) + "\\n");',
  '}',
  'process.stdout.write("\\nBIRTH_OK=" + ok + "\\n");',
].join('\n');

function slugFor(i) { return 'fx-room-' + String(i + 1).padStart(3, '0'); }

function buildHome(opts) {
  const out = path.resolve(opts.out);
  const K = Number(opts.rooms);
  if (!Number.isInteger(K) || K < 1) throw new Error('build-home: --rooms must be a positive integer');
  assertSafeTarget(out);
  fs.mkdirSync(out, { recursive: true });
  const sbx = makeSandbox('mos-382-sbx-');
  const home = path.join(out, 'home');
  const roomsHome = path.join(out, 'rooms-home');
  try {
    cpA(sbx.home, home);
  } finally { sbx.cleanup(); }
  fs.mkdirSync(path.join(out, 'tmp'), { recursive: true });
  fs.mkdirSync(roomsHome, { recursive: true });
  const slugs = [];
  for (let i = 0; i < K; i += 1) {
    const s = slugFor(i);
    slugs.push(s);
    cpA(RELEASE_ROOM, path.join(roomsHome, s));
  }
  const env = Object.assign({}, process.env, { HOME: home, USERPROFILE: home, TMPDIR: path.join(out, 'tmp'), MINDRIAN_ROOMS_HOME: roomsHome, MINDRIAN_ROOMS_ROOT: roomsHome });
  for (const k of ['CLAUDE_ACTIVE_ROOM', 'CLAUDE_PROJECT_DIR', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ROOM']) delete env[k];
  delete env.NODE_OPTIONS;
  // cwd is the sandbox: birthRoom writes a ".mindrian/last-cascade.json" relative to the cwd, and that must not land in the repo
  const r = spawnSync(process.execPath, ['-e', BIRTH_SCRIPT, JSON.stringify({ repo: REPO, roomsHome, slugs })], { env, cwd: out, encoding: 'utf8', timeout: 600000 });
  const okMatch = /BIRTH_OK=([0-9]+)/.exec(r.stdout || '');
  if (r.status !== 0 || !okMatch || Number(okMatch[1]) !== K) throw new Error('build-home: birthRoom failed for some rooms (ok=' + (okMatch ? okMatch[1] : 'none') + ' of ' + K + ')');
  // registry paths relative, so a copy of <out> is self-contained
  const regFile = path.join(roomsHome, '.rooms', 'registry.json');
  const reg = JSON.parse(fs.readFileSync(regFile, 'utf8'));
  let rewritten = 0;
  for (const name of Object.keys(reg.rooms || {})) {
    const p = reg.rooms[name].path;
    if (typeof p === 'string' && path.isAbsolute(p) && p.startsWith(roomsHome + path.sep)) { reg.rooms[name].path = path.relative(roomsHome, p); rewritten += 1; }
  }
  fs.writeFileSync(regFile, JSON.stringify(reg, null, 2));
  let drifted = 0;
  if (opts.drift === 'sentinel') {
    fs.rmSync(path.join(roomsHome, slugs[slugs.length - 1], '.room-root'), { force: true });
    drifted = 1;
  } else if (opts.drift) {
    throw new Error('build-home: unknown drift kind');
  }
  const summary = { out_class: 'fixture', rooms: K, registry_entries: Object.keys(reg.rooms).length, relative_paths: rewritten, drifted };
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(Object.assign({ kind: 'fixture' }, summary, { windows_copies: [] })));
  return summary;
}

// ---------------------------------------------------------------------------
// copy of the real state
// ---------------------------------------------------------------------------
function dirSizeBytes(p) {
  const r = spawnSync('du', ['-sb', p], { encoding: 'utf8' });
  return r.status === 0 ? Number(r.stdout.split('\t')[0]) : null;
}
function countFiles(p) {
  const r = spawnSync('sh', ['-c', 'find "$1" -type f | wc -l', 'sh', p], { encoding: 'utf8' });
  return r.status === 0 ? Number(r.stdout.trim()) : null;
}
function realPaths() {
  const homeDir = os.homedir();
  return { homeDir, roomsHome: path.join(homeDir, 'MindrianRooms') };
}

function copyReal(opts) {
  const out = path.resolve(opts.out);
  assertSafeTarget(out);
  const { homeDir, roomsHome } = realPaths();
  fs.mkdirSync(out, { recursive: true });
  const dstRooms = path.join(out, 'rooms-home');
  const dstHome = path.join(out, 'home');
  assertSafeTarget(dstRooms);
  assertSafeTarget(dstHome);
  cpA(roomsHome, dstRooms);
  // registry rewrite
  const regFile = path.join(dstRooms, '.rooms', 'registry.json');
  const reg = JSON.parse(fs.readFileSync(regFile, 'utf8'));
  const names = Object.keys(reg.rooms || {});
  let rewrittenAbs = 0;
  let relative = 0;
  let winCopies = 0;
  const winList = [];
  let mntIndex = 0;
  for (const n of names) {
    const e = reg.rooms[n];
    const p = e && e.path;
    if (typeof p !== 'string' || !p) continue;
    if (!path.isAbsolute(p)) { relative += 1; continue; }
    if (p === roomsHome || p.startsWith(roomsHome + path.sep)) {
      e.path = path.join(dstRooms, path.relative(roomsHome, p));
      rewrittenAbs += 1;
    } else if (p.startsWith('/mnt/')) {
      const m = /^\/mnt\/c\/Users\/([^/]+)\//.exec(p);
      if (!m) continue;
      const idx = mntIndex++;
      const winRoot = '/mnt/c/Users/' + m[1] + '/AppData/Local/Temp/mos-382-doctor';
      const dst = path.join(winRoot, String(idx));
      if (fs.existsSync(p)) {
        fs.mkdirSync(winRoot, { recursive: true });
        assertSafeTarget(dst);
        cpA(p, dst);
        e.path = dst;
        winCopies += 1;
        winList.push(dst);
      }
    }
  }
  fs.writeFileSync(regFile, JSON.stringify(reg, null, 2));
  // HOME state
  fs.mkdirSync(dstHome, { recursive: true });
  const excluded = [];
  const mindrian = path.join(homeDir, '.mindrian');
  fs.mkdirSync(path.join(dstHome, '.mindrian'), { recursive: true });
  for (const ent of fs.readdirSync(mindrian)) {
    if (ent === 'backups' || ent.startsWith('legacy-install-backup-')) { excluded.push({ dir: ent.startsWith('legacy') ? 'legacy-install-backup-*' : 'backups', bytes: dirSizeBytes(path.join(mindrian, ent)) }); continue; }
    cpA(path.join(mindrian, ent), path.join(dstHome, '.mindrian', ent));
  }
  fs.mkdirSync(path.join(dstHome, '.claude'), { recursive: true });
  if (fs.existsSync(path.join(homeDir, '.claude', 'settings.json'))) cpA(path.join(homeDir, '.claude', 'settings.json'), path.join(dstHome, '.claude', 'settings.json'));
  if (fs.existsSync(path.join(homeDir, '.claude', 'plugins'))) cpA(path.join(homeDir, '.claude', 'plugins'), path.join(dstHome, '.claude', 'plugins'));
  fs.mkdirSync(path.join(out, 'tmp'), { recursive: true });
  const summary = {
    kind: 'real-copy',
    registry_entries: names.length,
    relative_paths: relative,
    absolute_rewritten: rewrittenAbs,
    windows_copies: winCopies,
    rooms_home_top_level_dirs: fs.readdirSync(dstRooms, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('.')).length,
    rooms_home_files: countFiles(dstRooms),
    rooms_home_bytes: dirSizeBytes(dstRooms),
    home_files: countFiles(dstHome),
    home_bytes: dirSizeBytes(dstHome),
    excluded,
  };
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(Object.assign({}, summary, { windows_copies_paths: winList, windows_copies: winCopies })));
  return summary;
}

function cleanOut(opts) {
  const out = path.resolve(opts.out);
  assertSafeTarget(out);
  let removed = 0;
  try {
    const man = JSON.parse(fs.readFileSync(path.join(out, 'manifest.json'), 'utf8'));
    for (const w of man.windows_copies_paths || []) {
      if (w.indexOf('mos-382-doctor') === -1) continue;
      fs.rmSync(w, { recursive: true, force: true });
      removed += 1;
    }
    // remove the empty parent when it is ours
    const parents = new Set((man.windows_copies_paths || []).filter((w) => w.indexOf('mos-382-doctor') !== -1).map((w) => path.dirname(w)));
    parents.forEach((p) => { try { fs.rmdirSync(p); } catch (_e) { /* not empty or gone */ } });
  } catch (_e) { /* no manifest */ }
  fs.rmSync(out, { recursive: true, force: true });
  return { removed_windows_copies: removed, out_exists: fs.existsSync(out) };
}

// ---------------------------------------------------------------------------
// one doctor run
// ---------------------------------------------------------------------------
function runEnv(o) {
  const env = Object.assign({}, process.env);
  for (const k of Object.keys(env)) if (/^(CLAUDE_|MINDRIAN_|DOCTOR_|MOS_DOCTOR_)/.test(k)) delete env[k];
  delete env.NODE_OPTIONS;
  env.HOME = o.home;
  env.USERPROFILE = o.home;
  env.TMPDIR = o.tmp;
  env.MINDRIAN_ROOMS_HOME = o.roomsHome;
  env.MINDRIAN_ROOMS_ROOT = o.roomsHome;
  env.CLAUDE_PLUGIN_ROOT = o.tree;
  env.NO_COLOR = '1';
  env.LANG = 'C.UTF-8';
  env.TZ = 'UTC';
  if (o.offlineBrain) env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
  Object.assign(env, o.extraEnv || {});
  return env;
}

function parseDoctorJson(text) {
  try {
    const i = text.indexOf('{');
    if (i === -1) return null;
    return JSON.parse(text.slice(i));
  } catch (_e) { return null; }
}

// Spawn one doctor process in its own process group, so a timeout kills the whole tree.
function runDoctor(o) {
  return new Promise((resolve) => {
    const tdir = fs.mkdtempSync(path.join(o.tmp, 'bench-run-'));
    const timeFile = path.join(tdir, 'time.txt');
    const outFile = path.join(tdir, 'stdout.txt');
    const errFile = path.join(tdir, 'stderr.txt');
    const outFd = fs.openSync(outFile, 'w');
    const errFd = fs.openSync(errFile, 'w');
    const env = runEnv(o);
    const nodeArgs = [];
    if (o.prof === 'cpu') nodeArgs.push('--cpu-prof', '--cpu-prof-dir=' + o.profDir);
    if (o.prof === 'v8') nodeArgs.push('--prof');
    if (o.probe) {
      const roots = [o.sandboxRoot].concat(o.extraSandboxRoots || []).join(':');
      Object.assign(env, {
        NODE_OPTIONS: '--require ' + PROBE,
        MOS_DOCTOR_PROBE_LOG: o.probeLog,
        MOS_DOCTOR_PROBE_ROOT: roots,
        MOS_DOCTOR_PROBE_REAL_ROOMS: (o.realRooms || []).join(':'),
        MOS_DOCTOR_PROBE_REAL_HOME: o.realHome || os.homedir(),
        MOS_DOCTOR_PROBE_TREE: o.tree,
        MOS_DOCTOR_PROBE_READS: o.probeReads ? '1' : '',
        MOS_DOCTOR_PROBE_TIMING: o.probeTiming ? '1' : '',
      });
    }
    const cmd = ['-c', '0-' + (o.cap - 1), '/usr/bin/time', '-f', '%e %U %S %M', '-o', timeFile, process.execPath]
      .concat(nodeArgs, [path.join(o.tree, 'scripts', 'doctor.cjs')], o.doctorArgs);
    const t0 = process.hrtime.bigint();
    const child = spawn('taskset', cmd, { env, cwd: o.cwd || o.tree, stdio: ['ignore', outFd, errFd], detached: true });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try { process.kill(-child.pid, 'SIGKILL'); } catch (_e) { /* gone */ }
    }, o.timeoutMs);
    const finish = (code, signal) => {
      clearTimeout(timer);
      const wall = Number(process.hrtime.bigint() - t0) / 1e6;
      fs.closeSync(outFd);
      fs.closeSync(errFd);
      let user = null; let sys = null; let rss = null;
      try {
        const lines = fs.readFileSync(timeFile, 'utf8').trim().split('\n');
        const m = /^([0-9.]+) ([0-9.]+) ([0-9.]+) ([0-9]+)$/.exec(lines[lines.length - 1]);
        if (m) { user = Number(m[2]) * 1000; sys = Number(m[3]) * 1000; rss = Number(m[4]) / 1024; }
      } catch (_e) { /* killed before time wrote */ }
      let drift = 'unparsed';
      let json = null;
      try {
        if (!timedOut) json = parseDoctorJson(fs.readFileSync(outFile, 'utf8'));
      } catch (_e) { /* unreadable */ }
      if (json && json.summary && typeof json.summary.drift === 'number') drift = json.summary.drift;
      const rec = {
        wall_ms: Math.round(wall),
        cpu_ms: user === null ? null : Math.round(user + sys),
        rss_mb: rss === null ? null : Math.round(rss),
        exit: timedOut ? null : code,
        signal: signal || null,
        timed_out: timedOut,
        drift,
      };
      if (o.keepStdoutDir) {
        fs.mkdirSync(o.keepStdoutDir, { recursive: true });
        const base = path.join(o.keepStdoutDir, o.runLabel || ('run-' + Date.now()));
        fs.copyFileSync(outFile, base + '.stdout');
        fs.copyFileSync(errFile, base + '.stderr');
        rec.stdout_kept = base + '.stdout';
      }
      fs.rmSync(tdir, { recursive: true, force: true });
      resolve(rec);
    };
    child.on('exit', (code, signal) => finish(code, signal));
    child.on('error', () => finish(127, null));
  });
}

function getFlags(argv) {
  const f = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const k = a.slice(2);
    const nxt = argv[i + 1];
    if (nxt === undefined || nxt.startsWith('--')) f[k] = true; else { f[k] = nxt; i += 1; }
  }
  return f;
}

async function runBlock(f) {
  const cap = capFor(f.cpus);
  const runs = Number(f.runs || MIN_RUNS);
  const treeA = path.resolve(f.tree);
  const treeB = f['tree-b'] ? path.resolve(f['tree-b']) : null;
  const home = path.resolve(f.home);
  const roomsHome = path.resolve(f['rooms-home']);
  const sandboxRoot = path.resolve(f['sandbox-root'] || path.dirname(home));
  const tmp = path.join(sandboxRoot, 'tmp');
  fs.mkdirSync(tmp, { recursive: true });
  const doctorArgs = (f.args && f.args !== true ? String(f.args) : '--all --json').split(/\s+/).filter(Boolean);
  const timeoutMs = Number(f['timeout-ms'] || 900000);
  const gate = await waitQuiet(Number(f['load-wait-s'] || 1800));
  if (!gate.ok) {
    process.stderr.write('host_not_quiet load1=' + gate.load1 + ' run_all=' + gate.run_all + ' waited_s=' + gate.waited_s + '\n');
    return 3;
  }
  const manifest = (() => { try { return JSON.parse(fs.readFileSync(path.join(sandboxRoot, 'manifest.json'), 'utf8')); } catch (_e) { return {}; } })();
  const winRoots = (manifest.windows_copies_paths || []);
  const result = {
    mode: f.probe || f.prof ? 'probe' : 'measure',
    machine: machineRecord(cap),
    trees: { A: { label: f['label-a'] || 'A', root_class: 'tree' }, B: treeB ? { label: f['label-b'] || 'B', root_class: 'tree' } : null },
    args: doctorArgs.join(' '),
    timeout_ms: timeoutMs,
    fixture: { kind: manifest.kind || 'unknown', registry_entries: manifest.registry_entries === undefined ? null : manifest.registry_entries },
    started_at: new Date().toISOString(),
    load1_start: gate.load1,
    load_waited_s: gate.waited_s,
    runs: [],
  };
  const realRooms = [realPaths().roomsHome].concat(f['real-rooms'] ? String(f['real-rooms']).split(':') : []);
  const order = interleave(runs, !!treeB);
  const loadSamples = [gate.load1];
  let n = 0;
  for (const step of order) {
    n += 1;
    const tree = step.side === 'A' ? treeA : treeB;
    const l0 = load1();
    const rec = await runDoctor({
      tree, home, roomsHome, tmp, cap, doctorArgs, timeoutMs, offlineBrain: !!f['offline-brain'],
      probe: !!(f.probe || f['probe-timing']), probeTiming: !!f['probe-timing'], probeReads: !!f.probe,
      probeLog: path.resolve(String(f.out) + '.' + step.side + '.' + step.idx + '.probe.log'),
      sandboxRoot, extraSandboxRoots: winRoots, realRooms,
      prof: f.prof && f.prof !== true ? f.prof : null, profDir: path.resolve(String(f.out) + '.prof'),
      keepStdoutDir: f['keep-stdout'] && f['keep-stdout'] !== true ? path.resolve(f['keep-stdout']) : null,
      runLabel: step.side + '-' + step.idx,
    });
    rec.side = step.side;
    rec.idx = step.idx;
    rec.order = n;
    rec.load1_before = l0;
    rec.load1_after = load1();
    loadSamples.push(rec.load1_after);
    result.runs.push(rec);
    process.stderr.write('run ' + n + '/' + order.length + ' side=' + step.side + ' wall_ms=' + rec.wall_ms + ' exit=' + rec.exit + ' timed_out=' + rec.timed_out + ' drift=' + rec.drift + '\n');
    fs.writeFileSync(f.out, JSON.stringify(result, null, 2));
  }
  result.load1_end = load1();
  result.load1_max = Math.max.apply(null, loadSamples);
  result.finished_at = new Date().toISOString();
  result.stats = {};
  for (const side of ['A', 'B']) {
    const rs = result.runs.filter((r) => r.side === side);
    if (!rs.length) continue;
    result.stats[side] = { wall_ms: statsOf(rs.map((r) => r.wall_ms)), cpu_ms: statsOf(rs.filter((r) => r.cpu_ms !== null).map((r) => r.cpu_ms)), rss_mb: statsOf(rs.filter((r) => r.rss_mb !== null).map((r) => r.rss_mb)), timed_out: rs.filter((r) => r.timed_out).length };
  }
  fs.writeFileSync(f.out, JSON.stringify(result, null, 2));
  process.stdout.write(JSON.stringify({ out_written: true, stats: result.stats, load1_start: result.load1_start, load1_end: result.load1_end, load1_max: result.load1_max }) + '\n');
  return 0;
}

// ---------------------------------------------------------------------------
// verify
// ---------------------------------------------------------------------------
function verifyResult(res) {
  const problems = [];
  const m = res && res.machine;
  for (const k of ['cores', 'node', 'kernel', 'head_sha', 'cpus_cap']) {
    if (!m || m[k] === undefined || m[k] === null || m[k] === '') problems.push('machine field missing: ' + k);
  }
  if (!res || !res.trees || !res.trees.A || !res.trees.A.label) problems.push('tree label missing');
  if (res && res.trees && res.trees.B && !res.trees.B.label) problems.push('tree label missing (B)');
  if (!res || typeof res.load1_start !== 'number') problems.push('load1_start missing');
  else if (res.load1_start >= QUIET_LOAD1) problems.push('load1_start is ' + res.load1_start + ' (needs below ' + QUIET_LOAD1 + ')');
  const runs = (res && res.runs) || [];
  const sides = res && res.trees && res.trees.B ? ['A', 'B'] : ['A'];
  for (const s of sides) {
    const n = runs.filter((r) => r.side === s).length;
    if (n < MIN_RUNS) problems.push('side ' + s + ' has n=' + n + ' (needs ' + MIN_RUNS + ' or more)');
  }
  return problems;
}

function selfTest() {
  let failed = 0;
  const ok = (c, msg) => { if (!c) { failed += 1; process.stderr.write('FAIL: ' + msg + '\n'); } else process.stdout.write('PASS: ' + msg + '\n'); };
  ok(median([3, 1, 2]) === 2, 'median odd');
  ok(median([4, 1, 2, 3]) === 2.5, 'median even');
  ok(p95([1, 2, 3, 4, 5, 6, 7]) === 6, 'p95 index floor(0.95 x 6) = 5 -> 6');
  ok(p95([10]) === 10, 'p95 of one');
  const s = statsOf([5, 1, 3]);
  ok(s.n === 3 && s.min === 1 && s.max === 5 && s.range === 4 && s.median === 3, 'statsOf');
  const o = interleave(4, true).map((x) => x.side).join('');
  ok(o === 'ABBAABBA', 'interleave order is A B, B A, A B, B A (got ' + o + ')');
  ok(interleave(3, false).map((x) => x.side).join('') === 'AAA', 'single side order');
  const good = { machine: { cores: 12, node: 'v22', kernel: 'k', head_sha: 'abc', cpus_cap: 4 }, trees: { A: { label: 'base' }, B: { label: 'head' } }, load1_start: 0.5, runs: [] };
  for (let i = 0; i < 7; i += 1) { good.runs.push({ side: 'A' }); good.runs.push({ side: 'B' }); }
  ok(verifyResult(good).length === 0, 'verify accepts a complete result');
  const few = JSON.parse(JSON.stringify(good)); few.runs.pop();
  ok(verifyResult(few).length === 1, 'verify rejects n of 6 on one side');
  const noisy = JSON.parse(JSON.stringify(good)); noisy.load1_start = 2;
  ok(verifyResult(noisy).length === 1, 'verify rejects load1_start of 2');
  const nomach = JSON.parse(JSON.stringify(good)); delete nomach.machine.kernel;
  ok(verifyResult(nomach).length === 1, 'verify rejects a missing machine field');
  ok(capFor(undefined) === Math.min(4, os.cpus().length), 'cap is min(4, cores)');
  ok(capFor('2') === Math.min(2, os.cpus().length), 'cap override');
  const j = parseDoctorJson('noise\n{"summary":{"drift":3}}');
  ok(j && j.summary.drift === 3, 'doctor JSON parse skips a prefix');
  ok(parseDoctorJson('no json here') === null, 'unparsable gives null');
  let threw = false;
  try { assertSafeTarget(path.join(os.homedir(), 'MindrianRooms', 'x')); } catch (_e) { threw = true; }
  ok(threw, 'assertSafeTarget refuses the real rooms home');
  return failed ? 1 : 0;
}

// ---------------------------------------------------------------------------
// router
// ---------------------------------------------------------------------------
async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const f = getFlags(rest);
  switch (cmd) {
    case 'tree': {
      buildTree(String(f.sha), path.resolve(String(f.out)));
      process.stdout.write(JSON.stringify({ tree: 'built', sha: f.sha }) + '\n');
      return 0;
    }
    case 'build-home':
      process.stdout.write(JSON.stringify(buildHome({ out: f.out, rooms: f.rooms, drift: f.drift && f.drift !== true ? f.drift : null })) + '\n');
      return 0;
    case 'copy-real':
      process.stdout.write(JSON.stringify(copyReal({ out: f.out })) + '\n');
      return 0;
    case 'clean':
      process.stdout.write(JSON.stringify(cleanOut({ out: f.out })) + '\n');
      return 0;
    case 'run': {
      if (!f.tree || !f.home || !f['rooms-home'] || !f.out) throw new Error('run: --tree --home --rooms-home --out are required');
      if (process.env.MOS_382_LOCKED !== '1') {
        fs.mkdirSync(path.dirname(LOCK), { recursive: true });
        const r = spawnSync('flock', ['-w', '7200', LOCK, process.execPath, __filename].concat(process.argv.slice(2)), { stdio: 'inherit', env: Object.assign({}, process.env, { MOS_382_LOCKED: '1' }) });
        return r.status === null ? 1 : r.status;
      }
      return runBlock(f);
    }
    case 'verify': {
      const file = rest[0];
      const res = JSON.parse(fs.readFileSync(file, 'utf8'));
      const problems = verifyResult(res);
      problems.forEach((p) => process.stderr.write('verify: ' + p + '\n'));
      process.stdout.write(problems.length ? 'verify: FAIL\n' : 'verify: OK\n');
      return problems.length ? 1 : 0;
    }
    case 'self-test':
      return selfTest();
    default:
      process.stderr.write('usage: doctor-bench-382.cjs <tree|build-home|copy-real|clean|run|verify|self-test> [flags]\n');
      return 2;
  }
}

module.exports = { median, p95, statsOf, interleave, verifyResult, buildTree, buildHome, copyReal, cleanOut, copyDir: cpA, runDoctor, runEnv, parseDoctorJson, load1, waitQuiet, capFor, slugFor, PROBE, REPO, LOCK };

if (require.main === module) {
  main().then((code) => { process.exitCode = code; }, (e) => { process.stderr.write('doctor-bench-382: ' + (e && e.message) + '\n'); process.exitCode = 1; });
}
