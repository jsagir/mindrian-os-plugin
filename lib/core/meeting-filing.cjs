'use strict';
/*
 * Quick 261211-m7q Task 3 (live meeting-run defects D1 to D3 and D6 to D10): the CLI meeting filing core.
 *
 * Purpose. The CLI /mos:file-meeting path files a meeting in two runnable steps, so the model never writes its own
 * node script and never requires a module by a working-folder path (D1):
 *
 *   fileMeetingTranscript(roomDir, { meetingId, when, relatesTo, body, referenceMs })
 *     Runs the date+sync gate (requireValidAt) before any byte is written. On GATE_PASS it writes
 *     meetings/<meeting_id>/transcript.md with a frontmatter block (meeting_id, meeting_date, valid_at,
 *     has_event_date: true) and the body, and indexes it (index-only cascade). The indexer puts has_event_date and
 *     valid_at on the Artifact node and sets its valid_from (D2). With relatesTo it writes one INFORMS sync edge per
 *     id from the meeting node in one write unit (D3).
 *
 *   writeMeetingClaims(roomDir, { meetingId, meetingDate, sessionId, claims }, testOpts)
 *     Validates the whole batch first, finds the meeting node, then writes every claim in one write unit with the
 *     options of the MCP meeting tool (typed-claim.cjs meetingClaimParams, the one shared builder, D6 to D10).
 *     Every claim must link to the meeting node, else nothing is written.
 *
 *   stampMeetingTranscriptDate(content, meetingId, opts)
 *     Quick 261211-n4v (N3 core). Dates a meeting transcript that another surface files (the MCP artifact_file
 *     tool, meetings/<meeting_id>/transcript). The date text comes from the frontmatter (valid_at, else
 *     meeting_date) or from a real YYYY-MM-DD prefix of the meeting id, and goes through the same requireValidAt
 *     gate as the CLI, so the same text gives the same instant on both surfaces. Pure: no file, no database.
 *     Root cause: only the CLI wrote the date frontmatter (buildTranscript); no shared function dated a
 *     transcript filed on another surface.
 *
 * Owner SQLite graph mending rule (2026-12-02): fail closed, BEGIN IMMEDIATE with a busy timeout (write-unit.cjs),
 * one atomic unit per multi-row change with a post-condition, JSON properties parsed in JS (no json_extract), tests
 * first (tests/test-261211-m7q-cli-meeting-command.cjs).
 *
 * Canon Part 8: local only. No Brain module, no network call. Results carry ids, keys and typed reasons, never
 * claim text or transcript text. Canon Part 9: every claim is born proposed at the writer; this module never
 * promotes a node.
 *
 * Every require is relative to this file. No em or en dashes.
 */

const fs = require('node:fs');
const path = require('node:path');

const navigation = require('./navigation.cjs');
const writeUnit = require('./navigation/write-unit.cjs');
const roomRoot = require('./room-root.cjs');
const containment = require('./room-path-containment.cjs');
const { requireValidAt } = require('./temporal/date-sync-gate.cjs');

const MAX_BODY_BYTES = 5 * 1024 * 1024;
const MAX_RELATES_TO = 20;
const MAX_RELATES_ID = 300;
const MAX_CLAIMS = 500;
const MAX_SEGMENT = 999999;
const MAX_CLAIM_INDEX = 999;
const MAX_TEXT = 10000;
const MAX_DETAIL = 120;
const SESSION_ID_RE = /^[A-Za-z0-9._:-]{1,200}$/;
// The same bounds as the MCP meeting tool (speaker, meeting_date) and claim_write (the rest).
const OPTIONAL_STRING_MAX = {
  speaker: 200,
  conditions: 2000,
  counter_conditions: 2000,
  valid_from: 64,
  valid_until: 64,
  disambiguation: 64,
};
const SECTION_NOTE = 'meetings is a structural room folder, not a blueprint section; no section job anchors the transcript, '
  + 'and the claim link does not need one.';
