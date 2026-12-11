#!/usr/bin/env node
'use strict';

/**
 * Phase 407 plan 11 (design task T13) -- Canon Part 8 for the commit door.
 * ==========================================================================
 * Legs Z1 to Z5 of 407-11-PLAN.md.
 *
 * Z1 (static): the door modules hold no Brain, Theo or network require and no fetch( call;
 *    the commit_decision registration of gate.cjs and its _door* helpers hold no brain_,
 *    brainClient or fetch( token.
 * Z2 (canary, audited path): a canary CANARY407<16 hex> sits in the about node text, in the
 *    statement and in the finding text. Every function export of lib/core/brain-client.cjs,
 *    globalThis.fetch, http.request, http.get, https.request, https.get, net.connect,
 *    net.createConnection and tls.connect are wrapped with spies BEFORE the door modules
 *    load. The door runs end to end in this process (open, file_audit, draw_findings, one
 *    approve, one reject with its reason card, one defer, draw_commit, gate_answer approve,
 *    list, licence check). Every spy records zero calls. No child_process call carries the
 *    canary.
 * Z3 (canary, override path): the same spies; open, draw_commit override no_audit,
 *    gate_answer approve, list. Zero calls.
 * Z4: the decision_audit_override event and the decision_audit_requested events hold no
 *    canary (ids, hashes and enums only).
 * Z5: agents/decision-auditor.md grants Read only (no mcp__ or brain_ name); the open
 *    response dispatch names the local agent and no Brain route.
 *
 * Positive controls prove the spies record (a pure brain-client export and a fetch with an
 * invalid URL each record one call before the flow; counts reset after) and prove the
 * canary reached the door (the about node row and the audit packet hold it).
 * Every wrapped function is restored in a finally. Temp HOME and rooms home; the Brain URL
 * points at 127.0.0.1:1 so a stray call fails fast and is seen by a spy.
 *
 * Output: one "ok <leg>" line per passing leg, one "FAIL <leg>" line per failing leg.
 * Exit 0 when every leg passes, 1 otherwise. Hyphens only, no em or en dash. CJS.
 */

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const https = require('node:https');
const net = require('node:net');
const tls = require('node:tls');
const childProcess = require('node:child_process');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos407-11-'));
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
process.env.MINDRIAN_BRAIN_TIMEOUT_MS = '500';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_TEST_MODE;
process.chdir(TMP);

const REPO = path.resolve(__dirname, '..');
const CANARY = 'CANARY407' + crypto.randomBytes(8).toString('hex');

let passed = 0;
let failed = 0;
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('ok ' + name);
  } catch (err) {
    failed += 1;
    const msg = err && err.message ? err.message : String(err);
    console.log('FAIL ' + name);
    console.log('    ' + msg.split('\n').slice(0, 8).join('\n    '));
  }
}

// -- Z1 static scan (no module load needed) ----------------------------------------
const DOOR_MODULES = [
  'lib/core/navigation/decision-audit.cjs',
  'lib/core/commitment-licence.cjs',
  'scripts/commitment-licence.cjs',
];
const FORBIDDEN_REQUIRE_RX = /brain-client|mindrian-brain|theo|^(node:)?https?$/i;

function requireArgs(src) {
  const out = [];
  const rx = /require\s*\(([^)]*(?:\([^)]*\)[^)]*)*)\)/g;
  let m;
  while ((m = rx.exec(src)) !== null) out.push(m[1]);
  return out;
}

