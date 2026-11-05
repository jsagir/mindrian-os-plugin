'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 382 Plan 02: probe preload for doctor --all measurement and parity runs.
 * Load it with NODE_OPTIONS="--require <this file>". It is active only when MOS_DOCTOR_PROBE_LOG is set.
 * It writes to the log file only, never to stdout or stderr, so it does not change the bytes of a run.
 *
 * Environment:
 *   MOS_DOCTOR_PROBE_LOG         path of the JSON-lines log (required to activate the probe)
 *   MOS_DOCTOR_PROBE_ROOT        the sandbox root (colon-separated list allowed): writes under it are class "sandbox"
 *   MOS_DOCTOR_PROBE_REAL_ROOMS  colon-separated list of the original rooms paths: class "original-rooms"
 *   MOS_DOCTOR_PROBE_REAL_HOME   the original HOME path: class "original-home"
 *   MOS_DOCTOR_PROBE_TREE        the tree root whose lib/core/doctor files get timing wrappers
 *   MOS_DOCTOR_PROBE_TIMING=1    wrap each exported function of lib/core/doctor/*.cjs (inclusive ms, call counts)
 *   MOS_DOCTOR_PROBE_READS=1     count read calls by class (counts only)
 *
 * (a) Write targets by class. A write in class original-rooms or original-home throws an Error that names the
 *     isolation rule, so a leak is blocked and logged. This covers fs sync, callback and promise forms, and the
 *     DatabaseSync constructor of node:sqlite (a path outside the sandbox without readOnly counts as a write).
 * (b) Child spawns: the command basename (and the script basename of a node child) with the elapsed ms.
 * (c) Timing of every exported function of every file under lib/core/doctor of the tree.
 *
 * Hyphens only. No network.
 */
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

const LOG = process.env.MOS_DOCTOR_PROBE_LOG;

