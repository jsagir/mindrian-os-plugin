#!/usr/bin/env node
'use strict';
/**
 * scripts/record-recipe-offers.cjs (Phase 409, plan P6a, design r5 Section 6, caller 1)
 *
 * The CLI legacy Stop body runs this script only when the last 8 MB of the transcript hold `recipe_offer` (the bash
 * pre-check of the one on-stop line). It reads MINDRIAN_TRANSCRIPT_PATH (exported by on-stop), resolves the room of
 * the session (resolveSessionRoom with requireOwnership; else the cwd room), finds each Theo recipe offer for that
 * room, and records one `theo_recipe_offered` memory event per room, recipe and job (lib/core/theo-recipe-offers.cjs).
 *
 * Args: session id and the hook working directory. Exit 0 always; one stderr line on a fault. LOCAL only (Canon Part 8).
 */

const path = require('node:path');

function parseArgs(argv) {
  const out = { session: '', cwd: '' };
  for (let i = 0; i < argv.length; i++) {
    switch (argv[i]) {
      case '--session':
        out.session = argv[i + 1] || '';
        i++;
        break;
      case '--cwd':
        out.cwd = argv[i + 1] || '';
        i++;
        break;
      default:
        break;
    }
  }
  return out;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    const transcriptPath = process.env.MINDRIAN_TRANSCRIPT_PATH || '';
    if (!transcriptPath) return;
    const libCore = path.join(__dirname, '..', 'lib', 'core');
    let roomDir = '';
    if (args.session) {
      try {
        const hit = require(path.join(libCore, 'resolve-active-room.cjs')).resolveSessionRoom({ sessionId: args.session, requireOwnership: true });
        if (hit && hit.source === 'session.primary') roomDir = hit.abs_path;
      } catch (_e) { /* fall back to the cwd room */ }
    }
    if (!roomDir && path.isAbsolute(args.cwd)) {
      roomDir = require(path.join(libCore, 'room-root.cjs')).resolveRoomRoot(args.cwd);
    }
    if (!roomDir) return;
    const offersMod = require(path.join(libCore, 'theo-recipe-offers.cjs'));
    const offers = offersMod.offersFromTranscript(transcriptPath, roomDir, offersMod.loadPin());
    offersMod.recordOffers(roomDir, offers, { via: 'stop-hook' });
  } catch (e) {
    try { process.stderr.write('[record-recipe-offers] ' + String((e && e.message) || e).slice(0, 200) + '\n'); } catch (_e) { /* tolerant */ }
  }
}

main();
process.exitCode = 0;