function literalsOf(arg) {
  const out = [];
  const rx = /['"`]([^'"`]+)['"`]/g;
  let m;
  while ((m = rx.exec(arg)) !== null) out.push(m[1]);
  return out;
}

function gateDoorText() {
  const src = fs.readFileSync(path.join(REPO, 'lib', 'mcp', 'tools', 'gate.cjs'), 'utf8');
  const parts = [];
  const regAt = src.search(/server\.registerTool\(\s*'commit_decision'/);
  if (regAt === -1) throw new Error('gate.cjs: the commit_decision registration was not found');
  const afterReg = src.slice(regAt + 'server.registerTool('.length);
  const nextReg = afterReg.indexOf('server.registerTool(');
  const endFn = afterReg.search(/\n}\n/);
  let end = afterReg.length;
  if (nextReg !== -1) end = Math.min(end, nextReg);
  if (endFn !== -1) end = Math.min(end, endFn);
  parts.push({ name: 'commit_decision registration', text: afterReg.slice(0, end) });
  const fnRx = /\n(?:async )?function (_door\w+)\(/g;
  let m;
  while ((m = fnRx.exec(src)) !== null) {
    const start = m.index + 1;
    const rest = src.slice(start + 1);
    const nextFn = rest.search(/\n(?:async )?function |\nconst [A-Z_]+ = /);
    parts.push({ name: m[1], text: src.slice(start, nextFn === -1 ? src.length : start + 1 + nextFn) });
  }
  return parts;
}

// -- spies ---------------------------------------------------------------------------
const restores = [];
const spyLog = []; // { target, args }
const cpLog = []; // child_process calls (recorded; must not carry the canary)

function safeString(v) {
  try {
    const seen = new WeakSet();
    return JSON.stringify(v, (k, x) => {
      if (typeof x === 'function') return '[fn]';
      if (x && typeof x === 'object') {
        if (seen.has(x)) return '[circular]';
        seen.add(x);
      }
      return x;
    });
  } catch (_e) {
    return String(v);
  }
}

function wrap(obj, key, label, log) {
  const orig = obj[key];
  if (typeof orig !== 'function') return false;
  const spy = function () {
    log.push({ target: label, args: safeString(Array.prototype.slice.call(arguments)) });
    return orig.apply(this, arguments);
  };
  obj[key] = spy;
  restores.push(() => { obj[key] = orig; });
  return true;
}

function restoreAll() {
  while (restores.length > 0) {
    const r = restores.pop();
    try { r(); } catch (_e) { /* keep restoring */ }
  }
}

function callsSummary(log) {
  return log.map((c) => c.target + ' ' + c.args.slice(0, 160)).join('\n');
}

async function main() {
  // Z1 runs before any module load.
  await leg('Z1 the door modules hold no Brain, Theo or network require and no fetch(; the gate.cjs door text holds no brain_, brainClient or fetch(', async () => {
    const problems = [];
    for (const rel of DOOR_MODULES) {
      const src = fs.readFileSync(path.join(REPO, rel), 'utf8');
      for (const arg of requireArgs(src)) {
        for (const lit of literalsOf(arg)) {
          const base = lit.split('/').pop();
          if (FORBIDDEN_REQUIRE_RX.test(lit) || FORBIDDEN_REQUIRE_RX.test(base)) problems.push(rel + ': require of ' + lit);
        }
      }
      if (src.indexOf('fetch(') !== -1) problems.push(rel + ': fetch( call');
    }
    const parts = gateDoorText();
    assert.ok(parts.length >= 6, 'the registration and at least 5 _door helpers were scanned: ' + parts.map((p) => p.name).join(','));
    for (const p of parts) {
      for (const tok of ['brain_', 'brainClient', 'fetch(', 'brain-client']) {
        if (p.text.indexOf(tok) !== -1) problems.push('gate.cjs ' + p.name + ': token ' + tok);
      }
    }
    assert.deepEqual(problems, []);
  });

  // Install the spies BEFORE the door modules load, so destructured bindings are spied too.
  const brainClient = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
  const brainNames = [];
  for (const k of Object.keys(brainClient)) {
    if (wrap(brainClient, k, 'brain-client.' + k, spyLog)) brainNames.push(k);
  }
  if (brainClient._test && typeof brainClient._test === 'object') {
    for (const k of Object.keys(brainClient._test)) {
      if (wrap(brainClient._test, k, 'brain-client._test.' + k, spyLog)) brainNames.push('_test.' + k);
    }
  }
  if (typeof globalThis.fetch === 'function') wrap(globalThis, 'fetch', 'globalThis.fetch', spyLog);
  wrap(http, 'request', 'http.request', spyLog);
  wrap(http, 'get', 'http.get', spyLog);
  wrap(https, 'request', 'https.request', spyLog);
  wrap(https, 'get', 'https.get', spyLog);
  wrap(net, 'connect', 'net.connect', spyLog);
  wrap(net, 'createConnection', 'net.createConnection', spyLog);
  wrap(tls, 'connect', 'tls.connect', spyLog);
  for (const k of ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork']) {
    wrap(childProcess, k, 'child_process.' + k, cpLog);
  }

  try {
    // Positive controls: the spies record.
    await leg('Z0 control: the spies record a call (brain-client export and fetch), then reset', async () => {
      assert.ok(brainNames.length >= 20, 'brain-client function exports wrapped: ' + brainNames.length);
      brainClient._inferRungFromQuestion('control question');
      assert.equal(spyLog.filter((c) => c.target === 'brain-client._inferRungFromQuestion').length, 1);
      if (typeof globalThis.fetch === 'function') {
        try { await globalThis.fetch('not a url'); } catch (_e) { /* invalid URL, no network */ }
        assert.equal(spyLog.filter((c) => c.target === 'globalThis.fetch').length, 1);
      }
      spyLog.length = 0;
      cpLog.length = 0;
    });

    const roomDbMod = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
    const da = require(path.join(REPO, 'lib', 'core', 'navigation', 'decision-audit.cjs'));
    const licence = require(path.join(REPO, 'lib', 'core', 'commitment-licence.cjs'));
    const gateModule = require(path.join(REPO, 'lib', 'mcp', 'tools', 'gate.cjs'));
    const { buildRoom369, writeRegistry } = require(path.join(__dirname, 'helpers', 'fixture-room-369.cjs'));
    const { writeSessionBinding } = require(path.join(REPO, 'lib', 'core', 'session-binding.cjs'));

    function withDb(roomDir, fn) {
      const db = roomDbMod.openRoomDb(roomDir);
      try { return fn(db); } finally { roomDbMod.closeRoomDb(db); }
    }

    function makeServer() {
      const captured = new Map();
      return {
        captured: captured,
        registerTool: function (name, config, handler) { captured.set(name, { config: config || {}, handler: handler }); },
        server: { getClientCapabilities: function () { return {}; } },
      };
    }
    function parse(raw) {
      const text = raw && raw.content && raw.content[0] && raw.content[0].text;
      try { return JSON.parse(text); } catch (_e) { return { _unparsed: String(text).slice(0, 300) }; }
    }
    function boot(roomDir) {
      const server = makeServer();
      gateModule.register(server, { fallbackRoomDir: roomDir });
      const call = async (tool, input, sid) => {
        const entry = server.captured.get(tool);
        if (!entry) throw new Error('tool not registered: ' + tool);
        return parse(await entry.handler(input, { sessionId: sid }));
      };
      return {
        door: (input, sid) => call('commit_decision', input, sid),
        answer: (gateId, chosen, verdict, sid) => call('gate_answer', { gate_id: gateId, chosen: chosen, verdict: verdict }, sid),
      };
    }

    const SID = 'sess-407-11-part8';
    const built = buildRoom369({
      tmpDir: path.join(TMP, 'rooms', 'p8'),
      slug: 'p8',
      variant: 'wide',
      migrate: true,
      seed: [
        { kind: 'claim', text: 'The about node holds the room secret ' + CANARY + ' and must stay local.', variant: 'p8-0' },
        { kind: 'claim', text: 'The override node holds the room secret ' + CANARY + ' too.', variant: 'p8-1' },
      ],
    });
    const roomDir = built.roomDir;
    writeRegistry(process.env.MINDRIAN_ROOMS_HOME, [{ slug: built.slug, abs_path: roomDir }], built.slug);
    writeSessionBinding(SID, { bound: [built.slug], primary: built.slug, sticky: false }, { home: process.env.MINDRIAN_ROOMS_HOME });
    const claimIds = withDb(roomDir, (db) => db.prepare("SELECT id FROM nodes WHERE id LIKE 'claim:%' ORDER BY rowid").all().map((r) => r.id));
    const claims = withDb(roomDir, (db) => claimIds.filter((id) => {
      const row = db.prepare('SELECT * FROM nodes WHERE id = ?').get(id);
      return safeString(row).indexOf(CANARY) !== -1;
    }));
    const A = boot(roomDir);
    const S = {};

    function record(runId, hash) {
      return {
        run_id: runId,
        packet_hash: hash,
        fresh_context_claimed: true,
        constraints: { items: [{ text: 'Budget ' + CANARY, source_node_id: null, gap: 'owner ' + CANARY }] },
        headline: { low: 1, base: 2, high: '3 units ' + CANARY },
        alternative: { text: 'Do nothing ' + CANARY, tested_on: 'the same budget' },
        failure: { driver: 'adoption ' + CANARY, threshold: 'below 10 percent' },
        consistency: { holds: true, fix: null },
        gates: [
          { metric: 'pilot users ' + CANARY, threshold: 20, when: 'week 4', action: 'stop' },
          { metric: 'cost per unit ' + CANARY, threshold: 'under 5', when: 'month 2', action: 'rescope' },
        ],
        findings: [
          { text: 'Finding one ' + CANARY, kind: 'objection', triage: 'body', severity: 'blocker', reason: 'scale ' + CANARY },
          { text: 'Finding two ' + CANARY, kind: 'gap', triage: 'body', severity: 'major', reason: 'base case ' + CANARY },
          { text: 'Finding three ' + CANARY, kind: 'gap', triage: 'body', severity: 'minor', reason: 'timing ' + CANARY },
          { text: 'Backup finding ' + CANARY, kind: 'gap', triage: 'backup', severity: 'minor', reason: null },
        ],
      };
    }

    await leg('Z2 audited path with the canary: open, file_audit, draw_findings, approve, reject plus reason, defer, draw_commit, approve, list; zero Brain, fetch, http, https, net and tls calls', async () => {
      assert.equal(claims.length, 2, 'both fixture claims hold the canary: ' + claimIds.join(','));
      spyLog.length = 0;
      cpLog.length = 0;
      const open = await A.door({ op: 'open', about_node_id: claims[0], commit_verb: 'pursue', statement: 'We pursue ' + CANARY + ' now.' }, SID);
      assert.equal(open.ok, true, safeString(open));
      S.openDispatch = open.dispatch;
      S.commitId = open.commit_id;
      S.runId = open.audit_request.run_id;
      assert.ok(safeString(open.audit_request.packet).indexOf(CANARY) !== -1, 'positive control: the room text reached the local audit packet');
      const filed = await A.door({ op: 'file_audit', run_id: S.runId, record: record(S.runId, open.audit_request.packet_hash) }, SID);
      assert.equal(filed.ok, true, safeString(filed));
      assert.equal(filed.body_finding_count, 3);
      const drawn = await A.door({ op: 'draw_findings', commit_id: S.commitId }, SID);
      assert.equal(drawn.ok, true, safeString(drawn));
      assert.equal(drawn.cards.length, 3);
      const gates = drawn.cards.map((c) => c.gate_id);
      const a1 = await A.answer(gates[0], ['approve'], 'approve', SID);
      assert.equal(a1.ok, true, safeString(a1));
      const a2 = await A.answer(gates[1], ['reject'], 'reject', SID);
      assert.equal(a2.ok, true, safeString(a2));
      const a3 = await A.answer(gates[2], ['defer'], 'defer', SID);
      assert.equal(a3.ok, true, safeString(a3));
      const reasons = await A.door({ op: 'draw_findings', commit_id: S.commitId }, SID);
      assert.equal(reasons.ok, true, safeString(reasons));
      assert.equal(reasons.cards.length, 1);
      assert.equal(reasons.cards[0].role, 'reason');
      const ra = await A.answer(reasons.cards[0].gate_id, ['reject_not_true'], 'approve', SID);
      assert.equal(ra.ok, true, safeString(ra));
      const commit = await A.door({ op: 'draw_commit', commit_id: S.commitId }, SID);
      assert.equal(commit.ok, true, safeString(commit));
      const done = await A.answer(commit.gate_id, ['approve'], 'approve', SID);
      assert.equal(done.ok, true, safeString(done));
      assert.equal(done.commitment.mode, 'audited');
      const listed = await A.door({ op: 'list' }, SID);
      assert.equal(listed.ok, true, safeString(listed));
      assert.ok(listed.commitments.some((c) => c.commit_id === S.commitId), 'the commitment is listed');
      const lic = licence.checkLicence(roomDir, [S.commitId]);
      assert.equal(lic.ok, true, safeString(lic));
      assert.equal(spyLog.length, 0, 'egress spy calls:\n' + callsSummary(spyLog));
      const cpCanary = cpLog.filter((c) => c.args.indexOf(CANARY) !== -1);
      assert.equal(cpCanary.length, 0, 'child_process calls with the canary:\n' + callsSummary(cpCanary));
    });

    await leg('Z3 override path with the canary: open, draw_commit override no_audit, approve, list; zero Brain, fetch, http, https, net and tls calls', async () => {
      spyLog.length = 0;
      cpLog.length = 0;
      const open = await A.door({ op: 'open', about_node_id: claims[1], commit_verb: 'adopt', statement: 'We adopt ' + CANARY + ' without an audit.' }, SID);
      assert.equal(open.ok, true, safeString(open));
      S.overrideCommitId = open.commit_id;
      const commit = await A.door({ op: 'draw_commit', commit_id: open.commit_id, override: 'no_audit' }, SID);
      assert.equal(commit.ok, true, safeString(commit));
      const done = await A.answer(commit.gate_id, ['approve'], 'approve', SID);
      assert.equal(done.ok, true, safeString(done));
      assert.equal(done.commitment.mode, 'override');
      const listed = await A.door({ op: 'list' }, SID);
      assert.equal(listed.ok, true, safeString(listed));
      assert.ok(listed.commitments.some((c) => c.commit_id === open.commit_id && c.mode === 'override'));
      assert.equal(spyLog.length, 0, 'egress spy calls:\n' + callsSummary(spyLog));
      const cpCanary = cpLog.filter((c) => c.args.indexOf(CANARY) !== -1);
      assert.equal(cpCanary.length, 0, 'child_process calls with the canary:\n' + callsSummary(cpCanary));
    });

    await leg('Z4 the decision_audit_override event and the decision_audit_requested events hold no canary', async () => {
      const rows = withDb(roomDir, (db) => db.prepare(
        "SELECT id, properties FROM nodes WHERE type = 'memory_event' AND json_extract(properties, '$.event_type') IN ('decision_audit_override', 'decision_audit_requested')"
      ).all());
      const overrides = rows.filter((r) => JSON.parse(r.properties).event_type === 'decision_audit_override');
      const requests = rows.filter((r) => JSON.parse(r.properties).event_type === 'decision_audit_requested');
      assert.equal(overrides.length, 1, 'one override event');
      assert.equal(JSON.parse(overrides[0].properties).commit_id, S.overrideCommitId);
      assert.ok(requests.length >= 2, 'one request event per open: ' + requests.length);
      for (const r of rows) {
        assert.equal(safeString(r).indexOf(CANARY), -1, 'event row holds the canary: ' + r.id);
        assert.equal(safeString(r).indexOf('CANARY407'), -1, 'event row holds the canary prefix: ' + r.id);
      }
    });

    await leg('Z5 decision-auditor grants Read only; the open dispatch names the local agent and no Brain route', async () => {
      const md = fs.readFileSync(path.join(REPO, 'agents', 'decision-auditor.md'), 'utf8');
      const fm = md.split(/^---\s*$/m)[1] || '';
      const tm = fm.match(/^tools:\s*\n((?:[ \t]+-[^\n]*\n)+)/m);
      assert.ok(tm, 'a tools list in the frontmatter');
      const tools = tm[1].split('\n').map((l) => l.replace(/^[ \t]*-[ \t]*/, '').trim()).filter(Boolean);
      assert.deepEqual(tools, ['Read']);
      assert.equal(/mcp__|brain_/.test(tm[1]), false);
      const d = S.openDispatch;
      assert.ok(d && typeof d === 'object', 'dispatch present');
      assert.equal(d.requires_host_dispatch, true);
      assert.equal(d.agent, 'decision-auditor');
      assert.equal(d.verdict, null);
      const txt = safeString(d).toLowerCase();
      for (const tok of ['brain', 'theo', 'http', 'mcp__', 'onrender']) {
        assert.equal(txt.indexOf(tok), -1, 'dispatch holds ' + tok);
      }
    });
  } finally {
    restoreAll();
  }

  await leg('Z6 every wrapped function is restored', async () => {
    assert.equal(restores.length, 0);
    const bc = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
    assert.equal(/log\.push/.test(String(bc.callTool)), false, 'brain-client.callTool restored');
    assert.equal(/log\.push/.test(String(http.request)), false, 'http.request restored');
  });

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  console.log('# pass ' + passed);
  console.log('# fail ' + failed);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  restoreAll();
  console.log('FAIL main ' + (err && err.stack ? err.stack : String(err)));
  process.exit(1);
});
