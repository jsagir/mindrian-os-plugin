#!/usr/bin/env node
// Phase 198 SPEC-5 -- thin-plugin adapter (hooks carry zero business logic).
// Real behavior (D-06): a measured check over the MIGRATED hook surfaces
// data/hooks-markers.json's own _mcpFirst198Migrated marker names (moved out
// of hooks/hooks.json by quick task 260911-juq so the hook loader stops
// warning on unknown top-level keys) -- an import
// audit (no `require(...lib/core/...)` / `lib/workflow` / `lib/memory`
// business module from a hook script's own text) plus a line-count budget --
// proves those scripts wake, query mindrian-core, and render its response,
// without carrying session/filing/gate business logic in-process. Migration
// order is D-05: statusline + SessionStart FIRST (198-08, enumerated below).
// The 198-09 Stop wave (scripts/on-stop) was removed by Phase 414 D1: Stop
// has one CLI close-out path, the legacy on-stop body, so on-stop is no
// longer a migrated surface.
//
// This suite is the CI guard against re-fattening (T-198-13): it runs the
// real audit against the real committed files (proving today's tree is
// clean), plus a hermetic fixture-based proof that the guard actually FIRES
// on a forbidden import (never mutates the real tracked scripts).
//
// Node built-in test runner + assert only. No em-dashes. CJS only.
'use strict';

const { test: nodeTest } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..');

let audit;
try {
  audit = require('../lib/mcp/hook-adapter-audit.cjs');
} catch (e) {
  console.log('SKIP: test-198-adapter-budget -- lib/mcp/hook-adapter-audit.cjs not present yet. ' + (e.code || e.message));
  process.exit(0);
}

const hasAuditApi = typeof audit.auditHookScripts === 'function'
  && typeof audit.lineCountBudget === 'function'
  && typeof audit.checkAdapterBudget === 'function'
  && typeof audit.migratedSurfaces === 'function';
if (!hasAuditApi) {
  console.log('SKIP: test-198-adapter-budget -- hook-adapter-audit.cjs present but audit API not exported yet.');
  process.exit(0);
}

// Count the subtests so the summary line at the bottom reports real numbers.
// A subtest counts as passed only when its body resolves. Every test(...) call
// site below stays as written; this wrapper hands the body to node:test.
let declared = 0;
let passed = 0;
function test(name, fn) {
  declared += 1;
  return nodeTest(name, async (t) => {
    await fn(t);
    passed += 1;
  });
}

const EXPECTED_MIGRATED_SURFACES = [
  'scripts/statusline-mos-dispatch',
  'scripts/sessionstart-coordinator.cjs',
];

// check-card-fire.cjs and hmi-compliance-poll.cjs stay SEPARATE Stop hook
// entries -- neither is a thin-adapter shape (Phase 414 D1: check-card-fire
// runs its full predicate on every flag value).
const FORBIDDEN_STOP_GATE_HINTS = [
  'check-card-fire.cjs',
  'hmi-compliance-poll.cjs',
];

test('migratedSurfaces() enumerates statusline + SessionStart (D-05), never on-stop (Phase 414 D1) or check-card-fire.cjs', () => {
  const surfaces = audit.migratedSurfaces();
  assert.deepEqual(
    surfaces.slice().sort(),
    EXPECTED_MIGRATED_SURFACES.slice().sort(),
    'exactly the two D-05 migrated surfaces, nothing more'
  );
  for (const hint of FORBIDDEN_STOP_GATE_HINTS) {
    assert.ok(
      !surfaces.some((s) => s.indexOf(hint) !== -1),
      'this script must never be enumerated as a migrated thin adapter: ' + hint
    );
  }
});

test('checkAdapterBudget() passes against the real committed tree today', () => {
  const result = audit.checkAdapterBudget();
  assert.equal(result.pass, true, 'combined import-audit + line-budget gate is green: ' + JSON.stringify(result));
  for (const f of result.importAudit.files) {
    assert.equal(f.pass, true, f.script + ' import audit: ' + (f.violation || 'ok'));
  }
  for (const f of result.lineBudget.files) {
    assert.equal(f.pass, true, f.script + ' line budget: ' + f.lines + ' <= ' + f.budget);
  }
});

test('import audit uses a comment-stripped match -- a header comment naming lib/core does not self-invalidate the gate', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p198-08-audit-'));
  const fixturePath = path.join(dir, 'fixture-comment-only.cjs');
  fs.writeFileSync(
    fixturePath,
    "'use strict';\n"
    + "// D-06 note: this comment deliberately mentions require('../lib/core/navigation.cjs')\n"
    + "// as PROSE, never as a real import -- the audit must not self-invalidate on it.\n"
    + "const { isMcpFirst } = require('../lib/mcp/mcp-first-flag.cjs');\n"
    + "module.exports = { isMcpFirst };\n"
  );
  const result = audit.auditHookScripts({ surfaces: [fixturePath] });
  assert.equal(result.pass, true, 'a comment-only mention of lib/core must not fail the audit: ' + JSON.stringify(result.files));
});

