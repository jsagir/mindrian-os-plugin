#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-k2m (handoff item 4, "claims born unconnected", the CLI part).
 *
 * The CLI /mos:file-meeting path names the meeting and files and indexes its
 * transcript at Step 2b, before the first claim, and writes each claim with the
 * same option set the MCP meeting tool passes. So every CLI claim is born with
 * one SOURCED_FROM edge to meetings/<meeting_id>/transcript, the same edge a
 * Desktop claim gets.
 *
 * Legs:
 *   L1  text: a "## Step 2b" heading after "## Step 2" and before "### Transcript
 *       size probe"; its region names meeting_id, requireValidAt, transcript.md,
 *       --index-only and the stop rule
 *   L2  text: the first "Claimify" still follows "Step 1c" and "Transcript size probe"
 *   L3  text: the Step 3b param block carries the meeting tool's options
 *   L4  text: the naming, date gate and transcript blocks occur once, inside Step 2b;
 *       the false "No meeting-specific graph node exists yet" sentence is gone
 *   L5  behaviour: the index-only command makes meetings/mtg-k2m/transcript; three
 *       CLI-shaped claims link to it with the exact 3-key properties
 *   L6  one path: the MCP meeting tool writes the same edge properties
 *   L7  key collision: two meetings in one session with one segment id give two nodes
 *   L8  fail closed input: no transcript node gives provenance none, 0 edges,
 *       and meeting_id kept in properties for the repair
 *   L9  the index-only command on a room with no room.db says room_db_missing and
 *       creates no room.db
 *
 * Node built-ins only. No em or en dashes.
 */
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const util = require('node:util');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-k2m-file-meeting-claim-links.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');
const COMMAND = path.join(ROOT, 'commands', 'file-meeting.md');
const MIRROR = path.join(ROOT, 'skills', 'file-meeting', 'SKILL.md');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + String(detail).slice(0, 600) : '')); }
}
function count(text, needle) {
  let n = 0;
  let at = text.indexOf(needle);
  while (at !== -1) { n += 1; at = text.indexOf(needle, at + needle.length); }
  return n;
}

// ---------------------------------------------------------------------------------------------------------------
// Text legs L1 to L4, on the command and on its generated skill mirror.
// ---------------------------------------------------------------------------------------------------------------
function step2bRegion(text) {
  const start = text.indexOf('## Step 2b');
  const end = text.indexOf('### Transcript size probe');
  if (start === -1 || end === -1 || end < start) return null;
  return { start, end, body: text.slice(start, end) };
}

function textLegs(text, label) {
  const step2 = text.indexOf('## Step 2:');
  const region = step2bRegion(text);
  check('L1 ' + label + ': "## Step 2b" sits after "## Step 2" and before "### Transcript size probe"',
    step2 !== -1 && region !== null && region.start > step2,
    JSON.stringify({ step2, region: region && { start: region.start, end: region.end } }));
  const want = ['meeting_id', 'requireValidAt', 'transcript.md', '--index-only', 'stop'];
  const missing = region ? want.filter((w) => region.body.indexOf(w) === -1) : want;
  check('L1 ' + label + ': the Step 2b region names meeting_id, requireValidAt, transcript.md, --index-only and stop',
    missing.length === 0, JSON.stringify(missing));
  // The mirror carries the portable plugin-root form that build-skill-mirrors.cjs writes.
  check('L1 ' + label + ': Step 2b names the index-only cascade command in the house form',
    !!region && /node "\$\{(CLAUDE_PLUGIN_ROOT\}|MINDRIAN_OS_ROOT:-\$\{CLAUDE_PLUGIN_ROOT:\?[^}]*\}\})\/scripts\/mindrian-tools\.cjs" cascade .*--index-only/.test(region.body));

  const step1c = text.indexOf('Step 1c');
  const probe = text.indexOf('Transcript size probe');
  const claimify = text.indexOf('Claimify');
  check('L2 ' + label + ': the first "Claimify" follows "Step 1c" and "Transcript size probe"',
    step1c !== -1 && probe !== -1 && claimify > step1c && claimify > probe,
    JSON.stringify({ step1c, probe, claimify }));
  check('L2 ' + label + ': Step 2b holds no "Claimify"', !!region && region.body.indexOf('Claimify') === -1);

  const pStart = text.indexOf('5. **Call `navigation.writeClaimNode(db, params)`');
  const pEnd = pStart === -1 ? -1 : text.indexOf('6. **Render', pStart);
  const block = (pStart !== -1 && pEnd !== -1) ? text.slice(pStart, pEnd) : '';
  const wantP = ['meetingId', 'inferSource: true', "provenanceOrigin: 'file_meeting'", 'extraProps', 'meeting_id', 'eventTime', '#t'];
  const missingP = wantP.filter((w) => block.indexOf(w) === -1);
  check('L3 ' + label + ': the Step 3b param block holds the meeting tool options', block.length > 0 && missingP.length === 0,
    JSON.stringify({ found: block.length > 0, missingP }));

  const heads = ['### Infer Meeting Name + Confirm', '### Store Processed Transcript', '### Date+Sync Gate'];
  for (const h of heads) {
    const n = count(text, h);
    const at = text.indexOf(h);
    check('L4 ' + label + ': "' + h + '" occurs once, inside Step 2b',
      n === 1 && !!region && at > region.start && at < region.end, JSON.stringify({ n, at, region: region && [region.start, region.end] }));
  }
  check('L4 ' + label + ': the sentence "No meeting-specific graph node exists yet" is gone',
    text.indexOf('No meeting-specific graph node exists yet') === -1);
}

