#!/usr/bin/env node
'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 103-05 -- Memory completion detector (PostToolUse hook).
 *
 * Reads <roomDir>/.mindrian/last-cascade.json (Phase 95 side-channel 8-key payload).
 * Matches against jtbd-taxonomy.json completion_pattern (Phase 103-01).
 * On match, fires acrossSession.completeJtbd to write a completed entry + LOCAL graph edge.
 *
 * Pitfall 6 gates (RESEARCH §8):
 *   - Requires cascade.cascade_status === 'completed' (Phase 95 contract), or
 *     'partial' with graph_index.status 'ok' (plan 400.3-03)
 *   - Counts each cascade record once (386-15: timestamp|file_path)
 *   - Requires within-session current.confidence >= 0.6
 *   - Manual `/mos:memory complete` is the user override for false negatives
 *
 * Three disjoint match signals (RESEARCH §4.2):
 *   1. artifact_glob   -- file path glob match (** / * / ?)
 *   2. cascade_edge    -- edge type added to the cascade classification
 *   3. state_md_key    -- STATE.md section that was written
 *
 * Graceful degradation: try/catch wraps body; never throws upward; never fails cascade.
 * CLI exits 0 always.
 *
 * License: BSL 1.1.
 */

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const { makeSink } = require('../lib/core/hook-io.cjs');

const PLUGIN_ROOT = path.resolve(__dirname, '..');
const CONFIDENCE_FLOOR = 0.6;

