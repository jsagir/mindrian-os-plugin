#!/usr/bin/env node
'use strict';

/*
 * Spike 011 (Phase 367 S0): env probe MCP server.
 *
 * A hand-written stdio MCP server, no SDK: newline-delimited JSON-RPC 2.0.
 * Methods: initialize, notifications/initialized (no reply), tools/list
 * (one tool s0_ping), tools/call s0_ping (text "ok"). Unknown methods with
 * an id get JSON-RPC error -32601; unknown notifications get no reply.
 *
 * On initialize it writes <capture dir>/mcp-env-<pid>.json (0600) with
 * {env_session_id, started_at}. The capture dir is env S0_CAPTURE_DIR or
 * ~/.mindrian/spike-367-s0/captures.
 *
 * stdout carries JSON-RPC lines only. No network, no Brain (Canon Part 8).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const STARTED_AT = new Date().toISOString();

function captureDir() {
  const env = process.env.S0_CAPTURE_DIR;
  if (typeof env === 'string' && env.length > 0) return env;
  return path.join(os.homedir(), '.mindrian', 'spike-367-s0', 'captures');
}

function writeEnvFile() {
  try {
    const dir = captureDir();
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    const file = path.join(dir, 'mcp-env-' + process.pid + '.json');
    const body = { env_session_id: process.env.CLAUDE_CODE_SESSION_ID || null, started_at: STARTED_AT };
    fs.writeFileSync(file, JSON.stringify(body, null, 2) + '\n', { mode: 0o600 });
    try { fs.chmodSync(file, 0o600); } catch (_e) { /* ignore */ }
  } catch (_e) {
    /* the probe must keep answering even when the file write fails */
  }
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function reply(id, result) { send({ jsonrpc: '2.0', id: id, result: result }); }
function error(id, code, message) { send({ jsonrpc: '2.0', id: id, error: { code: code, message: message } }); }

function handle(msg) {
  if (!msg || typeof msg !== 'object') return;
  const hasId = Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== null;
  const method = msg.method;
  switch (method) {
    case 'initialize': {
      writeEnvFile();
      const pv = msg.params && typeof msg.params.protocolVersion === 'string' ? msg.params.protocolVersion : '2025-06-18';
      if (hasId) {
        reply(msg.id, {
          protocolVersion: pv,
          capabilities: { tools: {} },
          serverInfo: { name: 's0-env-probe', version: '0.0.1' },
        });
      }
      return;
    }
    case 'notifications/initialized':
      return;
    case 'tools/list':
      if (hasId) {
        reply(msg.id, {
          tools: [{
            name: 's0_ping',
            description: 'Spike S0 probe. Returns ok.',
            inputSchema: { type: 'object', properties: {}, additionalProperties: false },
          }],
        });
      }
      return;
    case 'tools/call': {
      if (!hasId) return;
      const name = msg.params && msg.params.name;
      if (name === 's0_ping') {
        reply(msg.id, { content: [{ type: 'text', text: 'ok' }] });
      } else {
        error(msg.id, -32602, 'unknown tool: ' + String(name));
      }
      return;
    }
    case 'ping':
      if (hasId) reply(msg.id, {});
      return;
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
