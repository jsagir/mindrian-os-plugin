#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), design 8.1, 8.3 and 9.2: the Larry text lines.
 *
 *   L1 agents/larry-extended.md and skills/larry-extended/SKILL.md hold the new move 4 line (design 8.1) and
 *      not "framework row names".
 *   L2 brain-query.md, query-patterns.md, sprout-split-route.md, commands/act.md, skills/act/SKILL.md and
 *      skills/larry-personality/SKILL.md hold the design 8.3 lines; the sprout sentence stays in the three
 *      Brain files.
 *   L3 no U+2013 or U+2014 in each existing file that phase 411 changes (plan 411-03 ambiguity A6); a listed file
 *      that does not exist yet is skipped and its name is printed. For CHANGELOG.md only the added lines of
 *      `git diff 272d8dbdb -- CHANGELOG.md` are checked (the file holds historic dashes at base).
 *
 * The strings are copied from the design. The checks are substring checks, so each sentence must stay on one
 * line in its file. Red at base 272d8dbdb: L1 and L2 fail; L3 passes. node:test, CJS. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home, and clear the session env, before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-text-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

const REPO_ROOT = path.resolve(__dirname, '..');
const BASE = '272d8dbdb';

after(() => {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
});

// ---------------------------------------------------------------------------
// the design strings (design 8.1 and 8.3)
// ---------------------------------------------------------------------------
const MOVE4 = '4. Run the method the navigator names or picks, or a `brain_ask` named or sure pick, in the same turn: read its steps via `brain_ask` `method_view` depth `full` (or theo-context method tools); never offer to pull it later.';
const JOB_SENTENCE_BQ = 'When no method name fits, one general job sentence is the second form: third person, at most 30 words, with no names, numbers, places, quotes or room terms.';
const READ_LEAD_BQ = 'a row with `matched_via` `meaning` is a lead, never the anchor; `grounding.meaning` holds the pick, the choices and the next methods';
const QP_MEANING = '- `grounding.meaning` -- the meaning-search pick, choices and next methods; a pick or a choice is a lead';
const SSR_LINE = 'When no method name fits, one general job sentence in the third person, at most 30 words, is the second form.';
const ACT_LINE = 'A row with `matched_via` `meaning` is a lead, not a match.';
const PERSONALITY_LINE = 'A did-you-mean lead and a lexical fallback are the same signal: say the footing is thin, and never call a lead a match.';
const SPROUT = 'A Brain call carries sprouts and never a body.';
const OLD_MOVE4_FRAGMENT = 'framework row names';

// The files that phase 411 changes (design 8, 9, 11; plan 411-03 A6). Folders are expanded at run time.
const CHANGED_FILES = [
  'lib/core/brain-client.cjs',
  'lib/brain/method-context-reader.cjs',
  'lib/core/research-planner/canon-release.cjs',
  'scripts/mindrian-brain-mcp-client.cjs',
  'agents/larry-extended.md',
  'skills/larry-extended/SKILL.md',
  'skills/larry-personality/SKILL.md',
  'agents/brain-query.md',
  'references/brain/query-patterns.md',
  'references/brain/sprout-split-route.md',
  'commands/act.md',
  'skills/act/SKILL.md',
  'tests/test-359-prose-budget.cjs',
  'tests/fixtures/267/wire-snapshot-zod3.json',
  'tests/fixtures/267/wire-snapshot-zod4.json',
  'scripts/release-lib/suite-gate.sh',
  'tests/test-366-suite-gate.cjs',
  'README.md',
  'tests/run-all-411.sh',
];
const DASH_RE = new RegExp('[' + String.fromCharCode(0x2013) + String.fromCharCode(0x2014) + ']');

function read(rel) {
  return fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
}

function assertHas(rel, needle, label) {
  assert.ok(read(rel).includes(needle), rel + ' does not hold ' + label);
}

function walk(relDir) {
  const out = [];
  const abs = path.join(REPO_ROOT, relDir);
  if (!fs.existsSync(abs)) return out;
  for (const ent of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.posix.join(relDir, ent.name);
    if (ent.isDirectory()) out.push(...walk(rel));
    else if (ent.isFile()) out.push(rel);
  }
  return out;
}

function phaseFiles() {
  const tests411 = fs.readdirSync(path.join(REPO_ROOT, 'tests'))
    .filter((n) => /^test-411-.*\.cjs$/.test(n))
    .map((n) => 'tests/' + n);
  return CHANGED_FILES.concat(tests411, walk('tests/fixtures/411'));
}

// ---------------------------------------------------------------------------
// the cases
// ---------------------------------------------------------------------------
test('L1: the Larry agent and its skill hold move 4 with a named or sure pick, not framework row names', () => {
  for (const rel of ['agents/larry-extended.md', 'skills/larry-extended/SKILL.md']) {
    assertHas(rel, MOVE4, 'MOVE4');
    assert.equal(read(rel).includes(OLD_MOVE4_FRAGMENT), false, rel + ' still holds "' + OLD_MOVE4_FRAGMENT + '"');
  }
});

test('L2: the Brain files, act and the personality skill hold the design 8.3 lines; the sprout sentence stays', () => {
  assertHas('agents/brain-query.md', JOB_SENTENCE_BQ, 'JOB_SENTENCE_BQ');
  assertHas('agents/brain-query.md', READ_LEAD_BQ, 'READ_LEAD_BQ');
  assertHas('references/brain/query-patterns.md', JOB_SENTENCE_BQ, 'JOB_SENTENCE_BQ');
  assertHas('references/brain/query-patterns.md', QP_MEANING, 'QP_MEANING');
  assertHas('references/brain/sprout-split-route.md', SSR_LINE, 'SSR_LINE');
  assertHas('commands/act.md', ACT_LINE, 'ACT_LINE');
  assertHas('skills/act/SKILL.md', ACT_LINE, 'ACT_LINE');
  assertHas('skills/larry-personality/SKILL.md', PERSONALITY_LINE, 'PERSONALITY_LINE');
  for (const rel of ['agents/brain-query.md', 'references/brain/query-patterns.md', 'references/brain/sprout-split-route.md']) {
    assertHas(rel, SPROUT, 'SPROUT');
  }
});

test('L3: no em dash or en dash in any file that phase 411 changes, nor in the added CHANGELOG lines', () => {
  const offenders = [];
  for (const rel of phaseFiles()) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) {
      process.stdout.write('# L3 skipped (does not exist yet): ' + rel + '\n');
      continue;
    }
    const lines = fs.readFileSync(abs, 'utf8').split('\n');
    lines.forEach((line, i) => { if (DASH_RE.test(line)) offenders.push(rel + ':' + (i + 1)); });
  }
  const diff = spawnSync('git', ['diff', BASE, '--', 'CHANGELOG.md'], { cwd: REPO_ROOT, encoding: 'utf8' });
  assert.equal(diff.status, 0, 'git diff failed: ' + String(diff.stderr).slice(0, 300));
  String(diff.stdout).split('\n').forEach((line, i) => {
    if (line.startsWith('+') && !line.startsWith('+++') && DASH_RE.test(line)) offenders.push('CHANGELOG.md diff line ' + (i + 1));
  });
  assert.deepEqual(offenders, [], 'em or en dash found: ' + offenders.join(', '));
});
