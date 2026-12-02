#!/usr/bin/env node
'use strict';
// Claim-writer integrity, item 4 (fix/claim-writer-integrity, 2026-12-02).
//
// The MCP `meeting` tool's file-meeting branch passed the whole `context`
// (often the full transcript) as sourceSegment. Two claims filed with the same
// context in one session got the same node id, and the second overwrote the
// first. This test pins the fix: the segment key is per claim, built from
// meeting_id and a turn (segment) number, the speaker and the meeting date are
// written, and the meeting date reaches nodes.valid_from.
//
// Hermetic: a mkdtemp room, MINDRIAN_ROOMS_HOME pinned to a fresh scratch dir
// (the test-276-meeting-gate-wiring.cjs precedent). No network. No em-dashes.

process.env.MINDRIAN_MCP_FIRST = 'all';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-claim-writer-meeting-key.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const REPO_ROOT = path.resolve(__dirname, '..');
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mindrian-claimfix-roomshome-'));
delete process.env.CLAUDE_ACTIVE_ROOM;

const { registerRouterTools } = require(path.join(REPO_ROOT, 'lib', 'mcp', 'tool-router.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO_ROOT, 'lib', 'core', 'room-db.cjs'));

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) {
    passed += 1;
    process.stdout.write('  ok - ' + label + '\n');
  } else {
    failed += 1;
    process.stdout.write('  FAIL - ' + label + '\n');
    if (detail) process.stdout.write('    ' + String(detail) + '\n');
  }
}

function readClaims(dbPath) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(dbPath);
  try {
    return db.prepare(
      "SELECT id, properties, source_path, valid_from, valid_to, invalidated_at, review_status, confirmed_by " +
      "FROM nodes WHERE type = 'claim' ORDER BY created_at, rowid"
    ).all();
  } finally {
    db.close();
  }
}

