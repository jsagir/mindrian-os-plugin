'use strict';
// Disposable rooms and in-process context_assemble calls only.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const fixtures = require('./fixtures/415/hub-fixtures.cjs');
const { makeRoom } = require('./fixtures/412/room-fixtures.cjs');
const { mkIsolatedHome } = require('./helpers/isolated-home-36925.cjs');
const roomDb = require('../lib/core/room-db.cjs');
const markers = require('../lib/core/sentinel-block.cjs');
const hub = require('../lib/core/room-hub.cjs');
const frames = require('../lib/core/frame-provenance.cjs');

const question = 'Which route should we try first?';
const proposal = { text: question, origin: 'chosen' };

function createRoom(home) {
  const room = makeRoom(home);
  roomDb.closeRoomDb(roomDb.openRoomDb(room));
  return room;
}

function fixture(t) {
  const iso = mkIsolatedHome('guide');
  for (const key of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_DISABLE_AUTO_REGISTER',
    'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) {
    const prev = process.env[key];
    delete process.env[key];
    t.after(() => { if (prev === undefined) delete process.env[key]; else process.env[key] = prev; });
  }
  process.env.MINDRIAN_DISABLE_AUTO_REGISTER = '1';
  process.env.HOME = process.env.USERPROFILE = iso.home;
  process.env.MINDRIAN_ROOMS_HOME = iso.roomsHome;
  t.after(() => iso.cleanup());
  const room = createRoom(iso.roomsHome);
  assert.equal(hub.writeHubFiles(room).ok, true);
  const agents = path.join(room, 'AGENTS.md');
  const ontology = path.join(room, 'ONTOLOGY.md');
  const snapshot = () => [agents, ontology].map(file => fs.existsSync(file) ? fs.readFileSync(file) : null);
  let handler;
  require('../lib/mcp/tools/context.cjs').register({
    registerTool(name, _config, h) { if (name === 'context_assemble') handler = h; },
    tool(name, _desc, _shape, h) { if (name === 'context_assemble') handler = h; },
    server: { getClientCapabilities() { return {}; } },
  }, { fallbackRoomDir: room, surface: 'cli' });
  async function read(sessionId, mode = 'auto') {
    const response = await handler({ hub: mode }, { sessionId });
    const result = JSON.parse(response.content[0].text.split('\n\n## Suggested Next')[0]);
    assert.equal(result.ok, true);
    return result.hub;
  }
  return { room, agents, ontology, snapshot, read };
}

for (const [name, damage] of [
  ['missing', file => fs.unlinkSync(file)],
  ['awaiting adoption', file => fs.writeFileSync(file, '# Private guide\n')],
  ['edited with metadata intact', (file, text) => fs.writeFileSync(file,
    text.replace(markers.ONTOLOGY_GENERATED.start, '$&\nPrivate edit'))],
  ['missing hand block', (file, text) => fs.writeFileSync(file, markers.stripBlock(text, markers.ONTOLOGY_HAND))],
  ['unbalanced hand block', (file, text) => fs.writeFileSync(file, text.replace(markers.ONTOLOGY_HAND.end, ''))],
  ['overlapping hand block', (file, text) => fs.writeFileSync(file,
    markers.ONTOLOGY_HAND.start + '\n' + text.replace(markers.ONTOLOGY_HAND.start, ''))],
]) {
  test('both files stay untouched when ONTOLOGY.md is ' + name, async t => {
    const { room, ontology, snapshot, read } = fixture(t);
    damage(ontology, fs.readFileSync(ontology, 'utf8'));
    const before = snapshot();
    fixtures.setQuestion(room, question);
    assert.deepEqual(snapshot(), before);
    assert.equal(fs.existsSync(path.join(room, '.mindrian', 'hub-previous')), false);
    assert.equal(await read('guide-first'), null);
    assert.equal(await read('guide-second', 'full'), null);
    assert.deepEqual(snapshot(), before);
  });
}

test('unreadable guide or sealed room leaves the managed pair alone', async t => {
  const { room, ontology, snapshot, read } = fixture(t);
  const before = snapshot();
  const original = fs.readFileSync;
  const fault = t.mock.method(fs, 'readFileSync', (file, ...args) => {
    if (file === ontology) throw new Error('fixture read failed');
    return original(file, ...args);
  });
  fixtures.setQuestion(room, question);
  assert.equal(await read('unreadable'), null);
  fault.mock.restore();
  assert.deepEqual(snapshot(), before);
  fs.writeFileSync(path.join(room, 'GUARDRAIL.md'), 'sealed');
  fixtures.withDb(room, db => {
    assert.equal(frames.setGoverningQuestion(db, room, {
      ...proposal, text: 'Which sample should we try?', account: 'The route now has two samples.',
    }).ok, true);
  });
  assert.deepEqual(snapshot(), before);
});

test('an edited AGENTS.md also prevents a stale ontology from being replaced', async t => {
  const { room, agents, snapshot, read } = fixture(t);
  fixtures.seedConcept(room, { id: 'concept:sample', name: 'sample' });
  fs.writeFileSync(agents, fs.readFileSync(agents, 'utf8')
    .replace(markers.HUB_GENERATED.start, '$&\nPrivate correction'));
  const before = snapshot();
  fixtures.setQuestion(room, question);
  assert.deepEqual(snapshot(), before);
  assert.equal(await read('edited-agents'), null);
});

