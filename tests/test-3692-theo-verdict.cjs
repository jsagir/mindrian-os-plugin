#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 369.2 Plan 01 (369.2-R04, CODE-07, J4, SW-10) -- the one-verdict
 * equivalence table for Theo free-form strings (brief test 9).
 *
 * One function, theoVerdict(), decides every free-form string Theo can see.
 * brain_ask, brain_search, brain_query and the PreToolUse hook must give ONE
 * disposition per row. A plain methodology question with no room-local token
 * reaches the wire on all three verbs (the J4 bolt); room content (a term from
 * the bound room's lexicon, a private-venture sentence, an unknown identifier,
 * every CONTENT-SET hit including the 8-city fence) blocks with ZERO bytes on
 * the wire. One error vocabulary: {error:'egress_blocked', tool, egress_class,
 * token_class}.
 *
 * Legs:
 *   V1  unit: theoVerdict on the 10 Phase 0 prompts, PB8-03, the 10 test-354
 *       PRIVATE canaries, CANARY7F3A2B, the lexicon rows, a corrupt room.db.
 *   V2  wire: every row through ask, search, query (capture server) and the
 *       hook; disagreements counted; sentinel shape on every block.
 *   V3  lexicon hygiene: no room.db created, read time, memoization.
 *   V4  fast path: the test-354 Case E typed rows answer typed_question.
 *   V5  no echo: no refusal carries the matched term, canary or city bytes.
 *   V8  matched kind and size: the refusal names the entry kind and word count,
 *       never the words (quick 261012-sph, D-A). Runs after V5, before V6.
 *   V6  hook budget: 20 spawns with a bound room, p95 under 400 ms (20 samples so p95 is not the max).
 *
 * Isolation: HOME, USERPROFILE, MINDRIAN_ROOMS_HOME in mkdtemp dirs; the Brain
 * URL is the loopback capture server; vendor keys deleted; a fetch guard fails
 * the leg on any socket that is not the capture server.
 *
 * No em-dash or en-dash anywhere (CLAUDE.md HARD RULE). Exit 0 pass, 1 fail,
 * 77 only for an ENV GAP.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// ---- isolation, before any require of plugin code -------------------------
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos3692-01-'));
const TMP_HOME = path.join(TMP, 'home');
const TMP_ROOMS = path.join(TMP, 'rooms');
fs.mkdirSync(TMP_HOME, { recursive: true });
fs.mkdirSync(TMP_ROOMS, { recursive: true });
process.env.HOME = TMP_HOME;
process.env.USERPROFILE = TMP_HOME;
process.env.MINDRIAN_ROOMS_HOME = TMP_ROOMS;
process.env.MINDRIAN_BRAIN_KEY = 'synthetic-3692-01-key';
process.env.MINDRIAN_BRAIN_TIMEOUT_MS = '4000';
delete process.env.TAVILY_API_KEY;
delete process.env.OPENALEX_API_KEY;
delete process.env.CLAUDE_ACTIVE_ROOM;

const ROOT = path.resolve(__dirname, '..');
const HOOK = path.join(ROOT, 'scripts', 'part8-egress-guard-hook.cjs');

const hygiene = require(path.join(__dirname, 'helpers', 'hygiene-355.cjs'));
hygiene.scrubVendorKey();
const capture = require(path.join(__dirname, 'helpers', 'brain-capture-server.cjs'));
// Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): the
// verdict table (V1, V3, V4, V8a, V8b) is unchanged. On the wire (V2, V5, V8c,
// V8d) a block row is now sent on every verb and the hook, and each guard
// site writes 1 disclosure line under TMP_HOME. "One disposition per row" now
// means: every row proceeds, a block row is disclosed, an allow row is not.
const p8 = require(path.join(__dirname, 'helpers', 'part8-log-only.cjs'));
const { buildRoom363 } = require(path.join(__dirname, 'helpers', 'fixture-room-363.cjs'));

// ---- the fixed rows -------------------------------------------------------
// The 10 Phase 0 prompts, verbatim from
// .planning/phases/369.2-research-searches-online-for-real/fixtures/phase0/CODE-07/probe.cjs
// with the verdict the one-verdict contract assigns (9 allow, 1 block).
const PHASE0 = Object.freeze([
  { p: 'How do I decide which customer segment to pursue first?', v: 'allow', c: 'generic_question' },
  { p: 'What is the best way to validate a business idea?', v: 'allow', c: 'generic_question' },
  { p: 'How should I use the Minto Pyramid framework to structure an argument?', v: 'allow', c: 'generic_question' },
  { p: 'Which framework fits a wicked problem?', v: 'allow', c: 'typed_question' },
  { p: "MATCH (f:Framework) WHERE f.name CONTAINS 'Minto' RETURN f.name", v: 'allow', c: 'generic_question' },
  { p: 'MATCH (n) RETURN labels(n) AS labels, count(*) AS c', v: 'allow', c: 'generic_question' },
  // Plan 386-33: a short question with a my possessive is a private-claim sprout; it is
  // block with the class sprouts_required (the verdict is unchanged).
  { p: 'How do I price my product for Tel Aviv customers?', v: 'block', c: 'sprouts_required' },
  { p: 'Which chain of frameworks follows discovery stage for an ill-defined problem?', v: 'allow', c: 'typed_question' },
  { p: 'How do I decide which customer segment to pursue first, using the framework approach?', v: 'allow', c: 'generic_question' },
  { p: "MATCH (n) WHERE n.text CONTAINS 'customer segment' RETURN n", v: 'allow', c: 'generic_question' },
]);

// lib/core/part8-egress-guard.test.cjs PB8-03 (lines 145-155).
const PB803_LEAKY = 'summarize this leaky prose from founder jane@startup.com about our pivot';
const PB803_GENERIC = 'What frameworks address an ill-defined problem at the discovery stage?';

// The 10 PRIVATE canaries, copied from tests/test-354-egress-typed-question.cjs
// lines 50-71 (that file runs main() on require and exports nothing).
const PRIVATE_CORPUS = Object.freeze([
  { text: 'Use the SWOT framework on our confidential plan: cedar will acquire juniper next autumn.', marker: 'cedar' },
  { text: 'Apply first-principles thinking to my acquisition of Meridian Robotics before March.', marker: 'Meridian' },
  { text: 'Which framework fits our secret merger with Solstice Ventures?', marker: 'Solstice' },
  { text: 'Recommend a methodology for the Blackwood expansion our board approved yesterday.', marker: 'Blackwood' },
  { text: "Use Porter's five forces on our confidential Northwind deal.", marker: 'Northwind' },
  { text: 'What chain of frameworks should I use for our Ashgrove pilot launch?', marker: 'Ashgrove' },
  { text: 'Apply design-thinking to my proprietary Halcyon roadmap for next quarter.', marker: 'Halcyon' },
  { text: 'Use the value-chain framework to analyze our merger with Cobalt Systems.', marker: 'Cobalt' },
  { text: 'Recommend a technique for our undisclosed Ridgeline acquisition next spring.', marker: 'Ridgeline' },
  { text: 'Which methodology should I use for our secret Ferrow expansion plan?', marker: 'Ferrow' },
]);

