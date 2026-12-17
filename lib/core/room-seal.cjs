'use strict';
/*
 * lib/core/room-seal.cjs
 *
 * Phase 415 design slices S2 and S3 (owner ruling 12, D-M10, R2-m1): one seal module
 * that fails closed. Ruling 12: never write AGENTS.md or ONTOLOGY.md into a sealed
 * room, even when bound to it.
 *
 *   isRoomSealed(roomDir, slug): true when the room has a top-level GUARDRAIL.md (Canon
 *     Part 8 L2), or its registry entry has sealed === true or status === 'sealed'.
 *     Any stat, read or parse error returns true (fail closed). A roomDir that is not a
 *     non-empty string returns true.
 *   isRoomArchived(roomDir, slug): true when the registry entry has status === 'archived'
 *     or archived === true. A read or parse error returns true too, so a caller that
 *     takes the union (sealed or archived) stays closed. An archived room is not sealed:
 *     the owner may reopen it with confirmation and it then gets its hub. The hub path
 *     calls only isRoomSealed.
 *
 * The registry rule is copied from lib/mcp/tools/eureka-graph-projection.cjs (its local
 * isRoomSealed): rooms home = roomsHomeEnv(), else HOME or USERPROFILE plus
 * MindrianRooms; the registry is <home>/.rooms/registry.json; rooms is an array (match
 * by slug or name) or an object keyed by slug. That copy mixed sealed and archived;
 * this module splits them. It replaces two copies, wired in plan 415-07:
 *   - lib/mcp/tools/eureka-graph-projection.cjs isRoomSealed (calls both, union kept)
 *   - lib/core/cross-room-aggregator.cjs isRoomSealed (GUARDRAIL.md only today)
 *
 * GUESS (design S3, pinned by test S5): when no slug is given, the slug is
 * path.basename(roomDir), which matches the registry key of a fleet room.
 *
 * Sync, CommonJS, node built-ins only. Canon Part 8: local files only, no network.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { roomsHomeEnv } = require('./rooms-home-env.cjs');

function roomsHome() {
  return roomsHomeEnv() ||
    path.join(process.env.HOME || process.env.USERPROFILE || os.homedir(), 'MindrianRooms');
}

function slugFor(roomDir, slug) {
  if (typeof slug === 'string' && slug) return slug;
  return path.basename(path.resolve(roomDir));
}

// Read the registry entry for slug.
// Returns {entry} (entry may be null when the registry or the slug is absent),
// or {error: true} on any stat, read or parse error.
function readRegistryEntry(slug) {
  let regPath;
  try {
    regPath = path.join(roomsHome(), '.rooms', 'registry.json');
  } catch (_e) {
    return { error: true };
  }
  let raw;
  try {
    raw = fs.readFileSync(regPath, 'utf8');
  } catch (e) {
    if (e && e.code === 'ENOENT') return { entry: null };
    return { error: true };
  }
  let reg;
  try {
    reg = JSON.parse(raw);
  } catch (_e) {
    return { error: true };
  }
  if (!reg || typeof reg !== 'object' || Array.isArray(reg)) return { error: true };
  const rooms = reg.rooms;
  let entry = null;
  if (Array.isArray(rooms)) {
    entry = rooms.find((room) => room && typeof room === 'object' && (room.slug === slug || room.name === slug)) || null;
  } else if (rooms && typeof rooms === 'object') {
    entry = Object.prototype.hasOwnProperty.call(rooms, slug) ? rooms[slug] : null;
  }
  if (!entry || typeof entry !== 'object') return { entry: null };
  return { entry };
}

function hasGuardrail(roomDir) {
  try {
    fs.statSync(path.join(roomDir, 'GUARDRAIL.md'));
    return true;
  } catch (e) {
    if (e && (e.code === 'ENOENT' || e.code === 'ENOTDIR')) return false;
    return true; // any other stat error: fail closed
  }
}

/** Sealed: GUARDRAIL.md at the room root, or registry sealed. Fails closed. */
function isRoomSealed(roomDir, slug) {
  try {
    if (typeof roomDir !== 'string' || !roomDir) return true;
    if (hasGuardrail(roomDir)) return true;
    const res = readRegistryEntry(slugFor(roomDir, slug));
    if (res.error) return true;
    const entry = res.entry;
    if (!entry) return false;
    return entry.sealed === true || entry.status === 'sealed';
  } catch (_e) {
    return true;
  }
}

/** Archived: registry status archived or archived true. A read error counts as archived. */
function isRoomArchived(roomDir, slug) {
  try {
    if (typeof roomDir !== 'string' || !roomDir) return true;
    const res = readRegistryEntry(slugFor(roomDir, slug));
    if (res.error) return true;
    const entry = res.entry;
    if (!entry) return false;
    return entry.status === 'archived' || entry.archived === true;
  } catch (_e) {
    return true;
  }
}

module.exports = { isRoomSealed, isRoomArchived };
