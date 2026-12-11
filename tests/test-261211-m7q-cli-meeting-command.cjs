#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-m7q Task 3 (live meeting-run defects D1 to D3, D6 to D10, D4, D5, D13 and D16 CLI text).
 *
 * The CLI /mos:file-meeting path had no runnable command for the date gate, the transcript write or the claims.
 * The date gate line used a working-folder require (D1), the gate result was never stored on the meeting node
 * (D2), the sync edges were never written (D3), and the model wrote its own node script for the claims with an
 * undefined segment form, claim index, session id and meeting date (D6 to D10). The fix: two subcommands of the
 * meeting group of scripts/mindrian-tools.cjs (meeting file-transcript, meeting claims) over a new core module
 * lib/core/meeting-filing.cjs, and a command text that calls them.
 *
 * Legs:
 *   C1  file-transcript runs with the working folder away from the plugin root
 *   C2  an empty when: exit 3, GATE_BLOCK with the selector, no file, folder or node
 *   C3  the transcript frontmatter and the meeting node carry has_event_date and valid_at; valid_from equals it;
 *       a later index-only cascade keeps both
 *   C4  relates_to with 2 ids: 2 INFORMS date_sync edges from the meeting node, sync_event true
 *   C5  room_db_missing, body_has_frontmatter, an equal re-run and transcript_exists
 *   C6  meeting claims: 3 claims, the session id rule, the key form, the MCP tool equality, the meeting date
 *       default, the report line, no claim text in the output
 *   C7  the MCP tool files one claim again from a new session: the claim count does not grow
 *   C8  fail closed: meeting_artifact_not_found, claim_index_required, claim_key_duplicate, invalid_claim
 *   C9  atomic: a forced fault after 2 of 3 claims writes nothing; a held write lock gives room_db_busy
 *   C10 the command text and its mirror call the two subcommands (Step 1c, Step 2b, Step 3b sub-step 5)
 *   C11 the command and its mirror hold no working-folder require of lib/
 *
 * Harness: node built-ins only, isolated HOME and MINDRIAN_ROOMS_HOME, MINDRIAN_BRAIN_URL to a closed port,
 * MINDRIAN_MCP_FIRST deleted, payload files written with fs.writeFileSync (never on a command line).
 * Exit 77 without node:sqlite. No em or en dashes.
 */
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-m7q-cli-meeting-command.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');
const TOOLS = path.join(ROOT, 'scripts', 'mindrian-tools.cjs');
const COMMAND = path.join(ROOT, 'commands', 'file-meeting.md');
const MIRROR = path.join(ROOT, 'skills', 'file-meeting', 'SKILL.md');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + String(detail).slice(0, 700) : '')); }
}
async function leg(label, fn) {
  try { await fn(); }
  catch (e) { check(label + ' (leg threw)', false, (e && e.stack) || String(e)); }
}
function count(text, needle) {
  let n = 0;
  let at = text.indexOf(needle);
  while (at !== -1) { n += 1; at = text.indexOf(needle, at + needle.length); }
  return n;
}

const iso = H.mkIsolatedHome('m7qcli');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID', 'MINDRIAN_BRAIN_URL']) SAVED[k] = process.env[k];
function restoreEnv() { for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; } }

const CHILD_ENV = Object.assign({}, iso.env, { MINDRIAN_BRAIN_URL: 'http://127.0.0.1:9' });
delete CHILD_ENV.MINDRIAN_MCP_FIRST;
delete CHILD_ENV.CLAUDE_CODE_SESSION_ID;
delete CHILD_ENV.CLAUDE_ACTIVE_ROOM;
const WORK = path.join(iso.home, 'elsewhere');
fs.mkdirSync(WORK, { recursive: true });

