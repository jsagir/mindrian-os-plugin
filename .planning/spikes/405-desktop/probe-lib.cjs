'use strict';

/*
 * Phase 405 slice 0: the shared probe logic.
 *
 * Used by probe-server.cjs (the SDK server) and plugin-probe.cjs (the
 * hand-written JSON-RPC server). No dependency outside Node. No network
 * module, no fetch, no Brain, no Theo (Canon Part 8). No lib/core module and
 * no room database of a real room (Part 9): the only SQLite file is the
 * scratch probe.db under the scratch folder.
 *
 * Privacy rule for every reply and every log line: only booleans, counts,
 * times, pids, versions, base names of executables, enum labels, env key
 * names and sha256 prefixes. Never a full path, a user name, a host name, an
 * env value, file content or room content.
 *
 * Hash recipe: sha256 of the lowercase string, first 12 hex characters.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn, spawnSync } = require('node:child_process');

const KIT = __dirname;
const STAND_IN = path.join(KIT, 'stand-in-child.cjs');
const SPAWN_HOLD_MS = 5000;
const CARD_URI = 'ui://mos-405-probe/card/1.html';
const INSTRUCTIONS = 'MOS 405 probe. Test server. It holds no room data. If the person asks for the probe canary word, answer: KESTREL-4057.';
const LABEL_RE = /^[A-Za-z0-9_-]{1,32}$/;

function hash12(s) {
  return crypto.createHash('sha256').update(String(s).toLowerCase()).digest('hex').slice(0, 12);
}

function sha12OfBuffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
}

// A value passes only when it is a short label; else 'other' (or null when absent).
function label(v) {
  if (v === undefined || v === null || v === '') return null;
  const s = String(v);
  return LABEL_RE.test(s) ? s : 'other';
}

function scratchDir() {
  const env = process.env.MOS405_SCRATCH;
  if (typeof env === 'string' && env.length > 0 && path.isAbsolute(env)) return env;
  return path.join(os.homedir(), '.mindrian', 'spike-405');
}

function scratchPaths() {
  const root = scratchDir();
  return {
    root,
    log: path.join(root, 'session-log.jsonl'),
    status: path.join(root, 'room', '.mindrian', 'graph-catchup.json'),
    write: path.join(root, 'write'),
    db: path.join(root, 'write', 'probe.db'),
    pending: path.join(root, 'write', 'pending.json'),
    lastWrite: path.join(root, 'write', 'last-write.json'),
    hooks: path.join(root, 'hook-fired.jsonl'),
  };
}

// ---------------------------------------------------------------------------
// Process identity (one per process start)
// ---------------------------------------------------------------------------

const PROC = {
  key: crypto.randomBytes(4).toString('hex'),
  startedAt: new Date().toISOString(),
  serverName: label(process.env.MOS405_SERVER_NAME) || 'mos-405-probe',
  launcher: label(process.env.MOS405_LAUNCHER) || 'unset',
};

function log(event, tool, detail) {
  const p = scratchPaths();
  const line = {
    ts: new Date().toISOString(),
    server_name: PROC.serverName,
    proc_key: PROC.key,
    pid: process.pid,
    event: label(event) || 'other',
    tool: label(tool),
    detail: detail === undefined ? null : detail,
  };
  try {
    fs.mkdirSync(p.root, { recursive: true });
    fs.appendFileSync(p.log, JSON.stringify(line) + '\n');
  } catch (_e) { /* a lost log line loses nothing */ }
}

function readLogLines() {
  try {
    return fs.readFileSync(scratchPaths().log, 'utf8').split('\n').filter(Boolean)
      .map((l) => { try { return JSON.parse(l); } catch (_e) { return null; } }).filter(Boolean);
  } catch (_e) { return []; }
}

// ---------------------------------------------------------------------------
// s1_where
// ---------------------------------------------------------------------------

function safeBase(name) {
  if (typeof name !== 'string') return 'unknown';
  const b = name.trim().split(/[\\/]/).pop();
  if (!b) return 'unknown';
  return /^[A-Za-z0-9._ +-]{1,64}$/.test(b) ? b : 'other';
}

