#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), design 7 and 9.2: "did you mean" leads on the canon release path.
 *
 *   R1 a hybrid not-found reply gives did_you_mean: the first 3 meaning candidates as {kind, name}, no match.
 *   R2 a normalize fallback not-found reply (no search_mode key) gives no did_you_mean key.
 *   R3 a hybrid not-found reply proposes no canon translation row; outcome 'miss'; release_miss 1;
 *      proposed false; no canon_name key.
 *   R4 the audit row for a hybrid not-found reply has the same 23 keys as the row of an old not-found reply,
 *      and result_ids [].
 *   R5 an old not-found reply gives today's output object (exact key list), outcome 'miss'.
 *   R6 invalid meaning candidates are dropped; a list with no valid item gives no did_you_mean key.
 *   R7 through mintReleaseGate and the real gate_answer tool: the chain_result of the approve answer holds
 *      did_you_mean with 3 items.
 *
 * Red at base 272d8dbdb: R1, R6, R7 fail (no did_you_mean yet); R2 to R5 pass (the miss behavior is pinned).
 * The term and every candidate name are invented. callTool is a stub; nothing leaves the machine.
 * Room setup follows tests/test-366-gated-term-release.cjs. node:test, CJS. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home, and clear the session env, before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-canon-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_MCP_FIRST;
delete process.env.MOS_366_LIVE;
delete process.env.MOS_366_THEO_REPLAY;

const REPO_ROOT = path.resolve(__dirname, '..');
const hygiene = require(path.join(REPO_ROOT, 'tests/helpers/hygiene-355.cjs'));
hygiene.scrubVendorKey();
delete process.env.ANTHROPIC_API_KEY;
const net = hygiene.installNetGuard();

const { buildPerspectiveRoom } = require(path.join(REPO_ROOT, 'tests/helpers/fixture-366.cjs'));
const RP = path.join(REPO_ROOT, 'lib/core/research-planner');
const canonRelease = require(path.join(RP, 'canon-release.cjs'));
const auditLedger = require(path.join(RP, 'audit-ledger.cjs'));
const gateLedger = require(path.join(REPO_ROOT, 'lib/mcp/gate-ledger.cjs'));
const canonTranslations = require(path.join(REPO_ROOT, 'lib/core/canon-translations.cjs'));
const sessionBinding = require(path.join(REPO_ROOT, 'lib/core/session-binding.cjs'));
const { registerCoreTools } = require(path.join(REPO_ROOT, 'lib/mcp/register-core-tools.cjs'));

after(() => {
  net.restore();
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
});

// ---------------------------------------------------------------------------
// the room and the term item
// ---------------------------------------------------------------------------
const built = buildPerspectiveRoom(path.join(TMP, 'r1'));
const roomDir = built.roomDir;
const TERM = 'fixture quick test idea';

function termItem() {
  return { kind: 'canon_release', id: canonRelease.termItemId(TERM), term: TERM, run_id: null, section: null, perspective: null };
}

// ---------------------------------------------------------------------------
// the replies (RESEARCH 1.2), invented
// ---------------------------------------------------------------------------
const ENCODER = { model: 'fixture-encoder', revision: 'r0', dtype: 'q8' };
function candidate(kind, name, rank) {
  return { kind: kind, name: name, match: { vector: { rank: rank, score: 0.5 }, fulltext: null, rrf_score: 0.03 } };
}
const HYBRID_NOT_FOUND = {
  coverage: { matched: 0 },
  refusal: { code: 'FRAMEWORK_NOT_FOUND' },
  search_mode: 'hybrid',
  encoder: ENCODER,
  meaning_candidates: [
    candidate('framework', 'Fixture Meaning One', 1),
    candidate('recipe', 'Fixture Meaning Two', 2),
    candidate('framework', 'Fixture Meaning Three', 3),
    candidate('framework', 'Fixture Meaning Four', 4),
  ],
  diagnostics: {},
};
// The normalize fallback has no search_mode key (RESEARCH 1.2).
const FALLBACK_NOT_FOUND = {
  coverage: { matched: 0 },
  refusal: { code: 'FRAMEWORK_NOT_FOUND' },
  encoder: ENCODER,
  vector_unavailable: { reason: 'encoder_timeout' },
  diagnostics: {},
};
const OLD_NOT_FOUND = { coverage: { matched: 0 }, refusal: { code: 'FRAMEWORK_NOT_FOUND' } };

