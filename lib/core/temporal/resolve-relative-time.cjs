'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 160-02 Task 1 -- resolveRelativeTime(): chrono-node NL-time resolver.
 * ==========================================================================
 *
 * R2 (160-SPEC.md). Turns a user's relative-time expression ("yesterday",
 * "last Tuesday", "next quarter") into an absolute epoch-ms `valid_at`,
 * ANCHORED to getReferenceNow() (D-01a -- the same options.now clock seam tests
 * inject), with chrono `forwardDate` enabled for future-biased phrases.
 *
 * Anchor contract (D-01a): the resolver never reads Date.now() directly for its
 * reference. It accepts an explicit `opts.referenceMs` (the value an
 * `options.now` closure would yield), or an injected `opts.currentDate`
 * (YYYY-MM-DD), and otherwise calls getReferenceNow() from the Wave 1 module.
 * A test that injects a fixed reference shows resolution MOVES with it, never
 * with the system clock.
 *
 * Part 8 (LOCAL -> BRAIN: NO). Pure LOCAL classifier: operates ONLY on the
 * supplied user text. NO network, NO Brain. Returns scalars only -- epoch ms, a
 * matched boolean, a forward boolean, and the matched time SPAN (the time
 * phrase, never the whole user sentence). It never echoes arbitrary user prose
 * to any wire. Mirrors the LOCAL-classifier discipline of dual-path-detector.
 *
 * House rule: hyphens only, no em-dashes. Pure CJS. chrono-node is the ONLY new
 * runtime dependency (v2.9.1, MIT, zero transitive deps -- legitimacy-verified).
 *
 * Quick 261211-n4v (N2) and the owner ruling of 2026-12-11 (card "This machine's
 * zone"). A clock time with no zone is read in the time zone of the machine that
 * files it, not in UTC. Dates already stored in rooms are not touched: only new
 * resolutions change. A stated offset (+02:00, UTC+2, GMT-5), an abbreviation
 * (EET, IST), a Z suffix or an IANA zone name (Asia/Jerusalem) is read as stated.
 * A date with no time of day keeps its 12:00 UTC placeholder (it is not a clock
 * time). Every result names its zone: zone { source, zone, offset_minutes } and
 * time_of_day. Root cause: the chrono reference below was fixed to UTC and the
 * result held no zone, so 10:00 typed on an EET machine was stored as 10:00Z and
 * nothing said so. Known chrono limit: chrono drops a wall time that does not
 * exist in the host zone (the daylight-saving gap hour), so that text gives null.
 */

const chrono = require('chrono-node');
const { getReferenceNow } = require('./reference-now.cjs');

// Future-biased lexical cues. When the user's phrase looks forward ("next",
// "upcoming", "in N <unit>", "tomorrow"), chrono's forwardDate is enabled so an
// ambiguous bare phrase ("Tuesday", "March") resolves to the NEXT occurrence
// rather than the most recent past one. Past-biased phrases ("last", "ago",
// "yesterday") resolve backward, which is chrono's default.
const FORWARD_BIAS_RE = /\b(next|upcoming|tomorrow|coming)\b|\bin\s+\d/i;

function isForwardBiased(text) {
  return FORWARD_BIAS_RE.test(text);
}

// Quick 261211-n4v (N2): zone helpers. Intl only, no new dependency.
const UTC_ALIASES = new Set(['UTC', 'Etc/UTC', 'Etc/GMT', 'GMT', 'Etc/Universal', 'Universal', 'Etc/Zulu', 'Zulu', 'Etc/UCT', 'UCT', 'Etc/GMT0', 'GMT0', 'Etc/Greenwich', 'Greenwich']);
const MAX_ZONE_TOKEN = 64;
// An Area/Location token: letters, then 1 or 2 slash parts of letters, digits, underscore, plus or minus.
const ZONE_TOKEN_RE = /(^|[\s,(])([A-Za-z]+(?:\/[A-Za-z0-9_+-]+){1,2})(?=$|[\s,.;)])/g;
// A clock time followed by Z (with or without one space); chrono drops or misreads this form.
const Z_SUFFIX_RE = /(\d{1,2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?)\s?[Zz](?![A-Za-z0-9])/;
// A clock time, one space, then a signed offset; chrono ignores a negative one in this form.
const SPACED_OFFSET_RE = /(\d{1,2}:\d{2}(?::\d{2})?) ([+-])((?:0\d|1[0-4]):?[0-5]\d)(?![\d:])/;
const formatters = new Map();

function canonicalZone(name) {
  if (typeof name !== 'string' || name.length === 0 || name.length > MAX_ZONE_TOKEN) return null;
  try {
    const z = new Intl.DateTimeFormat('en-US', { timeZone: name }).resolvedOptions().timeZone;
    return UTC_ALIASES.has(z) ? 'UTC' : z;
  } catch (_e) {
    return null;
  }
}

// The zone of this machine (honours TZ). Falls back to UTC when Intl gives nothing usable.
function hostZone() {
  let z = null;
  try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (_e) { z = null; }
  return canonicalZone(z) || 'UTC';
}

// Offset of zone at instant ms, in whole minutes (east of UTC is positive).
function zoneOffsetMinutes(zone, ms) {
  if (zone === 'UTC') return 0;
  let f = formatters.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    formatters.set(zone, f);
  }
  const p = {};
  for (const part of f.formatToParts(new Date(ms))) p[part.type] = part.value;
  const wall = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour) % 24, Number(p.minute), Number(p.second));
  return Math.round((wall - Math.floor(ms / 1000) * 1000) / 60000);
}

