'use strict';

// QA NOGA-02 Q-17: when the navigator reopens a room, the workday briefing
// (room_startup) keeps the governing question, how it shifted, and the open
// questions (the open confound) as readable text. Synthetic temp rooms only.
// No em-dashes in this file.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q17-home-'));
process.env.MINDRIAN_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q17-mhome-'));
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q17-rooms-'));
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_BRAIN_KEY;

const navigation = require('../lib/core/navigation.cjs');
const frameProvenance = require('../lib/core/frame-provenance.cjs');
const { openRoomDb, closeRoomDb } = require('../lib/core/room-db.cjs');

let passed = 0;
let failed = 0;
function check(label, fn) {
  try { fn(); passed += 1; process.stdout.write('ok - ' + label + '\n'); }
  catch (e) { failed += 1; process.stdout.write('FAIL - ' + label + '\n  ' + (e && e.message) + '\n'); }
}

const Q1 = 'Does the order of symptoms tell us something about the disease?';
const Q2 = 'Can the order of symptoms be told apart from scoring, visit timing and who stops coming?';
const ACCOUNT = 'The first question ignored that missed visits can create the order.';
const CONFOUND = 'Are missed visits tied to faster decline?';

function freshRoom() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q17-room-'));
  closeRoomDb(openRoomDb(dir));
  return dir;
}
function startup(dir, sessionId) {
  const db = navigation.openRoomDbForCaller(dir);
  try {
    return navigation.withRoomTx(db, () => navigation.startRoomWorkday(db, dir, {
      roomId: 'q17-room', sessionId, navigatorId: 'nav-q17', bindingGen: sessionId,
    }));
  } finally { navigation.closeRoomDbForCaller(db); }
}

const dir = freshRoom();
{
  const db = navigation.openRoomDbForCaller(dir);
  try {
    assert.equal(frameProvenance.setGoverningQuestion(db, dir, { text: Q1, origin: 'chosen' }).ok, true);
    assert.equal(frameProvenance.setGoverningQuestion(db, dir, { text: Q2, origin: 'chosen', account: ACCOUNT }).ok, true);
    assert.equal(navigation.writeOpenQuestionNode(db, { question: CONFOUND, sessionId: 's-q17', source: 'test' }).ok, true);
  } finally { navigation.closeRoomDbForCaller(db); }
}

check('question_read keeps the shift: both versions, the change kind and the account', () => {
  const db = navigation.openRoomDbForCaller(dir);
  try {
    const h = frameProvenance.readQuestionHistory(db, dir);
    assert.equal(h.ok, true);
    assert.equal(h.versions.length, 2);
    assert.equal(h.versions[0].text, Q1);
    assert.equal(h.versions[1].text, Q2);
    assert.equal(h.versions[1].change_kind, 'refines');
    assert.equal(h.versions[1].account_text, ACCOUNT);
  } finally { navigation.closeRoomDbForCaller(db); }
});

const briefing = startup(dir, 'reopen-1');

check('the reopen briefing carries the governing question and its last shift', () => {
  const g = briefing.governing_question;
  assert.ok(g, 'briefing.governing_question is missing');
  assert.equal(g.status, 'set');
  assert.equal(g.text, Q2);
  assert.equal(g.version, 2);
  assert.equal(g.total_versions, 2);
  assert.ok(g.last_change, 'last_change is missing');
  assert.equal(g.last_change.kind, 'refines');
  assert.equal(g.last_change.from_text, Q1);
  assert.equal(g.last_change.account_text, ACCOUNT);
});

check('the reopen briefing shows the open confound as its own words, not an empty line', () => {
  assert.ok(briefing.open_questions.includes(CONFOUND), JSON.stringify(briefing.open_questions));
  assert.equal(briefing.open_questions.filter((q) => !q).length, 0, 'an open question rendered empty');
});

check('a room with no governing question says so plainly', () => {
  const empty = freshRoom();
  const b = startup(empty, 'reopen-2');
  assert.ok(b.governing_question, 'governing_question is missing');
  assert.equal(b.governing_question.text, null);
  assert.equal(b.governing_question.status, 'not_set');
});

process.stdout.write('\n' + passed + ' passed, ' + failed + ' failed\n');
process.exit(failed === 0 ? 0 : 1);