test('the wrong room, a closed connection and an unreadable database cannot supply a guide', t => {
  const { room, snapshot } = fixture(t);
  const other = createRoom(path.dirname(room));
  const before = snapshot();
  fixtures.withDb(other, db => {
    assert.equal(hub.readHubInputs(room, db).dbReadable, false);
    assert.equal(hub.refreshExistingHub(room, db), null);
    assert.equal(db.prepare('SELECT 1 AS ok').get().ok, 1);
  });
  const closed = fixtures.withDb(room, db => {
    const prepare = db.prepare.bind(db);
    for (const query of ['SELECT DISTINCT type FROM edges', 'SUPERSEDES', 'MAPS_TO_SECTION', 'PART_OF']) {
      const fault = t.mock.method(db, 'prepare', sql => {
        if (sql.includes(query)) throw new Error('fixture database failed');
        return prepare(sql);
      });
      assert.equal(hub.readHubInputs(room, db).dbReadable, false, query);
      assert.equal(hub.refreshExistingHub(room, db), null);
      fault.mock.restore();
    }
    return db;
  });
  assert.equal(hub.readHubInputs(room, closed).dbReadable, false);
  assert.equal(hub.refreshExistingHub(room, closed), null);
  assert.deepEqual(snapshot(), before);
});

test('an owned commit uses the committed connection and leaves it open', t => {
  const { room, agents } = fixture(t);
  fixtures.withDb(room, db => {
    const refresh = t.mock.method(hub, 'refreshExistingHub');
    assert.equal(frames.setGoverningQuestion(db, room, proposal).ok, true);
    assert.equal(refresh.mock.callCount(), 1);
    assert.equal(refresh.mock.calls[0].arguments[1], db);
    assert.equal(refresh.mock.calls[0].result.ok, true);
    assert.equal(frames.readQuestionHistory(db, room).versions.length, 1);
    assert.ok(fs.readFileSync(agents, 'utf8').includes(question));
  });
});

test('a caller-owned rollback never projects its uncommitted question', async t => {
  const { room, snapshot, read } = fixture(t);
  const before = snapshot();
  fixtures.withDb(room, db => {
    db.exec('BEGIN IMMEDIATE');
    assert.equal(frames.setGoverningQuestion(db, room, proposal).ok, true);
    assert.equal(hub.refreshExistingHub(room, db), null);
    assert.deepEqual(snapshot(), before);
    db.exec('ROLLBACK');
    assert.equal(frames.readQuestionHistory(db, room).versions.length, 0);
  });
  assert.equal((await read('rolled-back')).agents.includes(question), false);
  assert.deepEqual(snapshot(), before);
});

test('a failed write keeps history and hand text, and two sessions recover from stale files', async t => {
  const { room, agents, ontology, snapshot, read } = fixture(t);
  const note = 'Private note\r\nSpacing   \n';
  for (const [file, pair] of [[agents, markers.HUB_HAND], [ontology, markers.ONTOLOGY_HAND]]) {
    fs.writeFileSync(file, markers.spliceBlock(fs.readFileSync(file, 'utf8'), pair, note));
  }
  const before = snapshot();
  const first = await read('session-a');
  assert.equal((await read('session-a')).unchanged, true);
  const original = fs.renameSync;
  let failed = false;
  const fault = t.mock.method(fs, 'renameSync', (from, to) => {
    if (to === agents) { failed = true; throw new Error('fixture rename failed'); }
    return original(from, to);
  });
  fixtures.setQuestion(room, question);
  fault.mock.restore();
  assert.equal(failed, true);
  assert.deepEqual(snapshot(), before);
  const updated = await read('session-a');
  assert.notEqual(updated.fingerprint, first.fingerprint);
  assert.ok(updated.agents.includes(question));
  assert.equal(updated.agents.includes('Private note'), false);
  assert.deepEqual(await read('session-b', 'full'), updated);
  assert.deepEqual(snapshot(), before);
  fixtures.withDb(room, db => {
    assert.equal(hub.refreshExistingHub(room, db).ok, true);
    assert.equal(frames.readQuestionHistory(db, room).versions[0].text, question);
  });
  assert.ok(fs.readFileSync(agents, 'utf8').includes(question));
  assert.ok(snapshot().every(bytes => bytes.includes(note)));
});

test('an edited question artifact cannot replace the committed question in a guide', async t => {
  const { room, read, snapshot } = fixture(t);
  const saved = fixtures.withDb(room, db => frames.setGoverningQuestion(db, room, proposal));
  assert.equal(saved.ok, true);
  const before = snapshot();
  fs.writeFileSync(path.join(room, saved.question_handle), 'Unapproved question?\n');
  assert.equal(await read('edited-question', 'full'), null);
  fixtures.withDb(room, db => assert.equal(hub.refreshExistingHub(room, db), null));
  assert.deepEqual(snapshot(), before);
});
