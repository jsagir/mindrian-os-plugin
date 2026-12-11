#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-n4v Task 3 (second live-run findings: N2 text, N3 text, R6).
 *
 * Owner ruling 2026-12-11 (card "This machine's zone"): a clock time with no zone is read in the time zone of
 * this machine for new filings. The output names the zone it assumed. An explicit zone is accepted. Stored dates
 * are not touched. This ruling replaces planner decision PD-6. So the command and protocol text must say "the
 * time zone of this machine" and must never say "read as UTC".
 *
 * Legs:
 *   R1  no file in commands/*.md or skills/*\/SKILL.md holds a cwd-relative require of ./lib/ (floor: 100 files)
 *   R2  the 4 command lines hold ${CLAUDE_PLUGIN_ROOT}/lib/<same module path>; the 4 mirror lines hold the
 *       MINDRIAN_OS_ROOT fail-closed wrapper with the same module path
 *   R3  the mos-reason command line runs from a new temp folder with CLAUDE_PLUGIN_ROOT set and prints JSON with
 *       STAGE_1_ESSENCE; the mirror line does the same with MINDRIAN_OS_ROOT set and CLAUDE_PLUGIN_ROOT unset
 *   R4  the hat-briefing Step 1 block runs from a new temp folder with an empty room folder argument and prints
 *       no "Cannot find module" and no MODULE_NOT_FOUND on stderr
 *   F1  commands/file-meeting.md: Step 1c names the machine zone rule, "+02:00", "Asia/Jerusalem", "IST" and
 *       never "read as UTC"; the Step 2b exit 0 bullet holds "time_zone_note"; the gate paragraph says
 *       artifact_file runs the same gate for meetings/<meeting_id>/transcript
 *   F2  references/meeting/filing-protocol.md holds the meeting date and receipt words and every m7q T8 substring
 *   F3  build-skill-mirrors --check exits 0 and skills/file-meeting/SKILL.md holds the F1 strings
 *   F4  no em or en dash in any file this task touches
 *
 * Lines are lifted by a stable anchor (the module path), never by line number. Node built-ins only.
 * No em or en dashes.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const cp = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + String(detail).slice(0, 700) : '')); }
}
function leg(label, fn) {
  try { fn(); }
  catch (e) { check(label + ' (leg threw)', false, (e && e.stack) || String(e)); }
}
function read(rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); }

const PORTABLE = '${MINDRIAN_OS_ROOT:-${CLAUDE_PLUGIN_ROOT:?MindrianOS install root not found. '
  + 'Set MINDRIAN_OS_ROOT (see lib/core/active-plugin-root.cjs) or run from Claude Code.}}';

// The four require lines (R6): file stem, module path under lib/.
const SITES = [
  ['find-bottlenecks', 'agents/reverse-salient-agent.cjs'],
  ['hat-briefing', 'core/hat-persistence.cjs'],
  ['hat-briefing', 'core/brain-client.cjs'],
  ['mos-reason', 'memory/feynman-prompts.cjs'],
];

// Every line of a file that holds a require( call of the module path.
function requireLines(text, mod) {
  return text.split('\n').filter((l) => l.includes('require(') && l.includes('/lib/' + mod));
}

function tmpDir(prefix) { return fs.mkdtempSync(path.join(os.tmpdir(), prefix)); }

// One section of a markdown text, from a heading line to the next heading of the same or a higher level.
function section(text, heading) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start === -1) return '';
  const level = heading.match(/^#+/)[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}

// The exit 0 bullet of Step 2b: from the line that starts with "- **exit 0**" to the next bullet.
function exit0Bullet(text) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.startsWith('- **exit 0**'));
  if (start === -1) return '';
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) { if (lines[i].startsWith('- ')) { end = i; break; } }
  return lines.slice(start, end).join('\n');
}

const home = H.mkIsolatedHome('n4v-cmdtext-');
const baseEnv = Object.assign({}, process.env, { HOME: home.home, USERPROFILE: home.home, MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9' });
const cleanups = [];

function main() {
  // ---- R1 -------------------------------------------------------------------------------------------------------
  leg('R1', () => {
    const files = [];
    for (const f of fs.readdirSync(path.join(ROOT, 'commands'))) if (f.endsWith('.md')) files.push(path.join('commands', f));
    for (const d of fs.readdirSync(path.join(ROOT, 'skills'))) {
      const p = path.join('skills', d, 'SKILL.md');
      if (fs.existsSync(path.join(ROOT, p))) files.push(p);
    }
    check('R1 the scan reads at least 100 command and skill files', files.length >= 100, String(files.length));
    const hits = [];
    for (const f of files) {
      const t = read(f);
      if (t.includes("require('./lib/") || t.includes('require("./lib/')) hits.push(f);
    }
    check('R1 no command or skill file holds a cwd-relative require of ./lib/', hits.length === 0, JSON.stringify(hits));
  });

  // ---- R2 -------------------------------------------------------------------------------------------------------
  leg('R2', () => {
    for (const [stem, mod] of SITES) {
      const cmd = requireLines(read('commands/' + stem + '.md'), mod);
      check('R2 commands/' + stem + '.md requires lib/' + mod + ' from ${CLAUDE_PLUGIN_ROOT}',
        cmd.length >= 1 && cmd.every((l) => l.includes("require('${CLAUDE_PLUGIN_ROOT}/lib/" + mod + "')")), JSON.stringify(cmd));
      const mir = requireLines(read('skills/' + stem + '/SKILL.md'), mod);
      check('R2 skills/' + stem + '/SKILL.md requires lib/' + mod + ' through the MINDRIAN_OS_ROOT wrapper',
        mir.length >= 1 && mir.every((l) => l.includes("require('" + PORTABLE + '/lib/' + mod + "')")), JSON.stringify(mir));
    }
  });

  // ---- R3 -------------------------------------------------------------------------------------------------------
  leg('R3', () => {
    const mod = 'memory/feynman-prompts.cjs';
    const pick = (rel) => requireLines(read(rel), mod).find((l) => l.includes('node -e')) || '';
    const runs = [
      ['command', pick('commands/mos-reason.md'), { CLAUDE_PLUGIN_ROOT: ROOT }, []],
      ['mirror', pick('skills/mos-reason/SKILL.md'), { MINDRIAN_OS_ROOT: ROOT }, ['CLAUDE_PLUGIN_ROOT']],
    ];
    for (const [kind, line, add, drop] of runs) {
      const cwd = tmpDir('n4v-r3-');
      cleanups.push(cwd);
      const env = Object.assign({}, baseEnv, add);
      delete env.MINDRIAN_OS_ROOT;
      Object.assign(env, add);
      for (const k of drop) delete env[k];
      const r = cp.spawnSync('bash', ['-c', line.trim()], { cwd, env, encoding: 'utf8', timeout: 30000 });
      let keyOk = false;
      try { keyOk = typeof JSON.parse(r.stdout).STAGE_1_ESSENCE === 'string'; } catch (_e) { keyOk = false; }
      check('R3 the mos-reason ' + kind + ' line runs from a new temp folder and prints STAGE_1_ESSENCE',
        line !== '' && r.status === 0 && keyOk, 'status=' + r.status + ' stderr=' + r.stderr + ' line=' + line);
    }
  });

  // ---- R4 -------------------------------------------------------------------------------------------------------
  leg('R4', () => {
    const step1 = section(read('commands/hat-briefing.md'), '## Step 1: Load Hat States');
    const m = step1.match(/```bash\n([\s\S]*?)\n```/);
    const block = m ? m[1] : '';
    const cwd = tmpDir('n4v-r4-');
    const room = tmpDir('n4v-r4-room-');
    cleanups.push(cwd, room);
    const script = block.replace(/"\s+\.\/room\s*$/, '" "$N4V_ROOM"');
    const env = Object.assign({}, baseEnv, { CLAUDE_PLUGIN_ROOT: ROOT, N4V_ROOM: room });
    delete env.MINDRIAN_OS_ROOT;
    const r = cp.spawnSync('bash', ['-c', script], { cwd, env, encoding: 'utf8', timeout: 30000 });
    const err = r.stderr || '';
    check('R4 the hat-briefing Step 1 block was lifted and takes the room folder argument',
      block.includes('hat-persistence.cjs') && script !== block, block.slice(0, 200));
    check('R4 the hat-briefing Step 1 block finds its module from a new temp folder',
      !err.includes('Cannot find module') && !err.includes('MODULE_NOT_FOUND'), 'status=' + r.status + ' stderr=' + err);
  });

  // ---- F1 -------------------------------------------------------------------------------------------------------
  const f1 = (rel) => {
    const t = read(rel);
    const s1c = section(t, '### Step 1c. Meeting date and time');
    const want = ['time zone of this machine', '+02:00', 'Asia/Jerusalem', 'IST'];
    const missing = want.filter((w) => s1c.indexOf(w) === -1);
    check('F1 ' + rel + ' Step 1c names the machine zone rule, an offset, a zone name and the IST warning',
      s1c !== '' && missing.length === 0, JSON.stringify(missing));
    check('F1 ' + rel + ' never says a time is read as UTC (owner ruling 2026-12-11)', t.indexOf('read as UTC') === -1);
    const b = exit0Bullet(t);
    check('F1 ' + rel + ' Step 2b exit 0 bullet tells the model to read time_zone_note', b.includes('time_zone_note'), b.slice(0, 300));
    const gate = section(t, '### Date+Sync Gate (R11, D-02) -- runs BEFORE any artifact write');
    check('F1 ' + rel + ' gate paragraph says artifact_file runs the same gate for meetings/<meeting_id>/transcript',
      gate.includes('artifact_file') && gate.includes('meetings/<meeting_id>/transcript') && gate.includes('requireValidAt')
        && gate.includes('meeting_date none') && gate.indexOf('the MCP filing tool call') === -1, gate.slice(0, 900));
  };
  leg('F1', () => f1('commands/file-meeting.md'));

  // ---- F2 -------------------------------------------------------------------------------------------------------
  leg('F2', () => {
    const t = read('references/meeting/filing-protocol.md');
    const want = ['YYYY-MM-DD', 'valid_from', 'offset', 'target_checked', 'after_index', 'pending_index', 'not_read',
      'meeting_date_detail', 'time zone of the machine', '2026-12-09T10:00:00+02:00'];
    const missing = want.filter((w) => t.indexOf(w) === -1);
    check('F2 the filing protocol names the meeting id form, the date reply, the zone rule and the receipt field', missing.length === 0, JSON.stringify(missing));
    check('F2 the filing protocol names meeting_date none', t.includes('meeting_date none') || t.includes('meeting_date: none'));
    check('F2 the filing protocol never says a time is read as UTC (owner ruling 2026-12-11)', t.indexOf('read as UTC') === -1);
    const t8 = ['structural room folder', 'not a blueprint section', 'section_job_unresolved', 'declare',
      'filename <meeting_id>/transcript', 'meeting_id', 'meeting_date', 'valid_at', 'has_event_date: true', 'claim_index'];
    const lost = t8.filter((w) => t.indexOf(w) === -1);
    check('F2 every m7q T8 substring still holds', lost.length === 0, JSON.stringify(lost));
  });

  // ---- F3 -------------------------------------------------------------------------------------------------------
  leg('F3', () => {
    const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'build-skill-mirrors.cjs'), '--check'], { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
    check('F3 build-skill-mirrors --check exits 0', r.status === 0, (r.stdout || '') + (r.stderr || ''));
    f1('skills/file-meeting/SKILL.md');
  });

  // ---- F4 -------------------------------------------------------------------------------------------------------
  leg('F4', () => {
    const touched = [
      'tests/test-261211-n4v-command-text.cjs', 'commands/file-meeting.md', 'skills/file-meeting/SKILL.md',
      'references/meeting/filing-protocol.md', 'commands/find-bottlenecks.md', 'skills/find-bottlenecks/SKILL.md',
      'commands/hat-briefing.md', 'skills/hat-briefing/SKILL.md', 'commands/mos-reason.md', 'skills/mos-reason/SKILL.md',
      'tests/run-all-261211-n4v.sh',
    ].filter((f) => fs.existsSync(path.join(ROOT, f))).map((f) => path.join(ROOT, f));
    const hits = H.dashGuard(touched);
    check('F4 no em or en dash in the files of this task (' + touched.length + ' files)', hits.length === 0, JSON.stringify(hits));
  });
}

try { main(); }
catch (e) { failed += 1; console.log('FAIL: unexpected error :: ' + ((e && e.stack) || e)); }
finally {
  for (const d of cleanups) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_e) { /* best effort */ } }
  try { home.cleanup(); } catch (_e) { /* best effort */ }
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exitCode = failed === 0 ? 0 : 1;
}