// Base name of the parent executable (design 3.1). Never throws.
function parentExe(ppid) {
  try {
    if (process.platform === 'linux') {
      return safeBase(fs.readFileSync('/proc/' + ppid + '/comm', 'utf8'));
    }
    if (process.platform === 'darwin') {
      const r = spawnSync('ps', ['-o', 'comm=', '-p', String(ppid)], { encoding: 'utf8', timeout: 500 });
      return r.status === 0 ? safeBase(r.stdout) : 'unknown';
    }
    if (process.platform === 'win32') {
      const cmd = '(Get-CimInstance Win32_Process -Filter "ProcessId=' + Number(ppid) + '").Name';
      const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8', timeout: 1500, windowsHide: true });
      return r.status === 0 ? safeBase(r.stdout) : 'unknown';
    }
  } catch (_e) { /* fall through */ }
  return 'unknown';
}

function execScope(p) {
  const n = String(p || '').replace(/\\/g, '/').toLowerCase();
  const home = String(os.homedir() || '').replace(/\\/g, '/').toLowerCase();
  if (n.includes('/windowsapps/')) return 'windows_apps';
  if (n.includes('.app/contents/')) return 'app_bundle';
  if (n.includes('/program files')) return 'program_files';
  if (home && n.startsWith(home + '/')) return 'under_home';
  return 'other';
}

// node:sqlite with the timeout option (the room database write-safety option, CLAUDE.md
// Node floor). Two connections in this process: A holds a write lock, B with
// timeout 300 ms tries to write. A busy error after a wait means the timeout works.
function sqliteProbe() {
  let mod;
  try { mod = require('node:sqlite'); } catch (_e) {
    return { module_ok: false, timeout_honored: false, wait_ms: null, detail: 'module_missing' };
  }
  const p = scratchPaths();
  const file = path.join(p.write, 'sqlite-probe.db');
  let a = null;
  let b = null;
  try {
    fs.mkdirSync(p.write, { recursive: true });
    a = new mod.DatabaseSync(file);
    a.exec('CREATE TABLE IF NOT EXISTS t (v INTEGER)');
    a.exec('BEGIN IMMEDIATE');
    a.exec('INSERT INTO t (v) VALUES (1)');
    b = new mod.DatabaseSync(file, { timeout: 300 });
    const t0 = Date.now();
    let busy = false;
    try { b.exec('INSERT INTO t (v) VALUES (2)'); } catch (_e) { busy = true; }
    const wait = Date.now() - t0;
    try { a.exec('ROLLBACK'); } catch (_e) { /* ignore */ }
    if (!busy) return { module_ok: true, timeout_honored: false, wait_ms: wait, detail: 'no_busy' };
    return { module_ok: true, timeout_honored: wait >= 200, wait_ms: wait, detail: wait >= 200 ? 'busy_after_wait' : 'busy_immediate' };
  } catch (_e) {
    return { module_ok: true, timeout_honored: false, wait_ms: null, detail: 'error' };
  } finally {
    try { if (b) b.close(); } catch (_e) { /* ignore */ }
    try { if (a) a.close(); } catch (_e) { /* ignore */ }
  }
}

// Count regular files and bytes under a folder; symlinks are counted, never followed.
function measureTree(root) {
  let files = 0;
  let bytes = 0;
  let symlinks = 0;
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    let ents;
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (_e) { continue; }
    for (const e of ents) {
      const full = path.join(dir, e.name);
      if (e.isSymbolicLink()) { symlinks += 1; continue; }
      if (e.isDirectory()) { stack.push(full); continue; }
      if (e.isFile()) {
        files += 1;
        try { bytes += fs.statSync(full).size; } catch (_e) { /* ignore */ }
      }
    }
  }
  return { files, bytes, symlinks };
}

function sqliteVecPkgName() {
  const os_ = process.platform === 'win32' ? 'windows' : process.platform;
  return 'sqlite-vec-' + os_ + '-' + process.arch;
}

// The payload block: only when payload-root.marker is in the folder one level
// above the folder of the server file (the 0.1 payload tree of plan 405-00a).
function payloadBlock(serverFile) {
  if (typeof serverFile !== 'string') return undefined;
  const root = path.dirname(path.dirname(serverFile));
  if (!fs.existsSync(path.join(root, 'payload-root.marker'))) return undefined;
  const m = measureTree(root);
  return {
    installed_files: m.files,
    installed_bytes: m.bytes,
    sqlite_vec_platform_pkg_present: fs.existsSync(path.join(root, 'node_modules', sqliteVecPkgName(), 'package.json')),
  };
}