const CASCADE_TRIGGER = 'cli-hook';
const SYNC_UNIT = 'meeting_sync_edges';
const CLAIM_UNIT = 'meeting_claim_batch';

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function detailOf(e) {
  return String((e && e.message) || e || '').slice(0, MAX_DETAIL);
}
function isRoomDir(roomDir) {
  try {
    return typeof roomDir === 'string' && roomDir.length > 0 && fs.statSync(roomDir).isDirectory();
  } catch (_e) {
    return false;
  }
}

function transcriptNodeId(meetingId) {
  return 'meetings/' + meetingId + '/transcript';
}

// The four date fields of a meeting transcript frontmatter, in the CLI order.
const MEETING_DATE_FIELDS = Object.freeze(['meeting_id', 'meeting_date', 'valid_at', 'has_event_date']);

function dateFieldLines(meetingId, isoDate) {
  const values = { meeting_id: meetingId, meeting_date: isoDate, valid_at: isoDate, has_event_date: 'true' };
  return MEETING_DATE_FIELDS.filter((k) => values[k] !== null).map((k) => k + ': ' + values[k]);
}

function buildTranscript(meetingId, validAt, body) {
  const isoDate = new Date(validAt).toISOString();
  const text = body.endsWith('\n') ? body : body + '\n';
  return ['---'].concat(dateFieldLines(meetingId, isoDate), ['---', '', text]).join('\n');
}

// ---- stampMeetingTranscriptDate (quick 261211-n4v, N3 core) ----------------------------------------------------
// The indexer frontmatter rule (lib/core/lazygraph-ops.cjs extractFrontmatter, LF only).
const FRONTMATTER_RE = /^---\n([\s\S]*?)\n---/;
const EPOCH_MS_RE = /^\d{10,16}$/;
const ID_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})(?:-|$)/;
const ARTIFACT_ID_RE = /^[0-9a-f]{12}$/;
// A valid_at text that every host reads as the same instant: epoch ms, a date only (Date.parse reads it as UTC),
// or an ISO date-time with Z or an offset.
const PORTABLE_INSTANT_RE = /^(?:\d{10,16}|\d{4}-\d{2}-\d{2}|\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2}))$/;

