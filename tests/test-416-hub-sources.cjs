#!/usr/bin/env node
'use strict';
/*
 * Phase 416 lane L4 (416-DESIGN 6.3): one source per fact in the room guide.
 *
 *   S1  ROOM.md venture_stage differs from STATE.md: the doctor room-hub check reports stage_mismatch with the
 *       exact text; check and fix never edit ROOM.md.
 *   S2  a folder under sub-rooms/ with ROOM.md and no .room-root: subroom_folder_not_room with the exact text,
 *       and the guide lists no such sub-room.
 *   S3  the stage of the guide is the STATE.md stage, with the pointer to STATE.md; no stage gives "Stage: not set."
 *   S4  equal stages and no stray sub-room folder: neither finding.
 *
 * Every room is born in an isolated mkdtemp HOME (tests/fixtures/415/hub-fixtures.cjs). Synthetic text only.
 * No em or en dashes in this file.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const F = require('./fixtures/415/hub-fixtures.cjs');
const ROOT = F.ROOT;

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try { fn(); passed += 1; console.log('PASS: ' + name); } catch (e) {
    failed += 1;
    console.log('FAIL: ' + name + '\n    ' + String((e && e.stack) || e).split('\n').slice(0, 6).join('\n    '));
  }
}
function check(cond, msg) { if (!cond) throw new Error(msg); }
function sha(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }

function hub() { return require(path.join(ROOT, 'lib', 'core', 'room-hub.cjs')); }
function doctorMod() { return require(path.join(ROOT, 'lib', 'core', 'doctor', 'room-hub-module.cjs')); }

// Set one frontmatter key of a file (added when absent).
function setFrontmatterKey(file, key, value) {
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  if (!m) { fs.writeFileSync(file, '---\n' + key + ': ' + value + '\n---\n' + text, 'utf8'); return; }
  const lines = m[1].split('\n').filter((l) => !l.startsWith(key + ':'));
  lines.push(key + ': ' + value);
  fs.writeFileSync(file, '---\n' + lines.join('\n') + '\n---' + text.slice(m[0].length), 'utf8');
}
function stageLine(roomDir) {
  const block = hub().renderAgentsMd(hub().readHubInputs(roomDir)).block;
  return block.split('\n').find((l) => l.includes('Stage:')) || '';
}
function findings(roomDir, kind) {
  const c = doctorMod().check({ roomPath: roomDir });
  return (c.drift || []).filter((d) => d.kind === kind);
}

leg('S1 a stage mismatch is reported with the exact text; ROOM.md is never edited', () => {
  const r = F.bornRoom('416s1');
  hub().ensureRoomHub(r.roomDir, { trigger: 'birth' });
  setFrontmatterKey(path.join(r.roomDir, 'ROOM.md'), 'venture_stage', 'Validation');
  setFrontmatterKey(path.join(r.roomDir, 'STATE.md'), 'venture_stage', 'Pre-Opportunity');
  const before = sha(path.join(r.roomDir, 'ROOM.md'));
  const f = findings(r.roomDir, 'stage_mismatch');
  check(f.length === 1, 'stage_mismatch findings: ' + JSON.stringify(f));
  check(f[0].detail === 'ROOM.md says stage Validation; STATE.md, worked out from the nests, says Pre-Opportunity. The guide uses STATE.md.',
    'text: ' + f[0].detail);
  doctorMod().fix({ roomPath: r.roomDir });
  check(sha(path.join(r.roomDir, 'ROOM.md')) === before, 'ROOM.md changed');
  check(findings(r.roomDir, 'stage_mismatch').length === 1, 'fix removed a report-only finding');
});

leg('S2 a sub-rooms folder with ROOM.md and no .room-root is reported and not listed', () => {
  const r = F.bornRoom('416s2');
  hub().ensureRoomHub(r.roomDir, { trigger: 'birth' });
  const sub = path.join(r.roomDir, 'sub-rooms', 'side-study');
  fs.mkdirSync(sub, { recursive: true });
  fs.writeFileSync(path.join(sub, 'ROOM.md'), '---\ndirectory_type: root\n---\n# Side study\n', 'utf8');
  const f = findings(r.roomDir, 'subroom_folder_not_room');
  check(f.length === 1, 'findings: ' + JSON.stringify(f));
  check(f[0].detail === 'sub-rooms/side-study has ROOM.md but no .room-root, so it is not counted as a sub-room.', 'text: ' + f[0].detail);
  check(stageLine(r.roomDir).endsWith('Sub-rooms: none.'), 'guide lists the folder: ' + stageLine(r.roomDir));
});

leg('S3 the guide stage is the STATE.md stage with its pointer; no stage gives not set', () => {
  const r = F.bornRoom('416s3');
  setFrontmatterKey(path.join(r.roomDir, 'ROOM.md'), 'venture_stage', 'Validation');
  setFrontmatterKey(path.join(r.roomDir, 'STATE.md'), 'venture_stage', 'Pre-Opportunity');
  check(stageLine(r.roomDir).startsWith('Stage: Pre-Opportunity (see STATE.md). Parent: none.'),
    'stage line: ' + stageLine(r.roomDir));
  setFrontmatterKey(path.join(r.roomDir, 'STATE.md'), 'venture_stage', 'null');
  check(stageLine(r.roomDir).startsWith('Stage: not set. Parent: none.'), 'no stage: ' + stageLine(r.roomDir));
});

leg('S4 equal stages and no stray folder: neither finding', () => {
  const r = F.bornRoom('416s4');
  hub().ensureRoomHub(r.roomDir, { trigger: 'birth' });
  setFrontmatterKey(path.join(r.roomDir, 'ROOM.md'), 'venture_stage', 'Pre-Opportunity');
  setFrontmatterKey(path.join(r.roomDir, 'STATE.md'), 'venture_stage', 'Pre-Opportunity');
  check(findings(r.roomDir, 'stage_mismatch').length === 0, 'stage_mismatch on equal stages');
  check(findings(r.roomDir, 'subroom_folder_not_room').length === 0, 'subroom finding without a folder');
});

console.log('test-416-hub-sources: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
