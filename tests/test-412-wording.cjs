#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 02 (design 412-DESIGN.md r7, sections 3 rules 8 and 10, and 5.4): the Theo layer wording
 * constants, the statement tag chooser, tierWords without counts and the widened pick-lists.
 *
 *   W1  each wording constant equals the design 5.4 text exactly; no constant string holds a digit;
 *       NEED_TEXT_OFF_LINE is not exported (it ships in the words_leg activation commit, design 5.11).
 *   W2  statementTag: the draft rule (JOBK-18, D-06).
 *   W3  tierWords ignores counts (JOBK-31, OR-412-7); TIER_WORDS is unchanged.
 *   W4  each widened or new pick-list has the design 5.4 members exactly (JOBK-25).
 *
 * Later plans of phase 412 append legs W5 and up to this file. node:test, CJS. No em or en dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-wording-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

const REPO = path.resolve(__dirname, '..');
const K = require(path.join(REPO, 'lib', 'core', 'theo-additive-keys.cjs'));

after(() => fs.rmSync(TMP, { recursive: true, force: true }));

// ---- the design 5.4 text, copied from 412-DESIGN.md r7 ----------------------------------------------------
const DESIGN = {
  JOB_FIT_WORDS: {
    serves_job: 'Theo puts {framework} here because it serves your job ({job_label}).',
    none: null,
  },
  STATEMENT_TAGS: {
    ruled_backed: '(PwS job statement)',
    ruled_unbacked: '(job statement, not yet checked against PwS sources)',
    draft: '(draft job statement, not reviewed)',
  },
  TAG_LEAD_WORDS: {
    job: 'Theo suggests {framework} because it is built for the job you describe.',
    description: 'Theo suggests {framework}; its description matches what you are after.',
    name: 'Theo suggests {framework}; your words come close to its name.',
  },
  TAG_MISS_LINE: 'Theo found no method for these words, so the footing here is thin.',
  SOURCE_KIND_WORDS: {
    PwsChunk: 'a PwS book passage',
    MethodologyChunk: 'a method text passage',
    Chunk: 'a source passage',
    BrainRecord: 'an older Brain record',
    unknown: 'source not stated',
  },
  CLAIM_LINE: '{claim} ({source_tag}; source: {source_kind}{held}{holds}{not_holds}{contested})',
  CLAIM_LINE_PARTS: {
    held: '; held by {held_by}',
    holds: '; holds when {holds_when}',
    not_holds: '; not when {not_when}',
    contested: '; contested by {contested_by}',
  },
  BIAS_LINE: 'Watch for: {warning_sign} Avoid it: {avoidance} ({words}).{how}{quote}',
  BIAS_LINE_PARTS: {
    how: ' How it works: {how}.',
    quote: ' Source: "{quote}".',
  },
  FACE_JOB_LINES: {
    sent: "Theo was told this nest's job ({job_label}) and put the methods that serve it first.",
    channel_off: "Theo was not told this nest's job: the job channel is off.",
    room_unbound: "Theo was not told this nest's job: no room is bound to this session.",
    room_no_state: "Theo was not told this nest's job: the room's STATE.md could not be read.",
    room_state_malformed: "Theo was not told this nest's job: the room's STATE.md header could not be read cleanly.",
    clinical_room: "Theo was not told this nest's job: a medicine-domain room never sends it.",
    job_not_pinned: "Theo was not told this nest's job: the job is not on Theo's list.",
    destination_unverified: "Theo was not told this nest's job: this Theo build could not be checked.",
    canon_mismatch: "Theo did not accept this nest's job, so it answered without it.",
    theo_refused: "Theo refused this nest's job on this build, so it answered without it.",
    no_job: 'Theo was not told a job: none is set for this nest.',
  },
};

function stringsOf(v, out) {
  const acc = out || [];
  if (typeof v === 'string') acc.push(v);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsOf(x, acc);
  return acc;
}

// ---- W1 -------------------------------------------------------------------------------------------------------

test('W1: each wording constant equals the design 5.4 text, is frozen and holds no digit', () => {
  for (const name of Object.keys(DESIGN)) {
    assert.ok(Object.prototype.hasOwnProperty.call(K, name), name + ' is not exported');
    assert.deepStrictEqual(K[name], DESIGN[name], name + ' differs from design 5.4');
    if (K[name] && typeof K[name] === 'object') assert.ok(Object.isFrozen(K[name]), name + ' is not frozen');
    for (const s of stringsOf(K[name])) assert.ok(!/\d/.test(s), name + ' holds a digit: ' + s);
  }
  assert.equal(K.JOB_FIT_WORDS.none, null);
  assert.equal(Object.keys(K.FACE_JOB_LINES).length, 11);
  assert.equal(Object.keys(K.SOURCE_KIND_WORDS).length, 5);
  assert.equal(Object.keys(K.CLAIM_LINE_PARTS).length, 4);
  assert.equal(Object.keys(K.BIAS_LINE_PARTS).length, 2);
  assert.equal(K.NEED_TEXT_OFF_LINE, undefined, 'NEED_TEXT_OFF_LINE ships only with the words_leg activation');
});

