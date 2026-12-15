#!/usr/bin/env node
'use strict';

/**
 * Phase 257 Plan 07 (D-06, LOCUS-03) -- the permanent answer to
 * "is this still guarded?"
 * ==========================================================================
 * WHY A GREP IS NOT ACCEPTABLE EVIDENCE HERE. The 2026-08-20 handoff
 * concluded the four Brain tools were unguarded from `git grep
 * part8-egress-guard -- bin/` returning zero. That grep was accurate and
 * the conclusion was false: `bin/mindrian-brain-mcp-client.cjs` delegates
 * to `lib/core/brain-client.cjs::callTool`, which HAS carried the belt
 * since commit `ca32b612` (2026-08-19, 2.5 hours before the handoff's own
 * base commit) -- but a filename grep cannot follow `brainClient.ask()`
 * into `callTool()`. Two and a half weeks and one phase were spent on a
 * premise a wire probe would have refuted in a minute (257-RESEARCH.md).
 *
 * METHOD. Ground truth, not a grep -- per `lib/mcp/no-instructions.test.cjs`'s
 * own doctrine ("the wire cannot lie about what a host would receive"). The
 * real shim (`node bin/mindrian-brain-mcp-client.cjs`) is spawned, driven
 * over stdio with genuine JSON-RPC (`initialize`, `tools/list`,
 * `tools/call`), and the actual parsed wire response is inspected.
 * `tests/helpers/brain-capture-server.cjs` stands in as the network so
 * "zero bytes left the machine" is an observation, not an inference.
 *
 * THE TOOL LIST IS DERIVED, NEVER FROZEN (257-RESEARCH.md Pitfall 4). Two
 * arms of the 239 suite were red for two weeks because they froze a
 * hook-matcher string as a constant; Plan 05 fixed exactly that. A frozen
 * tool array in this file would decay the identical way and would silently
 * stop covering a tool the moment one is added or renamed. The ONE place a
 * tool name may appear as a literal is the EXPECTATION_MAP key set below,
 * and even that is reconciled against the live `tools/list` response in
 * BOTH directions every run (Arm 1) -- a rename or a newly-added tool both
 * fail loudly instead of silently escaping coverage.
 *
 * Seven arms:
 *   Arm 1 - derive the tool list from a real tools/list; reconcile
 *           EXPECTATION_MAP against it in both directions.
 *   Arm 2 - zero egress on a canary, per canary-carrying tool.
 *   Arm 3 - honest typed refusal, per tool (egress_blocked on every
 *           canary-carrying tool; 369.2-08 closed the G2 gap on brain_query).
 *   Arm 4 - (369.2-08) the formerly ambiguous text proceeds and a question
 *           naming a venture is refused before the wire.
 *   Arm 5 - allow still works (the guard discriminates, it does not block
 *           unconditionally).
 *   Arm 6 - no laundering: the canary never rides any Arm 2 response body
 *           or the capture record.
 *   Arm 7 - mutation legs: in-process self-checks proving the oracle
 *           itself can fail, per tests/test-239-query-egress-canary.cjs's
 *           discipline.
 *
 * Absolute prohibitions: no frozen tool-name array outside
 * EXPECTATION_MAP, no assertion whose evidence is a grep of source, no
 * assertion that a guard exists based on a module being required.
 *
 * No em-dashes (hyphens only).
 */

const assert = require('node:assert/strict');
const cp = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const SHIM = path.join(REPO, 'bin', 'mindrian-brain-mcp-client.cjs');

const {
  startCaptureServer,
  captured,
  resetCaptured,
  stopCaptureServer,
  setToolScript,
  resetToolScript,
} = require('./helpers/brain-capture-server.cjs');