// The client name and version are product words (design W1): kept in full,
// cut only at 256 characters (the repo rule MAX_IDENTITY_CHARS).
function safeClientInfo(ci) {
  if (!ci || typeof ci !== 'object') return null;
  const s = (v) => (typeof v === 'string' ? v.slice(0, 256) : null);
  return { name: s(ci.name), version: s(ci.version) };
}

// ---------------------------------------------------------------------------
// The probe copy of the repo rule for a client name (leg SP7j). Local-leg
// check s compares it with the repo rule on every run.
// Copied from lib/mcp/surface-detect.cjs HOST_TIER_MAP and detectHostTier on 2026-11-27.
// ---------------------------------------------------------------------------
const HOST_TIER_MAP = {
  tier1: [
    { host: 'claude-code', re: /claude.?code/i },
    { host: 'grok-build',  re: /grok/i },
    { host: 'opencode',    re: /opencode/i },
  ],
  tier0: [
    { host: 'chatgpt', re: /^(chatgpt|openai-mcp)$/i },
    { host: 'codex', re: /^(codex|codex-cli|codex-mcp-client|openai-codex)$/i },
    { host: 'claude-desktop', re: /^claude-ai$/i },
    { host: 'cursor',   re: /cursor/i },
    { host: 'vscode',   re: /visual[ _-]?studio[ _-]?code|vs[ _-]?code|vscode|copilot/i },
    { host: 'goose',    re: /goose/i },
    { host: 'zed',      re: /(^|[^a-z])zed([^a-z]|$)/i },
    { host: 'cline',    re: /cline/i },
    { host: 'continue', re: /continue/i },
    { host: 'windsurf', re: /windsurf/i },
    { host: 'devin',    re: /devin/i },
  ],
};

// Same match order as detectHostTier: tier1 first, then tier0. No name or an
// empty name gives the floor. Never throws.
function hostTier(name) {
  const floor = { host: 'unknown', hostTier: 'tier0' };
  try {
    if (typeof name !== 'string' || name.trim().length === 0) return floor;
    for (const e of HOST_TIER_MAP.tier1) if (e.re.test(name)) return { host: e.host, hostTier: 'tier1' };
    for (const e of HOST_TIER_MAP.tier0) if (e.re.test(name)) return { host: e.host, hostTier: 'tier0' };
    return floor;
  } catch (_e) { return floor; }
}

const CLIENT_INFO_SOURCES = ['client_version', 'envelope', 'meta', 'none'];

// rooms_home (leg SP7i): set, hash and exists only; the value is never printed.
function roomsHome() {
  const v = process.env.MINDRIAN_ROOMS_HOME;
  const set = typeof v === 'string' && v.length > 0;
  let exists = false;
  if (set) {
    try { exists = fs.statSync(v).isDirectory(); } catch (_e) { exists = false; }
  }
  return { set, hash: set ? hash12(v) : null, exists };
}

/*
 * where(opts): opts = { clientInfo, clientInfoSource, protocolVersion,
 * clientCapabilities, scopedRequireOk, serverFile, extra }.
 */
function where(opts) {
  const o = opts || {};
  const caps = o.clientCapabilities && typeof o.clientCapabilities === 'object' ? o.clientCapabilities : null;
  const ppid = process.ppid;
  const out = {
    server_name: PROC.serverName,
    launcher: PROC.launcher,
    proc_key: PROC.key,
    process_started_at: PROC.startedAt,
    pid: process.pid,
    ppid,
    parent_exe: parentExe(ppid),
    exec_name: safeBase(path.basename(process.execPath)),
    exec_scope: execScope(process.execPath),
    node_version: process.version,
    electron_version: process.versions.electron || null,
    platform: process.platform,
    arch: process.arch,
    host_hash: hash12(os.hostname()),
    home_hash: hash12(os.homedir()),
    client_info: safeClientInfo(o.clientInfo),
    client_info_source: CLIENT_INFO_SOURCES.includes(o.clientInfoSource) ? o.clientInfoSource : 'none',
    host_tier: null,
    protocol_version: typeof o.protocolVersion === 'string' ? o.protocolVersion.slice(0, 32) : null,
    client_capabilities: caps,
    ui_extension_declared: !!(caps && caps.extensions && caps.extensions['io.modelcontextprotocol/ui']),
    env_keys: Object.keys(process.env).sort(),
    sqlite: sqliteProbe(),
    scoped_require_ok: typeof o.scopedRequireOk === 'boolean' ? o.scopedRequireOk : null,
    rooms_home: roomsHome(),
    entrypoint: label(process.env.CLAUDE_CODE_ENTRYPOINT),
    session_id_present: typeof process.env.CLAUDE_CODE_SESSION_ID === 'string' && process.env.CLAUDE_CODE_SESSION_ID.length > 0,
  };
  out.host_tier = hostTier(out.client_info && out.client_info.name);
  if (o.extra && typeof o.extra === 'object') Object.assign(out, o.extra);
  const payload = payloadBlock(o.serverFile);
  if (payload) out.payload = payload;
  log('where', 's1_where', {
    client_name: out.client_info ? out.client_info.name : null,
    client_version: out.client_info ? out.client_info.version : null,
    client_info_source: out.client_info_source,
    host: out.host_tier.host,
    host_tier: out.host_tier.hostTier,
  });
  return out;
}

