'use strict';
/*
 * lib/core/doctor/room-hub-module.cjs -- Phase 415 Plan 09 (design slice S3 bullet "Doctor", R2-M3).
 *
 * The room hub is three files at the room root: AGENTS.md and ONTOLOGY.md (each a generated block plus an owner
 * hand block, lib/core/room-hub.cjs) and the per-room CLAUDE.md that holds the line @AGENTS.md. This module reports
 * hub drift and repairs it through ensureRoomHub. It follows the room-map-module contract: check(ctx) and fix(ctx)
 * are SYNCHRONOUS (the doctor ALWAYS pass calls them with no promise resolution), every return path carries a
 * non-empty detail, and the module never requires scripts/doctor.cjs. Canon Part 8: local file and room.db reads
 * only, zero network.
 *
 * check(ctx) finds, without writing:
 *   missing              a hub file is absent, or holds no generated block
 *   stale                the on-disk generated body matches its meta fingerprint, but a fresh render differs
 *   hand_edit            the on-disk generated body does not match its meta fingerprint (someone edited it)
 *   over_cap             the rendered AGENTS.md generated block is above HUB_BLOCK_CAP_BYTES (report only)
 *   claude_md_no_import  CLAUDE.md is absent or holds no @AGENTS.md line
 * Two findings were cut as duplicates (Z-m3): an undeclared edge type (graph-integrity-counts.cjs) and a person-kind
 * term (refused at write time, plan 415-16).
 *
 * A sealed room (lib/core/room-seal.cjs isRoomSealed) gives skip: the hub is never written there (ruling 12).
 *
 * fix(ctx) calls ensureRoomHub(roomPath, {trigger:'doctor_fix'}). ensureRoomHub replaces only the generated pair
 * and keeps a copy of a hand-edited generated block, so fix never touches a hand block. over_cap is report-only:
 * fix cannot shrink owner-facing rows, so it is reported as remaining.
 *
 * Contract: check(ctx) -> { status:'ok'|'warn'|'skip'|'error', detail, roomPath?, slug?, drift?, recoverable? }.
 * fix(ctx) -> { status:'ok'|'partial'|'error'|'skip', detail, tool, hub_status?, remaining? }, reading
 * ctx.check_result. ctx.roomPath is the test seam; production callers use the registry active room.
 */

const fs = require('node:fs');
const path = require('node:path');

const { readRegistry } = require('./shared.cjs');

const TOOL = 'room-hub-module';
const CLAUDE_IMPORT_LINE = '@AGENTS.md';

function roomHub() { return require('../room-hub.cjs'); }
function sentinel() { return require('../sentinel-block.cjs'); }
function roomSeal() { return require('../room-seal.cjs'); }

// The room-map-module.cjs resolveActiveRoomPath (registry active room plus the .room-root sentinel gate).
function resolveActiveRoomPath() {
  const reg = readRegistry();
  if (!reg) {
    return { skip: true, detail: 'no registry; room-hub check scoped to the active room' };
  }
  const activeName = reg.registry && reg.registry.active;
  if (!activeName) {
    return { skip: true, detail: 'no active room' };
  }
  const activeInfo = (reg.registry.rooms || {})[activeName];
  if (!activeInfo || !activeInfo.path) {
    return { skip: true, detail: 'active room not in registry' };
  }
  const roomPath = path.isAbsolute(activeInfo.path)
    ? activeInfo.path
    : path.join(reg.roomsHome, activeInfo.path);
  if (!fs.existsSync(path.join(roomPath, '.room-root'))) {
    return { skip: true, detail: 'active room missing .room-root sentinel', roomPath: roomPath };
  }
  return { skip: false, roomPath: roomPath, slug: activeName };
}

function readText(file) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (_e) {
    return null;
  }
}

// The on-disk generated block split into its body and meta: the meta is the last line when it is a meta line
// (the room-hub.cjs splitGenerated rule).
function splitGenerated(blockText) {
  const lines = blockText.split('\n');
  const last = lines.length > 0 ? lines[lines.length - 1].replace(/\r$/, '') : '';
  const meta = sentinel().readMeta(last);
  if (meta) return { body: lines.slice(0, -1).join('\n'), meta: meta };
  return { body: blockText, meta: null };
}

function hasImportLine(text) {
  return text.split('\n').some((line) => line.replace(/\r$/, '').trim() === CLAUDE_IMPORT_LINE);
}

// One generated hub file against its fresh render. Returns the drift entries for that file.
function fileDrift(roomPath, name, pair, rendered, generatorVersion) {
  const text = readText(path.join(roomPath, name));
  if (text === null) return [{ kind: 'missing', file: name, detail: name + ' is absent' }];
  let disk;
  try {
    disk = sentinel().readBlock(text, pair);
  } catch (e) {
    const code = e && e.code === 'sentinel_unbalanced' ? 'sentinel_unbalanced' : 'read_failed';
    return [{ kind: 'hand_edit', file: name, detail: name + ' generated block unreadable (' + code + ')' }];
  }
  if (disk === null) return [{ kind: 'missing', file: name, detail: name + ' holds no generated block' }];
  const split = splitGenerated(disk);
  if (!split.meta || roomHub().hubFingerprint(split.body) !== split.meta.fp) {
    return [{ kind: 'hand_edit', file: name, detail: name + ' generated block was edited by hand' }];
  }
  if (split.meta.fp !== rendered.fingerprint || split.meta.v !== String(generatorVersion)) {
    return [{ kind: 'stale', file: name, detail: name + ' generated block is older than the room records' }];
  }
  return [];
}

