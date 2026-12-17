#!/usr/bin/env node
'use strict';
/*
 * Phase 416 lane L4 (416-DESIGN 6.2, ruling R4): when the owner hand block of AGENTS.md routes jobs, the
 * generated block says that the owner's routing wins and holds no competing job table.
 *
 *   O1  a motj-shaped hand block (a "## 1. Find your job" heading and a job table header, content removed):
 *       the owner line, no generated job table, block at most HUB_BLOCK_CAP_BYTES (3,584), hand block sha256 unchanged after
 *       3 writes with changed inputs between them.
 *   O2  the marker line <!-- mos:hub:owner-routes-jobs --> alone detects.
 *   O3  a table header with a Job cell alone detects.
 *   O4  a hand block without routing keeps the generated job table.
 *   O5  a hand AGENTS.md without sentinels that routes jobs: detected on the first write, and a second write
 *       changes nothing.
 *
 * Every room is born in an isolated mkdtemp HOME (tests/fixtures/415/hub-fixtures.cjs). Synthetic text only.
 * No em or en dashes in this file.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const F = require('./fixtures/415/hub-fixtures.cjs');
const ROOT = F.ROOT;
const OWNER_LINE = "The owner's text below the end marker decides which nest a job goes to. Follow it.";

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try { fn(); passed += 1; console.log('PASS: ' + name); } catch (e) {
    failed += 1;
    console.log('FAIL: ' + name + '\n    ' + String((e && e.stack) || e).split('\n').slice(0, 6).join('\n    '));
  }
}
function check(cond, msg) { if (!cond) throw new Error(msg); }
function sha(text) { return crypto.createHash('sha256').update(String(text), 'utf8').digest('hex'); }

function hub() { return require(path.join(ROOT, 'lib', 'core', 'room-hub.cjs')); }
function sb() { return require(path.join(ROOT, 'lib', 'core', 'sentinel-block.cjs')); }

// Write AGENTS.md with an empty generated block and this hand text, then let the writer fill the block.
function withHand(roomDir, handText) {
  const S = sb();
  fs.writeFileSync(path.join(roomDir, 'AGENTS.md'),
    S.HUB_GENERATED.start + '\n' + S.HUB_GENERATED.end + '\n\n' + S.HUB_HAND.start + '\n' + handText + '\n' + S.HUB_HAND.end + '\n', 'utf8');
  return hub().writeHubFiles(roomDir);
}
function readAgents(roomDir) { return fs.readFileSync(path.join(roomDir, 'AGENTS.md'), 'utf8'); }
function generated(roomDir) { return sb().readBlock(readAgents(roomDir), sb().HUB_GENERATED); }
function hand(roomDir) { return sb().readBlock(readAgents(roomDir), sb().HUB_HAND); }
function jobSection(block) {
  const lines = block.split('\n');
  const i = lines.indexOf('## Find your job');
  const out = [];
  for (let k = i + 1; k < lines.length && !lines[k].startsWith('## '); k += 1) out.push(lines[k]);
  return out.filter(Boolean);
}

const MOTJ_SHAPED = [
  '# Synthetic hub: front door for agents',
  '',
  '## 1. Find your job',
  '',
  '| If your job is about | Read this guide | Then start at |',
  '|---|---|---|',
  '',
  '## 2. Three rules that hold everywhere',
  '',
].join('\n');

leg('O1 a motj-shaped hand block: owner line, no job table, under cap, hand bytes kept over 3 writes', () => {
  const r = F.bornRoom('416o1');
  withHand(r.roomDir, MOTJ_SHAPED);
  const handBefore = sha(hand(r.roomDir));
  const gen = generated(r.roomDir);
  const js = jobSection(gen);
  check(js.length === 1 && js[0] === OWNER_LINE, 'job section: ' + JSON.stringify(js));
  check(!gen.includes('| If asked to |'), 'generated job table present');
  const res = hub().writeHubFiles(r.roomDir);
  check(res.files.agents.block_bytes <= hub().HUB_BLOCK_CAP_BYTES, 'block bytes ' + res.files.agents.block_bytes);
  F.writeBrief(r.roomDir, 'strategy');
  hub().writeHubFiles(r.roomDir);
  F.writeRoleUserMd(r.roomDir, 'navigator');
  hub().writeHubFiles(r.roomDir);
  check(sha(hand(r.roomDir)) === handBefore, 'hand block changed');
  check(hand(r.roomDir) === MOTJ_SHAPED, 'hand block bytes differ');
});

leg('O2 the marker line alone detects', () => {
  const r = F.bornRoom('416o2');
  withHand(r.roomDir, 'Owner notes.\n<!-- mos:hub:owner-routes-jobs -->\nMore notes.');
  const js = jobSection(generated(r.roomDir));
  check(js.length === 1 && js[0] === OWNER_LINE, 'job section: ' + JSON.stringify(js));
});

leg('O3 a table header with a Job cell alone detects', () => {
  const r = F.bornRoom('416o3');
  withHand(r.roomDir, 'Owner notes.\n\n| Job | Where |\n|---|---|\n| a | b |');
  const js = jobSection(generated(r.roomDir));
  check(js.length === 1 && js[0] === OWNER_LINE, 'job section: ' + JSON.stringify(js));
});

leg('O4 a hand block without routing keeps the generated job table', () => {
  const r = F.bornRoom('416o4');
  withHand(r.roomDir, '# Owner notes\n\nThe jobs page is elsewhere; nothing to route here.');
  const js = jobSection(generated(r.roomDir));
  check(js[0] === '| If asked to | Go to nest | Read first |', 'table header: ' + JSON.stringify(js[0]));
  check(js.length > 2, 'job rows missing: ' + JSON.stringify(js));
});

leg('O5 an adopted hand file that routes jobs: detected on the first write; the second write changes nothing', () => {
  const r = F.bornRoom('416o5');
  fs.writeFileSync(path.join(r.roomDir, 'AGENTS.md'), MOTJ_SHAPED, 'utf8');
  const first = hub().writeHubFiles(r.roomDir);
  check(first.files.agents.adopted === true, 'not adopted: ' + JSON.stringify(first.files.agents));
  const js = jobSection(generated(r.roomDir));
  check(js.length === 1 && js[0] === OWNER_LINE, 'job section: ' + JSON.stringify(js));
  const second = hub().writeHubFiles(r.roomDir);
  check(second.files.agents.changed === false, 'second write changed AGENTS.md');
});

console.log('test-416-hub-owner-routing: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
