'use strict';
/*
 * Phase 415 plan 01 - the Appendix D entry 50 EDGE VOCABULARY FLOOR test
 * (Canon Part 4; requirement ROOMHUB-04; owner ruling 9 of 2026-12-16: declare
 * EVIDENCES, DEPENDS_ON, ASSUMES, BELONGS_TO and REVERSE_SALIENT; version target
 * v1.31 -> v1.32; entry 50 is DRAFT pending Canon Custodian signature).
 *
 * A floor test pins the amendment's load-bearing text so a later edit cannot
 * weaken it without a red test. It is SLICE-SCOPED: a correct sentence in the
 * wrong Part fails it. It NEVER asserts a raw Appendix D entry count; only
 * per-number membership is a contract.
 *
 * Mirrors tests/test-canon-entry-42-card-answer-confirm-floor.cjs.
 *
 *   C1a Part 4 slice names the five types, the BELONGS_TO endpoint rule and
 *       "Appendix D entry 50".
 *   C1b entry 50 body: the five types, owner ruling 9, the direction contract,
 *       the BELONGS_TO endpoint rule and its regenerable status, NESTED_WITHIN as
 *       room lineage, the Brain ingestion exclusion, owner ruling 10, DRAFT,
 *       entry 44 unchanged, the entry-31 release sentence (RELEASED).
 *   C1c prior entries 1 to 49 are present, per number.
 *   C1d header and footer version are at least 1.32 and agree (numeric compare).
 *   C1e CANON-PHASE-MAP: a v1.32 version-history row naming entry 50 and a
 *       Phase 415 row in the Part 4 table.
 *
 * Hyphens only, no em dash. Canon Part 8: no Brain, no network.
 */

const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

const REPO_ROOT = path.resolve(__dirname, '..');
const canon = fs.readFileSync(path.join(REPO_ROOT, 'docs', 'MINDRIAN-CANON.md'), 'utf8');
const map = fs.readFileSync(path.join(REPO_ROOT, 'docs', 'CANON-PHASE-MAP.md'), 'utf8');

let passed = 0;
let failed = 0;
function ok(name, cond) {
  try {
    assert.ok(cond, name);
    console.log('  ok - ' + name);
    passed += 1;
  } catch (_e) {
    console.log('  FAIL - ' + name);
    failed += 1;
  }
}

function sliceByHeader(text, headerRe, nextRe) {
  const lines = text.split('\n');
  let start = -1;
  for (let i = 0; i < lines.length; i++) { if (headerRe.test(lines[i])) { start = i; break; } }
  if (start === -1) return '';
  let end = lines.length;
  const stop = nextRe || /^## /;
  for (let i = start + 1; i < lines.length; i++) { if (stop.test(lines[i])) { end = i; break; } }
  return lines.slice(start, end).join('\n');
}
const collapse = (s) => s.replace(/\s+/g, ' ');

function sliceEntry(flatAppendix, n) {
  const startRe = new RegExp('(^|\\s)' + n + '\\.\\s+\\*\\*');
  const m = startRe.exec(flatAppendix);
  if (!m) return '';
  const startIdx = m.index + m[0].indexOf(n + '.');
  const nextRe = new RegExp('\\s' + (n + 1) + '\\.\\s+\\*\\*');
  const nm = nextRe.exec(flatAppendix.slice(startIdx + 1));
  const endIdx = nm ? startIdx + 1 + nm.index : flatAppendix.length;
  return flatAppendix.slice(startIdx, endIdx);
}

const FIVE = ['EVIDENCES', 'DEPENDS_ON', 'ASSUMES', 'BELONGS_TO', 'REVERSE_SALIENT'];

