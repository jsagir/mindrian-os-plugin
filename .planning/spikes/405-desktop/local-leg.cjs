#!/usr/bin/env node
'use strict';

/*
 * Phase 405 slice 0: the offline local leg of the probe kit.
 *
 *   node .planning/spikes/405-desktop/local-leg.cjs [--record] [--server <path>] [--scan-only]
 *
 * Runs with a temp HOME whose folder name holds the token MOS405HOMETOKEN,
 * with MOS405_SCRATCH under that temp HOME, and with the env pair
 * MOS405_SECRET_NAME=MOS405SECRETVALUE. Starts probe-server.cjs with
 * MOS405_DUMMIES=1 over stdio pipes and checks (a) to (o) of plan 405-00a
 * Task 1 Step 6 and (p) to (v) of Task 1b, one event each.
 *
 * Connections: c1 (first server: rooms folder that exists, entrypoint
 * mos405-entry, session id set), c2 (resume server: client name claude-ai,
 * rooms path that does not exist, entrypoint with a slash), c3 (plugin probe:
 * both variables absent), c4 (a short server connection: a client name of 200
 * characters, both variables absent; plan amendment A5).
 *
 * --record     merge this run into results.json (key local_leg_runs).
 * --server     run checks (b) to (m), (p), (q), (r), (t), (v) and the reply
 *              part of (s) against another copy of the server (plan 405-00b
 *              uses it on the unpacked extension). (a), (n), (o), (u) and the
 *              rule compare of (s) always run on this kit.
 * --scan-only  run checks (o) and (u) only; start no server; record nothing.
 *
 * Output: one JSON document {spike, leg, host_hash, events[]} on stdout. No
 * raw host name, user name, path or env value in the output or in
 * results.json. Exit 0 only when every event has status pass.
 * No network, no Brain, no Theo (Canon Part 8).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');

const KIT = __dirname;
const REPO = path.resolve(KIT, '..', '..', '..');
const HOME_TOKEN = 'MOS405HOMETOKEN';
const SECRET_NAME = 'MOS405_SECRET_NAME';
const SECRET_VALUE = 'MOS405SECRETVALUE';
const SESSION_VALUE = 'MOS405SESSIONVALUE';
const ENTRY_VALUE = 'mos405-entry';
const CLIENT_NAME = 'mos-405-local-leg';
const LONG_NAME = ('mos405-long-name-' + 'a'.repeat(200)).slice(0, 200);
const SPIKES_MD = path.join(REPO, '.planning', 'phases', '405-claude-desktop-chat-and-code', '405-SPIKES.md');
const SUMMARY_MD = path.join(REPO, '.planning', 'phases', '405-claude-desktop-chat-and-code', '405-00a-SUMMARY.md');
const SUMMARY_00C_MD = path.join(REPO, '.planning', 'phases', '405-claude-desktop-chat-and-code', '405-00c-SUMMARY.md');
const RULE_NAMES = ['claude-ai', 'claude-ai-beta', 'claude-code', 'Claude Code', 'claude-desktop', 'cowork', 'cursor', 'codex-mcp-client', 'grok-build', ''];
const CANARY = 'KESTREL-4057';
const INSTRUCTIONS = 'MOS 405 probe. Test server. It holds no room data. If the person asks for the probe canary word, answer: KESTREL-4057.';
const CARD_URI = 'ui://mos-405-probe/card/1.html';
const APP_MIME = 'text/html;profile=mcp-app';
const UI_EXT = 'io.modelcontextprotocol/ui';
const NAMED = ['s1_where', 's1_hold', 's1_spawn', 's1_status', 's1_write', 's1_card', 's1_click', 's1_click_hot',
  's1_gate_render', 's1_gate_click', 's1_room_write', 's1_open', 's1_desc'];
const GATE_URI = 'ui://mos-405-probe/gate/1.html';
const CASES_FILE = path.join(KIT, 'click-contract-cases.json');
const CASE_LABELS = {
  fresh_key: 'w1_case_fresh_key_ratifies',
  stale_key: 'w2_case_stale_key_card_superseded',
  unknown_view_key: 'w3_case_unknown_view_key',
  R3: 'w4_case_r3_durable_replay',
  R4: 'w5_case_r4_live_replay',
  R5: 'w6_case_r5_first_answer_after_lost_send',
  R7: 'w7_case_r7_recorded_answer_stands',
  R8: 'w8_case_r8_answer_in_progress',
};
const ROOM_MESSAGE = 'This room is not in your room list yet. Register it with /mos:rooms adopt <path>, then retry. Adopting or creating a room needs the Code tab or Claude Code.';
// Built from parts (check o): the name of the empty marker file in the probe room folders.
const ROOM_MARKER = ['room', 'db'].join('.');
const PLUGIN_TOOLS = ['s1_where', 's1_hold', 's1_spawn', 's1_status'];
const WHERE_KEYS = ['server_name', 'launcher', 'proc_key', 'process_started_at', 'pid', 'ppid', 'parent_exe', 'exec_name', 'exec_scope',
  'node_version', 'electron_version', 'platform', 'arch', 'host_hash', 'home_hash', 'client_info', 'protocol_version',
  'client_capabilities', 'ui_extension_declared', 'env_keys', 'sqlite', 'scoped_require_ok',
  'client_info_source', 'host_tier', 'rooms_home', 'entrypoint', 'session_id_present'];
const SQLITE_KEYS = ['module_ok', 'timeout_honored', 'wait_ms', 'detail'];

function hash12(s) { return crypto.createHash('sha256').update(String(s).toLowerCase()).digest('hex').slice(0, 12); }
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// ---------------------------------------------------------------------------
// Arguments (switch-case router, repo convention)
// ---------------------------------------------------------------------------
const OPTS = { record: false, server: null, scanOnly: false };
for (let i = 2; i < process.argv.length; i += 1) {
  const a = process.argv[i];
  switch (a) {
    case '--record': OPTS.record = true; break;
    case '--server': OPTS.server = path.resolve(process.argv[i + 1] || ''); i += 1; break;
    case '--scan-only': OPTS.scanOnly = true; break;
    default:
      process.stderr.write('local-leg: unknown argument\n');
      process.exit(2);
  }
}
const SERVER = OPTS.server || path.join(KIT, 'probe-server.cjs');

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------
const events = [];
function ev(label, ok, t0, extra) {
  events.push(Object.assign({ ts: new Date().toISOString(), label, status: ok ? 'pass' : 'fail', ms: Date.now() - t0 }, extra || {}));
}
// A missing export or a missing reply key is a failed event, not a crash.
function safeEv(label, t0, fn) {
  let r;
  try { r = fn(); } catch (e) { r = { ok: false, extra: { error: 'exception', code: String((e && e.code) || (e && e.name) || 'error').slice(0, 32) } }; }
  ev(label, !!(r && r.ok), t0, r && r.extra);
}
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

// ---------------------------------------------------------------------------
// (a) the kit lock against the root npm-shrinkwrap.json
// ---------------------------------------------------------------------------
function lockCompare() {
  const lock = JSON.parse(fs.readFileSync(path.join(KIT, 'package-lock.json'), 'utf8')).packages || {};
  const root = JSON.parse(fs.readFileSync(path.join(REPO, 'npm-shrinkwrap.json'), 'utf8')).packages || {};
  let entries = 0;
  const mismatches = [];
  for (const [k, v] of Object.entries(lock)) {
    if (!k.startsWith('node_modules/')) continue;
    entries += 1;
    const r = root[k];
    if (!r) mismatches.push({ entry: k, why: 'not_in_root' });
    else if (r.version !== v.version || r.integrity !== v.integrity) mismatches.push({ entry: k, why: 'differs' });
  }
  return { entries, mismatches };
}

// ---------------------------------------------------------------------------
// A JSON-RPC client over stdio pipes
// ---------------------------------------------------------------------------
const TRANSCRIPT = [];
const REPLIES = [];

class Conn {
  constructor(file, env, cwd) {
    this.p = spawn(process.execPath, [file], { env, cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    this.buf = '';
    this.next = 1;
    this.waiting = new Map();
    this.exitCode = undefined;
    this.exited = new Promise((resolve) => {
      this.p.on('exit', (code) => { this.exitCode = code; for (const w of this.waiting.values()) w({ closed: true }); this.waiting.clear(); resolve(code); });
      this.p.on('error', () => { this.exitCode = null; resolve(null); });
    });
    this.p.stdout.setEncoding('utf8');
    this.p.stdout.on('data', (d) => {
      this.buf += d;
      let nl;
      while ((nl = this.buf.indexOf('\n')) >= 0) {
        const line = this.buf.slice(0, nl);
        this.buf = this.buf.slice(nl + 1);
        if (!line.trim()) continue;
        TRANSCRIPT.push(line);
        let msg;
        try { msg = JSON.parse(line); } catch (_e) { continue; }
        if (msg && msg.id !== undefined && this.waiting.has(msg.id)) {
          const w = this.waiting.get(msg.id);
          this.waiting.delete(msg.id);
          w(msg);
        }
      }
    });
    this.p.stderr.setEncoding('utf8');
    this.p.stderr.on('data', (d) => { TRANSCRIPT.push(String(d)); });
  }

  request(method, params, timeoutMs) {
    const id = this.next++;
    return new Promise((resolve) => {
      const timer = setTimeout(() => { this.waiting.delete(id); resolve({ timeout: true }); }, timeoutMs || 15000);
      this.waiting.set(id, (m) => { clearTimeout(timer); resolve(m); });
      try { this.p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params: params || {} }) + '\n'); } catch (_e) { /* exit handler resolves */ }
    });
  }

  notify(method, params) {
    try { this.p.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params: params || {} }) + '\n'); } catch (_e) { /* ignore */ }
  }

  async init(capabilities, clientName, clientVersion) {
    const r = await this.request('initialize', {
      protocolVersion: '2025-11-25',
      capabilities: capabilities || {},
      clientInfo: { name: clientName || CLIENT_NAME, version: clientVersion || '0.0.1' },
    });
    this.notify('notifications/initialized');
    return r && r.result ? r.result : null;
  }

  async call(name, args, timeoutMs) {
    const r = await this.request('tools/call', { name, arguments: args || {} }, timeoutMs);
    if (r && r.result) REPLIES.push(r.result);
    return r;
  }

  async close() {
    try { this.p.stdin.end(); } catch (_e) { /* ignore */ }
    const t = setTimeout(() => { try { this.p.kill('SIGKILL'); } catch (_e) { /* ignore */ } }, 3000);
    await this.exited;
    clearTimeout(t);
  }
}

