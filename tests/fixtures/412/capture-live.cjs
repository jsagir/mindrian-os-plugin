#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 19 Task 1 (JOBK-26, design section 8 E1, E8, E9): the one-time live capture on the release sha.
 *
 * NOT a test. Not in any run-all. Run by hand once:
 *   node tests/fixtures/412/capture-live.cjs
 *
 * Release sha (owner ruling 2026-12-16): b365daea5fc9bf94624a37a76eb8b61156d45225.
 *
 * Steps:
 *  1. E9: hosted theo_health must show the release sha. destinationVerdict for it must pass; the recorded
 *     7e28c4ad health (tests/fixtures/412/health-7e28c4ad.json) must fail not_attested.
 *  2. Seams: a temp activations file with job_key_channel true and words_leg false (guard seam
 *     _resetActivationsForTest); the pin reader stays on the committed data/theo-method-pin.json. A scratch room
 *     under the OS temp folder (ROOM.md, STATE.md with domain: unknown, no content) bound through
 *     CLAUDE_ACTIVE_ROOM. globalThis.fetch is wrapped to record each tools/call body.
 *  3. E8 path 1: recommendChain('IllDefined', 6) scoped (job design-solution, source chat) and unscoped, plus the
 *     plugin chain offer (chainOfferForReach) with the same job scope. Records the scoped body (nest last, 3 keys),
 *     Theo nest.status, Theo step order, the offer step order and the prov.
 *  4. E8 path 2: brain_ask with fixed generic methodology questions (at most 5) until one answer has search_mode
 *     anchor_fulltext and a lead row (matched_via anchor_text) with anchor_kind. Records the row and its
 *     TAG_LEAD_WORDS line.
 *  5. E8 path 3: one method_claims read for a framework of path 1 and the CLAIM_LINE built through
 *     buildMethodContext (full view).
 *  6. E1 post-deploy markers: 3 more scoped dispatches with 3 other pinned jobs; each request_id and job_id from
 *     the recorded bodies.
 *  7. Restores both seams and the env, deletes the scratch room.
 *  8. Writes .planning/phases/412-.../evidence/live-capture.json.
 *
 * Part 8: every Theo call carries closed handles, {} or one fixed generic methodology question. The scratch room
 * holds no content. data/part8-activations.json is never written (checked before and after).
 * Exit: 0 when every contract field holds, 1 otherwise (the JSON is still written, with the failures listed).
 * No em-dashes, no en-dashes.
 */

const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const RELEASE_SHA = 'b365daea5fc9bf94624a37a76eb8b61156d45225';
const REPO = path.resolve(__dirname, '..', '..', '..');
const PHASE_DIR = path.join(REPO, '.planning', 'phases', '412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-');
const OUT = path.join(PHASE_DIR, 'evidence', 'live-capture.json');
const ACTIVATIONS = path.join(REPO, 'data', 'part8-activations.json');

const CHAIN_JOB = Object.freeze({ job_id: 'design-solution', job_source: 'chat' });
const MARKER_JOBS = Object.freeze(['understand-market', 'validate-idea', 'find-problem']);
const QUESTIONS = Object.freeze([
  'how do I find the real customer job',
  'how do I test whether a market is real',
  'which method helps find the root cause of a recurring problem',
  'how do I compare two options before I decide',
  'how do I find hidden opportunities in an industry',
]);

