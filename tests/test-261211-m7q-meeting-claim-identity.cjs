#!/usr/bin/env node
'use strict';
/*
 * Quick 261211-m7q Task 1 (live meeting-run defects D15 and D14).
 *
 * D15: a meeting claim filed again from another session made a second claim
 * node, because the session id is part of the claim node id. The fix: a
 * meeting key (<meeting_id>#t<NNNN>[#c<NN>]) written with inferSource reuses
 * the existing base claim row of that key from any session. CLAIM_NODE_ID does
 * not change; a new node still takes this session's prefix.
 *
 * D14: the meeting tool wrote a claim on a host where artifact_file refuses,
 * so its remedy ("file the transcript with artifact_file") could not run. The
 * fix: the meeting tool claim branch has the same write-path gate and refusal
 * payload as claim_write.
 *
 * Legs:
 *   I1  CLAIM_NODE_ID for 3 fixed pairs equals the values measured at the base
 *   I2  session B re-file of a session A meeting claim reuses the node and links it
 *   I3  two seeded rows for one key: a session C re-file reuses the earliest one
 *   I4  the ratified head rules apply unchanged across sessions
 *   I5  free-text keys and inferSource false keep the session scope
 *   I6  a failed cross-session lookup fails closed (claim_identity_unresolved)
 *   I7  meetingClaimParams equals the object the meeting tool built at the base
 *   I8  unknown host: the meeting claim branch refuses like claim_write
 *   I9  unknown host: the reference-only path still answers
 *   I10 claude-ai, claude-code and MINDRIAN_MCP_FIRST=desktop still write
 *   I11 the live scenario: one node and one SOURCED_FROM edge after the remedy
 *
 * Harness: node built-ins only, isolated HOME and MINDRIAN_ROOMS_HOME,
 * fixture rooms from birthFixtureRoom, every handle closed, exit 77 without
 * node:sqlite. The test sets or deletes MINDRIAN_MCP_FIRST itself.
 * No em or en dashes.
 */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');