function fmLineIndex(lines, field) {
  return lines.findIndex((l) => l.startsWith(field + ':'));
}
function fmLineValue(line, field) {
  return line.slice(field.length + 1).trim().replace(/^["']|["']$/g, '');
}
// The indexer reading of a valid_at text (lazygraph-ops.cjs _eventDateFromFrontmatter).
function indexerInstant(raw) {
  let ms;
  if (EPOCH_MS_RE.test(raw)) ms = Number(raw);
  else if (raw.length > 0) ms = Date.parse(raw);
  return Number.isFinite(ms) ? Math.trunc(ms) : undefined;
}
// The YYYY-MM-DD prefix of a meeting id when it is a real calendar date, else null.
function meetingIdDate(meetingId) {
  const m = ID_DATE_RE.exec(meetingId);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const t = new Date(Date.UTC(y, mo - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
  return m[1] + '-' + m[2] + '-' + m[3];
}

/*
 * stampMeetingTranscriptDate(content, meetingId, opts) -> { content, stamped, meeting_date, source, reason?,
 *   time_zone?, time_zone_note? }
 *
 * opts: artifactId (a 12-character lowercase hex id, written first in a prepended block), referenceMs (test seam).
 * meeting_date is ISO or null. source is 'frontmatter', 'meeting_id' or 'none'. reason (only with source none) is
 * 'no_date_source', 'frontmatter_unreadable' or 'date_unresolved'; then content is returned unchanged.
 * Rules: an existing block keeps every line byte-equal and in order, except that has_event_date is set to true
 * (D-04) and valid_at is replaced by the gate instant as ISO when the indexer would read another instant or when
 * the text depends on the host zone. Absent date keys are added at the end of the block, in the CLI order.
 */
function stampMeetingTranscriptDate(content, meetingId, opts) {
  const o = isPlainObject(opts) ? opts : {};
  const text = typeof content === 'string' ? content : '';
  const idOk = typeof meetingId === 'string' && navigation.MEETING_ID_RE.test(meetingId);
  const none = (reason) => ({ content: text, stamped: false, meeting_date: null, source: 'none', reason });

  const match = text.match(FRONTMATTER_RE);
  if (text.startsWith('---') && !match) return none('frontmatter_unreadable');
  const lines = match ? match[1].split('\n') : [];

  // Pick the date text: frontmatter valid_at, else frontmatter meeting_date, else the meeting id date.
  let dateText = null;
  let source = 'none';
  for (const field of ['valid_at', 'meeting_date']) {
    const at = fmLineIndex(lines, field);
    if (at !== -1 && fmLineValue(lines[at], field).length > 0) { dateText = fmLineValue(lines[at], field); source = 'frontmatter'; break; }
  }
  if (dateText === null && idOk) {
    const d = meetingIdDate(meetingId);
    if (d) { dateText = d; source = 'meeting_id'; }
  }
  if (dateText === null) return none('no_date_source');

  // Resolve through the one gate (epoch ms is the instant as is).
  let ms;
  let zone = null;
  if (EPOCH_MS_RE.test(dateText)) {
    ms = Number(dateText);
  } else {
    const gateOpts = { whenAnswer: dateText };
    if (typeof o.referenceMs === 'number' && Number.isFinite(o.referenceMs)) gateOpts.referenceMs = o.referenceMs;
    const id = idOk ? meetingId : 'unknown';
    const gate = requireValidAt({ type: 'meeting', id: transcriptNodeId(id) }, gateOpts);
    if (!gate || gate.verdict !== 'GATE_PASS' || !Number.isFinite(gate.valid_at)) return none('date_unresolved');
    ms = gate.valid_at;
    if (gate.time_zone) zone = { time_zone: gate.time_zone, time_zone_note: gate.time_zone_note };
  }
  const isoDate = new Date(ms).toISOString();
  const done = (out, stamped) => Object.assign({ content: out, stamped, meeting_date: isoDate, source }, zone || {});

  if (!match) {
    const head = [];
    if (typeof o.artifactId === 'string' && ARTIFACT_ID_RE.test(o.artifactId)) head.push('artifact_id: ' + o.artifactId);
    const fields = dateFieldLines(idOk ? meetingId : null, isoDate);
    return done('---\n' + head.concat(fields).join('\n') + '\n---\n\n' + text, true);
  }

  const next = lines.slice();
  let changed = false;
  const vAt = fmLineIndex(next, 'valid_at');
  if (vAt !== -1) {
    const raw = fmLineValue(next[vAt], 'valid_at');
    if (indexerInstant(raw) !== ms || !PORTABLE_INSTANT_RE.test(raw)) { next[vAt] = 'valid_at: ' + isoDate; changed = true; }
  }
  const hAt = fmLineIndex(next, 'has_event_date');
  if (hAt !== -1 && fmLineValue(next[hAt], 'has_event_date') !== 'true') { next[hAt] = 'has_event_date: true'; changed = true; }
  const values = { meeting_id: idOk ? meetingId : null, meeting_date: isoDate, valid_at: isoDate, has_event_date: 'true' };
  const add = MEETING_DATE_FIELDS.filter((k) => values[k] !== null && fmLineIndex(next, k) === -1);
  // A block the indexer already reads as this date (has_event_date true and the same portable instant) stays as is.
  if (!changed && hAt !== -1 && vAt !== -1) return done(text, false);
  for (const k of add) { next.push(k + ': ' + values[k]); changed = true; }
  if (!changed) return done(text, false);
  return done('---\n' + next.join('\n') + '\n---' + text.slice(match[0].length), true);
}

// Write the INFORMS sync edges in one write unit and check the post-condition. Returns
// { ok:true, sync_edges, sync_event } or { ok:false, reason, retryable? }.
function writeSyncEdgesUnit(roomDir, nodeId, validAt, relatesTo) {
  const sink = [];
  const db = navigation.openRoomDbForCaller(roomDir, { reasonSink: sink });
  if (!db) {
    const reason = sink[0] === 'room_db_busy' ? 'room_db_busy' : 'room_db_open_failed';
    return reason === 'room_db_busy' ? { ok: false, reason, retryable: true } : { ok: false, reason };
  }
  let unit = null;
  try {
    unit = writeUnit.openWriteUnit(db, SYNC_UNIT);
    const gate = requireValidAt({ type: 'meeting', id: nodeId }, { valid_at: validAt, db: db, relatesTo: relatesTo });
    if (!gate || gate.verdict !== 'GATE_PASS') {
      writeUnit.abortWriteUnit(db, unit);
      return { ok: false, reason: 'sync_gate_failed' };
    }
    const distinct = Array.from(new Set(relatesTo));
    const stmt = db.prepare("SELECT properties FROM edges WHERE source = ? AND target = ? AND type = 'INFORMS'");
    for (const target of distinct) {
      const rows = stmt.all(nodeId, target).filter((r) => {
        try { return JSON.parse(r.properties).relation === 'date_sync'; } catch (_e) { return false; }
      });
      if (rows.length !== 1) {
        writeUnit.abortWriteUnit(db, unit);
        return { ok: false, reason: 'sync_postcondition_failed', detail: 'rows=' + rows.length };
      }
    }
    writeUnit.commitWriteUnit(db, unit);
    return {
      ok: true,
      sync_edges: (gate.sync_edges || []).map((e) => ({ source: e.source, target: e.target, type: e.type })),
      sync_event: gate.sync_event === true,
    };
  } catch (e) {
    if (unit) writeUnit.abortWriteUnit(db, unit);
    if (writeUnit.isBusyError(e)) return { ok: false, reason: 'room_db_busy', retryable: true };
    return { ok: false, reason: 'sync_edges_failed', detail: detailOf(e) };
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
}

// fileMeetingTranscript(roomDir, input) -> Promise of a result object (see the header).
async function fileMeetingTranscript(roomDir, input) {
  const i = isPlainObject(input) ? input : {};
  const meetingId = i.meetingId;
  if (typeof meetingId !== 'string' || !navigation.MEETING_ID_RE.test(meetingId)) {
    return { ok: false, reason: 'invalid_meeting_id' };
  }
  if (typeof i.body !== 'string' || i.body.trim().length === 0) {
    return { ok: false, reason: 'invalid_body' };
  }
  if (Buffer.byteLength(i.body, 'utf8') > MAX_BODY_BYTES) {
    return { ok: false, reason: 'body_too_large' };
  }
  if (i.body.replace(/^﻿/, '').trimStart().startsWith('---')) {
    return { ok: false, reason: 'body_has_frontmatter' };
  }
  let relatesTo = [];
  if (i.relatesTo !== undefined && i.relatesTo !== null) {
    if (!Array.isArray(i.relatesTo) || i.relatesTo.length > MAX_RELATES_TO
      || !i.relatesTo.every((r) => typeof r === 'string' && r.length >= 1 && r.length <= MAX_RELATES_ID)) {
      return { ok: false, reason: 'invalid_relates_to' };
    }
    relatesTo = i.relatesTo.slice();
  }
  if (!isRoomDir(roomDir)) {
    return { ok: false, reason: 'room_dir_missing' };
  }
  const room = path.resolve(roomDir);
  if (!roomRoot.roomDbPresent(room)) {
    return { ok: false, reason: 'room_db_missing' };
  }

  const nodeId = transcriptNodeId(meetingId);
  const relPath = nodeId + '.md';
  const gateOpts = {};
  if (typeof i.when === 'string' && i.when.trim().length > 0) gateOpts.whenAnswer = i.when;
  if (typeof i.referenceMs === 'number' && Number.isFinite(i.referenceMs)) gateOpts.referenceMs = i.referenceMs;
  const gate = requireValidAt({ type: 'meeting', id: nodeId, source_path: relPath }, gateOpts);
  if (!gate || gate.verdict !== 'GATE_PASS') {
    return Object.assign({ ok: false }, gate || { verdict: 'GATE_BLOCK', reason: 'gate_failed' });
  }
  const validAt = gate.valid_at;
  const content = buildTranscript(meetingId, validAt, i.body);

  const meetingsDir = path.join(room, 'meetings');
  const meetingDir = path.join(meetingsDir, meetingId);
  const filePath = path.join(meetingDir, 'transcript.md');
  try {
    containment.assertRealpathContained(room, meetingsDir, 'meetings folder');
    containment.assertRealpathContained(room, meetingDir, 'meeting folder');
    let existing = null;
    try {
      const st = fs.lstatSync(filePath);
      if (!st.isFile()) return { ok: false, reason: 'transcript_path_not_file' };
      existing = fs.readFileSync(filePath, 'utf8');
    } catch (e) {
      if (!e || e.code !== 'ENOENT') throw e;
    }
    if (existing !== null && existing !== content) {
      return { ok: false, reason: 'transcript_exists', file_path: relPath };
    }
    if (existing === null) {
      fs.mkdirSync(meetingDir, { recursive: true });
      containment.assertRealpathContained(room, meetingDir, 'meeting folder');
      containment.writeFileContained(room, filePath, content);
    }
  } catch (e) {
    if (e && e.code === 'ROOM_PATH_ESCAPE') return { ok: false, reason: 'room_path_escape' };
    return { ok: false, reason: 'transcript_write_failed', detail: detailOf(e) };
  }

  const cascade = require('./intelligence-cascade.cjs');
  let indexed;
  try {
    indexed = await cascade.runCascade(room, { trigger: CASCADE_TRIGGER, filePath: filePath, indexOnly: true });
  } catch (e) {
    return { ok: false, reason: 'index_failed', file_written: true, file_path: relPath, detail: detailOf(e) };
  }
  const gi = indexed && indexed.graphIndex;
  if (!gi || gi.status !== 'ok' || gi.id !== nodeId) {
    const reason = (gi && typeof gi.reason === 'string' && gi.reason) || (indexed && indexed.skipReason) || 'index_failed';
    return { ok: false, reason: String(reason).slice(0, MAX_DETAIL), file_written: true, file_path: relPath };
  }

  let sync = { ok: true, sync_edges: [], sync_event: false };
  if (relatesTo.length > 0) {
    sync = writeSyncEdgesUnit(room, nodeId, validAt, relatesTo);
    if (!sync.ok) return Object.assign({ file_written: true, file_path: relPath }, sync);
  }
  const isoDate = new Date(validAt).toISOString();
  const out = {
    ok: true,
    meeting_id: meetingId,
    node_id: nodeId,
    file_path: relPath,
    valid_at: validAt,
    meeting_date: isoDate,
    created_at: gate.created_at,
    has_event_date: true,
    sync_edges: sync.sync_edges,
    sync_event: sync.sync_event,
    section_note: SECTION_NOTE,
  };
  // N2: the zone the when text was read in (quick 261211-n4v).
  if (gate.time_zone) {
    out.time_zone = gate.time_zone;
    out.time_zone_note = gate.time_zone_note;
  }
  return out;
}

// Validate one claim. Returns null when valid, else the failing field name.
function claimFault(c) {
  if (!isPlainObject(c)) return 'claim';
  if (!Number.isInteger(c.segment) || c.segment < 0 || c.segment > MAX_SEGMENT) return 'segment';
  if (c.claim_index !== undefined && c.claim_index !== null
    && (!Number.isInteger(c.claim_index) || c.claim_index < 0 || c.claim_index > MAX_CLAIM_INDEX)) return 'claim_index';
  if (typeof c.knowledge_type !== 'string' || !navigation.KNOWLEDGE_TYPES.has(c.knowledge_type)) return 'knowledge_type';
  if (typeof c.text !== 'string' || c.text.length < 1 || c.text.length > MAX_TEXT) return 'text';
  for (const k of Object.keys(OPTIONAL_STRING_MAX)) {
    if (c[k] === undefined || c[k] === null) continue;
    if (typeof c[k] !== 'string' || c[k].length > OPTIONAL_STRING_MAX[k]) return k;
    if (k === 'speaker' && c[k].length < 1) return k;
  }
  return null;
}

function hasIndex(c) {
  return Number.isInteger(c.claim_index);
}

// Validate the whole batch before room.db opens. Returns null or a refusal object.
function batchFault(claims) {
  if (!Array.isArray(claims) || claims.length < 1 || claims.length > MAX_CLAIMS) {
    return { ok: false, reason: 'invalid_claims' };
  }
  for (let k = 0; k < claims.length; k += 1) {
    const f = claimFault(claims[k]);
    if (f) return { ok: false, reason: 'invalid_claim', index: k, detail: f };
  }
  const bySegment = new Map();
  claims.forEach((c, k) => {
    if (!bySegment.has(c.segment)) bySegment.set(c.segment, []);
    bySegment.get(c.segment).push(k);
  });
  for (const [segment, idxs] of bySegment) {
    if (idxs.length < 2) continue;
    const missing = idxs.find((k) => !hasIndex(claims[k]));
    if (missing !== undefined) return { ok: false, reason: 'claim_index_required', index: missing, segment: segment };
  }
  const seen = new Set();
  for (let k = 0; k < claims.length; k += 1) {
    const key = claims[k].segment + '#' + (hasIndex(claims[k]) ? claims[k].claim_index : '');
    if (seen.has(key)) return { ok: false, reason: 'claim_key_duplicate', index: k, segment: claims[k].segment };
    seen.add(key);
  }
  return null;
}

function resolveSessionId(input) {
  if (input !== undefined && input !== null) {
    return (typeof input === 'string' && SESSION_ID_RE.test(input)) ? input : null;
  }
  const envSid = process.env.CLAUDE_CODE_SESSION_ID;
  if (typeof envSid === 'string' && SESSION_ID_RE.test(envSid)) return envSid;
  return undefined;
}

// writeMeetingClaims(roomDir, input, testOpts) -> a result object (see the header). Synchronous.
function writeMeetingClaims(roomDir, input, testOpts) {
  const i = isPlainObject(input) ? input : {};
  const t = isPlainObject(testOpts) ? testOpts : {};
  const meetingId = i.meetingId;
  if (typeof meetingId !== 'string' || !navigation.MEETING_ID_RE.test(meetingId)) {
    return { ok: false, reason: 'invalid_meeting_id' };
  }
  const fault = batchFault(i.claims);
  if (fault) return fault;
  let inputDate = null;
  if (i.meetingDate !== undefined && i.meetingDate !== null) {
    if (typeof i.meetingDate !== 'string' || i.meetingDate.length < 1 || i.meetingDate.length > 64
      || !Number.isFinite(Date.parse(i.meetingDate))) {
      return { ok: false, reason: 'invalid_meeting_date' };
    }
    inputDate = i.meetingDate;
  }
  let sessionId = resolveSessionId(i.sessionId);
  if (sessionId === null) return { ok: false, reason: 'invalid_session_id' };
  if (sessionId === undefined) sessionId = 'cli-' + meetingId;
  if (!isRoomDir(roomDir)) return { ok: false, reason: 'room_dir_missing' };
  const room = path.resolve(roomDir);
  if (!roomRoot.roomDbPresent(room)) return { ok: false, reason: 'room_db_missing' };

  const sink = [];
  const openOpts = { reasonSink: sink };
  if (typeof t._busyMs === 'number' && t._busyMs >= 0) openOpts.busyMs = t._busyMs;
  const db = navigation.openRoomDbForCaller(room, openOpts);
  if (!db) {
    if (sink[0] === 'room_db_busy') return { ok: false, reason: 'room_db_busy', retryable: true };
    return { ok: false, reason: sink[0] === 'no_room_db' ? 'room_db_missing' : 'room_db_open_failed' };
  }
  let unit = null;
  try {
    let target = null;
    const nodeStmt = db.prepare('SELECT id, properties FROM nodes WHERE id = ?');
    for (const cand of navigation.meetingArtifactCandidates(meetingId)) {
      const row = nodeStmt.get(cand);
      if (row) { target = row; break; }
    }
    if (!target) return { ok: false, reason: 'meeting_artifact_not_found', meeting_id: meetingId };
    let meetingDate = inputDate;
    if (meetingDate === null) {
      let props = null;
      try { props = JSON.parse(target.properties); } catch (_e) { props = null; }
      const v = props && props.valid_at;
      if (typeof v === 'number' && Number.isFinite(v)) meetingDate = new Date(v).toISOString();
    }
    if (meetingDate === null) return { ok: false, reason: 'meeting_date_missing', target_id: target.id };

    unit = writeUnit.openWriteUnit(db, CLAIM_UNIT);
    const out = [];
    for (let k = 0; k < i.claims.length; k += 1) {
      if (typeof t._faultAfterClaims === 'number' && k === t._faultAfterClaims) {
        throw new Error('forced fault after ' + k + ' claims');
      }
      const c = i.claims[k];
      const params = navigation.meetingClaimParams({
        knowledgeType: c.knowledge_type,
        text: c.text,
        sessionId: sessionId,
        meetingId: meetingId,
        segment: c.segment,
        claimIndex: hasIndex(c) ? c.claim_index : undefined,
        speaker: typeof c.speaker === 'string' ? c.speaker : undefined,
        meetingDate: meetingDate,
        conditions: c.conditions,
        counterConditions: c.counter_conditions,
        validFrom: c.valid_from,
        validUntil: c.valid_until,
        disambiguation: c.disambiguation,
      });
      const r = navigation.writeClaimNode(db, params);
      if (!r || r.ok !== true) {
        writeUnit.abortWriteUnit(db, unit);
        unit = null;
        return { ok: false, reason: String((r && r.reason) || 'claim_write_failed').slice(0, MAX_DETAIL), index: k };
      }
      const p = r.provenance || {};
      if (p.status !== 'linked' || p.target_id !== target.id) {
        writeUnit.abortWriteUnit(db, unit);
        unit = null;
        return { ok: false, reason: 'claim_not_linked', index: k, detail: String(p.reason || p.target_id || 'none').slice(0, MAX_DETAIL) };
      }
      out.push({ index: k, segment_key: params.sourceSegment, node_id: r.node_id, provenance: p });
    }
    // Post-condition: each claim node has exactly one SOURCED_FROM row to the meeting node.
    const edgeStmt = db.prepare("SELECT COUNT(*) AS n FROM edges WHERE source = ? AND target = ? AND type = 'SOURCED_FROM'");
    for (const c of out) {
      const n = Number(edgeStmt.get(c.node_id, target.id).n);
      if (n !== 1) {
        writeUnit.abortWriteUnit(db, unit);
        unit = null;
        return { ok: false, reason: 'claim_postcondition_failed', index: c.index, detail: 'rows=' + n };
      }
    }
    writeUnit.commitWriteUnit(db, unit);
    unit = null;
    return {
      ok: true,
      meeting_id: meetingId,
      target_id: target.id,
      session_id: sessionId,
      meeting_date: meetingDate,
      claims: out,
      linked: out.length,
      total: out.length,
      report: out.length + ' of ' + out.length + ' claims link to ' + target.id,
    };
  } catch (e) {
    if (unit) writeUnit.abortWriteUnit(db, unit);
    if (writeUnit.isBusyError(e)) return { ok: false, reason: 'room_db_busy', retryable: true };
    return { ok: false, reason: 'claim_batch_failed', detail: detailOf(e) };
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
}

module.exports = { fileMeetingTranscript, writeMeetingClaims, SECTION_NOTE, stampMeetingTranscriptDate, MEETING_DATE_FIELDS };