// A wall time (read as if UTC) to the instant in zone. One correction pass covers a daylight-saving edge.
function wallToInstant(zone, wallMs) {
  const off1 = zoneOffsetMinutes(zone, wallMs);
  let ms = wallMs - off1 * 60000;
  const off2 = zoneOffsetMinutes(zone, ms);
  if (off2 !== off1) ms = wallMs - off2 * 60000;
  return { ms, offset: zoneOffsetMinutes(zone, ms) };
}

function formatOffset(min) {
  if (min === 0) return 'UTC';
  const sign = min < 0 ? '-' : '+';
  const a = Math.abs(min);
  return sign + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0');
}

// Find and remove the first valid IANA zone token. Returns { text, zone } (zone null when none).
function takeZoneToken(text) {
  ZONE_TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = ZONE_TOKEN_RE.exec(text)) !== null) {
    const token = m[2];
    if (token.length <= MAX_ZONE_TOKEN) {
      const z = canonicalZone(token);
      if (z) {
        const at = m.index + m[1].length;
        return { text: text.slice(0, at) + text.slice(at + token.length), zone: z };
      }
    }
  }
  return { text, zone: null };
}

// Rewrite the two stated forms chrono misreads into a form it reads ("10:00Z" and "10:00 -05:00").
function normalizeStatedOffsets(text) {
  return text.replace(Z_SUFFIX_RE, '$1 UTC').replace(SPACED_OFFSET_RE, '$1 UTC$2$3');
}

function isRelative(start) {
  if (typeof start.tags !== 'function') return false;
  for (const t of start.tags()) {
    if (t.indexOf('result/relativeDate') === 0 || t === 'casualReference/now') return true;
  }
  return false;
}

function chronoFirst(text, instantMs, forward) {
  let results;
  try {
    results = chrono.parse(text, { instant: new Date(instantMs), timezone: 'UTC' }, { forwardDate: forward });
  } catch (_err) {
    return null;
  }
  if (!Array.isArray(results) || results.length === 0) return null;
  const first = results[0];
  if (!first || !first.start || typeof first.start.date !== 'function') return null;
  return first;
}

/*
 * resolveRelativeTime(text, opts) -> { validAtMs, matched, forward, span, zone, time_of_day } | null
 *
 * Returns null when `text` carries no resolvable time expression (or is empty/
 * non-string). On a match returns:
 *   validAtMs  epoch ms of the resolved instant (anchored to the reference)
 *   matched    always true on a non-null return
 *   forward    whether forwardDate was applied (future-biased phrase)
 *   span       the matched time-phrase substring (scalar; never the full text)
 *   zone       { source, zone, offset_minutes }: source 'stated' (an offset, an
 *              abbreviation, Z or an IANA name in the text), 'assumed' (no zone in
 *              the text: the host zone for a clock time, UTC for a date only) or
 *              'relative' (counted from the reference, so no zone applies); zone is
 *              an IANA name, a +hh:mm offset or 'UTC'
 *   time_of_day  true when the text gave an hour
 *
 * opts (all optional; the anchor precedence is referenceMs > currentDate > seam):
 *   referenceMs  explicit reference epoch ms (the options.now seam value, D-01a)
 *   currentDate  YYYY-MM-DD injected by Claude Code (routes through getReferenceNow)
 *   now          injectable clock forwarded to getReferenceNow (test seam)
 *   seamPath     LOCAL seam file forwarded to getReferenceNow
 */
