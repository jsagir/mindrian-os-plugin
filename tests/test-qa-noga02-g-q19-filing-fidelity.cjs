'use strict';
// QA NOGA-02 Q-19 (NOGA-03 QA-20): filing a long text through a model dropped words. The artifact_file receipt
// states the character count and sha256 of the body it received, and a caller's expected sha256 that does not
// match is stated plainly. Synthetic temp rooms only. No em-dashes.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q19-home-'));
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q19-rooms-'));
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_BRAIN_KEY;

const REPO = path.resolve(__dirname, '..');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const { _internal } = require(path.join(REPO, 'lib', 'mcp', 'tools', 'views.cjs'));
const { birthRoom } = require(path.join(REPO, 'lib', 'core', 'navigation', 'room-birth.cjs'));

let passed = 0;
let failed = 0;
function check(label, fn) {
  try { fn(); passed += 1; process.stdout.write('ok - ' + label + '\n'); }
  catch (e) { failed += 1; process.stdout.write('FAIL - ' + label + '\n  ' + (e && e.message) + '\n'); }
}

const roomDir = path.join(process.env.MINDRIAN_ROOMS_HOME, 'q19');
assert.equal(birthRoom({ slug: 'q19', roomDir, sessionId: 's-q19', ventureText: 'x', jtbd: 'x', blueprintFamily: 'venture', approvedBy: 'test' }).ok, true);

function file(params) {
  const db = navigation.openRoomDbForCaller(roomDir);
  try { return _internal.fileArtifact(db, roomDir, params); } finally { navigation.closeRoomDbForCaller(db); }
}
const SOURCE = '# Transcript\n\nSpeaker: and um and and we track it every visit, café included.\n';
const sha = crypto.createHash('sha256').update(SOURCE, 'utf8').digest('hex');

const plain = file({ section: 'meetings', filename: 'talk-one', content: SOURCE });
check('the receipt states the character count and sha256 of the body it received', () => {
  assert.ok(plain.content_check, JSON.stringify(Object.keys(plain)));
  assert.equal(plain.content_check.characters, Array.from(SOURCE).length);
  assert.equal(plain.content_check.sha256, sha);
  assert.match(plain.content_check.plain, /characters/);
  assert.equal(plain.content_check.expected, 'not_given');
});

const same = file({ section: 'meetings', filename: 'talk-two', content: SOURCE, expectedSha256: sha });
check('a matching expected sha256 is stated as a match', () => {
  assert.equal(same.ok, true);
  assert.equal(same.content_check.expected, 'match');
});

const dropped = SOURCE.replace('and um and and ', 'and ');
const bad = file({ section: 'meetings', filename: 'talk-three', content: dropped, expectedSha256: sha });
check('a mismatch with the expected sha256 is stated plainly', () => {
  assert.equal(bad.content_check.expected, 'mismatch');
  assert.match(bad.content_check.plain, /does not match/);
});

process.stdout.write('\n' + passed + ' passed, ' + failed + ' failed\n');
process.exit(failed === 0 ? 0 : 1);
