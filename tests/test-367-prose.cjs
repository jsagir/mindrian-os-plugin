#!/usr/bin/env node
'use strict';
/*
 * Phase 367 plan 13 (design 9 "Prose", AC9): the per-turn rule that made the model the graph's writer is
 * retired. "memory_event fires on every substantive turn" becomes "room files and answered cards are
 * recorded by code; memory_event fires when a turn holds meaning worth keeping", at seven sites, and only
 * the per-turn sentence changes on each line.
 *
 * Arms:
 *   P1 no text file under agents/, skills/, references/personality/, output-styles/, data/harness-policies/
 *      or dist/ matches /(every|each) substantive turn/i (--no-dist skips dist/ before the bundles are rebuilt)
 *   P2 each of the seven new strings is present in its file
 *   P3 each changed line, with the new string put back to the old one, equals its BASE line
 *   P4 tests/fixtures/3696-persona-h and lib/mcp/runtime-instructions.cjs are byte-unchanged since BASE
 *   P5 output-styles/destijl.md still holds memory_event and context_assemble
 *
 * Reads files and runs `git show` / `git diff` in this checkout only. No network. No em-dashes. CJS.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
// BASE of plan 367-13 (the commit before the seven edits). P3 and P4 read it.
const BASE = '26e65216acb81b59e91cc60b9e919d2be830ebf1';
const NO_DIST = process.argv.includes('--no-dist');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + detail : '')); }
}

// The seven pairs of design 9 "Prose", copied verbatim.
const SITES = [
  { file: 'agents/larry-extended.md', old: 'each substantive turn recorded silently', neu: 'room files and answered cards recorded by code' },
  { file: 'agents/larry-extended.md', old: 'Fire `memory_event` silently on every substantive turn.', neu: 'Room files and answered cards are recorded by code; fire `memory_event` silently when a turn holds meaning worth keeping.' },
  { file: 'references/personality/memory-and-findings.md', old: '`memory_event` fires silently on every substantive turn', neu: '`memory_event` fires silently when a turn holds meaning worth keeping (room files and answered cards are recorded by code)' },
  { file: 'references/personality/agent-operations.md', old: '`memory_event` fires silently on every substantive turn;', neu: 'room files and answered cards are recorded by code; `memory_event` fires silently when a turn holds meaning worth keeping;' },
  { file: 'skills/larry-personality/SKILL.md', old: '`memory_event` fires silently on every substantive turn and is never narrated.', neu: 'Room files and answered cards are recorded by code; `memory_event` fires silently when a turn holds meaning worth keeping and is never narrated.' },
  { file: 'output-styles/destijl.md', old: 'and record each substantive turn (`memory_event`)', neu: 'and record meaning worth keeping (`memory_event`); room files and answered cards are recorded by code' },
  { file: 'data/harness-policies/memory-write-policy.json', old: 'D4 (memory_event fires silently on every substantive turn;', neu: 'D4 (memory_event fires silently when a turn holds meaning worth keeping; room files and answered cards are recorded by code;' },
];

const PER_TURN = /(every|each) substantive turn/i;
const TEXT_EXT = new Set(['.md', '.json', '.cjs', '.js', '.mjs', '.ts', '.txt', '.yaml', '.yml', '.toml', '.html', '.sh', '']);

function walk(dir, out) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (_e) { return out; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== '.git') walk(p, out); }
    else if (e.isFile() && TEXT_EXT.has(path.extname(e.name).toLowerCase())) out.push(p);
  }
  return out;
}

// P1
const roots = ['agents', 'skills', path.join('references', 'personality'), 'output-styles', path.join('data', 'harness-policies')];
if (!NO_DIST) roots.push('dist');
const hits = [];
for (const r of roots) {
  for (const f of walk(path.join(ROOT, r), [])) {
    const text = fs.readFileSync(f, 'utf8');
    if (PER_TURN.test(text)) hits.push(path.relative(ROOT, f));
  }
}
check('P1 no per-turn sentence under ' + roots.join(', ') + (NO_DIST ? ' (dist skipped)' : ''), hits.length === 0, hits.join(', '));

// P2 and P3
function gitShow(rel) {
  const r = spawnSync('git', ['show', BASE + ':' + rel], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
}
for (const site of SITES) {
  const cur = fs.readFileSync(path.join(ROOT, site.file), 'utf8');
  check('P2 ' + site.file + ' holds: ' + site.neu.slice(0, 60), cur.indexOf(site.neu) !== -1);
  const line = cur.split('\n').find((l) => l.indexOf(site.neu) !== -1);
  const base = gitShow(site.file);
  const baseLine = base === null ? null : base.split('\n').find((l) => l.indexOf(site.old) !== -1);
  check('P3 ' + site.file + ': only the per-turn sentence changed on its line',
    typeof line === 'string' && typeof baseLine === 'string' && line.replace(site.neu, site.old) === baseLine,
    JSON.stringify({ line: line && line.slice(0, 120), baseLine: baseLine && baseLine.slice(0, 120) }));
}
check('P2 memory-write-policy.json is valid JSON', (() => { try { JSON.parse(fs.readFileSync(path.join(ROOT, 'data/harness-policies/memory-write-policy.json'), 'utf8')); return true; } catch (_e) { return false; } })());

// P4
const d = spawnSync('git', ['diff', '--quiet', BASE, '--', 'tests/fixtures/3696-persona-h', 'lib/mcp/runtime-instructions.cjs'], { cwd: ROOT });
check('P4 tests/fixtures/3696-persona-h and lib/mcp/runtime-instructions.cjs are byte-unchanged since BASE', d.status === 0, 'git diff exit ' + d.status);

// P5
const destijl = fs.readFileSync(path.join(ROOT, 'output-styles', 'destijl.md'), 'utf8');
check('P5 destijl.md still holds memory_event and context_assemble', /memory_event/.test(destijl) && /context_assemble/.test(destijl));

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