function resolveRelativeTime(text, opts) {
  if (typeof text !== 'string' || text.trim() === '') return null;
  const o = opts && typeof opts === 'object' ? opts : {};

  // Resolve the anchor instant (D-01a). Explicit referenceMs wins so tests can
  // pin a fixed reference; otherwise route through getReferenceNow() so the
  // Wave 1 precedence ladder (currentDate > seam > Date.now()) applies.
  let referenceMs;
  if (typeof o.referenceMs === 'number' && Number.isFinite(o.referenceMs)) {
    referenceMs = o.referenceMs;
  } else {
    const ref = getReferenceNow({
      currentDate: typeof o.currentDate === 'string' ? o.currentDate : undefined,
      now: typeof o.now === 'function' ? o.now : undefined,
      seamPath: typeof o.seamPath === 'string' ? o.seamPath : undefined,
    });
    referenceMs = ref && Number.isFinite(ref.referenceMs) ? ref.referenceMs : Date.now();
  }

  const forward = isForwardBiased(text);

  // N2: an IANA zone name is taken out of the text (chrono drops it without a word) and two stated offset forms
  // chrono misreads are rewritten. chrono then reads the text against a UTC reference, as before.
  const taken = takeZoneToken(text);
  const parseText = normalizeStatedOffsets(taken.text);
  const first = chronoFirst(parseText, referenceMs, forward);
  if (!first) return null;
  const start = first.start;

  let validAtMs = (() => { const d = start.date(); return d instanceof Date ? d.getTime() : NaN; })();
  if (!Number.isFinite(validAtMs)) return null;

  const timeOfDay = start.isCertain('hour') === true;
  const offsetCertain = start.isCertain('timezoneOffset') === true;
  let zone;
  if (offsetCertain && isRelative(start)) {
    zone = { source: 'relative', zone: 'UTC', offset_minutes: 0 };
  } else if (offsetCertain) {
    const off = Number(start.get('timezoneOffset')) || 0;
    zone = { source: 'stated', zone: formatOffset(off), offset_minutes: off };
  } else if (timeOfDay) {
    // A clock time with no stated offset: read the wall time in the named IANA zone, else in the host zone
    // (owner ruling 2026-12-11). The reference is moved by the zone offset first, so a relative day
    // ("yesterday 10am") is counted in that zone too.
    const z = taken.zone || hostZone();
    const shift = zoneOffsetMinutes(z, referenceMs) * 60000;
    const local = shift === 0 ? first : chronoFirst(parseText, referenceMs + shift, forward);
    const wall = local ? local.start.date().getTime() : NaN;
    if (!Number.isFinite(wall)) return null;
    const conv = wallToInstant(z, wall);
    validAtMs = conv.ms;
    zone = { source: taken.zone ? 'stated' : 'assumed', zone: z, offset_minutes: conv.offset };
  } else {
    // A date with no time of day keeps its 12:00 UTC placeholder: it is not a clock time.
    zone = { source: 'assumed', zone: 'UTC', offset_minutes: 0 };
  }

  // span is the matched time-phrase only (scalar). chrono exposes the matched
  // text on result.text; fall back to a trimmed copy when absent.
  const span = typeof first.text === 'string' ? first.text : '';

  return { validAtMs, matched: true, forward, span, zone, time_of_day: timeOfDay };
}

module.exports = {
  resolveRelativeTime,
  // Exported for downstream reuse (dual-stamp consumes this) + targeted tests.
  isForwardBiased,
  // Quick 261211-n4v (N2): the zone helpers, for the date gate note and targeted tests.
  hostZone,
  formatOffset,
};
