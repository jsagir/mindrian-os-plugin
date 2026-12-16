#!/usr/bin/env node
'use strict';
/**
 * tests/helpers/hook-weight-414.cjs (Phase 414 plan 01, design 5.1). Test helper, never shipped.
 *
 * The 414 weight harness. It reuses the exports of scripts/measure-hook-cold-start.cjs (sandbox,
 * env, payloads, spawn, stats) and adds: the RESEARCH 1.4 session model (T1), Stop wait and node
 * child counts on both flag values with and without a room (T4), write wait for a dev-repo file
 * (T5) and a room .md file with and without a held write.lock (T6), voice reminder tokens per
 * 20-turn session (T8), and the shipped line ledger (T2).
 *
 * Usage:
 *   node tests/helpers/hook-weight-414.cjs --selftest
 *   node tests/helpers/hook-weight-414.cjs --measure --out <file> [--n <k>]
 *   node tests/helpers/hook-weight-414.cjs --ledger <base> [--worktree]
 *
 * Sandbox rules are the measure script's: throwaway HOME and rooms home, Brain URL on an
 * unreachable loopback port. Nothing is written into the repo tree except the --out file.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const {
  payloadFor, parseHookCommands, makeSandbox, hookEnv, spawnHook, statsOf, HOOKS_JSON, REPO_ROOT,
} = require('../../scripts/measure-hook-cold-start.cjs');
const { REMINDER_LINE } = require('../../lib/hmi/larry-identity.cjs');

const PRELOAD = path.join(__dirname, 'hook-weight-414-preload.cjs');
const SESSION_ID = payloadFor('Stop', null, null).session_id;
const ROOM_SLUG = 'room-414';
const TOKENS_PER_REMINDER = 75; // ASSUMED, RESEARCH R12
// ASSUMED tool names for the Brain and gate_answer matchers; held fixed before and after.
const BRAIN_TOOL = 'mcp__plugin_mos_mindrian-brain__brain_query';
const GATE_TOOL = 'mcp__plugin_mos_mindrian-os__gate_answer';
const SESSION_EVENTS = [
  ['Stop', 20, null], ['UserPromptSubmit', 20, null], ['SessionStart', 1, 'startup'], ['SessionStart', 0.5, 'compact'],
  ['PreCompact', 0.5, null], ['PostCompact', 0.5, null], ['SubagentStop', 2, null], ['TaskCompleted', 2, null],
  ['FileChanged', 2, null], ['SessionEnd', 1, null],
];
const TOOL_CALLS = [['Write', 8], ['Edit', 7], ['Grep', 8], ['Glob', 7], [BRAIN_TOOL, 4], ['WebSearch', 4], [GATE_TOOL, 1], ['AskUserQuestion', 1]];

function matches(matcher, name) {
  if (matcher === null || matcher === '' || matcher === '*') return true;
  try { return new RegExp('^(?:' + matcher + ')$').test(name); } catch (_) { return false; }
}

function loadAvg() {
  try { return Number(fs.readFileSync('/proc/loadavg', 'utf8').split(/\s+/)[0]); } catch (_) { return null; }
}

function gitOut(args) {
  const r = spawnSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ' failed: ' + (r.stderr || '').trim());
  return r.stdout;
}

// ---------- T1: top-level hook processes per session (the RESEARCH 1.4 model) ----------

function measureT1(entries) {
  const perEvent = {};
  for (const e of entries) perEvent[e.event] = perEvent[e.event] || { firings: 0, processes: 0 };
  for (const [ev, firings, source] of SESSION_EVENTS) {
    const hit = entries.filter((e) => e.event === ev && (source === null || matches(e.matcher, source)));
    const slot = perEvent[ev] || (perEvent[ev] = { firings: 0, processes: 0 });
    slot.firings += firings;
    slot.processes += firings * hit.length;
  }
  const byTool = {};
  for (const [tool, calls] of TOOL_CALLS) {
    let per = 0;
    for (const ev of ['PreToolUse', 'PostToolUse']) {
      const hit = entries.filter((e) => e.event === ev && matches(e.matcher, tool)).length;
      per += hit;
      perEvent[ev].firings += calls;
      perEvent[ev].processes += calls * hit;
    }
    byTool[tool] = { calls, processes_per_call: per, processes: calls * per };
  }
  const total = Object.values(perEvent).reduce((s, x) => s + x.processes, 0);
  return { per_event: perEvent, by_tool: byTool, total, tool_names_assumed: { brain: BRAIN_TOOL, gate_answer: GATE_TOOL }, census_reference: 297 };
}

// ---------- room fixture, process reaping ----------

function buildRoom(sb) {
  const dir = path.join(sb.roomsHome, ROOM_SLUG);
  const section = path.join(dir, 'problem-definition');
  fs.mkdirSync(section, { recursive: true });
  fs.writeFileSync(path.join(dir, '.room-root'), '');
  fs.writeFileSync(path.join(dir, 'STATE.md'), '# room-414\n\nSynthetic fixture room for the 414 weight harness.\n');
  fs.mkdirSync(path.join(sb.roomsHome, '.rooms', 'sessions'), { recursive: true });
  fs.writeFileSync(path.join(sb.roomsHome, '.rooms', 'registry.json'),
    JSON.stringify({ active: ROOM_SLUG, rooms: { [ROOM_SLUG]: { path: ROOM_SLUG } } }, null, 2));
  fs.writeFileSync(path.join(sb.roomsHome, '.rooms', 'sessions', SESSION_ID + '.json'),
    JSON.stringify({ bound: [ROOM_SLUG], primary: ROOM_SLUG, sticky: false, updated: new Date().toISOString() }));
  const r = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts', 'memory-lifecycle.cjs'), 'session-start', dir],
    { cwd: dir, env: hookEnv(sb, REPO_ROOT), encoding: 'utf8', timeout: 15000 });
  const turns = [['user', 'Where should the pilot start?'], ['assistant', 'Start with the smallest test.'],
    ['user', 'Which test is smallest?'], ['assistant', 'The one with one customer.']];
  fs.writeFileSync(sb.transcript, turns.map(([type, text]) => JSON.stringify(type === 'user'
    ? { type, message: { content: text } } : { type, message: { content: [{ type: 'text', text }] } })).join('\n') + '\n');
  const probe = path.join(section, 'probe.md');
  fs.writeFileSync(probe, '---\ntitle: probe\n---\n\n# probe\n\nSynthetic section note.\n');
  return { dir, section, probe, session_start_status: r.status, room_db: fs.existsSync(path.join(dir, '.mindrian', 'room.db')) };
}

function killPid(pid) { try { process.kill(pid, 'SIGKILL'); return true; } catch (_) { return false; } }

function killDaemon(sb) {
  const pf = path.join(sb.roomsHome, '.rooms', 'daemon', 'mcp-daemon.json');
  let killed = 0;
  try { const rec = JSON.parse(fs.readFileSync(pf, 'utf8')); if (Number.isInteger(rec.pid) && killPid(rec.pid)) killed = 1; } catch (_) { /* no daemon */ }
  try { fs.unlinkSync(pf); } catch (_) { /* gone */ }
  return killed;
}