textLegs(fs.readFileSync(COMMAND, 'utf8'), 'commands/file-meeting.md');
textLegs(fs.readFileSync(MIRROR, 'utf8'), 'skills/file-meeting/SKILL.md');

// ---------------------------------------------------------------------------------------------------------------
// Behaviour legs L5 to L9.
// ---------------------------------------------------------------------------------------------------------------
const SESSION = 'sess-k2m-cli';
const MEETING_DATE = '2026-12-09';

// This option set mirrors the Step 3b param block of commands/file-meeting.md exactly (the options the MCP
// meeting tool passes in lib/mcp/tool-router.cjs). Keep the two in step.
function cliClaimParams(meetingId, segmentId, claimIndex, text) {
  let key = meetingId + '#t' + segmentId;
  if (Number.isInteger(claimIndex)) key += '#c' + String(claimIndex).padStart(2, '0');
  return {
    text: text,
    knowledge_type: 'fact',
    conditions: '',
    counter_conditions: '',
    valid_from: '',
    valid_until: '',
    sourceSpeaker: 'dana',
    sourceSegment: key,
    sessionId: SESSION,
    meetingId: meetingId,
    inferSource: true,
    provenanceOrigin: 'file_meeting',
    eventTime: MEETING_DATE,
    extraProps: { meeting_id: meetingId, meeting_date: MEETING_DATE },
  };
}
const EXPECTED_PROPS = { relation: 'sourced_from', origin: 'file_meeting', via: 'meeting_artifact' };

function makeFakeServer() {
  const tools = {};
  const configs = {};
  return {
    tools,
    configs,
    tool(name, _d, _s, handler) { tools[name] = handler; },
    registerTool(name, config, handler) { tools[name] = handler; configs[name] = config; },
    server: { getClientVersion() { return { name: 'claude-code', version: '2.1.0' }; }, getClientCapabilities() { return {}; } },
  };
}

const iso = H.mkIsolatedHome('k2mlinks');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) SAVED[k] = process.env[k];
function restoreEnv() { for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; } }

function fileTranscript(roomDir, meetingId) {
  const f = path.join(roomDir, 'meetings', meetingId, 'transcript.md');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, '---\ntitle: ' + meetingId + ' transcript\n---\n\nDana: We closed three pilots.\n');
  return f;
}
function indexOnly(roomDir, file) {
  const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'mindrian-tools.cjs'), 'cascade', roomDir, file, '--index-only'],
    { env: iso.env, encoding: 'utf8', timeout: 60000 });
  let json = null;
  try { json = JSON.parse(r.stdout); } catch (_e) { json = null; }
  return { status: r.status, json, stdout: r.stdout || '', stderr: r.stderr || '' };
}

