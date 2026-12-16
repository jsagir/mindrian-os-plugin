#!/usr/bin/env node
'use strict';
/*
 * Phase 414 plan 02 (D1, design 3.1): the CLI Stop hooks give the same result
 * with MINDRIAN_MCP_FIRST=cli as with the flag unset.
 *
 *   C1  check-card-fire: for each card-fire replay fixture of
 *       tests/test-402-card-fire-envelope.cjs, the exit code and stdout with
 *       the flag set to cli equal those with the flag unset.
 *   A1  ambient-stop --stop --dry-run with the flag set to cli reaches the
 *       evaluator (the same decision as unset) and logs no mcp_first_standdown.
 *
 * Fixture stores only (Canon Part 8): every child gets a temp HOME, a temp
 * MINDRIAN_HOME and a loopback Brain URL. Output: "PASS <ID>: <text>" or
 * "FAIL <ID>: <text> -- <why>"; exit 1 on any FAIL. Hyphens only.
 */

const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

delete process.env.MINDRIAN_MCP_FIRST;
delete process.env.TYPESAFE_API_KEY;

const REPO = path.resolve(__dirname, '..');
const CARD_FIRE = path.join(REPO, 'scripts', 'check-card-fire.cjs');
const AMBIENT_STOP = path.join(REPO, 'scripts', 'ambient-stop.cjs');
const SIDECHANNEL = path.join(REPO, 'lib', 'core', 'card-fire-sidechannel.cjs');
const FIXTURE_DIR = path.join(REPO, 'tests', 'fixtures', '402-card-fire');

// The same prompt and gate subject as tests/test-402-card-fire-envelope.cjs.
const PROMPT = 'what should I work on next for this venture pricing plan';
const REL = '- REACH - decision gate Choose next reach: Borrow a pricing wedge. Pull up the venture plan.';

const OWN_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'sfg414-own-'));
process.env.MINDRIAN_HOME = OWN_HOME;
process.env.CARD_FIRE_SIDECHANNEL_PATH = path.join(OWN_HOME, 'card-fire-reached.json');
const cleanup = [OWN_HOME];

let passed = 0;
let failed = 0;
function leg(id, text, fn) {
  try {
    fn();
    passed += 1;
    console.log('PASS ' + id + ': ' + text);
  } catch (e) {
    failed += 1;
    const msg = e && e.message ? e.message.split('\n')[0] : String(e);
    console.log('FAIL ' + id + ': ' + text + ' -- ' + msg);
  }
}

function mkTmp(prefix) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  cleanup.push(d);
  return d;
}

function baseEnv(flag, extra) {
  const env = Object.assign({}, process.env);
  for (const k of ['TYPESAFE_API_KEY', 'MINDRIAN_BRAIN_KEY', 'ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'PINECONE_API_KEY']) delete env[k];
  const home = mkTmp('sfg414-home-');
  env.HOME = home;
  env.USERPROFILE = home;
  env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
  env.MINDRIAN_BRAIN_TIMEOUT_MS = '500';
  if (flag) env.MINDRIAN_MCP_FIRST = flag; else delete env.MINDRIAN_MCP_FIRST;
  return Object.assign(env, extra || {});
}

// One card-fire run in a fresh case: a seeded related gate and a 2-turn transcript.
function cardFire(fx, flag) {
  const sc = require(SIDECHANNEL);
  const dir = mkTmp('sfg414-cf-');
  const home = path.join(dir, 'mindrian');
  fs.mkdirSync(home, { recursive: true });
  const side = path.join(dir, 'card-fire-reached.json');
  const sid = 'sfg414-' + process.pid + '-' + Date.now() + '-' + Math.random().toString(16).slice(2, 8);
  const transcript = path.join(dir, 'transcript.jsonl');
  sc.recordReachedGate({ sessionId: sid, surface: 'scripts/intent-classifier.cjs', shape: 'F.1', subjectText: REL, filePath: side });
  const recs = [
    { type: 'user', message: { role: 'user', content: PROMPT } },
    { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: fx.synthetic_text }] } },
  ];
  fs.writeFileSync(transcript, recs.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const r = spawnSync(process.execPath, [CARD_FIRE], {
    cwd: REPO,
    env: baseEnv(flag, { MINDRIAN_HOME: home, CARD_FIRE_SIDECHANNEL_PATH: side }),
    input: JSON.stringify({ hook_event_name: 'Stop', session_id: sid, transcript_path: transcript }),
    encoding: 'utf8',
    timeout: 60000,
  });
  return { status: r.status, stdout: r.stdout };
}

let fixtures = [];
try { fixtures = fs.readdirSync(FIXTURE_DIR).filter((f) => /\.json$/.test(f)).sort(); } catch (_e) { fixtures = []; }

leg('C1', 'check-card-fire gives the same exit code and stdout with the flag set to cli and unset, on every replay fixture', function () {
  assert.ok(fixtures.length >= 3, 'fixtures ' + fixtures.length);
  for (const f of fixtures) {
    const fx = JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, f), 'utf8'));
    const off = cardFire(fx, '');
    const on = cardFire(fx, 'cli');
    assert.equal(on.status, off.status, f + ': exit cli ' + on.status + ' unset ' + off.status);
    assert.equal(on.stdout, off.stdout, f + ': stdout cli ' + JSON.stringify(on.stdout) + ' unset ' + JSON.stringify(off.stdout));
  }
});

function ambient(flag) {
  const { buildDeltaRoom } = require('./helpers/fixture-room-3551.cjs');
  const room = buildDeltaRoom('sfg414-' + (flag || 'off'));
  cleanup.push(room.root);
  room.addClaims(5);
  const sid = 'sess-sfg414-' + (flag || 'off');
  room.bindSession(sid);
  const r = spawnSync(process.execPath, [AMBIENT_STOP, '--stop', '--dry-run'], {
    cwd: mkTmp('sfg414-amb-cwd-'),
    env: baseEnv(flag, { MINDRIAN_ROOMS_HOME: room.roomsHome, MINDRIAN_AMBIENT_DEBUG: '1' }),
    input: JSON.stringify({ session_id: sid, cwd: room.roomDir }),
    encoding: 'utf8',
    timeout: 20000,
  });
  let parsed = null;
  try { parsed = JSON.parse((r.stdout || '').trim()); } catch (_e) { parsed = null; }
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', parsed };
}

leg('A1', 'ambient-stop --dry-run with the flag set to cli reaches the evaluator like unset and logs no mcp_first_standdown', function () {
  const off = ambient('');
  const on = ambient('cli');
  assert.equal(off.status, 0, 'unset exit ' + off.status);
  assert.equal(on.status, 0, 'cli exit ' + on.status);
  assert.ok(off.parsed && typeof off.parsed.decision === 'string', 'unset printed no evaluator line: ' + JSON.stringify(off.stdout));
  assert.ok(on.parsed && on.parsed.decision === off.parsed.decision,
    'cli decision ' + JSON.stringify(on.parsed && on.parsed.decision) + ' unset ' + off.parsed.decision + ' (cli stdout ' + JSON.stringify(on.stdout) + ')');
  assert.ok(!/mcp_first_standdown/.test(on.stderr), 'cli logged mcp_first_standdown');
});

for (const d of cleanup) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_e) { /* best-effort */ } }

console.log('test-414-stop-flag-gone: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
