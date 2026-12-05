'use strict';
// QA NOGA-02 Q-25: is this room about a venture? A measurement or research room must not get venture brief
// lines such as "Missing: TAM sizing". The answer comes from the room's own words first (the governing question
// and the purpose given at birth), then from the blueprint chosen at birth. A room with no words and no research
// blueprint keeps the old venture frame, so legacy rooms read as before.
// Read only. Local room.db only, opened read-only; no Brain or network call (Canon Part 8). No em-dashes.

// Words that mark a commercial frame. Matched as whole words, case-insensitive.
const VENTURE_CUES = [
  'venture', 'startup', 'start-up', 'business', 'market', 'markets', 'customer', 'customers', 'revenue', 'pricing',
  'investor', 'investors', 'commercial', 'commercialize', 'commercialise', 'company', 'product', 'products',
  'buyer', 'buyers', 'sell', 'selling', 'sales', 'profit', 'monetize', 'monetise', 'competitor', 'competitors',
  'tam', 'go-to-market', 'subscription', 'b2b', 'b2c', 'fundraising',
];
const RESEARCH_BLUEPRINTS = new Set(['exploration', 'hypothesis']);
const CUE_RE = new RegExp('(^|[^a-z0-9-])(' + VENTURE_CUES.map(w => w.replace(/[-]/g, '\\-')).join('|') + ')(?=$|[^a-z0-9-])', 'i');

function hasVentureCue(text) { return typeof text === 'string' && CUE_RE.test(text); }

function readStatedWords(db, roomDir) {
  const out = { question: null, purpose: null, blueprint: null };
  try {
    const q = require('./frame-provenance.cjs').readGoverningQuestion(db, roomDir);
    if (q && q.ok && q.current && typeof q.current.text === 'string') out.question = q.current.text;
  } catch (_) { /* no question */ }
  try {
    const row = db.prepare("SELECT properties FROM nodes WHERE type = 'claim' AND json_valid(properties) "
      + "AND json_extract(properties, '$.source_segment') LIKE 'birth:venture:%' ORDER BY created_at ASC LIMIT 1").get();
    const props = row ? JSON.parse(row.properties) : null;
    if (props && typeof props.text === 'string') out.purpose = props.text;
  } catch (_) { /* no purpose */ }
  try {
    const row = db.prepare("SELECT properties FROM nodes WHERE type = 'memory_event' AND json_valid(properties) "
      + "AND json_extract(properties, '$.event_type') = 'room_created' ORDER BY created_at ASC LIMIT 1").get();
    const props = row ? JSON.parse(row.properties) : null;
    if (props && typeof props.blueprint_family === 'string') out.blueprint = props.blueprint_family;
  } catch (_) { /* no birth event */ }
  return out;
}

/**
 * classifyRoomFrame({ question, purpose, blueprint }) -> { frame: 'venture'|'research', basis }
 * Pure. The stated words decide when there are any; the blueprint decides next; else venture (legacy).
 */
function classifyRoomFrame(words) {
  const w = words || {};
  const stated = [w.question, w.purpose].filter(t => typeof t === 'string' && t.trim().length > 0);
  if (stated.length > 0) {
    return stated.some(hasVentureCue) ? { frame: 'venture', basis: 'stated_words' } : { frame: 'research', basis: 'stated_words' };
  }
  if (typeof w.blueprint === 'string' && RESEARCH_BLUEPRINTS.has(w.blueprint)) return { frame: 'research', basis: 'blueprint' };
  return { frame: 'venture', basis: 'default' };
}

const CACHE = new Map();
/** resolveRoomFrame(roomDir) -> { frame, basis }. One read per room directory per process. Never throws. */
function resolveRoomFrame(roomDir) {
  const key = String(roomDir || '');
  if (CACHE.has(key)) return CACHE.get(key);
  let words = {};
  let db = null;
  try {
    const navigation = require('./navigation.cjs');
    db = key ? navigation.openRoomDbReadOnlyForCaller(key) : null;
    if (db) words = readStatedWords(db, key);
  } catch (_) { words = {}; }
  finally {
    if (db) { try { require('./navigation.cjs').closeRoomDbForCaller(db); } catch (_) { /* best effort */ } }
  }
  const out = classifyRoomFrame(words);
  CACHE.set(key, out);
  return out;
}
function clearRoomFrameCache() { CACHE.clear(); }

module.exports = { resolveRoomFrame, classifyRoomFrame, hasVentureCue, clearRoomFrameCache, VENTURE_CUES };