// errOut (Phase 414): where the error line goes; run() passes its sink, the default is stderr.
function detectAndFire(roomDir, roomSlug, errOut) {
  try {
    if (!roomDir || !fs.existsSync(roomDir)) return;

    // 1. Read cascade side-channel (Phase 95).
    const cascadePath = path.join(roomDir, '.mindrian', 'last-cascade.json');
    if (!fs.existsSync(cascadePath)) return;
    let cascade;
    try {
      cascade = JSON.parse(fs.readFileSync(cascadePath, 'utf8'));
    } catch (_) { return; }
    if (!cascade || typeof cascade !== 'object') return;

    // Pitfall 6 gate (a): cascade_status must be 'completed'.
    // Phase 95's bash writer sets cascade_status: "complete" (string literal);
    // accept "complete" or "completed" for forward compatibility.
    // Plan 400.3-03 (D-01, D-07): a partial record whose artifact reached the graph is a full cascade that ran, so
    // a legacy room keeps its completion signal. A failed graph-index and the index-only words are not completions
    // (plan 02b W7).
    const partialLanded = cascade.cascade_status === 'partial'
      && !!cascade.graph_index && typeof cascade.graph_index === 'object' && cascade.graph_index.status === 'ok';
    const statusOk = cascade.cascade_status === 'completed' || cascade.cascade_status === 'complete' || partialLanded;
    if (!statusOk) return;

    // Phase 386-15 (B7): count a cascade record once. last-cascade.json is a
    // single file that survives every later write, so without an identity check
    // each later PostToolUse would count the same record again. The identity is
    // timestamp plus file_path (the 8-key side-channel contract has no id key).
    const cascadeId = String(cascade.timestamp || '') + '|' + String(cascade.file_path || '');
    const countedPath = path.join(roomDir, '.mindrian', 'last-cascade-counted');
    try {
      if (fs.readFileSync(countedPath, 'utf8').trim() === cascadeId) return;
    } catch (_) { /* no stored identity yet */ }

    // 2. Read within-session JTBD (Phase 100).
    let cur = null;
    try {
      const jtbdState = require('../lib/hmi/jtbd-state.cjs');
      cur = jtbdState.getCurrent(roomDir);
    } catch (_) { /* graceful */ }
    if (!cur || typeof cur.jtbd !== 'string' || cur.jtbd.length === 0 || cur.jtbd === 'explore') return;

    // Pitfall 6 gate (b): confidence >= CONFIDENCE_FLOOR.
    if (typeof cur.confidence === 'number' && cur.confidence < CONFIDENCE_FLOOR) return;

    // 3. Look up completion_pattern from taxonomy.
    const taxonomyPath = path.join(PLUGIN_ROOT, 'lib', 'hmi', 'jtbd-taxonomy.json');
    let tax;
    try {
      tax = JSON.parse(fs.readFileSync(taxonomyPath, 'utf8'));
    } catch (_) { return; }
    const entries = (tax && Array.isArray(tax.entries)) ? tax.entries : [];
    const entry = entries.find(e => e && e.id === cur.jtbd);
    if (!entry || !entry.completion_pattern) return;
    const pat = entry.completion_pattern;

    // 4. Match against cascade output. 3 disjoint signals; first match wins.
    let matched = null;

    // 4a. artifact_glob (e.g., "**/rs-thesis*.md", with | alternation).
    if (pat.artifact_glob && cascade.file_path) {
      const subs = String(pat.artifact_glob).split('|');
      for (let i = 0; i < subs.length; i++) {
        const sub = subs[i].trim();
        if (sub && matchGlob(cascade.file_path, sub)) {
          matched = 'artifact_glob:' + sub;
          break;
        }
      }
    }

    // 4b. cascade_edge (e.g., "REVERSE_SALIENT", "INFORMS|CONVERGES",
    // "decision_edge:APPROVE|decision_edge:REJECT").
    if (!matched && pat.cascade_edge && cascade.classification &&
        Array.isArray(cascade.classification.edges_added)) {
      const subs = String(pat.cascade_edge).split('|');
      for (let i = 0; i < subs.length; i++) {
        const sub = subs[i].trim();
        if (sub && cascade.classification.edges_added.indexOf(sub) !== -1) {
          matched = 'cascade_edge:' + sub;
          break;
        }
      }
    }

    // 4c. state_md_key (e.g., "Decisions", "MEETING-PREP", "Roadmap|Milestones").
    if (!matched && pat.state_md_key && cascade.classification &&
        typeof cascade.classification.state_md_section === 'string') {
      const subs = String(pat.state_md_key).split('|');
      for (let i = 0; i < subs.length; i++) {
        const sub = subs[i].trim();
        if (sub && cascade.classification.state_md_section === sub) {
          matched = 'state_md_key:' + sub;
          break;
        }
      }
    }

    if (!matched) return;

    // 5. Fire completion event. acrossSession.completeJtbd writes:
    //   - JSON state in ~/MindrianRooms/.memory/jtbd-history.json
    //   - audit log line
    //   - graph-edge intent line for Canon Part 4 (drained later)
    const acrossSession = require('../lib/hmi/across-session-memory.cjs');
    acrossSession.completeJtbd(roomSlug, cur.jtbd, matched, cascade.file_path || '');
    try { fs.writeFileSync(countedPath, cascadeId + '\n'); } catch (_) { /* advisory marker */ }

    // Phase 144.1-06 RETRO-03 (audit item 66): fire SENS-06 (context_block /
    // jtbd-inference / pull_back) through the navigation chokepoint so the engine
    // can observe the completion -- memory_event_only (no auto-advance). LOCAL
    // only (Canon Part 8): the fire carries the reach handles + the JTBD slug
    // enum + the matched-signal label, never the cascade body or file content.
    // (cascade.file_path is NOT forwarded -- only the match-signal kind.)
    // Routes through navigation.cjs::logSpineRead; never a detached spawn.
    try {
      const navigation = require('../lib/core/navigation.cjs');
      if (navigation && typeof navigation.logSpineRead === 'function') {
        const matchKind = String(matched).split(':')[0];
        navigation.logSpineRead(roomDir, {
          surface: 'context_block',
          sensor: 'SENS-06',
          dispatch: 'jtbd-inference',
          posture: 'pull_back',
          jtbd: typeof cur.jtbd === 'string' ? cur.jtbd : null,
          match_kind: matchKind,
          source: 'memory-completion-detector',
        });
      }
    } catch (_e) { /* never throw -- fire is advisory */ }
  } catch (err) {
    // Final defensive net. NEVER throw upward.
    try {
      const line = '[memory-completion-detector] error: ' + String(err && err.message ? err.message : err).slice(0, 200) + '\n';
      if (typeof errOut === 'function') errOut(line); else process.stderr.write(line);
    }
    catch (_) { /* swallow logger error */ }
  }
}

