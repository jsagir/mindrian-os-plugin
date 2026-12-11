#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-m7q Task 2 (live meeting-run defects D13, D2 node part, D16 text, D17).
 *
 * D13: the CLI links meeting claims to meetings/<id>/transcript, while
 * artifact_file could only write meetings/<id>.md (node meetings/<id>). The
 * fix: artifact_file accepts filename <meeting_id>/transcript in section
 * meetings, so both surfaces write one file and one node per meeting.
 * D2: the meeting date never reached the meeting node. The fix: the indexer
 * copies has_event_date and valid_at from the frontmatter onto the Artifact
 * node and passes valid_from on insert.
 * D16: the protocol text explains the meetings folder anchor answer.
 * D17: the repair lists the room birth claim on its own line.
 *
 * Legs:
 *   T1 artifact_file meetings <id>/transcript writes and indexes the CLI layout; a claim links to it
 *   T2 bad folder forms refuse with invalid_filename and write nothing; other sections keep the basename rule
 *   T3 two meetings on one day with leaf transcript get different artifact ids
 *   T4 the remedy text names filename <id>/transcript; the repair text and the candidates are unchanged
 *   T5 has_event_date and valid_at ride the Artifact node; valid_from equals valid_at; a re-index keeps them
 *   T6 without has_event_date the properties are byte-equal to the base shape; a bad valid_at is left out
 *   T7 the room birth claim is its own class in the plan and the script
 *   T8 the MCP filing protocol explains the meetings folder and the transcript form
 *
 * Harness: node built-ins only, isolated HOME and MINDRIAN_ROOMS_HOME,
 * fixture rooms from birthFixtureRoom, clientInfo claude-ai with
 * MINDRIAN_MCP_FIRST deleted, every handle closed, exit 77 without node:sqlite.
 * No em or en dashes.
 */
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-m7q-meeting-target-and-date.cjs (node:sqlite unavailable)\n');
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
  return {
    tools,
    tool(name, _d, _s, handler) { tools[name] = handler; },
    registerTool(name, _config, handler) { tools[name] = handler; },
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
// Every file under dir except .mindrian, as relative path plus size (the room files a refusal must not touch).
function fileList(dir) {
  const out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === '.mindrian') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) { out.push('D ' + path.relative(dir, p)); walk(p); }
      else if (e.isFile()) out.push('F ' + path.relative(dir, p) + ' ' + fs.statSync(p).size);
    }
  })(dir);
  return out.sort().join('\n');
}

const iso = H.mkIsolatedHome('m7qtarget');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) SAVED[k] = process.env[k];
function restoreEnv() { for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; } }