// Kill every live process that carries the sandbox root in its environ or command line.
function reap(sb, logs) {
  let killed = killDaemon(sb);
  const pids = new Set();
  for (const f of logs) {
    try { for (const l of fs.readFileSync(f, 'utf8').split('\n')) if (l) pids.add(Number(l.split(' ')[0])); } catch (_) { /* none */ }
  }
  const pg = spawnSync('pgrep', ['-f', sb.root], { encoding: 'utf8' });
  for (const l of (pg.stdout || '').split('\n')) if (l.trim()) pids.add(Number(l.trim()));
  for (const pid of pids) {
    if (!Number.isInteger(pid) || pid === process.pid) continue;
    let env = '';
    try { env = fs.readFileSync('/proc/' + pid + '/environ', 'utf8') + fs.readFileSync('/proc/' + pid + '/cmdline', 'utf8'); } catch (_) { continue; }
    if (env.includes(sb.root) && killPid(pid)) killed += 1;
  }
  const left = spawnSync('pgrep', ['-f', sb.root], { encoding: 'utf8' });
  return { killed, leftover: (left.stdout || '').split('\n').filter((x) => x.trim()).length };
}

function lineCount(f) {
  try { return fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).length; } catch (_) { return 0; }
}

// One firing: every entry in parallel; wait = max exit time of the sync entries.
async function fire(entries, ctx, env) {
  const rs = await Promise.all(entries.map((e) => spawnHook(e, ctx, REPO_ROOT, env)));
  let wait = 0;
  rs.forEach((r, i) => { if (!entries[i].async) wait = Math.max(wait, r.ms); });
  return { wait, timedOut: rs.some((r) => r.timedOut) };
}

