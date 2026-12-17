#!/usr/bin/env node
'use strict';
/*
 * Phase 416 lane L5 (design section 7.3, 7.4): the birth face words.
 *
 *   W0  theo-ask NOT_ASKED_LINES.at_birth is 'not asked: Theo has not been asked about this section yet'.
 *   F1  the BRIEF of a new room holds 'Theo: Theo has not been asked about this section yet. The move above comes from'
 *       and not the reason code at_birth; room birth stdout says 'Theo not asked yet' and not 'just created'.
 *   F2  the triple formatter line reads 'FeyMinto Theo face: not asked (Theo has not been asked about this section yet)'.
 *   F3  the theo face, at_birth: why it fits is 'Nothing to fit yet: Theo has not been asked about this section yet.'
 *       and limitations is 'Theo has not been asked about this section yet, so this face carries no Theo guidance.';
 *       every other reason keeps the old two texts.
 *
 * The room is born under an isolated HOME (tests/helpers/isolated-home-36925.cjs). Synthetic text only. Hyphens only.
 */
const assert = require('node:assert/strict');
const path = require('node:path');

try { require('node:sqlite'); } catch (_e) {
  process.stdout.write('SKIP test-416-birth-face-words.cjs (node:sqlite unavailable)\n');
  process.exit(77);
}

const ROOT = path.resolve(__dirname, '..');
const { mkIsolatedHome, birthFixtureRoom } = require('./helpers/isolated-home-36925.cjs');
const ask = require(path.join(ROOT, 'lib', 'core', 'feyminto', 'theo-ask.cjs'));
const cap = require(path.join(ROOT, 'lib', 'core', 'feyminto', 'capability.cjs'));
const cs = require(path.join(ROOT, 'lib', 'core', 'feyminto', 'command-sources.cjs'));

const WORDS = 'Theo has not been asked about this section yet';

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try { fn(); console.log('  ok - ' + name); passed += 1; }
  catch (e) { console.log('  FAIL - ' + name + ' :: ' + String((e && e.message) || e).split('\n')[0].slice(0, 400)); failed += 1; }
}

console.log('test-416-birth-face-words');

leg('W0 the at_birth line', () => {
  assert.equal(ask.NOT_ASKED_LINES.at_birth, 'not asked: ' + WORDS);
});

leg('F1 a new room: BRIEF holds the plain sentence, no reason code; birth stdout says Theo not asked yet', () => {
  const iso = mkIsolatedHome('416-l5-f1');
  const out = [];
  const orig = process.stdout.write.bind(process.stdout);
  let born;
  process.stdout.write = (chunk, ...rest) => { out.push(String(chunk)); return true; };
  try { born = birthFixtureRoom({ iso, slug: 'room-416-f1' }); }
  finally { process.stdout.write = orig; }
  const birthLine = out.join('').split('\n').find((l) => l.indexOf('FeyMinto faces written') !== -1) || '';
  assert.ok(birthLine.indexOf('Theo not asked yet') !== -1, 'birth stdout: ' + birthLine);
  assert.ok(birthLine.indexOf('just created') === -1, 'birth stdout has no old words: ' + birthLine);
  const brief = require(path.join(ROOT, 'lib', 'core', 'feyminto', 'brief.cjs'));
  const text = brief.renderBrief({ sectionPath: path.join(born.roomDir, 'problem-definition'), roomDir: born.roomDir });
  const line = text.split('\n').find((l) => l.indexOf('Theo: ') === 0) || '';
  assert.ok(line.indexOf('Theo: ' + WORDS + '. The move above comes from ') === 0, 'BRIEF Theo line: ' + line);
  assert.ok(line.indexOf('at_birth') === -1, 'no reason code in the Theo line: ' + line);
  iso.cleanup();
});

leg('F2 the triple formatter line', () => {
  const F2 = require(path.join(ROOT, 'lib', 'memory', 'triple-context-formatter.cjs'));
  const s = F2.fmtBrainLine({ staleness: 'fresh', age_days: 0, brain_graph_version: 0, face: 'feyminto-theo', asked: false, not_asked_reason: 'at_birth', queries_sent: 0 });
  assert.equal(s, 'FeyMinto Theo face: not asked (' + WORDS + ')');
});

function notAsked(reason) {
  return { asked: false, not_asked: reason, not_asked_line: ask.NOT_ASKED_LINES[reason], queries_sent: 0, asked_at: '2026-10-06T11:59:00.000Z' };
}
function renderFor(reason) {
  return require(path.join(ROOT, 'lib', 'core', 'feyminto', 'theo-face.cjs')).renderTheoFace({
    identity: { ok: true, room_id: 'room-fixture', repaired: false },
    section: 'problem-definition',
    ask: notAsked(reason),
    capabilityFor: cap.capabilityFor,
    sources: cs.sourcesForSection('problem-definition'),
    sectionMarker: cap.sectionMarker,
    now: () => '2026-10-06T12:00:00.000Z',
  });
}

leg('F3 the theo face texts for at_birth, and the old texts for every other reason', () => {
  const b = renderFor('at_birth').body;
  assert.ok(b.indexOf('Nothing to fit yet: ' + WORDS + '.') !== -1, 'why it fits at_birth');
  assert.ok(b.indexOf(WORDS + ', so this face carries no Theo guidance.') !== -1, 'limitations at_birth');
  assert.ok(b.indexOf('Theo was not asked (at_birth)') === -1, 'no old why-it-fits at_birth');
  assert.ok(b.indexOf('(at_birth).') === -1, 'no reason code sentence at_birth');
  for (const reason of ['offline', 'theo_unavailable', 'egress_blocked', 'no_handle_to_send', 'room_not_ready']) {
    const o = renderFor(reason).body;
    assert.ok(o.indexOf('Nothing to fit yet: Theo was not asked (' + reason + ').') !== -1, 'old why-it-fits for ' + reason);
    assert.ok(o.indexOf('Theo was not asked, so this face carries no Theo guidance (' + reason + ').') !== -1, 'old limitations for ' + reason);
  }
});

console.log('');
console.log('test-416-birth-face-words: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
