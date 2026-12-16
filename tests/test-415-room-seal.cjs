'use strict';
/*
 * Phase 415 plan 02 (design slices S2 and S3, owner ruling 12, D-M10): one seal module.
 *
 * lib/core/room-seal.cjs answers two separate questions:
 *   isRoomSealed(roomDir, slug): a top-level GUARDRAIL.md, or a registry entry with
 *     sealed true or status sealed. Any stat, read or parse error counts as sealed
 *     (fail closed). The hub writer never writes into a sealed room.
 *   isRoomArchived(roomDir, slug): a registry entry with status archived or archived
 *     true. An archived room is not sealed.
 * The registry rule is copied from lib/mcp/tools/eureka-graph-projection.cjs (array or
 * object registry, match by slug or name). With no slug, the slug is the basename of
 * roomDir (design S3 GUESS, pinned by leg S5).
 *
 * Harness: MINDRIAN_ROOMS_HOME and HOME point at a temp dir before the module loads;
 * each leg writes .rooms/registry.json there. No real rooms home is read.
 * Canon Part 8: local files only. Hyphens only, no em dash.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-415-seal-'));
const ROOMS_HOME = path.join(SCRATCH, 'rooms');
process.env.HOME = SCRATCH;
process.env.USERPROFILE = SCRATCH;
process.env.MINDRIAN_ROOMS_HOME = ROOMS_HOME;
fs.mkdirSync(path.join(ROOMS_HOME, '.rooms'), { recursive: true });
process.on('exit', () => { try { fs.rmSync(SCRATCH, { recursive: true, force: true }); } catch (_e) { /* best effort */ } });

const REPO = path.resolve(__dirname, '..');
const MOD = path.join(REPO, 'lib', 'core', 'room-seal.cjs');
const REG = path.join(ROOMS_HOME, '.rooms', 'registry.json');

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try {
    fn();
    console.log('  ok - ' + name);
    passed += 1;
  } catch (e) {
    console.log('  FAIL - ' + name + ': ' + String(e && e.message ? e.message : e).split('\n')[0]);
    failed += 1;
  }
}

let seal;
try {
  seal = require(MOD);
} catch (e) {
  console.log('FAIL - cannot load lib/core/room-seal.cjs: ' + String(e && e.message ? e.message : e).split('\n')[0]);
  console.log('Phase 415-02 room-seal: 0 passed, 1 failed');
  process.exit(1);
}
const { isRoomSealed, isRoomArchived } = seal;