async function main() {
  const SLUG = 'k2m-links-room';
  const room = H.birthFixtureRoom({ iso, slug: SLUG, sessionId: 'k2m-birth' });
  check('fixture room born under the isolated rooms home', room && room.ok !== false && fs.existsSync(room.roomDir));
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;
  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));

  function sourcedFrom(claimId) {
    const db = navigation.openRoomDbReadOnlyForCaller(room.roomDir);
    try {
      return db.prepare("SELECT target, properties FROM edges WHERE source = ? AND type = 'SOURCED_FROM' ORDER BY target").all(claimId);
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }
  function writeClaim(params) {
    const db = navigation.openRoomDbForCaller(room.roomDir);
    try {
      return navigation.writeClaimNode(db, params);
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }
  function propsOf(id) {
    const db = navigation.openRoomDbReadOnlyForCaller(room.roomDir);
    try {
      const row = db.prepare('SELECT properties FROM nodes WHERE id = ?').get(id);
      return row ? JSON.parse(row.properties) : null;
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }

  // ---- L5 ----------------------------------------------------------------------------------------------------
  const idx = indexOnly(room.roomDir, fileTranscript(room.roomDir, 'mtg-k2m'));
  check('L5 the index-only command reports graphIndex.status ok and id meetings/mtg-k2m/transcript',
    idx.status === 0 && !!idx.json && !!idx.json.graphIndex && idx.json.graphIndex.status === 'ok' && idx.json.graphIndex.id === 'meetings/mtg-k2m/transcript',
    JSON.stringify({ status: idx.status, gi: idx.json && idx.json.graphIndex, err: idx.stderr.slice(0, 300) }));
  const l5 = [
    writeClaim(cliClaimParams('mtg-k2m', 's01', 0, 'k2m l5 three pilots closed.')),
    writeClaim(cliClaimParams('mtg-k2m', 's01', 1, 'k2m l5 two pilots renewed.')),
    writeClaim(cliClaimParams('mtg-k2m', 's02', null, 'k2m l5 churn is low.')),
  ];
  const l5ids = l5.map((r) => r && r.node_id);
  check('L5 three CLI-shaped claims are written', l5.every((r) => r && r.ok === true), JSON.stringify(l5));
  check('L5 the three claims have 3 distinct node ids', new Set(l5ids).size === 3, JSON.stringify(l5ids));
  let l5props = null;
  l5.forEach((r, i) => {
    const rows = r && r.node_id ? sourcedFrom(r.node_id) : [];
    const props = rows.length === 1 ? JSON.parse(rows[0].properties) : null;
    if (i === 0) l5props = props;
    check('L5 claim ' + i + ' has exactly 1 SOURCED_FROM row to meetings/mtg-k2m/transcript with the exact 3-key properties',
      rows.length === 1 && rows[0].target === 'meetings/mtg-k2m/transcript' && util.isDeepStrictEqual(props, EXPECTED_PROPS),
      JSON.stringify(rows));
    check('L5 claim ' + i + ' reply says provenance linked, target_found true',
      !!r && !!r.provenance && r.provenance.status === 'linked' && r.provenance.target_found === true && r.provenance.target_id === 'meetings/mtg-k2m/transcript',
      JSON.stringify(r && r.provenance));
  });

  // ---- L6 ----------------------------------------------------------------------------------------------------
  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const server = makeFakeServer();
  toolRouter.registerRouterTools(server, path.join(iso.home, 'boot-fallback'), ROOT, { compact: '' }, 'cli');
  const MCP_SESSION = 'sess-k2m-mcp';
  const boundRes = await server.tools.room_bind({ room: SLUG }, { sessionId: MCP_SESSION });
  const boundText = (boundRes && boundRes.content && boundRes.content[0] && boundRes.content[0].text) || '';
  check('L6 room_bind binds the MCP session to the fixture room', /"ok":\s*true/.test(boundText) && /"effective":\s*true/.test(boundText), boundText.slice(0, 300));
  const l6Text = 'k2m l6 the meeting tool files this claim.';
  await server.tools.meeting({ command: 'file-meeting', context: 'Dana: We closed three pilots.', knowledge_type: 'fact', claim_text: l6Text, meeting_id: 'mtg-k2m', segment: 3 }, { sessionId: MCP_SESSION });
  let l6id = null;
  {
    const db = navigation.openRoomDbReadOnlyForCaller(room.roomDir);
    try {
      const rows = db.prepare("SELECT id, properties FROM nodes WHERE type = 'claim'").all();
      const hit = rows.find((r) => { try { return JSON.parse(r.properties).text === l6Text; } catch (_e) { return false; } });
      l6id = hit ? hit.id : null;
    } finally {
      navigation.closeRoomDbForCaller(db);
    }
  }
  const l6rows = l6id ? sourcedFrom(l6id) : [];
  const l6props = l6rows.length === 1 ? JSON.parse(l6rows[0].properties) : null;
  check('L6 the MCP meeting claim links to meetings/mtg-k2m/transcript',
    l6rows.length === 1 && l6rows[0].target === 'meetings/mtg-k2m/transcript', JSON.stringify({ l6id, l6rows }));
  check('L6 the MCP edge properties deep-equal the CLI edge properties',
    l5props !== null && util.isDeepStrictEqual(l6props, l5props), JSON.stringify({ l5props, l6props }));

  // ---- L7 ----------------------------------------------------------------------------------------------------
  indexOnly(room.roomDir, fileTranscript(room.roomDir, 'mtg-k2m-a'));
  indexOnly(room.roomDir, fileTranscript(room.roomDir, 'mtg-k2m-b'));
  const a = writeClaim(cliClaimParams('mtg-k2m-a', 's01', null, 'k2m l7 meeting a says one thing.'));
  const b = writeClaim(cliClaimParams('mtg-k2m-b', 's01', null, 'k2m l7 meeting b says another thing.'));
  check('L7 two meetings, one session, one segment id: 2 distinct claim nodes',
    !!a && !!b && a.ok === true && b.ok === true && a.node_id !== b.node_id, JSON.stringify({ a, b }));
  const aRows = a && a.node_id ? sourcedFrom(a.node_id) : [];
  const bRows = b && b.node_id ? sourcedFrom(b.node_id) : [];
  check('L7 each claim links to its own meeting transcript',
    aRows.length === 1 && aRows[0].target === 'meetings/mtg-k2m-a/transcript' && bRows.length === 1 && bRows[0].target === 'meetings/mtg-k2m-b/transcript',
    JSON.stringify({ aRows, bRows }));
  check('L7 the old bare segment key would collide (the defect this fixes): CLAIM_NODE_ID(session, s01) is one id',
    navigation.CLAIM_NODE_ID(SESSION, 's01') === navigation.CLAIM_NODE_ID(SESSION, 's01')
      && a.node_id !== navigation.CLAIM_NODE_ID(SESSION, 's01'));

  // ---- L8 ----------------------------------------------------------------------------------------------------
  const none = writeClaim(cliClaimParams('mtg-k2m-none', 's01', null, 'k2m l8 a claim with no transcript node.'));
  check('L8 provenance none, meeting_artifact_not_found, meeting_id mtg-k2m-none',
    !!none && none.ok === true && !!none.provenance && none.provenance.status === 'none'
      && none.provenance.reason === 'meeting_artifact_not_found' && none.provenance.meeting_id === 'mtg-k2m-none',
    JSON.stringify(none));
  const noneRows = none && none.node_id ? sourcedFrom(none.node_id) : null;
  check('L8 0 SOURCED_FROM rows from that claim', Array.isArray(noneRows) && noneRows.length === 0, JSON.stringify(noneRows));
  const noneProps = none && none.node_id ? propsOf(none.node_id) : null;
  check('L8 the claim properties keep meeting_id for the repair', !!noneProps && noneProps.meeting_id === 'mtg-k2m-none', JSON.stringify(noneProps));

  // ---- L9 ----------------------------------------------------------------------------------------------------
  const bare = path.join(iso.home, 'bare-room');
  fs.mkdirSync(path.join(bare, 'meetings', 'mtg-bare'), { recursive: true });
  fs.writeFileSync(path.join(bare, '.room-root'), '');
  const bareFile = path.join(bare, 'meetings', 'mtg-bare', 'transcript.md');
  fs.writeFileSync(bareFile, '---\ntitle: bare\n---\n\nEli: hello.\n');
  const l9 = indexOnly(bare, bareFile);
  check('L9 the index-only command reports room_db_missing',
    (l9.stdout + l9.stderr).indexOf('room_db_missing') !== -1, JSON.stringify({ status: l9.status, out: l9.stdout.slice(0, 300) }));
  check('L9 the folder still has no .mindrian/room.db', !fs.existsSync(path.join(bare, '.mindrian', 'room.db')));

  const dashHits = H.dashGuard([__filename]);
  check('dash guard: no em or en dash in this test', dashHits.length === 0, dashHits.join(','));
}

main().then(() => {
  restoreEnv();
  iso.cleanup();
  console.log('');
  console.log('PASS=' + passed + ' FAIL=' + failed);
  process.exit(failed === 0 ? 0 : 1);
}).catch((e) => {
  restoreEnv();
  try { iso.cleanup(); } catch (_e) { /* best effort */ }
  console.log('FAIL: test crashed :: ' + String((e && e.stack) || e));
  process.exit(1);
});