function clone(v) { return JSON.parse(JSON.stringify(v)); }
// The tool reply wrapper of an MCP call: content[0].text holds the JSON.
function wrap(obj) { return { content: [{ type: 'text', text: JSON.stringify(obj) }] }; }

const calls = [];
function stubReturning(obj) {
  return async function (tool, args) {
    calls.push({ tool: tool, args: clone(args) });
    return wrap(obj);
  };
}

function theoRows() {
  return auditLedger.readAudit(roomDir).filter((r) => r.provider === 'theo' && r.template_id === 'canon-translation');
}

// Mint the release gate with deps.callTool, then answer it yes through the ledger (the test-366 R3 pattern).
let sessionSeq = 0;
async function releaseWith(reply) {
  sessionSeq += 1;
  const sessionId = 'sess-411-r-' + sessionSeq;
  const minted = canonRelease.mintReleaseGate(roomDir, termItem(), { sessionId: sessionId, deps: { callTool: stubReturning(reply) } });
  assert.equal(minted.ok, true, 'mint: ' + JSON.stringify(minted));
  const entry = gateLedger.consumeGate(minted.gate_id, sessionId);
  assert.ok(entry && entry.ok !== false && typeof entry.resumeFn === 'function', 'gate not consumable');
  const rowsBefore = theoRows().length;
  const result = await entry.resumeFn({ gate_id: minted.gate_id, chosen: ['release'], verdict: 'approve' });
  const rows = theoRows();
  return { result: result, gateId: minted.gate_id, auditRow: rows.length === rowsBefore + 1 ? rows[rows.length - 1] : null };
}

// ---------------------------------------------------------------------------
// the MCP seam for R7 (the real gate_answer tool, the test-366-mcp-release-route pattern)
// ---------------------------------------------------------------------------
function parse(raw) {
  const text = raw && raw.content && raw.content[0] && raw.content[0].text;
  try { return JSON.parse(text); } catch (_e) { return { _unparsed: String(text).slice(0, 300) }; }
}
function boot() {
  const captured = new Map();
  const stub = {
    tool: function (name, _d, _s, fn) { captured.set(name, { handler: fn }); },
    registerTool: function (name, cfg, fn) { captured.set(name, { description: cfg && cfg.description, schema: cfg && cfg.inputSchema, handler: fn }); },
  };
  registerCoreTools(stub, { fallbackRoomDir: roomDir, pluginRoot: REPO_ROOT, surface: 'desktop' });
  return captured;
}

// ---------------------------------------------------------------------------
// the cases
// ---------------------------------------------------------------------------
test('R1: a hybrid not-found reply gives did_you_mean with the first 3 candidates as {kind, name}', async () => {
  const { result } = await releaseWith(HYBRID_NOT_FOUND);
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.equal(result.outcome, 'miss');
  assert.deepEqual(result.did_you_mean, [
    { kind: 'framework', name: 'Fixture Meaning One' },
    { kind: 'recipe', name: 'Fixture Meaning Two' },
    { kind: 'framework', name: 'Fixture Meaning Three' },
  ]);
  for (const lead of result.did_you_mean) assert.equal(Object.prototype.hasOwnProperty.call(lead, 'match'), false);
});

test('R2: a normalize fallback not-found reply gives no did_you_mean key', async () => {
  const { result } = await releaseWith(FALLBACK_NOT_FOUND);
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.equal(result.outcome, 'miss');
  assert.equal(Object.prototype.hasOwnProperty.call(result, 'did_you_mean'), false, JSON.stringify(result));
});

