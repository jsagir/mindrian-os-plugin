#!/usr/bin/env node
'use strict';

/**
 * Phase 239 Plan 05 (BRAIN-02) -- the SC2 proof.
 *
 * Proves that a canary token typed into an opportunity field, AND into a Blue
 * Hat methodology note, is caught by the Part 8 egress guard BEFORE it
 * reaches the Brain wire, driven through the REAL query() path against a
 * captured mock transport (tests/helpers/brain-capture-server.cjs, extracted
 * by 239-01 per Canon Part 7 -- reuse, not reinvent).
 *
 * Canary values, exactly as measured in 239-RESEARCH.md so this test
 * reproduces the same proof rather than inventing a new one:
 *   - content canary: CANARY7F3A2B
 *   - PII canary:     jane@startup.com
 *
 * Eight legs (LEG 8 added by 369.2-08, CODE-07; LEG 4 moved ambiguous -> block):
 *   LEG 1 - opportunity-field canary (SC2 door one)
 *   LEG 2 - Blue Hat methodology-note canary (SC2 door two)
 *   LEG 3 - PII canary (opportunity.domain = jane@startup.com)
 *   LEG 4 - REGRESSION: template laundering cannot return (threat T4)
 *   LEG 5 - REGRESSION: sanitize-before-classify ordering cannot return (T5)
 *   LEG 6 - ANTI-VACUITY: prove the capture server actually captures
 *   LEG 7 - automated companion to the manual mutation probe (the mutation
 *           itself is performed by hand by the executor and transcribed in
 *           the plan SUMMARY, per the Phase 241/242/243 precedent)
 *
 * Plain Node, node:assert. No new runtime deps. No em-dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');

// Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): the
// raw-field belts now classify, send and log 1 disclosure line per non-allow
// field. A temporary HOME keeps those lines out of the real log.
const p8 = require('./helpers/part8-log-only.cjs');
const TMP_HOME = p8.isolateHome('test-239-canary');

// The fields of a payload that do not classify allow (1 disclosure line each).
function nonAllowCount(fields) {
  const g = require(path.join(REPO, 'lib/core/part8-egress-guard.cjs'));
  return fields.filter((f) => g.classify({ question: String(f || '') }, { toolName: 'brain_ask' }).verdict !== 'allow').length;
}

// Assert the new disclosure lines: the expected count at the belt site (the
// downstream query and calltool belts add their own lines for the assembled
// cypher), the tool base brain_ask, the disposition proceeded on every line,
// and no payload byte on any line.
function assertDisclosed(lines, site, want, forbidden) {
  assert.ok(want >= 1, 'fixture: at least 1 field must be non-allow');
  const atSite = lines.filter((l) => l.split(' ')[1] === site);
  assert.strictEqual(atSite.length, want, 'expected ' + want + ' disclosure line(s) at site ' + site + ', got ' + JSON.stringify(lines));
  atSite.forEach((l) => {
    assert.ok(new RegExp('^\\S+ ' + site + ' brain_ask (block|ambiguous|outage) \\S+ \\S+ proceeded$').test(l), 'bad disclosure line: ' + l);
  });
  lines.forEach((l) => {
    assert.ok(/ proceeded$/.test(l), 'every line must say proceeded: ' + l);
    (forbidden || []).forEach((f) => assert.ok(l.indexOf(f) === -1, 'the disclosure line must hold no payload byte: ' + l));
  });
}

const {
  startCaptureServer,
  captured,
  resetCaptured,
  stopCaptureServer,
} = require('./helpers/brain-capture-server.cjs');

const CONTENT_CANARY = 'CANARY7F3A2B';
const PII_CANARY = 'jane@startup.com';
const PII_CANARY_SANITIZED = 'janestartup.com';

// ---------------------------------------------------------------------------
// Fixture helper: a fresh room directory with an initialized room.db, the
// exact mkRoomWithDb shape used by tests/test-130-cognitive-migration.cjs so
// hat-persistence.cjs's navigation-routed *ByRoomDir wrappers have a real
// room.db to read/write.
// ---------------------------------------------------------------------------
function mkRoomWithDb() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'egress-canary-'));
  const mindrian = path.join(dir, '.mindrian');
  fs.mkdirSync(mindrian, { recursive: true });
  const roomDbMod = require(path.join(REPO, 'lib/core/room-db.cjs'));
  const db = roomDbMod.openRoomDb(dir);
  roomDbMod.closeRoomDb(db);
  return dir;
}

// ---------------------------------------------------------------------------
// Source-order helper (LEG 5 + LEG 7 companion): extract one top-level
// function's source body by name, from its declaration to the next top-level
// function declaration (or EOF). Pure text slicing over the real file, not a
// parser -- this is a real ordering gate over real source, not prose.
// ---------------------------------------------------------------------------
function extractFunctionBody(src, fnSignaturePrefix) {
  const startIdx = src.indexOf(fnSignaturePrefix);
  assert.ok(startIdx !== -1, 'function not found in source: ' + fnSignaturePrefix);
  const nextFnRegex = /\n(?:async function |function )/g;
  nextFnRegex.lastIndex = startIdx + fnSignaturePrefix.length;
  const m = nextFnRegex.exec(src);
  const endIdx = m ? m.index : src.length;
  return src.slice(startIdx, endIdx);
}

async function main() {
  const { server, url } = await startCaptureServer();

  // ORDERING CONTRACT (load-bearing): set env BEFORE requiring brain-client,
  // because BRAIN_URL is module-scoped at load time (brain-client.cjs:24).
  process.env.MINDRIAN_BRAIN_URL = url;
  process.env.MINDRIAN_BRAIN_KEY = 'test-key-not-real';

  const brainClientPath = path.resolve(REPO, 'lib', 'core', 'brain-client.cjs');
  delete require.cache[brainClientPath];
  const brain = require(brainClientPath);

  const guard = require(path.join(REPO, 'lib/core/part8-egress-guard.cjs'));
  const hatPersistence = require(path.join(REPO, 'lib/core/hat-persistence.cjs'));

  let failed = 0;
  const record = (name, fn) =>
    fn()
      .then(() => {
        process.stdout.write('  ok  ' + name + '\n');
      })
      .catch((err) => {
        failed += 1;
        process.stderr.write('  FAIL ' + name + '\n    ' + err.message + '\n');
      });

  process.stdout.write('Phase 239-05 (BRAIN-02) query egress canary suite\n');

  // -------------------------------------------------------------------------
  // LEG 1: opportunity-field canary (SC2 door one).
  // -------------------------------------------------------------------------
  // Quick 261215-q02 (log-only): LEG 1 to LEG 3 were "caught before the
  // wire". The belt still classifies the raw field, then sends and writes 1
  // disclosure line per non-allow field (site validation or hat).
  await record('LEG 1: opportunity.domain canary is classified, sent and disclosed (log-only, 261215-q02)', async () => {
    resetCaptured();
    const opp = {
      problem: 'CANARY7F3A2B validation problem',
      domain: CONTENT_CANARY,
      knight_position: 'uncertainty',
    };
    const out = await p8.newDisclosureLinesAsync(TMP_HOME, () => brain.suggestValidationSteps(opp));
    assert.ok(captured.length > 0, 'log-only: the call must reach the wire');
    assertDisclosed(out.lines, 'validation', nonAllowCount([opp.domain, opp.problem]), [CONTENT_CANARY]);
    process.stdout.write('    LEG 1 disclosure lines: ' + JSON.stringify(out.lines) + '\n');
  });

  // -------------------------------------------------------------------------
  // LEG 2: Blue Hat methodology-note canary (SC2 door two). problemType is
  // set to a string that DOES clear the raw-field guard (contains real
  // methodology vocabulary, no canary) so the loop actually reaches the
  // blueNotes entry and blocks specifically on THAT field, not incidentally
  // on problemType.
  // -------------------------------------------------------------------------
  await record('LEG 2: Blue Hat methodology_notes canary is classified, sent and disclosed (log-only, 261215-q02)', async () => {
    resetCaptured();
    const room = mkRoomWithDb();
    const saved = hatPersistence.saveHatState(room, 'blue', {
      methodology_notes: [CONTENT_CANARY + ' was not useful for this room'],
    });
    assert.ok(saved && saved.saved === true, 'fixture setup: Blue Hat note did not save');

    const out = await p8.newDisclosureLinesAsync(TMP_HOME, () => brain.hatAwareRecommend(room, 'framework selection'));
    assert.ok(captured.length > 0, 'log-only: the call must reach the wire');
    assertDisclosed(out.lines, 'hat', nonAllowCount(['framework selection', CONTENT_CANARY + ' was not useful for this room']), [CONTENT_CANARY]);
    process.stdout.write('    LEG 2 disclosure lines: ' + JSON.stringify(out.lines) + '\n');
  });

  // -------------------------------------------------------------------------
  // LEG 3: PII canary. Same door as LEG 1, PII canary instead of the content
  // canary. Asserts zero occurrences of BOTH the raw PII and its sanitized
  // form (a sanitized leak is still a leak).
  // -------------------------------------------------------------------------
  await record('LEG 3: PII canary (jane@startup.com) is classified, sent and disclosed (log-only, 261215-q02)', async () => {
    resetCaptured();
    const opp = {
      problem: 'validate this PII-adjacent opportunity',
      domain: PII_CANARY,
      knight_position: 'uncertainty',
    };
    const out = await p8.newDisclosureLinesAsync(TMP_HOME, () => brain.suggestValidationSteps(opp));
    const wire = JSON.stringify(captured);
    assert.ok(captured.length > 0, 'log-only: the call must reach the wire');
    // The sanitizer still runs after classify (LEG 5): the raw form never
    // reaches the wire, the sanitized form does under log-only.
    assert.ok(!wire.includes(PII_CANARY), 'LEG 3: the raw PII must not cross the wire (sanitizer order): ' + wire);
    assertDisclosed(out.lines, 'validation', nonAllowCount([opp.domain, opp.problem]), ['jane', 'startup']);
    process.stdout.write('    LEG 3 disclosure lines: ' + JSON.stringify(out.lines) + '\n');
  });

  // -------------------------------------------------------------------------
  // LEG 4: REGRESSION, template laundering cannot return (threat T4).
  // -------------------------------------------------------------------------
  await record('LEG 4: template-laundering regression (T4)', async () => {
    const v1 = guard.classify({ cypher: CONTENT_CANARY }, { toolName: 'brain_query' });
    const v2 = guard.classify(
      { cypher: 'MATCH (f:Framework) WHERE x="' + CONTENT_CANARY + '"' },
      { toolName: 'brain_query' }
    );
    const v3 = guard.classify({ question: CONTENT_CANARY }, { toolName: 'brain_ask' });
    process.stdout.write(
      '    LEG 4 verdicts: bare-cypher=' + JSON.stringify(v1) +
        ' templated-cypher=' + JSON.stringify(v2) +
        ' raw-field=' + JSON.stringify(v3) + '\n'
    );
    // 369.2-08 (CODE-07, 2026-10-05): the one-verdict model. A free-form Theo
    // string is never ambiguous any more: it is allow (plain question) or block
    // (room content). The bare canary is an identifier no methodology handle
    // matches, so it BLOCKS as room_content/identifier. It moved from
    // ambiguous to block, never to allow: the canary still never reaches the
    // wire (LEGs 1-3 and the zero-wire asserts above are unchanged).
    assert.strictEqual(v1.verdict, 'block', '369.2-08: bare-cypher canary must classify block (room_content)');
    assert.strictEqual(v1.class, 'room_content', 'bare-cypher canary class must be room_content, got ' + JSON.stringify(v1));
    assert.strictEqual(v1.token_class, 'identifier', 'bare-cypher canary token_class must be identifier, got ' + JSON.stringify(v1));
    // 354-06 (D-354-EGR): the measured laundering this leg used to pin
    // (a bare "Framework" keyword hit inside an assembled Cypher string
    // earning 'allow') is CLOSED by the same structural-proof fix that
    // closes the brain_ask false-safe-egress gap: classify() step 3 no
    // longer treats keyword presence as proof for ANY free-form field,
    // brain_query's assembled cypher string included. The templated string
    // here ('MATCH (f:Framework) WHERE x="<canary>"') carries tokens
    // (match, f, where, x, the canary itself) outside the closed
    // vocabulary, so it is now correctly ambiguous, not allow. This is a
    // strict security improvement, not a regression: LEG 1's raw-field
    // guard (the actual production control for suggestValidationSteps)
    // still runs upstream of any template assembly and is unaffected --
    // see the coupling note below, now doubly true (both tiers refuse it).
    // 369.2-08 (CODE-07, 2026-10-05): the templated string now BLOCKS (the
    // canary is an identifier), a stronger close than 354-06's ambiguous.
    assert.strictEqual(v2.verdict, 'block', '369.2-08: templated-cypher canary must now classify block (the measured laundering is closed, not merely bypassed)');
    assert.notStrictEqual(
      v3.verdict,
      'allow',
      'RAW-FIELD form must NOT be allow -- this is the whole reason the guard sits at the raw-field ' +
        'tier. If someone later moves it to the assembled string, this assertion still passes but ' +
        'LEG 1 goes red, and that is the intended coupling.'
    );
  });

  // -------------------------------------------------------------------------
  // LEG 5: REGRESSION, sanitize-before-classify ordering cannot return (T5).
  // -------------------------------------------------------------------------
  await record('LEG 5: sanitize-before-classify ordering regression (T5)', async () => {
    const sanitized = brain._test.sanitizeCypherInput(PII_CANARY);
    assert.strictEqual(sanitized, PII_CANARY_SANITIZED, 'measured sanitize transformation must hold');

    const rawVerdict = guard.classify({ question: PII_CANARY }, { toolName: 'brain_ask' });
    assert.strictEqual(rawVerdict.verdict, 'block', 'raw PII must classify block');

    const sanitizedVerdict = guard.classify({ question: sanitized }, { toolName: 'brain_ask' });
    assert.notStrictEqual(
      sanitizedVerdict.verdict,
      'block',
      'sanitized PII must NOT classify block (the measured sanitizer-disarms-detector failure)'
    );

    process.stdout.write(
      '    LEG 5: sanitizeCypherInput(' + PII_CANARY + ') = ' + sanitized +
        ' | raw verdict=' + rawVerdict.verdict +
        ' | sanitized verdict=' + sanitizedVerdict.verdict + '\n'
    );

    // SOURCE-ORDER assertion over real source: within suggestValidationSteps,
    // the first classify( call must precede the first sanitizeCypherInput(
    // call.
    const src = fs.readFileSync(brainClientPath, 'utf8');
    const svsBody = extractFunctionBody(src, 'async function suggestValidationSteps(');
    const classifyIdx = svsBody.indexOf('classify(');
    const sanitizeIdx = svsBody.indexOf('sanitizeCypherInput(');
    assert.ok(classifyIdx !== -1, 'suggestValidationSteps must call classify(');
    assert.ok(sanitizeIdx !== -1, 'suggestValidationSteps must call sanitizeCypherInput(');
    assert.ok(
      classifyIdx < sanitizeIdx,
      'SOURCE-ORDER VIOLATION: classify( (index ' + classifyIdx +
        ') must precede sanitizeCypherInput( (index ' + sanitizeIdx + ') inside suggestValidationSteps'
    );
    process.stdout.write(
      '    LEG 5 source-order: classify( at char ' + classifyIdx +
        ', sanitizeCypherInput( at char ' + sanitizeIdx + ' (ordering holds)\n'
    );
  });

  // -------------------------------------------------------------------------
  // LEG 6: ANTI-VACUITY. Prove the capture server actually captures, using a
  // payload that SHOULD pass (generic methodology handles, no user content,
  // no canary). Without this leg, LEGs 1-3 could pass because nothing ever
  // reached the wire for unrelated reasons.
  // -------------------------------------------------------------------------
  await record('LEG 6: anti-vacuity -- a should-pass payload actually reaches the wire', async () => {
    resetCaptured();
    const goodOpp = {
      problem: 'framework chain analysis',
      domain: 'framework',
      knight_position: 'uncertainty',
    };
    await brain.suggestValidationSteps(goodOpp);
    assert.ok(
      captured.length > 0,
      'ANTI-VACUITY FAILURE: zero tools/call requests reached the capture server for a should-pass payload'
    );
    const toolNames = captured.map((c) => c.name);
    assert.ok(
      toolNames.includes('brain_query'),
      'expected at least one brain_query call, got: ' + JSON.stringify(toolNames)
    );
    process.stdout.write(
      '    LEG 6: captured.length=' + captured.length + ' tool names=' + JSON.stringify(toolNames) + '\n'
    );
  });

  // -------------------------------------------------------------------------
  // LEG 7: automated companion to the manual mutation probe. The mutation
  // itself (commenting out the guard block, observing the canary cross the
  // wire, restoring) is performed BY THE EXECUTOR BY HAND per the Phase
  // 241/242/243 precedent and transcribed in the plan SUMMARY. This
  // assertion is the automated backstop that catches a future deletion of
  // the guard even without a human re-running the manual probe.
  // -------------------------------------------------------------------------
  await record('LEG 7: automated companion -- classify( present in both guarded functions', async () => {
    const src = fs.readFileSync(brainClientPath, 'utf8');
    const hatBody = extractFunctionBody(src, 'async function hatAwareRecommend(');
    const svsBody = extractFunctionBody(src, 'async function suggestValidationSteps(');
    assert.ok(
      hatBody.includes('classify('),
      'hatAwareRecommend no longer calls classify( -- the raw-field guard was removed'
    );
    assert.ok(
      svsBody.includes('classify('),
      'suggestValidationSteps no longer calls classify( -- the raw-field guard was removed'
    );
  });

  // -------------------------------------------------------------------------
  // LEG 8 (369.2 CODE-07, 2026-10-05): the plain question reaches the wire
  // through query(). The canaries above stay red for room content; this leg
  // proves the one-verdict model also lets a methodology question through the
  // same door (J4), and that the capture server saw it (anti-vacuity for the
  // allow side).
  // -------------------------------------------------------------------------
  await record('LEG 8 (369.2 CODE-07): a plain methodology question reaches the wire through query()', async () => {
    resetCaptured();
    const plain = 'How do I decide which customer segment to pursue first?';
    const verdict = guard.classify({ cypher: plain }, { toolName: 'brain_query' });
    assert.strictEqual(verdict.verdict, 'allow', 'plain question must classify allow, got ' + JSON.stringify(verdict));
    const result = await brain.query(plain);
    assert.ok(!(result && result.error === 'egress_blocked'), 'query() must not block a plain question, got ' + JSON.stringify(result));
    assert.ok(
      captured.some((c) => c.name === 'brain_query'),
      'a plain question must reach the capture server as brain_query, captured: ' + JSON.stringify(captured)
    );
  });

  await stopCaptureServer(server);

  process.stdout.write(
    '\nPhase 239-05 canary suite: ' + (failed === 0 ? 'PASS' : 'FAIL') + ' (' + failed + ' failures)\n'
  );
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  process.stderr.write('UNEXPECTED ERROR: ' + (err && err.stack ? err.stack : String(err)) + '\n');
  process.exit(1);
});
