'use strict';
// Phase 408 plan 06: legs S1 to S11 for the read subcommands of scripts/opportunity-pyramid-run.cjs
// (check, card, render, sources). Design docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md
// revision 4, sections 2 (S0, S10, S11, S12), 5.1 and tests T6 (CLI half), T13 (part).
// Child processes run through spawnSync(process.execPath); in-process calls go through run(argv).
// Hermetic: temp HOME and rooms home; fixture rooms only; no network.
// Run: node tests/test-408-script-read.cjs

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const FIX = path.join(__dirname, 'fixtures', '408');
const SCRIPT = path.join(ROOT, 'scripts', 'opportunity-pyramid-run.cjs');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos408-06-'));
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

let passed = 0;
let failed = 0;
function check(name, cond, detail) {
  if (cond) {
    passed += 1;
    console.log('ok   ' + name);
  } else {
    failed += 1;
    console.log('FAIL ' + name + (detail !== undefined ? '  ' + JSON.stringify(detail).slice(0, 600) : ''));
  }
}

const m = require(path.join(ROOT, 'lib', 'core', 'opportunity-pyramid.cjs'));
let script = null;
try {
  script = require(SCRIPT);
} catch (e) {
  check('the script loads', false, String(e && e.message));
}

const REC3_FILE = path.join(FIX, 'record-3.json');
const REC2_FILE = path.join(FIX, 'record-2.json');
const REC3 = JSON.parse(fs.readFileSync(REC3_FILE, 'utf8'));
const REC2 = JSON.parse(fs.readFileSync(REC2_FILE, 'utf8'));
const copy = (x) => JSON.parse(JSON.stringify(x));

function writeTmp(name, text) {
  const p = path.join(TMP, name);
  fs.writeFileSync(p, text);
  return p;
}

// A record that fails rule 2: an answer phrase in one L3 point (no digit, so rule 4 holds).
const BAD = copy(REC3);
BAD.pyramid.l3[1].points[0].text = 'You should lock the run plan later in the week';
const BAD_FILE = writeTmp('bad-record.json', JSON.stringify(BAD, null, 2));
const NOT_JSON_FILE = writeTmp('not-json.json', '{ this is not json');
const MISSING_FILE = path.join(TMP, 'no-such-record.json');

function cli(args) {
  const r = spawnSync(process.execPath, [SCRIPT].concat(args), { cwd: ROOT, encoding: 'utf8', env: process.env });
  let json = null;
  let parseOk = false;
  try {
    json = JSON.parse(r.stdout);
    parseOk = true;
  } catch (_e) {
    json = null;
  }
  return { code: r.status, stdout: r.stdout, stderr: r.stderr, json, parseOk };
}

async function inproc(args) {
  if (!script || typeof script.run !== 'function') return { code: null, json: null };
  return script.run(args);
}

