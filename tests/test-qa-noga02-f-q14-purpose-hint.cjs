#!/usr/bin/env node
'use strict';
/**
 * QA NOGA-02 Q-14 (Lane F1): irrelevant next-move hints.
 *
 * Field report: the engine's next_move line pointed at off-topic steps across
 * the whole run, for example /mos:analyze-timing "I am about to pick a launch"
 * in a room whose question was a measurement question.
 *
 * Rule: a next_move hint shows only when it matches the person's stated
 * purpose (the ratified goal or the governing question). A move that comes
 * from the person's own goal job matches by construction. A room with no
 * stated purpose keeps the hint as before. One shared weak word is not a match.
 *
 * Hermetic: HOME points at a mkdtemp dir before any repo module loads.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-qa-f-q14-home-'));
process.env.HOME = TMP_HOME;
process.env.USERPROFILE = TMP_HOME;
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-qa-f-q14-rooms-'));
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_INTENT_MATCH;

const REPO = path.resolve(__dirname, '..');

let PASS = 0;
let FAIL = 0;
function arm(name, fn) {
  try { fn(); PASS += 1; console.log('PASS: ' + name); } catch (e) { FAIL += 1; console.log('FAIL: ' + name + '\n  ' + (e && e.message ? e.message : e)); }
}
function must(c, m) { if (!c) throw new Error(m); }

const LAUNCH = 'I am about to pick a launch window for a technology';
const MEASURE_Q = 'How fast does biofilm fouling rise on seawater intake membranes over one season?';

let pm = null;
try { pm = require(path.join(REPO, 'lib', 'core', 'intent', 'purpose-match.cjs')); } catch (_e) { pm = null; }
const classifier = require(path.join(REPO, 'scripts', 'intent-classifier.cjs'));

function nextMoveLine(out) { const m = String(out).match(/^next_move: .*$/m); return m ? m[0] : null; }
function decisionWith(sm) { return { decision_trace: { selector_next_move: sm } }; }

arm('purpose-match module loads', () => { must(pm && typeof pm.phraseMatchesPurpose === 'function' && typeof pm.selectorPurposeMatch === 'function', 'missing module or exports'); });

arm('a measurement question does not match the launch-window job phrase', () => {
  must(pm.phraseMatchesPurpose(LAUNCH, MEASURE_Q) === false, 'launch phrase matched a measurement question');
});

arm('one shared weak word is not a match', () => {
  must(pm.phraseMatchesPurpose(LAUNCH, 'Which technology is cheapest?') === false, 'single shared word fired');
});

arm('two shared content words are a match', () => {
  must(pm.phraseMatchesPurpose(LAUNCH, 'When should we launch this technology into the clinic market?') === true, 'a real match was refused');
});

arm('no stated purpose gives null (keep the hint as before)', () => {
  must(pm.phraseMatchesPurpose(LAUNCH, '') === null && pm.phraseMatchesPurpose(LAUNCH, null) === null, 'empty purpose did not give null');
});

arm('a measurement room: the selector move from a section nest is marked off purpose', () => {
  const roomDir = path.join(process.env.MINDRIAN_ROOMS_HOME, 'measure-room');
  fs.mkdirSync(roomDir, { recursive: true });
  const roomDb = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
  const fp = require(path.join(REPO, 'lib', 'core', 'frame-provenance.cjs'));
  const db = roomDb.openRoomDb(roomDir);
  try {
    const r = fp.setGoverningQuestion(db, roomDir, { text: MEASURE_Q, origin: 'chosen' });
    must(r && r.ok === true, 'setGoverningQuestion refused ' + JSON.stringify(r));
  } finally { roomDb.closeRoomDb(db); }
  const sm = { command: '/mos:analyze-timing', job_id: 'time-entry', job_when: LAUNCH, nest_source: 'section_fallback', nest_section: 'problem-definition' };
  must(pm.selectorPurposeMatch(sm, roomDir, null) === false, 'off-purpose move was not marked false');
  const fromGoal = Object.assign({}, sm, { nest_source: 'goal_job_map' });
  must(pm.selectorPurposeMatch(fromGoal, roomDir, null) === true, 'a goal-job move must match by construction');
  const empty = path.join(process.env.MINDRIAN_ROOMS_HOME, 'empty-room');
  fs.mkdirSync(empty, { recursive: true });
  must(pm.selectorPurposeMatch(sm, empty, null) === null, 'a room with no stated purpose must give null');
});

arm('the NAVIGATION block shows no next_move hint when the move is off purpose', () => {
  const off = classifier.formatEngineDecisionBlock(decisionWith({ command: '/mos:analyze-timing', job_when: LAUNCH, nest_source: 'section_fallback', purpose_match: false }));
  must(nextMoveLine(off) === null, 'off-purpose hint still shown: ' + nextMoveLine(off));
  must(!/launch/i.test(off), 'the launch phrase leaked into the block');
});

arm('the NAVIGATION block keeps the hint when it matches or when no purpose is on file', () => {
  const on = classifier.formatEngineDecisionBlock(decisionWith({ command: '/mos:analyze-timing', job_when: LAUNCH, purpose_match: true }));
  must(/^next_move: \/mos:analyze-timing/m.test(on), 'matched hint missing');
  const none = classifier.formatEngineDecisionBlock(decisionWith({ command: '/mos:analyze-timing', job_when: LAUNCH }));
  must(/^next_move: \/mos:analyze-timing/m.test(none), 'no-purpose hint missing');
});

arm('the statusline cue follows the same purpose_match rule as the NAVIGATION block', () => {
  const cache = require(path.join(REPO, 'lib', 'statusline', 'next-move-cache.cjs'));
  const sel = (extra) => Object.assign({ command: '/mos:analyze-timing', job_when: LAUNCH, nest_source: 'section_fallback' }, extra);
  // Off purpose, no offer: no off-topic command in the cue.
  must(cache.persistFromDecision({ decision_trace: { selector_next_move: sel({ purpose_match: false }) }, offer_next_step: null }, { sessionId: 'q14-off' }) === true, 'write failed');
  const off = cache.readNextMove({ sessionId: 'q14-off' }) || '';
  must(!/timing|launch/i.test(off), 'off-purpose cue still shown: ' + off);
  // Off purpose with an offer: the cue names the offer, as the block does.
  must(cache.persistFromDecision({ decision_trace: { selector_next_move: sel({ purpose_match: false }) }, offer_next_step: { command: '/mos:validate', jtbd: null } }, { sessionId: 'q14-offer' }) === true, 'write failed');
  const withOffer = cache.readNextMove({ sessionId: 'q14-offer' }) || '';
  must(/validate/i.test(withOffer) && !/timing/i.test(withOffer), 'cue with offer: ' + withOffer);
  // Matched, or no purpose on file: the selector cue stays.
  ['q14-on', 'q14-none'].forEach((sid, i) => {
    const sm = i === 0 ? sel({ purpose_match: true }) : sel({});
    cache.persistFromDecision({ decision_trace: { selector_next_move: sm }, offer_next_step: null }, { sessionId: sid });
    must(/timing/i.test(cache.readNextMove({ sessionId: sid }) || ''), sid + ' lost the selector cue: ' + cache.readNextMove({ sessionId: sid }));
  });
});

console.log('--- test-qa-noga02-f-q14-purpose-hint ---');
console.log('PASS: ' + PASS + ' FAIL: ' + FAIL);
process.exit(FAIL === 0 ? 0 : 1);