test('W1b: BIAS_LINE keeps the existing watch template of theo-method-context as its prefix', () => {
  const M = require(path.join(REPO, 'lib', 'core', 'theo-method-context.cjs'));
  const watch = M.SAY_TEMPLATES.watch;
  assert.equal(typeof watch, 'string');
  assert.ok(K.BIAS_LINE.startsWith(watch), 'BIAS_LINE prefix differs from the watch template: ' + watch);
});

test('W1c: no wording constant holds an em dash or an en dash', () => {
  for (const name of Object.keys(DESIGN)) {
    for (const s of stringsOf(K[name])) assert.ok(!/[\u2013\u2014]/.test(s), name + ' holds a dash: ' + s);
  }
});

// ---- W2 -------------------------------------------------------------------------------------------------------

test('W2 (JOBK-18): statementTag picks the draft tag for any draft and never the ruled tag', () => {
  const { statementTag, STATEMENT_TAGS } = K;
  assert.equal(typeof statementTag, 'function');
  assert.equal(statementTag({ status: 'draft', pws_jtbd_pws_backed: true }), STATEMENT_TAGS.draft);
  assert.equal(statementTag({ status: 'draft' }), STATEMENT_TAGS.draft);
  assert.equal(statementTag({ anchor_status: 'draft' }), STATEMENT_TAGS.draft);
  assert.equal(statementTag({ anchor_status: 'draft', pws_jtbd_pws_backed: true }), STATEMENT_TAGS.draft);
  assert.equal(statementTag({ status: 'ruled', pws_jtbd_pws_backed: true }), STATEMENT_TAGS.ruled_backed);
  assert.equal(statementTag({ status: 'ruled', pws_jtbd_pws_backed: false }), STATEMENT_TAGS.ruled_unbacked);
  assert.equal(statementTag({ status: 'ruled' }), STATEMENT_TAGS.ruled_unbacked);
  assert.equal(statementTag({ status: 'ruled', pws_jtbd_pws_backed: 'true' }), STATEMENT_TAGS.ruled_unbacked, 'only boolean true backs');
  assert.equal(statementTag({ anchor_status: 'ruled', pws_jtbd_pws_backed: true }), STATEMENT_TAGS.ruled_backed);
  for (const other of [{ status: 'final' }, { status: 'Ruled' }, { status: 'draft ' }, {}, { anchor_status: 'other' }]) {
    assert.equal(statementTag(other), null, 'status ' + JSON.stringify(other));
  }
  for (const bad of [null, undefined, 'draft', 7, ['draft']]) assert.equal(statementTag(bad), null, 'input ' + JSON.stringify(bad));
  for (const s of [{ status: 'draft' }, { anchor_status: 'draft' }]) {
    assert.notEqual(statementTag(s), STATEMENT_TAGS.ruled_backed);
    assert.notEqual(statementTag(s), STATEMENT_TAGS.ruled_unbacked);
  }
});

// ---- W3 -------------------------------------------------------------------------------------------------------

test('W3 (JOBK-31, OR-412-7): tierWords ignores counts; no digit; TIER_WORDS unchanged', () => {
  const { tierWords, TIER_WORDS } = K;
  assert.deepStrictEqual(TIER_WORDS, {
    owner: 'straight from the PwS method',
    corpus: 'backed by PwS source passages',
    general: 'general method knowledge, not from a PwS source',
    unstated: 'source not stated',
  });
  const counts = [{ tier_n_chunks: 12, tier_n_sources: 3 }, { tier_n_chunks: 1, tier_n_sources: 1 }, { tier_n_chunks: 17, tier_n_sources: 0 }, { tier_n_chunks: 5 }];
  for (const c of counts) {
    for (const tier of ['owner', 'corpus', 'general', 'community']) {
      const w = tierWords(tier, c);
      assert.equal(w, tierWords(tier), tier + ' with counts ' + JSON.stringify(c));
      assert.ok(!/\d/.test(w), 'digit in ' + w);
    }
  }
  assert.equal(tierWords('corpus', { tier_n_chunks: 12, tier_n_sources: 3 }), TIER_WORDS.corpus);
  assert.equal(tierWords(undefined, { tier_n_chunks: 3 }), null);
});