function runTool(args, extraEnv) {
  const env = Object.assign({}, CHILD_ENV, extraEnv || {});
  const r = cp.spawnSync(process.execPath, [TOOLS].concat(args), { cwd: WORK, env, encoding: 'utf8', timeout: 120000 });
  let json = null;
  try { json = JSON.parse(r.stdout); } catch (_e) { json = null; }
  return { status: r.status, json, stdout: r.stdout || '', stderr: r.stderr || '' };
}
let payloadSeq = 0;
function payload(files) {
  payloadSeq += 1;
  const d = path.join(iso.home, 'payload-' + payloadSeq);
  fs.mkdirSync(d, { recursive: true });
  const out = {};
  for (const name of Object.keys(files)) {
    const p = path.join(d, name);
    fs.writeFileSync(p, typeof files[name] === 'string' ? files[name] : JSON.stringify(files[name]));
    out[name] = p;
  }
  return out;
}
function fileTranscript(roomDir, meeting, body) {
  const p = payload({ 'meeting.json': meeting, 'transcript.md': body });
  return runTool(['meeting', 'file-transcript', roomDir, '--meeting-file', p['meeting.json'], '--transcript-file', p['transcript.md']]);
}
function fileClaims(roomDir, claimsDoc, extraEnv) {
  const p = payload({ 'claims.json': claimsDoc });
  return runTool(['meeting', 'claims', roomDir, '--claims-file', p['claims.json']], extraEnv);
}
function brief(r) {
  return JSON.stringify({ status: r.status, json: r.json, out: r.stdout.slice(0, 300), err: r.stderr.slice(0, 300) });
}

function makeFakeServer(clientName) {
  const tools = {};
  const configs = {};
  return {
    tools,
    configs,
    tool(name, _d, _s, handler) { tools[name] = handler; },
    registerTool(name, config, handler) { tools[name] = handler; configs[name] = config; },
    server: { getClientVersion() { return { name: clientName, version: '1.0.0' }; }, getClientCapabilities() { return {}; } },
  };
}
function rawText(res) {
  return (res && res.content && res.content[0] && res.content[0].text) || '';
}

const BODY_A = 'Dana: We closed three pilots.\nEli: Two renewed.\n';
const WHEN_A = '2026-12-09T10:00:00Z';