if (LOG) {
  const realAppend = fs.appendFileSync.bind(fs);
  const realWriteSync = fs.writeSync.bind(fs);
  const realOpenSync = fs.openSync.bind(fs);
  const realCloseSync = fs.closeSync.bind(fs);
  const SANDBOXES = (process.env.MOS_DOCTOR_PROBE_ROOT || '').split(':').filter(Boolean).map((p) => path.resolve(p));
  const REAL_ROOMS = (process.env.MOS_DOCTOR_PROBE_REAL_ROOMS || '').split(':').filter(Boolean).map((p) => path.resolve(p));
  const REAL_HOME = process.env.MOS_DOCTOR_PROBE_REAL_HOME ? path.resolve(process.env.MOS_DOCTOR_PROBE_REAL_HOME) : null;
  const TREE = process.env.MOS_DOCTOR_PROBE_TREE ? path.resolve(process.env.MOS_DOCTOR_PROBE_TREE) : null;
  const TIMING = process.env.MOS_DOCTOR_PROBE_TIMING === '1';
  const READS = process.env.MOS_DOCTOR_PROBE_READS === '1';

  let inProbe = false;
  function emit(obj) {
    if (inProbe) return;
    inProbe = true;
    try {
      obj.pid = process.pid;
      realAppend(LOG, JSON.stringify(obj) + '\n');
    } catch (_e) { /* the probe never fails on its own log */ } finally { inProbe = false; }
  }

  function inside(child, parent) {
    if (!parent) return false;
    return child === parent || child.startsWith(parent + path.sep);
  }

  function toPath(p) {
    if (typeof p === 'string') return path.resolve(p);
    if (Buffer.isBuffer(p)) return path.resolve(p.toString());
    if (p && typeof p === 'object' && typeof p.pathname === 'string' && p.protocol === 'file:') return path.resolve(decodeURIComponent(p.pathname));
    return null;
  }

  function classify(p) {
    const abs = toPath(p);
    if (!abs) return { cls: 'other', abs: null };
    for (const r of REAL_ROOMS) if (inside(abs, r)) return { cls: 'original-rooms', abs };
    if (inside(abs, REAL_HOME)) return { cls: 'original-home', abs };
    for (const s of SANDBOXES) if (inside(abs, s)) return { cls: 'sandbox', abs };
    return { cls: 'other', abs };
  }

  const seen = new Set();
  const counts = {};
  function bump(key) { counts[key] = (counts[key] || 0) + 1; }

  function noteWrite(op, p) {
    if (inProbe) return;
    const c = classify(p);
    bump('write|' + op + '|' + c.cls);
    if (c.cls === 'original-rooms' || c.cls === 'original-home') {
      emit({ k: 'write-blocked', op, cls: c.cls });
      throw new Error('doctor-probe-382: a write into ' + c.cls + ' is blocked (Phase 382 isolation rule: copies only)');
    }
    const key = op + '|' + c.cls + '|' + c.abs;
    if (!seen.has(key)) {
      seen.add(key);
      emit({ k: 'write', op, cls: c.cls, target: c.abs });
    }
  }

  // read aggregates (counts and ms only, never a path): key "<op>|<9p|local>" -> { calls, ms, paths: Map }
  const readAgg = new Map();
  const readByFn = new Map(); // "<module::fn>|<9p|local>" -> { calls, ms }  (inside the outermost wrapped doctor function)
  let curFn = null;
  function noteRead(op, p) {
    if (!READS) return;
    const c = classify(p);
    bump('read|' + op + '|' + c.cls);
  }

  function isWriteFlag(flags) {
    if (flags === undefined || flags === null) return false;
    if (typeof flags === 'number') {
      const c = fs.constants;
      return (flags & (c.O_WRONLY | c.O_RDWR | c.O_CREAT | c.O_TRUNC | c.O_APPEND)) !== 0;
    }
    return /[wa+]/.test(String(flags));
  }

  // [function name, indexes of path arguments, optional flags argument index]
  const WRITERS = [
    ['writeFileSync', [0]], ['appendFileSync', [0]], ['renameSync', [0, 1]], ['mkdirSync', [0]],
    ['rmSync', [0]], ['unlinkSync', [0]], ['rmdirSync', [0]], ['copyFileSync', [1]], ['truncateSync', [0]],
    ['symlinkSync', [1]], ['linkSync', [1]], ['utimesSync', [0]], ['lutimesSync', [0]], ['chmodSync', [0]],
    ['writeFile', [0]], ['appendFile', [0]], ['rename', [0, 1]], ['mkdir', [0]], ['rm', [0]], ['unlink', [0]],
    ['rmdir', [0]], ['copyFile', [1]], ['truncate', [0]], ['symlink', [1]], ['cp', [1]], ['cpSync', [1]],
    ['mkdtempSync', [0]], ['mkdtemp', [0]],
  ];
  function wrapWriter(obj, name, idxs) {
    const orig = obj[name];
    if (typeof orig !== 'function') return;
    const isPromise = obj === fs.promises;
    obj[name] = function (...args) {
      if (isPromise) {
        try { for (const i of idxs) if (args[i] !== undefined) noteWrite(name, args[i]); } catch (e) { return Promise.reject(e); }
      } else {
        for (const i of idxs) if (args[i] !== undefined) noteWrite(name, args[i]);
      }
      return orig.apply(this, args);
    };
  }
  for (const [name, idxs] of WRITERS) wrapWriter(fs, name, idxs);
  for (const [name, idxs] of WRITERS) {
    const base = name.replace(/Sync$/, '');
    if (fs.promises && !name.endsWith('Sync') && typeof fs.promises[base] === 'function') wrapWriter(fs.promises, base, idxs);
  }

  const origOpenSync = fs.openSync;
  fs.openSync = function (p, flags, ...rest) {
    if (isWriteFlag(flags)) noteWrite('openSync', p); else noteRead('openSync', p);
    return origOpenSync.call(this, p, flags, ...rest);
  };
  const origOpen = fs.open;
  fs.open = function (p, flags, ...rest) {
    if (typeof flags !== 'function' && isWriteFlag(flags)) noteWrite('open', p);
    return origOpen.call(this, p, flags, ...rest);
  };
  if (fs.promises && typeof fs.promises.open === 'function') {
    const origPOpen = fs.promises.open;
    fs.promises.open = function (p, flags, ...rest) {
      if (isWriteFlag(flags)) noteWrite('promises.open', p);
      return origPOpen.call(this, p, flags, ...rest);
    };
  }
  const origCws = fs.createWriteStream;
  fs.createWriteStream = function (p, ...rest) {
    noteWrite('createWriteStream', p);
    return origCws.call(this, p, ...rest);
  };

  if (READS) {
    for (const name of ['readFileSync', 'readdirSync', 'statSync', 'lstatSync', 'existsSync', 'accessSync', 'opendirSync', 'readlinkSync']) {
      const orig = fs[name];
      if (typeof orig !== 'function') continue;
      fs[name] = function (p, ...rest) {
        noteRead(name, p);
        const t0 = process.hrtime.bigint();
        try {
          return orig.call(this, p, ...rest);
        } finally {
          const abs = toPath(p);
          const key = name + '|' + (abs && abs.startsWith('/mnt/') ? '9p' : 'local');
          let a = readAgg.get(key);
          if (!a) { a = { calls: 0, ms: 0, paths: new Map() }; readAgg.set(key, a); }
          a.calls += 1;
          const dms = Number(process.hrtime.bigint() - t0) / 1e6;
          a.ms += dms;
          if (abs) a.paths.set(abs, (a.paths.get(abs) || 0) + 1);
          if (curFn !== null) {
            const fk = curFn + '|' + (abs && abs.startsWith('/mnt/') ? '9p' : 'local');
            let b = readByFn.get(fk);
            if (!b) { b = { calls: 0, ms: 0, paths: new Set() }; readByFn.set(fk, b); }
            b.calls += 1; b.ms += dms; if (abs) b.paths.add(abs);
          }
        }
      };
    }
  }

  // (b) child spawns
  const cp = require('node:child_process');
  function describeCmd(cmd, args) {
    let base = path.basename(String(cmd).split(' ')[0] || 'unknown');
    if (Array.isArray(args) && args.length && (base === 'node' || base === 'nodejs')) {
      const script = args.find((a) => typeof a === 'string' && !a.startsWith('-') && /\.(c|m)?js$/.test(a));
      if (script) {
        const rel = TREE && inside(path.resolve(script), TREE) ? path.relative(TREE, path.resolve(script)) : path.basename(script);
        base = 'node ' + rel;
      }
    } else if (typeof cmd === 'string' && cmd.indexOf(' ') !== -1 && !Array.isArray(args)) {
      base = path.basename(cmd.split(' ')[0]);
    }
    return base;
  }
  function wrapSync(name) {
    const orig = cp[name];
    if (typeof orig !== 'function') return;
    cp[name] = function (cmd, ...rest) {
      const args = Array.isArray(rest[0]) ? rest[0] : null;
      const t0 = Date.now();
      try {
        return orig.call(this, cmd, ...rest);
      } finally {
        emit({ k: 'spawn', api: name, cmd: describeCmd(cmd, args), ms: Date.now() - t0 });
      }
    };
  }
  for (const n of ['spawnSync', 'execSync', 'execFileSync']) wrapSync(n);
  function wrapAsync(name) {
    const orig = cp[name];
    if (typeof orig !== 'function') return;
    cp[name] = function (cmd, ...rest) {
      const args = Array.isArray(rest[0]) ? rest[0] : null;
      const t0 = Date.now();
      const child = orig.call(this, cmd, ...rest);
      try {
        child.once('close', () => emit({ k: 'spawn', api: name, cmd: describeCmd(cmd, args), ms: Date.now() - t0 }));
      } catch (_e) { /* not an emitter */ }
      return child;
    };
  }
  for (const n of ['spawn', 'exec', 'execFile', 'fork']) wrapAsync(n);

  // node:sqlite constructor
  const origLoad = Module._load;
  const wrappedModules = new Set();

  function dirArgOf(args) {
    const out = [];
    for (const a of args) {
      if (typeof a === 'string' && a.charAt(0) === '/') out.push(a);
      else if (a && typeof a === 'object') {
        for (const k of ['roomDir', 'room_dir', 'room', 'dir', 'roomPath', 'cwd']) {
          if (typeof a[k] === 'string' && a[k].charAt(0) === '/') out.push(a[k]);
        }
      }
    }
    return out;
  }

  const fnStats = new Map(); // "file::fn" -> { calls, total_ms, max_ms, args: Map }
  function recordCall(key, ms, args) {
    let s = fnStats.get(key);
    if (!s) { s = { calls: 0, total_ms: 0, max_ms: 0, dirs: new Map() }; fnStats.set(key, s); }
    s.calls += 1;
    s.total_ms += ms;
    if (ms > s.max_ms) s.max_ms = ms;
    for (const d of dirArgOf(args)) s.dirs.set(d, (s.dirs.get(d) || 0) + 1);
    if (ms >= 50) emit({ k: 'slow-call', fn: key, ms });
  }

  function wrapDoctorExports(file, exp) {
    if (!exp || (typeof exp !== 'object' && typeof exp !== 'function')) return exp;
    if (wrappedModules.has(file)) return exp;
    wrappedModules.add(file);
    const rel = TREE ? path.relative(TREE, file) : path.basename(file);
    const wrapFn = (fn, name) => {
      const w = function (...args) {
        const t0 = process.hrtime.bigint();
        const done = () => Number(process.hrtime.bigint() - t0) / 1e6;
        let out;
        const outer = curFn === null;
        if (outer) curFn = rel + '::' + name;
        try {
          out = fn.apply(this, args);
        } catch (e) {
          recordCall(rel + '::' + name, done(), args);
          throw e;
        } finally {
          if (outer) curFn = null;
        }
        if (out && typeof out.then === 'function') {
          return out.then((v) => { recordCall(rel + '::' + name + ' (async)', done(), args); return v; },
            (e) => { recordCall(rel + '::' + name + ' (async)', done(), args); throw e; });
        }
        recordCall(rel + '::' + name, done(), args);
        return out;
      };
      try { Object.defineProperty(w, 'name', { value: fn.name }); } catch (_e) { /* ignore */ }
      return w;
    };
    if (typeof exp === 'function') return exp;
    for (const k of Object.keys(exp)) {
      const v = exp[k];
      if (typeof v === 'function' && !/^[A-Z]/.test(k)) {
        try { exp[k] = wrapFn(v, k); } catch (_e) { /* frozen export */ }
      }
    }
    return exp;
  }

  Module._load = function (request, parent, isMain) {
    const exp = origLoad.apply(this, arguments);
    if (request === 'node:sqlite' || request === 'sqlite') {
      if (exp && exp.DatabaseSync && !exp.__mosProbe) {
        const Orig = exp.DatabaseSync;
        const Wrapped = class extends Orig {
          constructor(p, opts) {
            if (typeof p === 'string' && p !== ':memory:' && p !== '') {
              let target = p;
              let readOnly = !!(opts && opts.readOnly);
              if (p.startsWith('file:')) {
                // a "file:" URI: the path is the pathname, "mode=ro" means read only
                try {
                  const u = new URL(p);
                  target = decodeURIComponent(u.pathname);
                  if (u.searchParams.get('mode') === 'ro') readOnly = true;
                } catch (_e) { /* keep the raw string */ }
              }
              if (!readOnly) noteWrite('sqlite.open', target); else noteRead('sqlite.open', target);
            }
            super(p, opts);
          }
        };
        try { exp.DatabaseSync = Wrapped; Object.defineProperty(exp, '__mosProbe', { value: true }); } catch (_e) { /* read-only export */ }
      }
      return exp;
    }
    if (TIMING && TREE) {
      try {
        const file = Module._resolveFilename(request, parent, isMain);
        if (file.startsWith(path.join(TREE, 'lib', 'core', 'doctor') + path.sep) && file.endsWith('.cjs')) {
          return wrapDoctorExports(file, exp);
        }
      } catch (_e) { /* builtin or unresolved */ }
    }
    return exp;
  };

  process.on('exit', (code) => {
    const fns = [];
    for (const [key, s] of fnStats) {
      let maxSame = 0;
      for (const v of s.dirs.values()) if (v > maxSame) maxSame = v;
      fns.push({ fn: key, calls: s.calls, total_ms: Math.round(s.total_ms * 10) / 10, max_ms: Math.round(s.max_ms * 10) / 10, distinct_dir_args: s.dirs.size, max_same_dir_calls: maxSame });
    }
    const reads = [];
    for (const [key, a] of readAgg) {
      let maxSame = 0;
      for (const v of a.paths.values()) if (v > maxSame) maxSame = v;
      reads.push({ key, calls: a.calls, ms: Math.round(a.ms * 10) / 10, distinct_paths: a.paths.size, max_same_path_calls: maxSame });
    }
    const readsByFn = [];
    for (const [key, b] of readByFn) readsByFn.push({ key, calls: b.calls, ms: Math.round(b.ms * 10) / 10, distinct_paths: b.paths.size });
    emit({ k: 'summary', exit: code, counts, fns, reads, reads_by_fn: readsByFn, uptime_ms: Math.round(process.uptime() * 1000) });
  });
  // keep references so the originals are not collected and unused-var linters stay quiet
  void realWriteSync; void realOpenSync; void realCloseSync;
}