// matchGlob -- hand-rolled, zero-dep glob -> regex.
//   ** matches any characters including /
//   *  matches anything except /
//   ?  matches a single non-/ character
// Other regex specials are escaped.
function matchGlob(filePath, glob) {
  if (!glob || typeof glob !== 'string' || typeof filePath !== 'string') return false;
  const re = '^' + glob
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*/g, '__DOUBLESTAR__')
    .replace(/\*/g, '[^/]*')
    .replace(/__DOUBLESTAR__/g, '.*')
    .replace(/\?/g, '[^/]') + '$';
  try { return new RegExp(re).test(filePath); }
  catch (_) { return false; }
}

// resolveRoomSlug -- maps roomDir to a room slug via the registry.
// Falls back to basename(roomDir) if registry is missing/unreadable or no entry matches.
// Phase 386-06 (B3): each entry's directory comes from registryRoomPath in
// lib/core/resolve-active-room.cjs (entry.abs_path, else entry.path against the
// rooms home), for both registry shapes (rooms object keyed by slug, and the
// legacy rooms array). No private copy of the registry shape lives here.
function resolveRoomSlug(roomDir) {
  try {
    const home = process.env.MINDRIAN_ROOMS_HOME || path.join(os.homedir(), 'MindrianRooms');
    const regPath = path.join(home, '.rooms', 'registry.json');
    if (!fs.existsSync(regPath)) return path.basename(roomDir);
    const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
    const canonical = require('../lib/core/resolve-active-room.cjs');
    const target = path.resolve(roomDir);
    const slugs = [];
    if (reg && Array.isArray(reg.rooms)) {
      reg.rooms.forEach(function (x) {
        const sl = x && (x.slug || x.name);
        if (typeof sl === 'string' && sl) slugs.push(sl);
      });
    } else if (reg && reg.rooms && typeof reg.rooms === 'object') {
      Object.keys(reg.rooms).forEach(function (k) { slugs.push(k); });
    }
    for (let i = 0; i < slugs.length; i++) {
      const rd = canonical.registryRoomPath(home, slugs[i], reg);
      if (rd && path.resolve(rd) === target) return slugs[i];
    }
    return path.basename(roomDir);
  } catch (_) { return path.basename(roomDir || ''); }
}

// runSync() and run(input, opts): the in-process run contract (lib/core/hook-io.cjs, Phase 414 design 3.3). The room comes from
// CLAUDE_ROOM_DIR, CLAUDE_ACTIVE_ROOM, then the cwd, as the CLI always did; the input is not read. Always code 0.
function runSync() {
  const sink = makeSink();
  try {
    const roomDir = process.env.CLAUDE_ROOM_DIR ||
                    process.env.CLAUDE_ACTIVE_ROOM ||
                    process.cwd();
    const roomSlug = resolveRoomSlug(roomDir);
    detectAndFire(roomDir, roomSlug, sink.err);
  } catch (err) {
    sink.err('[memory-completion-detector] CLI error: ' +
      String(err && err.message ? err.message : err).slice(0, 200) + '\n');
  }
  return sink.take(0);
}

async function run(input, opts) { // eslint-disable-line no-unused-vars
  return runSync();
}

module.exports = { detectAndFire: detectAndFire, resolveRoomSlug: resolveRoomSlug, matchGlob: matchGlob, run: run };

// CLI entry -- reads room from env (Claude Code hook contract). Always exit 0 -- never fail the cascade.
if (require.main === module) {
  // Synchronous exit as before Phase 414: a later exit would also print the node:sqlite warning.
  const r = runSync();
  try { if (r.stderr) fs.writeSync(2, r.stderr); } catch (_e) { /* swallow */ }
  process.exit(0);
}
