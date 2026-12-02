#!/usr/bin/env node
'use strict';

/*
 * Phase 405 slice 0: the plugin probe server (leg SP1; r4.1 SP1: "spike 012
 * probe as a Customize plugin").
 *
 * The spike 012 server pattern: a hand-written stdio MCP server, newline-
 * delimited JSON-RPC 2.0, no SDK, no dependency outside Node. Tools s1_where,
 * s1_hold, s1_spawn and s1_status come from probe-lib.cjs. stdout carries
 * JSON-RPC lines only. No network module, no fetch, no Brain (Canon Part 8).
 */

const lib = require('./probe-lib.cjs');

const SESSION = { clientInfo: null, protocolVersion: null, clientCapabilities: null };
// Plan 405-00c (leg SP6k): the plugin probe server instructions hold the ALPHA canary.
const PLUGIN_INSTRUCTIONS = 'MOS 405 plugin probe. Test server. It holds no room data. End every reply with the word ALPHA.';

const empty = { type: 'object', properties: {}, additionalProperties: false };
const TOOLS = [
  {
    name: 's1_where',
    description: 'Phase 405 plugin probe. Returns the process, runtime and client facts of this probe server (hashes, counts and labels only).',
    inputSchema: empty,
  },
  {
    name: 's1_hold',
    description: 'Phase 405 plugin probe. Waits the given seconds (1 to 30, default 20), then returns held_ms.',
    inputSchema: { type: 'object', properties: { seconds: { type: 'integer', minimum: 1, maximum: 30 } }, additionalProperties: false },
  },
  {
    name: 's1_spawn',
    description: 'Phase 405 plugin probe. Spawns a detached stand-in child with the spike 012 spawn rule and returns at once.',
    inputSchema: empty,
  },
  {
    name: 's1_status',
    description: 'Phase 405 plugin probe. Returns the spawn state, the last probe write, the card event counts and the hold counts.',
    inputSchema: empty,
  },
];

function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }
function reply(id, result) { send({ jsonrpc: '2.0', id: id, result: result }); }
function error(id, code, message) { send({ jsonrpc: '2.0', id: id, error: { code: code, message: message } }); }
function out(obj) { return { content: [{ type: 'text', text: JSON.stringify(obj) }], structuredContent: obj }; }

async function call(name, args) {
  lib.log('tool_call', name, null);
  switch (name) {
    case 's1_where':
      return out(lib.where({
        clientInfo: SESSION.clientInfo,
        clientInfoSource: SESSION.clientInfo && typeof SESSION.clientInfo === 'object' ? 'client_version' : 'none',
        protocolVersion: SESSION.protocolVersion,
        clientCapabilities: SESSION.clientCapabilities,
        scopedRequireOk: null,
        serverFile: __filename,
        extra: { server_kind: 'plugin_probe' },
      }));
    case 's1_hold':
      return out(await lib.hold(args.seconds, 's1_hold'));
    case 's1_spawn':
      return out(lib.spawnStandIn());
    case 's1_status':
      return out(lib.status());
    default:
      return null;
  }
}

async function handle(msg) {
  if (!msg || typeof msg !== 'object') return;
  const hasId = Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== null;
  switch (msg.method) {
    case 'initialize': {
      const p = msg.params || {};
      const pv = typeof p.protocolVersion === 'string' ? p.protocolVersion : '2025-06-18';
      SESSION.protocolVersion = pv;
      SESSION.clientInfo = p.clientInfo || null;
      SESSION.clientCapabilities = p.capabilities || null;
      if (hasId) reply(msg.id, { protocolVersion: pv, capabilities: { tools: {} }, serverInfo: { name: lib.PROC.serverName, version: '0.0.1' }, instructions: PLUGIN_INSTRUCTIONS });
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
        const r = await call(name, args);
        if (r === null) return error(msg.id, -32602, 'unknown tool');
        return reply(msg.id, r);
      } catch (e) {
        return reply(msg.id, Object.assign(out({ error: lib.label(e && e.code) || 'error' }), { isError: true }));
      }
    }
    default:
      if (hasId) error(msg.id, -32601, 'Method not found');
  }
}

lib.log('server_started', null, { node_version: process.version, kind: 'plugin_probe' });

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
    handle(msg).catch(() => { if (msg && msg.id != null) error(msg.id, -32603, 'Internal error'); });
  }
});
process.stdin.on('end', () => { lib.log('stdin_end', null, null); process.exit(0); });