test('import audit FAILS on a real (non-comment) lib/core require -- guard is live (hermetic fixture, never mutates the real tracked file)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p198-08-audit-'));
  const fixturePath = path.join(dir, 'fixture-violation.cjs');
  fs.writeFileSync(
    fixturePath,
    "'use strict';\n"
    + "const navigation = require('../lib/core/navigation.cjs');\n"
    + "module.exports = { navigation };\n"
  );
  const result = audit.auditHookScripts({ surfaces: [fixturePath] });
  assert.equal(result.pass, false, 'a real lib/core require must fail the audit');
  assert.equal(result.files[0].pass, false);
  assert.ok(result.files[0].violation && result.files[0].violation.indexOf('lib/core') !== -1);
});

test('import audit FAILS on lib/workflow and lib/memory requires too (not just lib/core)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p198-08-audit-'));
  const workflowFixture = path.join(dir, 'fixture-workflow.cjs');
  const memoryFixture = path.join(dir, 'fixture-memory.cjs');
  fs.writeFileSync(workflowFixture, "const x = require('../lib/workflow/command-resolver.cjs');\n");
  fs.writeFileSync(memoryFixture, "const y = require('../lib/memory/foo.cjs');\n");
  const result = audit.auditHookScripts({ surfaces: [workflowFixture, memoryFixture] });
  assert.equal(result.pass, false);
  assert.equal(result.files[0].pass, false, 'lib/workflow require must fail');
  assert.equal(result.files[1].pass, false, 'lib/memory require must fail');
});

test('import audit does NOT flag lib/mcp/* adapter plumbing (only lib/core, lib/workflow, lib/memory are forbidden)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p198-08-audit-'));
  const fixturePath = path.join(dir, 'fixture-adapter-plumbing.cjs');
  fs.writeFileSync(
    fixturePath,
    "const { wakeDaemon, queryDaemon } = require('../lib/mcp/adapter-client.cjs');\n"
    + "const { isMcpFirst } = require('../lib/mcp/mcp-first-flag.cjs');\n"
  );
  const result = audit.auditHookScripts({ surfaces: [fixturePath] });
  assert.equal(result.pass, true, 'lib/mcp/* requires are adapter plumbing, not a D-06 violation: ' + JSON.stringify(result.files));
});

test('line-count budget FAILS a script that exceeds its recorded ceiling', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p198-08-budget-'));
  const fixturePath = path.join(dir, 'fixture-oversized.cjs');
  // LINE_BUDGETS keys off the exact script string -- reuse a real key so the
  // ceiling lookup succeeds, but point `root` at the fixture dir so the file
  // actually read is the oversized synthetic one, never the real tracked file.
  const scriptKey = 'scripts/statusline-mos-dispatch';
  fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
  fs.writeFileSync(path.join(dir, scriptKey), '// line\n'.repeat(500));
  const result = audit.lineCountBudget({ surfaces: [scriptKey], root: dir });
  assert.equal(result.pass, false, 'a 500-line file must exceed the 150-line statusline budget');
  assert.equal(result.files[0].pass, false);
  assert.ok(result.files[0].lines > result.files[0].budget);
});

test('line-count budget FAILS closed on a surface with no recorded budget (never silently unbudgeted)', () => {
  const result = audit.lineCountBudget({ surfaces: ['scripts/some-future-migrated-script.cjs'] });
  assert.equal(result.pass, false);
  assert.equal(result.files[0].budget, null);
});

// Phase 414 D1: the on-stop flag branch is gone; the marker no longer names on-stop.
test('data/hooks-markers.json _mcpFirst198Migrated does not name scripts/on-stop; hooks.json Stop matcher still dispatches run-hook.cmd on-stop', () => {
  const hooksMarkersPath = path.join(REPO_ROOT, 'data', 'hooks-markers.json');
  const hooksJsonPath = path.join(REPO_ROOT, 'hooks', 'hooks.json');
  const markers = JSON.parse(fs.readFileSync(hooksMarkersPath, 'utf8'));
  const parsed = JSON.parse(fs.readFileSync(hooksJsonPath, 'utf8'));
  const surfaces = (markers._mcpFirst198Migrated && markers._mcpFirst198Migrated.surfaces) || [];
  assert.ok(
    !surfaces.some((s) => s && s.script === 'scripts/on-stop'),
    'data/hooks-markers.json _mcpFirst198Migrated.surfaces must not name scripts/on-stop'
  );
  const stopBlock = (parsed.hooks && parsed.hooks.Stop) || [];
  const dispatchesOnStop = stopBlock.some((entry) =>
    (entry.hooks || []).some((h) => typeof h.command === 'string' && h.command.indexOf('run-hook.cmd" on-stop') !== -1)
  );
  assert.ok(dispatchesOnStop, 'the Stop matcher must still dispatch run-hook.cmd on-stop (form unchanged)');
});

// ---------------------------------------------------------------------------
// The 2026-07-03 "Stop hook forcing irrelevant Decision Gate cards" replay
// (.planning/STATE.md; feedback_1_15_enforcement_regression_watch.md): a Stop
// event with NOTHING material pending must return { fire: false } through
// handleStopEvent -- the card-misfire regression class must be FIXED by the
// D-05 move, never re-created by it.
// ---------------------------------------------------------------------------

