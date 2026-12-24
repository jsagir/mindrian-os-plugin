#!/usr/bin/env node
'use strict';

/**
 * Quick 261224-bkw, part A: a text on the path from a room to the Eureka engine is cut at whole characters.
 *
 * Why: a plain slice can end between the two halves of a surrogate pair. Half of a pair makes a request that a
 * strict reader refuses. Local only: an in-memory database and a temp room folder. No engine, no network.
 *
 * Arms (one line each at column 1: "ok - A<n> ..." or "FAIL - A<n> ..."):
 *   A1  a node text cut at 4,096
 *   A2  a file excerpt from an injected reader, cut at 4,000
 *   A3  the four edge fields with a cut
 *   A4  readContainedTextExcerpt with maxChars 4000
 *   A5  every string of A1 to A4 is well formed, and the JSON holds no escaped half of a pair
 *   A6  a cut that does not touch a pair equals a plain slice
 *   A7  half of a pair that is already in a stored property becomes U+FFFD; the text hash does not change
 *   A8  safeSliceEnd and safeSlice direct cases; the helper has one home
 *
 * CJS. Hyphens only.
 */

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const REPO = path.resolve(__dirname, '..');
const containment = require(path.join(REPO, 'lib', 'core', 'room-path-containment.cjs'));
const projection = require(path.join(REPO, 'lib', 'core', 'navigation', 'engine-projection.cjs'));

const EMOJI = '\u{1F600}';
const HALF = '\uD83D';
const REPLACED = '\uFFFD';
const TAIL = ' and a tail';
const ESCAPED_HALF = /\\ud[89a-f]/i;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const across = (limit) => 'a'.repeat(limit - 1) + EMOJI + TAIL;

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 't374-bkw-chars-'));
const ROOM = path.join(TMP, 'room');
fs.mkdirSync(path.join(ROOM, 'notes'), { recursive: true });

let failed = 0;
function chk(id, label, fn) {
  try {
    fn();
    process.stdout.write('ok - ' + id + ' ' + label + '\n');
  } catch (err) {
    failed += 1;
    process.stdout.write('FAIL - ' + id + ' ' + label + ' :: ' + String((err && err.message) || err).split('\n')[0] + '\n');
  }
}

// nodes: [id, type, properties]; edges: [source, target, type, properties]. A properties string is stored as it is.
function project(nodes, edges, options) {
  const db = new DatabaseSync(':memory:');
  const text = (value) => (typeof value === 'string' ? value : JSON.stringify(value));
  try {
    db.exec('CREATE TABLE nodes (id TEXT PRIMARY KEY, type TEXT NOT NULL, properties TEXT DEFAULT \'{}\')');
    db.exec('CREATE TABLE edges (source TEXT NOT NULL, target TEXT NOT NULL, type TEXT NOT NULL, properties TEXT DEFAULT \'{}\')');
    for (const n of nodes) db.prepare('INSERT INTO nodes VALUES (?, ?, ?)').run(n[0], n[1], text(n[2]));
    for (const e of edges || []) db.prepare('INSERT INTO edges VALUES (?, ?, ?, ?)').run(e[0], e[1], e[2], text(e[3]));
    return projection.projectEngineSnapshot(db, { node_ids: nodes.map((n) => n[0]), scope_id: 'room-1' }, options).snapshot;
  } finally { db.close(); }
}

const EDGE_LIMITS = Object.freeze({ transform: 1000, created_at: 128, evidence: 2000, quarantine_source: 200 });
const nodeText = () => project([['claim:a', 'claim', { title: 'A', text: across(4096) }]]);
const fileText = () => project([['notes/a', 'Artifact', { title: 'A' }]], [],
  { readArtifactText: () => ({ text: across(4000), truncated: false }) });
const edgeFields = () => project(
  [['claim:a', 'claim', { text: 'one' }], ['claim:b', 'claim', { text: 'two' }]],
  [['claim:a', 'claim:b', 'SUPPORTS', Object.fromEntries(Object.entries(EDGE_LIMITS).map(([k, n]) => [k, across(n)]))]]);
function excerpt(name, body, maxChars) {
  fs.writeFileSync(path.join(ROOM, 'notes', name), body);
  return containment.readContainedTextExcerpt(ROOM, 'notes/' + name, { maxChars });
}

chk('A1', 'a node text is cut before the emoji and the hash covers the full text', () => {
  const node = nodeText().nodes[0];
  assert.equal(node.text.length, 4095);
  assert.equal(node.text, 'a'.repeat(4095));
  assert.equal(node.text_truncated, true);
  assert.equal(node.text_sha256, sha(across(4096)));
});

chk('A2', 'a file excerpt is cut before the emoji and the hash covers the cut text', () => {
  const node = fileText().nodes[0];
  assert.equal(node.text.length, 3999);
  assert.equal(node.text, 'a'.repeat(3999));
  assert.equal(node.text_truncated, true);
  assert.equal(node.text_sha256, sha('a'.repeat(3999)));
});

chk('A3', 'the four edge fields are cut before the emoji', () => {
  const attrs = edgeFields().edges[0].attrs;
  for (const [key, limit] of Object.entries(EDGE_LIMITS)) {
    assert.equal(attrs[key].length, limit - 1, key + ' has length ' + attrs[key].length);
    assert.equal(attrs[key], 'a'.repeat(limit - 1), key);
  }
});

