#!/usr/bin/env node
'use strict';
/*
 * Phase 415 plan 04 (design slice S2: D-m3, R-M9, R2-M2) -- the root-only
 * scaffold rule for the generated hub files and the rebuildGraph root-pass skip.
 *
 * WHY: rebuildGraph indexes every indexable root file as an Artifact node, and
 * the tri-modal index then gives each node an eureka_fts row. The hub files the
 * room-hub generator writes at a room root (AGENTS.md, ONTOLOGY.md, CLAUDE.md)
 * are generated text, not the navigator's work, so they must not become
 * Artifact nodes or search rows. A hand block with real text is the owner's
 * work (ruling 5, the motj case) and must stay indexed.
 *
 * Legs:
 *   H1 AGENTS.md at a root: generated block plus empty hand pair = scaffold;
 *      hand text = content.
 *   H2 ONTOLOGY.md at a root: the same with the ontology pairs.
 *   H3 CLAUDE.md at a root: equal to the template = scaffold; template plus one
 *      line = content; a mindrianOS-shaped hand CLAUDE.md = content.
 *   H4 the same three files in a folder without .room-root keep today's answer
 *      (content).
 *   H5 an AGENTS.md with a start sentinel and no end sentinel = content (the
 *      same file with the end line restored is scaffold, so the leg is not
 *      vacuous).
 *   H6 rebuildGraph: no Artifact node and no eureka_fts row for scaffold hub
 *      files at the root.
 *   H7 rebuildGraph: a motj-shaped AGENTS.md (hand text in the hand block) is
 *      an Artifact node.
 *   H8 rebuildGraph: root USER.md and note.md are still Artifact nodes.
 *
 * Every hub file is built with sentinel-block spliceBlock and synthetic text
 * (no fleet room text). Zero network (eureka-offline-preload plus
 * _forceUnavailable on the embed leg), mkdtemp only. No em or en dashes.
 */

require('./eureka-offline-preload.cjs');

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const sb = require(path.join(ROOT, 'lib/core/sentinel-block.cjs'));
const sp = require(path.join(ROOT, 'lib/core/scaffold-predicate.cjs'));
const roomDb = require(path.join(ROOT, 'lib/core/room-db.cjs'));
const lazygraph = require(path.join(ROOT, 'lib/core/lazygraph-ops.cjs'));
const tri = require(path.join(ROOT, 'lib/core/semantic-index/tri-modal-index.cjs'));

const TEMPLATE_PATH = path.join(ROOT, 'templates/room-hub/CLAUDE.md.tmpl');

let failures = 0;
const pending = [];
function leg(name, fn) { pending.push({ name, fn }); }

const tmpRoots = [];
function mkTmp(label) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'test-415-hub-' + label + '-'));
  tmpRoots.push(d);
  return d;
}
function mkRoom(label) {
  const d = mkTmp(label);
  fs.writeFileSync(path.join(d, '.room-root'), '');
  return d;
}
function w(dir, name, body) {
  fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, name);
  fs.writeFileSync(p, body);
  return p;
}

// Synthetic generated block body: a meta line plus a few lines of plain text.
function genBody(kind) {
  return [
    sb.metaLine(1, 'abc123def456'),
    '# Room hub (' + kind + ')',
    '',
    'Sections: alpha, beta, gamma.',
    'Edge types: INFORMS, EVIDENCES.',
  ].join('\n');
}

// Synthetic filler of about n bytes.
function filler(n, word) {
  const line = 'Synthetic ' + word + ' note line about a made-up venture and its plain test words.\n';
  let out = '';
  while (out.length < n) out += line;
  return out.slice(0, n).replace(/\n?$/, '\n');
}

function hubFile(genPair, handPair, handBody) {
  let text = sb.spliceBlock('', handPair, handBody, { position: 'bottom' });
  text = sb.spliceBlock(text, genPair, genBody(genPair.start), { position: 'top' });
  return text;
}
function agentsText(handBody) { return hubFile(sb.HUB_GENERATED, sb.HUB_HAND, handBody); }
function ontologyText(handBody) { return hubFile(sb.ONTOLOGY_GENERATED, sb.ONTOLOGY_HAND, handBody); }
function templateText() { return fs.readFileSync(TEMPLATE_PATH, 'utf8'); }
function mindrianOsShapedClaude() { return '@AGENTS.md\n\n# Room notes\n\n' + filler(3900, 'claude'); }