async function run() {
  process.stdout.write('test-claim-writer-meeting-key\n');
  const roomDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mindrian-claimfix-meeting-'));
  closeRoomDb(openRoomDb(roomDir));
  const dbPath = path.join(roomDir, '.mindrian', 'room.db');

  const captured = new Map();
  const stubServer = {
    tool: (name, description, schema, handler) => captured.set(name, { schema, handler }),
    registerTool: (name, config, handler) => captured.set(name, { schema: (config || {}).inputSchema, handler }),
  };
  registerRouterTools(stubServer, roomDir, REPO_ROOT, { full: '' }, 'cli');
  const meeting = captured.get('meeting');
  check('meeting tool registered', !!meeting);
  if (!meeting) process.exit(1);

  const SESSION = 'test-session-claimfix-meeting-key';
  const TRANSCRIPT = 'Dana: We closed three pilots.\nEli: Churn is under two percent.';
  const MEETING_DATE = '2026-11-30';

  // Schema accepts the new fields.
  const parsed = meeting.schema && typeof meeting.schema.safeParse === 'function'
    ? meeting.schema.safeParse({
      command: 'file-meeting', knowledge_type: 'fact', claim_text: 'x',
      meeting_id: 'mtg-1', segment: 1, claim_index: 2, speaker: 'Dana', meeting_date: MEETING_DATE,
    })
    : { success: false, error: 'no zod schema' };
  // zod strips unknown keys, so success alone proves nothing: read the keys back.
  const kept = parsed.success === true && parsed.data
    && parsed.data.meeting_id === 'mtg-1' && parsed.data.segment === 1
    && parsed.data.claim_index === 2
    && parsed.data.speaker === 'Dana' && parsed.data.meeting_date === MEETING_DATE;
  check('input schema accepts meeting_id, segment, claim_index, speaker, meeting_date', kept,
    parsed.success ? '' : JSON.stringify(parsed.error && parsed.error.issues ? parsed.error.issues : parsed.error).slice(0, 300));

  // Two claims, same context (the transcript), different turns.
  await meeting.handler({
    command: 'file-meeting', knowledge_type: 'fact', claim_text: 'We closed three pilots.',
    context: TRANSCRIPT, meeting_id: 'mtg-1', segment: 0, speaker: 'Dana', meeting_date: MEETING_DATE,
  }, { sessionId: SESSION });
  await meeting.handler({
    command: 'file-meeting', knowledge_type: 'fact', claim_text: 'Churn is under two percent.',
    context: TRANSCRIPT, meeting_id: 'mtg-1', segment: 1, speaker: 'Eli', meeting_date: MEETING_DATE,
  }, { sessionId: SESSION });

  let rows = readClaims(dbPath);
  check('two claims with the same context make two claim nodes', rows.length === 2, 'rows=' + rows.length);
  const props = rows.map((r) => JSON.parse(r.properties));
  const segs = props.map((p) => p.source_segment).sort();
  check('segment keys are <meeting_id>#t<NNNN>', JSON.stringify(segs) === JSON.stringify(['mtg-1#t0000', 'mtg-1#t0001']),
    'segments=' + JSON.stringify(segs));
  check('the transcript is not stored as the segment', props.every((p) => String(p.source_segment).indexOf('Dana:') === -1));
  const speakers = props.map((p) => p.source_speaker).sort();
  check('speaker is written', JSON.stringify(speakers) === JSON.stringify(['Dana', 'Eli']), 'speakers=' + JSON.stringify(speakers));
  check('meeting date is written to properties.meeting_date', props.every((p) => p.meeting_date === MEETING_DATE),
    'meeting_date=' + JSON.stringify(props.map((p) => p.meeting_date)));
  check('meeting_id is written to properties.meeting_id', props.every((p) => p.meeting_id === 'mtg-1'));
  const expectMs = Date.parse(MEETING_DATE);
  check('meeting date reaches nodes.valid_from', rows.every((r) => r.valid_from === expectMs),
    'valid_from=' + JSON.stringify(rows.map((r) => r.valid_from)) + ' expected=' + expectMs);

  // Two claims in ONE turn (turn 2): claim_index separates them.
  await meeting.handler({
    command: 'file-meeting', knowledge_type: 'fact', claim_text: 'Turn two, first claim.',
    context: TRANSCRIPT, meeting_id: 'mtg-1', segment: 2, claim_index: 0, speaker: 'Dana', meeting_date: MEETING_DATE,
  }, { sessionId: SESSION });
  await meeting.handler({
    command: 'file-meeting', knowledge_type: 'fact', claim_text: 'Turn two, second claim.',
    context: TRANSCRIPT, meeting_id: 'mtg-1', segment: 2, claim_index: 1, speaker: 'Dana', meeting_date: MEETING_DATE,
  }, { sessionId: SESSION });
  rows = readClaims(dbPath);
  check('two claims in one turn make two nodes', rows.length === 4, 'rows=' + rows.length);
  const turn2 = rows.map((r) => JSON.parse(r.properties).source_segment).filter((x) => String(x).indexOf('#t0002') !== -1).sort();
  check('segment keys carry #c<NN> for a claim inside a turn',
    JSON.stringify(turn2) === JSON.stringify(['mtg-1#t0002#c00', 'mtg-1#t0002#c01']), 'turn2=' + JSON.stringify(turn2));

  // Two claims with the same context and NO meeting_id: keyed per claim text, not the context.
  await meeting.handler({ command: 'file-meeting', knowledge_type: 'fact', claim_text: 'Claim alpha.', context: TRANSCRIPT }, { sessionId: SESSION });
  await meeting.handler({ command: 'file-meeting', knowledge_type: 'fact', claim_text: 'Claim beta.', context: TRANSCRIPT }, { sessionId: SESSION });
  rows = readClaims(dbPath);
  check('without meeting_id, two claims with one context still make two nodes', rows.length === 6, 'rows=' + rows.length);

  // A confirmed claim re-filed with changed text: the old node keeps its text and
  // status, the new text is a new proposed node, and the response says so.
  const turn0 = rows.find((r) => JSON.parse(r.properties).source_segment === 'mtg-1#t0000');
  {
    const { DatabaseSync } = require('node:sqlite');
    const cdb = new DatabaseSync(dbPath);
    try {
      cdb.prepare("UPDATE nodes SET review_status = 'confirmed', confirmed_by = 'user', confirmed_at = ? WHERE id = ?")
        .run(Date.now(), turn0.id);
    } finally {
      cdb.close();
    }
  }
  const refile = await meeting.handler({
    command: 'file-meeting', knowledge_type: 'fact', claim_text: 'We closed four pilots.',
    context: TRANSCRIPT, meeting_id: 'mtg-1', segment: 0, speaker: 'Dana', meeting_date: MEETING_DATE,
  }, { sessionId: SESSION });
  const refileText = refile && refile.content && refile.content[0] ? String(refile.content[0].text) : '';
  rows = readClaims(dbPath);
  check('a changed re-file of a confirmed claim adds one node', rows.length === 7, 'rows=' + rows.length);
  const oldRow = rows.find((r) => r.id === turn0.id);
  check('the confirmed node keeps its text and status',
    JSON.parse(oldRow.properties).text === 'We closed three pilots.' && oldRow.review_status === 'confirmed' && oldRow.confirmed_by === 'user',
    JSON.stringify(oldRow).slice(0, 300));
  check('the confirmed node is closed in time', oldRow.valid_to !== null && oldRow.invalidated_at !== null);
  const newRows = rows.filter((r) => JSON.parse(r.properties).text === 'We closed four pilots.');
  check('the new text is one proposed node', newRows.length === 1 && newRows[0].review_status === 'proposed',
    JSON.stringify(newRows).slice(0, 300));
  check('the response names the old node and the word version',
    refileText.indexOf(turn0.id) !== -1 && refileText.indexOf('version') !== -1, refileText.slice(0, 400));

  process.stdout.write('\n' + passed + ' passed, ' + failed + ' failed\n');
  process.exit(failed === 0 ? 0 : 1);
}

run().catch((e) => {
  process.stdout.write('FATAL ' + String((e && e.stack) || e) + '\n');
  process.exit(1);
});
