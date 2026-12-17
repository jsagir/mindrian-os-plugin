#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * tests/test-416-leaks.cjs -- Phase 416 lane L7 (ruling R6): no internal path, raw colour code or
 * contradictory state reaches a user reply.
 *
 *   F6   a claim with checks but no outside source does not print "not checked yet"
 *   F7   more violations than evaluated turns prints no percent (rate null, denominator_incomplete)
 *   F8   compute-state writes no ESC byte; a STATE.md already on disk with colour codes reads clean
 *        through the room_state reply
 *   F9a  the reference files the router reads directly reach the reply without a .planning/ path
 *   F9b  every commands/*.md that holds .planning/ comes back from loadReference without it
 *
 * Every room and home is a scratch folder (tests/helpers/isolated-home-36925.cjs). No network.
 * No em dash or en dash in this file.
 *
 * Run: node tests/test-416-leaks.cjs
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const isoHelper = require('./helpers/isolated-home-36925.cjs');
const iso = isoHelper.mkIsolatedHome('416-leaks');
process.env.HOME = iso.home;
process.env.USERPROFILE = iso.home;
process.env.MINDRIAN_ROOMS_HOME = iso.roomsHome;
process.env.MOS_SESSION_VERIFY_HOME = path.join(iso.home, 'verify');
process.env.MINDRIAN_HOME = path.join(iso.home, '.mindrian');
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_ACTIVE_SESSION_ID;
delete process.env.CLAUDE_ACTIVE_ROOM;

const ESC = String.fromCharCode(0x1b);
let pass = 0;
let fail = 0;
const pending = [];
function check(label, fn) {
  pending.push(async () => {
    try {
      await fn();
      pass += 1;
      console.log('PASS ' + label);
    } catch (e) {
      fail += 1;
      console.log('FAIL ' + label + ' :: ' + (e && e.message ? e.message.split('\n').slice(0, 6).join(' | ') : e));
    }
  });
}

function textOf(res) {
  if (!res || !Array.isArray(res.content)) return '';
  return res.content.map((c) => (c && typeof c.text === 'string' ? c.text : '')).join('\n');
}

function makeFakeServer() {
  const tools = {};
  return {
    tools,
    tool(name, _d, _s, handler) { tools[name] = handler; },
    registerTool(name, _c, handler) { tools[name] = handler; },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// F6
// ---------------------------------------------------------------------------------------------------------------
check('F6 a claim with one rung-1 contradicting check and no source does not print "not checked yet"', async () => {
  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  const fx = require('./helpers/fixture-room-365.cjs');
  const roomsHomeBefore = process.env.MINDRIAN_ROOMS_HOME;
  const room = fx.makeRoom365('416-f6');
  process.env.MINDRIAN_ROOMS_HOME = roomsHomeBefore;
  const roomDb = require(path.join(ROOT, 'lib', 'core', 'room-db.cjs'));
  const db = roomDb.openRoomDb(room.room);
  try {
    const id = fx.seedClaim(db, { text: 'Claim 416 f6.', variant: 'f6' });
    const rec = navigation.recordClaimVerification(db, {
      claim_id: id, against_id: 'note:own-view', against_kind: 'observation', method: 'compare',
      result: 'contradicts', rung: 1, checked_by: 'user', checked_at: '2026-12-17T00:00:00.000Z',
    });
    assert.equal(rec.ok, true, JSON.stringify(rec));
    const view = navigation.readClaimVerification(db, id);
    assert.equal(view.ok, true);
    assert.equal(view.claim.standing, 'none');
    const lines = navigation.renderClaimViewLines(view.claim);
    const joined = lines.join('\n');
    assert.ok(joined.indexOf('not checked yet') === -1, joined);
    assert.ok(lines.indexOf('Checked against: nothing outside the conversation yet; the checks so far used the conversation only. It moves when it is checked against a source document outside the conversation.') !== -1, joined);
    // A claim with no check at all keeps the old words.
    const bare = fx.seedClaim(db, { text: 'Claim 416 f6 bare.', variant: 'f6b' });
    const bareLines = navigation.renderClaimViewLines(navigation.readClaimVerification(db, bare).claim);
    assert.ok(bareLines.some((l) => l.indexOf('Checked against: not checked yet. It moves when') === 0), bareLines.join('|'));
  } finally {
    roomDb.closeRoomDb(db);
    room.cleanup();
  }
});

// ---------------------------------------------------------------------------------------------------------------
// F7
// ---------------------------------------------------------------------------------------------------------------
check('F7 25 violations over 1 evaluated turn: rate null, reason denominator_incomplete, no percent sign', async () => {
  const log = require(path.join(ROOT, 'lib', 'hmi', 'voice-style-log.cjs'));
  const mod = require(path.join(ROOT, 'lib', 'core', 'doctor', 'voice-style-log-module.cjs'));
  const rows = [{ policy_id: log.DENOMINATOR_POLICY_ID, template_version: '7', ts: 1000 }];
  for (let i = 0; i < 25; i += 1) rows.push({ policy_id: 'voice-test-416', template_version: '7', ts: 1001 + i, result: 'fired' });
  const cell = log.computeRates(rows)['voice-test-416']['7'];
  assert.equal(cell.violations, 25);
  assert.equal(cell.evaluated, 1);
  assert.equal(cell.rate, null);
  assert.equal(cell.reason, 'denominator_incomplete');
  // A normal cell keeps its rate and gets no reason.
  const ok = log.computeRates(rows.slice(0, 2))['voice-test-416']['7'];
  assert.equal(ok.rate, 1);
  assert.equal(ok.reason, undefined);

  const dir = fs.mkdtempSync(path.join(iso.home, 'f7-'));
  const logPath = path.join(dir, 'voice-style.jsonl');
  fs.writeFileSync(logPath, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const res = mod.check({ log_path: logPath, policies_dir: path.join(dir, 'no-policies') });
  const detail = String(res.detail || '');
  const seg = detail.split(' -- ').find((s) => s.indexOf('rates (violations/evaluated turns)') === 0) || '';
  assert.ok(seg.indexOf('voice-test-416 v7 25 of 1 turns (some writers record no turn count)') !== -1, detail);
  assert.ok(seg.indexOf('%') === -1, seg);
  assert.ok(detail.indexOf('2500') === -1, detail);
});

// ---------------------------------------------------------------------------------------------------------------
// F8
// ---------------------------------------------------------------------------------------------------------------
function scratchRoom(label) {
  const roomDir = path.join(fs.mkdtempSync(path.join(iso.home, label + '-')), 'room');
  fs.mkdirSync(roomDir, { recursive: true });
  fs.writeFileSync(path.join(roomDir, '.room-root'), '');
  for (const s of ['problem-definition', 'market-analysis']) {
    fs.mkdirSync(path.join(roomDir, s), { recursive: true });
  }
  fs.writeFileSync(path.join(roomDir, 'problem-definition', 'brief.md'), '# Brief\n\nA brief.\n');
  return roomDir;
}

check('F8a compute-state output holds no ESC byte', async () => {
  const roomDir = scratchRoom('f8a');
  const r = spawnSync('bash', [path.join(ROOT, 'scripts', 'compute-state'), roomDir], {
    cwd: ROOT, env: Object.assign({}, iso.env, { ROOMS_HOME: iso.roomsHome }), encoding: 'utf8', timeout: 120000,
  });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(r.stdout.indexOf('# Data Room State') !== -1, r.stdout.slice(0, 400));
  assert.ok(r.stdout.indexOf('## Room Map') !== -1, 'the room map still renders');
  assert.ok(r.stdout.indexOf(ESC) === -1, 'ESC byte in compute-state output');
});

check('F8b a STATE.md already on disk with colour codes reads clean through room_state status and get-state', async () => {
  const roomDir = scratchRoom('f8b');
  const dirty = '---\nventure_stage: discovery\n---\n# Data Room State\n\n## Room Map\n\n' +
    ESC + '[31mEMPTY GAP' + ESC + '[0m problem ' + ESC + '[1;34mbold' + ESC + '[0m\n';
  fs.writeFileSync(path.join(roomDir, 'STATE.md'), dirty);
  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const server = makeFakeServer();
  toolRouter.registerRouterTools(server, roomDir, ROOT, { compact: '' }, 'cli');
  for (const command of ['status', 'get-state', 'suggest-next']) {
    const out = textOf(await server.tools.room_state({ command }, {}));
    assert.ok(out.indexOf(ESC) === -1, command + ' reply holds an ESC byte');
    assert.ok(out.indexOf('[31m') === -1, command + ' reply holds a colour code');
    assert.ok(out.indexOf('EMPTY GAP problem bold') !== -1, command + ' reply lost the text: ' + out.slice(0, 300));
  }
});

check('F8c the one shared STATE.md read returns no colour code, so room_state_bound, resources and prompts are clean', async () => {
  const roomDir = scratchRoom('f8c');
  fs.writeFileSync(path.join(roomDir, 'STATE.md'), ESC + '[31mEMPTY' + ESC + '[0m text\n');
  const stateOps = require(path.join(ROOT, 'lib', 'core', 'state-ops.cjs'));
  assert.equal(stateOps.getState(roomDir), 'EMPTY text\n');
  assert.equal(stateOps.getState(path.join(roomDir, 'missing')), null);
});

// ---------------------------------------------------------------------------------------------------------------
// F9
// ---------------------------------------------------------------------------------------------------------------
const PLANNING = '.planning/';

check('F9a the router helper replaces every .planning/ path with one plain phrase', async () => {
  const t = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'))._test;
  assert.equal(typeof t.stripInternalPaths, 'function');
  const out = t.stripInternalPaths('See `.planning/phases/1/x.md`, and .planning/debug/y.md) and (.planning/z).');
  assert.equal(out, 'See an internal MindrianOS record, and an internal MindrianOS record) and (an internal MindrianOS record).');
});

check('F9a every references/methodology file read by loadReference holds no .planning/', async () => {
  const t = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'))._test;
  const dir = path.join(ROOT, 'references', 'methodology');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    const text = t.loadReference(ROOT, f.slice(0, -3));
    assert.ok(typeof text === 'string' && text.indexOf(PLANNING) === -1, 'references/methodology/' + f);
  }
});

check('F9a the meeting file-meeting and pipeline replies hold no .planning/', async () => {
  const rawProtocol = fs.readFileSync(path.join(ROOT, 'references', 'meeting', 'filing-protocol.md'), 'utf8');
  assert.ok(rawProtocol.indexOf(PLANNING) !== -1, 'fixture precondition: the protocol file holds .planning/');
  const roomDir = scratchRoom('f9a');
  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const server = makeFakeServer();
  toolRouter.registerRouterTools(server, roomDir, ROOT, { compact: '' }, 'cli');
  for (const command of ['file-meeting', 'pipeline']) {
    const out = textOf(await server.tools.meeting({ command }, {}));
    assert.ok(out.length > 0, command + ' empty reply');
    assert.ok(out.indexOf(PLANNING) === -1, command + ' reply holds .planning/');
  }
  const meetOut = textOf(await server.tools.meeting({ command: 'file-meeting' }, {}));
  assert.ok(meetOut.indexOf('an internal MindrianOS record') !== -1, 'file-meeting reply did not carry the protocol');
});

check('F9b every commands/*.md holding .planning/ comes back from loadReference without it', async () => {
  const t = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'))._test;
  const dir = path.join(ROOT, 'commands');
  const leaking = fs.readdirSync(dir).filter((f) => f.endsWith('.md') &&
    fs.readFileSync(path.join(dir, f), 'utf8').indexOf(PLANNING) !== -1);
  assert.ok(leaking.length > 0, 'fixture precondition: some command file holds .planning/');
  const names = leaking.map((f) => f.slice(0, -3));
  // The grouped-prefix family files are reached through a sub-command name as well.
  for (const [prefix, base] of [['rooms-', 'rooms'], ['scout-', 'scout'], ['act-', 'act']]) {
    if (names.indexOf(base) !== -1) names.push(prefix + 'new-416');
  }
  for (const name of names) {
    const text = t.loadReference(ROOT, name);
    assert.ok(typeof text === 'string' && text.length > 0, 'no text for ' + name);
    assert.ok(text.indexOf(PLANNING) === -1, 'loadReference(' + name + ') holds .planning/');
  }
});

check('dash guard: this test and the L7 files hold no em or en dash', async () => {
  const files = [
    __filename,
    path.join(ROOT, 'lib', 'core', 'room-render-state.cjs'),
    path.join(ROOT, 'lib', 'core', 'navigation', 'verification.cjs'),
    path.join(ROOT, 'lib', 'hmi', 'voice-style-log.cjs'),
    path.join(ROOT, 'lib', 'core', 'doctor', 'voice-style-log-module.cjs'),
  ];
  assert.deepEqual(isoHelper.dashGuard(files), []);
});

(async () => {
  for (const p of pending) await p();
  console.log('\ntest-416-leaks: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail === 0 ? 0 : 1);
})();
