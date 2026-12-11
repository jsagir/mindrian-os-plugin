#!/usr/bin/env node
'use strict';
// The host zone of this process is set before any Date use, so every zone-less leg and its control are not vacuous.
process.env.TZ = 'Asia/Jerusalem';
/*
 * Quick 261211-n4v Task 1 (second live-run findings N2, N3 core, N5).
 *
 * Owner ruling 2026-12-11 (card "This machine's zone"): a clock time with no zone is read in the zone of the
 * machine that files it, for new filings, not UTC. Dates already stored in rooms are not touched. The output
 * always names the zone it assumed. An explicit offset, abbreviation or IANA zone name is accepted. This ruling
 * replaces planner decision PD-6 (wording only).
 *
 * Legs:
 *   Z1  a zone-less clock time is read in the host zone (two host zones and UTC); a relative day with a clock time
 *       takes its day in the host zone
 *   Z2  a stated offset, an abbreviation and a Z suffix give the same instant on every host; -05:00 is read
 *   Z3  an IANA zone name is read (winter and summer offsets), on any host
 *   Z3b daylight-saving edges: the switch day, a host-zone summer date, a missing local time, a repeated local time
 *   Z4  a date with no time of day keeps its 12:00 UTC placeholder; 'in 2 hours' is relative; 'soon-ish' is null
 *   Z5  a slash token that is not a zone, or is too long, is not read as a zone
 *   Z6  requireValidAt names the zone on GATE_PASS from a when answer only; the selector note names the rule
 *   S1 to S9  stampMeetingTranscriptDate; S10 the CLI transcript bytes (buildTranscript) and the stamp over them
 *   C1  mindrian-tools meeting file-transcript names the zone (stated, and assumed on two hosts)
 *   C2  the measured cost of the ruling: the same zone-less when text, filed first on a UTC host and again on an
 *       Asia/Jerusalem host, gives transcript_exists on the CLI
 *   W1  meeting file-transcript and meeting claims print no ExperimentalWarning on stderr
 *   W2  the warning listener is removed inside the two meeting subcommands only, before the meeting-filing require
 *
 * Harness: node built-ins only, isolated HOME and MINDRIAN_ROOMS_HOME, MINDRIAN_BRAIN_URL to a closed port,
 * payload files in a private temp folder (paths only on the command line). Exit 77 without node:sqlite.
 * No em or en dashes.
 */
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-n4v-zone-stamp-cli.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');
const TOOLS = path.join(ROOT, 'scripts', 'mindrian-tools.cjs');
const { resolveRelativeTime } = require(path.join(ROOT, 'lib', 'core', 'temporal', 'resolve-relative-time.cjs'));
const gateMod = require(path.join(ROOT, 'lib', 'core', 'temporal', 'date-sync-gate.cjs'));
const meetingFiling = require(path.join(ROOT, 'lib', 'core', 'meeting-filing.cjs'));

let passed = 0;
let failed = 0;
let skipped = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + String(detail).slice(0, 700) : '')); }
}
async function leg(label, fn) {
  try { await fn(); }
  catch (e) { check(label + ' (leg threw)', false, (e && e.stack) || String(e)); }
}
function withTZ(tz, fn) {
  const prev = process.env.TZ;
  process.env.TZ = tz;
  try { return fn(); } finally { process.env.TZ = prev; }
}
function isAscii(s) { return typeof s === 'string' && /^[\x20-\x7e]*$/.test(s); }

const REF = Date.UTC(2026, 11, 11, 12);
function R(text, ref) { return resolveRelativeTime(text, { referenceMs: ref === undefined ? REF : ref }); }
function zoneOf(r) { return r && r.zone ? r.zone : null; }
function brief(r) { return JSON.stringify(r ? { v: Number.isFinite(r.validAtMs) ? new Date(r.validAtMs).toISOString() : r.validAtMs, zone: r.zone, tod: r.time_of_day, span: r.span } : r); }