// ---------- T4: Stop wait and node children ----------

async function stopLeg(entries, flag, withRoom, n) {
  const sb = makeSandbox('hw414-');
  const logs = [];
  try {
    const room = withRoom ? buildRoom(sb) : null;
    const ctx = room ? Object.assign({}, sb, { cwd: room.dir }) : sb;
    const stops = entries.filter((e) => e.event === 'Stop');
    const waits = [];
    const kids = [];
    let timeouts = 0;
    for (let i = 0; i < n; i += 1) {
      const log = path.join(sb.tmp, 'exec-' + i + '.log');
      logs.push(log);
      const env = { NODE_OPTIONS: '--require ' + PRELOAD, MOS_414_EXEC_LOG: log };
      if (flag) env.MINDRIAN_MCP_FIRST = flag;
      const r = await fire(stops, ctx, env);
      if (r.timedOut) timeouts += 1;
      if (flag === 'cli') killDaemon(sb);
      waits.push(r.wait);
      kids.push(lineCount(log));
    }
    const k = statsOf(kids);
    return Object.assign({ flag: flag || 'unset', room: withRoom, n, wait: statsOf(waits), node_children_p50: k.p50_ms, node_children_max: k.max_ms, timeouts },
      room ? { room_fixture: { session_start_status: room.session_start_status, room_db: room.room_db } } : {}, { reap: reap(sb, logs) });
  } finally {
    sb.cleanup();
  }
}

// ---------- T5 and T6: PostToolUse write wait ----------

function writeEntries(entries) {
  return entries.filter((e) => e.event === 'PostToolUse' && matches(e.matcher, 'Write'));
}

async function writeLeg(entries, ctx, n, sb) {
  const waits = [];
  const logs = [];
  let timeouts = 0;
  for (let i = 0; i < n; i += 1) {
    const log = path.join(sb.tmp, 'wexec-' + crypto.randomUUID() + '.log');
    logs.push(log);
    const r = await fire(entries, ctx, { NODE_OPTIONS: '--require ' + PRELOAD, MOS_414_EXEC_LOG: log });
    if (r.timedOut) timeouts += 1;
    waits.push(r.wait);
  }
  return { n, entries: entries.length, wait: statsOf(waits), timeouts, logs };
}

async function measureT5(entries, n) {
  const sb = makeSandbox('hw414-');
  try {
    const dev = path.join(sb.root, 'dev', 'src');
    fs.mkdirSync(dev, { recursive: true });
    fs.writeFileSync(path.join(dev, 'probe.md'), '# probe\n');
    const r = await writeLeg(writeEntries(entries), Object.assign({}, sb, { cwd: dev }), n, sb);
    return { n: r.n, entries: r.entries, p50_ms: r.wait.p50_ms, p95_ms: r.wait.p95_ms, max_ms: r.wait.max_ms, timeouts: r.timeouts, reap: reap(sb, r.logs) };
  } finally {
    sb.cleanup();
  }
}

async function measureT6(entries, n) {
  const sb = makeSandbox('hw414-');
  try {
    const room = buildRoom(sb);
    const ctx = Object.assign({}, sb, { cwd: room.section });
    const free = await writeLeg(writeEntries(entries), ctx, n, sb);
    const lockDir = path.join(room.dir, '.mindrian');
    fs.mkdirSync(lockDir, { recursive: true });
    const lockPath = path.join(lockDir, 'write.lock');
    // A live record in the write-lock.cjs owner-token format; the harness pid keeps it alive.
    const rec = { pid: process.pid, token: crypto.randomUUID(), host: os.hostname(), timestamp: Date.now(), schema: 'owner-token' };
    fs.writeFileSync(lockPath, JSON.stringify(rec));
    let held;
    try { held = await writeLeg(writeEntries(entries), ctx, n, sb); } finally { try { fs.unlinkSync(lockPath); } catch (_) { /* gone */ } }
    return {
      n, entries: free.entries, p50_ms: free.wait.p50_ms, p95_ms: free.wait.p95_ms, max_ms: free.wait.max_ms, timeouts: free.timeouts,
      held_lock: { p50_ms: held.wait.p50_ms, p95_ms: held.wait.p95_ms, max_ms: held.wait.max_ms, timeouts: held.timeouts,
        note: 'a firing killed at its declared timeout plus 1 s grace counts as a timeout; its wait is the kill time' },
      reap: reap(sb, free.logs.concat(held.logs)),
    };
  } finally {
    sb.cleanup();
  }
}

