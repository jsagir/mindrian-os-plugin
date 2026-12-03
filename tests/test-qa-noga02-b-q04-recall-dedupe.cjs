#!/usr/bin/env node
'use strict';
/*
 * QA noga02 Lane B, Q-04: Eureka default recall counted a claim and its file
 * as two entries, so one cross-section match came back as a duplicate pair.
 *
 * Root cause: artifact_file writes a claim node 'claim:artifact:<artifact_id>'
 * (source_path 'artifact:<artifact_id>', section in props) and the room indexer
 * writes an Artifact node for the same file ('<section>/<name>'). Nothing in
 * room.db joins the two: the link is the artifact_id in the file frontmatter.
 * buildSubstrate kept both as things, so every lane proposed each match twice.
 *
 * Legs:
 *   D1 one file filed with artifact_file plus one file in another section give
 *      ONE candidate pair, not two.
 *   D2 the substrate counts the merged claim (counts.merged_claims === 1).
 *   D3 a claim with no file node in the graph stays a thing (no over-merge).
 *   D4 runRecall says what the default run cannot do (limits, plain words).
 *   D5 an edge on the claim still excludes the pair on its file (known pair).
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const RECALL = require(path.join(ROOT, 'lib/core/research-planner/perspectives/eureka-recall.cjs'));

const TMP = [];
function mkTmp(tag) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-noga02-q04-' + tag + '-')); TMP.push(d); return d; }
function w(dir, name, body) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, name), body); }

const SHARED = 'Regenerative braking recovers kinetic energy in delivery robots and extends battery range on warehouse routes.';

function buildRoom(opts) {
  const o = opts || {};
  const { openRoomDb, closeRoomDb } = require(path.join(ROOT, 'lib/core/room-db.cjs'));
  const { insertNode } = require(path.join(ROOT, 'lib/core/node-insert.cjs'));
  const navigation = require(path.join(ROOT, 'lib/core/navigation.cjs'));
  const roomDir = mkTmp(o.tag || 'room');
  w(path.join(roomDir, 'research'), 'braking-note.md', '---\nartifact_id: a1b2c3d4e5f6\ntitle: Braking note\n---\n\n# Braking note\n\n' + SHARED + '\n');
  w(path.join(roomDir, 'market'), 'route-cost.md', '---\nartifact_id: 0f9e8d7c6b5a\n---\n\n# Route cost\n\n' + SHARED + '\n');
  const db = openRoomDb(roomDir, { allowExtension: true });
  const ins = (id, type, props, sp) => insertNode(db, id, type, JSON.stringify(props), { source_path: sp, created_by: 'system', epistemic_type: 'observation' });
  // the file node (room indexer shape) and its claim (artifact_file shape)
  ins('research/braking-note', 'Artifact', { title: 'Braking note', section: 'research', text: SHARED }, 'system:rs-engine');
  ins('claim:artifact:a1b2c3d4e5f6', 'claim', { text: SHARED, section: 'research', origin: 'artifact_file' }, 'artifact:a1b2c3d4e5f6');
  // the other section: a file node only
  ins('market/route-cost', 'Artifact', { title: 'Route cost', section: 'market', text: SHARED }, 'system:rs-engine');
  if (o.orphanClaim) {
    // a claim whose file has no node in the graph: it must stay a thing
    ins('claim:artifact:feedfacecafe', 'claim', { text: SHARED + ' Orphan wording.', section: 'ops', origin: 'artifact_file' }, 'artifact:feedfacecafe');
  }
  if (o.claimEdge) {
    navigation.writeEdge(db, { source_id: 'claim:artifact:a1b2c3d4e5f6', target_id: 'market/route-cost', edge_type: 'INFORMS', properties: {} });
  }
  closeRoomDb(db);
  return roomDir;
}

const results = [];
function leg(name, fn) {
  let res;
  try { res = fn(); } catch (e) { res = 'threw ' + ((e && e.stack) || e); }
  results.push([name, res === true, res]);
}

leg('D1 a claim and its file give one pair, not two', function () {
  const rec = RECALL.runRecall(buildRoom({ tag: 'd1' }), { tag: '20261203T000001Z' });
  const pairs = rec.candidates.map(function (c) { return [c.a, c.b].sort().join(' | '); });
  if (pairs.length !== 1) return 'expected 1 candidate, got ' + pairs.length + ': ' + JSON.stringify(pairs);
  if (pairs[0] !== 'market/route-cost | research/braking-note') return 'the file node did not stay: ' + pairs[0];
  return true;
});

leg('D2 the merged claim is counted', function () {
  const rec = RECALL.runRecall(buildRoom({ tag: 'd2' }), { tag: '20261203T000002Z' });
  if (rec.counts.merged_claims !== 1) return 'counts.merged_claims ' + rec.counts.merged_claims;
  if (rec.counts.things !== 2) return 'counts.things ' + rec.counts.things;
  return true;
});

leg('D3 a claim with no file node stays a thing', function () {
  const rec = RECALL.runRecall(buildRoom({ tag: 'd3', orphanClaim: true }), { tag: '20261203T000003Z' });
  if (rec.counts.things !== 3) return 'counts.things ' + rec.counts.things;
  const ids = rec.candidates.map(function (c) { return c.a + ' ' + c.b; }).join(' ');
  if (ids.indexOf('claim:artifact:feedfacecafe') === -1) return 'the orphan claim was dropped: ' + ids;
  return true;
});

leg('D4 the result says what the default run cannot do', function () {
  const rec = RECALL.runRecall(buildRoom({ tag: 'd4' }), { tag: '20261203T000004Z' });
  if (!Array.isArray(rec.limits) || rec.limits.length === 0) return 'no limits in the result';
  const text = rec.limits.join(' ');
  if (!/only/i.test(text) || !/outside/i.test(text)) return 'limits do not name the room-only scope: ' + text;
  if (/[\u2013\u2014]/.test(text)) return 'dash character in limits';
  return true;
});

leg('D5 an edge on the claim excludes the pair on its file', function () {
  const rec = RECALL.runRecall(buildRoom({ tag: 'd5', claimEdge: true }), { tag: '20261203T000005Z' });
  if (rec.candidates.length !== 0) return 'a known pair came back: ' + JSON.stringify(rec.candidates.map(function (c) { return [c.a, c.b]; }));
  return true;
});

for (const d of TMP) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_e) { /* best effort */ } }
let failed = 0;
for (const [name, ok, res] of results) {
  process.stdout.write((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : ' :: ' + res) + '\n');
  if (!ok) failed += 1;
}
process.stdout.write('\nqa-noga02 Q-04 recall dedupe: ' + (results.length - failed) + '/' + results.length + ' passed\n');
process.exit(failed === 0 ? 0 : 1);