// The indexer rule (lib/core/lazygraph-ops.cjs _eventDateFromFrontmatter), repeated here as the oracle.
function indexerRead(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return { has: false, ms: undefined };
  const get = (f) => {
    const line = m[1].split('\n').find((l) => l.startsWith(f + ':'));
    return line ? line.slice(f.length + 1).trim().replace(/^["']|["']$/g, '') : '';
  };
  if (get('has_event_date') !== 'true') return { has: false, ms: undefined };
  const raw = get('valid_at');
  let ms;
  if (/^\d{10,16}$/.test(raw)) ms = Number(raw);
  else if (raw.length > 0) ms = Date.parse(raw);
  return { has: true, ms: Number.isFinite(ms) ? Math.trunc(ms) : undefined };
}
// Every line of a (lines in order) appears in b, in the same order.
function keepsLinesInOrder(a, b) {
  const al = a.split('\n');
  const bl = b.split('\n');
  let j = 0;
  for (const line of al) {
    while (j < bl.length && bl[j] !== line) j += 1;
    if (j >= bl.length) return false;
    j += 1;
  }
  return true;
}

const iso = H.mkIsolatedHome('n4vzone');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID', 'MINDRIAN_BRAIN_URL']) SAVED[k] = process.env[k];
function restoreEnv() { for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; } }

const CHILD_ENV = Object.assign({}, iso.env, { MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9', TZ: 'Asia/Jerusalem' });
delete CHILD_ENV.MINDRIAN_MCP_FIRST;
delete CHILD_ENV.CLAUDE_CODE_SESSION_ID;
delete CHILD_ENV.CLAUDE_ACTIVE_ROOM;
const WORK = path.join(iso.home, 'elsewhere');
fs.mkdirSync(WORK, { recursive: true });
const PAYLOAD_DIR = fs.mkdtempSync(path.join(iso.home, 'payload-'));

function runTool(args, extraEnv, dropKeys) {
  const env = Object.assign({}, CHILD_ENV, extraEnv || {});
  for (const k of dropKeys || []) delete env[k];
  const r = cp.spawnSync(process.execPath, [TOOLS].concat(args), { cwd: WORK, env, encoding: 'utf8', timeout: 120000 });
  let json = null;
  try { json = JSON.parse(r.stdout); } catch (_e) { json = null; }
  return { status: r.status, json, stdout: r.stdout || '', stderr: r.stderr || '' };
}
let payloadSeq = 0;
function payload(files) {
  payloadSeq += 1;
  const d = path.join(PAYLOAD_DIR, 'p' + payloadSeq);
  fs.mkdirSync(d, { recursive: true });
  const out = {};
  for (const name of Object.keys(files)) {
    const p = path.join(d, name);
    fs.writeFileSync(p, typeof files[name] === 'string' ? files[name] : JSON.stringify(files[name]));
    out[name] = p;
  }
  return out;
}
function fileTranscript(roomDir, meeting, body, extraEnv, dropKeys) {
  const p = payload({ 'meeting.json': meeting, 'transcript.md': body });
  return runTool(['meeting', 'file-transcript', roomDir, '--meeting-file', p['meeting.json'], '--transcript-file', p['transcript.md']], extraEnv, dropKeys);
}
function briefRun(r) {
  return JSON.stringify({ status: r.status, json: r.json, out: r.stdout.slice(0, 300), err: r.stderr.slice(0, 300) });
}

async function main() {
  // ---- Z1 ------------------------------------------------------------------------------------------------------
  await leg('Z1', async () => {
    const jer = R('2026-12-09 10:00');
    check('Z1 host Asia/Jerusalem: 2026-12-09 10:00 is read as 10:00 local, 08:00Z',
      !!jer && jer.validAtMs === Date.UTC(2026, 11, 9, 8), brief(jer));
    check('Z1 host Asia/Jerusalem: the zone is assumed Asia/Jerusalem, offset 120, time_of_day true',
      !!zoneOf(jer) && jer.zone.source === 'assumed' && jer.zone.zone === 'Asia/Jerusalem' && jer.zone.offset_minutes === 120 && jer.time_of_day === true,
      brief(jer));
    const ny = withTZ('America/New_York', () => R('2026-12-09 10:00'));
    check('Z1 host America/New_York: the same text gives 15:00Z, assumed America/New_York, offset -300',
      !!ny && ny.validAtMs === Date.UTC(2026, 11, 9, 15) && !!zoneOf(ny) && ny.zone.source === 'assumed'
        && ny.zone.zone === 'America/New_York' && ny.zone.offset_minutes === -300, brief(ny));
    const utc = withTZ('UTC', () => R('2026-12-09 10:00'));
    check('Z1 host UTC: the same text gives 10:00Z, assumed UTC, offset 0',
      !!utc && utc.validAtMs === Date.UTC(2026, 11, 9, 10) && !!zoneOf(utc) && utc.zone.source === 'assumed'
        && utc.zone.zone === 'UTC' && utc.zone.offset_minutes === 0, brief(utc));
    const y = R('yesterday 10am');
    check('Z1 host Asia/Jerusalem: yesterday 10am (reference 2026-12-11T12:00Z) gives 2026-12-10T08:00Z',
      !!y && y.validAtMs === Date.UTC(2026, 11, 10, 8) && y.time_of_day === true, brief(y));
    const late = R('yesterday 10am', Date.UTC(2026, 11, 11, 23, 30));
    check('Z1 host Asia/Jerusalem: at 2026-12-11T23:30Z (01:30 local on the 12th) yesterday 10am is the 11th local, 2026-12-11T08:00Z',
      !!late && late.validAtMs === Date.UTC(2026, 11, 11, 8), brief(late));
    check('Z1 the existing keys stay: matched true, forward boolean, span a string',
      !!jer && jer.matched === true && typeof jer.forward === 'boolean' && jer.span === '2026-12-09 10:00', brief(jer));
  });

  // ---- Z2 ------------------------------------------------------------------------------------------------------
  await leg('Z2', async () => {
    const plus2 = ['2026-12-09 10:00 +02:00', '2026-12-09 10:00 UTC+2', '2026-12-09 10:00 EET', '2026-12-09 10:00 GMT+2', '2026-12-09T10:00:00+02:00'];
    for (const host of ['Asia/Jerusalem', 'America/New_York']) {
      for (const t of plus2) {
        const r = withTZ(host, () => R(t));
        check('Z2 host ' + host + ': ' + t + ' gives 08:00Z, stated, offset 120',
          !!r && r.validAtMs === Date.UTC(2026, 11, 9, 8) && !!zoneOf(r) && r.zone.source === 'stated' && r.zone.offset_minutes === 120
            && r.time_of_day === true, brief(r));
      }
    }
    const minus5 = withTZ('UTC', () => R('2026-12-09 10:00 -05:00'));
    check('Z2 2026-12-09 10:00 -05:00 gives 15:00Z, stated, zone -05:00, offset -300',
      !!minus5 && minus5.validAtMs === Date.UTC(2026, 11, 9, 15) && !!zoneOf(minus5) && minus5.zone.source === 'stated'
        && minus5.zone.zone === '-05:00' && minus5.zone.offset_minutes === -300, brief(minus5));
    for (const t of ['2026-12-09 10:00Z', '2026-12-09 10:00 Z', '2026-12-09T10:00:00Z', '2026-12-09 10:00 UTC']) {
      const r = R(t);
      check('Z2 host Asia/Jerusalem: ' + t + ' gives 10:00Z, stated UTC, offset 0',
        !!r && r.validAtMs === Date.UTC(2026, 11, 9, 10) && !!zoneOf(r) && r.zone.source === 'stated' && r.zone.zone === 'UTC'
          && r.zone.offset_minutes === 0, brief(r));
    }
    const ist = R('2026-12-09 10:00 IST');
    check('Z2 IST is read as stated +05:30 (04:30Z), the chrono reading',
      !!ist && ist.validAtMs === Date.UTC(2026, 11, 9, 4, 30) && !!zoneOf(ist) && ist.zone.source === 'stated'
        && ist.zone.offset_minutes === 330 && ist.zone.zone === '+05:30', brief(ist));
  });

  // ---- Z3 ------------------------------------------------------------------------------------------------------
  await leg('Z3', async () => {
    for (const host of ['Asia/Jerusalem', 'America/New_York']) {
      const w = withTZ(host, () => R('2026-12-09 10:00 Asia/Jerusalem'));
      check('Z3 host ' + host + ': 2026-12-09 10:00 Asia/Jerusalem gives 08:00Z, stated Asia/Jerusalem, offset 120',
        !!w && w.validAtMs === Date.UTC(2026, 11, 9, 8) && !!zoneOf(w) && w.zone.source === 'stated'
          && w.zone.zone === 'Asia/Jerusalem' && w.zone.offset_minutes === 120, brief(w));
    }
    const s = R('2026-07-09 10:00 Asia/Jerusalem');
    check('Z3 2026-07-09 10:00 Asia/Jerusalem gives 07:00Z, offset 180',
      !!s && s.validAtMs === Date.UTC(2026, 6, 9, 7) && !!zoneOf(s) && s.zone.offset_minutes === 180, brief(s));
    const l = R('2026-12-09 10:00 Europe/London');
    check('Z3 2026-12-09 10:00 Europe/London gives 10:00Z, stated Europe/London, offset 0',
      !!l && l.validAtMs === Date.UTC(2026, 11, 9, 10) && !!zoneOf(l) && l.zone.source === 'stated'
        && l.zone.zone === 'Europe/London' && l.zone.offset_minutes === 0, brief(l));
    check('Z3 the zone name is not part of the span', !!l && l.span.indexOf('Europe') === -1, brief(l));
  });

  // ---- Z3b -----------------------------------------------------------------------------------------------------
  await leg('Z3b', async () => {
    const sw = R('2026-03-27 10:00 Asia/Jerusalem');
    check('Z3b the switch day 2026-03-27 10:00 Asia/Jerusalem uses the summer offset of that date (07:00Z, 180), not the December reference offset',
      !!sw && sw.validAtMs === Date.UTC(2026, 2, 27, 7) && !!zoneOf(sw) && sw.zone.offset_minutes === 180, brief(sw));
    const nySummer = withTZ('America/New_York', () => R('2026-07-09 10:00'));
    check('Z3b host America/New_York: a zone-less summer time uses the summer offset (14:00Z, -240)',
      !!nySummer && nySummer.validAtMs === Date.UTC(2026, 6, 9, 14) && !!zoneOf(nySummer) && nySummer.zone.offset_minutes === -240, brief(nySummer));
    const gap = R('2026-03-29 01:30 Europe/London');
    check('Z3b a named-zone local time that does not exist (01:30 on the London spring-forward day) moves forward to 02:30 BST (01:30Z, offset 60)',
      !!gap && gap.validAtMs === Date.UTC(2026, 2, 29, 1, 30) && !!zoneOf(gap) && gap.zone.offset_minutes === 60, brief(gap));
    // Measured chrono limit (results.js isValidDate checks the wall time with a host-zone Date): a zone-less wall
    // time inside the host gap hour gives null, so the gate blocks and asks again.
    const hostGap = R('2026-03-27 02:30');
    check('Z3b a zone-less local time inside the host gap hour (02:30 on 2026-03-27, host Asia/Jerusalem) gives null', hostGap === null, brief(hostGap));
    const rep = R('2026-10-25 01:30 Europe/London');
    check('Z3b a repeated local time (01:30 on the London fall-back day) gives one fixed instant (01:30Z, offset 0)',
      !!rep && rep.validAtMs === Date.UTC(2026, 9, 25, 1, 30) && !!zoneOf(rep) && rep.zone.offset_minutes === 0, brief(rep));
  });

  // ---- Z4 ------------------------------------------------------------------------------------------------------
  await leg('Z4', async () => {
    const d = R('2026-12-09');
    check('Z4 2026-12-09 keeps 12:00Z and time_of_day false, zone assumed UTC',
      !!d && d.validAtMs === Date.UTC(2026, 11, 9, 12) && d.time_of_day === false && !!zoneOf(d) && d.zone.source === 'assumed'
        && d.zone.zone === 'UTC', brief(d));
    const lt = R('last Tuesday');
    check('Z4 last Tuesday keeps 2026-12-08T12:00Z and time_of_day false',
      !!lt && lt.validAtMs === Date.UTC(2026, 11, 8, 12) && lt.time_of_day === false, brief(lt));
    const ny = withTZ('America/New_York', () => R('2026-12-09'));
    check('Z4 host America/New_York: 2026-12-09 still gives 12:00Z (a date is not a clock time)',
      !!ny && ny.validAtMs === Date.UTC(2026, 11, 9, 12), brief(ny));
    const rel = R('in 2 hours');
    check('Z4 in 2 hours gives the reference plus 2 hours with zone source relative',
      !!rel && rel.validAtMs === REF + 2 * 3600 * 1000 && !!zoneOf(rel) && rel.zone.source === 'relative', brief(rel));
    check('Z4 soon-ish gives null', R('soon-ish') === null);
  });

  // ---- Z5 ------------------------------------------------------------------------------------------------------
  await leg('Z5', async () => {
    const base = R('2026-12-09 10:00');
    const long = 'Aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/Bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
    for (const t of ['2026-12-09 10:00 Foo/Bar', '2026-12-09 10:00 and/or later', '2026-12-09 10:00 ' + long]) {
      const r = R(t);
      check('Z5 "' + t.slice(0, 40) + '" gives the zone-less value with source assumed',
        !!r && !!base && r.validAtMs === base.validAtMs && !!zoneOf(r) && r.zone.source === 'assumed', brief(r));
    }
    check('Z5 the long token is longer than 64 characters', long.length > 64);
  });

  // ---- Z6 ------------------------------------------------------------------------------------------------------
  await leg('Z6', async () => {
    const g = gateMod.requireValidAt({ type: 'meeting' }, { whenAnswer: '2026-12-09 10:00', referenceMs: REF });
    check('Z6 GATE_PASS from a zone-less when answer: valid_at 08:00Z on host Asia/Jerusalem',
      !!g && g.verdict === 'GATE_PASS' && g.valid_at === Date.UTC(2026, 11, 9, 8), JSON.stringify(g));
    check('Z6 GATE_PASS carries time_zone with source, zone, offset_minutes and time_of_day',
      !!g && !!g.time_zone && g.time_zone.source === 'assumed' && g.time_zone.zone === 'Asia/Jerusalem'
        && g.time_zone.offset_minutes === 120 && g.time_zone.time_of_day === true, JSON.stringify(g && g.time_zone));
    check('Z6 time_zone_note is one ASCII sentence that names the zone and says no zone was named',
      !!g && isAscii(g.time_zone_note) && g.time_zone_note.length > 0 && g.time_zone_note.indexOf('Asia/Jerusalem') !== -1
        && /no time zone was named/i.test(g.time_zone_note), g && g.time_zone_note);
    const st = gateMod.requireValidAt({ type: 'meeting' }, { whenAnswer: '2026-12-09 10:00 Europe/London', referenceMs: REF });
    check('Z6 a stated zone note names the zone', !!st && isAscii(st.time_zone_note) && st.time_zone_note.indexOf('Europe/London') !== -1,
      st && st.time_zone_note);
    const dd = gateMod.requireValidAt({ type: 'meeting' }, { whenAnswer: '2026-12-09', referenceMs: REF });
    check('Z6 a date with no time of day says the time part is a placeholder',
      !!dd && /placeholder/.test(dd.time_zone_note || '') && dd.time_zone && dd.time_zone.time_of_day === false, dd && dd.time_zone_note);
    const num = gateMod.requireValidAt({ type: 'meeting' }, { valid_at: Date.UTC(2026, 11, 9, 8), referenceMs: REF });
    check('Z6 a numeric valid_at gives neither time_zone nor time_zone_note',
      !!num && num.verdict === 'GATE_PASS' && !('time_zone' in num) && !('time_zone_note' in num), JSON.stringify(num));
    const blk = gateMod.requireValidAt({ type: 'meeting' }, { referenceMs: REF });
    const when = blk && blk.selector && blk.selector.questions ? blk.selector.questions.find((q) => q.id === 'when') : null;
    check('Z6 the GATE_BLOCK when-question note names the machine zone rule, an offset example and a zone name example',
      !!when && /time zone of this machine/.test(when.note) && when.note.indexOf('+02:00') !== -1 && when.note.indexOf('Asia/Jerusalem') !== -1,
      when && when.note);
  });

  // ---- S1 to S10 -----------------------------------------------------------------------------------------------
  const stamp = meetingFiling.stampMeetingTranscriptDate;
  const SO = { artifactId: 'abc123abc123', referenceMs: REF };
  await leg('S1', async () => {
    check('S1 stampMeetingTranscriptDate is exported', typeof stamp === 'function');
    check('S1 MEETING_DATE_FIELDS is the CLI order',
      JSON.stringify(meetingFiling.MEETING_DATE_FIELDS) === JSON.stringify(['meeting_id', 'meeting_date', 'valid_at', 'has_event_date']),
      JSON.stringify(meetingFiling.MEETING_DATE_FIELDS));
    const r = stamp('Dana: one.\n', '2026-12-09-n4v', SO);
    const isoD = '2026-12-09T12:00:00.000Z';
    const want = ['---', 'artifact_id: abc123abc123', 'meeting_id: 2026-12-09-n4v', 'meeting_date: ' + isoD, 'valid_at: ' + isoD,
      'has_event_date: true', '---', '', 'Dana: one.\n'].join('\n');
    check('S1 no frontmatter: a block is prepended (artifact_id first, then the CLI order) and the body follows unchanged',
      !!r && r.content === want, JSON.stringify(r && r.content));
    check('S1 source meeting_id, stamped true, meeting_date ISO',
      !!r && r.source === 'meeting_id' && r.stamped === true && r.meeting_date === isoD, JSON.stringify(r && { s: r.source, st: r.stamped, d: r.meeting_date }));
    check('S1 the indexer reads the stamped date', !!r && indexerRead(r.content).ms === Date.UTC(2026, 11, 9, 12));
    check('S1 a date from the id has time_zone time_of_day false', !!r && !!r.time_zone && r.time_zone.time_of_day === false,
      JSON.stringify(r && r.time_zone));
  });
  await leg('S2', async () => {
    const input = '---\ntitle: Weekly\nmeeting_date: 2026-12-09 10:00 +02:00\n---\n\nDana: one.\n';
    const r = stamp(input, '2026-12-09-n4v', SO);
    check('S2 source frontmatter, stamped true, meeting_date 08:00Z',
      !!r && r.source === 'frontmatter' && r.stamped === true && r.meeting_date === '2026-12-09T08:00:00.000Z', JSON.stringify(r));
    check('S2 every input line stays byte-equal and in order', !!r && keepsLinesInOrder(input, r.content), r && r.content);
    check('S2 valid_at and has_event_date: true are added', !!r && r.content.indexOf('\nvalid_at: 2026-12-09T08:00:00.000Z\n') !== -1
      && r.content.indexOf('\nhas_event_date: true\n') !== -1, r && r.content);
    check('S2 the indexer reads 08:00Z', !!r && indexerRead(r.content).ms === Date.UTC(2026, 11, 9, 8));
    check('S2 the time_zone is stated', !!r && !!r.time_zone && r.time_zone.source === 'stated', JSON.stringify(r && r.time_zone));
  });
  await leg('S3', async () => {
    const input = '---\nhas_event_date: true\nvalid_at: 2026-12-09T10:00:00Z\n---\n\nbody\n';
    const r = stamp(input, '2026-12-09-n4v', SO);
    check('S3 an already dated portable frontmatter returns byte-equal, stamped false, meeting_date 10:00Z',
      !!r && r.content === input && r.stamped === false && r.meeting_date === '2026-12-09T10:00:00.000Z', JSON.stringify(r));
  });
  await leg('S4', async () => {
    check('S4 control: this process reads a zone-less ISO time in Asia/Jerusalem (Date.parse gives 08:00Z)',
      Date.parse('2026-12-09T10:00') === Date.UTC(2026, 11, 9, 8), String(Date.parse('2026-12-09T10:00')));
    const input = '---\nhas_event_date: true\nvalid_at: 2026-12-09T10:00\n---\n\nbody\n';
    const r = stamp(input, '2026-12-09-n4v', SO);
    check('S4 a zone-less valid_at is replaced by the instant of this machine zone as portable ISO',
      !!r && r.content.indexOf('\nvalid_at: 2026-12-09T08:00:00.000Z\n') !== -1 && r.content.indexOf('valid_at: 2026-12-09T10:00\n') === -1,
      r && r.content);
    const rest = input.split('\n').filter((l) => !l.startsWith('valid_at:')).join('\n');
    check('S4 every other input line stays byte-equal and in order', !!r && keepsLinesInOrder(rest, r.content), r && r.content);
    check('S4 the indexer read of the new content is 08:00Z on any host',
      !!r && withTZ('America/New_York', () => indexerRead(r.content).ms) === Date.UTC(2026, 11, 9, 8), r && r.content);
    check('S4 time_zone names Asia/Jerusalem, assumed', !!r && !!r.time_zone && r.time_zone.source === 'assumed'
      && r.time_zone.zone === 'Asia/Jerusalem', JSON.stringify(r && r.time_zone));
  });
  await leg('S5', async () => {
    const input = '---\nvalid_at: 1796810400000\n---\n\nbody\n';
    const r = stamp(input, '2026-12-09-n4v', SO);
    check('S5 an epoch-ms valid_at stays; has_event_date: true and meeting_date are added',
      !!r && keepsLinesInOrder(input, r.content) && r.content.indexOf('\nhas_event_date: true\n') !== -1
        && r.content.indexOf('\nmeeting_date: ' + new Date(1796810400000).toISOString() + '\n') !== -1, r && r.content);
    check('S5 the indexer reads the epoch value', !!r && indexerRead(r.content).ms === 1796810400000);
  });
  await leg('S6', async () => {
    const r = stamp('Dana: one.\n', 'n4v-no-date', SO);
    check('S6 no date source: byte-equal, meeting_date null, source none, reason no_date_source',
      !!r && r.content === 'Dana: one.\n' && r.meeting_date === null && r.source === 'none' && r.reason === 'no_date_source' && r.stamped === false,
      JSON.stringify(r));
    const r2 = stamp('Dana: one.\n', '2026-13-45-x', SO);
    check('S6 2026-13-45 is not a calendar date: no_date_source', !!r2 && r2.content === 'Dana: one.\n' && r2.reason === 'no_date_source',
      JSON.stringify(r2));
  });
  await leg('S7', async () => {
    const input = '---\r\nmeeting_date: 2026-12-09\r\n---\r\n\r\nbody\r\n';
    const r = stamp(input, '2026-12-09-n4v', SO);
    check('S7 a CRLF frontmatter returns byte-equal with reason frontmatter_unreadable',
      !!r && r.content === input && r.reason === 'frontmatter_unreadable' && r.meeting_date === null, JSON.stringify(r));
  });
  await leg('S8', async () => {
    const input = '---\nmeeting_date: soon-ish\n---\n\nbody\n';
    const r = stamp(input, '2026-12-09-n4v', SO);
    check('S8 an unreadable stated date is not replaced by the id date: byte-equal, reason date_unresolved',
      !!r && r.content === input && r.reason === 'date_unresolved' && r.meeting_date === null, JSON.stringify(r));
  });
  await leg('S9', async () => {
    const input = '---\nhas_event_date: false\nvalid_at: 2026-12-09T10:00:00Z\n---\n\nbody\n';
    const r = stamp(input, '2026-12-09-n4v', SO);
    check('S9 has_event_date: false becomes has_event_date: true (D-04)',
      !!r && r.content.indexOf('\nhas_event_date: true\n') !== -1 && r.content.indexOf('has_event_date: false') === -1, r && r.content);
    check('S9 the indexer reads 10:00Z', !!r && indexerRead(r.content).ms === Date.UTC(2026, 11, 9, 10));
  });
  // ---- C1, C2 --------------------------------------------------------------------------------------------------
  const room = H.birthFixtureRoom({ iso, slug: 'n4v-zone-room', sessionId: 'n4v-birth' });
  check('fixture room born', !!room && room.ok !== false && fs.existsSync(room.roomDir), JSON.stringify(room && room.ok));
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;
  process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
  const BODY = 'Dana: one.\n';

  await leg('C1', async () => {
    const a = fileTranscript(room.roomDir, { meeting_id: 'n4v-c1-stated', when: '2026-12-09 10:00 +02:00' }, BODY);
    check('C1 a stated offset: exit 0, valid_at 08:00Z, time_zone.source stated',
      a.status === 0 && !!a.json && a.json.valid_at === Date.UTC(2026, 11, 9, 8) && !!a.json.time_zone && a.json.time_zone.source === 'stated',
      briefRun(a));
    const b = fileTranscript(room.roomDir, { meeting_id: 'n4v-c1-jer', when: '2026-12-09 10:00' }, BODY);
    check('C1 host Asia/Jerusalem, no zone: exit 0, valid_at 08:00Z, assumed Asia/Jerusalem, the note names the zone',
      b.status === 0 && !!b.json && b.json.valid_at === Date.UTC(2026, 11, 9, 8) && !!b.json.time_zone
        && b.json.time_zone.source === 'assumed' && b.json.time_zone.zone === 'Asia/Jerusalem'
        && typeof b.json.time_zone_note === 'string' && b.json.time_zone_note.indexOf('Asia/Jerusalem') !== -1, briefRun(b));
    const c = fileTranscript(room.roomDir, { meeting_id: 'n4v-c1-ny', when: '2026-12-09 10:00' }, BODY, { TZ: 'America/New_York' });
    check('C1 host America/New_York, no zone: exit 0, valid_at 15:00Z, assumed America/New_York',
      c.status === 0 && !!c.json && c.json.valid_at === Date.UTC(2026, 11, 9, 15) && !!c.json.time_zone
        && c.json.time_zone.zone === 'America/New_York', briefRun(c));
  });
  await leg('S10', async () => {
    // The base text is the m7q C3 frontmatter form, written out literally for the C1 stated filing.
    const base = '---\nmeeting_id: n4v-c1-stated\nmeeting_date: 2026-12-09T08:00:00.000Z\nvalid_at: 2026-12-09T08:00:00.000Z\n'
      + 'has_event_date: true\n---\n\n' + BODY;
    const f = path.join(room.roomDir, 'meetings', 'n4v-c1-stated', 'transcript.md');
    const text = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    check('S10 the CLI transcript text (buildTranscript) is byte-equal to the base form', text === base, JSON.stringify(text));
    const r = typeof stamp === 'function' ? stamp(base, 'n4v-c1-stated', SO) : null;
    check('S10 the stamp leaves a CLI transcript byte-equal', !!r && r.content === base && r.stamped === false, JSON.stringify(r));
  });
  await leg('C2', async () => {
    const first = fileTranscript(room.roomDir, { meeting_id: 'n4v-refile', when: '2026-12-09 10:00' }, BODY, { TZ: 'UTC' });
    check('C2 first filing on a UTC host: exit 0, valid_at 10:00Z (the value a pre-ruling filing stored)',
      first.status === 0 && !!first.json && first.json.valid_at === Date.UTC(2026, 11, 9, 10), briefRun(first));
    const again = fileTranscript(room.roomDir, { meeting_id: 'n4v-refile', when: '2026-12-09 10:00' }, BODY, { TZ: 'Asia/Jerusalem' });
    check('C2 the same text filed again on an Asia/Jerusalem host gives transcript_exists (measured cost of the ruling)',
      again.status === 1 && !!again.json && again.json.ok === false && again.json.reason === 'transcript_exists', briefRun(again));
  });

  // ---- W1, W2 --------------------------------------------------------------------------------------------------
  await leg('W1', async () => {
    const drop = ['NODE_NO_WARNINGS', 'NODE_OPTIONS'];
    const envCtl = Object.assign({}, CHILD_ENV);
    for (const k of drop) delete envCtl[k];
    const ctl = cp.spawnSync(process.execPath, ['-e', "require('node:sqlite')"], { cwd: WORK, env: envCtl, encoding: 'utf8' });
    if ((ctl.stderr || '').indexOf('ExperimentalWarning') === -1) {
      skipped += 1;
      console.log('SKIP: W1 the control require of node:sqlite printed no ExperimentalWarning on this Node');
      return;
    }
    check('W1 control: node:sqlite prints ExperimentalWarning in this env', true);
    const f = fileTranscript(room.roomDir, { meeting_id: 'n4v-w1', when: '2026-12-09 10:00 +02:00' }, BODY, {}, drop);
    check('W1 meeting file-transcript: no ExperimentalWarning on stderr and stdout is JSON',
      f.stderr.indexOf('ExperimentalWarning') === -1 && !!f.json, briefRun(f));
    const p = payload({ 'claims.json': { meeting_id: 'n4v-w1-absent', session_id: 'n4v-w1-s', claims: [] } });
    const c = runTool(['meeting', 'claims', room.roomDir, '--claims-file', p['claims.json']], {}, drop);
    check('W1 meeting claims: no ExperimentalWarning on stderr and stdout is JSON',
      c.stderr.indexOf('ExperimentalWarning') === -1 && !!c.json, briefRun(c));
  });
  await leg('W2', async () => {
    const src = fs.readFileSync(TOOLS, 'utf8');
    const caseAt = src.indexOf("case 'file-transcript':");
    const rmAt = caseAt === -1 ? -1 : src.indexOf("process.removeAllListeners('warning')", caseAt);
    const reqAt = caseAt === -1 ? -1 : src.indexOf("require('../lib/core/meeting-filing.cjs')", caseAt);
    check('W2 removeAllListeners(warning) sits after the file-transcript case and before the meeting-filing require',
      caseAt !== -1 && rmAt !== -1 && reqAt !== -1 && rmAt > caseAt && rmAt < reqAt, JSON.stringify({ caseAt, rmAt, reqAt }));
    const before = src.slice(0, caseAt);
    const topLevel = before.split('\n').some((l) => /^process\.removeAllListeners\('warning'\)/.test(l));
    check('W2 no top-level removeAllListeners(warning) before the case, so other subcommands keep their warnings', !topLevel);
  });

  check('dash guard: no em or en dash in this test file', H.dashGuard([__filename]).length === 0);
}

main()
  .catch((e) => { failed += 1; console.log('FAIL: unexpected error :: ' + ((e && e.stack) || e)); })
  .finally(() => {
    restoreEnv();
    try { iso.cleanup(); } catch (_e) { /* best effort */ }
    console.log('\n' + passed + ' passed, ' + failed + ' failed, ' + skipped + ' skipped');
    process.exit(failed === 0 ? 0 : 1);
  });
