#!/usr/bin/env node
'use strict';

/*
 * Spike 011 (Phase 367 S0): make the scratch Claude Code project.
 *
 * Creates ~/.mindrian/spike-367-s0/project/ with:
 *   .claude/settings.json  two PostToolUse groups (matcher "AskUserQuestion"
 *                          and matcher "mcp__.*gate_render"), each running
 *                          node "<abs capture-hook.cjs>" with timeout 3.
 *   .mcp.json              the env probe server "s0-env-probe".
 * Also creates the captures folder (0700).
 *
 * Refuses to overwrite an existing project unless --force is given.
 * Writes nothing outside ~/.mindrian/spike-367-s0/. Edits no user-level config.
 * Prints the project path on stdout.
 *
 * Env S0_BASE_DIR overrides ~/.mindrian/spike-367-s0 (self-test only).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const KIT = __dirname;
const HOOK = path.join(KIT, 'capture-hook.cjs');
const SERVER = path.join(KIT, 'env-probe-server.cjs');

function main(argv) {
  const force = argv.includes('--force');
  const base = process.env.S0_BASE_DIR || path.join(os.homedir(), '.mindrian', 'spike-367-s0');
  const project = path.join(base, 'project');
  const captures = path.join(base, 'captures');

  if (fs.existsSync(project) && !force) {
    process.stderr.write('make-project: ' + project + ' exists. Re-run with --force to overwrite.\n');
    return 2;
  }

  fs.mkdirSync(path.join(project, '.claude'), { recursive: true, mode: 0o700 });
  fs.mkdirSync(captures, { recursive: true, mode: 0o700 });
  try { fs.chmodSync(captures, 0o700); } catch (_e) { /* ignore */ }

  const hookCmd = 'node ' + JSON.stringify(HOOK);
  const settings = {
    hooks: {
      PostToolUse: [
        { matcher: 'AskUserQuestion', hooks: [{ type: 'command', command: hookCmd, timeout: 3 }] },
        { matcher: 'mcp__.*gate_render', hooks: [{ type: 'command', command: hookCmd, timeout: 3 }] },
      ],
    },
  };
  const mcp = {
    mcpServers: {
      's0-env-probe': { type: 'stdio', command: process.execPath, args: [SERVER] },
    },
  };

  fs.writeFileSync(path.join(project, '.claude', 'settings.json'), JSON.stringify(settings, null, 2) + '\n');
  fs.writeFileSync(path.join(project, '.mcp.json'), JSON.stringify(mcp, null, 2) + '\n');
  fs.writeFileSync(path.join(project, 'README.md'),
    '# Spike 367 S0 scratch project\n\nMade by make-project.cjs. Delete this folder after the spike.\n');

  process.stdout.write(project + '\n');
  return 0;
}

process.exitCode = main(process.argv.slice(2));