// ---------------------------------------------------------------------------
// Predicate legs
// ---------------------------------------------------------------------------

leg('H1 root AGENTS.md: empty hand block = scaffold, hand text = content', () => {
  const room = mkRoom('h1');
  const p = w(room, 'AGENTS.md', agentsText(''));
  assert.equal(sp.isScaffoldFile(p), true, 'generated block plus empty hand pair must be scaffold');
  w(room, 'AGENTS.md', agentsText('my note'));
  assert.equal(sp.isScaffoldFile(p), false, 'a hand block with text must be content');
});

leg('H2 root ONTOLOGY.md: empty hand block = scaffold, hand text = content', () => {
  const room = mkRoom('h2');
  const p = w(room, 'ONTOLOGY.md', ontologyText(''));
  assert.equal(sp.isScaffoldFile(p), true, 'generated block plus empty hand pair must be scaffold');
  w(room, 'ONTOLOGY.md', ontologyText('A kind the owner defined by hand.'));
  assert.equal(sp.isScaffoldFile(p), false, 'a hand block with text must be content');
});

leg('H3 root CLAUDE.md: template bytes = scaffold; template plus a line or a hand file = content', () => {
  const room = mkRoom('h3');
  const p = w(room, 'CLAUDE.md', templateText());
  assert.equal(sp.isScaffoldFile(p), true, 'the template body must be scaffold');
  w(room, 'CLAUDE.md', templateText() + 'One extra line by hand.\n');
  assert.equal(sp.isScaffoldFile(p), false, 'template plus one line must be content');
  const shaped = mindrianOsShapedClaude();
  assert.ok(Buffer.byteLength(shaped) > 3800, 'fixture size');
  w(room, 'CLAUDE.md', shaped);
  assert.equal(sp.isScaffoldFile(p), false, 'a mindrianOS-shaped CLAUDE.md must be content');
});

leg('H4 outside a room root the three hub names keep today\'s answer (content)', () => {
  const dir = mkTmp('h4');
  assert.equal(sp.isScaffoldFile(w(dir, 'AGENTS.md', agentsText(''))), false);
  assert.equal(sp.isScaffoldFile(w(dir, 'ONTOLOGY.md', ontologyText(''))), false);
  assert.equal(sp.isScaffoldFile(w(dir, 'CLAUDE.md', templateText())), false);
});

leg('H5 root AGENTS.md with a start sentinel and no end sentinel = content', () => {
  const room = mkRoom('h5');
  const good = agentsText('');
  const p = w(room, 'AGENTS.md', good);
  assert.equal(sp.isScaffoldFile(p), true, 'control: the balanced file is scaffold');
  const broken = good.split('\n').filter((l) => l !== sb.HUB_HAND.end).join('\n');
  assert.notEqual(broken, good, 'fixture must lose the end line');
  w(room, 'AGENTS.md', broken);
  assert.equal(sp.isScaffoldFile(p), false, 'an unbalanced file must be content');
});

// ---------------------------------------------------------------------------
// rebuildGraph legs
// ---------------------------------------------------------------------------

async function runRebuild(roomDir) {
  const db = roomDb.openRoomDb(roomDir);
  try { return await lazygraph.rebuildGraph(db, roomDir); } finally { roomDb.closeRoomDb(db); }
}
async function buildFts(roomDir) {
  const db = roomDb.openRoomDb(roomDir);
  try {
    tri.openIndex(db);
    return await tri.indexNodes(db, { roomDir: roomDir, _forceUnavailable: true });
  } finally { roomDb.closeRoomDb(db); }
}
function nodeRow(roomDir, id) {
  const db = roomDb.openRoomDb(roomDir);
  try { return db.prepare('SELECT id, type FROM nodes WHERE id = ?').get(id) || null; } finally { roomDb.closeRoomDb(db); }
}
// A root file's artifact id equals its section id (getArtifactId gives 'AGENTS',
// section = first segment = 'AGENTS'), so the Section upsert in
// _indexArtifactBody overwrites the Artifact row type (pre-existing, logged in
// deferred-items.md). "Indexed" here therefore means: a node with the id exists
// AND the BELONGS_TO edge the indexer writes for that artifact exists.
function indexedMarker(roomDir, id) {
  const db = roomDb.openRoomDb(roomDir);
  try {
    const node = db.prepare('SELECT id, type FROM nodes WHERE id = ?').get(id) || null;
    const edge = db.prepare("SELECT source FROM edges WHERE source = ? AND type = 'BELONGS_TO'").get(id) || null;
    return { node: node, edge: edge };
  } finally { roomDb.closeRoomDb(db); }
}
function assertIndexed(roomDir, id) {
  const m = indexedMarker(roomDir, id);
  assert.ok(m.node, id + ' must have a node');
  assert.ok(m.node.type === 'Artifact' || m.node.type === 'Section', id + ' node type ' + m.node.type);
  assert.ok(m.edge, id + ' must have its BELONGS_TO edge');
}
function assertNotIndexed(roomDir, id) {
  const m = indexedMarker(roomDir, id);
  assert.equal(m.node, null, 'no node for scaffold ' + id);
  assert.equal(m.edge, null, 'no BELONGS_TO edge for scaffold ' + id);
}
function ftsRow(roomDir, id) {
  const db = roomDb.openRoomDb(roomDir);
  try {
    const t = db.prepare("SELECT name FROM sqlite_master WHERE name = 'eureka_fts'").get();
    if (!t) return { table: false, row: null };
    return { table: true, row: db.prepare('SELECT node_id FROM eureka_fts WHERE node_id = ?').get(id) || null };
  } finally { roomDb.closeRoomDb(db); }
}