function mkRoom(slug) {
  const dir = path.join(ROOMS_HOME, slug);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
function writeReg(obj) { fs.writeFileSync(REG, JSON.stringify(obj, null, 2)); }
function clearReg() { try { fs.rmSync(REG, { force: true }); } catch (_e) { /* ignore */ } }

console.log('Phase 415-02: room-seal module');

leg('exports isRoomSealed and isRoomArchived as functions', () => {
  assert.equal(typeof isRoomSealed, 'function');
  assert.equal(typeof isRoomArchived, 'function');
});

// ---------- S1 ----------
leg('S1 a room with a top-level GUARDRAIL.md is sealed (no registry)', () => {
  clearReg();
  const dir = mkRoom('guarded-room');
  fs.writeFileSync(path.join(dir, 'GUARDRAIL.md'), '# Guardrail\n');
  assert.equal(isRoomSealed(dir, 'guarded-room'), true);
  assert.equal(isRoomSealed(dir), true);
});

leg('S1 a GUARDRAIL.md in a sub-folder does not seal the room', () => {
  clearReg();
  const dir = mkRoom('nested-guard');
  fs.mkdirSync(path.join(dir, 'section-a'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'section-a', 'GUARDRAIL.md'), '# not top-level\n');
  assert.equal(isRoomSealed(dir, 'nested-guard'), false);
});

// ---------- S2 ----------
leg('S2 object registry, sealed true, seals that slug only', () => {
  const dir = mkRoom('obj-sealed');
  const other = mkRoom('obj-open');
  writeReg({ version: 1, rooms: { 'obj-sealed': { path: dir, sealed: true, status: 'active' }, 'obj-open': { path: other, status: 'active' } } });
  assert.equal(isRoomSealed(dir, 'obj-sealed'), true);
  assert.equal(isRoomSealed(other, 'obj-open'), false);
});

leg('S2 object registry, status sealed, seals', () => {
  const dir = mkRoom('obj-status-sealed');
  writeReg({ rooms: { 'obj-status-sealed': { path: dir, status: 'sealed' } } });
  assert.equal(isRoomSealed(dir, 'obj-status-sealed'), true);
});

leg('S2 array registry, sealed true, matched by slug', () => {
  const dir = mkRoom('arr-sealed');
  writeReg({ rooms: [{ slug: 'arr-sealed', path: dir, sealed: true }, { slug: 'arr-open', status: 'active' }] });
  assert.equal(isRoomSealed(dir, 'arr-sealed'), true);
  assert.equal(isRoomSealed(mkRoom('arr-open'), 'arr-open'), false);
});

leg('S2 array registry, status sealed, matched by name', () => {
  const dir = mkRoom('arr-named');
  writeReg({ rooms: [{ name: 'arr-named', status: 'sealed' }] });
  assert.equal(isRoomSealed(dir, 'arr-named'), true);
});

leg('S2 a slug with no registry entry is not sealed', () => {
  const dir = mkRoom('not-listed');
  writeReg({ rooms: { someone_else: { status: 'sealed' } } });
  assert.equal(isRoomSealed(dir, 'not-listed'), false);
});

// ---------- S3 ----------
leg('S3 status archived: archived true, sealed false', () => {
  const dir = mkRoom('old-room');
  writeReg({ rooms: { 'old-room': { path: dir, status: 'archived' } } });
  assert.equal(isRoomArchived(dir, 'old-room'), true);
  assert.equal(isRoomSealed(dir, 'old-room'), false);
});

leg('S3 archived true flag (array form): archived true, sealed false', () => {
  const dir = mkRoom('old-flag');
  writeReg({ rooms: [{ slug: 'old-flag', archived: true, status: 'active' }] });
  assert.equal(isRoomArchived(dir, 'old-flag'), true);
  assert.equal(isRoomSealed(dir, 'old-flag'), false);
});

leg('S3 a sealed room is not reported archived; an active room is neither', () => {
  const sealedDir = mkRoom('only-sealed');
  const activeDir = mkRoom('only-active');
  writeReg({ rooms: { 'only-sealed': { status: 'sealed' }, 'only-active': { status: 'active' } } });
  assert.equal(isRoomArchived(sealedDir, 'only-sealed'), false);
  assert.equal(isRoomArchived(activeDir, 'only-active'), false);
  assert.equal(isRoomSealed(activeDir, 'only-active'), false);
});

leg('S3 GUARDRAIL.md does not make a room archived', () => {
  clearReg();
  const dir = mkRoom('guard-not-archived');
  fs.writeFileSync(path.join(dir, 'GUARDRAIL.md'), 'x\n');
  assert.equal(isRoomArchived(dir, 'guard-not-archived'), false);
});

// ---------- S4 ----------
leg('S4 a registry with invalid JSON makes isRoomSealed true (fail closed)', () => {
  const dir = mkRoom('bad-reg');
  fs.writeFileSync(REG, '{ "rooms": { not json');
  assert.equal(isRoomSealed(dir, 'bad-reg'), true);
  assert.equal(isRoomSealed(dir), true);
});

leg('S4 a registry with invalid JSON makes isRoomArchived true (fail closed)', () => {
  const dir = mkRoom('bad-reg-2');
  fs.writeFileSync(REG, 'not json at all');
  assert.equal(isRoomArchived(dir, 'bad-reg-2'), true);
});

leg('S4 an unreadable registry (a directory in its place) makes isRoomSealed true', () => {
  clearReg();
  fs.mkdirSync(REG, { recursive: true });
  try {
    const dir = mkRoom('unreadable-reg');
    assert.equal(isRoomSealed(dir, 'unreadable-reg'), true);
  } finally {
    fs.rmSync(REG, { recursive: true, force: true });
  }
});

leg('S4 a missing registry file and no GUARDRAIL.md give false', () => {
  clearReg();
  const dir = mkRoom('plain-room');
  assert.equal(fs.existsSync(REG), false);
  assert.equal(isRoomSealed(dir, 'plain-room'), false);
  assert.equal(isRoomArchived(dir, 'plain-room'), false);
});

leg('S4 a non-string roomDir is sealed (fail closed)', () => {
  clearReg();
  assert.equal(isRoomSealed(undefined, 'x'), true);
  assert.equal(isRoomSealed(null), true);
  assert.equal(isRoomSealed(''), true);
});

// ---------- S5 ----------
leg('S5 with no slug, the basename of roomDir is the slug against the registry', () => {
  const dir = mkRoom('basename-sealed');
  const archDir = mkRoom('basename-archived');
  writeReg({ rooms: { 'basename-sealed': { status: 'sealed' }, 'basename-archived': { status: 'archived' } } });
  assert.equal(isRoomSealed(dir), true);
  assert.equal(isRoomSealed(dir + path.sep), true, 'a trailing separator still resolves the basename');
  assert.equal(isRoomArchived(archDir), true);
  assert.equal(isRoomSealed(archDir), false);
});

leg('S5 an explicit slug wins over the basename', () => {
  const dir = mkRoom('folder-name');
  writeReg({ rooms: { 'folder-name': { status: 'active' }, 'registry-key': { status: 'sealed' } } });
  assert.equal(isRoomSealed(dir, 'registry-key'), true);
  assert.equal(isRoomSealed(dir), false);
});

console.log('Phase 415-02 room-seal: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
