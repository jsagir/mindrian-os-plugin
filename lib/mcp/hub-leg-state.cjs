'use strict';
// Phase 415 plan 10 (ROOMHUB-16, design S4, R2-m4, D-M11): the per-session memory of the context_assemble hub leg.
//
// The hub leg sends the room hub in full once per session and room, then only its fingerprint until the fingerprint
// changes. This module holds which fingerprint each session last received for each room. It is an in-process Map
// keyed by session id, then by room directory. A server restart loses it: the next call sends the full hub once more
// (design G2), which is the safe side.
//
// room_bind calls clearHubFingerprints(sessionId) after a successful bind, so a rebind always sends the full hub
// again (subagents share the stdio session id, D-M11; they also pass hub full).
//
// No room content is held here: only session ids, room directory paths and sha256 hex values. No em-dashes. CJS only.

const _map = new Map();

function key(v) {
  return typeof v === 'string' && v.length > 0 ? v : null;
}

// The fingerprint this session last received for this room, or null.
function getHubFingerprint(sessionId, roomDir) {
  const s = key(sessionId);
  const r = key(roomDir);
  if (!s || !r) return null;
  const rooms = _map.get(s);
  if (!rooms) return null;
  const fp = rooms.get(r);
  return typeof fp === 'string' ? fp : null;
}

// Record that this session received the full hub with this fingerprint for this room. A missing key is a no-op.
function setHubFingerprint(sessionId, roomDir, fp) {
  const s = key(sessionId);
  const r = key(roomDir);
  if (!s || !r || typeof fp !== 'string' || fp.length === 0) return;
  let rooms = _map.get(s);
  if (!rooms) { rooms = new Map(); _map.set(s, rooms); }
  rooms.set(r, fp);
}

// Forget every fingerprint of this session (all rooms). Other sessions keep theirs.
function clearHubFingerprints(sessionId) {
  const s = key(sessionId);
  if (!s) return;
  _map.delete(s);
}

// Test seam: forget every session.
function _resetHubLegStateForTest() {
  _map.clear();
}

module.exports = {
  getHubFingerprint,
  setHubFingerprint,
  clearHubFingerprints,
  _resetHubLegStateForTest,
};