async function main() {
  // ---------------------------------------------------------------- S1 check
  {
    const r = cli(['check', '--record', REC3_FILE]);
    const id = m.identity(REC3);
    check('S1 check record-3 exits 0', r.code === 0, r);
    check('S1 check record-3 prints the check output', r.json && r.json.ok === true && r.json.subcommand === 'check'
      && r.json.record_sha256 === id.record_sha256 && r.json.record12 === id.record12 && r.json.slug === id.slug
      && r.json.rel_path === id.rel_path && r.json.candidate_count === 3 && r.json.cards_needed === 2, r.json);
    const keys = r.json ? Object.keys(r.json).sort() : [];
    check('S1 check output holds exactly the contract keys', JSON.stringify(keys) === JSON.stringify(
      ['candidate_count', 'cards_needed', 'ok', 'record12', 'record_sha256', 'rel_path', 'slug', 'subcommand']), keys);
    const r2 = cli(['check', '--record', REC2_FILE]);
    check('S1 check record-2 gives candidate_count 2 and cards_needed 1', r2.code === 0 && r2.json
      && r2.json.candidate_count === 2 && r2.json.cards_needed === 1, r2.json);
  }

  // ---------------------------------------------------------------- S2 check_failed
  {
    const r = cli(['check', '--record', BAD_FILE]);
    const rules = r.json && Array.isArray(r.json.failures) ? r.json.failures.map((f) => f.rule) : [];
    check('S2 a record with "you should" exits 2 with check_failed', r.code === 2 && r.json && r.json.ok === false
      && r.json.reason === 'check_failed', r.json);
    check('S2 the failures list names rule 2', rules.includes(2), r.json && r.json.failures);
  }

  // ---------------------------------------------------------------- S3 card
  {
    const r = cli(['card', '--record', REC3_FILE, '--card', '1', '--attempt', '1']);
    const want = m.buildCard(REC3, 1, 1).args;
    check('S3 card 1 attempt 1 exits 0', r.code === 0, r);
    check('S3 card 1 output: ok, subcommand, card, attempt', r.json && r.json.ok === true && r.json.subcommand === 'card'
      && r.json.card === 1 && r.json.attempt === 1, r.json);
    check('S3 gate_render deepEquals buildCard(record, 1, 1).args', r.json
      && JSON.stringify(r.json.gate_render) === JSON.stringify(want), r.json && r.json.gate_render);
    const c2 = cli(['card', '--record', REC3_FILE, '--card', '2', '--attempt', '1']);
    const ids = c2.json && c2.json.gate_render ? c2.json.gate_render.options.map((o) => o.id) : [];
    const cand3 = m.candidates(REC3)[2].option_id;
    check('S3 card 2 holds cand-3 and skip-these', c2.code === 0 && ids.includes(cand3) && ids.includes('skip-these')
      && cand3.startsWith('cand-3-'), ids);
    check('S3 card 2 gate_render deepEquals buildCard(record, 2, 1).args', c2.json
      && JSON.stringify(c2.json.gate_render) === JSON.stringify(m.buildCard(REC3, 2, 1).args));
  }

  // ---------------------------------------------------------------- S4 card refusals
  {
    const a = cli(['card', '--record', REC2_FILE, '--card', '2', '--attempt', '1']);
    check('S4 card 2 for record-2 exits 2 with card_not_needed', a.code === 2 && a.json && a.json.ok === false
      && a.json.reason === 'card_not_needed', a.json);
    const b = cli(['card', '--record', REC3_FILE, '--card', '3', '--attempt', '1']);
    check('S4 --card 3 gives invalid_card', b.code === 2 && b.json && b.json.reason === 'invalid_card', b.json);
    const c = cli(['card', '--record', REC3_FILE, '--card', '1', '--attempt', '0']);
    check('S4 --attempt 0 gives invalid_attempt', c.code === 2 && c.json && c.json.reason === 'invalid_attempt', c.json);
    const d = cli(['card', '--record', BAD_FILE, '--card', '1', '--attempt', '1']);
    check('S4 an invalid record gives check_failed and no gate_render key', d.code === 2 && d.json
      && d.json.reason === 'check_failed' && !Object.prototype.hasOwnProperty.call(d.json, 'gate_render'), d.json);
    const e = cli(['card', '--record', REC3_FILE, '--card', 'x', '--attempt', '1']);
    check('S4 --card x gives invalid_card', e.code === 2 && e.json && e.json.reason === 'invalid_card', e.json);
  }

  // ---------------------------------------------------------------- S5 render
  {
    const r = cli(['render', '--record', REC3_FILE]);
    check('S5 render exits 0 with markdown equal to renderArtifact(record, {frontmatter:false})', r.code === 0 && r.json
      && r.json.ok === true && r.json.subcommand === 'render'
      && r.json.markdown === m.renderArtifact(REC3, { frontmatter: false }), r.json && Object.keys(r.json));
    const b = cli(['render', '--record', BAD_FILE]);
    check('S5 render of an invalid record gives check_failed', b.code === 2 && b.json && b.json.reason === 'check_failed'
      && !Object.prototype.hasOwnProperty.call(b.json, 'markdown'), b.json);
  }

  // ---------------------------------------------------------------- S6 usage and read refusals
  {
    const cases = [
      ['no subcommand', []],
      ['an unknown subcommand', ['frobnicate', '--record', REC3_FILE]],
      ['an unknown flag', ['check', '--record', REC3_FILE, '--bogus', 'x']],
      ['a flag of another subcommand', ['check', '--record', REC3_FILE, '--card', '1']],
      ['a flag with no value', ['check', '--record']],
      ['check without --record', ['check']],
      ['card without --attempt', ['card', '--record', REC3_FILE, '--card', '1']],
      ['file before plan 408-07', ['file', '--room', TMP, '--record', REC3_FILE, '--gate', 'g']],
    ];
    for (const [label, args] of cases) {
      const r = cli(args);
      check('S6 ' + label + ' exits 1 with a usage line on stderr and nothing on stdout', r.code === 1
        && r.stdout === '' && /^usage: /.test(r.stderr) && r.stderr.trim().split('\n').length === 1, r);
    }
    const u = cli(['check', '--record', MISSING_FILE]);
    check('S6 a missing record file gives record_unreadable', u.code === 2 && u.json && u.json.ok === false
      && u.json.reason === 'record_unreadable', u.json);
    const n = cli(['render', '--record', NOT_JSON_FILE]);
    check('S6 a file that is not JSON gives record_not_json', n.code === 2 && n.json && n.json.ok === false
      && n.json.reason === 'record_not_json', n.json);
  }

  // ---------------------------------------------------------------- S7 T6 CLI
  {
    const a = cli(['card', '--record', REC3_FILE, '--card', '1', '--attempt', '2']);
    const b = cli(['card', '--record', REC3_FILE, '--card', '1', '--attempt', '2']);
    check('S7 two card runs for the same record print byte-equal stdout', a.code === 0 && a.stdout.length > 0
      && a.stdout === b.stdout);
    const runs = [
      ['check', '--record', REC3_FILE],
      ['check', '--record', BAD_FILE],
      ['card', '--record', REC3_FILE, '--card', '2', '--attempt', '3'],
      ['card', '--record', REC2_FILE, '--card', '2', '--attempt', '1'],
      ['render', '--record', REC2_FILE],
      ['render', '--record', MISSING_FILE],
    ];
    for (const args of runs) {
      const c = cli(args);
      const oneValue = c.parseOk && c.stdout.endsWith('\n') && c.stdout.indexOf('\n') === c.stdout.length - 1;
      check('S7 stdout of ' + args[0] + ' ' + path.basename(args[2]) + ' parses as one JSON value on one line', oneValue, c.stdout.slice(0, 200));
      const p = await inproc(args);
      check('S7 run(argv) in process returns the same code and json as the child for ' + args[0] + ' ' + path.basename(args[2]),
        p.code === c.code && JSON.stringify(p.json) + '\n' === c.stdout, { inproc: p.code, child: c.code });
    }
    const u = await inproc([]);
    check('S7 run([]) in process returns code 1 with reason usage', u.code === 1 && u.json && u.json.ok === false
      && u.json.reason === 'usage', u);
  }

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  console.log('passed=' + passed + ' failed=' + failed);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((e) => {
  console.log('FAIL main ' + (e && e.stack ? e.stack : String(e)));
  process.exit(1);
});
