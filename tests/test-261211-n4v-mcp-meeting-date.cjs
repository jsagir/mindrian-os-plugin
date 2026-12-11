#!/usr/bin/env node
'use strict';
// The host zone of this process is set before any Date use, so leg A3 and its control are not vacuous.
process.env.TZ = 'Asia/Jerusalem';
/*
 * Quick 261211-n4v Task 2 (second live-run findings N3 wiring, N4, N1).
 *
 * N3: on the Desktop chat surface a transcript filed by the remedy line alone had no meeting date, and
 * artifact_file still answered ok. N4: the artifact_file receipt said target_found false for a target the same
 * call indexed a moment later. N1: the meeting tool said "The transcript itself was not filed" right after the
 * claim linked to that filed transcript.
 * Owner ruling 2026-12-11 (card "This machine's zone"): a clock time with no zone is read in the zone of the
 * filing machine for new filings (leg A3).
 *
 * Legs:
 *   A1  meetings <YYYY-MM-DD-id>/transcript with no frontmatter: dated from the id, block prepended, id unchanged
 *   A2  the frontmatter meeting_date wins over the id date; a stated offset
 *   A3  a zone-less frontmatter valid_at is read in the host zone and written back as portable ISO
 *   A4  the run 2 case 1 content: only the artifact_id line is added
 *   A5  no date source: meeting_date none with the reason and the remedy; the file bytes equal the input
 *   A6  a dated re-file over the undated node adds the date and keeps valid_from; the reply says so
 *   A7  a CRLF frontmatter: meeting_date none, frontmatter_unreadable
 *   A8  other sections, the basename form and the summary leaf are unchanged
 *   B1  the receipt target_found comes from a read after the index (target_checked after_index)
 *   B2  a failed index says target_checked pending_index
 *   C1  the meeting reply says the claim links to the filed meeting artifact
 *   C2  a meeting claim without meeting_id keeps the old line byte-equal
 *   C3  the meeting_artifact_not_found remedy names meeting_date and carries the call value
 *   C4  provenancePlain without opts names meeting_date and an ISO offset example; the m7q T4 substrings hold
 *   C5  an unsafe meeting_date value is not echoed
 *   C6  every other provenancePlain text is byte-equal to N4V_BASE
 *   D1  the artifact_file and meeting registration config is byte-equal to N4V_BASE (sha256 pin)
 *
 * Harness: node built-ins only, isolated HOME and MINDRIAN_ROOMS_HOME, fixture rooms from birthFixtureRoom,
 * clientInfo claude-ai with MINDRIAN_MCP_FIRST deleted, every handle closed in a finally, properties parsed in JS,
 * exit 77 without node:sqlite. No em or en dashes.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-n4v-mcp-meeting-date.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');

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
function parse(res) {
  const text = rawText(res);
  if (!text) return null;
  const marker = text.indexOf('\n\n## Suggested Next');
  try { return JSON.parse(marker === -1 ? text : text.slice(0, marker)); } catch (_e) { return null; }
}
// The registration config fingerprint: the description, then each input key with its own description, sorted.
function configHash(config) {
  const schema = config && config.inputSchema;
  const shape = schema && schema.shape ? schema.shape : (schema || {});
  const keys = Object.keys(shape).sort().map((k) => [k, (shape[k] && shape[k].description) || null]);
  return crypto.createHash('sha256').update(JSON.stringify({ d: config && config.description, k: keys })).digest('hex');
}

const iso = H.mkIsolatedHome('n4vmcp');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID', 'MINDRIAN_BRAIN_URL']) SAVED[k] = process.env[k];
function restoreEnv() { for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; } }

// D1 pin: measured at N4V_BASE (05af33b90) with this same configHash over the fake server configs.
const D1_PIN = {
  artifact_file: '86e3d1505010cea46e3ef5917695c66abdfe772fbd119e7960315a06e04a106d',
  meeting: '1c50fe3ccc21179f773a4b5e135bca22719d6e4cd524f819e40d3fdd7245ae55',
};

// C6 pins: the provenancePlain texts at N4V_BASE, copied from lib/core/navigation/typed-claim.cjs at that commit.
const BASE_PLAIN = {
  no_source_named: 'No source was named, so this claim has no provenance link. '
    + 'Name one with source_node_id, for example the reasoning_node.node_id of an artifact_file receipt.',
  source_segment_unresolved: 'The source_segment does not name a node in this room graph, so this claim has no provenance link. '
    + 'Name the source with source_node_id.',
  source_ambiguous: 'The source_segment names more than one filed artifact, so no provenance link was written. '
    + 'Name the one source with source_node_id.',
  self_source: 'The named source is this claim itself, so no provenance link was written. '
    + 'Name the node the claim came from.',
  dangling: 'The provenance link is kept, but its source node is not in the room graph yet. '
    + 'The link is whole once that node is filed or indexed.',
};
const CLAIM_ONLY_LINE = 'One claim was written. The transcript itself was not filed; to keep it, file it with artifact_file.';

async function main() {
  const room = H.birthFixtureRoom({ iso, slug: 'n4v-mcp-room', sessionId: 'n4v-birth' });
  check('fixture room born', !!room && room.ok !== false && fs.existsSync(room.roomDir), JSON.stringify(room && room.ok));
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;
  process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';

  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  const typedClaim = require(path.join(ROOT, 'lib', 'core', 'navigation', 'typed-claim.cjs'));
  const graphOps = require(path.join(ROOT, 'lib', 'core', 'graph-ops.cjs'));
  const { computeArtifactId } = require(path.join(ROOT, 'lib', 'core', 'artifact-id.cjs'));
  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const views = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'views.cjs'));
  const claimTool = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'claim.cjs'));

  const server = makeFakeServer('claude-ai');
  toolRouter.registerRouterTools(server, path.join(iso.home, 'boot'), ROOT, { compact: '' }, 'desktop');
  const ctx = { fallbackRoomDir: null, surface: 'desktop' };
  views.register(server, ctx);
  claimTool.register(server, ctx);
  const extra = { sessionId: 'sess-n4v-mcp' };
  const bound = parse(await server.tools.room_bind({ room: room.slug }, extra));
  check('room_bind binds the session', !!bound && bound.ok === true, JSON.stringify(bound));
  const call = async (name, args) => parse(await server.tools[name](args, extra));
  const meetingText = async (args) => rawText(await server.tools.meeting(Object.assign({ command: 'file-meeting', knowledge_type: 'fact' }, args), extra));

  function withDb(dir, fn) {
    const db = navigation.openRoomDbForCaller(dir);
    try { return fn(db); } finally { navigation.closeRoomDbForCaller(db); }
  }
  function nodeRow(id) {
    return withDb(room.roomDir, (db) => db.prepare('SELECT id, valid_from, properties FROM nodes WHERE id = ?').get(id) || null);
  }
  function props(row) {
    try { return row ? JSON.parse(row.properties) : null; } catch (_e) { return null; }
  }
  function fileText(rel) {
    const f = path.join(room.roomDir, rel);
    return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  }
  const today = new Date().toISOString().slice(0, 10);

  // ---- A1, B1 (A1 half) ------------------------------------------------------------------------------------------
  await leg('A1', async () => {
    const r = await call('artifact_file', { section: 'meetings', filename: '2026-12-09-n4v-a/transcript', content: 'Dana: one.\n' });
    const isoD = '2026-12-09T12:00:00.000Z';
    check('A1 ok with meeting_date 2026-12-09T12:00:00.000Z and meeting_date_detail.source meeting_id',
      !!r && r.ok === true && r.meeting_date === isoD && !!r.meeting_date_detail && r.meeting_date_detail.source === 'meeting_id',
      JSON.stringify(r && { ok: r.ok, md: r.meeting_date, d: r.meeting_date_detail }));
    const wantId = computeArtifactId(room.roomDir, '2026-12-09-n4v-a', 'transcript', today);
    check('A1 artifact_id is the id the same call gave before this change', !!r && r.artifact_id === wantId, JSON.stringify({ got: r && r.artifact_id, wantId }));
    const t = fileText(path.join('meetings', '2026-12-09-n4v-a', 'transcript.md')) || '';
    check('A1 the file starts with the frontmatter block (artifact_id first) and ends with the body',
      t.startsWith('---\nartifact_id: ' + wantId + '\nmeeting_id: 2026-12-09-n4v-a\nmeeting_date: ' + isoD + '\nvalid_at: ' + isoD + '\nhas_event_date: true\n---\n\n')
        && t.endsWith('Dana: one.\n'), JSON.stringify(t));
    const row = nodeRow('meetings/2026-12-09-n4v-a/transcript');
    const p = props(row);
    check('A1 the node has has_event_date true, valid_at 12:00Z and valid_from equal to valid_at',
      !!p && p.has_event_date === true && p.valid_at === Date.UTC(2026, 11, 9, 12) && Number(row.valid_from) === p.valid_at, row && JSON.stringify(row));
    const prov = r && r.reasoning_node && r.reasoning_node.provenance;
    check('A1 (B1) reasoning_node.provenance.target_found is true after the index, target_checked after_index',
      !!prov && prov.target_found === true && prov.target_checked === 'after_index', JSON.stringify(prov));
    check('A1 meeting_date_detail.on_node names the node date', !!r && !!r.meeting_date_detail && !!r.meeting_date_detail.on_node
      && r.meeting_date_detail.on_node.valid_at === isoD && r.meeting_date_detail.on_node.valid_from === isoD, JSON.stringify(r && r.meeting_date_detail));
  });

  // ---- A2 --------------------------------------------------------------------------------------------------------
  await leg('A2', async () => {
    const content = '---\nmeeting_date: 2026-12-10 16:30 +02:00\n---\n\nEli: two.\n';
    const r = await call('artifact_file', { section: 'meetings', filename: '2026-12-10-n4v-b/transcript', content });
    const p = props(nodeRow('meetings/2026-12-10-n4v-b/transcript'));
    check('A2 the frontmatter wins over the id: node valid_at 14:30Z', !!p && p.has_event_date === true && p.valid_at === Date.UTC(2026, 11, 10, 14, 30),
      JSON.stringify({ p, r: r && r.meeting_date_detail }));
    check('A2 meeting_date_detail.source frontmatter, time_zone.source stated',
      !!r && !!r.meeting_date_detail && r.meeting_date_detail.source === 'frontmatter' && !!r.meeting_date_detail.time_zone
        && r.meeting_date_detail.time_zone.source === 'stated', JSON.stringify(r && r.meeting_date_detail));
  });

  // ---- A3 --------------------------------------------------------------------------------------------------------
  await leg('A3', async () => {
    check('A3 control: Date.parse reads the zone-less text in Asia/Jerusalem in this process',
      Date.parse('2026-12-09T10:00') === Date.UTC(2026, 11, 9, 8), String(Date.parse('2026-12-09T10:00')));
    const content = '---\nhas_event_date: true\nvalid_at: 2026-12-09T10:00\n---\n\nDana: zone.\n';
    const r = await call('artifact_file', { section: 'meetings', filename: 'n4v-a3/transcript', content });
    const p = props(nodeRow('meetings/n4v-a3/transcript'));
    check('A3 node valid_at is 08:00Z (10:00 in the machine zone, owner ruling 2026-12-11)',
      !!p && p.valid_at === Date.UTC(2026, 11, 9, 8), JSON.stringify(p));
    check('A3 time_zone is assumed Asia/Jerusalem and the note names it',
      !!r && !!r.meeting_date_detail && !!r.meeting_date_detail.time_zone && r.meeting_date_detail.time_zone.source === 'assumed'
        && r.meeting_date_detail.time_zone.zone === 'Asia/Jerusalem' && String(r.meeting_date_detail.time_zone_note).indexOf('Asia/Jerusalem') !== -1,
      JSON.stringify(r && r.meeting_date_detail));
    const t = fileText(path.join('meetings', 'n4v-a3', 'transcript.md')) || '';
    check('A3 the file holds the portable ISO valid_at, so a re-index on another host reads the same instant',
      t.indexOf('\nvalid_at: 2026-12-09T08:00:00.000Z\n') !== -1 && t.indexOf('valid_at: 2026-12-09T10:00\n') === -1, JSON.stringify(t));
  });

  // ---- A4 --------------------------------------------------------------------------------------------------------
  await leg('A4', async () => {
    const isoD = '2026-12-09T10:00:00.000Z';
    const content = '---\nmeeting_id: n4v-a4\nmeeting_date: ' + isoD + '\nvalid_at: ' + isoD + '\nhas_event_date: true\n---\n\nDana: case one.\n';
    const r = await call('artifact_file', { section: 'meetings', filename: 'n4v-a4/transcript', content });
    const t = fileText(path.join('meetings', 'n4v-a4', 'transcript.md')) || '';
    const want = content.replace('---\n', '---\nartifact_id: ' + (r && r.artifact_id) + '\n');
    check('A4 the file is the input plus only the injected artifact_id line', !!r && t === want, JSON.stringify({ t, want }));
    check('A4 meeting_date_detail.stamped false', !!r && !!r.meeting_date_detail && r.meeting_date_detail.stamped === false, JSON.stringify(r && r.meeting_date_detail));
    const p = props(nodeRow('meetings/n4v-a4/transcript'));
    check('A4 the node is dated', !!p && p.has_event_date === true && p.valid_at === Date.parse(isoD), JSON.stringify(p));
  });

  // ---- A5, A6 ----------------------------------------------------------------------------------------------------
  let a5ValidFrom = null;
  await leg('A5', async () => {
    const r = await call('artifact_file', { section: 'meetings', filename: 'n4v-no-date/transcript', content: 'Dana: no date.\n' });
    check('A5 meeting_date none, meeting_date_detail.reason no_date_source',
      !!r && r.ok === true && r.meeting_date === 'none' && !!r.meeting_date_detail && r.meeting_date_detail.reason === 'no_date_source',
      JSON.stringify(r && { md: r.meeting_date, d: r.meeting_date_detail }));
    const plain = (r && r.meeting_date_detail && r.meeting_date_detail.plain) || '';
    check('A5 the plain text names meeting_date and valid_from', plain.indexOf('meeting_date') !== -1 && plain.indexOf('valid_from') !== -1, plain);
    check('A5 the file bytes equal the input', fileText(path.join('meetings', 'n4v-no-date', 'transcript.md')) === 'Dana: no date.\n');
    const row = nodeRow('meetings/n4v-no-date/transcript');
    const p = props(row);
    check('A5 the node has no has_event_date key', !!p && !Object.prototype.hasOwnProperty.call(p, 'has_event_date'), row && row.properties);
    a5ValidFrom = row ? Number(row.valid_from) : null;
  });
  await leg('A6', async () => {
    const content = '---\nmeeting_date: 2026-12-08 09:00 +00:00\n---\n\nDana: no date, now dated.\n';
    const r = await call('artifact_file', { section: 'meetings', filename: 'n4v-no-date/transcript', content });
    const row = nodeRow('meetings/n4v-no-date/transcript');
    const p = props(row);
    check('A6 node properties gain has_event_date true and valid_at 2026-12-08T09:00Z',
      !!p && p.has_event_date === true && p.valid_at === Date.UTC(2026, 11, 8, 9), row && row.properties);
    check('A6 node valid_from equals the A5 value (no rewrite)', !!row && a5ValidFrom !== null && Number(row.valid_from) === a5ValidFrom,
      JSON.stringify({ vf: row && row.valid_from, a5ValidFrom }));
    const onNode = r && r.meeting_date_detail && r.meeting_date_detail.on_node;
    check('A6 meeting_date_detail.on_node.valid_from equals that value',
      !!onNode && a5ValidFrom !== null && onNode.valid_from === new Date(a5ValidFrom).toISOString(), JSON.stringify(onNode));
    const plain = (r && r.meeting_date_detail && r.meeting_date_detail.plain) || '';
    check('A6 the plain text says valid_from stays the first filing time', /valid_from stays/.test(plain) && /first filing time/.test(plain), plain);
  });

  // ---- A7 --------------------------------------------------------------------------------------------------------
  await leg('A7', async () => {
    const content = '---\r\nmeeting_date: 2026-12-09\r\n---\r\n\r\nDana: crlf.\r\n';
    const r = await call('artifact_file', { section: 'meetings', filename: '2026-12-09-n4v-crlf/transcript', content });
    check('A7 meeting_date none with reason frontmatter_unreadable',
      !!r && r.meeting_date === 'none' && !!r.meeting_date_detail && r.meeting_date_detail.reason === 'frontmatter_unreadable', JSON.stringify(r && r.meeting_date_detail));
    check('A7 the plain text names LF line ends', !!r && !!r.meeting_date_detail && /LF/.test(String(r.meeting_date_detail.plain)), JSON.stringify(r && r.meeting_date_detail));
    check('A7 the file bytes equal the input', fileText(path.join('meetings', '2026-12-09-n4v-crlf', 'transcript.md')) === content);
  });

  // ---- A8 --------------------------------------------------------------------------------------------------------
  // The base bytes are measured by the rule of fileArtifact at N4V_BASE: the received content, plus the artifact_id
  // line that injectArtifactId adds after the first line when the content starts with a frontmatter block.
  await leg('A8', async () => {
    const fmContent = '---\ntitle: n4v a8\n---\n\nA note.\n';
    const cases = [
      { section: 'research', filename: 'n4v-r', content: fmContent, rel: path.join('research', 'n4v-r.md') },
      { section: 'meetings', filename: 'talk-n4v', content: fmContent, rel: path.join('meetings', 'talk-n4v.md') },
      { section: 'meetings', filename: '2026-12-09-n4v-c/summary', content: 'Summary line.\n', rel: path.join('meetings', '2026-12-09-n4v-c', 'summary.md') },
    ];
    for (const c of cases) {
      const r = await call('artifact_file', { section: c.section, filename: c.filename, content: c.content });
      check('A8 ' + c.section + ' ' + c.filename + ': no meeting_date and no meeting_date_detail key',
        !!r && r.ok === true && !('meeting_date' in r) && !('meeting_date_detail' in r), JSON.stringify(r && Object.keys(r)));
      const want = c.content.startsWith('---\n') ? c.content.replace('---\n', '---\nartifact_id: ' + (r && r.artifact_id) + '\n') : c.content;
      check('A8 ' + c.section + ' ' + c.filename + ': the file bytes are the N4V_BASE bytes', fileText(c.rel) === want, JSON.stringify({ got: fileText(c.rel), want }));
    }
  });

  // ---- B1, B2 ----------------------------------------------------------------------------------------------------
  await leg('B1', async () => {
    const r = await call('artifact_file', { section: 'problem-definition', filename: 'n4v-b1', content: '---\ntitle: n4v b1\n---\n\nThe labs lose samples.\n' });
    const prov = r && r.reasoning_node && r.reasoning_node.provenance;
    check('B1 provenance target_found true and target_checked after_index',
      !!prov && prov.status === 'linked' && prov.target_found === true && prov.target_checked === 'after_index', JSON.stringify(prov));
    check('B1 the target node row exists', !!prov && nodeRow(prov.target_id) !== null, JSON.stringify(prov));
  });
  await leg('B2', async () => {
    const orig = graphOps.indexArtifact;
    let r;
    graphOps.indexArtifact = async () => { throw new Error('n4v forced index fault'); };
    try {
      r = await call('artifact_file', { section: 'problem-definition', filename: 'n4v-b2', content: '---\ntitle: n4v b2\n---\n\nA second note.\n' });
    } finally {
      graphOps.indexArtifact = orig;
    }
    const prov = r && r.reasoning_node && r.reasoning_node.provenance;
    check('B2 graph_index.ok is false', !!r && !!r.graph_index && r.graph_index.ok === false, JSON.stringify(r && r.graph_index));
    check('B2 provenance target_found false, target_checked pending_index',
      !!prov && prov.target_found === false && prov.target_checked === 'pending_index', JSON.stringify(prov));
  });

  // ---- C1 to C6 --------------------------------------------------------------------------------------------------
  await leg('C1', async () => {
    const t = await meetingText({ claim_text: 'n4v c1 three pilots closed.', meeting_id: '2026-12-09-n4v-a', segment: 1 });
    check('C1 the reply says Provenance: SOURCED_FROM meetings/2026-12-09-n4v-a/transcript (meeting_artifact)',
      t.indexOf('Provenance: SOURCED_FROM meetings/2026-12-09-n4v-a/transcript (meeting_artifact)') !== -1, t.slice(0, 900));
    check('C1 the reply says the claim links to the filed meeting artifact',
      t.indexOf('One claim was written and linked to the filed meeting artifact meetings/2026-12-09-n4v-a/transcript.') !== -1, t.slice(0, 900));
    check('C1 the reply does not say the transcript was not filed', t.indexOf('The transcript itself was not filed') === -1, t.slice(0, 900));
  });
  await leg('C2', async () => {
    const t = await meetingText({ claim_text: 'n4v c2 a claim with no meeting.' });
    check('C2 a claim without meeting_id keeps the old line byte-equal', t.indexOf('\n' + CLAIM_ONLY_LINE + '\n') !== -1, t.slice(0, 900));
  });
  await leg('C3', async () => {
    const t = await meetingText({ claim_text: 'n4v c3 a claim with no transcript.', meeting_id: '2026-12-12-n4v-none', segment: 2, meeting_date: '2026-12-12 09:30 +02:00' });
    check('C3 Provenance: none (meeting_artifact_not_found)', t.indexOf('Provenance: none (meeting_artifact_not_found)') !== -1, t.slice(0, 1200));
    const want = ['artifact_file (section meetings, filename 2026-12-12-n4v-none/transcript)', 'meeting_date', '2026-12-12 09:30 +02:00', 'updates this claim'];
    const missing = want.filter((w) => t.indexOf(w) === -1);
    check('C3 the remedy names the transcript form, meeting_date, the call value and the re-file', missing.length === 0, JSON.stringify(missing) + ' ' + t.slice(0, 1200));
  });
  await leg('C4', async () => {
    const plain = typedClaim.provenancePlain({ status: 'none', reason: 'meeting_artifact_not_found', meeting_id: 'mtg-t' }) || '';
    check('C4 without opts the remedy names meeting_date and an ISO offset example',
      plain.indexOf('meeting_date') !== -1 && plain.indexOf('2026-12-09T10:00:00+02:00') !== -1, plain);
    check('C4 the m7q T4 substrings hold',
      plain.indexOf('artifact_file (section meetings, filename mtg-t/transcript)') !== -1 && plain.indexOf('updates this claim') !== -1
        && plain.indexOf('artifact_file (section meetings') !== -1, plain);
    check('C4 the remedy is one ASCII line', /^[\x20-\x7e]+$/.test(plain), plain);
  });
  await leg('C5', async () => {
    for (const bad of ['2026-12-12\n09:30', '2026-12-12 `x`', '2026-12-12 ' + 'x'.repeat(70)]) {
      const plain = typedClaim.provenancePlain({ status: 'none', reason: 'meeting_artifact_not_found', meeting_id: 'mtg-t' }, { meetingDate: bad }) || '';
      check('C5 an unsafe value is not echoed (' + JSON.stringify(bad.slice(0, 16)) + ')',
        plain.indexOf(bad) === -1 && plain.indexOf('the meeting time in ISO with its offset') !== -1 && /^[\x20-\x7e]+$/.test(plain), plain);
    }
  });
  await leg('C6', async () => {
    for (const reason of ['no_source_named', 'source_segment_unresolved', 'source_ambiguous', 'self_source']) {
      const plain = typedClaim.provenancePlain({ status: 'none', reason, meeting_id: 'mtg-1' });
      check('C6 ' + reason + ' is byte-equal to N4V_BASE', plain === BASE_PLAIN[reason], plain);
    }
    const dangling = typedClaim.provenancePlain({ status: 'linked', edge_type: 'SOURCED_FROM', target_id: 'x', via: 'source_node_id', target_found: false });
    check('C6 the linked dangling text is byte-equal to N4V_BASE', dangling === BASE_PLAIN.dangling, dangling);
  });

  // ---- D1 --------------------------------------------------------------------------------------------------------
  await leg('D1', async () => {
    for (const name of ['artifact_file', 'meeting']) {
      const cfg = server.configs[name];
      const shape = cfg && cfg.inputSchema && cfg.inputSchema.shape ? cfg.inputSchema.shape : {};
      check('D1 the ' + name + ' input schema keys were captured (not vacuous)', Object.keys(shape).length >= 6, JSON.stringify(Object.keys(shape)));
      const h = configHash(cfg);
      check('D1 the ' + name + ' registration config is byte-equal to N4V_BASE', h === D1_PIN[name], name + ' ' + h);
    }
  });

  check('no em or en dash in this test file', H.dashGuard([__filename]).length === 0);
}

main()
  .catch((e) => { failed += 1; console.log('FAIL: unexpected error :: ' + ((e && e.stack) || e)); })
  .finally(() => {
    restoreEnv();
    try { iso.cleanup(); } catch (_e) { /* best effort */ }
    console.log('\n' + passed + ' passed, ' + failed + ' failed');
    process.exit(failed === 0 ? 0 : 1);
  });