let stopGateHandler;
try {
  stopGateHandler = require('../lib/mcp/stop-gate-handler.cjs');
} catch (_e) {
  stopGateHandler = null;
}

// Hermetic room fixture: handleStopEvent's business close-out writes real
// files (STATE.md, .mindrian/session-snapshot.json) into whatever room it
// resolves. Point CLAUDE_ACTIVE_ROOM (resolveActiveRoom's top-precedence
// override) at a throwaway tmpdir for the DURATION of these two tests only,
// so a test run NEVER touches the operator's real ~/MindrianRooms/* data.
function withHermeticActiveRoom(fn) {
  return async () => {
    const previous = process.env.CLAUDE_ACTIVE_ROOM;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p198-09-stopgate-'));
    process.env.CLAUDE_ACTIVE_ROOM = dir;
    try {
      await fn();
    } finally {
      if (previous === undefined) delete process.env.CLAUDE_ACTIVE_ROOM;
      else process.env.CLAUDE_ACTIVE_ROOM = previous;
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_e) { /* best-effort */ }
    }
  };
}

test(
  '2026-07-03 replay: a Stop event with nothing material pending returns { fire: false } through handleStopEvent',
  withHermeticActiveRoom(async () => {
    if (!stopGateHandler || typeof stopGateHandler.handleStopEvent !== 'function') {
      console.log('SKIP: lib/mcp/stop-gate-handler.cjs not present yet');
      return;
    }
    // An ordinary, non-gate-shaped turn -- no ASCII-box glyphs, no reached
    // registry entries. This is the "nothing pending that warrants a card"
    // shape the 2026-07-03 regression fired a card on anyway.
    const result = await stopGateHandler.handleStopEvent('sess-198-09-replay-2026-07-03', {
      output_text: 'Sure, I looked into that and everything checks out -- no open forks here.',
      ran_entries: [],
    });
    assert.equal(result && result.fire, false, 'a non-material Stop turn must never fire a card: ' + JSON.stringify(result));
  })
);

test(
  'gate-dedup fire-once: the SAME material gate does not fire twice in the same session through handleStopEvent',
  withHermeticActiveRoom(async () => {
    if (!stopGateHandler || typeof stopGateHandler.handleStopEvent !== 'function') {
      console.log('SKIP: lib/mcp/stop-gate-handler.cjs not present yet');
      return;
    }
    if (typeof stopGateHandler._resetForTest === 'function') stopGateHandler._resetForTest();
    const boxText = 'Here are your choices:\n[1] Alpha Path\n[2] Beta Path\n[3] Gamma Path\n';
    const sessionId = 'sess-198-09-dedup-' + Date.now();
    // Phase 238-08 (GATE-04, D-15): this is a BACKSTOP-arm turn (no ran_entries)
    // with no side-channel reach record set up for this session, so under the
    // new corroboration gate it would otherwise resolve
    // backstop-uncorroborated-by-side-channel and never fire. This test proves
    // gate-dedup fire-once, not GATE-04 corroboration, so sidechannel_health is
    // declared 'unavailable' as a direct field (deriveTurnSignals keeps
    // precedence for it) to exercise D-15 state 3, the pre-238-08
    // last-resort-arm semantics this fixture always relied on.
    const first = await stopGateHandler.handleStopEvent(sessionId, { output_text: boxText, ran_entries: [], sidechannel_health: 'unavailable' });
    const second = await stopGateHandler.handleStopEvent(sessionId, { output_text: boxText, ran_entries: [], sidechannel_health: 'unavailable' });
    assert.equal(first.fire, true, 'a novel, relevant, material gate must fire the first time: ' + JSON.stringify(first));
    assert.equal(second.fire, false, 'the SAME gate must not fire twice in the same session (dedup): ' + JSON.stringify(second));
  })
);

// node:test sets the process exit code from its own pass/fail tally (verified
// live: exit 0 when every subtest above passes, exit 1 the moment one does
// not) -- tests/run-all-198.sh and tests/run-all-366.sh check that exit code
// directly, not this text. The exit code is the verdict. The line below is a
// human-readable summary, printed after the run from the same exit code, and
// the count comes from the run, not from a literal. Quick 261012-rey replaced
// the earlier line, which printed PASS first (at module load, before any test
// ran) and claimed 17 assertions against 15 tests. fs.writeSync is used
// because console.log in an exit handler can drop the line on a pipe.
process.on('exit', (code) => {
  const ok = code === 0 && passed === declared;
  const line = ok
    ? 'PASS: test-198-adapter-budget (' + passed + ' of ' + declared + ' tests passed)'
    : 'FAIL: test-198-adapter-budget (' + passed + ' of ' + declared + ' tests passed, exit ' + code + ')';
  try {
    fs.writeSync(1, line + '\n');
  } catch (_e) {
    // stdout closed; the exit code still carries the verdict
  }
});
