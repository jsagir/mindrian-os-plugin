#!/usr/bin/env node
'use strict';

/*
 * Spike 012 (Phase 367 S1): the s1-probe MCP server.
 *
 * A hand-written stdio MCP server (no SDK, newline-delimited JSON-RPC 2.0),
 * the same pattern as .planning/spikes/011-.../env-probe-server.cjs.
 *
 * Tools:
 *   s1_spawn {room?: string}
 *     mode 'runner'   when S1_PLUGIN_ROOT/scripts/graph-catchup.cjs exists AND
 *                     room names an existing folder that holds .room-root and
 *                     .mindrian/room.db. Child: graph-catchup.cjs --cwd room
 *                     --room room --trigger mcp_call --hold-ms 5000.
 *     mode 'stand_in' else. Child: stand-in-child.cjs
 *                     <scratch>/.mindrian/graph-catchup.json 5000, where
 *                     scratch = ~/.mindrian/spike-367-s1/room. The old scratch
 *                     status file is removed first, so a stale file cannot pass.
 *     Both modes use exactly the design 5.3 spawn rule: process.execPath,
 *     env process.env, detached true, stdio 'ignore', windowsHide true,
 *     child.on('error', noop), child.unref(). The reply returns at once:
 *     {pid, mode, status_file, spawned_at}.
 *   s1_status {room?: string}
 *     The status file content of that room (or of the scratch room), or 'absent'.
 *
 * The kit never creates or opens a room.db and requires no lib/core module.
 * stdout carries JSON-RPC lines only. No network, no Brain (Canon Part 8).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const KIT = __dirname;
const STAND_IN = path.join(KIT, 'stand-in-child.cjs');
const HOLD_MS = 5000;

function scratchRoom() {
  return path.join(os.homedir(), '.mindrian', 'spike-367-s1', 'room');
}

function statusFileOf(room) {
  return path.join(room, '.mindrian', 'graph-catchup.json');
}

function isFile(p) {
  try { return fs.statSync(p).isFile(); } catch (_e) { return false; }
}

function isTestRoom(room) {
  return typeof room === 'string' && room.length > 0 && path.isAbsolute(room)
    && isFile(path.join(room, '.room-root')) && isFile(path.join(room, '.mindrian', 'room.db'));
}

function runnerPath() {
  const root = process.env.S1_PLUGIN_ROOT;
  if (typeof root !== 'string' || root.length === 0) return null;
  const p = path.join(root, 'scripts', 'graph-catchup.cjs');
  return isFile(p) ? p : null;
}

// The design 5.3 spawn rule. Nothing else.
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

function s1Spawn(args) {
  const room = args && typeof args.room === 'string' ? args.room : null;
  const runner = runnerPath();
  const spawnedAt = new Date().toISOString();
  if (runner && isTestRoom(room)) {
    const child = spawnDetached([runner, '--cwd', room, '--room', room, '--trigger', 'mcp_call', '--hold-ms', String(HOLD_MS)]);
    return { pid: child.pid || null, mode: 'runner', status_file: statusFileOf(room), spawned_at: spawnedAt };
  }
  const scratch = scratchRoom();
  const file = statusFileOf(scratch);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  try { fs.unlinkSync(file); } catch (_e) { /* absent is fine */ }
  const child = spawnDetached([STAND_IN, file, String(HOLD_MS)]);
  const why = !runner ? 'S1_PLUGIN_ROOT unset or holds no scripts/graph-catchup.cjs'
    : 'room argument is not an existing test room with .room-root and .mindrian/room.db';
  return { pid: child.pid || null, mode: 'stand_in', status_file: file, spawned_at: spawnedAt, why_stand_in: why };
}

function s1Status(args) {
  const room = args && typeof args.room === 'string' && args.room.length > 0 ? args.room : scratchRoom();
  const file = statusFileOf(room);
  try { return { status_file: file, content: JSON.parse(fs.readFileSync(file, 'utf8')), read_at: new Date().toISOString() }; } catch (_e) { return { status_file: file, content: 'absent', read_at: new Date().toISOString() }; }
}

const TOOLS = [
  {
    name: 's1_spawn',
    description: 'Spike S1 probe. Spawns a detached child (the catch-up runner or a stand-in) with the design 5.3 spawn rule and returns at once with {pid, mode, status_file, spawned_at}.',
    inputSchema: { type: 'object', properties: { room: { type: 'string', description: 'Optional absolute path of a test room (runner mode only).' } }, additionalProperties: false },
  },
  {
    name: 's1_status',
    description: 'Spike S1 probe. Returns the status file content of the spawned child, or absent.',
    inputSchema: { type: 'object', properties: { room: { type: 'string', description: 'Optional absolute path of the test room used with s1_spawn.' } }, additionalProperties: false },
  },
];

function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }
function reply(id, result) { send({ jsonrpc: '2.0', id: id, result: result }); }
function error(id, code, message) { send({ jsonrpc: '2.0', id: id, error: { code: code, message: message } }); }
function text(obj) { return { content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }] }; }

function handle(msg) {
  if (!msg || typeof msg !== 'object') return;
  const hasId = Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== null;
  switch (msg.method) {
    case 'initialize': {
      const pv = msg.params && typeof msg.params.protocolVersion === 'string' ? msg.params.protocolVersion : '2025-06-18';
      if (hasId) reply(msg.id, { protocolVersion: pv, capabilities: { tools: {} }, serverInfo: { name: 's1-probe', version: '0.0.1' } });
      return;
    }
    case 'notifications/initialized':
      return;
    case 'ping':
      if (hasId) reply(msg.id, {});
      return;
    case 'tools/list':
      if (hasId) reply(msg.id, { tools: TOOLS });
      return;
    case 'tools/call': {
      if (!hasId) return;
      const name = msg.params && msg.params.name;
      const args = (msg.params && msg.params.arguments) || {};
      try {
        if (name === 's1_spawn') return reply(msg.id, text(s1Spawn(args)));
        if (name === 's1_status') return reply(msg.id, text(s1Status(args)));
        return error(msg.id, -32602, 'unknown tool: ' + String(name));
      } catch (e) {
        return reply(msg.id, Object.assign(text({ error: String(e && e.message || e).slice(0, 200) }), { isError: true }));
      }
    }
    default:
      if (hasId) error(msg.id, -32601, 'Method not found');
  }
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buf += chunk;
  let nl;
  while ((nl = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch (_e) { error(null, -32700, 'Parse error'); continue; }
    try { handle(msg); } catch (_e) { if (msg && msg.id != null) error(msg.id, -32603, 'Internal error'); }
  }
});
process.stdin.on('end', () => { process.exit(0); });
