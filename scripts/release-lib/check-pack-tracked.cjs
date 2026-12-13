#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Release gate (2026-12-13): every file `npm pack` would publish must be tracked by git.
 *
 * WHY: v2.0.0-beta.103 and beta.105 shipped untracked working-tree files (a user-research note naming real people,
 * test leftovers, Python caches) because npm packs from the working folder and the package.json `files` allowlist
 * matched them. A tracked-only rule makes the published payload equal what review saw in git.
 *
 * USAGE: node scripts/release-lib/check-pack-tracked.cjs [--source <dir>] [--json]
 * Exit 0 when every packed file is tracked; exit 1 and list the untracked ones otherwise.
 */
const { spawnSync } = require('child_process');
const path = require('path');

function packedFiles(dir) {
  const r = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: dir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error('npm pack --dry-run failed: ' + String(r.stderr || '').slice(0, 300));
  const out = JSON.parse(r.stdout);
  return (out[0] && out[0].files ? out[0].files : []).map((f) => f.path);
}
function trackedSet(dir) {
  const r = spawnSync('git', ['ls-files', '-z'], { cwd: dir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error('git ls-files failed: ' + String(r.stderr || '').slice(0, 300));
  return new Set(r.stdout.split('\0').filter(Boolean));
}
// npm always adds these even when generated at pack time; they are produced by the release itself.
const ALWAYS_OK = new Set(['package.json', 'npm-shrinkwrap.json']);
function untrackedPacked(dir) {
  const tracked = trackedSet(dir);
  return packedFiles(dir).filter((f) => !tracked.has(f) && !ALWAYS_OK.has(f));
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const i = args.indexOf('--source');
  const dir = path.resolve(i !== -1 ? args[i + 1] : path.join(__dirname, '..', '..'));
  const bad = untrackedPacked(dir);
  if (args.includes('--json')) console.log(JSON.stringify({ ok: bad.length === 0, untracked: bad }));
  else if (bad.length) { console.error('pack-tracked: FAILED, ' + bad.length + ' untracked file(s) would be published:'); for (const f of bad.slice(0, 20)) console.error('  ' + f); }
  else console.log('pack-tracked: OK, every packed file is tracked by git');
  process.exit(bad.length ? 1 : 0);
}
module.exports = { untrackedPacked };