// ---------- T8: voice reminder tokens per 20-turn session ----------

// label: each leg runs as its own session, so the 414-05 prompt count (nc) of one leg never carries into the next.
function reminderLeg(sb, cwd, turns, label) {
  let count = 0;
  const notes = {};
  for (let i = 0; i < turns; i += 1) {
    const base = payloadFor('UserPromptSubmit', Object.assign({}, sb, { cwd }), null);
    const payload = Object.assign(base, { prompt: 'Help me think about the next step', session_id: base.session_id + '-t8-' + label });
    const r = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts', 'userprompt-dispatch.cjs')],
      { cwd, env: hookEnv(sb, REPO_ROOT), input: JSON.stringify(payload), encoding: 'utf8', timeout: 4000, maxBuffer: 16 * 1024 * 1024 });
    let ctxText = '';
    try { const j = JSON.parse(r.stdout || '{}'); ctxText = (j.hookSpecificOutput && j.hookSpecificOutput.additionalContext) || ''; } catch (_) { ctxText = ''; }
    count += ctxText.split(REMINDER_LINE).length - 1;
    for (const l of (r.stderr || '').split('\n')) {
      const m = l.match(/^\[userprompt-dispatch\] (\S+)/);
      if (m) notes[m[1]] = (notes[m[1]] || 0) + 1;
    }
  }
  return { turns, count, tokens: count * TOKENS_PER_REMINDER, dispatch_notes: notes };
}

function measureT8(turns) {
  const sb = makeSandbox('hw414-');
  try {
    const noRoom = reminderLeg(sb, sb.cwd, turns, 'noroom');
    const room = buildRoom(sb);
    const withRoom = reminderLeg(sb, room.dir, turns, 'room');
    return { tokens_per_line_assumed: TOKENS_PER_REMINDER, no_room: noRoom, room: withRoom, reap: reap(sb, []) };
  } finally {
    sb.cleanup();
  }
}

async function measureCoordinator(entries, n) {
  const coord = entries.find((e) => /sessionstart-coordinator/.test(e.command));
  if (!coord) return null;
  const sb = makeSandbox('hw414-');
  try {
    const ms = [];
    for (let i = 0; i < n; i += 1) ms.push((await spawnHook(coord, sb, REPO_ROOT)).ms);
    return { n, p50_ms: statsOf(ms).p50_ms, note: 'information only, not a target' };
  } finally {
    reap(sb, []);
    sb.cleanup();
  }
}

async function measure(n, selftest) {
  const entries = parseHookCommands(HOOKS_JSON);
  const treeBefore = gitOut(['status', '--short']);
  const report = {
    base_commit: gitOut(['rev-parse', 'HEAD']).trim(), started_at: new Date().toISOString(), node: process.version,
    cores: os.cpus().length, load_1m: { start: loadAvg(), end: null }, idle: false, n,
  };
  report.T1 = measureT1(entries);
  report.T4 = { legs: [] };
  for (const flag of [null, 'cli']) for (const withRoom of [false, true]) report.T4.legs.push(await stopLeg(entries, flag, withRoom, n));
  report.T5 = await measureT5(entries, selftest ? 1 : 20);
  report.T6 = await measureT6(entries, selftest ? 1 : 20);
  report.T8 = measureT8(selftest ? 2 : 20);
  report.info_coordinator = await measureCoordinator(entries, selftest ? 1 : 10);
  report.load_1m.end = loadAvg();
  report.idle = report.load_1m.start !== null && report.load_1m.start <= 1.0 && report.load_1m.end <= 1.0;
  report.finished_at = new Date().toISOString();
  const treeAfter = gitOut(['status', '--short']);
  report.tree_unchanged = treeBefore === treeAfter;
  return report;
}

