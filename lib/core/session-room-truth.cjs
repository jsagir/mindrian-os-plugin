'use strict';
// Phase 416 lane L1 (design section 1, ruling R1): the one reader of the room THIS session is bound to.
//
// Every surface (status line, session start, /mos:status, the side panel, the chat note) asks this module
// and shows the same answer: the session binding file .rooms/sessions/<id>.json, never registry.active and
// never another session's room. No binding means every surface says "no room" with the same words.
//
// It composes readSessionBinding (session-binding.cjs) and registryRoomPath (resolve-active-room.cjs), not
// resolveSessionRoom, so each unbound reason names the step that failed (design A-M4). The shared words of
// design section 0.7 live here; the panel and the chat note copy them byte for byte.
//
// Canon Part 8: local files only, no network, no SQLite. Never throws. No em or en dashes.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { readSessionBinding, addSessionRoom, isSafeSlug, NO_ROOM_SLUG } = require('./session-binding.cjs');
const { registryRoomPath } = require('./resolve-active-room.cjs');
const { roomsHomeEnv } = require('./rooms-home-env.cjs');
const { resolveRoomRoot } = require('./room-root.cjs');
const { isRoomSealed, isRoomArchived } = require('./room-seal.cjs');

const NO_ROOM_WORDS = 'No room is bound to this session.';
const NO_ROOM_SHORT = 'no room';

function hintOne(slug) {
  return 'Your room list has one room: ' + String(slug) + '. Run /mos:rooms or call room_bind to bind it.';
}

function hintMany(n) {
  return 'Your room list has ' + String(n) + ' rooms. Run /mos:rooms or call room_bind to choose one.';
}

function fallbackNote(slug) {
  return NO_ROOM_WORDS + ' Showing ' + String(slug) + ' from your room list, not a binding. Call room_bind to bind a room.';
}

// Design rule 0.5: the rooms home is resolved once, in one way.
function resolveHome(opts) {
  if (opts && typeof opts.home === 'string' && opts.home.length > 0) return opts.home;
  return roomsHomeEnv() || path.join(process.env.HOME || process.env.USERPROFILE || os.homedir(), 'MindrianRooms');
}

function unbound(reason, slug) {
  return { bound: false, reason: reason, slug: slug || null, dir: null, words: NO_ROOM_WORDS };
}

function readSessionRoomTruth(opts) {
  try {
    const o = (opts && typeof opts === 'object') ? opts : {};
    const sessionId = o.sessionId;
    if (typeof sessionId !== 'string' || !isSafeSlug(sessionId)) return unbound('no_session_id');
    const home = resolveHome(o);
    const primary = readSessionBinding(sessionId, { home: home }).primary;
    if (!primary) return unbound('no_binding');
    if (primary === NO_ROOM_SLUG) return unbound('chose_no_room');
    const dir = registryRoomPath(home, primary);
    if (!dir) return unbound('room_missing', primary);
    return { bound: true, slug: primary, dir: dir, source: 'session.primary' };
  } catch (_e) {
    return unbound('no_session_id');
  }
}

// The registry slugs, array form (slug or name) or object form (keys). [] when the registry is unreadable.
function registrySlugs(home) {
  try {
    const reg = JSON.parse(fs.readFileSync(path.join(home, '.rooms', 'registry.json'), 'utf8'));
    if (!reg || typeof reg !== 'object') return { reg: null, slugs: [] };
    let slugs = [];
    if (Array.isArray(reg.rooms)) {
      slugs = reg.rooms.map(function (r) { return r && (r.slug || r.name); });
    } else if (reg.rooms && typeof reg.rooms === 'object') {
      slugs = Object.keys(reg.rooms);
    }
    return { reg: reg, slugs: slugs.filter(function (s) { return typeof s === 'string' && isSafeSlug(s); }) };
  } catch (_e) {
    return { reg: null, slugs: [] };
  }
}

// A room counts for the hint when its folder exists and it is neither sealed nor archived.
function bindHint(opts) {
  try {
    const home = resolveHome(opts);
    const r = registrySlugs(home);
    const usable = [];
    for (const slug of r.slugs) {
      if (usable.indexOf(slug) !== -1) continue;
      const dir = registryRoomPath(home, slug, r.reg);
      if (!dir) continue;
      if (isRoomSealed(dir, slug) || isRoomArchived(dir, slug)) continue;
      usable.push(slug);
    }
    if (usable.length === 0) return '';
    if (usable.length === 1) return hintOne(usable[0]);
    return hintMany(usable.length);
  } catch (_e) {
    return '';
  }
}

// Session start binds the room Claude was launched in (the room_bind cwd rule, tool-router.cjs:2528-2535),
// only when the session has no binding record at all. A session that chose no room, or holds a binding to a
// room now missing, is left as it is.
function bindFolderRoom(opts) {
  try {
    const o = (opts && typeof opts === 'object') ? opts : {};
    const home = resolveHome(o);
    const truth = readSessionRoomTruth({ sessionId: o.sessionId, home: home });
    if (truth.bound) return { written: false, reason: 'bound' };
    if (truth.reason === 'no_session_id' || truth.reason === 'chose_no_room') {
      return { written: false, reason: truth.reason };
    }
    if (truth.reason !== 'no_binding') return { written: false, reason: truth.reason };
    const cwd = (typeof o.cwd === 'string' && o.cwd.length > 0) ? o.cwd : process.cwd();
    const root = resolveRoomRoot(cwd);
    if (!root) return { written: false, reason: 'not_in_room' };
    const slug = path.basename(root);
    // Only a room in the room list is bound. registryRoomPath alone is not enough: for an unlisted slug it
    // falls back to <home>/<slug>, so a folder nobody registered would pass.
    const listed = registrySlugs(home).slugs.indexOf(slug) !== -1 ? registryRoomPath(home, slug) : null;
    if (!listed || fs.realpathSync(listed) !== fs.realpathSync(root)) return { written: false, reason: 'not_registered' };
    if (isRoomSealed(root, slug)) return { written: false, reason: 'sealed' };
    if (isRoomArchived(root, slug)) return { written: false, reason: 'archived' };
    const res = addSessionRoom(o.sessionId, slug, { home: home });
    if (!res || res.effective !== true) return { written: false, reason: 'write_failed' };
    return { written: true, slug: slug };
  } catch (_e) {
    return { written: false, reason: 'write_failed' };
  }
}

module.exports = {
  readSessionRoomTruth,
  bindHint,
  bindFolderRoom,
  fallbackNote,
  hintOne,
  hintMany,
  NO_ROOM_WORDS,
  NO_ROOM_SHORT,
};