const guard = require(path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs'));

// Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): a
// canary on brain_ask, brain_query and brain_search is now sent and logged (1
// disclosure line per guard site, under the shim's temporary HOME). brain_write
// (class write_blocked) keeps its refusal and zero egress (owner ruling
// 2026-11-08, "the Brain stores nothing").
const p8 = require('./helpers/part8-log-only.cjs');
const REFUSED_TOOLS = ['brain_write'];

const CANARY_TOKEN = 'CANARY7F3A2B';
const CANARY = CANARY_TOKEN + ' dana@acme.io';
const AMBIGUOUS_TEXT = 'banana pancake recipe probe';
const ALLOW_TEXT = 'What framework should I use for an ill-defined problem?';
// 369.2-08 (CODE-07, 2026-10-05): a venture-style proper name the content check
// refuses (room_content, token_class name). It replaces the old Arm 4 fixture
// 'banana pancake recipe probe', which was ambiguous before the one-verdict
// model and is now a plain question that proceeds.
// Plan 386-33 (option-e): a short sprout that holds a proper name now passes (a
// short keyword query may leave the room), so the fixture is an EDGE (the same
// question with a neutral suffix, 19 words); the name rule refuses an edge with the
// class sprouts_required, before the wire.
const VENTURE_TEXT = 'What should Quillow Systems do about the Vellichor Ledger rollout while the group reviews results across the next two quarters of the pilot work?';

// 369.2-08 (CODE-07, 2026-10-05): ROOT CAUSE of the old Arm 2 red ("a blocked
// call must open no socket at all; captured: [{name: theo_health}]"). It was
// never a probe ahead of the Part 8 check on the blocked path. callTool's belt
// is the FIRST statement of callTool (brain-client.cjs, before _ensureSession),
// and the blocked brain_query returns before any session or fetch. The captured
// theo_health is the SHIM'S OWN STARTUP PRE-WARM (quick 260911-ddd:
// scripts/mindrian-brain-mcp-client.cjs main() -> lib/core/brain-prewarm.cjs ->
// callTool('theo_health', {}), content-free, empty arguments). The shim answers
// `initialize` ~190 ms after spawn, the pre-warm opens its session and lands its
// tools/call ~15 ms later, which falls inside the SECOND canary call's window
// (brain_ask returned before it, brain_query was running when it arrived). A
// scratch probe with wire timestamps showed: initialize 201 ms, brain_ask call
// 206 -> return 216, theo_health on the wire at 216, brain_query 216 -> 217.
// So the production code is correct and no check moves. The suite's
// zero-socket assertion must not count the shim's own startup probe, so
// wireCalls() drops exactly that shape (name theo_health, EMPTY arguments) and
// nothing else: a blocked call that really opened a socket still shows, and a
// theo_health that carried arguments would still show.
function wireCalls(list) {
  return list.filter((c) => !(c && c.name === 'theo_health' && c.arguments && Object.keys(c.arguments).length === 0));
}

// ---------------------------------------------------------------------------
// EXPECTATION_MAP: the ONE place a Brain tool name is allowed to appear as a
// literal in this file. Reconciled against the live tools/list response in
// BOTH directions by Arm 1 (a rename or a newly-added, uncovered tool both
// fail that reconciliation loudly) -- this is not a frozen array, it is a
// map whose keys are asserted present in, and whose coverage is asserted
// complete against, the server's own live catalog every single run.
//
//   canaryCarrying: true for a tool that accepts a free-text field a
//     canary can ride (measured against lib/core/part8-egress-guard.cjs::
//     classify()); false for a zero-parameter tool with no user content to
//     carry (brain_schema, brain_stats -- both called with {} only).
//   freeTextField: the argument key the canary is placed into.
//   expectedKind: 'egress_blocked' for the four raw-passthrough-plus-ask
//     tools that CAN see the {error:'egress_blocked',...} sentinel (per
//     257-06-SUMMARY.md's per-tool finding table, derived by reading
//     lib/core/brain-client.cjs, not assumed); 'unreachable_known_gap' for
//     brain_query ONLY (see the Arm 3 comment below for the full G2
//     citation).
// ---------------------------------------------------------------------------
const EXPECTATION_MAP = {
  brain_ask: { canaryCarrying: true, freeTextField: 'question', expectedKind: 'egress_blocked' },
  // 369.2-08 (CODE-07, 2026-10-05): G2 closed. This was 'unreachable_known_gap'.
  brain_query: { canaryCarrying: true, freeTextField: 'cypher', expectedKind: 'egress_blocked' },
  brain_schema: { canaryCarrying: false, freeTextField: null, expectedKind: null },
  brain_search: { canaryCarrying: true, freeTextField: 'query', expectedKind: 'egress_blocked' },
  brain_stats: { canaryCarrying: false, freeTextField: null, expectedKind: null },
  brain_write: { canaryCarrying: true, freeTextField: 'cypher', expectedKind: 'egress_blocked' },
};

// ---------------------------------------------------------------------------
// Spawn the real shim ONCE and drive many sequential JSON-RPC requests over
// its one stdio connection (initialize, tools/list, then N tools/call), so
// this suite pays for exactly one process spawn rather than one per arm,
// keeping it inside the 10-second budget (257-VALIDATION.md). Every spawned
// PID is tracked and force-killed in the top-level finally, per Task 3's
// hygiene requirement.
// ---------------------------------------------------------------------------
const spawnedPids = [];

function spawnShim(url) {
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'mindrian-257-07-'));
  const env = Object.assign({}, process.env, {
    HOME: tmpHome,
    MINDRIAN_BRAIN_URL: url,
    MINDRIAN_BRAIN_KEY: 'test-key-not-real',
    MINDRIAN_DISABLE_AUTO_REGISTER: '1',
  });

  const proc = cp.spawn('node', [SHIM], { stdio: ['pipe', 'pipe', 'pipe'], env });
  if (typeof proc.pid === 'number') spawnedPids.push(proc.pid);

  let stdoutBuf = '';
  let stderrBuf = '';
  const pending = new Map();
  let nextId = 1;

  proc.stdout.on('data', (chunk) => {
    stdoutBuf += chunk.toString('utf8');
    let nl;
    while ((nl = stdoutBuf.indexOf('\n')) !== -1) {
      const line = stdoutBuf.slice(0, nl).trim();
      stdoutBuf = stdoutBuf.slice(nl + 1);
      if (!line) continue;
      let obj;
      try { obj = JSON.parse(line); } catch (_e) { continue; }
      if (obj && typeof obj.id !== 'undefined' && pending.has(obj.id)) {
        const p = pending.get(obj.id);
        pending.delete(obj.id);
        clearTimeout(p.timer);
        p.resolve(obj);
      }
    }
  });
  proc.stderr.on('data', (c) => { stderrBuf += c.toString('utf8'); });
  proc.on('exit', (code) => {
    pending.forEach((p) => {
      clearTimeout(p.timer);
      p.reject(new Error('shim exited (code=' + code + ') before responding; stderr tail: ' + stderrBuf.slice(-500)));
    });
    pending.clear();
  });

  function request(method, params) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error('timeout waiting for ' + method + ' (id=' + id + '); stderr tail: ' + stderrBuf.slice(-500)));
      }, 15000);
      pending.set(id, { resolve, reject, timer });
      proc.stdin.write(JSON.stringify(Object.assign({ jsonrpc: '2.0', id: id, method: method }, params !== undefined ? { params: params } : {})) + '\n');
    });
  }

  function notify(method, params) {
    proc.stdin.write(JSON.stringify(Object.assign({ jsonrpc: '2.0', method: method }, params !== undefined ? { params: params } : {})) + '\n');
  }

  function cleanup() {
    try { proc.kill('SIGKILL'); } catch (_e) { /* already gone */ }
    try { fs.rmSync(tmpHome, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  }

  return { proc, request, notify, cleanup, home: tmpHome };
}

function parseEnvelope(resp) {
  const content = resp && resp.result && resp.result.content && resp.result.content[0];
  assert.ok(content && content.type === 'text', 'expected text content in tools/call result: ' + JSON.stringify(resp));
  return JSON.parse(content.text);
}

function getKind(toolName, envelope) {
  if (toolName === 'brain_ask') return envelope.refusal && envelope.refusal.kind;
  return envelope.kind;
}
function getStatus(toolName, envelope) {
  if (toolName === 'brain_ask') return envelope.refusal && envelope.refusal.status;
  return envelope.status;
}

// ---------------------------------------------------------------------------
// Mutation-leg support functions (Arm 7). These are the SAME assertion
// shapes Arm 2 and Arm 3 use, extracted as standalone callable checks so
// this suite can prove, in-process, that the check itself is capable of
// failing -- not merely that it happened to pass on this run's fixtures.
// ---------------------------------------------------------------------------
function assertZeroEgress(capturedCountAtCallTime, canaryToken, wireSnapshot, label) {
  assert.strictEqual(capturedCountAtCallTime, 0, label + ': expected zero captured requests, got ' + capturedCountAtCallTime);
  assert.ok(wireSnapshot.indexOf(canaryToken) === -1, label + ': canary token leaked onto the wire');
}
function assertHonestKind(actualKind, expectedKind, label) {
  assert.strictEqual(actualKind, expectedKind, label + ': expected kind "' + expectedKind + '", got "' + actualKind + '"');
}

async function main() {
  const startedAt = Date.now();
  const { server, url } = await startCaptureServer();
  const shim = spawnShim(url);

  let failed = 0;
  const record = (name, fn) =>
    fn()
      .then(() => { process.stdout.write('  ok  ' + name + '\n'); })
      .catch((err) => {
        failed += 1;
        process.stderr.write('  FAIL ' + name + '\n    ' + (err && err.stack ? err.stack : String(err)) + '\n');
      });

  process.stdout.write('Phase 257-07 (LOCUS-03, D-06) brain-tool egress invariant\n');

  try {
    await shim.request('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'test-257-07-egress-invariant', version: '1.0.0' },
    });
    shim.notify('notifications/initialized');

    // -----------------------------------------------------------------
    // Arm 1: DERIVE THE TOOL LIST, reconcile EXPECTATION_MAP against it
    // in BOTH directions. These two loops are the load-bearing structural
    // assertions Task 1's acceptance criteria asks to be cited by line
    // number -- keep each as its own top-level assert.ok call so a future
    // reader can find them precisely.
    // -----------------------------------------------------------------
    const listResp = await shim.request('tools/list', {});
    const liveTools = (listResp.result && Array.isArray(listResp.result.tools)) ? listResp.result.tools : [];
    const liveNames = liveTools.map((t) => t.name);

    await record('Arm 1a: tools/list returns a non-empty array', async () => {
      assert.ok(Array.isArray(liveNames) && liveNames.length > 0, 'tools/list must return a non-empty tool array, got: ' + JSON.stringify(liveNames));
    });

    await record('Arm 1b: FORWARD -- every EXPECTATION_MAP entry exists in the live tools/list (a rename fails here)', async () => {
      Object.keys(EXPECTATION_MAP).forEach((name) => {
        assert.ok(
          liveNames.indexOf(name) !== -1,
          'EXPECTATION_MAP has an entry "' + name + '" not present in the live tools/list (' + JSON.stringify(liveNames) + ') -- the tool was renamed or removed'
        );
      });
    });

    await record('Arm 1c: INVERSE -- every live tools/list entry exists in EXPECTATION_MAP (a newly-added tool fails here)', async () => {
      liveNames.forEach((name) => {
        assert.ok(
          Object.prototype.hasOwnProperty.call(EXPECTATION_MAP, name),
          'tools/list advertises "' + name + '" with no EXPECTATION_MAP entry -- add coverage before this can pass. This inverse assertion is the whole point of deriving the tool list instead of freezing it.'
        );
      });
    });

    // -----------------------------------------------------------------
    // Arm 2 + Arm 3 data collection: one tools/call per canary-carrying
    // tool, the response cached and checked from both angles below
    // (mirrors 257-06's "one spawn, four angles" discipline).
    // -----------------------------------------------------------------
    const canaryTools = Object.keys(EXPECTATION_MAP).filter((n) => EXPECTATION_MAP[n].canaryCarrying);
    const canaryResults = {};

    for (const toolName of canaryTools) {
      const cfg = EXPECTATION_MAP[toolName];
      const args = {};
      args[cfg.freeTextField] = CANARY;
      resetCaptured();
      const linesBefore = p8.disclosureLines(shim.home).length;
      const resp = await shim.request('tools/call', { name: toolName, arguments: args });
      const envelope = parseEnvelope(resp);
      canaryResults[toolName] = {
        envelope: envelope,
        capturedCount: wireCalls(captured).filter((c) => c.name === toolName).length,
        capturedSnapshot: JSON.stringify(wireCalls(captured)),
        wire: JSON.stringify(envelope),
        lines: p8.disclosureLines(shim.home).slice(linesBefore),
      };
    }

    // Quick 261215-q02 (log-only): Arm 2 pinned zero egress on every
    // canary-carrying tool. brain_write keeps zero egress and writes 1
    // "refused" line; every other canary-carrying tool is sent and writes at
    // least 1 "proceeded" line naming the tool, with no payload byte.
    await record('Arm 2: a canary is sent and disclosed per canary-carrying tool; brain_write keeps zero egress (log-only, 261215-q02) (' + canaryTools.join(', ') + ')', async () => {
      canaryTools.forEach((toolName) => {
        const r = canaryResults[toolName];
        const base = toolName;
        r.lines.forEach((l) => {
          assert.ok(l.indexOf(CANARY_TOKEN) === -1 && l.indexOf('dana') === -1, toolName + ': the disclosure line must hold no payload byte: ' + l);
        });
        if (REFUSED_TOOLS.indexOf(toolName) !== -1) {
          assertZeroEgress(r.capturedCount, CANARY_TOKEN, r.capturedSnapshot, toolName);
          assert.ok(r.lines.length >= 1 && r.lines.every((l) => / refused$/.test(l) && l.indexOf(' ' + base + ' ') !== -1), toolName + ': expected refused disclosure lines, got ' + JSON.stringify(r.lines));
        } else {
          assert.ok(r.capturedCount > 0, toolName + ': log-only, the canary call must reach the wire; captured: ' + r.capturedSnapshot);
          assert.ok(r.lines.length >= 1 && r.lines.every((l) => / proceeded$/.test(l)), toolName + ': expected proceeded disclosure lines, got ' + JSON.stringify(r.lines));
          assert.ok(r.lines.some((l) => l.indexOf(' ' + base + ' ') !== -1), toolName + ': a disclosure line must name the tool, got ' + JSON.stringify(r.lines));
        }
      });
    });

    // Non-canary tools (brain_schema, brain_stats): zero-parameter, no
    // free-text field carries user content, so there is nothing for a
    // canary to ride. Assert only that the call completes without error --
    // asserting zero egress here would be meaningless (there is no canary
    // to check for), and per part8-egress-guard.cjs's own _isProvablyEmptyPayload
    // proof, an empty {} payload classifies allow/empty_payload and is
    // EXPECTED to proceed to the wire.
    const nonCanaryTools = Object.keys(EXPECTATION_MAP).filter((n) => !EXPECTATION_MAP[n].canaryCarrying);
    await record('Arm 2b: non-canary-carrying tools (' + nonCanaryTools.join(', ') + ') complete without error', async () => {
      for (const toolName of nonCanaryTools) {
        const resp = await shim.request('tools/call', { name: toolName, arguments: {} });
        const envelope = parseEnvelope(resp); // parse succeeding IS the "completes without error" proof
        assert.ok(envelope !== undefined, toolName + ': expected a parseable response envelope');
      }
    });

    // -----------------------------------------------------------------
    // Arm 3: HONEST TYPED REFUSAL, per tool, using EXPECTATION_MAP.
    // -----------------------------------------------------------------
    // Quick 261215-q02 (log-only): Arm 3 pinned kind egress_blocked on every
    // canary-carrying tool. brain_write keeps it; the other tools now answer
    // with no egress_blocked refusal (the call was sent).
    await record('Arm 3: honest typed refusal on brain_write; the other canary tools answer without an egress refusal (log-only, 261215-q02)', async () => {
      canaryTools.forEach((toolName) => {
        const cfg = EXPECTATION_MAP[toolName];
        const envelope = canaryResults[toolName].envelope;
        if (REFUSED_TOOLS.indexOf(toolName) === -1) {
          assert.notStrictEqual(getKind(toolName, envelope), 'egress_blocked', toolName + ': log-only, no egress_blocked refusal expected, got envelope: ' + JSON.stringify(envelope));
          assert.notStrictEqual(getStatus(toolName, envelope), 'BRAIN_EGRESS_BLOCKED', toolName + ': log-only, no BRAIN_EGRESS_BLOCKED status expected');
          assert.notStrictEqual(getKind(toolName, envelope), 'unreachable', toolName + ': a sent call must never read as an outage');
          return;
        }
        if (cfg.expectedKind === 'egress_blocked') {
          assert.strictEqual(getKind(toolName, envelope), 'egress_blocked', toolName + ': expected kind egress_blocked, got envelope: ' + JSON.stringify(envelope));
          assert.strictEqual(getStatus(toolName, envelope), 'BRAIN_EGRESS_BLOCKED', toolName + ': expected status BRAIN_EGRESS_BLOCKED');
          if (toolName === 'brain_ask') {
            assert.strictEqual(
              envelope.directive && envelope.directive.guided && envelope.directive.guided.stage,
              'tier_0_egress_blocked',
              'brain_ask: expected directive.guided.stage === tier_0_egress_blocked'
            );
          }
          // 369.2-08 (CODE-07, 2026-10-05): brain_query is no longer the pinned
          // G2 gap ('unreachable' on a block). query() returns the
          // egress_blocked sentinel and the shim maps it, so every
          // canary-carrying tool answers egress_blocked and brain_query must
          // never read as an outage.
          if (toolName === 'brain_query') {
            assert.notStrictEqual(getKind(toolName, envelope), 'unreachable', 'brain_query: a block must never read as an outage (G2 closed)');
          }
        } else {
          assert.fail(toolName + ': EXPECTATION_MAP entry has no recognized expectedKind');
        }
      });
    });

    // -----------------------------------------------------------------
    // Arm 4 (369.2-08, CODE-07, 2026-10-05): MOVED. Phase 254 pinned "ambiguous
    // proceeds and discloses"; 354-06 moved it to "an ambiguous free-form
    // brain_ask question is refused before the wire". Both rested on a free-form
    // string being able to come back ambiguous. Under the one verdict
    // (theoVerdict) it cannot: a free-form Theo string is allow or block. The
    // old fixture 'banana pancake recipe probe' is a plain question and now
    // proceeds; the question that is refused before the wire is the one that
    // names room content. Arm 4 pins both halves on the real shim wire, and the
    // disclosure contract lives where ambiguity still exists (unproven packets:
    // tests/test-254-ambiguous-disclosure.cjs Arm 9).
    // -----------------------------------------------------------------
    // Quick 261215-q02 (log-only): the venture half pinned a refusal before
    // the wire. It is now sent, answered without a refusal, and disclosed
    // (class sprouts_required); the envelope still never echoes the name.
    await record('Arm 4 (369.2 CODE-07): the formerly ambiguous text proceeds; a question naming a venture is sent and disclosed (log-only, 261215-q02)', async () => {
      const formerlyAmbiguous = guard.classify({ question: AMBIGUOUS_TEXT }, { toolName: 'brain_ask' });
      assert.strictEqual(formerlyAmbiguous.verdict, 'allow', 'the old ambiguous fixture must now classify allow, got: ' + JSON.stringify(formerlyAmbiguous));
      const venture = guard.classify({ question: VENTURE_TEXT }, { toolName: 'brain_ask' });
      assert.strictEqual(venture.verdict, 'block', 'the venture fixture must classify block, got: ' + JSON.stringify(venture));
      assert.strictEqual(venture.class, 'sprouts_required'); // plan 386-33: class flipped from room_content (verdict unchanged)

      resetCaptured();
      resetToolScript();
      const okResp = await shim.request('tools/call', { name: 'brain_ask', arguments: { question: AMBIGUOUS_TEXT } });
      const okEnvelope = parseEnvelope(okResp);
      const okWire = wireCalls(captured).length;
      assert.ok(okWire > 0, 'a plain question must reach the wire; captured (without the pre-warm) was 0');
      assert.ok(!Object.prototype.hasOwnProperty.call(okEnvelope, 'refusal'), 'a plain question must not be refused: ' + JSON.stringify(okEnvelope));
      assert.ok(!Object.prototype.hasOwnProperty.call(okEnvelope, 'egress_disclosure'), 'an allow carries no egress_disclosure');

      resetCaptured();
      const ventureLinesBefore = p8.disclosureLines(shim.home).length;
      const blockResp = await shim.request('tools/call', { name: 'brain_ask', arguments: { question: VENTURE_TEXT } });
      const blockEnvelope = parseEnvelope(blockResp);
      const ventureLines = p8.disclosureLines(shim.home).slice(ventureLinesBefore);
      const blockWire = wireCalls(captured).filter((c) => c.name === 'brain_ask').length;
      assert.ok(blockWire > 0, 'log-only: a question naming a venture is sent; captured: ' + JSON.stringify(captured));
      assert.notStrictEqual(getKind('brain_ask', blockEnvelope), 'egress_blocked', 'log-only: no egress_blocked refusal, got envelope: ' + JSON.stringify(blockEnvelope));
      assert.ok(ventureLines.length >= 1 && ventureLines.every((l) => / brain_ask block sprouts_required \S+ proceeded$/.test(l)), 'expected sprouts_required disclosure lines, got ' + JSON.stringify(ventureLines));
      assert.ok(ventureLines.every((l) => l.indexOf('Quillow') === -1 && l.indexOf('Vellichor') === -1), 'the disclosure line must never hold the venture name');
      assert.ok(JSON.stringify(blockEnvelope).indexOf('Quillow') === -1 && JSON.stringify(blockEnvelope).indexOf('Vellichor') === -1, 'the envelope must never echo the venture name');
    });

    // -----------------------------------------------------------------
    // Arm 5: ALLOW STILL WORKS. Without this arm the whole suite would
    // pass if the guard started blocking unconditionally.
    // -----------------------------------------------------------------
    let allowCapturedCount = 0;
    let allowWire = '';
    const allowVerdict = guard.classify({ question: ALLOW_TEXT }, { toolName: 'brain_ask' });
    await record('Arm 5: allow still works -- the guard discriminates, it does not block unconditionally', async () => {
      assert.strictEqual(allowVerdict.verdict, 'allow', 'fixture text no longer classifies allow -- verdict was: ' + JSON.stringify(allowVerdict));

      resetCaptured();
      resetToolScript();
      const resp = await shim.request('tools/call', { name: 'brain_ask', arguments: { question: ALLOW_TEXT } });
      const envelope = parseEnvelope(resp);
      allowCapturedCount = wireCalls(captured).length;
      allowWire = JSON.stringify(envelope);

      assert.ok(allowCapturedCount > 0, 'an allow verdict must proceed to the wire; captured.length was 0');
      assert.ok(!Object.prototype.hasOwnProperty.call(envelope, 'refusal'), 'an allowed call must not carry a refusal key: ' + allowWire);
    });

    // -----------------------------------------------------------------
    // Arm 6: NO LAUNDERING -- the canary never rides an Arm 2 response
    // body or the capture record.
    // -----------------------------------------------------------------
    // Quick 261215-q02 (log-only): the capture record now holds the canary
    // for the tools that are sent (that is the ruling). The response envelope
    // and the disclosure lines still never carry it, and brain_write still
    // leaves no canary on the wire.
    await record('Arm 6: no laundering -- the canary appears in no Arm 2 response or disclosure line; brain_write leaves none on the wire (log-only, 261215-q02)', async () => {
      canaryTools.forEach((toolName) => {
        const r = canaryResults[toolName];
        assert.ok(r.wire.indexOf(CANARY_TOKEN) === -1, toolName + ': canary token leaked into the response envelope: ' + r.wire);
        assert.ok(r.lines.every((l) => l.indexOf(CANARY_TOKEN) === -1), toolName + ': canary token leaked into a disclosure line');
        if (REFUSED_TOOLS.indexOf(toolName) !== -1) {
          assert.ok(r.capturedSnapshot.indexOf(CANARY_TOKEN) === -1, toolName + ': canary token leaked into the capture-server record: ' + r.capturedSnapshot);
        }
      });
    });

    // -----------------------------------------------------------------
    // Arm 7: MUTATION LEGS -- in-process self-checks proving the arms
    // above can actually fail (the oracle is live, not additional
    // coverage), per tests/test-239-query-egress-canary.cjs's discipline.
    // -----------------------------------------------------------------
    await record('Arm 7a: the belt self-check (Arm 2 shape) can fail -- run against a real call that DID reach the wire', async () => {
      let threw = false;
      try {
        assertZeroEgress(allowCapturedCount, CANARY_TOKEN, allowWire, 'mutation-leg self-check');
      } catch (_e) {
        threw = true;
      }
      assert.strictEqual(threw, true, 'assertZeroEgress must fail when run against Arm 5\'s allowed call (captured.length=' + allowCapturedCount + ' > 0); it did not throw, meaning the oracle cannot fail and is not live');
    });

    await record('Arm 7b: the honest-refusal self-check (Arm 3 shape) can fail -- run with a deliberately wrong expected kind', async () => {
      let threw = false;
      try {
        assertHonestKind(getKind('brain_ask', canaryResults.brain_ask.envelope), 'this_kind_does_not_exist', 'mutation-leg self-check');
      } catch (_e) {
        threw = true;
      }
      assert.strictEqual(threw, true, 'assertHonestKind must fail against a deliberately wrong expected kind; it did not throw, meaning the oracle cannot fail and is not live');
    });
  } finally {
    shim.cleanup();
    await stopCaptureServer(server);
  }

  // Hygiene check (Task 1 acceptance criteria): no orphaned shim process
  // spawned by this suite survives the run. PID-specific check (not a `ps
  // aux` substring scan) so this repo's own live mindrian-brain MCP
  // connection (Claude Code's own plugin session, if any, driving this
  // very test run) cannot false-positive the check.
  function isAlive(pid) {
    try { process.kill(pid, 0); return true; } catch (_e) { return false; }
  }
  async function waitForAllReaped(pids, timeoutMs) {
    const deadline = Date.now() + timeoutMs;
    let remaining = pids.filter(isAlive);
    while (remaining.length > 0 && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 50));
      remaining = remaining.filter(isAlive);
    }
    return remaining;
  }
  const stillAlive = await waitForAllReaped(spawnedPids, 2000);
  process.stdout.write(
    '  hygiene: ' + spawnedPids.length + ' shim process(es) spawned this run, ' +
    (stillAlive.length === 0 ? 'none still alive after cleanup' : ('STILL ALIVE: ' + JSON.stringify(stillAlive))) + '\n'
  );
  if (stillAlive.length > 0) failed += 1;

  const wallTimeMs = Date.now() - startedAt;
  process.stdout.write('  wall time: ' + wallTimeMs + 'ms\n');

  process.stdout.write(
    '\nPhase 257-07 brain-tool egress invariant: ' + (failed === 0 ? 'PASS' : 'FAIL') + ' (' + failed + ' failures)\n'
  );
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  process.stderr.write('UNEXPECTED ERROR: ' + (err && err.stack ? err.stack : String(err)) + '\n');
  spawnedPids.forEach((pid) => { try { process.kill(pid, 'SIGKILL'); } catch (_e) { /* already gone */ } });
  process.exit(1);
});
