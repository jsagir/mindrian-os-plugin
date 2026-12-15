#!/usr/bin/env node
'use strict';

/*
 * Quick task 260906-fda -- the classify() step 3b known-tool-shape recognizer.
 *
 * WHY TWO LEGS (same reason test-245-egress-contentless.cjs gives). A
 * unit-only test on classify() is mutation-blind: the classifier can return
 * the right verdict while the production hook still blocks, because the hook
 * is what translates a verdict into an exit code. So this file drives:
 *
 *   LEG 1 (unit): lib/core/part8-egress-guard.cjs::classify() and its exported
 *                 seams directly.
 *   LEG 2 (hook): scripts/part8-egress-guard-hook.cjs as a child process with
 *                 a synthetic PreToolUse envelope on stdin.
 *
 * THREE CLAIMS THIS FILE SETTLES, one line each:
 *   - A genuinely safe call of each shape (find_connections {from,to,maxHops?},
 *     taxonomy_ladder {rung,question_label?}) is allowed.
 *   - The identical payload shape under the wrong tool name is NOT allowed by
 *     this new path.
 *   - A call that step 1's default-deny scan would catch never reaches the new
 *     allow path, proven BOTH through classify()'s own ordering AND by calling
 *     _proveKnownToolShape directly, out of order.
 *
 * Zero-dep: node assert + fs + path + child_process. CJS only. NO em-dashes.
 *
 * License: BSL 1.1.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const GUARD = path.join(ROOT, 'lib', 'core', 'part8-egress-guard.cjs');
const HOOK = path.join(ROOT, 'scripts', 'part8-egress-guard-hook.cjs');

const guard = require(GUARD);

// Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): the
// hook now exits 0 on every guard verdict (except a Brain write) and writes 1
// disclosure line. The spawned hooks get a temporary HOME (HOOK_HOME) so the
// lines never go to the real log; this process keeps its HOME because the
// live tool-name enumeration reads it.
const p8 = require('./helpers/part8-log-only.cjs');
const HOOK_HOME = fs.mkdtempSync(path.join(require('os').tmpdir(), 'fda-hook-home-'));

const FIND = 'mcp__plugin_mos_mindrian-brain__find_connections';
const TAX = 'mcp__plugin_mos_mindrian-brain__taxonomy_ladder';

let checks = 0;
function ok(cond, msg) {
  assert.ok(cond, msg);
  checks++;
}

function verdictOf(payload, toolName) {
  return guard.classify(payload, { toolName: toolName });
}

function expectVerdict(payload, toolName, wantVerdict, wantClass, label) {
  const r = verdictOf(payload, toolName);
  ok(
    r && r.verdict === wantVerdict,
    label + ': expected verdict "' + wantVerdict + '", got ' + JSON.stringify(r)
  );
  if (wantClass) {
    ok(
      r.class === wantClass,
      label + ': expected class "' + wantClass + '", got ' + JSON.stringify(r)
    );
  }
  return r;
}

function expectNotAllow(payload, toolName, label) {
  const r = verdictOf(payload, toolName);
  ok(
    r.verdict !== 'allow',
    label + ': must NOT be allow, got ' + JSON.stringify(r)
  );
  ok(
    r.class !== 'known_tool_shape',
    label + ': must NOT carry class known_tool_shape, got ' + JSON.stringify(r)
  );
  return r;
}

// ---------------------------------------------------------------------------
// LEG 1, Arm A: happy path.
// ---------------------------------------------------------------------------
function armA() {
  console.log('--- Arm A: happy path ---');

  const a1 = expectVerdict({ from: 'Design Thinking', to: 'SWOT' }, FIND, 'allow', 'known_tool_shape', 'find_connections minimal');
  ok(a1.reason === 'find_connections from/to label pair', 'find_connections reason literal must be stable, got ' + a1.reason);

  expectVerdict({ from: 'Design Thinking', to: 'SWOT', maxHops: 3 }, FIND, 'allow', 'known_tool_shape', 'find_connections with maxHops');

  const t1 = expectVerdict({ rung: 'Wicked' }, TAX, 'allow', 'known_tool_shape', 'taxonomy_ladder minimal');
  ok(t1.reason === 'taxonomy_ladder rung enum', 'taxonomy_ladder reason literal must be stable, got ' + t1.reason);

  expectVerdict({ rung: 'UnDefined' }, TAX, 'allow', 'known_tool_shape', 'taxonomy_ladder rung UnDefined');
  expectVerdict({ rung: 'IllDefined', question_label: 'framework sequencing' }, TAX, 'allow', 'known_tool_shape', 'taxonomy_ladder with question_label');
  expectVerdict({ rung: 'WellDefined' }, TAX, 'allow', 'known_tool_shape', 'taxonomy_ladder rung WellDefined');

  console.log('Arm A ok (' + checks + ' assertions cumulative)');
}

// ---------------------------------------------------------------------------
// LEG 1, Arm B: wrong tool name negative.
// ---------------------------------------------------------------------------
function armB() {
  console.log('--- Arm B: wrong tool name ---');

  const wrongNames = [
    'mcp__plugin_mos_mindrian-brain__brain_query',
    'mcp__plugin_mos_mindrian-brain__brain_ask',
    'mcp__plugin_mos_mindrian-brain__find_bottlenecks',
    'mcp__plugin_mos_mindrian-brain__brain_search',
    'Write',
    '',
  ];

  wrongNames.forEach(function (name) {
    expectNotAllow({ from: 'Design Thinking', to: 'SWOT' }, name, 'find_connections shape under wrong name "' + name + '"');
  });

  expectNotAllow({ rung: 'wicked' }, FIND, 'taxonomy_ladder shape under find_connections tool name');
  expectNotAllow({ from: 'Design Thinking', to: 'SWOT' }, TAX, 'find_connections shape under taxonomy_ladder tool name');

  ok(guard._proveKnownToolShape({ from: 'a', to: 'b' }, 'Write') === null, '_proveKnownToolShape must decline for tool name "Write"');
  ok(guard._proveKnownToolShape({ from: 'a', to: 'b' }, null) === null, '_proveKnownToolShape must decline for a null tool name');

  console.log('Arm B ok (' + checks + ' assertions cumulative)');
}

// ---------------------------------------------------------------------------
// LEG 1, Arm C: the smuggling negative, load-bearing.
// ---------------------------------------------------------------------------
function armC() {
  console.log('--- Arm C: smuggling negative (load-bearing) ---');

  const p1 = { from: 'jane@startup.com', to: 'SWOT' };
  expectVerdict(p1, FIND, 'block', 'content_set', 'find_connections with an email in from');
  ok(guard._proveKnownToolShape(p1, FIND) === null, '_proveKnownToolShape must independently refuse the email payload, out of classify() ordering');

  const p2 = { rung: 'wicked', question_label: 'board meeting notes re 2.3M ARR' };
  expectVerdict(p2, TAX, 'block', 'content_set', 'taxonomy_ladder with a financial idiom in question_label');
  ok(guard._proveKnownToolShape(p2, TAX) === null, '_proveKnownToolShape must independently refuse the ARR payload, out of classify() ordering');

  // A from value clean by forbidden-pattern but carrying a newline: not proof.
  expectVerdict({ from: 'Design Thinking\nsecond line', to: 'SWOT' }, FIND, 'ambiguous', 'unknown', 'find_connections with a multi-line from');

  console.log('Arm C ok (' + checks + ' assertions cumulative)');
}

// ---------------------------------------------------------------------------
// LEG 1, Arm D: drift and shape negatives.
// ---------------------------------------------------------------------------
function armD() {
  console.log('--- Arm D: drift and shape negatives ---');

  expectVerdict({ from: 'a', to: 'b', depth: 2 }, FIND, 'ambiguous', 'unknown', 'find_connections with an unrecognized extra key');
  expectVerdict({ from: 'a' }, FIND, 'ambiguous', 'unknown', 'find_connections missing to');
  expectVerdict({ to: 'b' }, FIND, 'ambiguous', 'unknown', 'find_connections missing from');
  expectVerdict({ from: 'a', to: 5 }, FIND, 'ambiguous', 'unknown', 'find_connections with a non-string to');
  expectVerdict({ from: 'a', to: 'b', maxHops: '3' }, FIND, 'ambiguous', 'unknown', 'find_connections with a string maxHops');
  expectVerdict({ from: 'a', to: 'b', maxHops: 2.5 }, FIND, 'ambiguous', 'unknown', 'find_connections with a non-integer maxHops');
  expectVerdict({ from: 'a', to: 'b', maxHops: 0 }, FIND, 'ambiguous', 'unknown', 'find_connections with maxHops of 0');
  expectVerdict({ from: '', to: 'b' }, FIND, 'ambiguous', 'unknown', 'find_connections with an empty-string from');
  expectVerdict({ from: 'x'.repeat(121), to: 'b' }, FIND, 'ambiguous', 'unknown', 'find_connections with a 121-char from');

  expectVerdict({ rung: 'sort-of-wicked' }, TAX, 'ambiguous', 'unknown', 'taxonomy_ladder with an off-enum rung');
  expectVerdict({ rung: 'wicked', label: 'x' }, TAX, 'ambiguous', 'unknown', 'taxonomy_ladder with an unrecognized extra key');
  expectVerdict({ rung: 5 }, TAX, 'ambiguous', 'unknown', 'taxonomy_ladder with a numeric rung');
  expectVerdict({ question_label: 'framework' }, TAX, 'ambiguous', 'unknown', 'taxonomy_ladder missing rung');
  expectVerdict({ rung: 'wicked', question_label: '' }, TAX, 'ambiguous', 'unknown', 'taxonomy_ladder with an empty-string question_label');

  expectVerdict([], FIND, 'ambiguous', 'unknown', 'array payload under find_connections');

  console.log('Arm D ok (' + checks + ' assertions cumulative)');
}

// ---------------------------------------------------------------------------
// LEG 1, Arm E: no-regression re-assertions.
// ---------------------------------------------------------------------------
function armE() {
  console.log('--- Arm E: no-regression ---');

  expectVerdict({}, FIND, 'allow', 'empty_payload', 'empty payload under find_connections tool name');
  expectVerdict({ a: 1 }, FIND, 'ambiguous', 'unknown', 'generic {a:1} under find_connections tool name');
  // 369.2-07 (CODE-07, 2026-10-05): free-form strings are allow or block by content, never ambiguous.
  // History: 354-06 (D-354-EGR) made this string ambiguous (freeform_unproven)
  // because 'pottery' and 'kiln' are not closed-vocabulary tokens; before that
  // it was 'allow' / 'move_set'. The string carries no room-local token, so the
  // one-verdict model allows it as generic_question. Room content stays blocked
  // (legs369207 at LEG 2).
  // Quick 261001-lsd re-pin: was 'lean startup methodology'; 355-08 (f55f004f6)
  // made 'lean startup' a canonical framework phrase in
  // data/framework-names.json, so that payload is now correctly allowed.
  // 'pottery' and 'kiln' are absent from data/ (grep-verified).
  expectVerdict(
    { question: 'pottery kiln methodology' },
    'mcp__plugin_mos_mindrian-brain__brain_ask',
    'allow',
    'generic_question',
    'shipped brain_ask methodology question (no room-local token)'
  );
  expectVerdict(
    { cypher: 'note from jane@startup.com re: 2.3M ARR model' },
    'mcp__plugin_mos_mindrian-brain__brain_query',
    'block',
    'content_set',
    'shipped brain_query content hit'
  );
  ok(
    verdictOf(undefined, FIND).reason === 'non-object payload',
    'undefined payload must keep the "non-object payload" reason'
  );

  console.log('Arm E ok (' + checks + ' assertions cumulative)');
}

// ---------------------------------------------------------------------------
// LEG 1, Arm F: exported seams.
// ---------------------------------------------------------------------------
function armF() {
  console.log('--- Arm F: exported seams ---');

  ok(typeof guard._proveKnownToolShape === 'function', '_proveKnownToolShape must be exported');
  ok(typeof guard._isSafeShortLabel === 'function', '_isSafeShortLabel must be exported');
  ok(typeof guard._hasExactKeys === 'function', '_hasExactKeys must be exported');
  ok(guard.TAXONOMY_RUNGS && guard.TAXONOMY_RUNGS.size === 4, 'TAXONOMY_RUNGS must have exactly 4 members');
  ['UnDefined', 'IllDefined', 'WellDefined', 'Wicked'].forEach(function (r) {
    ok(guard.TAXONOMY_RUNGS.has(r), 'TAXONOMY_RUNGS must contain "' + r + '"');
  });

  console.log('Arm F ok (' + checks + ' assertions cumulative)');
}

function unitLeg() {
  armA();
  armB();
  armC();
  armD();
  armE();
  armF();
  console.log('LEG 1 ok (' + checks + ' assertions)');
}

// ---------------------------------------------------------------------------
// LEG 2: the production hook chain.
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// 369.2-07 (CODE-07, 2026-10-05): the plain-question-green and the
// room-content-red legs. A free-form Theo string is allow or block by content,
// never ambiguous. The room fixture is built through lib/core/navigation.cjs
// (never raw SQL) under os.tmpdir(); the lexicon term is invented, so only the
// bound-room lexicon can block it. legs369207 returns [ok, message] pairs so
// each suite reports through its own assertion style.
// ---------------------------------------------------------------------------
const PLAIN_QUESTION_369207 = 'How do I decide which customer segment to pursue first?';
const ROOM_TERM_369207 = 'solar cold locker';
const ROOM_QUESTION_369207 = 'How should I validate the ' + ROOM_TERM_369207 + ' with resellers?';
const CANARY_369207 = 'CANARY7F3A2B';

function buildLexiconRoom369207() {
  const { buildRoom363 } = require('./helpers/fixture-room-363.cjs');
  const nav = require('../lib/core/navigation.cjs');
  const roomDbMod = require('../lib/core/room-db.cjs');
  const room = buildRoom363({});
  const db = roomDbMod.openRoomDb(room.roomDir, { allowExtension: true });
  try {
    const w = nav.writeEntityNode(db, { entityType: 'technology', name: ROOM_TERM_369207, sessionId: 's3692-07' });
    if (!w || w.ok !== true) throw new Error('369.2-07 fixture: writeEntityNode failed ' + JSON.stringify(w));
  } finally {
    roomDbMod.closeRoomDb(db);
  }
  return room;
}

function spawnHook369207(hookPath, toolName, question, roomDir) {
  const env = Object.assign({}, process.env, { PART8_FORCE_BRAIN_AVAILABLE: '1', HOME: HOOK_HOME, USERPROFILE: HOOK_HOME });
  delete env.CLAUDE_ACTIVE_ROOM;
  if (roomDir) env.CLAUDE_ACTIVE_ROOM = roomDir;
  const linesBefore = p8.disclosureLines(HOOK_HOME).length;
  const r = require('node:child_process').spawnSync(process.execPath, [hookPath], {
    input: JSON.stringify({ tool_name: toolName, tool_input: { question: question }, session_id: 't3692-07', cwd: roomDir || process.cwd() }),
    env: env,
    encoding: 'utf8',
    timeout: 8000,
  });
  return { status: r.status, stderr: r.stderr || '', lines: p8.disclosureLines(HOOK_HOME).slice(linesBefore) };
}

function legs369207(guard, hookPath, askTool) {
  const out = [];
  function t(cond, msg) { out.push([!!cond, msg]); }
  const room = buildLexiconRoom369207();
  try {
    // plain methodology question allowed (369.2 CODE-07)
    const plain = guard.classify({ question: PLAIN_QUESTION_369207 }, { toolName: askTool });
    t(plain && plain.verdict === 'allow' && (plain.class === 'typed_question' || plain.class === 'generic_question'),
      'plain methodology question allowed (369.2 CODE-07): classify got ' + JSON.stringify(plain));
    const plainHook = spawnHook369207(hookPath, askTool, PLAIN_QUESTION_369207, null);
    t(plainHook.status === 0,
      'plain methodology question allowed (369.2 CODE-07): hook exit 0, got ' + plainHook.status + ' stderr=' + JSON.stringify(plainHook.stderr));

    // room content blocked (369.2 CODE-07)
    const roomV = guard.classify({ question: ROOM_QUESTION_369207 }, { toolName: askTool, roomDir: room.roomDir });
    t(roomV && roomV.verdict === 'block' && roomV.class === 'room_content' && roomV.token_class === 'room_term',
      'room content blocked (369.2 CODE-07): bound-room term must block room_content/room_term, got ' + JSON.stringify(roomV));
    // Quick 261215-q02 (log-only): was "hook exit 2 with stderr". The hook now
    // exits 0 with no Part 8 text and writes 1 room_content room_term line.
    const roomHook = spawnHook369207(hookPath, askTool, ROOM_QUESTION_369207, room.roomDir);
    t(p8.hookProceeded(roomHook) && roomHook.lines.length === 1 && / hook brain_ask block room_content room_term proceeded$/.test(roomHook.lines[0]),
      'room content (369.2 CODE-07, log-only 261215-q02): hook exit 0, no Part 8 text, 1 room_content room_term line, got ' + roomHook.status + ' lines=' + JSON.stringify(roomHook.lines));
    t((roomHook.stderr + roomHook.lines.join('\n')).toLowerCase().indexOf(ROOM_TERM_369207) === -1,
      'room content (369.2 CODE-07): stderr and the line must not echo the room term, got ' + JSON.stringify(roomHook.stderr));
    const canaryQ = 'Which framework fits ' + CANARY_369207 + '?';
    const canaryV = guard.classify({ question: canaryQ }, { toolName: askTool, roomDir: null });
    t(canaryV && canaryV.verdict === 'block' && canaryV.token_class === 'identifier',
      'room content blocked (369.2 CODE-07): ' + CANARY_369207 + ' must block with token_class identifier, got ' + JSON.stringify(canaryV));
    // Quick 261215-q02 (log-only): was "hook exit 2". Now exit 0 and 1 line
    // with token class identifier, no canary byte.
    const canaryHook = spawnHook369207(hookPath, askTool, canaryQ, null);
    t(p8.hookProceeded(canaryHook) && canaryHook.lines.length === 1 && / block \S+ identifier proceeded$/.test(canaryHook.lines[0]) && canaryHook.lines[0].indexOf(CANARY_369207) === -1,
      'room content (369.2 CODE-07, log-only 261215-q02): ' + CANARY_369207 + ' hook exit 0 and 1 identifier line, got ' + canaryHook.status + ' lines=' + JSON.stringify(canaryHook.lines));
  } finally {
    room.cleanup();
  }
  return out;
}

function runHook(stdin, extraEnv) {
  const env = Object.assign({}, process.env, { HOME: HOOK_HOME, USERPROFILE: HOOK_HOME }, extraEnv || {});
  const linesBefore = p8.disclosureLines(HOOK_HOME).length;
  const res = spawnSync(process.execPath, [HOOK], { input: stdin, env: env, encoding: 'utf8' });
  return { status: res.status, stderr: res.stderr || '', lines: p8.disclosureLines(HOOK_HOME).slice(linesBefore) };
}

async function hookLeg() {
  console.log('--- LEG 2: part8-egress-guard-hook.cjs child-process exit codes ---');

  if (!fs.existsSync(HOOK)) {
    console.log('SKIP: scripts/part8-egress-guard-hook.cjs absent');
    return;
  }

  const liveness = require('../scripts/check-brain-tool-liveness.cjs');
  const enumeration = await liveness.enumerateLiveBrainTools();
  if (!enumeration.names || enumeration.names.length === 0) {
    console.log('SKIP: enumerateLiveBrainTools returned no live bare tool names');
    return;
  }
  const allScoped = liveness.composeScopedNames(
    enumeration.names,
    liveness.resolvePluginName(),
    liveness.resolveServerName()
  );

  // 369.2-07 (CODE-07, 2026-10-05): plain question green, room content red.
  // Placed before the find_connections SKIP so it still runs when that live
  // name is absent (the SKIP below is pre-existing env behavior).
  const askScoped = allScoped.find(function (n) {
    return n.indexOf('mcp__plugin_') === 0 && n.indexOf('brain_ask') !== -1;
  });
  ok(!!askScoped, 'setup: no live plugin-scoped name found containing "brain_ask"');
  legs369207(guard, HOOK, askScoped).forEach(function (r) { ok(r[0], r[1]); });

  const findScoped = allScoped.find(function (n) {
    return n.indexOf('mcp__plugin_') === 0 && n.indexOf('find_connections') !== -1;
  });
  if (!findScoped) {
    console.log('SKIP: no live plugin-scoped name found containing "find_connections"');
    return;
  }
  const queryScoped = allScoped.find(function (n) {
    return n.indexOf('mcp__plugin_') === 0 && n.indexOf('brain_query') !== -1;
  });
  ok(!!queryScoped, 'setup: no live plugin-scoped name found containing "brain_query"');

  // Case A: the fix itself. Before this change this exited 2.
  const clean = JSON.stringify({
    tool_name: findScoped,
    tool_input: { from: 'Design Thinking', to: 'SWOT' },
    session_id: 'p260906-fda-a',
  });
  const a = runHook(clean, { PART8_FORCE_BRAIN_AVAILABLE: '1' });
  ok(a.status === 0, 'HOOK A: a clean find_connections call must exit 0, got ' + a.status + ' stderr=' + JSON.stringify(a.stderr));
  ok(!/part 8/i.test(a.stderr), 'HOOK A: a clean call must render no Part 8 gate text, got stderr=' + JSON.stringify(a.stderr));

  // Case B: content-carrying, same shape, must still block.
  const dirty = JSON.stringify({
    tool_name: findScoped,
    tool_input: { from: 'jane@startup.com', to: 'SWOT' },
    session_id: 'p260906-fda-b',
  });
  // Quick 261215-q02 (log-only): was "exit 2 with gate text on stderr". The
  // hook now exits 0 with no Part 8 text; the CONTENT-SET verdict is in the 1
  // disclosure line (block content_set), with no payload byte.
  const b = runHook(dirty, { PART8_FORCE_BRAIN_AVAILABLE: '1' });
  ok(p8.hookProceeded(b), 'HOOK B: a content-carrying find_connections call now exits 0 with no Part 8 text (log-only, 261215-q02), got ' + b.status);
  ok(b.lines.length === 1 && / hook find_connections block content_set none proceeded$/.test(b.lines[0]) && b.lines[0].indexOf('jane') === -1,
    'HOOK B: 1 disclosure line "hook find_connections block content_set", got ' + JSON.stringify(b.lines));
  console.log('A1 EVIDENCE (CONTENT-SET verdict, disclosure line): ' + b.lines[0]);

  // Case C: same shape, wrong tool name. This claim ("the shape must not
  // travel across tool names") is really a CLASSIFIER claim, and it still
  // lives at LEG 1 above (Arm A/B's expectNotAllow assertions: verdict is
  // not allow, class is not known_tool_shape for a mismatched tool name).
  // At the HOOK leg, queryScoped is a TRUSTED plugin scope, so a mismatched
  // shape now falls to the classifier's ambiguous/unknown catch-all and
  // proceeds to the shim (exit 0) instead of blocking -- quick task
  // 260917-dgf. Only the hook-leg exit code moves; the classifier-leg
  // "shape does not travel" assertions are untouched.
  if (queryScoped) {
    const wrongTool = JSON.stringify({
      tool_name: queryScoped,
      tool_input: { from: 'Design Thinking', to: 'SWOT' },
      session_id: 'p260906-fda-c',
    });
    const c = runHook(wrongTool, { PART8_FORCE_BRAIN_AVAILABLE: '1' });
    ok(c.status === 0, '260917-dgf: a mismatched-shape ambiguous payload on a TRUSTED scope must exit 0 (proceeds to the shim), got ' + c.status);
  }

  // Case D: Brain-less, the clean call must stay exit 0 too.
  const d = runHook(clean, { PART8_FORCE_BRAIN_AVAILABLE: '0' });
  ok(d.status === 0, 'HOOK D: the clean call must exit 0 Brain-less too, got ' + d.status);

  console.log('LEG 2 ok (' + checks + ' assertions cumulative)');
}

async function main() {
  unitLeg();
  await hookLeg();
  console.log('PASS: test-260906-fda-known-tool-shapes (' + checks + ' assertions)');
  process.exit(0);
}

main().catch(function (e) {
  console.error('FAIL: ' + (e && e.stack ? e.stack : e));
  process.exit(1);
});