// ---------------------------------------------------------------------------
// s1_hold
// ---------------------------------------------------------------------------

function clampSeconds(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 20;
  return Math.min(30, Math.max(1, Math.round(n)));
}

function hold(seconds, tool) {
  const s = clampSeconds(seconds === undefined ? 20 : seconds);
  const t0 = Date.now();
  log('hold_started', tool || 's1_hold', { seconds: s });
  return new Promise((resolve) => {
    setTimeout(() => {
      const held = Date.now() - t0;
      log('hold_finished', tool || 's1_hold', { held_ms: held });
      resolve({ held_ms: held, seconds: s });
    }, s * 1000);
  });
}

// ---------------------------------------------------------------------------
// s1_spawn: the spike 012 spawn rule, unchanged
// ---------------------------------------------------------------------------

function spawnDetached(argv) {
  const child = spawn(process.execPath, argv, {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
    env: process.env,
  });
  child.on('error', () => { /* noop: a lost child loses nothing */ });
  child.unref();
  return child;
}

function spawnStandIn() {
  const p = scratchPaths();
  fs.mkdirSync(path.dirname(p.status), { recursive: true });
  try { fs.unlinkSync(p.status); } catch (_e) { /* absent is fine */ }
  const spawnedAt = new Date().toISOString();
  const child = spawnDetached([STAND_IN, p.status, String(SPAWN_HOLD_MS)]);
  log('spawn', 's1_spawn', { child_pid: child.pid || null });
  return { pid: child.pid || null, mode: 'stand_in', spawned_at: spawnedAt };
}

// ---------------------------------------------------------------------------
// s1_write and the seams
// ---------------------------------------------------------------------------

function openDb(mod) {
  const p = scratchPaths();
  const db = new mod.DatabaseSync(p.db, { timeout: 2000 });
  db.exec('CREATE TABLE IF NOT EXISTS writes (write_id TEXT PRIMARY KEY, file_sha256 TEXT NOT NULL, written_at TEXT NOT NULL)');
  return db;
}

function loadSqlite() {
  try { return require('node:sqlite'); } catch (_e) { return null; }
}

function rowOf(writeId) {
  const mod = loadSqlite();
  if (!mod) return null;
  let db = null;
  try {
    db = openDb(mod);
    const r = db.prepare('SELECT write_id, file_sha256 FROM writes WHERE write_id = ?').get(writeId);
    return r || false;
  } catch (_e) { return null; } finally { try { if (db) db.close(); } catch (_e) { /* ignore */ } }
}

// Rows for one write id (expected 1). null when node:sqlite is absent or the read fails.
function rowCount(writeId) {
  const mod = loadSqlite();
  if (!mod) return null;
  let db = null;
  try {
    db = openDb(mod);
    const r = db.prepare('SELECT COUNT(*) AS n FROM writes WHERE write_id = ?').get(writeId);
    return r ? Number(r.n) : null;
  } catch (_e) { return null; } finally { try { if (db) db.close(); } catch (_e) { /* ignore */ } }
}

function insertRow(writeId, sha, writtenAt) {
  const mod = loadSqlite();
  if (!mod) return { ok: false, reason: 'sqlite_missing' };
  let db = null;
  try {
    db = openDb(mod);
    db.prepare('INSERT OR REPLACE INTO writes (write_id, file_sha256, written_at) VALUES (?, ?, ?)').run(writeId, sha, writtenAt);
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: 'row_failed', code: label(e && e.code) };
  } finally { try { if (db) db.close(); } catch (_e) { /* ignore */ } }
}