const part4 = collapse(sliceByHeader(canon, /^## Part 4 - /));
const appendixD = sliceByHeader(canon, /^## Appendix D/);
const entry50 = sliceEntry(collapse(appendixD), 50);

console.log('Canon Appendix D entry 50 floor (C1)');

// C1a: Part 4 placement.
ok('Part 4 slice is non-empty', part4.length > 0);
for (const t of FIVE) ok('Part 4 names ' + t, part4.includes(t));
ok('Part 4 names Appendix D entry 50', part4.includes('Appendix D entry 50'));
ok('Part 4 states the BELONGS_TO endpoint rule (Artifact to Section)',
  /BELONGS_TO[^.]*Artifact[^.]*Section/.test(part4));

// C1b: entry 50 body.
ok('Appendix D entry 50 heading is present', /^50\.\s+\*\*/m.test(appendixD));
ok('entry 50 body is non-empty', entry50.length > 0);
for (const t of FIVE) ok('entry 50 names ' + t, entry50.includes(t));
ok('entry 50 names owner ruling 9', /owner ruling 9\b/.test(entry50));
ok('entry 50 states it is DRAFT', /DRAFT pending Canon Custodian signature/.test(entry50));
ok('entry 50 direction: EVIDENCES runs from the evidence to the claim',
  /EVIDENCES runs from the evidence to the claim/.test(entry50));
ok('entry 50 direction: DEPENDS_ON and ASSUMES run from the dependent to what it rests on',
  /DEPENDS_ON and ASSUMES run from the dependent node to what it rests on/.test(entry50));
ok('entry 50 direction: BELONGS_TO runs from an Artifact to a Section',
  /BELONGS_TO runs from an Artifact node to a Section node/.test(entry50));
ok('entry 50 direction: REVERSE_SALIENT has the artifact pair and the section pair',
  /REVERSE_SALIENT/.test(entry50) && /artifact pair/.test(entry50) && /section pair/.test(entry50));
ok('entry 50 states the BELONGS_TO endpoint rule and its refusal reason',
  /invalid_edge_endpoint/.test(entry50));
ok('entry 50 states BELONGS_TO is regenerable on rebuild',
  /regenerable/.test(entry50) && /rebuild/.test(entry50));
ok('entry 50 keeps NESTED_WITHIN as the room lineage edge',
  /NESTED_WITHIN/.test(entry50) && /room lineage/.test(entry50));
ok('entry 50 states the Brain ingestion exclusion',
  /BRAIN_INGEST_EXCLUDED_EDGE_TYPES/.test(entry50) && /Brain ingestion/.test(entry50));
ok('entry 50 names owner ruling 10', /owner ruling 10\b/.test(entry50));
ok('entry 50 cites entry 44 as unchanged', /entry 44[^.]*unchanged/.test(entry50));
ok('entry 50 cites entries 22 and 23 as amended in part',
  /entries 22 and 23[^.]*amended in part/.test(entry50));
ok('entry 50 carries the entry-31 release sentence',
  /Entry 31.?s self-binding clause/.test(entry50) && /RELEASED/.test(entry50)
    && /no two-gauge reading was taken or fabricated/.test(entry50));

// C1c: prior entries 1-49 preserved (per number, never a count).
for (let n = 1; n <= 49; n++) {
  const re = new RegExp('^' + n + '\\.\\s+\\*\\*', 'm');
  ok('prior Appendix D entry ' + n + ' is still present', re.test(appendixD));
}

// C1d: version floor (numeric, monotonic).
function versionNum(s) {
  const m = /^(\d+)\.(\d+)$/.exec(s || '');
  return m ? Number(m[1]) * 1000 + Number(m[2]) : -1;
}
const head = /^Version: (\d+\.\d+)$/m.exec(canon);
const foot = /_Mindrian Canon v(\d+\.\d+) - MindrianOS Plugin_/.exec(canon);
ok('header version is >= 1.32', !!head && versionNum(head[1]) >= versionNum('1.32'));
ok('footer version is >= 1.32', !!foot && versionNum(foot[1]) >= versionNum('1.32'));
ok('header and footer versions agree', !!head && !!foot && head[1] === foot[1]);

// C1e: CANON-PHASE-MAP.
ok('CANON-PHASE-MAP has a v1.32 version-history row naming entry 50', /\|\s*v1\.32\s*\|[^\n]*entry 50/.test(map));
const mapPart4 = sliceByHeader(map, /^### Part 4 - /, /^### /);
ok('CANON-PHASE-MAP Part 4 table has a Phase 415 row', /\|[^\n]*Phase 415[^\n]*/.test(mapPart4));

console.log('');
console.log('test-canon-entry-50-edge-vocab-floor: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed > 0 ? 1 : 0);