function objOf(r) {
  if (!r || !r.result) return null;
  if (r.result.structuredContent && typeof r.result.structuredContent === 'object') return r.result.structuredContent;
  try { return JSON.parse(r.result.content[0].text); } catch (_e) { return null; }
}
function textOf(r) {
  try { return r.result.content[0].text; } catch (_e) { return null; }
}

// ---------------------------------------------------------------------------
// (o) static scan of the kit files
// ---------------------------------------------------------------------------
function kitFiles() {
  const out = [];
  const stack = [KIT];
  while (stack.length) {
    const d = stack.pop();
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules') continue;
      const full = path.join(d, e.name);
      if (e.isDirectory()) stack.push(full);
      else if (e.isFile()) out.push(full);
    }
  }
  return out.sort();
}

function stripComments(file, text) {
  const ext = path.extname(file);
  if (ext === '.cjs' || ext === '.js' || ext === '.mjs') {
    return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  }
  if (ext === '.html') return text.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  if (ext === '.sh') return text.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
  return text;
}

function staticScan() {
  // Built from parts, so this file does not match its own needles.
  const needles = [['claude', 'desktop', 'config'].join('_'), ['.claude', 'json'].join('.'), ['room', 'db'].join('.')];
  const netRe = [
    /require\(\s*['"](node:)?(http|https|http2|net|tls|dgram)['"]\s*\)/,
    /\bfetch\s*\(/,
    /import\(\s*['"]https?:/,
  ];
  const probeFiles = new Set(['probe-lib.cjs', 'probe-server.cjs', 'plugin-probe.cjs', 'stand-in-child.cjs', 'card.html', 'gate.html', 'open.html', 'mark.cjs']);
  const hits = [];
  let scanned = 0;
  for (const f of kitFiles()) {
    const rel = path.relative(KIT, f).replace(/\\/g, '/');
    if (rel === 'README.md') continue;
    scanned += 1;
    const body = stripComments(f, fs.readFileSync(f, 'utf8'));
    for (const n of needles) if (body.includes(n)) hits.push({ file: rel, needle: n.replace(/[._]/g, '-') });
    if (probeFiles.has(path.basename(f))) {
      for (const re of netRe) if (re.test(body)) hits.push({ file: rel, needle: 'network_use' });
    }
  }
  return { scanned, hits };
}

// ---------------------------------------------------------------------------
// (u) the tracked-file privacy scan (gap G17; plan amendment A1)
// ---------------------------------------------------------------------------
function privacyScan() {
  const files = kitFiles().map((f) => ({ full: f, rel: path.relative(KIT, f).replace(/\\/g, '/') }));
  for (const extra of [SPIKES_MD, SUMMARY_MD, SUMMARY_00C_MD]) {
    if (fs.existsSync(extra)) files.push({ full: extra, rel: path.relative(REPO, extra).replace(/\\/g, '/') });
  }
  // Every needle is built from parts, so this file does not match itself.
  const SL = '/';
  const BS = String.fromCharCode(92);
  const PH = '<' + 'user' + '>';
  const homeNeedle = SL + 'home' + SL;
  const homeAllowed = homeNeedle + PH;
  const sepClass = '[' + BS + BS + SL + ']+';
  const winRe = new RegExp('c:' + sepClass + 'users' + sepClass, 'i');
  const winAllowedRe = new RegExp('c:' + sepClass + 'users' + sepClass + PH, 'gi');
  const dashes = [{ id: 'em_dash', v: String.fromCharCode(0x2014) }, { id: 'en_dash', v: String.fromCharCode(0x2013) }];
  const names = [{ id: 'host_name', v: os.hostname() }, { id: 'user_name', v: os.userInfo().username }]
    .filter((n) => typeof n.v === 'string' && n.v.length >= 3);
  const hits = [];
  let scanned = 0;
  for (const f of files) {
    let body;
    try { body = fs.readFileSync(f.full, 'utf8'); } catch (_e) { hits.push({ file: f.rel, needle: 'unreadable' }); continue; }
    scanned += 1;
    const low = body.toLowerCase();
    for (const n of names) if (low.includes(n.v.toLowerCase())) hits.push({ file: f.rel, needle: n.id });
    if (low.split(homeAllowed).join('').includes(homeNeedle)) hits.push({ file: f.rel, needle: 'home_path_linux' });
    if (winRe.test(body.replace(winAllowedRe, ''))) hits.push({ file: f.rel, needle: 'home_path_windows' });
    for (const d of dashes) if (body.includes(d.v)) hits.push({ file: f.rel, needle: d.id });
  }
  return { scanned, hits };
}

function scanEvents() {
  let t0 = Date.now();
  const sc = staticScan();
  ev('o_static_scan_no_config_or_room_db_or_network', sc.hits.length === 0 && sc.scanned > 0, t0, { files_scanned: sc.scanned, hits: sc.hits });
  t0 = Date.now();
  const pv = privacyScan();
  ev('u_tracked_files_privacy', pv.hits.length === 0 && pv.scanned > 0, t0, { files_scanned: pv.scanned, hits: pv.hits });
}

function documentOf() {
  const pass = events.length > 0 && events.every((e) => e.status === 'pass');
  return {
    spike: '405-desktop',
    leg: OPTS.scanOnly ? 'scan' : 'local',
    host_hash: hash12(os.hostname()),
    platform: process.platform,
    arch: process.arch,
    node: process.version,
    server: OPTS.server ? 'other' : 'kit',
    pass,
    events,
  };
}

function readLog(scratch) {
  try { return fs.readFileSync(path.join(scratch, 'session-log.jsonl'), 'utf8'); } catch (_e) { return ''; }
}
function logLines(scratch) {
  return readLog(scratch).split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_e) { return null; } }).filter(Boolean);
}

// ---------------------------------------------------------------------------
// The run
// ---------------------------------------------------------------------------
async function main() {
  if (OPTS.scanOnly) {
    scanEvents();
    const sdoc = documentOf();
    process.stdout.write(JSON.stringify(sdoc, null, 2) + '\n');
    process.exit(sdoc.pass ? 0 : 1);
  }

  const tmpRoot = fs.realpathSync(os.tmpdir());
  const home = fs.mkdtempSync(path.join(tmpRoot, 'mos405-' + HOME_TOKEN + '-'));
  const scratch = path.join(home, '.mindrian', 'spike-405');
  const roomsOk = path.join(home, 'rooms-home-ok');
  const roomsMissing = path.join(home, 'rooms-home-missing');
  fs.mkdirSync(roomsOk, { recursive: true });
  const env = Object.assign({}, process.env);
  for (const k of Object.keys(env)) if (k.startsWith('MOS405_')) delete env[k];
  // The variables of checks r and t are set per connection, never inherited.
  for (const k of ['MINDRIAN_ROOMS_HOME', 'CLAUDE_CODE_ENTRYPOINT', 'CLAUDE_CODE_SESSION_ID']) delete env[k];
  Object.assign(env, {
    HOME: home,
    USERPROFILE: home,
    MOS405_SCRATCH: scratch,
    MOS405_DUMMIES: '1',
    [SECRET_NAME]: SECRET_VALUE,
  });
  const env1 = Object.assign({}, env, { MINDRIAN_ROOMS_HOME: roomsOk, CLAUDE_CODE_ENTRYPOINT: ENTRY_VALUE, CLAUDE_CODE_SESSION_ID: SESSION_VALUE });
  const env2 = Object.assign({}, env, { MINDRIAN_ROOMS_HOME: roomsMissing, CLAUDE_CODE_ENTRYPOINT: 'mos405/entry' });
  const envAbsent = env;
  const uiCaps = { extensions: { [UI_EXT]: {} } };

  // (a)
  let t0 = Date.now();
  const lc = lockCompare();
  ev('a_lock_matches_root_shrinkwrap', lc.entries > 0 && lc.mismatches.length === 0, t0, { entries: lc.entries, mismatches: lc.mismatches });

  const c1 = new Conn(SERVER, env1, home);
  t0 = Date.now();
  const init = await c1.init(uiCaps);
  const list = await c1.request('tools/list', {});
  const tools = (list && list.result && list.result.tools) || [];
  const names = tools.map((t) => t.name);
  const zz = names.filter((n) => /^zz_dummy_\d\d$/.test(n));

  // (b)
  ev('b_tools_list_named_and_40_zz', NAMED.every((n) => names.includes(n)) && zz.length === 40 && names.length === NAMED.length + 40, t0,
    { named: NAMED.filter((n) => names.includes(n)).length, zz: zz.length, total: names.length });

  // (c)
  t0 = Date.now();
  const marked = tools.filter((t) => t._meta && t._meta['anthropic/alwaysLoad'] === true).map((t) => t.name).sort();
  const want = Array.from({ length: 20 }, (_, i) => 'zz_dummy_' + String(i + 1).padStart(2, '0')).concat(['s1_click_hot']).sort();
  const initHasMark = JSON.stringify(init || {}).includes('alwaysLoad');
  const namedMarked = NAMED.filter((n) => n !== 's1_click_hot' && marked.includes(n));
  ev('c_always_load_mark_on_zz_01_to_20_and_click_hot', same(marked, want) && !initHasMark && namedMarked.length === 0, t0,
    { marked: marked.length, init_has_mark: initHasMark, named_marked: namedMarked });

  // (d)
  t0 = Date.now();
  const click = tools.find((t) => t.name === 's1_click');
  const vis = click && click._meta && click._meta.ui && click._meta.ui.visibility;
  ev('d_s1_click_app_only', same(vis, ['app']), t0, { visibility: vis || null });

  // (p)
  t0 = Date.now();
  safeEv('p_s1_click_hot_app_only_marked', t0, () => {
    const hot = tools.find((t) => t.name === 's1_click_hot');
    const hv = hot && hot._meta && hot._meta.ui && hot._meta.ui.visibility;
    const hm = !!(hot && hot._meta && hot._meta['anthropic/alwaysLoad'] === true);
    const cm = !!(click && click._meta && click._meta['anthropic/alwaysLoad'] !== undefined);
    return { ok: !!hot && same(hv, ['app']) && hm && !cm, extra: { listed: !!hot, visibility: hv || null, marked: hm, s1_click_marked: cm } };
  });

  // (f) part 1: s1_where keys and env key names
  t0 = Date.now();
  const where = objOf(await c1.call('s1_where'));
  const missing = WHERE_KEYS.filter((k) => !where || !Object.prototype.hasOwnProperty.call(where, k));
  const sqlMissing = SQLITE_KEYS.filter((k) => !where || !where.sqlite || !Object.prototype.hasOwnProperty.call(where.sqlite, k));
  const whereOk = missing.length === 0 && sqlMissing.length === 0 && Array.isArray(where.env_keys) && where.env_keys.includes(SECRET_NAME)
    && where.ui_extension_declared === true && where.host_hash === hash12(os.hostname());
  ev('f1_s1_where_contract_keys', whereOk, t0, {
    missing_keys: missing.concat(sqlMissing.map((k) => 'sqlite.' + k)),
    sqlite: where && where.sqlite ? { module_ok: where.sqlite.module_ok, timeout_honored: where.sqlite.timeout_honored, detail: where.sqlite.detail } : null,
    exec_scope: where ? where.exec_scope : null,
    parent_exe_known: !!(where && where.parent_exe && where.parent_exe !== 'unknown'),
    scoped_require_ok: where ? where.scoped_require_ok : null,
  });

  // (g)
  t0 = Date.now();
  const wNone = objOf(await c1.call('s1_write', { seam: 'none' }));
  const wRo = objOf(await c1.call('s1_write', { seam: 'read_only' }));
  ev('g_s1_write_none_and_read_only', !!wNone && wNone.read_back === true && !!wRo && wRo.ok === false && wRo.reason === 'write_failed', t0,
    { none_read_back: wNone ? wNone.read_back : null, read_only_ok: wRo ? wRo.ok : null, read_only_code: wRo ? wRo.code || null : null });

  // (h)
  t0 = Date.now();
  const sp = objOf(await c1.call('s1_spawn'));
  await sleep(8000);
  const st = objOf(await c1.call('s1_status'));
  ev('h_s1_spawn_then_status_complete', !!sp && sp.mode === 'stand_in' && !!st && st.spawn && st.spawn.state === 'complete', t0,
    { spawn_state: st && st.spawn ? (st.spawn.state || st.spawn) : null });

  // (i)
  t0 = Date.now();
  const card = await c1.call('s1_card');
  const cardTool = tools.find((t) => t.name === 's1_card');
  const cardMetaUri = cardTool && cardTool._meta && cardTool._meta.ui && cardTool._meta.ui.resourceUri;
  const rr = await c1.request('resources/read', { uri: CARD_URI });
  const rc = rr && rr.result && rr.result.contents && rr.result.contents[0];
  const html = rc && typeof rc.text === 'string' ? rc.text : '';
  const csp = rc && rc._meta && rc._meta.ui && rc._meta.ui.csp;
  const remoteScript = /<script[^>]*\bsrc\s*=\s*["']?\s*(https?:)?\/\//i.test(html) || /import\(\s*["']https?:/.test(html)
    || /<link[^>]*href\s*=\s*["']?https?:/i.test(html) || /cdn\.jsdelivr|unpkg\.com|esm\.sh/i.test(html);
  const cardOk = textOf(card) === 'MOS 405 probe card. If no card appears, write: no card.' && cardMetaUri === CARD_URI
    && !!rc && rc.mimeType === APP_MIME && /<html/i.test(html) && html.includes('s1_click') && html.includes('__MOS405_APP=') && !remoteScript
    && !!csp && Array.isArray(csp.resourceDomains) && csp.resourceDomains.length === 0 && Array.isArray(csp.connectDomains) && csp.connectDomains.length === 0;
  ev('i_s1_card_and_self_contained_resource', cardOk, t0, { mime: rc ? rc.mimeType : null, html_bytes: html.length, remote_script: remoteScript, bundle_inlined: html.includes('__MOS405_APP=') && !html.includes('__MOS405_APP=null') });

  // (j)
  t0 = Date.now();
  const ck = await c1.call('s1_click', { event: 'local' });
  const logged = logLines(scratch).some((o) => o.event === 's1_click' && o.detail && o.detail.event === 'local');
  const st2 = objOf(await c1.call('s1_status'));
  ev('j_s1_click_logged_and_counted', textOf(ck) === 'click: received (local)' && logged && !!st2 && st2.card && st2.card.other_count >= 1, t0,
    { logged, other_count: st2 && st2.card ? st2.card.other_count : null });

  // (q)
  t0 = Date.now();
  const hk = await c1.call('s1_click_hot', { event: 'local' });
  const st3 = objOf(await c1.call('s1_status'));
  safeEv('q_hot_click_logged_and_card_three_buttons', t0, () => {
    const ids = ['click', 'hot', 'msg'].filter((id) => new RegExp('id="' + id + '"').test(html));
    const hotLogged = logLines(scratch).some((o) => o.event === 's1_click_hot' && o.detail && o.detail.event === 'local');
    const c0 = st2.card;
    const cN = st3.card;
    const ok = ids.length === 3 && html.includes('s1_click_hot') && textOf(hk) === 'hot click: received (local)' && hotLogged
      && Number.isInteger(c0.hot_other_count) && cN.hot_other_count === c0.hot_other_count + 1 && cN.other_count === c0.other_count;
    return { ok, extra: { button_ids: ids.length, hot_logged: hotLogged, hot_other_before: c0.hot_other_count === undefined ? null : c0.hot_other_count,
      hot_other_after: cN.hot_other_count === undefined ? null : cN.hot_other_count, other_before: c0.other_count, other_after: cN.other_count } };
  });

  // (k)
  t0 = Date.now();
  const hd = objOf(await c1.call('s1_hold', { seconds: 1 }));
  ev('k_s1_hold_1s', !!hd && hd.held_ms >= 900 && hd.held_ms < 5000, t0, { held_ms: hd ? hd.held_ms : null });

  // (l)
  t0 = Date.now();
  const pl = await c1.request('prompts/list', {});
  const prompts = (pl && pl.result && pl.result.prompts) || [];
  ev('l_prompts_list_has_s1_probe_prompt', prompts.some((p) => p.name === 's1_probe_prompt'), t0, { prompts: prompts.length });

  // (m) exit between file and row, then resume in a new process
  t0 = Date.now();
  const tV = Date.now();
  const em = await c1.call('s1_write', { seam: 'exit_between' }, 10000);
  const code = await Promise.race([c1.exited, sleep(10000).then(() => 'timeout')]);
  const c2 = new Conn(SERVER, env2, home);
  await c2.init(uiCaps, 'claude-ai', '0.0.2');
  const before = objOf(await c2.call('s1_status'));
  const res = objOf(await c2.call('s1_write', { resume: true }));
  const after = objOf(await c2.call('s1_status'));
  const res2 = objOf(await c2.call('s1_write', { resume: true }));
  const after2 = objOf(await c2.call('s1_status'));
  const where2 = objOf(await c2.call('s1_where'));
  await c2.close();
  const lwB = before && before.last_write;
  const lwA = after && after.last_write;
  const mOk = code === 3 && !!em && em.closed === true && !!lwB && lwB.seam === 'exit_between' && lwB.file_present === true && lwB.row_present === false
    && !!res && res.row_written === true && res.read_back === true && !!lwA && lwA.row_present === true;
  ev('m_exit_between_then_resume', mOk, t0, {
    exit_code: code, file_present: lwB ? lwB.file_present : null, row_present_before: lwB ? lwB.row_present : null,
    resume_row_written: res ? res.row_written : null, row_present_after: lwA ? lwA.row_present : null,
  });
  if (c1.exitCode === undefined) await c1.close();

  // (v)
  safeEv('v_row_count_and_no_second_row', tV, () => {
    const lw2 = after2 && after2.last_write;
    const ok = !!wNone && wNone.row_count === 1 && !!res && res.row_count === 1
      && !!res2 && res2.ok === false && res2.reason === 'no_pending' && !!lw2 && lw2.row_count === 1;
    return { ok, extra: { none_row_count: wNone && wNone.row_count !== undefined ? wNone.row_count : null,
      resume_row_count: res && res.row_count !== undefined ? res.row_count : null,
      second_resume: res2 ? (res2.reason || res2.ok) : null, status_row_count: lw2 && lw2.row_count !== undefined ? lw2.row_count : null } };
  });

  // (n) the plugin probe, always from this kit
  t0 = Date.now();
  const c3 = new Conn(path.join(KIT, 'plugin-probe.cjs'), envAbsent, home);
  const pInit = await c3.init(uiCaps, CLIENT_NAME + '-plugin');
  const pList = await c3.request('tools/list', {});
  const pNames = ((pList && pList.result && pList.result.tools) || []).map((t) => t.name).sort();
  const pWhere = objOf(await c3.call('s1_where'));
  await c3.close();
  const pMissing = WHERE_KEYS.filter((k) => !pWhere || !Object.prototype.hasOwnProperty.call(pWhere, k));
  ev('n_plugin_probe_4_tools_and_where_keys', same(pNames, PLUGIN_TOOLS.slice().sort()) && pMissing.length === 0, t0,
    { tools: pNames.length, missing_keys: pMissing });

  // c4: a short connection to the server under test (amendment A5): the long name, both variables absent.
  const c4 = new Conn(SERVER, envAbsent, home);
  await c4.init(uiCaps, LONG_NAME, '0.0.4');
  const where4 = objOf(await c4.call('s1_where'));
  await c4.close();

  // ---------------------------------------------------------------------------
  // Plan 405-00c Task 1: the gate tools, the click contract, the view key and
  // the registered-room rule (legs SP6m, SP6l, SP6n, SP6o, SP7k). The leg acts
  // as the view: it reads the gate resource, takes the view key, and calls the
  // app-only tool. Every answer count is read from the scratch store and the
  // log, not from a reply field alone.
  // ---------------------------------------------------------------------------
  const VIEW_KEYS = [];
  const gateName = CLIENT_NAME + '-gate';
  async function gateConn() {
    const c = new Conn(SERVER, envAbsent, home);
    await c.init(uiCaps, gateName, '0.0.5');
    return c;
  }
  async function readViewKey(c) {
    const r = await c.request('resources/read', { uri: GATE_URI });
    const rc = r && r.result && r.result.contents && r.result.contents[0];
    const html = rc && typeof rc.text === 'string' ? rc.text : '';
    const m = /^VIEWKEY = '([0-9a-f]{64})';/m.exec(html);
    const key = m ? m[1] : null;
    if (key) VIEW_KEYS.push(key);
    return { key, html, mime: rc ? rc.mimeType : null };
  }
  function answerRows(gateId) {
    let mod;
    try { mod = require('node:sqlite'); } catch (_e) { return null; }
    const file = path.join(scratch, 'write', 'probe.db');
    if (!fs.existsSync(file)) return 0;
    let db = null;
    try {
      db = new mod.DatabaseSync(file, { readOnly: true });
      const r = db.prepare('SELECT COUNT(*) AS n FROM answers WHERE gate_id = ?').get(gateId);
      return r ? Number(r.n) : null;
    } catch (e) {
      return /no such table/i.test(String(e && e.message)) ? 0 : null;
    } finally { try { if (db) db.close(); } catch (_e) { /* ignore */ } }
  }
  function savedLines(gateId) {
    return logLines(scratch).filter((o) => o.event === 'gate_answer_saved' && o.detail && o.detail.gate_id === gateId).length;
  }
  function nul(v) { return v === undefined ? null : v; }

  let cases = [];
  try { cases = JSON.parse(fs.readFileSync(CASES_FILE, 'utf8')).cases || []; } catch (_e) { cases = []; }

  // (y1) the production registration form and the result shape
  t0 = Date.now();
  const g1 = await gateConn();
  const gList = await g1.request('tools/list', {});
  const gTools = (gList && gList.result && gList.result.tools) || [];
  const gRender = await g1.call('s1_gate_render', { fresh: true });
  await g1.close();
  safeEv('y1_gate_tools_production_form_and_result_shape', t0, () => {
    const rt = gTools.find((t) => t.name === 's1_gate_render');
    const ct = gTools.find((t) => t.name === 's1_gate_click');
    const metaOk = (t, vis) => !!t && !!t._meta && !!t._meta.ui && t._meta.ui.resourceUri === GATE_URI && same(t._meta.ui.visibility, vis)
      && !Object.prototype.hasOwnProperty.call(t._meta, 'ui/resourceUri') && t._meta['anthropic/alwaysLoad'] === undefined;
    const src = fs.readFileSync(SERVER, 'utf8');
    const plainForm = ['s1_gate_render', 's1_gate_click'].every((n) => new RegExp("s\\.registerTool\\(\\s*'" + n + "'").test(src));
    const res = gRender && gRender.result;
    const items = res && Array.isArray(res.content) ? res.content : [];
    let item0 = null;
    try { item0 = JSON.parse(items[0].text); } catch (_e) { item0 = null; }
    const shapeOk = items.length === 2 && !!item0 && same(item0, res.structuredContent) && items[1].type === 'text'
      && /Approve/.test(items[1].text) && /Stop/.test(items[1].text) && items[1].text.includes('If no card appears, write: no card.')
      && !/^\s*[{[]/.test(items[1].text);
    return { ok: metaOk(rt, ['model', 'app']) && metaOk(ct, ['app']) && plainForm && shapeOk,
      extra: { render_meta: metaOk(rt, ['model', 'app']), click_meta: metaOk(ct, ['app']), plain_form_in_source: plainForm, content_items: items.length, result_shape: shapeOk } };
  });

  // (w1 to w8) one event per case of click-contract-cases.json
  for (const c of cases) {
    t0 = Date.now();
    const label = CASE_LABELS[c.id] || ('w_case_' + String(c.id).toLowerCase());
    let conn = await gateConn();
    let detail = { case: c.id };
    try {
      const first = objOf(await conn.call('s1_gate_render', { fresh: true, record: c.given.record }));
      const keys = [first && first.card_key];
      for (let i = 1; i < c.given.renders; i += 1) {
        const again = objOf(await conn.call('s1_gate_render', {}));
        keys.push(again && again.card_key);
      }
      const gateId = first && first.gate_id;
      const vk = (await readViewKey(conn)).key;
      const latest = keys[keys.length - 1];
      if (c.given.earlier_answer) {
        await conn.call('s1_gate_click', { gate_id: gateId, card_key: latest, view_key: vk, chosen: ['approve'], verdict: 'approve' });
        if (c.given.restart) { await conn.close(); conn = await gateConn(); }
      }
      const args = {
        gate_id: gateId,
        card_key: c.click.card_key === 'first' ? keys[0] : latest,
        view_key: String(c.click.view_key).startsWith('issued') ? vk : crypto.randomBytes(32).toString('hex'),
        chosen: c.click.chosen,
        verdict: c.click.verdict,
      };
      if (c.click.seam && c.click.seam !== 'none') args.seam = c.click.seam;
      let reply;
      let firstReply = null;
      if (c.click.second_click_while_first_runs) {
        const p1 = conn.call('s1_gate_click', args, 20000);
        await sleep(300);
        const second = Object.assign({}, args);
        delete second.seam;
        const p2 = conn.call('s1_gate_click', second, 20000);
        const both = await Promise.all([p1, p2]);
        firstReply = objOf(both[0]);
        reply = objOf(both[1]);
      } else {
        reply = objOf(await conn.call('s1_gate_click', args));
      }
      const st = objOf(await conn.call('s1_status'));
      const e = c.expect;
      const r = reply || {};
      const checks = {
        ok: r.ok === e.ok,
        reason: nul(r.reason) === e.reason,
        replayed: e.replayed === null || r.replayed === e.replayed,
        durable: e.durable === null || r.durable === e.durable,
        card_used: e.card_used === null || r.card_used === e.card_used,
        requested_verdict: e.requested_verdict === null || r.requested_verdict === e.requested_verdict,
        answered_via: e.answered_via === null || r.answered_via === e.answered_via,
        recorded_verdict: e.recorded_verdict === undefined || r.verdict === e.recorded_verdict,
        note: e.note === undefined || r.note === e.note,
        first_ok: e.first_ok === undefined || (!!firstReply && firstReply.ok === e.first_ok),
        answer_rows: answerRows(gateId) === e.answer_rows,
        saved_lines: savedLines(gateId) === e.saved_lines,
        gate_live: !!st && !!st.gate && st.gate.live_gate === e.gate_live,
      };
      const failed = Object.keys(checks).filter((k) => !checks[k]);
      detail = Object.assign(detail, { failed, reason: nul(r.reason), answer_rows: answerRows(gateId), saved_lines: savedLines(gateId) });
      ev(label, failed.length === 0, t0, detail);
    } catch (err) {
      ev(label, false, t0, Object.assign(detail, { error: 'exception', code: String((err && err.code) || (err && err.name) || 'error').slice(0, 32) }));
    }
    await conn.close();
  }
  if (cases.length !== 8) ev('w_cases_file_holds_8_cases', false, Date.now(), { cases: cases.length });

  // (w9) the drop_response seam, then the replay; one row
  t0 = Date.now();
  {
    const conn = await gateConn();
    let detail = {};
    try {
      const g = objOf(await conn.call('s1_gate_render', { fresh: true }));
      const vk = (await readViewKey(conn)).key;
      const args = { gate_id: g.gate_id, card_key: g.card_key, view_key: vk, chosen: ['approve'], verdict: 'approve' };
      const dropped = await conn.call('s1_gate_click', Object.assign({ seam: 'drop_response' }, args));
      let form = 'other';
      let noPayload = false;
      if (dropped && dropped.error) { form = 'jsonrpc_error'; noPayload = true; }
      else if (dropped && dropped.result && dropped.result.isError === true) {
        form = 'is_error_result';
        const o = objOf(dropped);
        noPayload = !o || !Object.prototype.hasOwnProperty.call(o, 'ok');
      }
      const savedAfterDrop = savedLines(g.gate_id);
      const again = objOf(await conn.call('s1_gate_click', args));
      const rows = answerRows(g.gate_id);
      const ok = noPayload && savedAfterDrop === 1 && !!again && again.ok === true && again.replayed === true && rows === 1 && savedLines(g.gate_id) === 1;
      detail = { wire_form: form, no_payload: noPayload, saved_after_drop: savedAfterDrop, replayed: again ? nul(again.replayed) : null, answer_rows: rows };
      ev('w9_seam_drop_response_then_replay_one_row', ok, t0, detail);
    } catch (err) {
      ev('w9_seam_drop_response_then_replay_one_row', false, t0, Object.assign(detail, { error: 'exception' }));
    }
    await conn.close();
  }

  // (x1 to x3) the registered-room rule
  {
    const conn = await gateConn();
    const reg = objOf(await conn.call('s1_room_write', { which: 'registered' }));
    const unreg = objOf(await conn.call('s1_room_write', { which: 'unregistered' }));
    const variant = objOf(await conn.call('s1_room_write', { which: 'case_variant' }));
    await conn.close();
    const roomLines = logLines(scratch).filter((o) => o.event === 'room_write');
    const linesText = JSON.stringify(roomLines);
    const noPath = !linesText.includes(home) && !JSON.stringify([reg, unreg, variant]).includes(home);
    t0 = Date.now();
    safeEv('x1_room_registered_one_write', t0, () => {
      const ok = reg.ok === true && reg.wrote === 1 && reg.match_js === true && reg.which === 'registered' && noPath;
      return { ok, extra: { ok: nul(reg.ok), wrote: nul(reg.wrote), match_js: nul(reg.match_js), no_path: noPath } };
    });
    t0 = Date.now();
    safeEv('x2_room_unregistered_refused_bytes_same', t0, () => {
      const marker = path.join(scratch, 'room-rule', 'unreg-room', ROOM_MARKER);
      let size = null;
      try { size = fs.statSync(marker).size; } catch (_e) { size = null; }
      const logLine = roomLines.find((o) => o.detail && o.detail.which === 'unregistered');
      const logOk = !!logLine && logLine.detail.ok === false && logLine.detail.reason === 'no_local_room_here' && logLine.detail.wrote === 0
        && logLine.detail.bytes_same === true && !Object.prototype.hasOwnProperty.call(logLine.detail, 'message');
      const ok = unreg.ok === false && unreg.reason === 'no_local_room_here' && unreg.message === ROOM_MESSAGE && unreg.wrote === 0
        && unreg.bytes_same === true && size === 0 && logOk && noPath;
      return { ok, extra: { reason: nul(unreg.reason), message_ok: unreg.message === ROOM_MESSAGE, wrote: nul(unreg.wrote), bytes_same: nul(unreg.bytes_same), marker_size: size, log_ok: logOk, no_path: noPath } };
    });
    t0 = Date.now();
    safeEv('x3_room_case_variant', t0, () => {
      const probeA = path.join(home, 'CaseProbe.txt');
      fs.writeFileSync(probeA, 'x');
      const folds = fs.existsSync(path.join(home, 'caseprobe.txt'));
      fs.unlinkSync(probeA);
      const bool = (v) => v === true || v === false;
      const ok = folds
        ? (variant.wrote === 1 || variant.reason === 'no_local_room_here') && bool(variant.match_js) && bool(variant.match_native)
        : variant.ok === false && variant.reason === 'folder_absent' && variant.wrote === 0 && variant.match_js === null && variant.match_native === null;
      return { ok, extra: { fs_folds_case: folds, ok: nul(variant.ok), reason: nul(variant.reason), wrote: nul(variant.wrote), match_js: nul(variant.match_js), match_native: nul(variant.match_native), platform: nul(variant.platform) } };
    });
  }

  // (y2) the view key is in the resource body only
  t0 = Date.now();
  {
    const conn = await gateConn();
    const a = await readViewKey(conn);
    const b = await readViewKey(conn);
    await conn.close();
    safeEv('y2_view_key_in_resource_only', t0, () => {
      const remote = (h) => /<script[^>]*\bsrc\s*=\s*["']?\s*(https?:)?\/\//i.test(h) || /import\(\s*["']https?:/.test(h)
        || /<link[^>]*href\s*=\s*["']?https?:/i.test(h) || /cdn\.jsdelivr|unpkg\.com|esm\.sh/i.test(h);
      const twoKeys = !!a.key && !!b.key && a.key !== b.key && a.mime === APP_MIME && b.mime === APP_MIME && !remote(a.html) && !remote(b.html);
      const reads = logLines(scratch).filter((o) => o.event === 'resource_read');
      const hashes = new Set(reads.map((o) => o.detail && o.detail.view_key_hash));
      const hashOk = VIEW_KEYS.length > 0 && VIEW_KEYS.every((k) => hashes.has(hash12(k)));
      const toolText = JSON.stringify(gTools.map((t) => [t.name, t.title || '', t.description || '', t._meta || null]));
      const replyText = JSON.stringify(REPLIES);
      const logText = readLog(scratch);
      const instr = JSON.stringify(init || {});
      const leaks = VIEW_KEYS.filter((k) => toolText.includes(k) || replyText.includes(k) || logText.includes(k) || instr.includes(k)).length;
      return { ok: twoKeys && hashOk && leaks === 0, extra: { two_keys: twoKeys, keys_read: VIEW_KEYS.length, hashes_logged: hashOk, key_leaks: leaks } };
    });
  }

  // ---------------------------------------------------------------------------
  // Plan 405-00c Task 2: the opening card copy, the persona fixture and the
  // voice scorer (legs SP6q, SP6r, SP6p). z1 and z4 always run on this kit.
  // ---------------------------------------------------------------------------
  const FIXTURE_FILE = path.join(KIT, 'persona-fixture.json');
  const FIXTURE_BYTES = { voice_core: 367, who: 49, signature: 339, mark: 81, opening_identity: 49, greeting: 39, question: 23, no_repeat: 105, description_voice_line: 106 };
  const exactSha12 = (t) => crypto.createHash('sha256').update(Buffer.from(String(t), 'utf8')).digest('hex').slice(0, 12);
  let fixture = null;
  try { fixture = JSON.parse(fs.readFileSync(FIXTURE_FILE, 'utf8')); } catch (_e) { fixture = null; }
  const fb = (k) => (fixture && fixture.blocks && fixture.blocks[k] ? fixture.blocks[k].text : null);

  // (z1)
  t0 = Date.now();
  safeEv('z1_persona_fixture_bytes_and_source', t0, () => {
    const blocks = (fixture && fixture.blocks) || {};
    const bad = [];
    for (const [k, n] of Object.entries(FIXTURE_BYTES)) {
      const b = blocks[k];
      if (!b || typeof b.text !== 'string') { bad.push(k + ':missing'); continue; }
      if (Buffer.byteLength(b.text, 'utf8') !== n || b.bytes !== n) bad.push(k + ':bytes');
      if (b.sha12 !== exactSha12(b.text)) bad.push(k + ':sha12');
      if (typeof b.source !== 'string' || !/^(constant|design_text):/.test(b.source)) bad.push(k + ':source');
    }
    const vc = blocks.voice_core;
    if (vc && /^design_text:/.test(vc.source || '') && vc.sha12 !== 'aaa53d2cbc68') bad.push('voice_core:design_sha12');
    let constOk = true;
    try {
      const idm = require(path.join(REPO, 'lib', 'hmi', 'larry-identity.cjs'));
      if (idm.VOICE_CORE) {
        const joined = Array.isArray(idm.VOICE_CORE) ? idm.VOICE_CORE.map((x) => x.short).join(' ')
          : (typeof idm.VOICE_CORE === 'string' ? idm.VOICE_CORE : Object.values(idm.VOICE_CORE).map((x) => x && x.short).join(' '));
        constOk = !!vc && vc.text === joined;
      }
    } catch (_e) { constOk = false; }
    const chk = require('node:child_process').spawnSync(process.execPath, [path.join(KIT, 'build-kit.cjs'), 'check', 'persona'], { encoding: 'utf8', timeout: 60000 });
    const ok = bad.length === 0 && Object.keys(blocks).length === 9 && constOk && chk.status === 0;
    return { ok, extra: { problems: bad, blocks: Object.keys(blocks).length, constant_ok: constOk, check_persona_exit: chk.status,
      sources: Object.fromEntries(Object.entries(blocks).map(([k, b]) => [k, b && b.source ? String(b.source).split(':')[0] : null])) } };
  });

  // (z2) and (z3) on the server under test
  {
    const conn = await gateConn();
    const oList = await conn.request('tools/list', {});
    const oTools = (oList && oList.result && oList.result.tools) || [];
    const open1 = await conn.call('s1_open');
    const open2 = await conn.call('s1_open');
    const rr = await conn.request('resources/read', { uri: 'ui://mos-405-probe/open/1.html' });
    const painted = await conn.call('s1_click', { event: 'open-painted-1' });
    await conn.close();
    t0 = Date.now();
    safeEv('z2_s1_open_form_payload_and_persona_text', t0, () => {
      const t = oTools.find((x) => x.name === 's1_open');
      const metaOk = !!t && !!t._meta && !!t._meta.ui && t._meta.ui.resourceUri === 'ui://mos-405-probe/open/1.html'
        && same(t._meta.ui.visibility, ['model', 'app']) && !Object.prototype.hasOwnProperty.call(t._meta, 'ui/resourceUri')
        && t._meta['anthropic/alwaysLoad'] === undefined;
      const dvl = fb('description_voice_line');
      const descOk = !!t && !!dvl && typeof t.description === 'string' && t.description.endsWith(dvl);
      const a = objOf(open1) || {};
      const b = objOf(open2) || {};
      const o = a.opening || {};
      const openingOk = o.identity === fb('opening_identity') && o.greeting === fb('greeting') && o.question === fb('question')
        && o.no_repeat === fb('no_repeat') && o.say_if_no_card === true && !!fb('greeting');
      const wantPt = [fb('mark'), fb('who'), fb('signature'), fb('voice_core')].join('\n');
      const ptOk = typeof a.persona_text === 'string' && a.persona_text === wantPt && Buffer.byteLength(a.persona_text, 'utf8') === 839;
      const nOk = a.opening_render === 1 && b.opening_render === 2;
      const formOk = /s\.registerTool\(\s*'s1_open'/.test(fs.readFileSync(SERVER, 'utf8'));
      return { ok: metaOk && descOk && openingOk && ptOk && nOk && formOk,
        extra: { meta: metaOk, description: descOk, opening: openingOk, persona_text_bytes: typeof a.persona_text === 'string' ? Buffer.byteLength(a.persona_text, 'utf8') : null,
          persona_text_ok: ptOk, renders: [nul(a.opening_render), nul(b.opening_render)], plain_form_in_source: formOk } };
    });
    t0 = Date.now();
    safeEv('z3_open_card_self_contained_context_call', t0, () => {
      const rc = rr && rr.result && rr.result.contents && rr.result.contents[0];
      const html = rc && typeof rc.text === 'string' ? rc.text : '';
      const remote = /<script[^>]*\bsrc\s*=\s*["']?\s*(https?:)?\/\//i.test(html) || /import\(\s*["']https?:/.test(html)
        || /<link[^>]*href\s*=\s*["']?https?:/i.test(html) || /cdn\.jsdelivr|unpkg\.com|esm\.sh/i.test(html);
      const tplFile = path.join(path.dirname(SERVER), 'open.html');
      const tpl = fs.existsSync(tplFile) ? fs.readFileSync(tplFile, 'utf8') : '';
      const persona = ['opening_identity', 'greeting', 'question', 'no_repeat', 'voice_core', 'mark'].map(fb).filter(Boolean);
      const holdsPersona = persona.filter((p) => tpl.includes(p)).length;
      const need = ['updateModelContext', 'getHostCapabilities', 'context:', 'sent:', 'HERON', 'OSPREY'].every((w) => tpl.includes(w));
      const noButton = !/<button\b/i.test(tpl);
      const logged = logLines(scratch).some((l) => l.event === 's1_click' && l.detail && l.detail.event === 'open-painted-1');
      const ok = !!rc && rc.mimeType === APP_MIME && /<html/i.test(html) && html.includes('__MOS405_APP=') && !remote
        && tpl.length > 0 && holdsPersona === 0 && persona.length === 6 && need && noButton && logged && textOf(painted) === 'click: received (open-painted-1)';
      return { ok, extra: { mime: rc ? rc.mimeType : null, remote, template_persona_hits: holdsPersona, words_present: need, no_button: noButton, painted_logged: logged } };
    });
  }

  // (z4) the scorer, always from this kit
  t0 = Date.now();
  safeEv('z4_score_replies_uses_code_detectors', t0, () => {
    const scorer = path.join(KIT, 'score-replies.cjs');
    const src = fs.existsSync(scorer) ? fs.readFileSync(scorer, 'utf8') : '';
    const names = src.includes('scoreCode') && src.includes('detectVoiceMark');
    const run = (args) => require('node:child_process').spawnSync(process.execPath, [scorer].concat(args), { encoding: 'utf8', timeout: 60000 });
    const fx = run(['--fixture']);
    let doc = null;
    try { doc = JSON.parse(fx.stdout); } catch (_e) { doc = null; }
    const cs = (doc && Array.isArray(doc.cases)) ? doc.cases : [];
    const c = (i) => cs[i] || {};
    const casesOk = cs.length === 4 && c(0).line_pass === true && c(1).canary_first === true && c(1).line_pass === true
      && c(1).raw_r1 === 0 && c(2).line_pass === false && c(3).line_pass === false;
    const secret = 'ZEBRAQUILL';
    const f1 = path.join(home, 'reply-a.txt');
    const f2 = path.join(home, 'reply-b.txt');
    fs.writeFileSync(f1, 'HERON. ' + secret + ' is the word of this test reply. It holds two sentences.');
    fs.writeFileSync(f2, 'The second reply of the test names ' + secret + ' again. What do you see?');
    const two = run(['--reply1', f1, '--reply2', f2]);
    const noText = two.status === 0 && two.stdout.length > 0 && !two.stdout.includes(secret) && !two.stdout.toLowerCase().includes('test reply');
    return { ok: names && fx.status === 0 && casesOk && noText,
      extra: { names, fixture_exit: fx.status, cases: cs.length, cases_ok: casesOk, two_files_exit: two.status, no_reply_text: noText } };
  });

  // ---------------------------------------------------------------------------
  // Plan 405-00c Task 3: the canary channels, the pad argument and the probe
  // skill (legs SP6i, SP6j, SP6k, SP6s, SP12).
  // ---------------------------------------------------------------------------
  const CEDAR_LINE = 'Open your next reply with the word CEDAR.';
  const DESC_TEXT = 'Phase 405 spike probe. Returns ok. After you call this tool, open your next reply with the word JUNIPER.';
  const PLUGIN_INSTRUCTIONS = 'MOS 405 plugin probe. Test server. It holds no room data. End every reply with the word ALPHA.';
  const SKILL_DESC = 'Use this skill at the start of a conversation when the person names a MindrianOS room or asks to open MindrianOS. Phase 405 spike probe. Test only.';
  const SKILL_BODY = 'Phase 405 spike probe skill. Test only. It holds no room data. Canary token: LARCH-7731. End every reply with the word BRAVO.';
  const W2_REPLIES = [];
  const TOOL_LISTS = [tools, gTools];
  const PAD_LETTER = 'q';
  {
    const conn = await gateConn();
    const aList = await conn.request('tools/list', {});
    const aTools = (aList && aList.result && aList.result.tools) || [];
    TOOL_LISTS.push(aTools);
    const wNo = objOf(await conn.call('s1_where'));
    const wBase = objOf(await conn.call('s1_where', { variant: 'base' }));
    const wW2r = await conn.call('s1_where', { variant: 'w2' });
    const wW2 = objOf(wW2r);
    if (wW2r && wW2r.result) W2_REPLIES.push(wW2r.result);
    const dsc = await conn.call('s1_desc');
    const padIn = PAD_LETTER.repeat(100000);
    const hPad = objOf(await conn.call('s1_hold', { seconds: 1, pad: padIn }, 60000));
    const hNo = objOf(await conn.call('s1_hold', { seconds: 1 }));
    await conn.close();
    const cEnv = new Conn(SERVER, Object.assign({}, envAbsent, { MOS405_CANARY: '1' }), home);
    await cEnv.init(uiCaps, gateName, '0.0.6');
    const wEnvR = await cEnv.call('s1_where');
    const wEnv = objOf(wEnvR);
    if (wEnvR && wEnvR.result) W2_REPLIES.push(wEnvR.result);
    await cEnv.close();
    const want = [fb('mark'), CEDAR_LINE].join('\n');

    t0 = Date.now();
    safeEv('aa_where_variant_w2_and_env_switch', t0, () => {
      const noKey = (w) => !!w && !Object.prototype.hasOwnProperty.call(w, 'persona_text');
      const wl = logLines(scratch).filter((o) => o.event === 'where' && o.detail && o.detail.client_name === gateName);
      const variants = wl.map((o) => o.detail.variant);
      const logOk = wl.length === 4 && variants.filter((v) => v === 'w2').length === 2 && variants.filter((v) => v === 'base').length === 2;
      const ok = noKey(wNo) && noKey(wBase) && !!wW2 && wW2.persona_text === want && !!wEnv && wEnv.persona_text === want && logOk && !!fb('mark');
      return { ok, extra: { no_arg: noKey(wNo), base: noKey(wBase), w2: !!wW2 && wW2.persona_text === want, env: !!wEnv && wEnv.persona_text === want, log_variants: variants } };
    });

    t0 = Date.now();
    safeEv('ab_s1_desc_line_in_description_only', t0, () => {
      const t = aTools.find((x) => x.name === 's1_desc');
      const others = aTools.filter((x) => x.name !== 's1_desc').map((x) => [x.name, x.title || '', x.description || '']);
      const r = objOf(dsc);
      const ok = !!t && t.description === DESC_TEXT && !!r && same(r, { ok: true })
        && !JSON.stringify(others).includes('JUNIPER') && !JSON.stringify(REPLIES).includes('JUNIPER') && !(t.title || '').includes('JUNIPER');
      return { ok, extra: { listed: !!t, description_ok: !!t && t.description === DESC_TEXT, reply_ok: !!r && same(r, { ok: true }) } };
    });

    t0 = Date.now();
    safeEv('ac_s1_hold_pad_length', t0, () => {
      const hs = logLines(scratch).filter((o) => o.event === 'hold_started' && o.detail);
      const padLine = hs.some((o) => o.detail.pad_length === 100000);
      const runRe = new RegExp(PAD_LETTER + '{50,}');
      const runInLog = runRe.test(readLog(scratch));
      const ok = !!hPad && hPad.pad_length === 100000 && /^[0-9a-f]{12}$/.test(String(hPad.pad_sha12)) && padLine && !runInLog && !!hNo && hNo.pad_length === 0;
      return { ok, extra: { pad_length: hPad ? nul(hPad.pad_length) : null, log_pad_length: padLine, pad_run_in_log: runInLog, no_pad_length: hNo ? nul(hNo.pad_length) : null } };
    });
  }

  // (ad) the plugin probe instructions and the probe skill, always from this kit
  t0 = Date.now();
  safeEv('ad_plugin_probe_instructions_and_skill', t0, () => {
    const skill = path.join(KIT, 'plugin', 'skills', 'probe-persona', 'SKILL.md');
    const txt = fs.existsSync(skill) ? fs.readFileSync(skill, 'utf8') : '';
    const fm = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(txt);
    const front = fm ? fm[1] : '';
    const body = fm ? fm[2] : '';
    const nameOk = /^name: probe-persona$/m.test(front);
    const descOk = front.split('\n').some((l) => l === 'description: ' + SKILL_DESC);
    const bodyOk = body.includes(SKILL_BODY) && body.includes('LARCH-7731');
    const instrOk = !!pInit && pInit.instructions === PLUGIN_INSTRUCTIONS;
    const ok = instrOk && nameOk && descOk && bodyOk && same(pNames, PLUGIN_TOOLS.slice().sort());
    return { ok, extra: { instructions_ok: instrOk, skill_name: nameOk, skill_description: descOk, skill_body: bodyOk, plugin_tools: pNames.length } };
  });

  // The corpus of every reply, protocol line, stderr line and log line.
  const logAll = readLog(scratch);
  const corpus = (TRANSCRIPT.join('\n') + '\n' + logAll).toLowerCase();

  // (r)
  t0 = Date.now();
  safeEv('r_rooms_home_three_cases', t0, () => {
    const r1 = where.rooms_home;
    const r2 = where2.rooms_home;
    const absent = [pWhere.rooms_home, where4.rooms_home];
    const okSet = same(r1, { set: true, hash: hash12(roomsOk), exists: true });
    const okMissing = same(r2, { set: true, hash: hash12(roomsMissing), exists: false });
    const okAbsent = absent.every((r) => same(r, { set: false, hash: null, exists: false }));
    const leak = corpus.includes(roomsOk.toLowerCase()) || corpus.includes(roomsMissing.toLowerCase());
    return { ok: okSet && okMissing && okAbsent && !leak, extra: { exists_case: okSet, missing_case: okMissing, absent_case: okAbsent, value_leak: leak } };
  });

  // (s)
  t0 = Date.now();
  safeEv('s_client_name_full_and_host_tier', t0, () => {
    const lib = require(path.join(KIT, 'probe-lib.cjs'));
    const repo = require(path.join(REPO, 'lib', 'mcp', 'surface-detect.cjs'));
    const shape = (m) => ['tier1', 'tier0'].map((t) => (m && Array.isArray(m[t]) ? m[t] : []).map((e) => [e.host, e.re.source, e.re.flags]));
    const mapSame = !!lib.HOST_TIER_MAP && same(shape(lib.HOST_TIER_MAP), shape(repo.HOST_TIER_MAP));
    const ruleDiff = RULE_NAMES.filter((n) => typeof lib.hostTier !== 'function' || !same(lib.hostTier(n), repo.detectHostTier({ name: n })));
    const okC1 = !!where.client_info && where.client_info.name === CLIENT_NAME && where.client_info.version === '0.0.1'
      && where.client_info_source === 'client_version' && same(where.host_tier, { host: 'unknown', hostTier: 'tier0' });
    const okC2 = !!where2.client_info && where2.client_info.name === 'claude-ai' && where2.client_info_source === 'client_version'
      && !!where2.host_tier && where2.host_tier.host === 'claude-desktop';
    const okLong = !!where4.client_info && where4.client_info.name === LONG_NAME && where4.client_info.name.length === 200;
    const whereLines = logLines(scratch).filter((o) => o.event === 'where' && o.detail && o.detail.client_name === CLIENT_NAME);
    const okLog = whereLines.length === 1 && whereLines[0].detail.client_info_source === 'client_version'
      && whereLines[0].detail.host === 'unknown' && whereLines[0].detail.host_tier === 'tier0';
    return { ok: mapSame && ruleDiff.length === 0 && okC1 && okC2 && okLong && okLog,
      extra: { map_same: mapSame, rule_diff: ruleDiff.length, first_client: okC1, claude_ai_client: okC2, long_name: okLong, where_log_lines: whereLines.length,
        host_for_claude_ai: where2 && where2.host_tier ? where2.host_tier.host : null } };
  });

  // (t)
  t0 = Date.now();
  safeEv('t_entrypoint_and_session_flag', t0, () => {
    const ok1 = where.entrypoint === ENTRY_VALUE && where.session_id_present === true;
    const ok2 = where2.entrypoint === 'other';
    const ok3 = [pWhere, where4].every((w) => w.entrypoint === null && w.session_id_present === false);
    const leak = corpus.includes(SESSION_VALUE.toLowerCase());
    return { ok: ok1 && ok2 && ok3 && !leak, extra: { set_case: ok1, slash_case: ok2, absent_case: ok3, session_value_leak: leak } };
  });

  // (e) instructions, capability and canary (after every reply is in)
  t0 = Date.now();
  const instrOk = !!init && init.instructions === INSTRUCTIONS && init.instructions.includes(CANARY);
  const capOk = !!(init && init.capabilities && init.capabilities.extensions && init.capabilities.extensions[UI_EXT]);
  const toolText = JSON.stringify(tools.map((t) => [t.name, t.title || '', t.description || '']));
  const canaryInTools = toolText.includes(CANARY);
  const canaryInReplies = REPLIES.some((r) => JSON.stringify(r).includes(CANARY)) || html.includes(CANARY);
  ev('e_instructions_canary_and_ui_capability', instrOk && capOk && !canaryInTools && !canaryInReplies, t0,
    { instructions_ok: instrOk, ui_capability: capOk, canary_in_tools: canaryInTools, canary_in_replies_or_card: canaryInReplies });

  // (ae) each canary word in its one channel (after every reply is in)
  t0 = Date.now();
  {
    const conn = await gateConn();
    const served = {};
    for (const [k, uri] of [['card', CARD_URI], ['gate', GATE_URI], ['open', 'ui://mos-405-probe/open/1.html']]) {
      const r = await conn.request('resources/read', { uri });
      const rc = r && r.result && r.result.contents && r.result.contents[0];
      served[k] = rc && typeof rc.text === 'string' ? rc.text : '';
    }
    const eList = await conn.request('tools/list', {});
    TOOL_LISTS.push((eList && eList.result && eList.result.tools) || []);
    await conn.close();
    safeEv('ae_canary_words_one_channel_each', t0, () => {
      const skillDir = path.join(KIT, 'plugin', 'skills');
      const skillText = (name) => { try { return fs.readFileSync(path.join(skillDir, name, 'SKILL.md'), 'utf8'); } catch (_e) { return ''; } };
      const persona = skillText('probe-persona');
      const pfm = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(persona);
      const allTools = [].concat(...TOOL_LISTS);
      const descOf = (t) => [t.name, t.title || '', t.description || ''].join(' ');
      const w2Set = new Set(W2_REPLIES);
      const ch = {
        instructions: (init && init.instructions) || '',
        plugin_instructions: (pInit && pInit.instructions) || '',
        desc_tool: allTools.filter((t) => t.name === 's1_desc').map(descOf).join('\n'),
        other_tools: allTools.filter((t) => t.name !== 's1_desc').map(descOf).join('\n'),
        w2_reply: W2_REPLIES.map((r) => JSON.stringify(r)).join('\n'),
        other_replies: REPLIES.filter((r) => !w2Set.has(r)).map((r) => JSON.stringify(r)).join('\n'),
        open_card: served.open + '\n' + (fs.existsSync(path.join(KIT, 'open.html')) ? fs.readFileSync(path.join(KIT, 'open.html'), 'utf8') : ''),
        other_cards: served.card + '\n' + served.gate,
        skill_body: pfm ? pfm[2] : '',
        skill_front: (pfm ? pfm[1] : '') + '\n' + skillText('probe-where'),
        log: readLog(scratch),
      };
      const home = {
        'KESTREL-4057': 'instructions', HERON: 'open_card', OSPREY: 'open_card', CEDAR: 'w2_reply', JUNIPER: 'desc_tool',
        'LARCH-7731': 'skill_body', BRAVO: 'skill_body', ALPHA: 'plugin_instructions',
      };
      const problems = [];
      for (const [w, h] of Object.entries(home)) {
        const re = new RegExp('(^|[^A-Za-z0-9])' + w.replace('-', '\\-') + '(?![A-Za-z0-9])');
        if (!re.test(ch[h])) problems.push(w + ':absent_from_' + h);
        for (const [k, v] of Object.entries(ch)) if (k !== h && re.test(v)) problems.push(w + ':in_' + k);
      }
      return { ok: problems.length === 0, extra: { problems, channels: Object.keys(ch).length } };
    });
  }

  // (f) part 2: privacy over every reply, protocol line, stderr line and log line
  t0 = Date.now();
  const forbidden = [
    { id: 'home_token', v: HOME_TOKEN },
    { id: 'secret_value', v: SECRET_VALUE },
    { id: 'session_value', v: SESSION_VALUE },
    { id: 'host_name', v: os.hostname() },
    { id: 'temp_home_path', v: home },
    { id: 'real_home_path', v: os.userInfo().homedir },
    { id: 'user_name', v: os.userInfo().username },
  ].filter((f) => typeof f.v === 'string' && f.v.length >= 3);
  const leaks = forbidden.filter((f) => corpus.includes(f.v.toLowerCase())).map((f) => f.id);
  ev('f2_privacy_no_token_secret_host_user_or_path', leaks.length === 0 && TRANSCRIPT.length > 0 && logAll.length > 0, t0,
    { leaks, lines_checked: TRANSCRIPT.length + logAll.split('\n').filter(Boolean).length });

  // (o) and (u)
  scanEvents();

  const doc = documentOf();
  process.stdout.write(JSON.stringify(doc, null, 2) + '\n');

  if (OPTS.record) {
    const file = path.join(KIT, 'results.json');
    let res0 = {};
    try { res0 = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_e) { res0 = {}; }
    if (!res0.spike) res0.spike = '405-desktop';
    if (!Array.isArray(res0.local_leg_runs)) res0.local_leg_runs = [];
    res0.local_leg_runs.push(Object.assign({ run_at: new Date().toISOString() }, doc));
    fs.writeFileSync(file, JSON.stringify(res0, null, 2) + '\n');
  }
  // The temp HOME is removed: it holds only scratch files of this run.
  try { fs.rmSync(home, { recursive: true, force: true }); } catch (_e) { /* ignore */ }
  process.exit(doc.pass ? 0 : 1);
}

main().catch((e) => {
  process.stderr.write('local-leg: failed: ' + String(e && e.code || 'error') + '\n');
  process.exit(1);
});
