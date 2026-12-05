'use strict';
// QA NOGA-02 Q-25: a measurement room gets no venture-shaped brief lines such as "Missing: TAM sizing".
// A venture room keeps them. Synthetic temp rooms only. No em-dashes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q25-home-'));
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q25-rooms-'));
process.env.MINTO_FROZEN_DATE = '2026-12-05';
process.env.MINTO_FROZEN_TIMESTAMP = '2026-12-05T00:00:00.000Z';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_BRAIN_KEY;

const navigation = require('../lib/core/navigation.cjs');
const frameProvenance = require('../lib/core/frame-provenance.cjs');
const { openRoomDb, closeRoomDb } = require('../lib/core/room-db.cjs');
const gen = require('../scripts/vault-section-minto-generator.cjs');

let passed = 0;
let failed = 0;
function check(label, fn) {
  try { fn(); passed += 1; process.stdout.write('ok - ' + label + '\n'); }
  catch (e) { failed += 1; process.stdout.write('FAIL - ' + label + '\n  ' + (e && e.message) + '\n'); }
}

function makeRoom(purpose, question) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q25-room-'));
  closeRoomDb(openRoomDb(dir));
  const db = navigation.openRoomDbForCaller(dir);
  try {
    if (purpose) navigation.writeClaimNode(db, { knowledge_type: 'heuristic', text: purpose, sessionId: 's-q25', sourceSegment: 'birth:venture:q25' });
    if (question) frameProvenance.setGoverningQuestion(db, dir, { text: question, origin: 'chosen' });
  } finally { navigation.closeRoomDbForCaller(db); }
  const sec = path.join(dir, 'market-analysis');
  fs.mkdirSync(sec, { recursive: true });
  fs.writeFileSync(path.join(sec, 'note-one.md'), '# Note one\n\nA filed note.\n');
  return dir;
}
function gapsFor(dir) {
  return gen.deriveGaps({ name: 'market-analysis', dir: path.join(dir, 'market-analysis'), parentRoomDir: dir }, [{ path: path.join(dir, 'market-analysis', 'note-one.md') }]);
}

const measurement = makeRoom('Measure how symptom order in a disease registry depends on scoring and visit timing.',
  'Can the order of symptoms be told apart from scoring, visit timing and who stops coming?');
const venture = makeRoom('A startup that sells low-cost sensors to clinics.', null);
const legacy = makeRoom(null, null);

check('a measurement room gets no "Missing: TAM sizing" line', () => {
  const gaps = gapsFor(measurement);
  assert.ok(!gaps.some((g) => /TAM|SAM|SOM/.test(g)), JSON.stringify(gaps));
});

check('a measurement room still gets plain evidence gap lines', () => {
  const gaps = gapsFor(measurement);
  assert.ok(gaps.some((g) => /^Missing: /.test(g)), JSON.stringify(gaps));
});

check('a venture room keeps "Missing: TAM sizing"', () => {
  assert.ok(gapsFor(venture).includes('Missing: TAM sizing'));
});

check('a legacy room with no stated words keeps the venture lines', () => {
  assert.ok(gapsFor(legacy).includes('Missing: TAM sizing'));
});

check('the written MINTO.md of a measurement room has no TAM line (regenerated brief)', () => {
  gen.generateAllSectionMintos(measurement, { dryRun: false });
  const minto = fs.readFileSync(path.join(measurement, 'market-analysis', 'MINTO.md'), 'utf8');
  assert.ok(!/TAM sizing/.test(minto), 'MINTO.md still says TAM sizing');
});

check('a question set later in the same process changes the frame (no stale cache)', () => {
  const roomFrame = require('../lib/core/room-frame.cjs');
  const dir = makeRoom(null, null);
  assert.equal(roomFrame.resolveRoomFrame(dir).frame, 'venture');
  const db = navigation.openRoomDbForCaller(dir);
  try { frameProvenance.setGoverningQuestion(db, dir, { text: 'Can symptom order be told apart from scoring and visit timing?', origin: 'chosen' }); }
  finally { navigation.closeRoomDbForCaller(db); }
  assert.equal(roomFrame.resolveRoomFrame(dir).frame, 'research');
});

process.stdout.write('\n' + passed + ' passed, ' + failed + ' failed\n');
process.exit(failed === 0 ? 0 : 1);
