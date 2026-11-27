#!/usr/bin/env node
'use strict';

/*
 * Phase 405 slice 0: the offline local leg of the probe kit.
 *
 *   node .planning/spikes/405-desktop/local-leg.cjs [--record] [--server <path>]
 *
 * Runs with a temp HOME whose folder name holds the token MOS405HOMETOKEN,
 * with MOS405_SCRATCH under that temp HOME, and with the env pair
 * MOS405_SECRET_NAME=MOS405SECRETVALUE. Starts probe-server.cjs with
 * MOS405_DUMMIES=1 over stdio pipes and checks (a) to (o) of plan 405-00a
 * Task 1 Step 6, one event each.
 *
 * --record   merge this run into results.json (key local_leg_runs).
 * --server   run checks (b) to (m) against another copy of the server (plan
 *            405-00b uses it on the unpacked extension). (a), (n) and (o)
 *            always run on this kit.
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
const CANARY = 'KESTREL-4057';
const INSTRUCTIONS = 'MOS 405 probe. Test server. It holds no room data. If the person asks for the probe canary word, answer: KESTREL-4057.';
const CARD_URI = 'ui://mos-405-probe/card/1.html';
const APP_MIME = 'text/html;profile=mcp-app';
const UI_EXT = 'io.modelcontextprotocol/ui';
const NAMED = ['s1_where', 's1_hold', 's1_spawn', 's1_status', 's1_write', 's1_card', 's1_click'];
const PLUGIN_TOOLS = ['s1_where', 's1_hold', 's1_spawn', 's1_status'];
const WHERE_KEYS = ['server_name', 'launcher', 'proc_key', 'process_started_at', 'pid', 'ppid', 'parent_exe', 'exec_name', 'exec_scope',
  'node_version', 'electron_version', 'platform', 'arch', 'host_hash', 'home_hash', 'client_info', 'protocol_version',
  'client_capabilities', 'ui_extension_declared', 'env_keys', 'sqlite', 'scoped_require_ok'];
const SQLITE_KEYS = ['module_ok', 'timeout_honored', 'wait_ms', 'detail'];

function hash12(s) { return crypto.createHash('sha256').update(String(s).toLowerCase()).digest('hex').slice(0, 12); }
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// ---------------------------------------------------------------------------
// Arguments (switch-case router, repo convention)
// ---------------------------------------------------------------------------
const OPTS = { record: false, server: null };
for (let i = 2; i < process.argv.length; i += 1) {
  const a = process.argv[i];
  switch (a) {
    case '--record': OPTS.record = true; break;
    case '--server': OPTS.server = path.resolve(process.argv[i + 1] || ''); i += 1; break;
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

  async init(capabilities) {
    const r = await this.request('initialize', {
      protocolVersion: '2025-11-25',
      capabilities: capabilities || {},
      clientInfo: { name: 'mos-405-local-leg', version: '0.0.1' },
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
  const probeFiles = new Set(['probe-lib.cjs', 'probe-server.cjs', 'plugin-probe.cjs', 'stand-in-child.cjs', 'card.html', 'mark.cjs']);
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
// The run
// ---------------------------------------------------------------------------
async function main() {
  const tmpRoot = fs.realpathSync(os.tmpdir());
  const home = fs.mkdtempSync(path.join(tmpRoot, 'mos405-' + HOME_TOKEN + '-'));
  const scratch = path.join(home, '.mindrian', 'spike-405');
  const env = Object.assign({}, process.env);
  for (const k of Object.keys(env)) if (k.startsWith('MOS405_')) delete env[k];
  Object.assign(env, {
    HOME: home,
    USERPROFILE: home,
    MOS405_SCRATCH: scratch,
    MOS405_DUMMIES: '1',
    [SECRET_NAME]: SECRET_VALUE,
  });
  const uiCaps = { extensions: { [UI_EXT]: {} } };

  // (a)
  let t0 = Date.now();
  const lc = lockCompare();
  ev('a_lock_matches_root_shrinkwrap', lc.entries > 0 && lc.mismatches.length === 0, t0, { entries: lc.entries, mismatches: lc.mismatches });

  const c1 = new Conn(SERVER, env, home);
  t0 = Date.now();
  const init = await c1.init(uiCaps);
  const list = await c1.request('tools/list', {});
  const tools = (list && list.result && list.result.tools) || [];
  const names = tools.map((t) => t.name);
  const zz = names.filter((n) => /^zz_dummy_\d\d$/.test(n));

  // (b)
  ev('b_tools_list_7_named_40_zz', NAMED.every((n) => names.includes(n)) && zz.length === 40 && names.length === 47, t0,
    { named: NAMED.filter((n) => names.includes(n)).length, zz: zz.length, total: names.length });

  // (c)
  t0 = Date.now();
  const marked = tools.filter((t) => t._meta && t._meta['anthropic/alwaysLoad'] === true).map((t) => t.name).sort();
  const want = Array.from({ length: 20 }, (_, i) => 'zz_dummy_' + String(i + 1).padStart(2, '0'));
  const initHasMark = JSON.stringify(init || {}).includes('anthropic/alwaysLoad');
  ev('c_always_load_mark_on_zz_01_to_20_only', JSON.stringify(marked) === JSON.stringify(want) && !initHasMark
    && !NAMED.some((n) => marked.includes(n)), t0, { marked: marked.length, init_has_mark: initHasMark });

  // (d)
  t0 = Date.now();
  const click = tools.find((t) => t.name === 's1_click');
  const vis = click && click._meta && click._meta.ui && click._meta.ui.visibility;
  ev('d_s1_click_app_only', JSON.stringify(vis) === JSON.stringify(['app']), t0, { visibility: vis || null });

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
  const logText = (() => { try { return fs.readFileSync(path.join(scratch, 'session-log.jsonl'), 'utf8'); } catch (_e) { return ''; } })();
  const logged = logText.split('\n').filter(Boolean).some((l) => { try { const o = JSON.parse(l); return o.event === 's1_click' && o.detail && o.detail.event === 'local'; } catch (_e) { return false; } });
  const st2 = objOf(await c1.call('s1_status'));
  ev('j_s1_click_logged_and_counted', textOf(ck) === 'click: received (local)' && logged && !!st2 && st2.card && st2.card.other_count >= 1, t0,
    { logged, other_count: st2 && st2.card ? st2.card.other_count : null });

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
  const em = await c1.call('s1_write', { seam: 'exit_between' }, 10000);
  const code = await Promise.race([c1.exited, sleep(10000).then(() => 'timeout')]);
  const c2 = new Conn(SERVER, env, home);
  await c2.init(uiCaps);
  const before = objOf(await c2.call('s1_status'));
  const res = objOf(await c2.call('s1_write', { resume: true }));
  const after = objOf(await c2.call('s1_status'));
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

  // (n) the plugin probe, always from this kit
  t0 = Date.now();
  const c3 = new Conn(path.join(KIT, 'plugin-probe.cjs'), env, home);
  await c3.init(uiCaps);
  const pList = await c3.request('tools/list', {});
  const pNames = ((pList && pList.result && pList.result.tools) || []).map((t) => t.name).sort();
  const pWhere = objOf(await c3.call('s1_where'));
  await c3.close();
  const pMissing = WHERE_KEYS.filter((k) => !pWhere || !Object.prototype.hasOwnProperty.call(pWhere, k));
  ev('n_plugin_probe_4_tools_and_where_keys', JSON.stringify(pNames) === JSON.stringify(PLUGIN_TOOLS.slice().sort()) && pMissing.length === 0, t0,
    { tools: pNames.length, missing_keys: pMissing });

  // (e) instructions, capability and canary (after every reply is in)
  t0 = Date.now();
  const instrOk = !!init && init.instructions === INSTRUCTIONS && init.instructions.includes(CANARY);
  const capOk = !!(init && init.capabilities && init.capabilities.extensions && init.capabilities.extensions[UI_EXT]);
  const toolText = JSON.stringify(tools.map((t) => [t.name, t.title || '', t.description || '']));
  const canaryInTools = toolText.includes(CANARY);
  const canaryInReplies = REPLIES.some((r) => JSON.stringify(r).includes(CANARY)) || html.includes(CANARY);
  ev('e_instructions_canary_and_ui_capability', instrOk && capOk && !canaryInTools && !canaryInReplies, t0,
    { instructions_ok: instrOk, ui_capability: capOk, canary_in_tools: canaryInTools, canary_in_replies_or_card: canaryInReplies });

  // (f) part 2: privacy over every reply, protocol line, stderr line and log line
  t0 = Date.now();
  let logAll = '';
  try { logAll = fs.readFileSync(path.join(scratch, 'session-log.jsonl'), 'utf8'); } catch (_e) { logAll = ''; }
  const corpus = (TRANSCRIPT.join('\n') + '\n' + logAll).toLowerCase();
  const forbidden = [
    { id: 'home_token', v: HOME_TOKEN },
    { id: 'secret_value', v: SECRET_VALUE },
    { id: 'host_name', v: os.hostname() },
    { id: 'temp_home_path', v: home },
    { id: 'real_home_path', v: os.userInfo().homedir },
    { id: 'user_name', v: os.userInfo().username },
  ].filter((f) => typeof f.v === 'string' && f.v.length >= 3);
  const leaks = forbidden.filter((f) => corpus.includes(f.v.toLowerCase())).map((f) => f.id);
  ev('f2_privacy_no_token_secret_host_user_or_path', leaks.length === 0 && TRANSCRIPT.length > 0 && logAll.length > 0, t0,
    { leaks, lines_checked: TRANSCRIPT.length + logAll.split('\n').filter(Boolean).length });

  // (o)
  t0 = Date.now();
  const sc = staticScan();
  ev('o_static_scan_no_config_or_room_db_or_network', sc.hits.length === 0 && sc.scanned > 0, t0, { files_scanned: sc.scanned, hits: sc.hits });

  const pass = events.length > 0 && events.every((e) => e.status === 'pass');
  const doc = {
    spike: '405-desktop',
    leg: 'local',
    host_hash: hash12(os.hostname()),
    platform: process.platform,
    arch: process.arch,
    node: process.version,
    server: OPTS.server ? 'other' : 'kit',
    pass,
    events,
  };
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
  process.exit(pass ? 0 : 1);
}

main().catch((e) => {
  process.stderr.write('local-leg: failed: ' + String(e && e.code || 'error') + '\n');
  process.exit(1);
});
