'use strict';

/**
 * lib/core/room-key.cjs -- Phase 367 plan 04 (design section 6, "Room key").
 *
 * One helper for the card-answer hook (scripts/card-answer-ledger.cjs), the catch-up runner
 * (scripts/graph-catchup.cjs card leg) and the doctor: where a room's card spool lives, and how a
 * spool record is signed.
 *
 * Why the key is the realpath of the room folder, not the .room-root content: a `cp -r` copy of a
 * room carries the same .room-root (room-birth.cjs writes it once at birth), so a .room-root key
 * would let a copied room drain the spool of its source. sha256(realpath(room)) gives a copy its
 * own key; a symbolic link to the room resolves to the same key. A room moved before its spool
 * drains strands those files (kept, counted pending by the doctor).
 *
 *   roomKey(dir)          sha256 hex of fs.realpathSync(dir), or null on a realpath error
 *   cardSpoolRoot()       ~/.mindrian/card-answers
 *   cardSpoolDirFor(dir)  ~/.mindrian/card-answers/<roomKey(dir)>, or null
 *   cardKeyPath()         ~/.mindrian/card-key
 *   canonicalJson(value)  JSON with object keys sorted at every level, arrays in order
 *   cardMac(keyHex, rec)  HMAC-SHA256 hex, key Buffer.from(keyHex, 'hex'), over the UTF-8 bytes of
 *                         canonicalJson(rec without its mac field)
 *
 * Node built-ins only (no lib require, no network). Canon Part 8: no Brain call. Hyphens only. CJS.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

function roomKey(dir) {
  try {
    if (typeof dir !== 'string' || dir === '') return null;
    return crypto.createHash('sha256').update(fs.realpathSync(dir)).digest('hex');
  } catch (_e) {
    return null;
  }
}

function cardSpoolRoot() {
  return path.join(os.homedir(), '.mindrian', 'card-answers');
}

function cardSpoolDirFor(dir) {
  const k = roomKey(dir);
  return k ? path.join(cardSpoolRoot(), k) : null;
}

function cardKeyPath() {
  return path.join(os.homedir(), '.mindrian', 'card-key');
}

function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    const s = JSON.stringify(value);
    return s === undefined ? 'null' : s;
  }
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonicalJson(value[k])).join(',') + '}';
}

function cardMac(keyHex, record) {
  const copy = Object.assign({}, record);
  delete copy.mac;
  return crypto.createHmac('sha256', Buffer.from(String(keyHex), 'hex'))
    .update(Buffer.from(canonicalJson(copy), 'utf8'))
    .digest('hex');
}

module.exports = { roomKey, cardSpoolRoot, cardSpoolDirFor, cardKeyPath, canonicalJson, cardMac };