function check(ctx) {
  const c = ctx || {};
  let roomPath;
  let slug;
  if (typeof c.roomPath === 'string' && c.roomPath.length > 0) {
    roomPath = c.roomPath;
  } else {
    const resolved = resolveActiveRoomPath();
    if (resolved.skip) {
      return { status: 'skip', detail: resolved.detail, roomPath: resolved.roomPath };
    }
    roomPath = resolved.roomPath;
    slug = resolved.slug;
  }

  let sealed = true;
  try {
    sealed = roomSeal().isRoomSealed(roomPath, slug) === true;
  } catch (_e) {
    sealed = true; // fail closed (ruling 12)
  }
  if (sealed) {
    return { status: 'skip', detail: 'sealed room; the hub is never written here', roomPath: roomPath };
  }

  let rendered;
  let hub;
  try {
    hub = roomHub();
    const inputs = hub.readHubInputs(roomPath);
    rendered = { agents: hub.renderAgentsMd(inputs), ontology: hub.renderOntologyMd(inputs) };
  } catch (e) {
    return {
      status: 'error',
      detail: 'hub render threw: ' + String((e && e.message) || e).slice(0, 80),
      roomPath: roomPath,
    };
  }

  const s = sentinel();
  const drift = []
    .concat(fileDrift(roomPath, 'AGENTS.md', s.HUB_GENERATED, rendered.agents, hub.HUB_GENERATOR_VERSION))
    .concat(fileDrift(roomPath, 'ONTOLOGY.md', s.ONTOLOGY_GENERATED, rendered.ontology, hub.HUB_GENERATOR_VERSION));
  const agentsBytes = Buffer.byteLength(rendered.agents.block, 'utf8');
  if (agentsBytes > hub.HUB_BLOCK_CAP_BYTES) {
    drift.push({
      kind: 'over_cap',
      file: 'AGENTS.md',
      detail: 'AGENTS.md generated block is ' + agentsBytes + ' bytes, above the ' + hub.HUB_BLOCK_CAP_BYTES + '-byte cap (report only)',
    });
  }
  const claude = readText(path.join(roomPath, 'CLAUDE.md'));
  if (claude === null || !hasImportLine(claude)) {
    drift.push({
      kind: 'claude_md_no_import',
      file: 'CLAUDE.md',
      detail: claude === null ? 'CLAUDE.md is absent' : 'CLAUDE.md holds no ' + CLAUDE_IMPORT_LINE + ' line',
    });
  }

  if (drift.length === 0) {
    return { status: 'ok', detail: 'AGENTS.md, ONTOLOGY.md and CLAUDE.md match the room records', roomPath: roomPath };
  }
  const counts = {};
  drift.forEach((d) => { counts[d.kind] = (counts[d.kind] || 0) + 1; });
  const named = Object.keys(counts).sort().map((k) => k + ':' + counts[k]).join(', ');
  const out = {
    status: 'warn',
    detail: drift.length + ' hub drift finding(s) (' + named + '); --fix rewrites the generated blocks, never a hand block',
    roomPath: roomPath,
    drift: drift,
    recoverable: true,
  };
  if (slug) out.slug = slug;
  return out;
}

function fix(ctx) {
  const c = ctx || {};
  const checkResult = c.check_result || check(c);
  if (!checkResult || checkResult.status !== 'warn') {
    return {
      status: 'skip',
      detail: (checkResult && checkResult.detail) ? 'no hub drift to repair: ' + checkResult.detail : 'no hub drift to repair',
      tool: TOOL,
    };
  }
  const roomPath = checkResult.roomPath;
  if (!roomPath) {
    return { status: 'error', detail: 'roomPath not set on check result', tool: TOOL };
  }
  const slug = typeof checkResult.slug === 'string' && checkResult.slug ? checkResult.slug : undefined;
  let sealed = true;
  try {
    sealed = roomSeal().isRoomSealed(roomPath, slug) === true;
  } catch (_e) {
    sealed = true;
  }
  if (sealed) {
    return { status: 'skip', detail: 'sealed room; the hub is never written here', tool: TOOL };
  }

  let res;
  try {
    res = roomHub().ensureRoomHub(roomPath, { trigger: 'doctor_fix', slug: slug });
  } catch (e) {
    return { status: 'error', detail: 'ensureRoomHub threw: ' + String((e && e.message) || e).slice(0, 80), tool: TOOL };
  }
  const hubStatus = (res && res.status) || 'failed';
  if (hubStatus === 'sealed') {
    return { status: 'skip', detail: 'sealed room; the hub is never written here', tool: TOOL, hub_status: hubStatus };
  }
  if (hubStatus === 'failed') {
    return {
      status: 'error',
      detail: 'ensureRoomHub failed: ' + ((res && res.reason) || 'unknown'),
      tool: TOOL,
      hub_status: hubStatus,
    };
  }

  const after = check({ roomPath: roomPath });
  if (after.status === 'ok') {
    return { status: 'ok', detail: 'room hub repaired (' + hubStatus + '); 0 drift remaining', tool: TOOL, hub_status: hubStatus };
  }
  return {
    status: 'partial',
    detail: 'room hub repaired (' + hubStatus + '); drift remaining: ' + after.detail,
    tool: TOOL,
    hub_status: hubStatus,
    remaining: after.drift || [],
  };
}

module.exports = {
  check: check,
  fix: fix,
};