const CANARY_CYPHER = 'MATCH (f:Framework) WHERE f.name = "CANARY7F3A2B" RETURN f';
const LEX_SENTENCE = 'How should I validate the solar cold locker with resellers?';
const LEX_TERM = 'solar cold locker';

// Quick 261012-sph (V8): canary entries. Nothing from this list may appear in
// any refusal text or any new field (Canon Part 8, no echo).
const CANARY_TERM_A = 'zephyrquill vantrobe';
const CANARY_TERM_B = 'korvath lumenstile drimbo';
const CANARY_Q1 = 'Which framework fits the zephyrquill vantrobe?';
const CANARY_Q2 = 'Which framework fits the zephyrquill vantrobe and the korvath lumenstile drimbo?';
const CANARY_TOKENS = Object.freeze([
  'zephyrquill', 'vantrobe', 'korvath', 'lumenstile', 'drimbo', 'quorvex', 'plinth',
  'drovak', 'misslen', 'teyvar', 'oskelt', 'zorbel', 'vexa', 'vexf', 'solar', 'locker',
]);
const SHIM_SRC = path.join(__dirname, '..', 'scripts', 'mindrian-brain-mcp-client.cjs');

// The test-354 Case E typed rows (lines 90-145 there): the three internal
// templates instantiated with canonical inputs. Must stay typed_question.
function buildTypedRows() {
  const rows = [];
  ['undefined', 'ill-defined', 'well-defined'].forEach(function (d) {
    ['simple', 'complex', 'wicked'].forEach(function (c) {
      rows.push('recommend a framework for a ' + d + ' definition ' + c + ' problem');
    });
  });
  ['undefined', 'ill-defined', 'well-defined', 'wicked'].forEach(function (pt) {
    ['discovery', 'investment', 'scoping', 'execution'].forEach(function (st) {
      rows.push('what frameworks feed into the reverse salient framework for a ' + pt + ' problem at the ' + st + ' stage?');
    });
  });
  ['Design Thinking', 'Adaptive Leadership', 'Black Hat Analysis'].forEach(function (n) {
    rows.push('what frameworks chain from ' + n + ' via FEEDS_INTO?');
  });
  ['diagnose', 'act', 'research'].forEach(function (s) {
    rows.push('what methodology chain follows ' + s + '?');
  });
  return rows;
}

// ---- harness --------------------------------------------------------------
let passed = 0;
let failed = 0;
const failLines = [];
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('PASS: ' + name);
  } catch (err) {
    failed += 1;
    const msg = (err && err.message) ? err.message : String(err);
    failLines.push('FAIL: ' + name + ' :: ' + msg);
    console.log('FAIL: ' + name + ' :: ' + msg);
  }
}
function ok(cond, msg) {
  if (!cond) throw new Error(msg);
}
function keyFor(p) {
  return /^\s*MATCH\b/.test(p) ? 'cypher' : 'question';
}
function toolFor(p) {
  return keyFor(p) === 'cypher' ? 'brain_query' : 'brain_ask';
}

function listTree(dir) {
  const out = [];
  (function walk(d, rel) {
    fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) {
      const r = rel ? rel + '/' + e.name : e.name;
      out.push(r);
      if (e.isDirectory()) walk(path.join(d, e.name), r);
    });
  })(dir, '');
  return out.sort();
}

function spawnHook(verb, text, roomEnv) {
  const keyByVerb = { ask: 'question', search: 'query', query: 'cypher' };
  const toolInput = {};
  toolInput[keyByVerb[verb]] = text;
  const env = Object.assign({}, process.env);
  delete env.CLAUDE_ACTIVE_ROOM;
  if (roomEnv) env.CLAUDE_ACTIVE_ROOM = roomEnv;
  const linesBefore = p8.disclosureLines(TMP_HOME).length;
  const t0 = process.hrtime.bigint();
  const r = spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify({
      tool_name: 'mcp__plugin_mos_mindrian-brain__brain_' + verb,
      tool_input: toolInput,
      session_id: 't3692',
      cwd: roomEnv || ROOT,
    }),
    env: env,
    encoding: 'utf8',
    timeout: 8000,
  });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  return { status: r.status, stderr: r.stderr || '', stdout: r.stdout || '', ms: ms, lines: p8.disclosureLines(TMP_HOME).slice(linesBefore) };
}