async function main() {
  const room = H.birthFixtureRoom({ iso, slug: 'm7q-target-room', sessionId: 'm7q-birth' });
  check('fixture room born', !!room && room.ok !== false && fs.existsSync(room.roomDir), JSON.stringify(room && room.ok));
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;

  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  const typedClaim = require(path.join(ROOT, 'lib', 'core', 'navigation', 'typed-claim.cjs'));
  const repair = require(path.join(ROOT, 'lib', 'core', 'claim-provenance-repair.cjs'));
  const graphOps = require(path.join(ROOT, 'lib', 'core', 'graph-ops.cjs'));
  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const views = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'views.cjs'));
  const claimTool = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'claim.cjs'));

  const server = makeFakeServer('claude-ai');
  toolRouter.registerRouterTools(server, path.join(iso.home, 'boot'), ROOT, { compact: '' }, 'desktop');
  const ctx = { fallbackRoomDir: null, surface: 'desktop' };
  views.register(server, ctx);
  claimTool.register(server, ctx);
  const extra = { sessionId: 'sess-m7q-target' };
  const bound = parse(await server.tools.room_bind({ room: room.slug }, extra));
  check('room_bind binds the session', !!bound && bound.ok === true, JSON.stringify(bound));
  const call = async (name, args) => parse(await server.tools[name](args, extra));

  function withDb(dir, fn) {
    const db = navigation.openRoomDbForCaller(dir);
    try { return fn(db); } finally { navigation.closeRoomDbForCaller(db); }
  }
  function nodeRow(dir, id) {
    return withDb(dir, (db) => db.prepare('SELECT * FROM nodes WHERE id = ?').get(id));
  }
  function counts(dir) {
    return withDb(dir, (db) => ({
      nodes: db.prepare('SELECT COUNT(*) AS n FROM nodes').get().n,
      edges: db.prepare('SELECT COUNT(*) AS n FROM edges').get().n,
    }));
  }

  // ---- T1 -------------------------------------------------------------------------------------------------------
  await leg('T1', async () => {
    const r = await call('artifact_file', { section: 'meetings', filename: 'mtg-t/transcript', content: '---\ntitle: mtg-t transcript\nmeeting_id: mtg-t\n---\n\nDana: we closed three pilots.\n' });
    check('T1 artifact_file meetings mtg-t/transcript: ok, file meetings/mtg-t/transcript.md',
      !!r && r.ok === true && r.file_path === path.join('meetings', 'mtg-t', 'transcript.md') && fs.existsSync(path.join(room.roomDir, 'meetings', 'mtg-t', 'transcript.md')),
      JSON.stringify(r && { ok: r.ok, reason: r.reason, file_path: r.file_path }));
    check('T1 graph_index.node_id is meetings/mtg-t/transcript', !!r && !!r.graph_index && r.graph_index.node_id === 'meetings/mtg-t/transcript', JSON.stringify(r && r.graph_index));
    const t = rawText(await server.tools.meeting({ command: 'file-meeting', knowledge_type: 'fact', claim_text: 't1 three pilots closed.', meeting_id: 'mtg-t', segment: 1 }, extra));
    check('T1 a meeting claim for mtg-t links SOURCED_FROM meetings/mtg-t/transcript', t.indexOf('Provenance: SOURCED_FROM meetings/mtg-t/transcript (meeting_artifact)') !== -1, t.slice(0, 700));
  });

  // ---- T2 -------------------------------------------------------------------------------------------------------
  await leg('T2', async () => {
    const bad = ['../x/transcript', 'a/b/transcript', '.x/transcript', 'x/../transcript', 'x\\transcript', 'mtg-z/', 'mtg-z/..'];
    for (const fn of bad) {
      const before = { files: fileList(room.roomDir), c: counts(room.roomDir) };
      const r = await call('artifact_file', { section: 'meetings', filename: fn, content: '---\ntitle: bad\n---\n\nbad.\n' });
      const after = { files: fileList(room.roomDir), c: counts(room.roomDir) };
      check('T2 meetings filename ' + JSON.stringify(fn) + ' refuses with invalid_filename', !!r && r.ok === false && r.reason === 'invalid_filename', JSON.stringify(r));
      check('T2 meetings filename ' + JSON.stringify(fn) + ' writes no file, no event and no node',
        before.files === after.files && before.c.nodes === after.c.nodes && before.c.edges === after.c.edges, JSON.stringify({ b: before.c, a: after.c }));
    }
    const res = await call('artifact_file', { section: 'research', filename: 'a/b', content: '---\ntitle: research b\n---\n\nA research note.\n' });
    check('T2 section research with filename a/b keeps the basename rule (research/b.md)',
      !!res && res.ok === true && res.file_path === path.join('research', 'b.md'), JSON.stringify(res && { ok: res.ok, reason: res.reason, file_path: res.file_path }));
  });

  // ---- T3 -------------------------------------------------------------------------------------------------------
  await leg('T3', async () => {
    const a = await call('artifact_file', { section: 'meetings', filename: 'mtg-d1/transcript', content: 'Dana: one.\n' });
    const b = await call('artifact_file', { section: 'meetings', filename: 'mtg-d2/transcript', content: 'Eli: two.\n' });
    check('T3 two meetings with leaf transcript and no frontmatter get different artifact ids',
      !!a && !!b && a.ok === true && b.ok === true && typeof a.artifact_id === 'string' && a.artifact_id !== b.artifact_id,
      JSON.stringify({ a: a && [a.ok, a.reason, a.artifact_id, a.file_path], b: b && [b.ok, b.reason, b.artifact_id, b.file_path] }));
  });

  // ---- T4 -------------------------------------------------------------------------------------------------------
  await leg('T4', async () => {
    const plain = typedClaim.provenancePlain({ status: 'none', reason: 'meeting_artifact_not_found', meeting_id: 'mtg-t' }) || '';
    check('T4 the remedy names artifact_file (section meetings, filename mtg-t/transcript)', plain.indexOf('artifact_file (section meetings, filename mtg-t/transcript)') !== -1, plain);
    check('T4 the remedy says the re-file updates this claim', plain.indexOf('updates this claim') !== -1, plain);
    check('T4 the j90 pin substring is kept', plain.indexOf('artifact_file (section meetings') !== -1, plain);
    const rt = repair.reasonText('meeting_artifact_not_found', { meeting_id: 'mtg-t' });
    check('T4 the repair reasonText still names meetings/mtg-t/transcript.md', rt.indexOf('meetings/mtg-t/transcript.md') !== -1, rt);
    const cand = navigation.meetingArtifactCandidates ? navigation.meetingArtifactCandidates('m') : typedClaim.meetingArtifactCandidates('m');
    check('T4 the meeting artifact candidates keep their order',
      JSON.stringify(cand) === JSON.stringify(['meetings/m/transcript', 'meetings/m', 'meetings/m/summary']), JSON.stringify(cand));
  });

  // ---- T5 -------------------------------------------------------------------------------------------------------
  await leg('T5', async () => {
    const iso1 = '2026-12-09T10:00:00.000Z';
    const ms1 = Date.parse(iso1);
    const dir = path.join(room.roomDir, 'meetings', 'mtg-e');
    fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, 'transcript.md');
    fs.writeFileSync(f, '---\nmeeting_id: mtg-e\nmeeting_date: 2026-12-09\nvalid_at: ' + iso1 + '\nhas_event_date: true\n---\n\nDana: dated.\n');
    await graphOps.indexArtifact(room.roomDir, f, { mustExist: true });
    const row = nodeRow(room.roomDir, 'meetings/mtg-e/transcript');
    const p = row ? JSON.parse(row.properties) : {};
    check('T5 ISO valid_at: has_event_date true and valid_at epoch ms on the Artifact node', !!row && p.has_event_date === true && p.valid_at === ms1, row && row.properties);
    check('T5 ISO valid_at: nodes.valid_from equals valid_at', !!row && row.valid_from === ms1, row && row.valid_from);

    // An epoch-ms valid_at string gives the same.
    const ms2 = 1796811200000;
    const dir2 = path.join(room.roomDir, 'meetings', 'mtg-e2');
    fs.mkdirSync(dir2, { recursive: true });
    const f2 = path.join(dir2, 'transcript.md');
    fs.writeFileSync(f2, '---\nmeeting_id: mtg-e2\nvalid_at: ' + ms2 + '\nhas_event_date: true\n---\n\nEli: epoch.\n');
    await graphOps.indexArtifact(room.roomDir, f2, { mustExist: true });
    const row2 = nodeRow(room.roomDir, 'meetings/mtg-e2/transcript');
    const p2 = row2 ? JSON.parse(row2.properties) : {};
    check('T5 epoch-ms valid_at: valid_at and valid_from equal the ms value', !!row2 && p2.has_event_date === true && p2.valid_at === ms2 && row2.valid_from === ms2, row2 && JSON.stringify({ p: row2.properties, vf: row2.valid_from }));

    // Edit the body and index again: both properties and valid_from are kept.
    fs.writeFileSync(f, '---\nmeeting_id: mtg-e\nmeeting_date: 2026-12-09\nvalid_at: ' + iso1 + '\nhas_event_date: true\n---\n\nDana: dated, edited.\n');
    await graphOps.indexArtifact(room.roomDir, f, { mustExist: true });
    const row3 = nodeRow(room.roomDir, 'meetings/mtg-e/transcript');
    const p3 = row3 ? JSON.parse(row3.properties) : {};
    check('T5 a re-index after a body edit keeps has_event_date, valid_at and valid_from',
      !!row3 && p3.has_event_date === true && p3.valid_at === ms1 && row3.valid_from === ms1 && p3.content_hash !== p.content_hash,
      row3 && JSON.stringify({ p: row3.properties, vf: row3.valid_from }));
  });

  // ---- T6 -------------------------------------------------------------------------------------------------------
  await leg('T6', async () => {
    const dir = path.join(room.roomDir, 'meetings', 'mtg-f');
    fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, 'transcript.md');
    fs.writeFileSync(f, '---\nmeeting_id: mtg-f\nvalid_at: 2026-12-09T10:00:00.000Z\n---\n\nDana: no flag.\n');
    const t0 = Date.now();
    await graphOps.indexArtifact(room.roomDir, f, { mustExist: true });
    const t1 = Date.now();
    const row = nodeRow(room.roomDir, 'meetings/mtg-f/transcript');
    const p = row ? JSON.parse(row.properties) : {};
    const want = JSON.stringify({ title: p.title, section: p.section, methodology: p.methodology, created: p.created, content_hash: p.content_hash, epistemic_type: 'observation' });
    check('T6 without has_event_date the properties string is byte-equal to the base shape', !!row && row.properties === want, row && row.properties);
    check('T6 without has_event_date valid_from is the filing time', !!row && row.valid_from >= t0 && row.valid_from <= t1, row && row.valid_from);

    for (const v of ['', 'valid_at: not-a-date\n']) {
      const id = v ? 'mtg-g-bad' : 'mtg-g-none';
      const d = path.join(room.roomDir, 'meetings', id);
      fs.mkdirSync(d, { recursive: true });
      const g = path.join(d, 'transcript.md');
      fs.writeFileSync(g, '---\nmeeting_id: ' + id + '\n' + v + 'has_event_date: true\n---\n\nDana: flag only.\n');
      await graphOps.indexArtifact(room.roomDir, g, { mustExist: true });
      const r = nodeRow(room.roomDir, 'meetings/' + id + '/transcript');
      const q = r ? JSON.parse(r.properties) : {};
      check('T6 has_event_date true with ' + (v ? 'a bad' : 'no') + ' valid_at: has_event_date true, no valid_at key',
        !!r && q.has_event_date === true && !Object.prototype.hasOwnProperty.call(q, 'valid_at'), r && r.properties);
    }
  });

  // ---- T7 -------------------------------------------------------------------------------------------------------
  await leg('T7', async () => {
    const birthRoom = H.birthFixtureRoom({ iso, slug: 'm7q-birth-only', sessionId: 'm7q-birth' });
    delete process.env.MINDRIAN_MCP_FIRST;
    const plan = withDb(birthRoom.roomDir, (db) => repair.planRoomRepair(db, birthRoom.roomDir));
    const birthIds = withDb(birthRoom.roomDir, (db) => db.prepare("SELECT id, properties FROM nodes WHERE type = 'claim'").all()
      .filter((r) => { try { return String(JSON.parse(r.properties).source_segment).indexOf('birth:venture:') === 0; } catch (_e) { return false; } })
      .map((r) => r.id));
    check('T7 the fixture room holds one birth claim', birthIds.length === 1, JSON.stringify(birthIds));
    check('T7 the plan lists the birth claim in room_birth',
      !!plan && plan.ok === true && Array.isArray(plan.room_birth) && plan.room_birth.length === 1 && plan.room_birth[0].claim_id === birthIds[0],
      JSON.stringify(plan && plan.room_birth));
    check('T7 the plan does not list the birth claim in unresolved',
      !!plan && Array.isArray(plan.unresolved) && !plan.unresolved.some((u) => u.claim_id === birthIds[0]), JSON.stringify(plan && plan.unresolved));

    // The script, before any other claim is added.
    const env = Object.assign({}, iso.env);
    delete env.MINDRIAN_MCP_FIRST;
    const out = cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'repair-claim-provenance.cjs'), birthRoom.roomDir], { env, encoding: 'utf8' });
    check('T7 the script prints "Room birth claims (no source by design): 1"', out.stdout.indexOf('Room birth claims (no source by design): 1') !== -1, out.stdout + out.stderr);
    check('T7 the script prints "Cannot resolve: 0"', out.stdout.indexOf('Cannot resolve: 0') !== -1, out.stdout);
    const js = cp.spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'repair-claim-provenance.cjs'), birthRoom.roomDir, '--json'], { env, encoding: 'utf8' });
    let parsed = null;
    try { parsed = JSON.parse(js.stdout); } catch (_e) { parsed = null; }
    const jr = parsed && parsed.rooms && parsed.rooms[0];
    check('T7 --json carries room_birth', !!jr && !!jr.plan && Array.isArray(jr.plan.room_birth) && jr.plan.room_birth.length === 1, js.stdout.slice(0, 600));

    // Look-alike segments stay unresolved.
    const extraIds = withDb(birthRoom.roomDir, (db) => [
      navigation.writeClaimNode(db, { knowledge_type: 'fact', text: 't7 look-alike one.', sessionId: 'sess-t7', sourceSegment: 'birth:venturex' }),
      navigation.writeClaimNode(db, { knowledge_type: 'fact', text: 't7 look-alike two.', sessionId: 'sess-t7', sourceSegment: 'birth:venture:' }),
    ].map((r) => r.node_id));
    const plan2 = withDb(birthRoom.roomDir, (db) => repair.planRoomRepair(db, birthRoom.roomDir));
    check('T7 birth:venturex and birth:venture: with an empty rest stay in unresolved',
      !!plan2 && extraIds.every((id) => plan2.unresolved.some((u) => u.claim_id === id && u.reason === 'source_segment_unresolved'))
        && plan2.room_birth.length === 1, JSON.stringify(plan2 && { u: plan2.unresolved, b: plan2.room_birth }));
  });

  // ---- T8 -------------------------------------------------------------------------------------------------------
  await leg('T8', async () => {
    const t = fs.readFileSync(path.join(ROOT, 'references', 'meeting', 'filing-protocol.md'), 'utf8');
    const want = [
      'structural room folder', 'not a blueprint section', 'section_job_unresolved', 'declare',
      'filename <meeting_id>/transcript', 'meeting_id', 'meeting_date', 'valid_at', 'has_event_date: true', 'claim_index',
    ];
    const missing = want.filter((w) => t.indexOf(w) === -1);
    check('T8 the filing protocol explains the meetings folder, the transcript form and the date keys', missing.length === 0, JSON.stringify(missing));
  });

  check('no em or en dash in this test file', H.dashGuard([__filename]).length === 0);
}

main()
  .catch((e) => { failed += 1; console.log('FAIL: unexpected error :: ' + ((e && e.stack) || e)); })
  .finally(() => {
    restoreEnv();
    console.log('\n' + passed + ' passed, ' + failed + ' failed');
    process.exit(failed === 0 ? 0 : 1);
  });