function seedRoom(label) {
  const room = mkRoom(label);
  w(path.join(room, 'problem-definition'), 'brief.md', '# Brief\n\n' + filler(300, 'brief'));
  return room;
}

leg('H6 rebuildGraph: no Artifact node and no eureka_fts row for scaffold hub files at the root', async () => {
  const room = seedRoom('h6');
  w(room, 'AGENTS.md', agentsText(''));
  w(room, 'ONTOLOGY.md', ontologyText(''));
  w(room, 'CLAUDE.md', templateText());
  await runRebuild(room);
  assert.ok(nodeRow(room, 'problem-definition/brief'), 'control: the section artifact is indexed');
  for (const id of ['AGENTS', 'ONTOLOGY', 'CLAUDE']) assertNotIndexed(room, id);
  const idx = await buildFts(room);
  // A second rebuild after the FTS build: the reconcile must leave no row either.
  await runRebuild(room);
  if (idx && idx.fts_backend === 'fts5') {
    assert.ok(ftsRow(room, 'problem-definition/brief').row, 'control: the section artifact has an FTS row');
    for (const id of ['AGENTS', 'ONTOLOGY', 'CLAUDE']) {
      const r = ftsRow(room, id);
      assert.equal(r.row, null, 'no eureka_fts row for scaffold ' + id + '.md');
    }
  } else {
    console.log('    (FTS5 not available on this build: the eureka_fts half is skipped, nodes half ran)');
  }
});

leg('H7 rebuildGraph: a motj-shaped root AGENTS.md with hand text is an Artifact node', async () => {
  const room = seedRoom('h7');
  const hand = filler(6700, 'motj');
  assert.ok(Buffer.byteLength(hand) > 6600, 'fixture size');
  w(room, 'AGENTS.md', agentsText(hand.replace(/\n$/, '')));
  await runRebuild(room);
  assertIndexed(room, 'AGENTS');
});

leg('H8 rebuildGraph: root USER.md and note.md are indexed as before', async () => {
  const room = seedRoom('h8');
  w(room, 'USER.md', '# User\n\nRole: synthetic.\n');
  w(room, 'note.md', '# Note\n\n' + filler(200, 'note'));
  w(room, 'AGENTS.md', agentsText(''));
  await runRebuild(room);
  for (const id of ['USER', 'note']) assertIndexed(room, id);
  assertNotIndexed(room, 'AGENTS');
});

// ---------------------------------------------------------------------------
// runner
// ---------------------------------------------------------------------------

(async function main() {
  for (const { name, fn } of pending) {
    try {
      await fn();
      console.log('ok - ' + name);
    } catch (err) {
      failures += 1;
      console.log('not ok - ' + name);
      console.log('    ' + String(err && err.message ? err.message : err).split('\n').join('\n    '));
    }
  }
  for (const d of tmpRoots) {
    try { fs.rmSync(d, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  }
  if (failures > 0) {
    console.log('test-415-scaffold-hub-files: ' + failures + ' leg(s) FAILED');
    process.exit(1);
  }
  console.log('test-415-scaffold-hub-files: ' + pending.length + '/' + pending.length + ' legs PASSED');
  process.exit(0);
})();
