#!/usr/bin/env node
'use strict';
/**
 * Phase 412 plan 20, Task 2 Step C: the post-activation live check, with no seam.
 *
 * Usage: node <this file> <plugin repo root>
 *
 * It uses the committed data/part8-activations.json (job_key_channel true, words_leg false).
 * It does not replace the activations file, the guard reader or fetch. It binds a scratch room
 * under the OS temp folder (ROOM.md, STATE.md with domain: unknown, no content), calls
 * brainClient.recommendChain('IllDefined', 6) scoped to the job design-solution (source chat)
 * against hosted Theo, and requires nest.status 'scoped' and prov.scoped_final true.
 * It deletes the scratch room and writes evidence/post-activation-check.json.
 */

const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(process.argv[2] || process.cwd());
const RELEASE_SHA = 'b365daea5fc9bf94624a37a76eb8b61156d45225';
const PHASE_DIR = path.join(REPO, '.planning', 'phases', '412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-');
const OUT = path.join(PHASE_DIR, 'evidence', 'post-activation-check.json');
const ACTIVATIONS = path.join(REPO, 'data', 'part8-activations.json');

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function git(args) {
  const r = cp.spawnSync('git', args, { cwd: REPO, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

async function main() {
  const failures = [];
  const committed = JSON.parse(fs.readFileSync(ACTIVATIONS, 'utf8'));
  const dirty = git(['status', '--porcelain', '--', 'data/part8-activations.json']);
  const bc = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
  const guard = require(path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs'));
  const out = {
    schema: 'mos.412-post-activation-check/1',
    checked_at: new Date().toISOString(),
    plugin_head_sha: git(['rev-parse', 'HEAD']),
    activations_committed_clean: dirty === '',
    committed_bits: { job_key_channel: committed.job_key_channel, words_leg: committed.words_leg },
    guard_bits: { job_key_channel: guard.activation('job_key_channel'), words_leg: guard.activation('words_leg') },
    seams: 'none',
    brain_url: bc.getBrainUrl(),
  };
  if (!out.activations_committed_clean) failures.push('data/part8-activations.json differs from HEAD');
  if (committed.job_key_channel !== true || committed.words_leg !== false) failures.push('committed bits are not job_key_channel true, words_leg false');
  if (out.guard_bits.job_key_channel !== true || out.guard_bits.words_leg !== false) failures.push('guard bits differ from the committed file');

  const health = await bc.callTool('theo_health', {});
  out.live_build_sha = isObj(health) && isObj(health.build_stamp) ? health.build_stamp.sha : null;
  if (out.live_build_sha !== RELEASE_SHA) failures.push('hosted Theo is ' + out.live_build_sha + ', not the release sha');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-post-'));
  const roomDir = path.join(tmp, 'scratch-412-post');
  fs.mkdirSync(roomDir, { recursive: true });
  fs.writeFileSync(path.join(roomDir, 'ROOM.md'), '# scratch-412-post\n\nScratch room for the phase 412 post-activation check.\n');
  fs.writeFileSync(path.join(roomDir, 'STATE.md'), '---\ndomain: unknown\n---\n\n# State\n');
  const priorRoom = process.env.CLAUDE_ACTIVE_ROOM;
  process.env.CLAUDE_ACTIVE_ROOM = roomDir;
  try {
    let prov = null;
    const ans = await bc.recommendChain('IllDefined', 6, {
      jobScope: { job_id: 'design-solution', job_source: 'chat' },
      onScope: (p) => { prov = p; },
    });
    const steps = isObj(ans) && Array.isArray(ans.chain) ? ans.chain : (isObj(ans) && Array.isArray(ans.steps) ? ans.steps : null);
    out.recommend_chain = {
      problem_type: 'IllDefined',
      max_steps: 6,
      job_id: 'design-solution',
      job_source: 'chat',
      nest_status: isObj(ans) && isObj(ans.nest) ? ans.nest.status : null,
      scoped_final: prov ? prov.scoped_final : null,
      step_count: steps ? steps.length : null,
    };
    if (out.recommend_chain.nest_status !== 'scoped') failures.push('nest_status ' + out.recommend_chain.nest_status);
    if (out.recommend_chain.scoped_final !== true) failures.push('prov.scoped_final ' + out.recommend_chain.scoped_final);
  } finally {
    if (priorRoom === undefined) delete process.env.CLAUDE_ACTIVE_ROOM;
    else process.env.CLAUDE_ACTIVE_ROOM = priorRoom;
    fs.rmSync(tmp, { recursive: true, force: true });
    out.scratch_room_deleted = !fs.existsSync(tmp);
  }
  if (!out.scratch_room_deleted) failures.push('scratch room not deleted');

  out.failures = failures;
  out.result = failures.length === 0 ? 'PASS' : 'FAIL';
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  process.stdout.write(JSON.stringify(out, null, 2) + '\n');
  return failures.length === 0 ? 0 : 1;
}

main().then((code) => process.exit(code), (e) => { process.stderr.write(String(e && e.stack || e) + '\n'); process.exit(1); });