// ---------- T2: the shipped line ledger ----------

function isTestPath(p) { return /^(tests|test)\//.test(p) || /\.test\.cjs$/.test(p); }

function ledger(base, worktree) {
  const out = gitOut(worktree ? ['diff', '--numstat', '--no-renames', base] : ['diff', '--numstat', '--no-renames', base, 'HEAD']);
  const rows = out.split('\n').filter(Boolean).map((l) => {
    const [a, d, p] = l.split('\t');
    return { path: p, added: a === '-' ? 0 : Number(a), deleted: d === '-' ? 0 : Number(d) };
  });
  if (worktree) {
    for (const p of gitOut(['ls-files', '--others', '--exclude-standard']).split('\n').filter(Boolean)) {
      let n = 0;
      try { n = fs.readFileSync(path.join(REPO_ROOT, p), 'utf8').split('\n').filter((x, i, arr) => i < arr.length - 1 || x).length; } catch (_) { n = 0; }
      rows.push({ path: p, added: n, deleted: 0 });
    }
  }
  const pack = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const packed = new Set();
  try { for (const f of JSON.parse(pack.stdout)[0].files) packed.add(f.path); } catch (_) { throw new Error('npm pack --dry-run failed'); }
  const res = { base, worktree: !!worktree, shipped_added: 0, shipped_deleted: 0, net: 0, tests_added: 0, tests_deleted: 0, files: [] };
  for (const r of rows) {
    const gone = !fs.existsSync(path.join(REPO_ROOT, r.path));
    const test = isTestPath(r.path);
    const shipped = !test && (packed.has(r.path) || (gone && /^(hooks|lib|scripts|data)\//.test(r.path)));
    if (shipped) { res.shipped_added += r.added; res.shipped_deleted += r.deleted; }
    if (test) { res.tests_added += r.added; res.tests_deleted += r.deleted; }
    res.files.push(Object.assign(r, { shipped }));
  }
  res.net = res.shipped_added - res.shipped_deleted;
  return res;
}

// ---------- CLI (switch-case router) ----------

async function main(argv) {
  const o = { mode: null, out: null, n: 10, base: null, worktree: false };
  for (let i = 0; i < argv.length; i += 1) {
    switch (argv[i]) {
      case '--selftest': o.mode = 'selftest'; break;
      case '--measure': o.mode = 'measure'; break;
      case '--ledger': o.mode = 'ledger'; o.base = argv[++i]; break;
      case '--worktree': o.worktree = true; break;
      case '--out': o.out = argv[++i]; break;
      case '--n': o.n = parseInt(argv[++i], 10); break;
      default: process.stderr.write('unknown argument: ' + argv[i] + '\n'); return 2;
    }
  }
  switch (o.mode) {
    case 'selftest':
      process.stdout.write(JSON.stringify(await measure(1, true), null, 2) + '\n');
      return 0;
    case 'measure': {
      if (!o.out || !Number.isInteger(o.n) || o.n < 1) { process.stderr.write('--measure needs --out <file> and a positive --n\n'); return 2; }
      const r = await measure(o.n, false);
      fs.mkdirSync(path.dirname(path.resolve(o.out)), { recursive: true });
      fs.writeFileSync(path.resolve(o.out), JSON.stringify(r, null, 2) + '\n');
      process.stdout.write('wrote ' + o.out + ' idle=' + r.idle + ' T1=' + r.T1.total + '\n');
      return 0;
    }
    case 'ledger':
      if (!o.base) { process.stderr.write('--ledger needs a base commit\n'); return 2; }
      process.stdout.write(JSON.stringify(ledger(o.base, o.worktree), null, 2) + '\n');
      return 0;
    default:
      process.stderr.write('usage: hook-weight-414.cjs --selftest | --measure --out <file> [--n <k>] | --ledger <base> [--worktree]\n');
      return 2;
  }
}

if (require.main === module) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { process.stderr.write(String((e && e.stack) || e) + '\n'); process.exit(1); });
}

module.exports = { measureT1, measureT8, ledger, buildRoom, matches, SESSION_ID, ROOM_SLUG };
