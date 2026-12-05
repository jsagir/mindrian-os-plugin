'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * QA NOGA-02 Q-14 (irrelevant hints). A next-move hint shows only when it
 * matches the person's stated purpose: the ratified goal or the governing
 * question of the room. Local reads only; nothing here leaves the machine.
 *
 * phraseMatchesPurpose(phrase, purpose) -> true | false | null
 *   null  : no stated purpose on file (callers keep the hint as before)
 *   true  : the phrase and the purpose share at least MIN_SHARED content words
 *   false : they share fewer (one shared weak word never fires)
 *
 * selectorPurposeMatch(sm, roomDir, roomDb) -> true | false | null
 *   A move from the person's own goal job, or from the person's own words this
 *   turn (intent_match), matches by construction. Any other nest (a section
 *   guess) is checked against the stated purpose.
 */
const { tokenize } = require('./stop-words.cjs');

const MIN_SHARED = 2;
const WEAK = new Set([
  'i', 'am', 'me', 'my', 'we', 'our', 'us', 'you', 'your', 'it', 'its', 'this', 'that', 'these', 'those',
  'for', 'with', 'from', 'into', 'about', 'over', 'by', 'as', 'if', 'so', 'not', 'no', 'yes',
  'do', 'does', 'did', 'can', 'could', 'will', 'would', 'should', 'have', 'has', 'had', 'get', 'want', 'need',
  'how', 'what', 'which', 'when', 'where', 'why', 'who', 'whether', 'there', 'their', 'they', 'them',
  'one', 'two', 'some', 'any', 'all', 'more', 'most', 'less', 'new', 'next', 'now', 'then', 'than',
  'make', 'pick', 'find', 'know', 'see', 'use', 'work', 'way', 'thing', 'things', 'out', 'up', 'down',
]);

function contentWords(text) {
  const out = new Set();
  tokenize(typeof text === 'string' ? text : '').forEach(function (t) {
    if (t.length < 3 || WEAK.has(t)) return;
    out.add(t.length > 4 && t.endsWith('s') ? t.slice(0, -1) : t);
  });
  return out;
}

function phraseMatchesPurpose(phrase, purpose) {
  const p = contentWords(purpose);
  if (p.size === 0) return null;
  const h = contentWords(phrase);
  let shared = 0;
  h.forEach(function (w) { if (p.has(w)) shared += 1; });
  return shared >= MIN_SHARED;
}

// The stated purpose: the ratified goal text and the current governing question.
function statedPurpose(roomDir, roomDb) {
  if (typeof roomDir !== 'string' || roomDir.length === 0) return '';
  const parts = [];
  try {
    const g = require('../../hmi/jtbd-state.cjs').getGoal(roomDir);
    if (g && typeof g.jtbd === 'string' && g.jtbd.length > 0) parts.push(g.jtbd);
  } catch (_e) { /* no goal */ }
  let db = roomDb && typeof roomDb.prepare === 'function' ? roomDb : null;
  let opened = false;
  try {
    if (!db) {
      db = require('../navigation.cjs').openRoomDbReadOnlyForCaller(roomDir);
      opened = !!db;
    }
    if (db) {
      const q = require('../frame-provenance.cjs').readGoverningQuestion(db, roomDir);
      if (q && q.ok && q.current && typeof q.current.text === 'string' && q.current.text.length > 0) parts.push(q.current.text);
    }
  } catch (_e) {
    /* no question on file */
  } finally {
    if (opened) { try { db.close(); } catch (_e) { /* already closed */ } }
  }
  return parts.join(' ');
}

function selectorPurposeMatch(sm, roomDir, roomDb) {
  if (!sm || typeof sm !== 'object' || typeof sm.command !== 'string' || !sm.command) return null;
  const src = typeof sm.nest_source === 'string' ? sm.nest_source : '';
  if (src.indexOf('goal_job') === 0 || src === 'intent_match') return true;
  const phrase = [typeof sm.job_when === 'string' ? sm.job_when : '', sm.command.replace(/^\/?mos:/, '').replace(/-/g, ' ')].join(' ');
  return phraseMatchesPurpose(phrase, statedPurpose(roomDir, roomDb));
}

module.exports = { phraseMatchesPurpose, selectorPurposeMatch, statedPurpose, MIN_SHARED };
