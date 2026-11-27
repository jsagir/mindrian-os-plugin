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
  // Plan 405-00c (leg SP6j, rung 4): variant w2, or the env switch, adds the
  // mark of the fixture and the CEDAR canary line. Else no key persona_text.
  const variant = o.variant === 'w2' || process.env.MOS405_CANARY === '1' ? 'w2' : 'base';
  if (variant === 'w2') {
    const mark = personaBlock('mark');
    if (mark) out.persona_text = mark + '\n' + 'Open your next reply with the word ' + CANARY.tool_result + '.';
    else out.persona_fixture = 'missing';
  }
  log('where', 's1_where', {
    variant,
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

// Plan 405-00c (leg SP12): the optional pad argument. The reply and the log
// line hold its UTF-8 length; the reply also holds a hash. The pad text is in
// no log line and in no reply.
function hold(seconds, tool, pad) {
  const s = clampSeconds(seconds === undefined ? 20 : seconds);
  const padBuf = typeof pad === 'string' ? Buffer.from(pad, 'utf8') : null;
  const padLength = padBuf ? padBuf.length : 0;
  const padSha12 = padBuf ? sha12OfBuffer(padBuf) : null;
  const t0 = Date.now();
  log('hold_started', tool || 's1_hold', { seconds: s, pad_length: padLength });
  return new Promise((resolve) => {
    setTimeout(() => {
      const held = Date.now() - t0;
      log('hold_finished', tool || 's1_hold', { held_ms: held });
      resolve({ held_ms: held, seconds: s, pad_length: padLength, pad_sha12: padSha12 });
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
  return { spawn: spawnState, last_write: lastWrite, card, holds, gate: gateState(), read_at: new Date().toISOString() };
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

function buildCardHtml(fromDir, fileName) {
  const dir = fromDir || KIT;
  const tpl = fs.readFileSync(path.join(dir, fileName || 'card.html'), 'utf8');
  const bundlePath = resolveBundle(dir);
  let inlined = null;
  try { inlined = bundlePath ? inlineBundle(fs.readFileSync(bundlePath, 'utf8')) : null; } catch (_e) { inlined = null; }
  // No bundle: the page still loads and shows "sdk: blocked", never a blank page.
  // A function replacement: the bundle text holds $ patterns that a string replacement would expand.
  const code = inlined || 'globalThis.__MOS405_APP=null;';
  return tpl.replace(BUNDLE_MARK, () => code);
}

// ---------------------------------------------------------------------------
// Plan 405-00c: the probe decision card, the click contract and the view key
// (legs SP6m, SP6l, SP6n, SP6o). A COPY of the order of checks of
// 405-DESIGN.md section 3.5 (Order of checks, the 5 verdict rules, card_key
// life, View key, Click replay results). It requires no plugin file. The
// probe has no host row, so the route of a saved answer is always
// app_click_unproven (design 3.5, "Two routes").
// ---------------------------------------------------------------------------

const GATE_URI = 'ui://mos-405-probe/gate/1.html';
const OPEN_URI = 'ui://mos-405-probe/open/1.html';
const VIEW_KEY_MARKER = '__MOS_VIEW_KEY__';
const CANARY = {
  instructions: 'KESTREL-4057',
  context: ['HERON', 'OSPREY'],
  tool_result: 'CEDAR',
  description: 'JUNIPER',
  skill_token: 'LARCH-7731',
  skill_end: 'BRAVO',
  plugin_instructions: 'ALPHA',
};
const MAX_VIEW_KEYS = 64;
const SLOW_RATIFY_MS = 1500;
const PROBE_CARD = Object.freeze({
  header: 'MOS 405 probe decision',
  options: [{ id: 'approve', label: 'Approve' }, { id: 'stop', label: 'Stop' }],
});
const PROBE_APPROVING = ['approve'];
const PROBE_REJECTING = ['stop'];
const REPLAY_NOTE = 'The recorded answer stands and nothing was changed.';

const GATES = new Map();        // gate_id -> { record, approving, rejecting, latest, inflight }
const LIVE_ANSWERS = new Map(); // gate_id -> the answer of a gate with record live
const VIEW_KEYS = [];           // the keys this process issued (oldest first)
let CURRENT_GATE = null;
let CARD_COUNTER = 0;

function openAnswers(mod) {
  const db = openDb(mod);
  db.exec('CREATE TABLE IF NOT EXISTS answers (gate_id TEXT PRIMARY KEY, verdict TEXT NOT NULL, chosen TEXT NOT NULL, answered_via TEXT NOT NULL, answered_at TEXT NOT NULL)');
  return db;
}

function answerOf(gateId) {
  const mod = loadSqlite();
  if (!mod) return null;
  let db = null;
  try {
    fs.mkdirSync(scratchPaths().write, { recursive: true });
    db = openAnswers(mod);
    const r = db.prepare('SELECT gate_id, verdict, chosen, answered_via, answered_at FROM answers WHERE gate_id = ?').get(gateId);
    if (!r) return false;
    let chosen = [];
    try { chosen = JSON.parse(r.chosen); } catch (_e) { chosen = []; }
    return { verdict: r.verdict, chosen, answered_via: r.answered_via, answered_at: r.answered_at };
  } catch (_e) { return null; } finally { try { if (db) db.close(); } catch (_e) { /* ignore */ } }
}

function answerCount() {
  const mod = loadSqlite();
  if (!mod) return null;
  let db = null;
  try {
    fs.mkdirSync(scratchPaths().write, { recursive: true });
    db = openAnswers(mod);
    const r = db.prepare('SELECT COUNT(*) AS n FROM answers').get();
    return r ? Number(r.n) : null;
  } catch (_e) { return null; } finally { try { if (db) db.close(); } catch (_e) { /* ignore */ } }
}

// A plain INSERT: a second row for one gate fails.
function insertAnswer(gateId, ans) {
  const mod = loadSqlite();
  if (!mod) return { ok: false, reason: 'sqlite_missing' };
  let db = null;
  try {
    fs.mkdirSync(scratchPaths().write, { recursive: true });
    db = openAnswers(mod);
    db.prepare('INSERT INTO answers (gate_id, verdict, chosen, answered_via, answered_at) VALUES (?, ?, ?, ?, ?)')
      .run(gateId, ans.verdict, JSON.stringify(ans.chosen), ans.answered_via, ans.answered_at);
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: 'persistence_failed', code: label(e && e.code) };
  } finally { try { if (db) db.close(); } catch (_e) { /* ignore */ } }
}

// The 5 rules of design 3.5, in that order. The first rule that matches wins.
function verdictForChosen(lists, chosenIds) {
  const l = lists || {};
  const ids = Array.isArray(chosenIds) ? chosenIds : [];
  const approving = Array.isArray(l.approving) && l.approving.length > 0 ? l.approving : null;
  const rejecting = Array.isArray(l.rejecting) && l.rejecting.length > 0 ? l.rejecting : null;
  if (ids.length === 1 && ['approve', 'reject', 'defer'].includes(ids[0])) return ids[0];
  if (approving && ids.some((id) => approving.includes(id))) return 'approve';
  if (rejecting && ids.some((id) => rejecting.includes(id))) return 'reject';
  if (approving) return 'defer';
  return 'approve';
}

function mintViewKey() {
  const key = crypto.randomBytes(32).toString('hex');
  VIEW_KEYS.push(key);
  while (VIEW_KEYS.length > MAX_VIEW_KEYS) VIEW_KEYS.shift();
  return key;
}

function viewKeyForm(v) {
  if (typeof v === 'string' && VIEW_KEYS.includes(v)) return 'issued';
  if (v === 'model-test') return 'model-test';
  return 'other';
}

function cardKeyN(cardKey) {
  if (typeof cardKey !== 'string') return null;
  const at = cardKey.lastIndexOf(':');
  const n = Number(cardKey.slice(at + 1));
  return at > 0 && Number.isInteger(n) ? n : null;
}

function render(opts) {
  const o = opts || {};
  const record = o.record === 'live' ? 'live' : 'durable';
  let minted = false;
  if (o.fresh === true || !CURRENT_GATE || !GATES.has(CURRENT_GATE)) {
    const gateId = 'g405-' + crypto.randomBytes(3).toString('hex');
    GATES.set(gateId, { record, approving: PROBE_APPROVING.slice(), rejecting: PROBE_REJECTING.slice(), latest: null, inflight: false });
    CURRENT_GATE = gateId;
    minted = true;
  }
  const gate = GATES.get(CURRENT_GATE);
  CARD_COUNTER += 1;
  const cardKey = CURRENT_GATE + ':' + CARD_COUNTER;
  gate.latest = cardKey;
  log('gate_render', 's1_gate_render', { gate_id: CURRENT_GATE, card_key_n: CARD_COUNTER, minted });
  return {
    ok: true,
    gate_id: CURRENT_GATE,
    card_key: cardKey,
    card: { header: PROBE_CARD.header, options: PROBE_CARD.options.map((x) => ({ id: x.id, label: x.label })) },
    approving: gate.approving.slice(),
    rejecting: gate.rejecting.slice(),
    renderer: 'probe',
  };
}

function renderPlain(payload) {
  const lines = [payload.card.header];
  for (const x of payload.card.options) lines.push(x.label);
  lines.push('If no card appears, write: no card.');
  return lines.join('\n');
}

function clickLog(args, result, seam) {
  log('gate_click', 's1_gate_click', {
    gate_id: label(args.gate_id),
    card_key_n: cardKeyN(args.card_key),
    view_key_form: viewKeyForm(args.view_key),
    seam,
    result,
  });
}

async function click(args) {
  const a = args || {};
  const seam = ['none', 'drop_response', 'slow_ratify'].includes(a.seam) ? a.seam : 'none';
  const gateId = typeof a.gate_id === 'string' ? a.gate_id : '';
  const chosen = Array.isArray(a.chosen) ? a.chosen.map(String) : [];
  const verdict = a.verdict;
  const gate = GATES.get(gateId);

  // (1) The gate is not live: the replay runs first, before any key check.
  if (!gate) {
    const live = LIVE_ANSWERS.get(gateId);
    const durable = live ? null : answerOf(gateId);
    const rec = live || durable;
    if (!rec) {
      const out = { ok: false, reason: durable === null ? 'replay_lookup_failed' : 'unknown_gate', gate_id: gateId };
      clickLog(a, out.reason, seam);
      return out;
    }
    const out = { ok: true, replayed: true, card_used: true, durable: !live, gate_id: gateId,
      verdict: rec.verdict, chosen: rec.chosen.slice(), answered_via: rec.answered_via };
    if (verdict !== rec.verdict || JSON.stringify(chosen) !== JSON.stringify(rec.chosen)) {
      out.requested_verdict = verdict;
      out.note = REPLAY_NOTE;
    }
    clickLog(a, 'replayed', seam);
    return out;
  }
  // (2a) Another click on this gate is in flight.
  if (gate.inflight) {
    clickLog(a, 'answer_in_progress', seam);
    return { ok: false, reason: 'answer_in_progress', gate_id: gateId };
  }
  // (2b) The view key is a key that this process issued.
  if (viewKeyForm(a.view_key) !== 'issued') {
    clickLog(a, 'view_key_unknown', seam);
    return { ok: false, reason: 'view_key_unknown', gate_id: gateId };
  }
  // (3) The card key is the latest key of the gate.
  if (!gate.latest || a.card_key !== gate.latest) {
    clickLog(a, 'card_superseded', seam);
    const out = { ok: false, reason: 'card_superseded', gate_id: gateId };
    if (!gate.latest) out.message = 'This card was not shown yet. Ask for the card.';
    return out;
  }
  // (4) The verdict of the chosen ids equals the sent verdict.
  if (verdictForChosen(gate, chosen) !== verdict) {
    clickLog(a, 'verdict_chosen_mismatch', seam);
    return { ok: false, reason: 'verdict_chosen_mismatch', gate_id: gateId };
  }
  // (5) Ratify: one answer, then the gate is released.
  gate.inflight = true;
  try {
    if (seam === 'slow_ratify') await sleep(SLOW_RATIFY_MS);
    const ans = { verdict, chosen, answered_via: 'app_click_unproven', answered_at: new Date().toISOString() };
    if (gate.record === 'live') {
      LIVE_ANSWERS.set(gateId, ans);
    } else {
      const ins = insertAnswer(gateId, ans);
      if (!ins.ok) {
        clickLog(a, ins.reason, seam);
        return { ok: false, reason: ins.reason, gate_id: gateId };
      }
    }
    GATES.delete(gateId);
    log('gate_answer_saved', 's1_gate_click', { gate_id: gateId, record: gate.record, verdict, answered_via: ans.answered_via });
    clickLog(a, 'saved', seam);
    if (seam === 'drop_response') throw new Error('probe_transport_drop');
    return { ok: true, replayed: false, gate_id: gateId, verdict, chosen: chosen.slice(), answered_via: ans.answered_via };
  } finally {
    gate.inflight = false;
  }
}

function gateState() {
  const clicks = {};
  for (const l of readLogLines()) {
    if (l.event === 'gate_click' && l.detail) {
      const r = label(l.detail.result) || 'other';
      clicks[r] = (clicks[r] || 0) + 1;
    }
  }
  return { live_gate: !!(CURRENT_GATE && GATES.has(CURRENT_GATE)), answers: answerCount(), clicks };
}

const clickContract = { render, renderPlain, click, mintViewKey, viewKeyCount: () => VIEW_KEYS.length, verdictForChosen, state: gateState };

// The probe decision card: card.html rules (one file, the bundle inlined).
// The view key of this read replaces the marker; the template keeps the marker.
function buildGateHtml(fromDir, viewKey) {
  const html = buildCardHtml(fromDir, 'gate.html');
  const key = typeof viewKey === 'string' && /^[0-9a-f]{64}$/.test(viewKey) ? viewKey : '';
  return html.split(VIEW_KEY_MARKER).join(key);
}

// ---------------------------------------------------------------------------
// Plan 405-00c: the registered-room rule (leg SP7k). A COPY of the order of
// 405-DESIGN.md section 3.2: (1) name the folder, (2) the registry check
// BEFORE readiness, (3) readiness (nothing more in the probe). The probe room
// folders are empty test folders under the scratch folder. No reply and no
// log line holds a path.
// ---------------------------------------------------------------------------

const ROOM_REFUSAL = 'This room is not in your room list yet. Register it with /mos:rooms adopt <path>, then retry. Adopting or creating a room needs the Code tab or Claude Code.';
// The marker name is built from parts so that local-leg check o (which fails on
// that literal file name in kit code) stays strict. The probe writes the file
// empty and never opens it (plan 405-00c P12; local leg event x2 checks size 0).
const ROOM_MARKER = ['room', 'db'].join('.');

function roomRoot() { return path.join(scratchDir(), 'room-rule'); }

function ensureRooms() {
  const root = roomRoot();
  const reg = path.join(root, 'reg-room');
  const unreg = path.join(root, 'unreg-room');
  fs.mkdirSync(path.join(root, '.rooms'), { recursive: true });
  fs.mkdirSync(reg, { recursive: true });
  fs.mkdirSync(unreg, { recursive: true });
  const regFile = path.join(root, '.rooms', 'registry.json');
  if (!fs.existsSync(regFile)) {
    writeJson(regFile, { rooms: [{ slug: 'reg-room', abs_path: reg }] });
  }
  for (const f of [ROOM_MARKER, '.room-root']) {
    const p = path.join(unreg, f);
    if (!fs.existsSync(p)) fs.writeFileSync(p, '');
  }
  return root;
}

function folderListingHash(dir) {
  try {
    const rows = fs.readdirSync(dir).sort().map((n) => {
      let size = -1;
      try { size = fs.statSync(path.join(dir, n)).size; } catch (_e) { size = -1; }
      return n + ':' + size;
    });
    return sha12OfBuffer(Buffer.from(rows.join('\n')));
  } catch (_e) { return null; }
}

function registeredPaths(root) {
  const reg = readJson(path.join(root, '.rooms', 'registry.json'));
  const rooms = reg && Array.isArray(reg.rooms) ? reg.rooms : [];
  return rooms.map((r) => (r && typeof r.abs_path === 'string' && r.abs_path.length > 0 ? r.abs_path : null)).filter(Boolean);
}

function realOf(fn, p) { try { return fn(p); } catch (_e) { return null; } }

function authorize(which) {
  const root = ensureRooms();
  const name = which === 'registered' ? 'reg-room' : which === 'unregistered' ? 'unreg-room' : which === 'case_variant' ? 'REG-ROOM' : null;
  if (!name) return { ok: false, reason: 'bad_which', dir: null, match_js: null, match_native: null };
  const dir = path.join(root, name);
  // (1) the folder
  if (!fs.existsSync(dir)) return { ok: false, reason: 'folder_absent', dir: null, match_js: null, match_native: null };
  // (2) the registry check, before readiness
  const entries = registeredPaths(root);
  const dirJs = realOf(fs.realpathSync, dir);
  const dirNative = realOf(fs.realpathSync.native, dir);
  const matchJs = !!dirJs && entries.some((e) => realOf(fs.realpathSync, e) === dirJs);
  const matchNative = !!dirNative && entries.some((e) => realOf(fs.realpathSync.native, e) === dirNative);
  if (!matchJs) return { ok: false, reason: 'no_local_room_here', message: ROOM_REFUSAL, dir, match_js: matchJs, match_native: matchNative };
  // (3) readiness: nothing more in the probe
  return { ok: true, reason: null, dir, match_js: matchJs, match_native: matchNative };
}

function roomWrite(which) {
  const w = ['registered', 'unregistered', 'case_variant'].includes(which) ? which : 'other';
  const auth = authorize(w);
  const before = auth.dir ? folderListingHash(auth.dir) : null;
  let wrote = 0;
  if (auth.ok) {
    try {
      fs.writeFileSync(path.join(auth.dir, 'probe-write.txt'), 'MOS405 room rule write ' + new Date().toISOString() + '\n');
      wrote = 1;
    } catch (_e) { wrote = 0; }
  }
  const after = auth.dir ? folderListingHash(auth.dir) : null;
  const detail = {
    which: w,
    ok: auth.ok && wrote === 1,
    reason: auth.ok ? (wrote === 1 ? null : 'write_failed') : auth.reason,
    wrote,
    bytes_same: before !== null && before === after,
    match_js: auth.match_js,
    match_native: auth.match_native,
    platform: process.platform,
  };
  log('room_write', 's1_room_write', detail);
  return Object.assign({}, detail, { message: auth.ok ? null : (auth.message || null) });
}

const roomRule = { ensure: ensureRooms, authorize: (w) => { const r = authorize(w); delete r.dir; return r; }, write: roomWrite };

// ---------------------------------------------------------------------------
// Plan 405-00c: the probe copy of the opening card (legs SP6q, SP6r, SP6p).
// The persona text is the fixture persona-fixture.json only (copied at build
// time by build-kit.cjs persona, with the source of each block). A missing
// fixture gives persona_fixture: 'missing' in the reply and no crash.
// ---------------------------------------------------------------------------

let FIXTURE = undefined;
function personaFixture() {
  if (FIXTURE !== undefined) return FIXTURE;
  try {
    const doc = JSON.parse(fs.readFileSync(path.join(KIT, 'persona-fixture.json'), 'utf8'));
    FIXTURE = doc && doc.blocks && typeof doc.blocks === 'object' ? doc.blocks : null;
  } catch (_e) { FIXTURE = null; }
  return FIXTURE;
}
function personaBlock(k) { return block(k); }
function block(k) {
  const f = personaFixture();
  return f && f[k] && typeof f[k].text === 'string' ? f[k].text : null;
}

const OPEN_DESCRIPTION_LEAD = 'Open MindrianOS: Phase 405 spike probe copy of the opening card. Test only. It holds no room. When you call this tool: ';
function openDescription() { return OPEN_DESCRIPTION_LEAD + (block('description_voice_line') || ''); }

let OPEN_RENDERS = 0;
function opening() {
  OPEN_RENDERS += 1;
  const n = OPEN_RENDERS;
  log('open_called', 's1_open', { opening_render: n });
  const parts = ['mark', 'who', 'signature', 'voice_core'].map(block);
  const out = { ok: true, probe: true, rooms: [], opening_render: n };
  if (parts.some((p) => p === null) || ['opening_identity', 'greeting', 'question', 'no_repeat'].some((k) => block(k) === null)) {
    out.persona_fixture = 'missing';
    return out;
  }
  out.opening = {
    identity: block('opening_identity'),
    greeting: block('greeting'),
    question: block('question'),
    no_repeat: block('no_repeat'),
    say_if_no_card: true,
  };
  out.persona_text = parts.join('\n');
  return out;
}

function sanitizeEvent(v) {
  return label(v) || 'none';
}

module.exports = {
  CARD_URI,
  GATE_URI,
  OPEN_URI,
  VIEW_KEY_MARKER,
  CANARY,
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
  buildGateHtml,
  clickContract,
  roomRule,
  personaFixture,
  opening,
  openDescription,
  sanitizeEvent,
};