chk('A4', 'the contained reader cuts a file before the emoji', () => {
  const got = excerpt('across.md', across(4000), 4000);
  assert.equal(got.ok, true);
  assert.equal(got.text.length, 3999);
  assert.equal(got.text, 'a'.repeat(3999));
  assert.equal(got.truncated, true);
});

chk('A5', 'every cut string is well formed and the JSON holds no escaped half of a pair', () => {
  const snapshots = [nodeText(), fileText(), edgeFields()];
  const strings = [snapshots[0].nodes[0].text, snapshots[1].nodes[0].text,
    ...Object.values(snapshots[2].edges[0].attrs), excerpt('across.md', across(4000), 4000).text];
  assert.equal(strings.length, 7);
  strings.forEach((s, i) => assert.equal(s.isWellFormed(), true, 'string ' + i + ' ends with half of a pair'));
  for (const snapshot of snapshots) assert.equal(ESCAPED_HALF.test(JSON.stringify(snapshot)), false);
});

chk('A6', 'a cut that does not touch a pair equals a plain slice', () => {
  const cases = (limit) => ['b'.repeat(limit + 50), 'b'.repeat(limit - 2) + EMOJI + TAIL, 'b'.repeat(limit)];
  for (const body of cases(4096)) {
    const node = project([['claim:a', 'claim', { text: body }]]).nodes[0];
    assert.equal(node.text, body.slice(0, 4096));
    assert.equal(node.text_truncated, body.length > 4096);
  }
  cases(4000).forEach((body, i) => {
    const got = excerpt('plain-' + i + '.md', body, 4000);
    assert.equal(got.text, body.slice(0, 4000));
    assert.equal(got.truncated, body.length > 4000);
  });
  for (const body of cases(1000)) {
    const edge = project([['a', 'claim', { text: '1' }], ['b', 'claim', { text: '2' }]], [['a', 'b', 'SUPPORTS', { transform: body }]]).edges[0];
    assert.equal(edge.attrs.transform, body.slice(0, 1000));
  }
});

chk('A7', 'half of a pair in a stored property becomes the replacement character and the hash stays', () => {
  const original = 'left ' + HALF + ' right';
  const cleaned = 'left ' + REPLACED + ' right';
  const stored = JSON.stringify({ title: original, text: original, domain: original });
  assert.equal(ESCAPED_HALF.test(stored), true, 'the stored property holds the half');
  const snapshot = project([['claim:a', 'claim', stored], ['claim:b', 'claim', { text: 'two' }]],
    [['claim:a', 'claim:b', 'SUPPORTS', JSON.stringify({ evidence: original, confidence: 0.5 })]]);
  const node = snapshot.nodes.find((n) => n.id === 'claim:a');
  assert.equal(node.text, cleaned);
  assert.equal(node.name, cleaned);
  assert.equal(node.attrs.domain, cleaned);
  assert.equal(snapshot.edges[0].attrs.evidence, cleaned);
  assert.equal(snapshot.edges[0].attrs.confidence, 0.5, 'a value that is not a string is unchanged');
  assert.equal(node.text_sha256, sha(original));
  assert.equal(ESCAPED_HALF.test(JSON.stringify(snapshot)), false);
});

chk('A8', 'the shared helper: direct cases and one home', () => {
  const file = path.join(REPO, 'lib', 'core', 'safe-slice.cjs');
  assert.equal(fs.existsSync(file), true, 'lib/core/safe-slice.cjs is missing');
  const { safeSliceEnd, safeSlice } = require(file);
  assert.equal(safeSliceEnd('abc', 0), 0);
  assert.equal(safeSliceEnd('abc', -4), 0);
  assert.equal(safeSliceEnd('abc', 99), 3);
  assert.equal(safeSliceEnd('', 5), 0);
  assert.equal(safeSliceEnd('a' + EMOJI + 'b', 2), 1);
  assert.equal(safeSliceEnd('a' + EMOJI + 'b', 3), 3);
  assert.equal(safeSlice('', 5), '');
  assert.equal(safeSlice('abc', 0), '');
  assert.equal(safeSlice('abc', 99), 'abc');
  assert.equal(safeSlice(EMOJI, 1), '');
  assert.equal(safeSlice('a' + EMOJI + 'b', 2), 'a');
  assert.equal(safeSlice('a' + EMOJI + 'b', 3), 'a' + EMOJI);
  assert.equal(/\brequire\s*\(/.test(fs.readFileSync(file, 'utf8')), false, 'the helper file must load nothing');
  const envelope = fs.readFileSync(path.join(REPO, 'lib', 'core', 'session-context-envelope.cjs'), 'utf8');
  assert.match(envelope, /require\('\.\/safe-slice\.cjs'\)/);
  assert.equal(/function\s+safeSliceEnd/.test(envelope), false, 'the envelope module still has its own copy');
});

fs.rmSync(TMP, { recursive: true, force: true });
process.stdout.write(failed ? '\n' + failed + ' arm(s) failed\n' : '\nall arms passed\n');
process.exit(failed ? 1 : 0);