const guard = require(path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs'));
const bc = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
const recommender = require(path.join(REPO, 'lib', 'brain', 'chain-recommender.cjs'));
const keys = require(path.join(REPO, 'lib', 'core', 'theo-additive-keys.cjs'));
const mcx = require(path.join(REPO, 'lib', 'core', 'theo-method-context.cjs'));
const F = require('./guard-fixtures.cjs');
const R = require('./room-fixtures.cjs');
const H7E = require('./health-7e28c4ad.json');

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// Record the body string of every tools/call request sent through globalThis.fetch.
function recordFetch() {
  const original = globalThis.fetch;
  const bodies = [];
  globalThis.fetch = function (url, init) {
    try {
      const body = init && typeof init.body === 'string' ? init.body : null;
      if (body !== null && JSON.parse(body).method === 'tools/call') bodies.push(body);
    } catch (_e) { /* not JSON: not recorded */ }
    return original.apply(this, arguments);
  };
  return { bodies, restore: () => { globalThis.fetch = original; } };
}

function callsOf(bodies, name) {
  const out = [];
  for (const b of bodies) {
    try {
      const p = JSON.parse(b).params;
      if (p && p.name === name) out.push(p.arguments);
    } catch (_e) { /* skip */ }
  }
  return out;
}

function frameworksOf(chain) {
  return (Array.isArray(chain) ? chain : []).map((s) => (isObj(s) && typeof s.framework === 'string' ? s.framework : null));
}

function nestFacts(args) {
  if (!isObj(args) || !isObj(args.nest)) return null;
  const k = Object.keys(args);
  return {
    nest_last: k[k.length - 1] === 'nest',
    nest_keys: Object.keys(args.nest),
    section_kind: args.nest.section_kind,
    job_id: args.nest.job_id,
    request_id: args.nest.request_id,
  };
}

function gitHead() {
  const r = cp.spawnSync('git', ['rev-parse', 'HEAD'], { cwd: REPO, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

async function main() {
  const failures = [];
  const activationsBefore = fs.readFileSync(ACTIVATIONS, 'utf8');
  const out = {
    schema: 'mos.412-live-capture/1',
    captured_at: new Date().toISOString(),
    release_sha: RELEASE_SHA,
    plugin_head_sha: gitHead(),
    brain_url: bc.getBrainUrl(),
  };

  // (1) E9.
  const health = await bc.callTool('theo_health', {});
  const liveSha = isObj(health) && isObj(health.build_stamp) ? health.build_stamp.sha : null;
  if (liveSha !== RELEASE_SHA) {
    process.stdout.write('NEEDS_HUMAN: hosted Theo is ' + liveSha + '; re-run plan 17 checks or name the release sha\n');
    return 2;
  }
  const relVerdict = bc.destinationVerdict(health, bc.getBrainUrl());
  const oldVerdict = bc.destinationVerdict(H7E, bc.getBrainUrl());
  out.e9 = {
    live_build_sha: liveSha,
    live_dirty: health.build_stamp.dirty,
    live_served_as: health.served_as,
    live_attested: isObj(health.nest_no_forwarding) ? health.nest_no_forwarding.attested : null,
    live_attested_build_sha: isObj(health.nest_no_forwarding) ? health.nest_no_forwarding.build_sha : null,
    release_verdict: relVerdict,
    release_ok: relVerdict.ok === true,
    old_build_sha: H7E.build_stamp.sha,
    old_verdict: oldVerdict,
    old_reason: oldVerdict.reason,
  };
  if (!out.e9.release_ok) failures.push('e9 release verdict ' + JSON.stringify(relVerdict));
  if (out.e9.old_reason !== 'not_attested') failures.push('e9 old reason ' + out.e9.old_reason);

  // (2) Seams.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-live-'));
  const actFile = F.writeActivations(path.join(tmp, 'act'), { job_key_channel: true, words_leg: false });
  F.useSeams(guard, { activationsPath: actFile }); // the pin reader keeps the committed pin
  const roomDir = R.makeRoom(path.join(tmp, 'rooms'), { name: 'scratch-412-live', state: R.stateWith(['domain: unknown']) });
  const priorRoom = process.env.CLAUDE_ACTIVE_ROOM;
  process.env.CLAUDE_ACTIVE_ROOM = roomDir;
  const rec = recordFetch();
  out.seam = {
    job_key_channel_in_seam: guard.activation('job_key_channel'),
    words_leg_in_seam: guard.activation('words_leg'),
    scratch_room: 'os temp folder, ROOM.md and STATE.md (domain: unknown), no content',
  };

  try {
    // (3) E8 path 1.
    let prov = null;
    const before1 = rec.bodies.length;
    const scoped = await bc.recommendChain('IllDefined', 6, { jobScope: CHAIN_JOB, onScope: (p) => { prov = p; } });
    const scopedArgs = callsOf(rec.bodies.slice(before1), 'recommend_chain');
    const before2 = rec.bodies.length;
    const unscoped = await bc.recommendChain('IllDefined', 6);
    const unscopedArgs = callsOf(rec.bodies.slice(before2), 'recommend_chain');
    let offerProv = null;
    const before3 = rec.bodies.length;
    const offer = await recommender.chainOfferForReach(
      { companions: [recommender.CHAIN_COMPANION_HANDLE + ':IllDefined'] },
      { jobScope: CHAIN_JOB, onScope: (p) => { offerProv = p; } }
    );
    const offerArgs = callsOf(rec.bodies.slice(before3), 'recommend_chain');
    const theoOrder = frameworksOf(scoped && scoped.chain);
    const offerOrder = frameworksOf(offer && offer.chain);
    const scopedNest = nestFacts(scopedArgs[scopedArgs.length - 1]);
    out.e8 = {
      chain: {
        job_scope: CHAIN_JOB,
        scoped_request_args: scopedArgs[scopedArgs.length - 1] || null,
        scoped_nest: scopedNest,
        nest_status: isObj(scoped) && isObj(scoped.nest) ? scoped.nest.status : null,
        theo_nest: isObj(scoped) && isObj(scoped.nest) ? keys.pickNamedKeys(scoped.nest, keys.THEO_NEST_KEYS) : null,
        theo_order: theoOrder,
        offer_order: offerOrder,
        order_equal: theoOrder.length > 0 && JSON.stringify(theoOrder) === JSON.stringify(offerOrder),
        offer_nest_status: isObj(offer) && isObj(offer.nest) ? offer.nest.status : null,
        offer_job_fit_words: isObj(offer) && Array.isArray(offer.job_fit_words) ? offer.job_fit_words : [],
        offer_request_nest: nestFacts(offerArgs[offerArgs.length - 1]),
        prov,
        offer_prov: offerProv,
        unscoped_request_args: unscopedArgs[unscopedArgs.length - 1] || null,
        unscoped_has_nest: isObj(unscopedArgs[unscopedArgs.length - 1]) && Object.prototype.hasOwnProperty.call(unscopedArgs[unscopedArgs.length - 1], 'nest'),
        unscoped_order: frameworksOf(unscoped && unscoped.chain),
      },
    };
    const c = out.e8.chain;
    if (c.nest_status !== 'scoped') failures.push('e8 chain nest_status ' + c.nest_status);
    if (!c.order_equal) failures.push('e8 chain order_equal false');
    if (!scopedNest || !scopedNest.nest_last || scopedNest.nest_keys.length !== 3) failures.push('e8 chain scoped body nest shape');
    if (c.unscoped_has_nest) failures.push('e8 chain unscoped body carries nest');
    if (!prov || prov.scoped_final !== true) failures.push('e8 chain prov.scoped_final ' + (prov && prov.scoped_final));

    // (4) E8 path 2.
    const tries = [];
    let lead = null;
    for (const q of QUESTIONS) {
      if (lead) break;
      const raw = await bc.callTool('brain_ask', { question: q });
      const mode = isObj(raw) ? raw.search_mode : null;
      const rows = isObj(raw) && Array.isArray(raw.rows) ? raw.rows : [];
      const row = rows.find((r) => isObj(r) && r.kind === 'framework' && r.matched_via === 'anchor_text' &&
        isObj(r.match) && isObj(r.match.fulltext) && Object.prototype.hasOwnProperty.call(keys.TAG_LEAD_WORDS, r.match.fulltext.anchor_kind));
      tries.push({ question: q, search_mode: mode, lead_found: !!row });
      if (mode === 'anchor_fulltext' && row) {
        const kind = row.match.fulltext.anchor_kind;
        lead = {
          question: q,
          search_mode: mode,
          row: { kind: row.kind, name: row.name, matched_via: row.matched_via, anchor_kind: kind, anchor_status: row.match.fulltext.anchor_status },
          tag_lead_line: keys.TAG_LEAD_WORDS[kind].replace('{framework}', row.name),
        };
      }
    }
    out.e8.tag_lead = lead ? Object.assign({ tries }, lead) : { tries, search_mode: null };
    if (!lead) failures.push('e8 tag_lead: no anchor_fulltext answer with a lead row in ' + tries.length + ' questions');

    // (5) E8 path 3.
    let claim = null;
    const claimTries = [];
    for (const name of theoOrder.filter(Boolean)) {
      if (claim) break;
      const res = await bc.methodClaims(name);
      const n = isObj(res) && isObj(res.data) && Array.isArray(res.data.claims) ? res.data.claims.length : 0;
      claimTries.push({ framework: name, status: isObj(res) ? res.status : null, claims: n });
      if (!isObj(res) || res.status !== 'served' || n === 0) continue;
      const mc = mcx.buildMethodContext({
        view: 'full', status: 'served', kind: 'framework', target: { kind: 'framework', framework: name },
        claim: res.data, claimsName: name,
      });
      const lines = Array.isArray(mc.say) ? mc.say : [];
      const picked = mcx.pickClaim(res.data).pick;
      const line = picked ? lines.find((l) => typeof l === 'string' && l.indexOf(picked.text) === 0 && l.indexOf('; source: ') !== -1) : null;
      if (line) {
        const anchors = Array.isArray(picked.claim.anchors) ? picked.claim.anchors : [];
        claim = {
          framework: name,
          line,
          source_kinds: anchors.map((a) => (isObj(a) ? a.anchorLabel : null)).filter(Boolean),
          source_kind_words: (line.match(/; source: ([^;)]*)/) || [])[1] || null,
        };
      }
    }
    out.e8.claim_line = claim;
    out.e8.claim_tries = claimTries;
    if (!claim) failures.push('e8 claim_line: no served claim line for the path 1 frameworks');

    // (6) E1 post-deploy markers.
    const markers = [];
    for (const job of MARKER_JOBS) {
      let p = null;
      const b = rec.bodies.length;
      const ans = await bc.recommendChain('IllDefined', 6, { jobScope: { job_id: job, job_source: 'chat' }, onScope: (x) => { p = x; } });
      const args = callsOf(rec.bodies.slice(b), 'recommend_chain');
      const nf = nestFacts(args[args.length - 1]);
      markers.push({
        job_id: nf ? nf.job_id : null,
        request_id: nf ? nf.request_id : null,
        section_kind: nf ? nf.section_kind : null,
        nest_status: isObj(ans) && isObj(ans.nest) ? ans.nest.status : null,
        scoped_final: p ? p.scoped_final : null,
      });
    }
    out.e1_markers = markers;
    for (const m of markers) if (!m.request_id || !m.job_id) failures.push('e1 marker without request_id or job_id');
    // Every request_id this run minted, for the Render log search.
    out.all_scoped_requests = rec.bodies.map((b) => {
      try { return nestFacts(JSON.parse(b).params.arguments); } catch (_e) { return null; }
    }).filter(Boolean).map((n) => ({ job_id: n.job_id, request_id: n.request_id }));
  } finally {
    // (7) Restore.
    rec.restore();
    F.useSeams(guard, {});
    if (priorRoom === undefined) delete process.env.CLAUDE_ACTIVE_ROOM;
    else process.env.CLAUDE_ACTIVE_ROOM = priorRoom;
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  }

  const activationsAfter = fs.readFileSync(ACTIVATIONS, 'utf8');
  const committed = JSON.parse(activationsAfter);
  out.committed_activations = { unchanged: activationsBefore === activationsAfter, job_key_channel: committed.job_key_channel, words_leg: committed.words_leg };
  if (!out.committed_activations.unchanged || committed.job_key_channel !== false || committed.words_leg !== false) failures.push('committed activations changed or not both false');
  out.failures = failures;

  // (8) Write.
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  process.stdout.write('wrote ' + path.relative(REPO, OUT) + '; failures: ' + (failures.length ? failures.join(' | ') : 'none') + '\n');
  return failures.length === 0 ? 0 : 1;
}

main().then((code) => process.exit(code), (e) => {
  process.stdout.write('capture failed: ' + String(e && e.stack ? e.stack : e).split('\n').slice(0, 4).join(' / ') + '\n');
  process.exit(1);
});
