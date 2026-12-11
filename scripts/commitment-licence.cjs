#!/usr/bin/env node
'use strict';

/**
 * scripts/commitment-licence.cjs -- the export licence CLI (Phase 407, design task T10, 4.7).
 *
 * For bash callers (scripts/publish-ops deploy) and commands. The rule lives in
 * lib/core/commitment-licence.cjs; this file only routes.
 *
 * Usage:
 *   node scripts/commitment-licence.cjs check <room> --commitment <id> [--commitment <id> ...]
 *       Licensed: prints the stamp line on stdout, exits 0.
 *       Refused:  prints the one refusal line on stderr, exits 3. Nothing on stdout.
 *   node scripts/commitment-licence.cjs key --commitment <id> [...]
 *       Prints the commitment folder key (unique ids, sorted, joined by '+').
 *       A malformed id refuses with exit 3, so the key never names a path outside the folder.
 *   node scripts/commitment-licence.cjs stamp [--commitment <id> ...]
 *       Prints the stamp line (`commitment-licence: exploration` with no ids).
 *
 * Owner ruling R-E: only a run that names a commitment can be refused. Canon Part 8: local only.
 * Canon Part 9: read only. Hyphens only, no em or en dash.
 */

const path = require('node:path');
const licence = require(path.join(__dirname, '..', 'lib', 'core', 'commitment-licence.cjs'));

function usage() {
  process.stderr.write(
    'Usage: commitment-licence.cjs <check|key|stamp> ...\n' +
    '  check <room> --commitment <id> [--commitment <id> ...]\n' +
    '  key --commitment <id> [--commitment <id> ...]\n' +
    '  stamp [--commitment <id> ...]\n'
  );
  process.exit(1);
}

function refuse(id) {
  process.stderr.write(licence.refusalLine(id) + '\n');
  process.exit(licence.REFUSAL_EXIT_CODE);
}

function main(argv) {
  const sub = argv[0];
  const parsed = licence.parseCommitmentFlags(argv.slice(1));
  switch (sub) {
    case 'check': {
      const roomDir = parsed.rest[0];
      if (!roomDir || parsed.ids.length === 0) usage();
      const res = licence.checkLicence(path.resolve(roomDir), parsed.ids);
      if (!res.ok) refuse(res.refusedId);
      process.stdout.write(licence.stampLine(parsed.ids) + '\n');
      process.exit(0);
      break;
    }
    case 'key': {
      if (parsed.ids.length === 0) usage();
      for (const id of parsed.ids) {
        if (!licence.COMMIT_ID_RE.test(id)) refuse(id);
      }
      process.stdout.write(licence.commitmentKey(parsed.ids) + '\n');
      process.exit(0);
      break;
    }
    case 'stamp': {
      process.stdout.write(licence.stampLine(parsed.ids) + '\n');
      process.exit(0);
      break;
    }
    default:
      usage();
  }
}

main(process.argv.slice(2));
