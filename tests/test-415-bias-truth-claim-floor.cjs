'use strict';
/*
 * Phase 415 plan 12 - the bias TRUTH-CLAIM FLOOR test (Canon Part 9; requirement
 * ROOMHUB-18; owner rulings 6, 7 and 8 of 2026-12-16; canon Appendix D entry 51,
 * DRAFT pending Canon Custodian signature; version target v1.32 -> v1.33).
 *
 * A floor test pins a frozen-set move and its canon record so a later edit
 * cannot weaken either without a red test. It mirrors
 * tests/test-synthetic-expert-nodetype-floor.cjs (the entry 24 precedent: named
 * membership, a frozen Set, a live promoteNodeStatus round trip) and
 * tests/test-canon-entry-50-edge-vocab-floor.cjs (the canon slice helpers).
 * It never reads the size of the Set; only per-member presence is a contract.
 *
 *   F1 TRUTH_CLAIM_TYPES holds bias and every prior member, and is a frozen Set.
 *   F2 an agent-attributed confirm of a proposed bias is refused; a human byUser
 *      promotes it.
 *   F3 canon entry 51 body (bias a truth claim, concept not a truth claim and
 *      confirmed only by a human gate answer, owner rulings 6, 7 and 8, DRAFT,
 *      the lexicon kinds, the entry-31 release sentence); entries 1 to 50 per
 *      number; header and footer at least 1.33 and equal; the phase map v1.33
 *      row naming entry 51 and a Phase 415 row in the Part 9 table.
 *
 * Hyphens only. Canon Part 8: no Brain, no network.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..');
const { TRUTH_CLAIM_TYPES, promoteNodeStatus, AGENT_IDENTITIES } = require(
  path.join(REPO_ROOT, 'lib', 'core', 'navigation', 'transitions.cjs')
);
const { openRoomDb, closeRoomDb } = require(path.join(REPO_ROOT, 'lib', 'core', 'room-db.cjs'));

let passed = 0;
let failed = 0;
function check(name, fn) {
  try {
    fn();
    console.log('  ok - ' + name);
    passed += 1;
  } catch (e) {
    console.log('  FAIL - ' + name + ' :: ' + String((e && e.message) || e).split('\n')[0]);
    failed += 1;
  }
}

function makeRoom() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phase-415-bias-floor-'));
  fs.mkdirSync(path.join(tmp, '.mindrian'), { recursive: true });
  const db = openRoomDb(tmp);
  return { tmp, db };
}
function cleanup(tmp, db) {
  try { if (db) closeRoomDb(db); } catch (_) { /* ignore */ }
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) { /* ignore */ }
}
function seedNode(db, id, type, reviewStatus) {
  const nowMs = Date.now();
  db.prepare(
    "INSERT INTO nodes (id, type, properties, source_path, created_by, confidence, review_status, created_at, last_seen_at) " +
    "VALUES (?, ?, '{}', 'fixture', 'larry', NULL, ?, ?, ?)"
  ).run(id, type, reviewStatus, nowMs, nowMs);
}
function reviewStatusOf(db, id) {
  const row = db.prepare('SELECT review_status FROM nodes WHERE id = ?').get(id);
  return row ? row.review_status : null;
}

console.log('test-415-bias-truth-claim-floor');

// F1
check('F1 bias is in TRUTH_CLAIM_TYPES', () => {
  assert.equal(TRUTH_CLAIM_TYPES.has('bias'), true, 'missing bias');
});
check('F1 every prior truth-claim member is still present', () => {
  for (const t of ['claim', 'CausalClaim', 'assumption', 'decision', 'opportunity', 'SyntheticExpert']) {
    assert.equal(TRUTH_CLAIM_TYPES.has(t), true, 'missing prior member ' + t);
  }
});
check('F1 TRUTH_CLAIM_TYPES is a frozen Set instance', () => {
  assert.equal(TRUTH_CLAIM_TYPES instanceof Set, true);
  assert.equal(Object.isFrozen(TRUTH_CLAIM_TYPES), true);
});

// F2
check('F2 agent-attributed confirm of a proposed bias is refused', () => {
  const { tmp, db } = makeRoom();
  try {
    const agent = [...AGENT_IDENTITIES][0];
    seedNode(db, 'bias:floor-agent', 'bias', 'proposed');
    const r = promoteNodeStatus(db, 'bias:floor-agent', 'proposed', 'confirmed', agent);
    assert.equal(r.ok, false, 'agent confirm must be refused, got ' + JSON.stringify(r));
    assert.equal(r.reason, 'agent_attribution_forbidden');
    assert.equal(reviewStatusOf(db, 'bias:floor-agent'), 'proposed');
  } finally {
    cleanup(tmp, db);
  }
});
check('F2 human byUser promotes a proposed bias to confirmed', () => {
  const { tmp, db } = makeRoom();
  try {
    seedNode(db, 'bias:floor-human', 'bias', 'proposed');
    const r = promoteNodeStatus(db, 'bias:floor-human', 'proposed', 'confirmed', 'navigator', 'owner confirmed the bias');
    assert.equal(r.ok, true, 'human confirm must succeed, got ' + JSON.stringify(r));
    assert.equal(reviewStatusOf(db, 'bias:floor-human'), 'confirmed');
  } finally {
    cleanup(tmp, db);
  }
});

