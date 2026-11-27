#!/usr/bin/env node
'use strict';

/*
 * Phase 405 slice 0: the hook mark of the probe plugin and of the Code tab
 * project (legs SP5b, SP1b).
 *
 *   node mark.cjs <event> <source>
 *
 * Appends one line {ts, event, source, host_hash, entrypoint,
 * session_id_present, plugin_root_set} to hook-fired.jsonl in the scratch
 * folder and prints one line: MOS405 hook fired: <event> <source> host=<hash>.
 *
 * Privacy rule: only labels, booleans, times and sha256 prefixes. Never a
 * path, a user name, a host name or an env value (the entrypoint value is the
 * one named exception, under the label rule). No dependency outside Node. No
 * network module. It never fails the hook: exit 0 always.
 *
 * Hash recipe: sha256 of the lowercase string, first 12 hex characters.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

const LABEL_RE = /^[A-Za-z0-9_-]{1,32}$/;

function hash12(s) {
  return crypto.createHash('sha256').update(String(s).toLowerCase()).digest('hex').slice(0, 12);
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

function main() {
  const event = label(process.argv[2]) || 'none';
  const source = label(process.argv[3]) || 'none';
  let hostHash = 'none';
  try { hostHash = hash12(os.hostname()); } catch (_e) { hostHash = 'none'; }
  const sid = process.env.CLAUDE_CODE_SESSION_ID;
  const root = process.env.CLAUDE_PLUGIN_ROOT;
  const line = {
    ts: new Date().toISOString(),
    event,
    source,
    host_hash: hostHash,
    entrypoint: label(process.env.CLAUDE_CODE_ENTRYPOINT),
    session_id_present: typeof sid === 'string' && sid.length > 0,
    plugin_root_set: typeof root === 'string' && root.length > 0,
  };
  try {
    const dir = scratchDir();
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, 'hook-fired.jsonl'), JSON.stringify(line) + '\n');
  } catch (_e) { /* never fail the hook */ }
  try { process.stdout.write('MOS405 hook fired: ' + event + ' ' + source + ' host=' + hostHash + '\n'); } catch (_e) { /* ignore */ }
}

try { main(); } catch (_e) { /* never fail the hook */ }
process.exitCode = 0;
