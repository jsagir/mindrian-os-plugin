#!/usr/bin/env node
'use strict';

/*
 * Spike 011 (Phase 367 S0): PostToolUse capture hook.
 *
 * Reads all of stdin and writes one capture file
 *   <dir>/<ISO time with ms, colons replaced by dashes>-<pid>.json
 * with mode 0600. dir is env S0_CAPTURE_DIR or ~/.mindrian/spike-367-s0/captures
 * (created 0700, recursive).
 *
 * File body: {stdin, env_session_id, process_cwd, argv}.
 * Writes nothing to stdout or stderr. Exits 0 in every case.
 * No network, no Brain (Canon Part 8). Zero npm deps.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function captureDir() {
  const env = process.env.S0_CAPTURE_DIR;
  if (typeof env === 'string' && env.length > 0) return env;
  return path.join(os.homedir(), '.mindrian', 'spike-367-s0', 'captures');
}

function writeCapture(raw) {
  try {
    const dir = captureDir();
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    let parsed;
    try { parsed = JSON.parse(raw); } catch (_e) { parsed = raw; }
    const body = {
      stdin: parsed,
      env_session_id: process.env.CLAUDE_CODE_SESSION_ID || null,
      process_cwd: process.cwd(),
      argv: process.argv.slice(2),
    };
    const stamp = new Date().toISOString().replace(/:/g, '-');
    const file = path.join(dir, stamp + '-' + process.pid + '.json');
    fs.writeFileSync(file, JSON.stringify(body, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    try { fs.chmodSync(file, 0o600); } catch (_e) { /* umask guard; ignore */ }
  } catch (_e) {
    /* silent by design */
  }
}

try {
  const chunks = [];
  process.stdin.on('data', (c) => { chunks.push(c); });
  process.stdin.on('error', () => { writeCapture(''); process.exit(0); });
  process.stdin.on('end', () => {
    writeCapture(Buffer.concat(chunks).toString('utf8'));
    process.exit(0);
  });
} catch (_e) {
  process.exit(0);
}