// F3: canon slices.
const canon = fs.readFileSync(path.join(REPO_ROOT, 'docs', 'MINDRIAN-CANON.md'), 'utf8');
const map = fs.readFileSync(path.join(REPO_ROOT, 'docs', 'CANON-PHASE-MAP.md'), 'utf8');
function sliceByHeader(text, headerRe, nextRe) {
  const lines = text.split('\n');
  let start = -1;
  for (let i = 0; i < lines.length; i++) { if (headerRe.test(lines[i])) { start = i; break; } }
  if (start === -1) return '';
  let end = lines.length;
  const stop = nextRe || /^## /;
  for (let i = start + 1; i < lines.length; i++) { if (stop.test(lines[i])) { end = i; break; } }
  return lines.slice(start, end).join('\n');
}
const collapse = (s) => s.replace(/\s+/g, ' ');
function sliceEntry(flatAppendix, n) {
  const startRe = new RegExp('(^|\\s)' + n + '\\.\\s+\\*\\*');
  const m = startRe.exec(flatAppendix);
  if (!m) return '';
  const startIdx = m.index + m[0].indexOf(n + '.');
  const nextRe = new RegExp('\\s' + (n + 1) + '\\.\\s+\\*\\*');
  const nm = nextRe.exec(flatAppendix.slice(startIdx + 1));
  const endIdx = nm ? startIdx + 1 + nm.index : flatAppendix.length;
  return flatAppendix.slice(startIdx, endIdx);
}
const part9 = collapse(sliceByHeader(canon, /^## Part 9 - /));
const appendixD = sliceByHeader(canon, /^## Appendix D/);
// The entry ends at the provenance trailer line that closes Appendix D.
const entry51 = sliceEntry(collapse(appendixD), 51).split('Conversation transcript reference:')[0];

check('F3 Appendix D entry 51 heading is present', () => {
  assert.ok(/^51\.\s+\*\*/m.test(appendixD));
});
check('F3 entry 51 names bias as a truth-claim node type', () => {
  assert.ok(/\bbias\b[^.]*truth-claim node type/.test(entry51), 'bias truth-claim sentence');
  assert.ok(/TRUTH_CLAIM_TYPES/.test(entry51), 'TRUTH_CLAIM_TYPES named');
});
check('F3 entry 51 names concept as not a truth claim, confirmed only by a human gate answer', () => {
  assert.ok(/\bconcept\b[^.]*not a truth claim/.test(entry51), 'concept not a truth claim');
  assert.ok(/confirmed only by a human gate answer/.test(entry51), 'human gate answer');
});
check('F3 entry 51 names owner rulings 6, 7 and 8', () => {
  assert.ok(/owner rulings 6, 7 and 8/.test(entry51));
});
check('F3 entry 51 states it is DRAFT', () => {
  assert.ok(/SIGNED by the owner as Canon Custodian on 2026-12-17; ACTIVE from 2026-12-17/.test(entry51) && !/DRAFT pending Canon Custodian signature/.test(entry51));
});
check('F3 entry 51 names the lexicon kinds room_term and claim', () => {
  assert.ok(/room_term/.test(entry51) && /\bclaim\b/.test(entry51) && /lexicon/.test(entry51));
});
check('F3 entry 51 carries the entry-31 release sentence', () => {
  assert.ok(/Entry 31.?s self-binding clause/.test(entry51), 'entry 31 named');
  assert.ok(/RELEASED/.test(entry51), 'RELEASED');
  assert.ok(/no two-gauge reading was taken or fabricated/.test(entry51), 'no fabricated reading');
});
check('F3 Part 9 names bias and Appendix D entry 51', () => {
  assert.ok(/\bbias\b/.test(part9) && /Appendix D entry 51/.test(part9));
});
check('F3 prior Appendix D entries 1 to 50 are present, per number', () => {
  for (let n = 1; n <= 50; n++) {
    assert.ok(new RegExp('^' + n + '\\.\\s+\\*\\*', 'm').test(appendixD), 'missing entry ' + n);
  }
});
function versionNum(s) {
  const m = /^(\d+)\.(\d+)$/.exec(s || '');
  return m ? Number(m[1]) * 1000 + Number(m[2]) : -1;
}
check('F3 header and footer version are at least 1.33 and agree', () => {
  const head = /^Version: (\d+\.\d+)$/m.exec(canon);
  const foot = /_Mindrian Canon v(\d+\.\d+) - MindrianOS Plugin_/.exec(canon);
  assert.ok(head && versionNum(head[1]) >= versionNum('1.33'), 'header');
  assert.ok(foot && versionNum(foot[1]) >= versionNum('1.33'), 'footer');
  assert.equal(head[1], foot[1]);
});
check('F3 CANON-PHASE-MAP has a v1.33 row naming entry 51', () => {
  assert.ok(/\|\s*v1\.33\s*\|[^\n]*entry 51/.test(map));
});
check('F3 CANON-PHASE-MAP Part 9 table has a Phase 415 row', () => {
  const mapPart9 = sliceByHeader(map, /^### Part 9 - /, /^### /);
  assert.ok(/\|[^\n]*Phase 415[^\n]*/.test(mapPart9));
});

console.log('');
console.log('test-415-bias-truth-claim-floor: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