async function main() {
  const room = H.birthFixtureRoom({ iso, slug: 'm7q-cli-room', sessionId: 'm7q-birth' });
  check('fixture room born', !!room && room.ok !== false && fs.existsSync(room.roomDir), JSON.stringify(room && room.ok));
  const room2 = H.birthFixtureRoom({ iso, slug: 'm7q-cli-mcp-room', sessionId: 'm7q-birth-2' });
  check('second fixture room born', !!room2 && room2.ok !== false && fs.existsSync(room2.roomDir));
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;
  process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';

  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  function withDb(roomDir, fn) {
    const db = navigation.openRoomDbForCaller(roomDir);
    try { return fn(db); } finally { navigation.closeRoomDbForCaller(db); }
  }
  function nodeRow(roomDir, id) {
    return withDb(roomDir, (db) => db.prepare('SELECT id, valid_from, properties FROM nodes WHERE id = ?').get(id) || null);
  }
  function counts(roomDir) {
    return withDb(roomDir, (db) => ({
      nodes: Number(db.prepare('SELECT COUNT(*) AS n FROM nodes').get().n),
      edges: Number(db.prepare('SELECT COUNT(*) AS n FROM edges').get().n),
      claims: Number(db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE type = 'claim'").get().n),
    }));
  }
  function claimRowsForSegment(roomDir, seg) {
    return withDb(roomDir, (db) => db.prepare("SELECT id, valid_from, properties FROM nodes WHERE type = 'claim' ORDER BY rowid").all().filter((r) => {
      try { return JSON.parse(r.properties).source_segment === seg; } catch (_e) { return false; }
    }));
  }

  // ---- C1, C3 ------------------------------------------------------------------------------------------------
  let validAtA = null;
  await leg('C1', async () => {
    const r = fileTranscript(room.roomDir, { meeting_id: 'mtg-cli-a', when: WHEN_A }, BODY_A);
    check('C1 file-transcript exits 0 from a working folder away from the plugin root', r.status === 0 && !!r.json && r.json.ok === true, brief(r));
    check('C1 the reply names node meetings/mtg-cli-a/transcript and file meetings/mtg-cli-a/transcript.md',
      !!r.json && r.json.node_id === 'meetings/mtg-cli-a/transcript' && r.json.file_path === 'meetings/mtg-cli-a/transcript.md', brief(r));
    check('C1 the reply says has_event_date true and gives a numeric valid_at', !!r.json && r.json.has_event_date === true && Number.isFinite(r.json.valid_at), brief(r));
    check('C1 the reply carries the section note on the structural meetings folder',
      !!r.json && typeof r.json.section_note === 'string' && r.json.section_note.indexOf('structural') !== -1, brief(r));
    validAtA = r.json && Number.isFinite(r.json.valid_at) ? r.json.valid_at : null;
    const u = runTool(['meeting', 'file-transcript', room.roomDir, '--transcript-file', path.join(WORK, 'x.md')]);
    check('C1 a missing --meeting-file gives exit 2', u.status === 2, brief(u));
  });
  await leg('C3', async () => {
    const f = path.join(room.roomDir, 'meetings', 'mtg-cli-a', 'transcript.md');
    const text = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    const iso8601 = validAtA === null ? null : new Date(validAtA).toISOString();
    const fm = ['---', 'meeting_id: mtg-cli-a', 'meeting_date: ' + iso8601, 'valid_at: ' + iso8601, 'has_event_date: true'];
    check('C3 the transcript starts with a frontmatter block that holds meeting_id, meeting_date, valid_at and has_event_date',
      text.startsWith('---\n') && fm.every((l) => text.indexOf(l + '\n') !== -1), text.slice(0, 300));
    check('C3 the body follows the frontmatter', text.endsWith(BODY_A) && text.indexOf('\n---\n\n' + BODY_A) !== -1, text.slice(0, 300));
    const row = nodeRow(room.roomDir, 'meetings/mtg-cli-a/transcript');
    const props = row ? JSON.parse(row.properties) : null;
    check('C3 the meeting node has has_event_date true and valid_at equal to the printed valid_at',
      !!props && props.has_event_date === true && props.valid_at === validAtA, JSON.stringify({ props, validAtA }));
    check('C3 nodes.valid_from equals valid_at', !!row && Number(row.valid_from) === validAtA, JSON.stringify({ vf: row && row.valid_from, validAtA }));
    const re = runTool(['cascade', room.roomDir, f, '--index-only']);
    check('C3 a later index-only cascade reports ok', !!re.json && !!re.json.graphIndex && re.json.graphIndex.status === 'ok', brief(re));
    const row2 = nodeRow(room.roomDir, 'meetings/mtg-cli-a/transcript');
    const props2 = row2 ? JSON.parse(row2.properties) : null;
    check('C3 after the re-index the node keeps has_event_date, valid_at and valid_from',
      !!props2 && props2.has_event_date === true && props2.valid_at === validAtA && Number(row2.valid_from) === validAtA, JSON.stringify(row2));
  });

  // ---- C2 ----------------------------------------------------------------------------------------------------
  await leg('C2', async () => {
    const before = counts(room.roomDir);
    const r = fileTranscript(room.roomDir, { meeting_id: 'mtg-cli-undated', when: '' }, BODY_A);
    check('C2 an empty when gives exit 3 and verdict GATE_BLOCK with the F.1 selector',
      r.status === 3 && !!r.json && r.json.ok === false && r.json.verdict === 'GATE_BLOCK' && !!r.json.selector && r.json.selector.shape === 'F.1', brief(r));
    check('C2 no meeting folder is made', !fs.existsSync(path.join(room.roomDir, 'meetings', 'mtg-cli-undated')));
    check('C2 no meeting node is made', nodeRow(room.roomDir, 'meetings/mtg-cli-undated/transcript') === null);
    const after = counts(room.roomDir);
    check('C2 the node and edge counts do not change', after.nodes === before.nodes && after.edges === before.edges, JSON.stringify({ before, after }));
  });

  // ---- C4 ----------------------------------------------------------------------------------------------------
  await leg('C4', async () => {
    const other = withDb(room.roomDir, (db) => db.prepare("SELECT id FROM nodes WHERE id LIKE 'room:%' ORDER BY rowid LIMIT 1").get());
    const rel = ['meetings/mtg-cli-a/transcript', other ? other.id : 'room:none'];
    const r = fileTranscript(room.roomDir, { meeting_id: 'mtg-cli-b', when: '2026-12-10T09:00:00Z', relates_to: rel }, 'Ari: follow up on supply.\n');
    check('C4 file-transcript with relates_to exits 0', r.status === 0 && !!r.json && r.json.ok === true, brief(r));
    check('C4 the reply lists 2 sync edges and sync_event true',
      !!r.json && Array.isArray(r.json.sync_edges) && r.json.sync_edges.length === 2 && r.json.sync_event === true, brief(r));
    const rows = withDb(room.roomDir, (db) => db.prepare("SELECT target, properties FROM edges WHERE source = ? AND type = 'INFORMS' ORDER BY target").all('meetings/mtg-cli-b/transcript'));
    const okRows = rows.filter((e) => { try { return JSON.parse(e.properties).relation === 'date_sync'; } catch (_e) { return false; } });
    check('C4 2 INFORMS rows from meetings/mtg-cli-b/transcript with relation date_sync, one per id',
      okRows.length === 2 && rel.every((t) => okRows.some((e) => e.target === t)), JSON.stringify(rows));
  });

  // ---- C5 ----------------------------------------------------------------------------------------------------
  await leg('C5', async () => {
    const bare = path.join(iso.home, 'bare-room');
    fs.mkdirSync(bare, { recursive: true });
    fs.writeFileSync(path.join(bare, '.room-root'), '');
    const r = fileTranscript(bare, { meeting_id: 'mtg-bare', when: WHEN_A }, BODY_A);
    check('C5 no room.db gives exit 1 and reason room_db_missing', r.status === 1 && !!r.json && r.json.reason === 'room_db_missing', brief(r));
    check('C5 no meetings folder and no .mindrian folder are made',
      !fs.existsSync(path.join(bare, 'meetings')) && !fs.existsSync(path.join(bare, '.mindrian')));
    const fmBody = fileTranscript(room.roomDir, { meeting_id: 'mtg-cli-fm', when: WHEN_A }, '---\ntitle: x\n---\n\nbody\n');
    check('C5 a body that starts with a frontmatter block gives body_has_frontmatter',
      fmBody.status === 1 && !!fmBody.json && fmBody.json.reason === 'body_has_frontmatter', brief(fmBody));
    check('C5 body_has_frontmatter writes nothing', !fs.existsSync(path.join(room.roomDir, 'meetings', 'mtg-cli-fm')));
    const f = path.join(room.roomDir, 'meetings', 'mtg-cli-a', 'transcript.md');
    const bytes = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
    const again = fileTranscript(room.roomDir, { meeting_id: 'mtg-cli-a', when: WHEN_A }, BODY_A);
    check('C5 a second run with an equal body succeeds', again.status === 0 && !!again.json && again.json.ok === true, brief(again));
    const diff = fileTranscript(room.roomDir, { meeting_id: 'mtg-cli-a', when: WHEN_A }, 'Dana: a different body.\n');
    check('C5 a second run with a different body gives transcript_exists', diff.status === 1 && !!diff.json && diff.json.reason === 'transcript_exists', brief(diff));
    check('C5 transcript_exists leaves the file unchanged', bytes !== null && fs.readFileSync(f, 'utf8') === bytes);
  });

  // ---- C6 ----------------------------------------------------------------------------------------------------
  const TEXTS = ['c6 the paid tier sells.', 'c6 three pilots closed.', 'c6 two pilots renewed.'];
  const CLAIMS = [
    { segment: 9, knowledge_type: 'fact', text: TEXTS[0], speaker: 'dana' },
    { segment: 2, claim_index: 0, knowledge_type: 'fact', text: TEXTS[1], speaker: 'eli' },
    { segment: 2, claim_index: 1, knowledge_type: 'assumption', text: TEXTS[2], speaker: 'eli' },
  ];
  const KEYS = ['mtg-cli-a#t0009', 'mtg-cli-a#t0002#c00', 'mtg-cli-a#t0002#c01'];
  let c6 = null;
  await leg('C6', async () => {
    const r = fileClaims(room.roomDir, { meeting_id: 'mtg-cli-a', claims: CLAIMS });
    c6 = r.json;
    check('C6 meeting claims exits 0 and writes 3 claims', r.status === 0 && !!r.json && r.json.ok === true && r.json.total === 3 && r.json.linked === 3, brief(r));
    check('C6 the report is "3 of 3 claims link to meetings/mtg-cli-a/transcript"',
      !!r.json && r.json.report === '3 of 3 claims link to meetings/mtg-cli-a/transcript' && r.json.target_id === 'meetings/mtg-cli-a/transcript', brief(r));
    check('C6 the session id defaults to cli-mtg-cli-a (no file value, no CLAUDE_CODE_SESSION_ID)', !!r.json && r.json.session_id === 'cli-mtg-cli-a', brief(r));
    const keys = r.json && Array.isArray(r.json.claims) ? r.json.claims.map((c) => c.segment_key) : [];
    check('C6 the keys pad the segment to 4 digits and the claim index to 2 digits', JSON.stringify(keys) === JSON.stringify(KEYS), JSON.stringify(keys));
    check('C6 the output holds no claim text', TEXTS.every((t) => r.stdout.indexOf(t) === -1));
    const isoA = validAtA === null ? null : new Date(validAtA).toISOString();
    check('C6 meeting_date defaults to the meeting node valid_at', !!r.json && r.json.meeting_date === isoA, JSON.stringify({ md: r.json && r.json.meeting_date, isoA }));
    KEYS.forEach((k, i) => {
      const rows = claimRowsForSegment(room.roomDir, k);
      const p = rows.length === 1 ? JSON.parse(rows[0].properties) : null;
      check('C6 claim ' + i + ': one node, id prefix claim:cli-mtg-cli-a:, valid_from equals the meeting valid_at',
        rows.length === 1 && rows[0].id.indexOf('claim:cli-mtg-cli-a:') === 0 && Number(rows[0].valid_from) === validAtA,
        JSON.stringify(rows.map((x) => ({ id: x.id, vf: x.valid_from }))));
      check('C6 claim ' + i + ': properties meeting_id and meeting_date', !!p && p.meeting_id === 'mtg-cli-a' && p.meeting_date === isoA, JSON.stringify(p));
      const e = rows.length === 1 ? withDb(room.roomDir, (db) => db.prepare("SELECT target FROM edges WHERE source = ? AND type = 'SOURCED_FROM'").all(rows[0].id)) : [];
      check('C6 claim ' + i + ': one SOURCED_FROM edge to meetings/mtg-cli-a/transcript', e.length === 1 && e[0].target === 'meetings/mtg-cli-a/transcript', JSON.stringify(e));
    });

    // The session id rule: CLAUDE_CODE_SESSION_ID next, the file value first. A re-file updates the same nodes.
    const before = counts(room.roomDir);
    const env1 = fileClaims(room.roomDir, { meeting_id: 'mtg-cli-a', claims: CLAIMS }, { CLAUDE_CODE_SESSION_ID: 'sess-env-1' });
    check('C6 with CLAUDE_CODE_SESSION_ID set the session id is that value', !!env1.json && env1.json.ok === true && env1.json.session_id === 'sess-env-1', brief(env1));
    const file1 = fileClaims(room.roomDir, { meeting_id: 'mtg-cli-a', session_id: 'sess-file-1', claims: CLAIMS }, { CLAUDE_CODE_SESSION_ID: 'sess-env-1' });
    check('C6 a file session_id wins over CLAUDE_CODE_SESSION_ID', !!file1.json && file1.json.ok === true && file1.json.session_id === 'sess-file-1', brief(file1));
    const after = counts(room.roomDir);
    check('C6 the two re-files from other sessions add no claim node', after.claims === before.claims, JSON.stringify({ before, after }));
    const ids1 = c6 && Array.isArray(c6.claims) ? c6.claims.map((c) => c.node_id) : [];
    const ids3 = file1.json && Array.isArray(file1.json.claims) ? file1.json.claims.map((c) => c.node_id) : [];
    check('C6 the re-file returns the same node ids', ids1.length === 3 && JSON.stringify(ids1) === JSON.stringify(ids3), JSON.stringify({ ids1, ids3 }));

    // Equality with the MCP meeting tool for the same input in another room.
    const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
    const server = makeFakeServer('claude-ai');
    toolRouter.registerRouterTools(server, path.join(iso.home, 'boot-c6'), ROOT, { compact: '' }, 'desktop');
    const ex = { sessionId: 'sess-mcp-c6' };
    await server.tools.room_bind({ room: room2.slug }, ex);
    const pairs = [[0, 9, undefined], [2, 2, 1]];
    for (const [ci, seg, cidx] of pairs) {
      const input = { command: 'file-meeting', knowledge_type: CLAIMS[ci].knowledge_type, claim_text: CLAIMS[ci].text, meeting_id: 'mtg-cli-a', segment: seg, speaker: CLAIMS[ci].speaker, meeting_date: isoA };
      if (cidx !== undefined) input.claim_index = cidx;
      const t = rawText(await server.tools.meeting(input, ex));
      const mrows = claimRowsForSegment(room2.roomDir, KEYS[ci]);
      const crows = claimRowsForSegment(room.roomDir, KEYS[ci]);
      const mp = mrows.length === 1 ? JSON.parse(mrows[0].properties) : null;
      const cpr = crows.length === 1 ? JSON.parse(crows[0].properties) : null;
      const hash = (id) => String(id).split(':').pop();
      check('C6 MCP equality ' + KEYS[ci] + ': the node id hash part is equal',
        mrows.length === 1 && crows.length === 1 && hash(mrows[0].id) === hash(crows[0].id), JSON.stringify({ t: t.slice(0, 200), m: mrows.map((x) => x.id), c: crows.map((x) => x.id) }));
      const fields = ['knowledge_type', 'text', 'source_segment', 'meeting_id', 'meeting_date'];
      const diffs = fields.filter((k) => !mp || !cpr || mp[k] !== cpr[k]);
      check('C6 MCP equality ' + KEYS[ci] + ': knowledge_type, text, source_segment, meeting_id and meeting_date are equal', diffs.length === 0, JSON.stringify({ diffs, mp, cpr }));
    }
  });

  // ---- C7 ----------------------------------------------------------------------------------------------------
  await leg('C7', async () => {
    const before = counts(room.roomDir);
    const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
    const server = makeFakeServer('claude-ai');
    toolRouter.registerRouterTools(server, path.join(iso.home, 'boot-c7'), ROOT, { compact: '' }, 'desktop');
    const ex = { sessionId: 'sess-mcp-c7' };
    await server.tools.room_bind({ room: room.slug }, ex);
    const t = rawText(await server.tools.meeting({ command: 'file-meeting', knowledge_type: 'fact', claim_text: TEXTS[0], meeting_id: 'mtg-cli-a', segment: 9 }, ex));
    check('C7 the MCP re-file links to meetings/mtg-cli-a/transcript', t.indexOf('Provenance: SOURCED_FROM meetings/mtg-cli-a/transcript') !== -1, t.slice(0, 400));
    const after = counts(room.roomDir);
    check('C7 the claim node count does not grow', after.claims === before.claims, JSON.stringify({ before, after }));
    check('C7 one claim node for mtg-cli-a#t0009', claimRowsForSegment(room.roomDir, KEYS[0]).length === 1);
  });

  // ---- C8 ----------------------------------------------------------------------------------------------------
  await leg('C8', async () => {
    const cases = [
      ['meeting_artifact_not_found', { meeting_id: 'mtg-cli-none', claims: [{ segment: 1, knowledge_type: 'fact', text: 'c8 none.' }] }, null],
      ['claim_index_required', { meeting_id: 'mtg-cli-a', claims: [{ segment: 4, claim_index: 0, knowledge_type: 'fact', text: 'c8 a.' }, { segment: 4, knowledge_type: 'fact', text: 'c8 b.' }] }, 1],
      ['claim_key_duplicate', { meeting_id: 'mtg-cli-a', claims: [{ segment: 5, claim_index: 0, knowledge_type: 'fact', text: 'c8 c.' }, { segment: 5, claim_index: 0, knowledge_type: 'fact', text: 'c8 d.' }] }, 1],
      ['invalid_claim', { meeting_id: 'mtg-cli-a', claims: [{ segment: 6, knowledge_type: 'fact', text: 'c8 e.' }, { segment: 7, knowledge_type: 'not_a_type', text: 'c8 f.' }] }, 1],
    ];
    for (const [reason, doc, idx] of cases) {
      const before = counts(room.roomDir);
      const r = fileClaims(room.roomDir, doc);
      check('C8 ' + reason + ': exit 1 with that reason', r.status === 1 && !!r.json && r.json.ok === false && r.json.reason === reason, brief(r));
      if (idx !== null) check('C8 ' + reason + ': names claim index ' + idx, !!r.json && r.json.index === idx, brief(r));
      const after = counts(room.roomDir);
      check('C8 ' + reason + ': zero rows written', after.nodes === before.nodes && after.edges === before.edges, JSON.stringify({ before, after }));
    }
  });

  // ---- C9 ----------------------------------------------------------------------------------------------------
  await leg('C9', async () => {
    const mf = require(path.join(ROOT, 'lib', 'core', 'meeting-filing.cjs'));
    check('C9 meeting-filing.cjs exports fileMeetingTranscript and writeMeetingClaims',
      typeof mf.fileMeetingTranscript === 'function' && typeof mf.writeMeetingClaims === 'function');
    const batch = [
      { segment: 11, knowledge_type: 'fact', text: 'c9 one.' },
      { segment: 12, knowledge_type: 'fact', text: 'c9 two.' },
      { segment: 13, knowledge_type: 'fact', text: 'c9 three.' },
    ];
    const before = counts(room.roomDir);
    const r = mf.writeMeetingClaims(room.roomDir, { meetingId: 'mtg-cli-a', sessionId: 'sess-c9', claims: batch }, { _faultAfterClaims: 2 });
    check('C9 a forced fault after 2 of 3 claims returns ok false', !!r && r.ok === false, JSON.stringify(r));
    const after = counts(room.roomDir);
    check('C9 the forced fault leaves zero new rows', after.nodes === before.nodes && after.edges === before.edges, JSON.stringify({ before, after }));
    const free = withDb(room.roomDir, (db) => {
      try { db.exec('BEGIN IMMEDIATE'); db.exec('ROLLBACK'); return true; } catch (_e) { return false; }
    });
    check('C9 no transaction stays open after the fault (a second handle takes the write lock)', free === true);

    const holder = navigation.openRoomDbForCaller(room.roomDir);
    let busy = null;
    try {
      holder.exec('BEGIN IMMEDIATE');
      busy = mf.writeMeetingClaims(room.roomDir, { meetingId: 'mtg-cli-a', sessionId: 'sess-c9', claims: batch }, { _busyMs: 50 });
    } finally {
      try { holder.exec('ROLLBACK'); } catch (_e) { /* nothing open */ }
      navigation.closeRoomDbForCaller(holder);
    }
    check('C9 a held write lock gives room_db_busy, retryable true', !!busy && busy.ok === false && busy.reason === 'room_db_busy' && busy.retryable === true, JSON.stringify(busy));
    const after2 = counts(room.roomDir);
    check('C9 the busy case writes zero rows', after2.nodes === before.nodes && after2.edges === before.edges, JSON.stringify({ before, after2 }));
  });

  // ---- C10, C11 ----------------------------------------------------------------------------------------------
  const HOUSE = '(?:\\$\\{CLAUDE_PLUGIN_ROOT\\}|\\$\\{MINDRIAN_OS_ROOT:-\\$\\{CLAUDE_PLUGIN_ROOT:\\?[^}]*\\}\\})';
  const FT_LINE = new RegExp('node "' + HOUSE + '/scripts/mindrian-tools\\.cjs" meeting file-transcript "\\$ROOM_DIR" --meeting-file "<dir>/meeting\\.json" --transcript-file "<dir>/transcript\\.md"');
  const CL_LINE = new RegExp('node "' + HOUSE + '/scripts/mindrian-tools\\.cjs" meeting claims "\\$ROOM_DIR" --claims-file "<dir>/claims\\.json"');
  const IDX_LINE = new RegExp('node "' + HOUSE + '/scripts/mindrian-tools\\.cjs" cascade .*--index-only');
  function textLegs(text, label) {
    const s1c = text.indexOf('### Step 1c');
    const s2 = text.indexOf('## Step 2:');
    const step1c = (s1c !== -1 && s2 > s1c) ? text.slice(s1c, s2) : '';
    check('C10 ' + label + ': Step 1c carries the answer into the when field of meeting.json, no process.env.WHEN_ANSWER',
      step1c.length > 0 && step1c.indexOf('meeting.json') !== -1 && step1c.indexOf('process.env.WHEN_ANSWER') === -1, step1c.slice(0, 200));
    const b = text.indexOf('## Step 2b');
    const e = text.indexOf('### Transcript size probe');
    const region = (b !== -1 && e > b) ? text.slice(b, e) : '';
    check('C10 ' + label + ': Step 2b names meeting file-transcript in the house plugin-root form with both file flags', FT_LINE.test(region));
    const want = ['requireValidAt', 'has_event_date', 'valid_at', 'exit 3', 'non-zero exit', 'stop', 'mktemp -d', 'structural room folder', 'graphIndex.status', 'Write tool'];
    const missing = want.filter((w) => region.indexOf(w) === -1);
    check('C10 ' + label + ': Step 2b names the gate, the flag, the stop rule, the private folder, the structural folder line and the cascade status rule',
      region.length > 0 && missing.length === 0, JSON.stringify(missing));
    const idxLines = region.split('\n').filter((l) => IDX_LINE.test(l));
    check('C10 ' + label + ': Step 2b keeps exactly one index-only cascade line in the house form', idxLines.length === 1, JSON.stringify(idxLines));
    check('C10 ' + label + ': Step 2b holds no require(\'./ and no node -e',
      region.length > 0 && region.indexOf("require('./") === -1 && region.indexOf('node -e') === -1);
    check('C10 ' + label + ': Step 2b uses $ROOM_DIR as the only room root name (no room/meetings/)',
      region.length > 0 && region.indexOf('room/meetings/') === -1 && region.indexOf('$ROOM_DIR') !== -1);
    check('C10 ' + label + ': Step 2b holds no Claimify', region.length > 0 && region.indexOf('Claimify') === -1);

    const s3b = text.indexOf('### Step 3b');
    const s4 = text.indexOf('## Step 4');
    const step3b = (s3b !== -1 && s4 > s3b) ? text.slice(s3b, s4) : '';
    const pStart = text.indexOf('5. **Call `navigation.writeClaimNode(db, params)`');
    const pEnd = pStart === -1 ? -1 : text.indexOf('6. **Render', pStart);
    const block = (pStart !== -1 && pEnd !== -1) ? text.slice(pStart, pEnd) : '';
    check('C10 ' + label + ': Step 3b sub-step 5 names meeting claims with --claims-file in the house form', CL_LINE.test(block));
    const wantB = ['claim_index', 'lone claim', 'from 0', 'all or none', 'any session', 'meeting node valid_at', 'node script'];
    const missingB = wantB.filter((w) => block.indexOf(w) === -1);
    check('C10 ' + label + ': sub-step 5 states the claim_index rule, the all-or-none unit, the any-session re-file and the date default',
      block.length > 0 && missingB.length === 0, JSON.stringify(missingB));
    check('C10 ' + label + ': Step 3b no longer states the same-session upsert rule', step3b.length > 0 && step3b.indexOf('same session') === -1);
    check('C10 ' + label + ': writeClaimNode appears 5 times with 1 literal call site (test-347 pin)',
      count(text, 'writeClaimNode') === 5 && count(text, 'navigation.writeClaimNode(db, params)') === 1,
      JSON.stringify({ all: count(text, 'writeClaimNode'), site: count(text, 'navigation.writeClaimNode(db, params)') }));
    check('C11 ' + label + ': no require(\'./lib/ anywhere in the file', count(text, "require('./lib/") === 0, String(count(text, "require('./lib/")));
  }
  await leg('C10', async () => {
    textLegs(fs.readFileSync(COMMAND, 'utf8'), 'commands/file-meeting.md');
    textLegs(fs.readFileSync(MIRROR, 'utf8'), 'skills/file-meeting/SKILL.md');
  });

  check('dash guard: no em or en dash in this test file', H.dashGuard([__filename]).length === 0);
}

main()
  .catch((e) => { failed += 1; console.log('FAIL: unexpected error :: ' + ((e && e.stack) || e)); })
  .finally(() => {
    restoreEnv();
    try { iso.cleanup(); } catch (_e) { /* best effort */ }
    console.log('\n' + passed + ' passed, ' + failed + ' failed');
    process.exit(failed === 0 ? 0 : 1);
  });