// ---- W4 -------------------------------------------------------------------------------------------------------

const LISTS = {
  THEO_CHAIN_ADDITIVE_KEYS: ['chain_tier', 'ranking'],
  THEO_NEST_KEYS: ['status', 'reason', 'job_id', 'job_match'],
  THEO_JOB_MATCH_KEYS: ['basis', 'by_step'],
  THEO_BY_STEP_KEYS: ['step', 'job_fit', 'fit_source', 'statement_fit', 'statement'],
  THEO_STATEMENT_KEYS: ['status', 'pws_jtbd', 'pws_jtbd_pws_backed', 'via'],
  THEO_RECIPE_KEYS: ['recipe_id', 'version', 'title', 'status', 'purpose', 'chain_complete', 'never'],
  THEO_RECIPE_STEP_KEYS: ['step_index', 'step_id', 'title', 'expected_output', 'variants', 'frameworks', 'bias_countered', 'instruction'],
  THEO_RECIPE_OFFER_TURN_KEYS: ['say', 'next_move_line'],
  THEO_BIAS_ROW_KEYS: ['bias_id', 'bias', 'audience', 'kinds', 'provenance_tier', 'review_status', 'row_count', 'confidence', 'warning_signs', 'avoidances', 'quote', 'how'],
  THEO_CLAIM_ADDITIVE_KEYS: ['provenance_tier', 'holds_by', 'anchors', 'held_by'],
  THEO_ANATOMY_KEYS: ['claim_text', 'knowledge_type', 'step_ref', 'confidence', 'conditions', 'counter_conditions', 'contested_by'],
  THEO_ANCHOR_MATCH_KEYS: ['anchor_kind', 'anchor_status'],
};

test('W4 (JOBK-25): each widened or new pick-list has the design 5.4 members exactly and is frozen', () => {
  for (const [name, want] of Object.entries(LISTS)) {
    assert.ok(Array.isArray(K[name]), name + ' is not exported');
    assert.deepStrictEqual(K[name].slice(), want, name);
    assert.ok(Object.isFrozen(K[name]), name + ' is not frozen');
  }
});

test('W4b (JOBK-25): no list holds a count key; pickNamedKeys keeps every new key', () => {
  const all = Object.keys(K).filter((n) => /^THEO_.*_KEYS$/.test(n));
  for (const n of all) {
    for (const bad of ['steps_serving', 'steps_total', 'section_kind', 'request_id', 'rank', 'score', 'candidates']) {
      assert.equal(K[n].indexOf(bad), -1, n + ' holds ' + bad);
    }
  }
  for (const [name, keys] of Object.entries(LISTS)) {
    const src = {};
    // ranking has a value rule (W4c): it takes a known order-rule name.
    keys.forEach((k, i) => { src[k] = k === 'ranking' ? K.RANKING_RULES[0] : 'v' + i; });
    src.unlisted_canary = 'CANARY412W4';
    const out = K.pickNamedKeys(src, K[name]);
    assert.deepStrictEqual(Object.keys(out), keys, name + ' lost a key');
    assert.equal(JSON.stringify(out).includes('CANARY412W4'), false, name + ' copied an unlisted key');
  }
});

// Codex review 412-02 rounds 1 and 2, M1: ranking names Theo's order rule (Theo recommend-chain.ts:415). Only a
// value on the allowlist is copied; any other value (an object, a number, free text, an unknown token that could
// spell a rank, a score or a count) is not.
test('W4c (JOBK-25, rule 8): pickNamedKeys copies ranking only as an order-rule token', () => {
  const ok = 'edge_rank_then_stored_pagerank_then_live_degree_then_name';
  assert.deepStrictEqual(K.pickNamedKeys({ chain_tier: 'corpus', ranking: ok }, K.THEO_CHAIN_ADDITIVE_KEYS), { chain_tier: 'corpus', ranking: ok });
  assert.deepStrictEqual(K.pickNamedKeys({ ranking: 'pedagogical' }, K.THEO_CHAIN_ADDITIVE_KEYS), { ranking: 'pedagogical' });
  for (const bad of [{ rank: 7, score: 0.7, steps_total: 5 }, ['pedagogical'], 7, 0.7, true, null, '', 'Rank 7 of 9', 'pedagogical rank',
    'Pedagogical', 'x'.repeat(97), 'rank_7_of_9', 'score_0_7', 'steps_total_5', 'some_future_rule']) {
    const out = K.pickNamedKeys({ chain_tier: 'corpus', ranking: bad }, K.THEO_CHAIN_ADDITIVE_KEYS);
    assert.deepStrictEqual(out, { chain_tier: 'corpus' }, 'ranking ' + JSON.stringify(bad));
  }
});