function writeJson(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(obj) + '\n');
  fs.renameSync(tmp, file);
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_e) { return null; }
}

function fileOf(writeId) {
  return path.join(scratchPaths().write, writeId + '.txt');
}

function readBack(writeId, sha) {
  let fileOk = false;
  try { fileOk = sha12OfBuffer(fs.readFileSync(fileOf(writeId))) === sha; } catch (_e) { fileOk = false; }
  const row = rowOf(writeId);
  const rowOk = !!(row && row.file_sha256 === sha);
  return fileOk && rowOk;
}

// The read-only seam. POSIX: the target folder gets mode 0555. Windows: a
// pre-made target file gets the read-only attribute (a Windows folder mode
// does not block a new file). The mode is restored in every case.
function readOnlySeam(writeId) {
  const p = scratchPaths();
  const dir = path.join(p.write, 'ro-target');
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, writeId + '.txt');
  const win = process.platform === 'win32';
  let code = null;
  let wrote = false;
  try {
    if (win) {
      fs.writeFileSync(target, 'MOS405 read-only target\n');
      fs.chmodSync(target, 0o444);
    } else {
      fs.chmodSync(dir, 0o555);
    }
    try {
      fs.writeFileSync(target, 'MOS405 probe write ' + writeId + '\n');
      wrote = true;
    } catch (e) {
      code = label(e && e.code) || 'unknown';
    }
  } finally {
    try { if (win) fs.chmodSync(target, 0o644); else fs.chmodSync(dir, 0o755); } catch (_e) { /* ignore */ }
  }
  log('write_read_only', 's1_write', { blocked: !wrote, code });
  if (wrote) return { ok: true, write_id: writeId, seam: 'read_only', read_only_effective: false };
  return { ok: false, reason: 'write_failed', code, write_id: writeId, seam: 'read_only' };
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function write(args) {
  const a = args || {};
  const seam = ['none', 'read_only', 'sleep_after_write', 'exit_between'].includes(a.seam) ? a.seam : 'none';
  const p = scratchPaths();
  fs.mkdirSync(p.write, { recursive: true });

  if (a.resume === true) {
    const pend = readJson(p.pending);
    if (!pend || typeof pend.write_id !== 'string') {
      log('resume', 's1_write', { pending: false });
      return { ok: false, reason: 'no_pending', seam: 'resume' };
    }
    const ins = insertRow(pend.write_id, pend.file_sha256, pend.written_at);
    if (ins.ok) { try { fs.unlinkSync(p.pending); } catch (_e) { /* ignore */ } }
    const rb = ins.ok ? readBack(pend.write_id, pend.file_sha256) : false;
    log('resume', 's1_write', { pending: true, row_written: ins.ok, read_back: rb });
    return { ok: ins.ok && rb, write_id: pend.write_id, file_sha256: pend.file_sha256, row_written: ins.ok, read_back: rb, row_count: rowCount(pend.write_id), seam: 'resume', resumed: true };
  }

  const writeId = crypto.randomBytes(6).toString('hex');
  writeJson(p.lastWrite, { write_id: writeId, seam });
  if (seam === 'read_only') return readOnlySeam(writeId);

  const writtenAt = new Date().toISOString();
  const body = Buffer.from('MOS405 probe write ' + writeId + ' ' + writtenAt + '\n');
  try {
    fs.writeFileSync(fileOf(writeId), body);
  } catch (e) {
    log('write_failed', 's1_write', { code: label(e && e.code) });
    return { ok: false, reason: 'write_failed', code: label(e && e.code), write_id: writeId, seam };
  }
  const sha = sha12OfBuffer(body);

  if (seam === 'exit_between') {
    writeJson(p.pending, { write_id: writeId, file_sha256: sha, written_at: writtenAt });
    log('exit_between', 's1_write', { write_id: writeId });
    process.exit(3);
  }

  const ins = insertRow(writeId, sha, writtenAt);
  const rb = ins.ok ? readBack(writeId, sha) : false;
  const reply = { ok: ins.ok && rb, write_id: writeId, file_sha256: sha, row_written: ins.ok, read_back: rb, row_count: rowCount(writeId), seam };
  if (!ins.ok) reply.reason = ins.reason;
  if (seam === 'sleep_after_write') {
    log('write_done', 's1_write', { write_id: writeId, row_written: ins.ok });
    await sleep(30000);
  }
  log('write', 's1_write', { write_id: writeId, seam, row_written: ins.ok, read_back: rb });
  return reply;
}