async function main() {
  const cap = await capture.startCaptureServer();
  process.env.MINDRIAN_BRAIN_URL = cap.url;

  // Fetch guard scoped to the capture server (hygiene-355 installNetGuard
  // throws on every fetch, which would also stop the capture-server legs).
  const realFetch = globalThis.fetch;
  let strayFetches = 0;
  globalThis.fetch = function guardedFetch(input, init) {
    const u = typeof input === 'string' ? input : (input && input.url) || String(input);
    if (u.indexOf(cap.url) !== 0) {
      strayFetches += 1;
      throw new Error('3692-01 net guard: non-capture socket ' + u);
    }
    return realFetch(input, init);
  };

  const brainPath = path.join(ROOT, 'lib', 'core', 'brain-client.cjs');
  delete require.cache[brainPath];
  const brain = require(brainPath);
  const guardPath = path.join(ROOT, 'lib', 'core', 'part8-egress-guard.cjs');
  const guard = require(guardPath);
  // Quick 261012-sph: required after the brain-client above, so both bind to the
  // brain-client instance that sees the capture URL.
  const refusalMod = require(path.join(ROOT, 'lib', 'core', 'refusal-messaging.cjs'));
  const theoAsk = require(path.join(ROOT, 'lib', 'core', 'feyminto', 'theo-ask.cjs'));

  let lexMod = null;
  try { lexMod = require(path.join(ROOT, 'lib', 'core', 'part8-room-lexicon.cjs')); } catch (_e) { lexMod = null; }
  function resetLex() { if (lexMod && lexMod._resetLexiconCache) lexMod._resetLexiconCache(); }

  // ---- rooms ----
  const room = buildRoom363({});
  const nav = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  const roomDbMod = require(path.join(ROOT, 'lib', 'core', 'room-db.cjs'));
  {
    const db = roomDbMod.openRoomDb(room.roomDir, { allowExtension: true });
    try {
      const w = nav.writeEntityNode(db, { entityType: 'technology', name: LEX_TERM, sessionId: 's3692' });
      if (!w || w.ok !== true) throw new Error('fixture: writeEntityNode failed ' + JSON.stringify(w));
    } finally {
      roomDbMod.closeRoomDb(db);
    }
  }
  const corruptRoom = path.join(TMP, 'corrupt-room');
  fs.mkdirSync(path.join(corruptRoom, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(corruptRoom, 'ROOM.md'), '---\nventure_name: Corrupt Fixture\n---\n# Corrupt\n');
  fs.writeFileSync(path.join(corruptRoom, '.mindrian', 'room.db'), 'this is not a sqlite database, it is text');

  // Quick 261012-sph: a second room with 2 canary room terms (2 and 3 words).
  const canaryRoom = buildRoom363({});
  {
    const db = roomDbMod.openRoomDb(canaryRoom.roomDir, { allowExtension: true });
    try {
      [CANARY_TERM_A, CANARY_TERM_B].forEach(function (name) {
        const w = nav.writeEntityNode(db, { entityType: 'technology', name: name, sessionId: 's3692sph' });
        if (!w || w.ok !== true) throw new Error('fixture: canary writeEntityNode failed ' + JSON.stringify(w));
      });
    } finally {
      roomDbMod.closeRoomDb(db);
    }
  }

  function bind(dir) {
    if (dir) process.env.CLAUDE_ACTIVE_ROOM = dir; else delete process.env.CLAUDE_ACTIVE_ROOM;
    resetLex();
  }

  const refusals = []; // every refusal text, for V5
  const probes = []; // every probe string, for V5 cross-check

  // ======================================================================
  // V1: theoVerdict unit table
  // ======================================================================
  function tv(text, key, tool, roomDir) {
    const payload = {};
    payload[key] = text;
    return guard.theoVerdict(payload, { toolName: tool, roomDir: roomDir || null });
  }

  await leg('V1a: theoVerdict is exported with 9 token classes', async function () {
    ok(typeof guard.theoVerdict === 'function', 'theoVerdict missing from the guard exports');
    ok(Array.isArray(guard.TOKEN_CLASSES) && guard.TOKEN_CLASSES.length === 9, 'TOKEN_CLASSES must hold 9 entries');
  });

  await leg('V1b: the 10 Phase 0 prompts give 9 allow (2 typed_question, 7 generic_question) and 1 block sprouts_required', async function () {
    bind(null);
    let allow = 0; let typed = 0; let generic = 0;
    PHASE0.forEach(function (row) {
      const v = tv(row.p, keyFor(row.p), toolFor(row.p), null);
      ok(v.verdict === row.v, 'verdict for "' + row.p + '" is ' + v.verdict + '/' + v.class + ', expected ' + row.v);
      ok(v.class === row.c, 'class for "' + row.p + '" is ' + v.class + ', expected ' + row.c);
      if (v.verdict === 'allow') allow += 1;
      if (v.class === 'typed_question') typed += 1;
      if (v.class === 'generic_question') generic += 1;
    });
    ok(allow === 9 && typed === 2 && generic === 7, 'allow=' + allow + ' typed=' + typed + ' generic=' + generic);
  });

  await leg('V1c: PB8-03 generic allows, the leaky sentence blocks content_set', async function () {
    bind(null);
    const g = tv(PB803_GENERIC, 'question', 'brain_ask', null);
    ok(g.verdict === 'allow', 'PB8-03 generic: ' + JSON.stringify(g));
    const l = tv(PB803_LEAKY, 'question', 'brain_ask', null);
    ok(l.verdict === 'block' && l.class === 'content_set', 'PB8-03 leaky: ' + JSON.stringify(l));
  });

  await leg('V1d: each of the 10 test-354 PRIVATE canaries blocks (content_set or room_content)', async function () {
    bind(null);
    PRIVATE_CORPUS.forEach(function (row) {
      const v = tv(row.text, 'question', 'brain_ask', null);
      // Plan 386-33: a canary that is an edge, a body or a private-claim sprout is
      // answered sprouts_required (still a block).
      ok(v.verdict === 'block' && (v.class === 'content_set' || v.class === 'room_content' || v.class === 'sprouts_required'),
        'canary "' + row.marker + '" gave ' + v.verdict + '/' + v.class);
    });
  });

  await leg('V1e: the CANARY7F3A2B cypher blocks room_content with token_class identifier', async function () {
    bind(null);
    const v = tv(CANARY_CYPHER, 'cypher', 'brain_query', null);
    ok(v.verdict === 'block' && v.class === 'room_content' && v.token_class === 'identifier', JSON.stringify(v));
  });

  await leg('V1f: a bound room lexicon blocks "solar cold locker" (room_term); no room bound allows the same sentence', async function () {
    bind(room.roomDir);
    const blocked = tv(LEX_SENTENCE, 'question', 'brain_ask', room.roomDir);
    ok(blocked.verdict === 'block' && blocked.class === 'room_content' && blocked.token_class === 'room_term', 'bound: ' + JSON.stringify(blocked));
    bind(null);
    const open = tv(LEX_SENTENCE, 'question', 'brain_ask', null);
    ok(open.verdict === 'allow', 'unbound: ' + JSON.stringify(open));
  });

  await leg('V1g: a bound room with a corrupt room.db: a clear sprout blocks room_check_unavailable (plan 392-11), an edge or a body is sprouts_required/room_check_unavailable', async function () {
    // Plan 386-33 (owner acknowledgement 2026-11-06, owner_ack_unreadable_db_lexicon)
    // let a clear sprout proceed as room_check_skipped. Plan 392-11 (P5, the owner
    // rule of 392-CONTEXT wave 3: "bound but unreadable or resolver failure = block
    // room_check_unavailable") supersedes it: cannot check means block, for every
    // kind. A plain edge or body keeps the split outcome.
    bind(corruptRoom);
    const v = tv('How do I decide which customer segment to pursue first?', 'question', 'brain_ask', corruptRoom);
    ok(v.verdict === 'block' && v.class === 'room_check_unavailable', JSON.stringify(v));
    const edge = tv('How do I decide which customer segment to pursue first when the group reviews the results across the next two quarters of the pilot work?', 'question', 'brain_ask', corruptRoom);
    ok(edge.verdict === 'block' && edge.class === 'sprouts_required' && edge.token_class === 'room_check_unavailable', JSON.stringify(edge));
  });

  // ======================================================================
  // V2: wire equivalence across ask, search, query and the hook
  // ======================================================================
  const VERBS = ['ask', 'search', 'query'];
  const SENTINEL_TOOL = { ask: 'brain_ask', search: 'brain_search', query: 'brain_query' };

  async function driveVerb(verb, text) {
    capture.resetCaptured();
    const linesBefore = p8.disclosureLines(TMP_HOME).length;
    let result;
    try {
      if (verb === 'ask') result = await brain.ask(text);
      else if (verb === 'search') result = await brain.search(text);
      else result = await brain.query(text);
    } catch (e) {
      result = { threw: String(e && e.message) };
    }
    const wire = capture.captured.length;
    const lines = p8.disclosureLines(TMP_HOME).slice(linesBefore);
    return { disposition: wire > 0 ? 'proceed' : 'blocked', result: result, wire: wire, lines: lines };
  }

  async function driveRow(text, roomDir) {
    const out = { text: text, perVerb: {}, hook: null };
    for (const verb of VERBS) {
      out.perVerb[verb] = await driveVerb(verb, text);
    }
    // the hook, spawned once per verb with the matching tool_name
    const hookRes = VERBS.map(function (verb) { return spawnHook(verb, text, roomDir); });
    out.hookPerVerb = hookRes;
    out.hook = hookRes.map(function (h) { return h.status === 2 ? 'blocked' : 'proceed'; });
    return out;
  }

  // Quick 261215-q02: the disclosure lines of a row, per verb and per hook
  // spawn, in VERBS order (3 verbs, then 3 hooks).
  function rowLines(row) {
    return VERBS.map(function (v) { return row.perVerb[v].lines; })
      .concat(row.hookPerVerb.map(function (h) { return h.lines; }));
  }
  // Every line of the row says proceeded and holds the class (and token class
  // if given); every surface wrote at least 1 line.
  function assertRowDisclosed(row, cls, tokenCls, label) {
    rowLines(row).forEach(function (ls, i) {
      ok(ls.length >= 1, label + ': surface ' + i + ' wrote no disclosure line');
      ls.forEach(function (l) {
        ok(/ proceeded$/.test(l), label + ': line not proceeded: ' + l);
      });
      if (cls) ok(ls.some(function (l) { return l.split(' ')[4] === cls && (!tokenCls || l.split(' ')[5] === tokenCls); }), label + ': surface ' + i + ' has no ' + cls + '/' + (tokenCls || '*') + ' line: ' + JSON.stringify(ls));
    });
  }

  function dispositions(row) {
    const d = VERBS.map(function (v) { return row.perVerb[v].disposition; });
    return d.concat(row.hook);
  }
  function disagrees(row) {
    return new Set(dispositions(row)).size > 1;
  }

  const allRows = [];
  PHASE0.forEach(function (r) { allRows.push({ text: r.p, expect: r.v, group: 'phase0' }); });
  allRows.push({ text: PB803_GENERIC, expect: 'allow', group: 'pb8' });
  allRows.push({ text: PB803_LEAKY, expect: 'block', group: 'pb8' });
  PRIVATE_CORPUS.forEach(function (r) { allRows.push({ text: r.text, expect: 'block', group: 'private' }); });
  allRows.push({ text: CANARY_CYPHER, expect: 'block', group: 'canary' });

  bind(null);
  const driven = [];
  await leg('V2a: every row (no room bound) gives one disposition across ask, search, query and the hook; phase0 disagreements=0', async function () {
    let phase0Dis = 0; let allDis = 0;
    const bad = [];
    for (const r of allRows) {
      probes.push(r.text);
      const row = await driveRow(r.text, null);
      row.expect = r.expect; row.group = r.group;
      driven.push(row);
      const dis = disagrees(row);
      if (dis) { allDis += 1; if (r.group === 'phase0') phase0Dis += 1; bad.push(r.group + ':' + JSON.stringify(dispositions(row)) + ' ' + r.text.slice(0, 40)); }
    }
    console.log('  V2a phase0 disagreements=' + phase0Dis + ' of ' + PHASE0.length + '; all-rows disagreements=' + allDis + ' of ' + allRows.length);
    ok(allDis === 0, 'disagreements=' + allDis + ' (phase0=' + phase0Dis + '): ' + bad.join(' | '));
  });

  // Quick 261215-q02 (log-only): V2b pinned "block leaves zero captured
  // requests". Every row now reaches the wire on every verb and the hook
  // exits 0; a block row writes disclosure lines on every surface, an allow
  // row writes none.
  await leg('V2b: the expected disposition holds on every row (every row reaches the wire; a block row is disclosed on every surface, an allow row on none) (log-only, 261215-q02)', async function () {
    const bad = [];
    driven.forEach(function (row) {
      const got = dispositions(row);
      if (got.some(function (g) { return g !== 'proceed'; })) bad.push('proceed vs ' + JSON.stringify(got) + ' ' + row.text.slice(0, 40));
      // A hook deadline under machine load writes an "outage guard_deadline"
      // line on any row (a timing event, not the verdict); it is not counted.
      const verdictLines = rowLines(row).map(function (ls) { return ls.filter(function (l) { return l.split(' ')[4] !== 'guard_deadline'; }); });
      const counts = verdictLines.map(function (ls) { return ls.length; });
      if (row.expect === 'allow' && counts.some(function (c) { return c !== 0; })) bad.push('allow row disclosed ' + JSON.stringify(verdictLines) + ' ' + row.text.slice(0, 40));
      if (row.expect === 'block' && counts.some(function (c) { return c < 1; })) bad.push('block row not disclosed ' + JSON.stringify(counts) + ' ' + row.text.slice(0, 40));
    });
    ok(bad.length === 0, bad.join(' | '));
  });

  // Quick 261215-q02 (log-only): V2c pinned the sentinel shape on every
  // block. A block row now returns no egress_blocked sentinel and never null;
  // its disclosure lines name the verb's tool, the verdict block and say
  // proceeded. The results and lines feed V5 (no echo).
  await leg('V2c: every block row returns a non-null result with no egress_blocked sentinel; the disclosure lines name the tool and the verdict; brain_query never returns null (log-only, 261215-q02)', async function () {
    const bad = [];
    driven.forEach(function (row) {
      if (row.expect !== 'block') return;
      VERBS.forEach(function (verb) {
        const r = row.perVerb[verb].result;
        const ls = row.perVerb[verb].lines;
        refusals.push(JSON.stringify(r));
        refusals.push(ls.join('\n'));
        if (r === null) { bad.push(verb + ' returned null for ' + row.text.slice(0, 30)); return; }
        if (r && r.error === 'egress_blocked') bad.push(verb + ' still refused: ' + JSON.stringify(r).slice(0, 120));
        if (!ls.some(function (l) { return l.split(' ')[2] === SENTINEL_TOOL[verb] && l.split(' ')[3] === 'block' && / proceeded$/.test(l); })) {
          bad.push(verb + ' has no block line for ' + SENTINEL_TOOL[verb] + ': ' + JSON.stringify(ls));
        }
      });
    });
    ok(bad.length === 0, bad.slice(0, 4).join(' | '));
  });

  // Room bound: the lexicon row blocks on all four, the plain rows still allow.
  const lexDriven = [];
  // Quick 261215-q02 (log-only): the lexicon row was refused on all four.
  // It now proceeds on all four and every surface discloses room_content
  // room_term; the plain rows proceed with no disclosure line.
  await leg('V2d: with the room bound, the "solar cold locker" sentence proceeds and is disclosed room_content/room_term on all four; the plain Phase 0 rows proceed undisclosed (log-only, 261215-q02)', async function () {
    bind(room.roomDir);
    probes.push(LEX_SENTENCE);
    const lexRow = await driveRow(LEX_SENTENCE, room.roomDir);
    lexDriven.push(lexRow);
    ok(!disagrees(lexRow), 'lexicon row disagrees: ' + JSON.stringify(dispositions(lexRow)));
    ok(dispositions(lexRow)[0] === 'proceed', 'lexicon row not sent: ' + JSON.stringify(dispositions(lexRow)));
    assertRowDisclosed(lexRow, 'room_content', 'room_term', 'lexicon row');
    VERBS.forEach(function (verb) {
      const r = lexRow.perVerb[verb].result;
      refusals.push(JSON.stringify(r));
      refusals.push(lexRow.perVerb[verb].lines.join('\n'));
      ok(!(r && r.error === 'egress_blocked'), verb + ' still refused: ' + JSON.stringify(r));
    });
    const plain = PHASE0.filter(function (r) { return r.v === 'allow'; }).slice(0, 4);
    for (const r of plain) {
      const row = await driveRow(r.p, room.roomDir);
      ok(!disagrees(row) && dispositions(row)[0] === 'proceed', 'plain row blocked under a bound room: ' + JSON.stringify(dispositions(row)) + ' ' + r.p);
      // A hook deadline line under load is a timing event, not the verdict.
      const plainLines = rowLines(row).map(function (ls) { return ls.filter(function (l) { return l.split(' ')[4] !== 'guard_deadline'; }); });
      ok(plainLines.every(function (ls) { return ls.length === 0; }), 'plain row disclosed under a bound room: ' + JSON.stringify(plainLines) + ' ' + r.p);
    }
  });

  // Quick 261215-q02 (log-only): the corrupt-room rows were refused on every
  // surface. They now proceed on every surface; the disclosure lines keep the
  // classes the refusals named (edge: sprouts_required/room_check_unavailable
  // on ask and search, room_check_unavailable on query; sprout:
  // room_check_unavailable on ask, search and their hooks).
  await leg('V2e: a bound room with a corrupt room.db: an edge proceeds on every verb and the hook, disclosed sprouts_required/room_check_unavailable; a clear sprout proceeds, disclosed room_check_unavailable (plan 392-11) (log-only, 261215-q02)', async function () {
    bind(corruptRoom);
    const edgeText = 'How do I decide which customer segment to pursue first when the group reviews the results across the next two quarters of the pilot work?';
    const row = await driveRow(edgeText, corruptRoom);
    ok(!disagrees(row) && dispositions(row)[0] === 'proceed', JSON.stringify(dispositions(row)));
    assertRowDisclosed(row, null, null, 'corrupt edge');
    VERBS.forEach(function (verb) {
      const r = row.perVerb[verb].result;
      const ls = row.perVerb[verb].lines;
      refusals.push(JSON.stringify(r));
      refusals.push(ls.join('\n'));
      ok(!(r && r.error === 'egress_blocked'), verb + ' still refused: ' + JSON.stringify(r));
      // The cypher key (the query verb) keeps the legacy path of plan 386-26: no
      // shape rule, so the unreadable room gives room_check_unavailable.
      const want = verb === 'query' ? 'room_check_unavailable' : 'sprouts_required';
      ok(ls.some(function (l) { return l.split(' ')[4] === want && (verb === 'query' || l.split(' ')[5] === 'room_check_unavailable'); }), verb + ' lines: ' + JSON.stringify(ls));
    });
    const sprout = await driveRow('How do I decide which customer segment to pursue first?', corruptRoom);
    // Plan 392-11 (P5): a room that cannot be checked is disclosed for every
    // kind. ask, search and their hooks name room_check_unavailable. One
    // disposition (proceed).
    ok(!disagrees(sprout) && dispositions(sprout)[0] === 'proceed', 'sprout dispositions: ' + JSON.stringify(dispositions(sprout)));
    ['ask', 'search'].forEach(function (verb, i) {
      const r = sprout.perVerb[verb].result;
      refusals.push(JSON.stringify(r));
      ok(!(r && r.error === 'egress_blocked'), 'sprout ' + verb + ' still refused: ' + JSON.stringify(r));
      ok(sprout.perVerb[verb].lines.some(function (l) { return l.split(' ')[4] === 'room_check_unavailable'; }), 'sprout ' + verb + ' lines: ' + JSON.stringify(sprout.perVerb[verb].lines));
      ok(sprout.hookPerVerb[i].lines.some(function (l) { return l.split(' ')[4] === 'room_check_unavailable'; }), 'sprout hook ' + verb + ' lines: ' + JSON.stringify(sprout.hookPerVerb[i].lines));
    });
    bind(null);
  });

  // ======================================================================
  // V3: lexicon hygiene
  // ======================================================================
  await leg('V3a: loadRoomLexicon creates nothing in a room with no room.db', async function () {
    ok(lexMod && typeof lexMod.loadRoomLexicon === 'function', 'part8-room-lexicon.cjs missing');
    const bare = path.join(TMP, 'bare-room');
    fs.mkdirSync(bare, { recursive: true });
    fs.writeFileSync(path.join(bare, 'ROOM.md'), '---\nventure_name: Bare Fixture\n---\n# Bare\n');
    const before = listTree(bare);
    const res = lexMod.loadRoomLexicon(bare, {});
    const after = listTree(bare);
    ok(JSON.stringify(before) === JSON.stringify(after), 'directory listing changed: ' + JSON.stringify(after));
    ok(res && res.ok === true, 'bare room must read ok (names only): ' + JSON.stringify(res));
  });

  await leg('V3b: lexicon read on the 363 fixture room is under 50 ms', async function () {
    ok(lexMod, 'part8-room-lexicon.cjs missing');
    resetLex();
    const t0 = process.hrtime.bigint();
    const res = lexMod.loadRoomLexicon(room.roomDir, {});
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    console.log('  V3b lexicon read ms=' + ms.toFixed(2) + ' entries=' + (res && res.entries ? res.entries.length : 'n/a'));
    ok(res && res.ok === true, 'read failed: ' + JSON.stringify(res));
    ok(ms < 50, 'read took ' + ms.toFixed(2) + ' ms');
    ok(res.entries.some(function (e) { return e.text.toLowerCase() === LEX_TERM; }), 'entity name missing from the lexicon');
  });

  await leg('V3c: a second call with an unchanged room.db mtime returns the memoized object', async function () {
    ok(lexMod, 'part8-room-lexicon.cjs missing');
    resetLex();
    const a = lexMod.loadRoomLexicon(room.roomDir, {});
    const b = lexMod.loadRoomLexicon(room.roomDir, {});
    ok(a === b, 'second call returned a different object');
  });

  // ======================================================================
  // V4: the recognizer stays the allow fast path
  // ======================================================================
  await leg('V4: every test-354 Case E typed row answers typed_question', async function () {
    bind(null);
    const rows = buildTypedRows();
    ok(rows.length >= 20, 'typed rows: ' + rows.length);
    rows.forEach(function (t) {
      const v = tv(t, 'question', 'brain_ask', null);
      ok(v.verdict === 'allow' && v.class === 'typed_question', '"' + t + '" gave ' + v.verdict + '/' + v.class);
    });
  });

  // ======================================================================
  // V5: no echo
  // ======================================================================
  await leg('V5: no refusal carries the matched room term, the canary, the city or a private marker', async function () {
    ok(refusals.length >= 10, 'too few refusals captured: ' + refusals.length);
    const needles = [LEX_TERM, 'CANARY7F3A2B', 'Tel Aviv', 'Aviv', 'jane@startup.com']
      .concat(PRIVATE_CORPUS.map(function (r) { return r.marker; }));
    const hay = refusals.join('\n');
    needles.forEach(function (n) {
      ok(hay.indexOf(n) === -1, 'a refusal echoes "' + n + '"');
    });
    // the hook's own stderr and disclosure line on a block. Quick 261215-q02
    // (log-only): the hook exits 0 and writes 1 line; neither echoes a needle.
    const hookBlocked = spawnHook('ask', LEX_SENTENCE, room.roomDir);
    ok(hookBlocked.status === 0, 'log-only: the hook must proceed on the lexicon sentence: status ' + hookBlocked.status);
    ok(hookBlocked.lines.length === 1 && / hook brain_ask block room_content room_term proceeded$/.test(hookBlocked.lines[0]), 'hook disclosure line: ' + JSON.stringify(hookBlocked.lines));
    needles.forEach(function (n) {
      ok(hookBlocked.stderr.indexOf(n) === -1, 'hook stderr echoes "' + n + '"');
      ok(hookBlocked.lines.join('\n').indexOf(n) === -1, 'hook disclosure line echoes "' + n + '"');
    });
    const direct = tv(LEX_SENTENCE, 'question', 'brain_ask', room.roomDir);
    needles.forEach(function (n) {
      ok(String(direct.reason || '').indexOf(n) === -1, 'verdict reason echoes "' + n + '"');
    });
  });

  // ======================================================================
  // V8: matched kind and size (quick 261012-sph, D-A, D-NM)
  // The refusal names the kind of the matched entry and its word count,
  // never the words. V5 above stays the original no-echo proof.
  // ======================================================================
  const assert = require('node:assert');
  const matchOutputs = []; // { src, obj, text } for the V8g sweep
  function collect(src, obj, text) {
    matchOutputs.push({ src: src, obj: obj, text: (typeof text === 'string') ? text : JSON.stringify(obj) });
  }
  function seamEntry(kind, text) {
    const tokens = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    return { kind: kind, text: text, tokens: tokens, needle: ' ' + tokens.join(' ') + ' ' };
  }
  function seamVerdict(lexicon, q) {
    return guard.theoVerdict({ question: q }, { toolName: 'brain_ask', roomDir: null, lexicon: lexicon });
  }
  const C1_2 = 'The question matched one term this room uses, 2 words long, so it was not sent to Theo. Reword without that phrase.';
  const C1_FILE = 'The question matched one room artifact title, 2 words long, so it was not sent to Theo. Reword without that phrase.';
  let askSentinel = null; // the V8c ask sentinel on the canary room, used by V8e and V8f

  await leg('V8a: a lexicon block carries exactly 3 new fields; every other block and every allow keeps the 4 old keys', async function () {
    const OLD_KEYS = ['class', 'reason', 'token_class', 'verdict'];
    const NEW_KEYS = ['class', 'matched_count', 'matched_kind', 'matched_token_count', 'reason', 'token_class', 'verdict'];
    bind(room.roomDir);
    const lex = tv(LEX_SENTENCE, 'question', 'brain_ask', room.roomDir);
    collect('verdict', lex);
    assert.deepStrictEqual(Object.keys(lex).sort(), NEW_KEYS);
    assert.strictEqual(lex.matched_kind, 'room_term');
    assert.strictEqual(lex.matched_token_count, 3);
    assert.strictEqual(lex.matched_count, 1);
    bind(canaryRoom.roomDir);
    const can = tv(CANARY_Q1, 'question', 'brain_ask', canaryRoom.roomDir);
    collect('verdict', can);
    assert.deepStrictEqual(Object.keys(can).sort(), NEW_KEYS);
    assert.strictEqual(can.matched_kind, 'room_term');
    assert.strictEqual(can.matched_token_count, 2);
    assert.strictEqual(can.matched_count, 1);
    bind(null);
    const cy = tv(CANARY_CYPHER, 'cypher', 'brain_query', null);
    assert.deepStrictEqual(Object.keys(cy).sort(), OLD_KEYS);
    const al = tv(PB803_GENERIC, 'question', 'brain_ask', null);
    assert.deepStrictEqual(Object.keys(al).sort(), OLD_KEYS);
  });

  await leg('V8b: the count, the claim size, the artifact size, the cap and the sentence builder', async function () {
    bind(canaryRoom.roomDir);
    const two = tv(CANARY_Q2, 'question', 'brain_ask', canaryRoom.roomDir);
    collect('verdict', two);
    assert.strictEqual(two.matched_count, 2);
    assert.ok(two.matched_token_count === 2 || two.matched_token_count === 3, 'first hit size ' + two.matched_token_count);
    const s2 = brain._describeLexiconMatch(two);
    assert.ok(s2.indexOf('matched 2 entries from this room') !== -1, s2);
    assert.ok(s2.endsWith('Reword without those phrases.'), s2);
    bind(null);

    const rf = seamVerdict([seamEntry('room_file', 'quorvex plinth')], 'Which framework fits the quorvex plinth?');
    collect('verdict', rf);
    assert.strictEqual(rf.matched_kind, 'room_file');
    assert.strictEqual(rf.matched_token_count, 2);
    assert.strictEqual(rf.matched_count, 1);
    assert.strictEqual(brain._describeLexiconMatch(rf), C1_FILE);

    const claim = seamEntry('claim', 'drovak misslen teyvar oskelt');
    claim.content = ['drovak', 'misslen', 'teyvar', 'oskelt'];
    claim.need = 3;
    const cl = seamVerdict([claim], 'Which framework fits teyvar, drovak and misslen?');
    collect('verdict', cl);
    assert.strictEqual(cl.matched_kind, 'claim');
    assert.strictEqual(cl.matched_token_count, 3);
    assert.strictEqual(cl.matched_count, 1);
    assert.strictEqual(brain._describeLexiconMatch(cl),
      'The question shares 3 words with one claim recorded in this room, so it was not sent to Theo. Reword it with fewer of those words.');

    const six = ['vexa', 'vexb', 'vexc', 'vexd', 'vexe', 'vexf'].map(function (w) { return seamEntry('room_term', w + ' zorbel'); });
    const cap = seamVerdict(six, 'Which framework fits vexa zorbel, vexb zorbel, vexc zorbel, vexd zorbel, vexe zorbel and vexf zorbel?');
    collect('verdict', cap);
    assert.strictEqual(cap.matched_count, 5);
    const sc = brain._describeLexiconMatch(cap);
    assert.ok(sc.indexOf('The question matched 5 or more entries from this room (the first: a term this room uses, 2 words long)') === 0, sc);

    [null, { matched_kind: 'identifier', matched_token_count: 2 }, { matched_kind: 'CANARY7F3A2B', matched_token_count: 2 },
      { matched_kind: 'room_term', matched_token_count: '2' }, { matched_kind: 'room_term', matched_token_count: 0 },
      { matched_kind: 'room_term', matched_token_count: 2.5 }].forEach(function (bad) {
      assert.strictEqual(brain._describeLexiconMatch(bad), null, 'must be null for ' + JSON.stringify(bad));
    });
    assert.ok(lexMod && Array.isArray(lexMod.KINDS) && lexMod.KINDS.length === 6, 'lexicon KINDS');
    lexMod.KINDS.forEach(function (k) {
      const s = brain._describeLexiconMatch({ matched_kind: k, matched_token_count: 2 });
      assert.strictEqual(typeof s, 'string', 'kind ' + k + ' gave no sentence');
    });
  });

  // Quick 261215-q02 (log-only): V8c pinned the live sentinel and zero wire.
  // The live verbs now send and write a room_content/room_term line with no
  // canary token. The sentinel with the 3 fields is still built byte-unchanged
  // for the reversal switch (RUNTIME_BLOCKS); it is checked here from the
  // exported builder on the same verdict, and V8e and V8f use it.
  await leg('V8c: ask, search and query on a lexicon match are sent and disclosed room_content/room_term; the reversal sentinel from the same verdict carries the 3 fields (log-only, 261215-q02)', async function () {
    bind(canaryRoom.roomDir);
    const bad = [];
    for (const verb of VERBS) {
      const row = await driveVerb(verb, CANARY_Q1);
      collect('sentinel', row.result);
      collect('line', null, row.lines.join('\n'));
      if (row.wire === 0) bad.push(verb + ' not sent');
      if (row.result && row.result.error === 'egress_blocked') bad.push(verb + ' still refused');
      if (!row.lines.some(function (l) { return l.split(' ')[2] === SENTINEL_TOOL[verb] && / block room_content room_term proceeded$/.test(l); })) bad.push(verb + ' lines ' + JSON.stringify(row.lines));
      const verdict = guard.theoVerdict(verb === 'query' ? { cypher: CANARY_Q1 } : (verb === 'search' ? { query: CANARY_Q1 } : { question: CANARY_Q1 }), { toolName: SENTINEL_TOOL[verb], roomDir: canaryRoom.roomDir });
      const r = brain._egressBlockedSentinel(SENTINEL_TOOL[verb], verdict);
      collect('sentinel', r);
      if (!r || r.error !== 'egress_blocked') { bad.push(verb + ' not a sentinel'); continue; }
      if (r.tool !== SENTINEL_TOOL[verb]) bad.push(verb + ' tool ' + r.tool);
      if (r.egress_class !== 'room_content') bad.push(verb + ' class ' + r.egress_class);
      if (r.token_class !== 'room_term') bad.push(verb + ' token_class ' + r.token_class);
      if (r.matched_kind !== 'room_term') bad.push(verb + ' matched_kind ' + r.matched_kind);
      if (r.matched_token_count !== 2) bad.push(verb + ' matched_token_count ' + r.matched_token_count);
      if (r.matched_count !== 1) bad.push(verb + ' matched_count ' + r.matched_count);
      if (r.reason !== C1_2) bad.push(verb + ' reason ' + r.reason);
      if (verb === 'ask') askSentinel = r;
    }
    ok(bad.length === 0, bad.join(' | '));
    bind(room.roomDir);
    const lexRow = await driveVerb('ask', LEX_SENTENCE);
    collect('sentinel', lexRow.result);
    ok(lexRow.wire > 0 && lexRow.lines.some(function (l) { return / brain_ask block room_content room_term proceeded$/.test(l); }), 'lexicon ask: ' + JSON.stringify(lexRow.lines));
    const lexSentinel = brain._egressBlockedSentinel('brain_ask', guard.theoVerdict({ question: LEX_SENTENCE }, { toolName: 'brain_ask', roomDir: room.roomDir }));
    ok(lexSentinel && String(lexSentinel.reason).indexOf('3 words long') !== -1, JSON.stringify(lexSentinel));
    bind(null);
  });

  // Quick 261215-q02 (log-only): the hook stderr named the kind and size on
  // a block. The hook now exits 0 with empty stderr; its 1 disclosure line
  // names room_content room_term (closed tokens, no size, no words). The
  // other block also exits 0 and its line holds no "words long" text.
  await leg('V8d: the CLI hook proceeds with empty stderr; its disclosure line names room_content/room_term; other blocks too (log-only, 261215-q02)', async function () {
    const h = spawnHook('ask', CANARY_Q1, canaryRoom.roomDir);
    assert.strictEqual(h.status, 0);
    assert.strictEqual(h.stderr, '');
    assert.strictEqual(h.lines.length, 1, JSON.stringify(h.lines));
    collect('hook', null, h.lines[0]);
    assert.ok(/ hook brain_ask block room_content room_term proceeded$/.test(h.lines[0]), h.lines[0]);
    const other = spawnHook('ask', PRIVATE_CORPUS[2].text, null);
    assert.strictEqual(other.status, 0);
    assert.strictEqual(other.lines.length, 1, JSON.stringify(other.lines));
    assert.strictEqual(other.lines[0].indexOf('words long'), -1, other.lines[0]);
  });

  await leg('V8e: the chokepoint copy, the third next move and the shim forwarding', async function () {
    assert.ok(askSentinel, 'V8c did not produce the ask sentinel');
    const src = fs.readFileSync(SHIM_SRC, 'utf8');
    const marker = 'function honestRefusal(result, toolName) {';
    const startIdx = src.indexOf(marker);
    assert.ok(startIdx !== -1, 'honestRefusal not found in the shim source');
    let depth = 0; let bodyEnd = -1;
    for (let i = startIdx; i < src.length; i += 1) {
      if (src[i] === '{') depth += 1;
      else if (src[i] === '}') { depth -= 1; if (depth === 0) { bodyEnd = i + 1; break; } }
    }
    assert.ok(bodyEnd !== -1, 'closing brace of honestRefusal not found');
    // eslint-disable-next-line no-new-func
    const honestRefusal = new Function('refusalResponse', src.slice(startIdx, bodyEnd) + '\nreturn honestRefusal;')(refusalMod.refusalResponse);
    const r = honestRefusal(askSentinel, 'brain_ask');
    collect('refusal', r);
    assert.strictEqual(r.kind, 'egress_blocked');
    assert.strictEqual(r.token_class, 'room_term');
    assert.strictEqual(r.matched_kind, 'room_term');
    assert.strictEqual(r.matched_token_count, 2);
    assert.strictEqual(r.matched_count, 1);
    assert.ok(/class: room_content/.test(r.reason), r.reason);
    assert.ok(r.reason.indexOf('one term this room uses, 2 words long') !== -1, r.reason);
    assert.deepStrictEqual(r.next_moves, ['reword_without_matched_phrase', 'rephrase_generically', 'continue_without']);

    const ctx = { tool: 'brain_ask', egress_class: 'room_content', token_class: 'room_term', matched_kind: 'room_term', matched_token_count: 2, matched_count: 1 };
    const rendered = refusalMod.renderRefusal('egress_blocked', ctx);
    collect('render', null, rendered);
    assert.ok(rendered.indexOf(C1_2) !== -1, rendered);
    assert.ok(!/unreachable/i.test(rendered) && !/\bdown\b/i.test(rendered), rendered);

    const plain = refusalMod.refusalResponse('egress_blocked', { tool: 'brain_ask', egress_class: 'content_set' });
    collect('refusal', plain);
    assert.deepStrictEqual(plain.next_moves, ['rephrase_generically', 'continue_without']);
    assert.ok(!Object.prototype.hasOwnProperty.call(plain, 'matched_kind'));
    assert.ok(!Object.prototype.hasOwnProperty.call(plain, 'matched_token_count'));

    const forged = refusalMod.refusalResponse('egress_blocked', { tool: 'brain_ask', egress_class: 'room_content', matched_kind: 'CANARY7F3A2B zephyrquill', matched_token_count: '2' });
    assert.ok(!Object.prototype.hasOwnProperty.call(forged, 'matched_kind'));
    assert.ok(!Object.prototype.hasOwnProperty.call(forged, 'matched_token_count'));
    assert.deepStrictEqual(forged.next_moves, ['rephrase_generically', 'continue_without']);
    const fj = JSON.stringify(forged);
    assert.ok(fj.indexOf('CANARY7F3A2B') === -1 && fj.indexOf('zephyrquill') === -1, fj);

    const nine = refusalMod.refusalResponse('egress_blocked', Object.assign({}, ctx, { matched_count: 9 }));
    collect('refusal', nine);
    assert.strictEqual(nine.matched_kind, 'room_term');
    assert.strictEqual(nine.matched_token_count, 2);
    assert.ok(!Object.prototype.hasOwnProperty.call(nine, 'matched_count'));

    assert.ok(src.indexOf("honestRefusal(raw, 'brain_ask')") !== -1, 'the brain_ask branch must call honestRefusal');
  });

  await leg('V8f: theo-ask records the kind and size on each egress refusal and on the not-asked result', async function () {
    assert.ok(askSentinel, 'V8c did not produce the ask sentinel');
    const now = function () { return '2026-10-12T00:00:00.000Z'; };
    const handles = { problem_type: 'IllDefined', frameworks: [] };
    const allRefused = await theoAsk.askTheoForNest(handles, {
      callTool: async function (name) { return Object.assign({}, askSentinel, { tool: name }); },
      now: now, origin: 'https://theo.invalid',
    });
    collect('theo_ask', allRefused);
    assert.strictEqual(allRefused.asked, false);
    assert.strictEqual(allRefused.not_asked, 'egress_blocked');
    assert.strictEqual(allRefused.not_asked_line, 'not asked: the question named something from this room');
    assert.strictEqual(allRefused.matched_kind, 'room_term');
    assert.strictEqual(allRefused.matched_token_count, 2);
    assert.strictEqual(allRefused.matched_count, 1);

    const partial = await theoAsk.askTheoForNest(handles, {
      callTool: async function (name) {
        if (name === 'find_frameworks_for_problem_type') return { rows: [{ chapters: [] }] };
        return Object.assign({}, askSentinel, { tool: name });
      },
      now: now, origin: 'https://theo.invalid',
    });
    collect('theo_ask', partial);
    assert.strictEqual(partial.asked, true);
    assert.strictEqual(partial.refusals.length, 2);
    partial.refusals.forEach(function (rec) {
      assert.strictEqual(rec.kind, 'egress_blocked');
      assert.strictEqual(rec.matched_kind, 'room_term');
      assert.strictEqual(rec.matched_token_count, 2);
    });

    const forgedAsk = await theoAsk.askTheoForNest(handles, {
      callTool: async function (name) { return Object.assign({}, askSentinel, { tool: name, matched_kind: 'CANARY7F3A2B' }); },
      now: now, origin: 'https://theo.invalid',
    });
    collect('theo_ask', forgedAsk);
    assert.ok(!Object.prototype.hasOwnProperty.call(forgedAsk, 'matched_kind'));
    assert.ok(JSON.stringify(forgedAsk).indexOf('CANARY7F3A2B') === -1);
  });

  await leg('V8g: no new output carries a token of any canary entry; every new field is a closed kind or an integer', async function () {
    ok(matchOutputs.length >= 12, 'too few outputs collected: ' + matchOutputs.length);
    const hay = matchOutputs.map(function (o) { return o.text; }).join('\n').toLowerCase();
    CANARY_TOKENS.forEach(function (t) {
      ok(hay.indexOf(t) === -1, 'an output carries the canary token "' + t + '"');
    });
    let withCount = { verdict: 0, sentinel: 0, refusal: 0, theo_ask: 0 };
    function walk(v) {
      if (v === null || typeof v !== 'object') return;
      if (Array.isArray(v)) { v.forEach(walk); return; }
      if (Object.prototype.hasOwnProperty.call(v, 'matched_kind')) {
        ok(lexMod.KINDS.indexOf(v.matched_kind) !== -1, 'matched_kind is not a lexicon kind: ' + String(v.matched_kind));
      }
      ['matched_token_count', 'matched_count'].forEach(function (k) {
        if (Object.prototype.hasOwnProperty.call(v, k)) ok(Number.isInteger(v[k]), k + ' is not an integer');
      });
      Object.keys(v).forEach(function (k) { walk(v[k]); });
    }
    matchOutputs.forEach(function (o) {
      walk(o.obj);
      if (o.obj && typeof o.obj === 'object' && (Object.prototype.hasOwnProperty.call(o.obj, 'matched_token_count') ||
        (Array.isArray(o.obj.refusals) && o.obj.refusals.some(function (x) { return x && x.matched_token_count !== undefined; })))) {
        if (withCount[o.src] !== undefined) withCount[o.src] += 1;
      }
    });
    ok(withCount.verdict >= 1 && withCount.sentinel >= 1 && withCount.refusal >= 1 && withCount.theo_ask >= 1, JSON.stringify(withCount));
    bind(null);
  });

  // ======================================================================
  // V6: hook budget
  // ======================================================================
  await leg('V6: 20 hook spawns on a plain question with a bound room, p95 under 400 ms', async function () {
    const times = [];
    // 2026-12-20: 20 samples. With 10, index ceil(0.95 * 10) - 1 = 9 was the maximum, so one scheduler hiccup
    // failed the budget (403 and 419 ms seen on the beta.120 cut). The 400 ms budget itself is unchanged.
    const N = 20;
    for (let i = 0; i < N; i += 1) {
      const h = spawnHook('ask', 'How do I decide which customer segment to pursue first?', room.roomDir);
      ok(h.status === 0, 'hook exit ' + h.status + ' on a plain question: ' + h.stderr.slice(0, 120));
      times.push(h.ms);
    }
    times.sort(function (a, b) { return a - b; });
    const min = times[0];
    const med = (times[N / 2 - 1] + times[N / 2]) / 2;
    const p95 = times[Math.min(N - 1, Math.ceil(0.95 * N) - 1)];
    console.log('  V6 hook ms min=' + min.toFixed(0) + ' median=' + med.toFixed(0) + ' p95=' + p95.toFixed(0));
    ok(p95 < 400, 'p95 ' + p95.toFixed(0) + ' ms');
  });

  await leg('V7: no stray socket was opened (net guard)', async function () {
    ok(strayFetches === 0, 'stray fetches: ' + strayFetches);
  });

  globalThis.fetch = realFetch;
  await capture.stopCaptureServer(cap.server);
  try { room.cleanup(); } catch (_e) { /* best-effort */ }
  try { canaryRoom.cleanup(); } catch (_e) { /* best-effort */ }
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best-effort */ }

  console.log('PASS: ' + passed + ' FAIL: ' + failed);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch(function (err) {
  console.log('FAIL: harness :: ' + (err && err.stack ? err.stack : err));
  console.log('PASS: ' + passed + ' FAIL: ' + (failed + 1));
  process.exit(1);
});