test('R3: a hybrid not-found reply proposes no translation row; miss, release_miss 1, proposed false, no canon_name', async () => {
  const before = clone(canonTranslations.listRows(roomDir));
  const { result } = await releaseWith(HYBRID_NOT_FOUND);
  const after = canonTranslations.listRows(roomDir);
  assert.deepEqual(after, before);
  assert.equal(after.some((r) => r.term === TERM), false);
  assert.equal(result.outcome, 'miss');
  assert.equal(result.release_miss, 1);
  assert.equal(result.proposed, false);
  assert.equal(Object.prototype.hasOwnProperty.call(result, 'canon_name'), false);
});

test('R4: the audit row of a hybrid not-found reply has the same 23 keys as an old not-found row and result_ids []', async () => {
  const oldRun = await releaseWith(OLD_NOT_FOUND);
  const hybridRun = await releaseWith(HYBRID_NOT_FOUND);
  assert.ok(oldRun.auditRow, 'no audit row for the old reply');
  assert.ok(hybridRun.auditRow, 'no audit row for the hybrid reply');
  const oldKeys = Object.keys(oldRun.auditRow).sort();
  const hybridKeys = Object.keys(hybridRun.auditRow).sort();
  assert.equal(hybridKeys.length, 23);
  assert.deepEqual(hybridKeys, oldKeys);
  assert.deepEqual(hybridKeys, auditLedger.AUDIT_KEYS.slice().sort());
  assert.deepEqual(hybridRun.auditRow.result_ids, []);
  assert.equal(hybridRun.auditRow.grant_id, hybridRun.gateId);
});

test('R5: an old not-found reply gives today\'s output object, outcome miss', async () => {
  const { result } = await releaseWith(OLD_NOT_FOUND);
  assert.deepEqual(Object.keys(result), ['ok', 'executed', 'term', 'gate_id', 'guard', 'recorded_locally', 'sent', 'outcome', 'proposed', 'release_miss', 'audit']);
  assert.equal(result.outcome, 'miss');
  assert.deepEqual(result.sent, { raw: TERM });
});

test('R6: invalid meaning candidates are dropped; no valid item gives no did_you_mean key', async () => {
  const mixed = clone(HYBRID_NOT_FOUND);
  mixed.meaning_candidates = [
    null,
    'x',
    { kind: 'concept', name: 'Fixture C' },
    { kind: 'framework' },
    { kind: 'framework', name: 'F'.repeat(129) },
    { kind: 'recipe', name: 'Fixture Recipe One', match: {} },
  ];
  const first = await releaseWith(mixed);
  assert.deepEqual(first.result.did_you_mean, [{ kind: 'recipe', name: 'Fixture Recipe One' }]);

  const none = clone(HYBRID_NOT_FOUND);
  none.meaning_candidates = [null, 'x', { kind: 'concept', name: 'Fixture C' }, { kind: 'framework' }];
  const second = await releaseWith(none);
  assert.equal(second.result.outcome, 'miss');
  assert.equal(Object.prototype.hasOwnProperty.call(second.result, 'did_you_mean'), false);
});

test('R7: through mintReleaseGate and gate_answer, the approve chain_result holds did_you_mean with 3 items', async () => {
  const captured = boot();
  const extra = { sessionId: 'sess-411-r7' };
  const sessionId = sessionBinding.resolveEffectiveSessionId(undefined, extra);
  const minted = canonRelease.mintReleaseGate(roomDir, termItem(), { sessionId: sessionId, deps: { callTool: stubReturning(HYBRID_NOT_FOUND) } });
  assert.equal(minted.ok, true, JSON.stringify(minted));
  const callsBefore = calls.length;
  const ans = parse(await captured.get('gate_answer').handler({ gate_id: minted.gate_id, chosen: ['release'], verdict: 'approve' }, extra));
  assert.equal(calls.length, callsBefore + 1);
  assert.deepEqual(calls[calls.length - 1], { tool: 'normalize_framework_name', args: { raw: TERM } });
  const cr = ans && ans.chain_result;
  assert.ok(cr && cr.ok === true && cr.executed === true, JSON.stringify(ans).slice(0, 600));
  assert.equal(cr.outcome, 'miss');
  assert.ok(Array.isArray(cr.did_you_mean), 'no did_you_mean in chain_result: ' + JSON.stringify(cr).slice(0, 400));
  assert.equal(cr.did_you_mean.length, 3);
});