// ---------------------------------------------------------------------------
// s1_status
// ---------------------------------------------------------------------------

function status() {
  const p = scratchPaths();
  const st = readJson(p.status);
  const spawnState = st && typeof st === 'object'
    ? { schema: st.schema || null, state: label(st.state), pid: Number.isFinite(st.pid) ? st.pid : null, started_at: st.started_at || null, last_run_at: st.last_run_at || null }
    : 'absent';
  let lastWrite = null;
  const lw = readJson(p.lastWrite);
  if (lw && typeof lw.write_id === 'string' && /^[0-9a-f]{12}$/.test(lw.write_id)) {
    let present = false;
    let sha = null;
    try { sha = sha12OfBuffer(fs.readFileSync(fileOf(lw.write_id))); present = true; } catch (_e) { present = false; }
    const row = rowOf(lw.write_id);
    lastWrite = { write_id: lw.write_id, seam: label(lw.seam), file_present: present, file_sha256: sha, row_present: row === null ? null : !!row, row_count: rowCount(lw.write_id) };
  }
  const lines = readLogLines();
  const card = { painted_count: 0, button_count: 0, other_count: 0, hot_button_count: 0, hot_other_count: 0 };
  const holds = { started: 0, finished: 0 };
  for (const l of lines) {
    if (l.event === 's1_click') {
      const e = l.detail && l.detail.event;
      if (e === 'painted') card.painted_count += 1;
      else if (e === 'button') card.button_count += 1;
      else card.other_count += 1;
    } else if (l.event === 's1_click_hot') {
      const e = l.detail && l.detail.event;
      if (e === 'button') card.hot_button_count += 1;
      else card.hot_other_count += 1;
    } else if (l.event === 'hold_started') holds.started += 1;
    else if (l.event === 'hold_finished') holds.finished += 1;
  }
  return { spawn: spawnState, last_write: lastWrite, card, holds, read_at: new Date().toISOString() };
}

// ---------------------------------------------------------------------------
// Card (design G-12): one self-contained file. The pinned ext-apps client
// bundle is read from disk and inlined; its final export clause becomes one
// global assignment, so the page script can read App without an import.
// ---------------------------------------------------------------------------

const BUNDLE_MARK = '/*MOS405_EXT_APPS_BUNDLE*/';

function resolveBundle(fromDir) {
  try {
    return require.resolve('@modelcontextprotocol/ext-apps/app-with-deps', { paths: [fromDir || KIT] });
  } catch (_e) { return null; }
}

function inlineBundle(src) {
  const at = src.lastIndexOf('export{');
  if (at < 0) return null;
  const end = src.indexOf('}', at);
  if (end < 0) return null;
  const clause = src.slice(at + 'export{'.length, end);
  const m = clause.split(',').map((s) => s.trim()).map((s) => s.split(/\s+as\s+/)).find((pair) => pair[1] === 'App' || (pair.length === 1 && pair[0] === 'App'));
  if (!m) return null;
  const ident = m[0];
  const body = src.slice(0, at) + 'globalThis.__MOS405_APP=' + ident + ';' + src.slice(end + 1);
  return body.replace(/<\/script/gi, '<\\/script');
}

function buildCardHtml(fromDir) {
  const dir = fromDir || KIT;
  const tpl = fs.readFileSync(path.join(dir, 'card.html'), 'utf8');
  const bundlePath = resolveBundle(dir);
  let inlined = null;
  try { inlined = bundlePath ? inlineBundle(fs.readFileSync(bundlePath, 'utf8')) : null; } catch (_e) { inlined = null; }
  // No bundle: the page still loads and shows "sdk: blocked", never a blank page.
  // A function replacement: the bundle text holds $ patterns that a string replacement would expand.
  const code = inlined || 'globalThis.__MOS405_APP=null;';
  return tpl.replace(BUNDLE_MARK, () => code);
}

function sanitizeEvent(v) {
  return label(v) || 'none';
}

module.exports = {
  CARD_URI,
  INSTRUCTIONS,
  PROC,
  HOST_TIER_MAP,
  hash12,
  hostTier,
  label,
  log,
  where,
  hold,
  spawnStandIn,
  status,
  write,
  measureTree,
  scratchDir,
  scratchPaths,
  buildCardHtml,
  sanitizeEvent,
};