try {
  require('node:sqlite');
} catch (_e) {
  process.stdout.write('SKIP test-261211-m7q-meeting-claim-identity.cjs (node:sqlite unavailable)\n');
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
function deepEq(a, b) {
  try { assert.deepStrictEqual(a, b); return true; } catch (_e) { return false; }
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

const iso = H.mkIsolatedHome('m7qident');
const SAVED = {};
for (const k of ['HOME', 'USERPROFILE', 'MINDRIAN_ROOMS_HOME', 'MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) SAVED[k] = process.env[k];
function restoreEnv() { for (const k of Object.keys(SAVED)) { if (SAVED[k] === undefined) delete process.env[k]; else process.env[k] = SAVED[k]; } }

async function main() {
  const coreRoom = H.birthFixtureRoom({ iso, slug: 'm7q-core-room', sessionId: 'm7q-birth' });
  check('fixture core room born', !!coreRoom && coreRoom.ok !== false && fs.existsSync(coreRoom.roomDir), JSON.stringify(coreRoom && coreRoom.ok));
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;

  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  const typedClaim = require(path.join(ROOT, 'lib', 'core', 'navigation', 'typed-claim.cjs'));
  const { insertNode } = require(path.join(ROOT, 'lib', 'core', 'node-insert.cjs'));
  const flag = require(path.join(ROOT, 'lib', 'mcp', 'mcp-first-flag.cjs'));
  const gateLedger = require(path.join(ROOT, 'lib', 'mcp', 'gate-ledger.cjs'));

  // Literal meeting tool params (the base shape) for the writer legs, so these legs test the writer only.
  function mtgParams(o) {
    return {
      knowledge_type: o.kt || 'fact',
      text: o.text,
      sessionId: o.sid,
      sourceSegment: o.key,
      sourceSpeaker: undefined,
      eventTime: undefined,
      extraProps: { meeting_id: o.mid },
      inferSource: o.infer === undefined ? true : o.infer,
      meetingId: o.mid,
      provenanceOrigin: 'file_meeting',
    };
  }
  function withDb(roomDir, fn) {
    const db = navigation.openRoomDbForCaller(roomDir);
    try { return fn(db); } finally { navigation.closeRoomDbForCaller(db); }
  }
  function claimRowsForSegment(db, seg) {
    return db.prepare("SELECT * FROM nodes WHERE type = 'claim' ORDER BY rowid").all().filter((r) => {
      try { return JSON.parse(r.properties).source_segment === seg; } catch (_e) { return false; }
    });
  }
  function sourcedFrom(db, id) {
    return db.prepare("SELECT target FROM edges WHERE source = ? AND type = 'SOURCED_FROM' ORDER BY target").all(id);
  }
  function counts(db) {
    return {
      nodes: db.prepare('SELECT COUNT(*) AS n FROM nodes').get().n,
      edges: db.prepare('SELECT COUNT(*) AS n FROM edges').get().n,
    };
  }
  function addArtifact(db, id) {
    insertNode(db, id, 'Artifact', JSON.stringify({ title: id }), { source_path: id + '.md', created_by: 'system', epistemic_type: 'observation' });
  }

  // ---- I1 -------------------------------------------------------------------------------------------------------
  await leg('I1', async () => {
    const got = [
      navigation.CLAIM_NODE_ID('sess-a', 'mtg-i#t0001'),
      navigation.CLAIM_NODE_ID('stdio-931487-abc', '2026-12-09-repair-subscription-paid-tier#t0009#c00'),
      navigation.CLAIM_NODE_ID('cli-livemeeting-session-1', 'A free text claim.'),
    ];
    const want = [
      'claim:sess-a:218e39b47d400aa2b7570892e218282f',
      'claim:stdio-931487-abc:1b9114aae91a5380fe52de100ee98ff9',
      'claim:cli-livemeeting-session-1:95359d67c074b5924c330e41ee6abdc0',
    ];
    check('I1 CLAIM_NODE_ID values equal the values measured at the base', deepEq(got, want), JSON.stringify(got));
  });

  // ---- I2 -------------------------------------------------------------------------------------------------------
  await leg('I2', async () => {
    withDb(coreRoom.roomDir, (db) => {
      const a = navigation.writeClaimNode(db, mtgParams({ text: 'i2 three pilots closed.', sid: 'sess-a', key: 'mtg-i#t0001', mid: 'mtg-i' }));
      check('I2 session A write ok, provenance none meeting_artifact_not_found',
        !!a && a.ok === true && a.provenance && a.provenance.status === 'none' && a.provenance.reason === 'meeting_artifact_not_found',
        JSON.stringify(a));
      addArtifact(db, 'meetings/mtg-i/transcript');
      const b = navigation.writeClaimNode(db, mtgParams({ text: 'i2 three pilots closed.', sid: 'sess-b', key: 'mtg-i#t0001', mid: 'mtg-i' }));
      check('I2 session B re-file returns the session A node id', !!b && b.ok === true && b.node_id === a.node_id, JSON.stringify({ a: a && a.node_id, b: b && b.node_id }));
      const rows = claimRowsForSegment(db, 'mtg-i#t0001');
      check('I2 exactly 1 claim row has the key', rows.length === 1, JSON.stringify(rows.map((r) => r.id)));
      const edges = sourcedFrom(db, a.node_id);
      check('I2 exactly 1 SOURCED_FROM row to meetings/mtg-i/transcript', edges.length === 1 && edges[0].target === 'meetings/mtg-i/transcript', JSON.stringify(edges));
      check('I2 review_status stays proposed', rows.length === 1 && rows[0].review_status === 'proposed', JSON.stringify(rows.map((r) => r.review_status)));
    });
  });

  // ---- I3 -------------------------------------------------------------------------------------------------------
  await leg('I3', async () => {
    withDb(coreRoom.roomDir, (db) => {
      // Seed two rows for one key with the cross-session path bypassed (inferSource false).
      const a = navigation.writeClaimNode(db, mtgParams({ text: 'i3 churn is low.', sid: 'sess-a', key: 'mtg-j#t0002', mid: 'mtg-j', infer: false }));
      const b = navigation.writeClaimNode(db, mtgParams({ text: 'i3 churn is low.', sid: 'sess-b', key: 'mtg-j#t0002', mid: 'mtg-j', infer: false }));
      check('I3 seed: two rows under two session ids', !!a && !!b && a.ok && b.ok && a.node_id !== b.node_id, JSON.stringify({ a, b }));
      const bBefore = JSON.stringify(db.prepare('SELECT * FROM nodes WHERE id = ?').get(b.node_id));
      const c = navigation.writeClaimNode(db, mtgParams({ text: 'i3 churn is low.', sid: 'sess-c', key: 'mtg-j#t0002', mid: 'mtg-j' }));
      check('I3 session C reuses the earliest row (session A)', !!c && c.ok === true && c.node_id === a.node_id, JSON.stringify(c));
      const bAfter = JSON.stringify(db.prepare('SELECT * FROM nodes WHERE id = ?').get(b.node_id));
      check('I3 session B row is byte-identical', bBefore === bAfter, bAfter);
      check('I3 the claim row count does not grow', claimRowsForSegment(db, 'mtg-j#t0002').length === 2);

      // Order is by created_at first: make session B's row the earlier one and re-file from session D.
      const k2 = 'mtg-j#t0003';
      const a2 = navigation.writeClaimNode(db, mtgParams({ text: 'i3 second key.', sid: 'sess-a', key: k2, mid: 'mtg-j', infer: false }));
      const b2 = navigation.writeClaimNode(db, mtgParams({ text: 'i3 second key.', sid: 'sess-b', key: k2, mid: 'mtg-j', infer: false }));
      db.prepare('UPDATE nodes SET created_at = 1000 WHERE id = ?').run(b2.node_id);
      db.prepare('UPDATE nodes SET created_at = 2000 WHERE id = ?').run(a2.node_id);
      const d2 = navigation.writeClaimNode(db, mtgParams({ text: 'i3 second key.', sid: 'sess-d', key: k2, mid: 'mtg-j' }));
      check('I3 the earliest created_at wins over rowid', !!d2 && d2.ok === true && d2.node_id === b2.node_id, JSON.stringify({ d2, b2: b2.node_id }));

      // Equal created_at: rowid breaks the tie.
      const k3 = 'mtg-j#t0004';
      const a3 = navigation.writeClaimNode(db, mtgParams({ text: 'i3 third key.', sid: 'sess-a', key: k3, mid: 'mtg-j', infer: false }));
      const b3 = navigation.writeClaimNode(db, mtgParams({ text: 'i3 third key.', sid: 'sess-b', key: k3, mid: 'mtg-j', infer: false }));
      db.prepare('UPDATE nodes SET created_at = 3000 WHERE id IN (?, ?)').run(a3.node_id, b3.node_id);
      const d3 = navigation.writeClaimNode(db, mtgParams({ text: 'i3 third key.', sid: 'sess-d', key: k3, mid: 'mtg-j' }));
      check('I3 an equal created_at falls back to the lower rowid', !!d3 && d3.ok === true && d3.node_id === a3.node_id, JSON.stringify({ d3, a3: a3.node_id }));
    });
  });

  // ---- I4 -------------------------------------------------------------------------------------------------------
  await leg('I4', async () => {
    withDb(coreRoom.roomDir, (db) => {
      const cols = new Set(db.prepare('PRAGMA table_info(nodes)').all().map((c) => c.name));
      const key = 'mtg-k#t0003';
      const a = navigation.writeClaimNode(db, mtgParams({ text: 'i4 the price is 40 dollars.', sid: 'sess-a', key, mid: 'mtg-k' }));
      if (cols.has('confirmed_by')) {
        db.prepare("UPDATE nodes SET review_status = 'confirmed', confirmed_by = 'user' WHERE id = ?").run(a.node_id);
      } else {
        db.prepare("UPDATE nodes SET review_status = 'confirmed' WHERE id = ?").run(a.node_id);
      }
      const same = navigation.writeClaimNode(db, mtgParams({ text: 'i4 the price is 40 dollars.', sid: 'sess-b', key, mid: 'mtg-k' }));
      const rowA = db.prepare('SELECT * FROM nodes WHERE id = ?').get(a.node_id);
      check('I4 same text from session B updates the session A node', !!same && same.ok === true && same.node_id === a.node_id, JSON.stringify(same));
      check('I4 review_status stays confirmed and confirmed_by is kept',
        rowA.review_status === 'confirmed' && (!cols.has('confirmed_by') || rowA.confirmed_by === 'user'), JSON.stringify(rowA));
      const changed = navigation.writeClaimNode(db, mtgParams({ text: 'i4 the price is 45 dollars.', sid: 'sess-b', key, mid: 'mtg-k' }));
      check('I4 changed text gives a new version with previous_version session A',
        !!changed && changed.ok === true && changed.node_id !== a.node_id && changed.previous_version === a.node_id, JSON.stringify(changed));
      const vrow = db.prepare('SELECT * FROM nodes WHERE id = ?').get(changed.node_id);
      const vprops = vrow ? JSON.parse(vrow.properties) : {};
      check('I4 the new version is proposed and version_of is the session A id',
        !!vrow && vrow.review_status === 'proposed' && vprops.version_of === a.node_id, JSON.stringify(vrow));
      const closed = db.prepare('SELECT * FROM nodes WHERE id = ?').get(a.node_id);
      check('I4 the session A row is closed (valid_to, invalidated_at) and keeps its text',
        closed.valid_to !== null && closed.invalidated_at !== null && JSON.parse(closed.properties).text === 'i4 the price is 40 dollars.'
          && closed.review_status === 'confirmed', JSON.stringify(closed));
    });
  });

  // ---- I5 -------------------------------------------------------------------------------------------------------
  await leg('I5', async () => {
    withDb(coreRoom.roomDir, (db) => {
      const freeA = navigation.writeClaimNode(db, { knowledge_type: 'fact', text: 'i5 a free text claim.', sessionId: 'sess-a', inferSource: true });
      const freeB = navigation.writeClaimNode(db, { knowledge_type: 'fact', text: 'i5 a free text claim.', sessionId: 'sess-b', inferSource: true });
      check('I5 a free-text key from a second session makes a second node', freeA.ok && freeB.ok && freeA.node_id !== freeB.node_id, JSON.stringify({ freeA, freeB }));
      const segA = navigation.writeClaimNode(db, { knowledge_type: 'fact', text: 'i5 seg claim.', sessionId: 'sess-a', sourceSegment: 'seg-free-1', inferSource: true });
      const segB = navigation.writeClaimNode(db, { knowledge_type: 'fact', text: 'i5 seg claim.', sessionId: 'sess-b', sourceSegment: 'seg-free-1', inferSource: true });
      check('I5 a non-meeting segment key from a second session makes a second node', segA.ok && segB.ok && segA.node_id !== segB.node_id, JSON.stringify({ segA, segB }));
      const offA = navigation.writeClaimNode(db, mtgParams({ text: 'i5 off.', sid: 'sess-a', key: 'mtg-m#t0005', mid: 'mtg-m', infer: false }));
      const offB = navigation.writeClaimNode(db, mtgParams({ text: 'i5 off.', sid: 'sess-b', key: 'mtg-m#t0005', mid: 'mtg-m', infer: false }));
      check('I5 a meeting key with inferSource false from a second session makes a second node', offA.ok && offB.ok && offA.node_id !== offB.node_id, JSON.stringify({ offA, offB }));
    });
  });

  // ---- I6 -------------------------------------------------------------------------------------------------------
  await leg('I6', async () => {
    withDb(coreRoom.roomDir, (db) => {
      const key = 'mtg-n#t0006';
      const a = navigation.writeClaimNode(db, mtgParams({ text: 'i6 fail closed.', sid: 'sess-a', key, mid: 'mtg-n' }));
      check('I6 setup: session A write ok', !!a && a.ok === true, JSON.stringify(a));
      const before = counts(db);
      const wrapped = new Proxy(db, {
        get(target, prop) {
          if (prop === 'prepare') {
            return (sql) => {
              if (/substr\(id,\s*-33\)/.test(String(sql))) throw new Error('forced lookup failure');
              return target.prepare(sql);
            };
          }
          const v = Reflect.get(target, prop);
          return typeof v === 'function' ? v.bind(target) : v;
        },
      });
      let r;
      let threw = null;
      try { r = navigation.writeClaimNode(wrapped, mtgParams({ text: 'i6 fail closed.', sid: 'sess-b', key, mid: 'mtg-n' })); }
      catch (e) { threw = e; }
      check('I6 a failed cross-session lookup returns ok false, claim_identity_unresolved',
        !threw && !!r && r.ok === false && r.reason === 'claim_identity_unresolved', JSON.stringify({ r, threw: threw && threw.message }));
      const after = counts(db);
      check('I6 zero new rows in nodes and edges', before.nodes === after.nodes && before.edges === after.edges, JSON.stringify({ before, after }));
      check('I6 no open transaction', db.isTransaction === false);
    });
  });

  // ---- I7 -------------------------------------------------------------------------------------------------------
  // The param objects the meeting tool built at the base (measured with a writeClaimNode spy, session sess-cap).
  const BASE_PARAMS = [
    { knowledge_type: 'fact', text: 'cap one', sessionId: 'sess-cap', sourceSegment: undefined, sourceSpeaker: undefined, eventTime: undefined, extraProps: {}, inferSource: true, meetingId: undefined, provenanceOrigin: 'file_meeting' },
    { knowledge_type: 'fact', text: 'cap two', sessionId: 'sess-cap', sourceSegment: 'mtg-c#t0009', sourceSpeaker: undefined, eventTime: undefined, extraProps: { meeting_id: 'mtg-c' }, inferSource: true, meetingId: 'mtg-c', provenanceOrigin: 'file_meeting' },
    { knowledge_type: 'causal', text: 'cap three', sessionId: 'sess-cap', sourceSegment: 'mtg-c#t0009#c01', sourceSpeaker: undefined, eventTime: undefined, extraProps: { meeting_id: 'mtg-c' }, inferSource: true, meetingId: 'mtg-c', provenanceOrigin: 'file_meeting' },
    { knowledge_type: 'assumption', text: 'cap four', sessionId: 'sess-cap', sourceSegment: 'mtg-c#t0012#c00', sourceSpeaker: 'Dana', eventTime: '2026-12-09', extraProps: { meeting_id: 'mtg-c', meeting_date: '2026-12-09' }, inferSource: true, meetingId: 'mtg-c', provenanceOrigin: 'file_meeting' },
  ];
  const TOOL_INPUTS = [
    { knowledge_type: 'fact', claim_text: 'cap one' },
    { knowledge_type: 'fact', claim_text: 'cap two', meeting_id: 'mtg-c', segment: 9 },
    { knowledge_type: 'causal', claim_text: 'cap three', meeting_id: 'mtg-c', segment: 9, claim_index: 1 },
    { knowledge_type: 'assumption', claim_text: 'cap four', meeting_id: 'mtg-c', segment: 12, claim_index: 0, speaker: 'Dana', meeting_date: '2026-12-09' },
  ];
  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const views = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'views.cjs'));
  const claimTool = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'claim.cjs'));
  function registerAll(clientName, surface, bootName) {
    const server = makeFakeServer(clientName);
    toolRouter.registerRouterTools(server, path.join(iso.home, bootName), ROOT, { compact: '' }, surface);
    const ctx = { fallbackRoomDir: null, surface };
    views.register(server, ctx);
    claimTool.register(server, ctx);
    return server;
  }

  await leg('I7', async () => {
    const mcp = navigation.meetingClaimParams;
    check('I7 navigation exports meetingClaimParams and meetingClaimKey',
      typeof mcp === 'function' && typeof navigation.meetingClaimKey === 'function'
        && typedClaim.meetingClaimParams === mcp, typeof mcp);
    if (typeof mcp !== 'function') return;
    const built = TOOL_INPUTS.map((i) => mcp({
      knowledgeType: i.knowledge_type, text: i.claim_text, sessionId: 'sess-cap', meetingId: i.meeting_id,
      segment: i.segment, claimIndex: i.claim_index, speaker: i.speaker, meetingDate: i.meeting_date,
    }));
    for (let n = 0; n < BASE_PARAMS.length; n += 1) {
      check('I7 meetingClaimParams input ' + (n + 1) + ' deep-equals the base tool params', deepEq(built[n], BASE_PARAMS[n]), JSON.stringify(built[n]));
    }
    check("I7 meetingClaimKey('m', 9, 1) is m#t0009#c01", navigation.meetingClaimKey('m', 9, 1) === 'm#t0009#c01', navigation.meetingClaimKey('m', 9, 1));
    check('I7 meetingClaimKey without a segment integer or meeting id is undefined',
      navigation.meetingClaimKey('m', undefined, 1) === undefined && navigation.meetingClaimKey('', 9) === undefined
        && navigation.meetingClaimKey('m', 9.5) === undefined && navigation.meetingClaimKey('m', 9) === 'm#t0009', 'key rule');
    check('I7 MEETING_KEY_RE matches the key shape and refuses a 3-digit turn',
      navigation.MEETING_KEY_RE instanceof RegExp && navigation.MEETING_KEY_RE.test('m#t0009#c01') && !navigation.MEETING_KEY_RE.test('m#t009')
        && navigation.MEETING_ID_RE instanceof RegExp && typeof navigation.meetingArtifactCandidates === 'function', 'regex');

    // The live tool builds the same objects (a spy on the navigation writer).
    const room = H.birthFixtureRoom({ iso, slug: 'm7q-spy-room', sessionId: 'm7q-birth' });
    delete process.env.MINDRIAN_MCP_FIRST;
    const server = registerAll('claude-code', 'cli', 'boot-spy');
    const extra = { sessionId: 'sess-cap' };
    await server.tools.room_bind({ room: room.slug }, extra);
    const seen = [];
    const orig = navigation.writeClaimNode;
    navigation.writeClaimNode = function spy(db, p) { seen.push(p); return orig(db, p); };
    try {
      for (const i of TOOL_INPUTS) await server.tools.meeting(Object.assign({ command: 'file-meeting' }, i), extra);
    } finally {
      navigation.writeClaimNode = orig;
    }
    check('I7 the meeting tool passes the base params to writeClaimNode for all 4 inputs',
      seen.length === 4 && seen.every((p, n) => deepEq(p, BASE_PARAMS[n])), JSON.stringify(seen));
  });

  // ---- I8, I9 ---------------------------------------------------------------------------------------------------
  await leg('I8', async () => {
    const room = H.birthFixtureRoom({ iso, slug: 'm7q-unknown-host-room', sessionId: 'm7q-birth' });
    delete process.env.MINDRIAN_MCP_FIRST;
    const server = registerAll('livemeeting-driver', 'desktop', 'boot-unknown');
    const SESSION = 'sess-unknown-host';
    const extra = { sessionId: SESSION };
    await server.tools.room_bind({ room: room.slug }, extra);
    const claimCount = () => withDb(room.roomDir, (db) => db.prepare("SELECT COUNT(*) AS n FROM nodes WHERE type = 'claim'").get().n);
    const beforeClaims = claimCount();
    const beforeGates = gateLedger.liveCountFor(SESSION);
    const res = await server.tools.meeting({ command: 'file-meeting', knowledge_type: 'fact', claim_text: 'i8 unknown host claim.', meeting_id: 'mtg-u', segment: 1 }, extra);
    const body = parse(res);
    const wantHint = flag.writePathOffHint({ surface: 'desktop', clientVersion: { name: 'livemeeting-driver', version: '1.0.0' } });
    check('I8 the meeting claim refuses: isError, ok false, write_path_disabled, the writePathOffHint text',
      !!res && res.isError === true && !!body && body.ok === false && body.reason === 'write_path_disabled' && body.hint === wantHint,
      rawText(res).slice(0, 500));
    const cw = parse(await server.tools.claim_write({ knowledge_type: 'fact', text: 'i8 unknown host claim.' }, extra));
    check('I8 claim_write on the same server returns the parse-equal payload', !!body && deepEq(cw, body), JSON.stringify({ cw, body }));
    check('I8 zero claim rows added', claimCount() === beforeClaims, String(claimCount() - beforeClaims));
    check('I8 zero gate ledger entries added', gateLedger.liveCountFor(SESSION) === beforeGates, String(gateLedger.liveCountFor(SESSION) - beforeGates));

    // I9: the read path is not gated.
    const ref = await server.tools.meeting({ command: 'file-meeting', context: 'Dana: hello.' }, extra);
    const refText = rawText(ref);
    check('I9 without knowledge_type and claim_text the reference-only protocol still answers',
      !!ref && ref.isError !== true && refText.indexOf('## File Meeting (reference only, nothing written)') !== -1 && refText.indexOf('write_path_disabled') === -1,
      refText.slice(0, 300));
  });

  // ---- I10 ------------------------------------------------------------------------------------------------------
  await leg('I10', async () => {
    const cases = [
      { name: 'claude-ai', surface: 'desktop', env: undefined },
      { name: 'claude-code', surface: 'cli', env: undefined },
      { name: 'livemeeting-driver', surface: 'desktop', env: 'desktop' },
    ];
    for (let n = 0; n < cases.length; n += 1) {
      const c = cases[n];
      const room = H.birthFixtureRoom({ iso, slug: 'm7q-allowed-room-' + n, sessionId: 'm7q-birth' });
      if (c.env === undefined) delete process.env.MINDRIAN_MCP_FIRST; else process.env.MINDRIAN_MCP_FIRST = c.env;
      const server = registerAll(c.name, c.surface, 'boot-allowed-' + n);
      const extra = { sessionId: 'sess-allowed-' + n };
      await server.tools.room_bind({ room: room.slug }, extra);
      const res = await server.tools.meeting({ command: 'file-meeting', knowledge_type: 'fact', claim_text: 'i10 allowed claim ' + n + '.', meeting_id: 'mtg-a' + n, segment: 1 }, extra);
      const t = rawText(res);
      check('I10 ' + c.name + (c.env ? ' with MINDRIAN_MCP_FIRST=' + c.env : '') + ' writes the claim and renders a gate',
        res && res.isError !== true && t.indexOf('claim written') !== -1 && t.indexOf('**gate_id:**') !== -1, t.slice(0, 400));
      delete process.env.MINDRIAN_MCP_FIRST;
    }
  });

  // ---- I11 ------------------------------------------------------------------------------------------------------
  await leg('I11', async () => {
    const room = H.birthFixtureRoom({ iso, slug: 'm7q-live-room', sessionId: 'm7q-birth' });
    delete process.env.MINDRIAN_MCP_FIRST;
    const s1 = registerAll('claude-ai', 'desktop', 'boot-live-1');
    const e1 = { sessionId: 'sess-live-1' };
    await s1.tools.room_bind({ room: room.slug }, e1);
    const input = { command: 'file-meeting', knowledge_type: 'fact', claim_text: 'i11 the paid tier sells.', meeting_id: 'mtg-live', segment: 2 };
    const first = rawText(await s1.tools.meeting(input, e1));
    check('I11 first file: Provenance: none (meeting_artifact_not_found)', first.indexOf('Provenance: none (meeting_artifact_not_found)') !== -1, first.slice(0, 600));
    const filed = parse(await s1.tools.artifact_file({ section: 'meetings', filename: 'mtg-live', content: '---\ntitle: mtg-live\n---\n\nDana: the paid tier sells.\n' }, e1));
    check('I11 artifact_file flat form indexes meetings/mtg-live', !!filed && filed.ok === true && filed.graph_index && filed.graph_index.node_id === 'meetings/mtg-live', JSON.stringify(filed && filed.graph_index));
    const s2 = registerAll('claude-ai', 'desktop', 'boot-live-2');
    const e2 = { sessionId: 'sess-live-2' };
    await s2.tools.room_bind({ room: room.slug }, e2);
    const second = rawText(await s2.tools.meeting(input, e2));
    check('I11 re-file from a new session: Provenance: SOURCED_FROM meetings/mtg-live', second.indexOf('Provenance: SOURCED_FROM meetings/mtg-live') !== -1, second.slice(0, 600));
    withDb(room.roomDir, (db) => {
      const rows = claimRowsForSegment(db, 'mtg-live#t0002');
      check('I11 one claim node for the meeting key', rows.length === 1, JSON.stringify(rows.map((r) => r.id)));
      const edges = rows.length === 1 ? sourcedFrom(db, rows[0].id) : [];
      check('I11 one SOURCED_FROM edge to meetings/mtg-live', edges.length === 1 && edges[0].target === 'meetings/mtg-live', JSON.stringify(edges));
    });
  });

  // ---- dash guard -----------------------------------------------------------------------------------------------
  check('no em or en dash in this test file', H.dashGuard([__filename]).length === 0);
}

main()
  .catch((e) => { failed += 1; console.log('FAIL: unexpected error :: ' + ((e && e.stack) || e)); })
  .finally(() => {
    restoreEnv();
    console.log('\n' + passed + ' passed, ' + failed + ' failed');
    process.exit(failed === 0 ? 0 : 1);
  });
