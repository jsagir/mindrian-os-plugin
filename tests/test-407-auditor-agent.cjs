#!/usr/bin/env node
'use strict';
// Phase 407 plan 01 (design task T1, DA407-01): the decision auditor agent.
// Legs A1 to A9: the agent is born read only and excluded (Canon Part 11), it omits the
// project instruction file, it carries a valid job sentence, and it freezes the record keys
// (design 4.5) and the refusal codes (design 4.2) in two machine-readable lines that later
// plans parse. A9 is the mutation control: the same check functions catch a planted fault.
// The two list parsers are exported for the core test of plan 407-03.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const ROOT = path.resolve(__dirname, '..');
const AGENT_REL = 'agents/decision-auditor.md';

const RECORD_KEYS = Object.freeze([
  'run_id', 'packet_hash', 'fresh_context_claimed', 'constraints', 'headline',
  'alternative', 'failure', 'consistency', 'gates', 'findings',
]);
const REFUSAL_CODES = Object.freeze([
  'audit_required', 'audit_stale', 'audit_incomplete', 'audit_unanswered',
  'audit_attempts_exhausted', 'audit_run_unknown', 'audit_packet_mismatch',
  'commit_confirmed_elsewhere', 'commit_door_only',
]);
const METHOD_STEPS = Object.freeze([
  'constraints and known costs', 'strongest alternative', 'failure threshold', 'consistency',
  'closing the gap', 'base and stress case', 'decision gates',
]);
const TRIAGE = Object.freeze(['body', 'backup', 'drop']);

function lines(text) {
  return text.split('\n').map((l) => l.replace(/\r$/, ''));
}

// The comma list of the one line that starts with `<prefix>: `. Throws when the line is
// absent or appears more than once.
function parsePrefixedList(text, prefix) {
  const head = prefix + ': ';
  const hits = lines(text).filter((l) => l.startsWith(head));
  if (hits.length !== 1) throw new Error('expected exactly 1 line starting "' + head + '", found ' + hits.length);
  return hits[0].slice(head.length).split(',').map((s) => s.trim()).filter((s) => s.length > 0);
}
function parseRecordKeys(text) {
  return parsePrefixedList(text, 'RECORD_KEYS');
}
function parseRefusalCodes(text) {
  return parsePrefixedList(text, 'REFUSAL_CODES');
}

function frontmatterLines(text) {
  const ls = lines(text);
  if (ls[0] !== '---') throw new Error('missing opening frontmatter fence');
  const close = ls.findIndex((l, i) => i > 0 && l === '---');
  if (close < 0) throw new Error('missing closing frontmatter fence');
  return { fm: ls.slice(1, close), body: ls.slice(close + 1).join('\n') };
}

function toolsErrors(text) {
  const { parseFrontmatter } = require(path.join(ROOT, 'scripts/build-command-registry.cjs'));
  const fm = parseFrontmatter(text);
  const e = [];
  try {
    assert.deepEqual(fm.tools, ['Read']);
  } catch (_x) {
    e.push('tools is ' + JSON.stringify(fm.tools) + ', expected ["Read"]');
  }
  if (Object.prototype.hasOwnProperty.call(fm, 'allowed-tools')) e.push('allowed-tools key present');
  return e;
}

// Same position rules as tests/test-403-omit-claudemd.cjs checkOmit.
function omitErrors(text) {
  const { fm } = frontmatterLines(text);
  const e = [];
  const keyLines = fm.map((l, i) => (/^omitClaudeMd:/.test(l) ? i : -1)).filter((i) => i >= 0);
  const exact = fm.map((l, i) => (l === 'omitClaudeMd: true' ? i : -1)).filter((i) => i >= 0);
  if (exact.length !== 1 || keyLines.length !== 1) e.push('expected exactly 1 top-level omitClaudeMd: true line');
  let lastList = -1;
  for (let i = 0; i < fm.length; i += 1) {
    if (/^(tools|allowed-tools):\s*$/.test(fm[i])) {
      let j = i + 1;
      while (j < fm.length && /^\s+-\s+/.test(fm[j])) { lastList = Math.max(lastList, j); j += 1; }
    }
  }
  if (exact.length === 1 && exact[0] !== lastList + 1) e.push('key is not directly after the last tools list item');
  if (exact.length === 1 && fm.slice(0, exact[0]).some((l) => /^#.*---/.test(l))) e.push('triple-dash comment precedes the key');
  const connector = fm.findIndex((l) => /^connector:/.test(l));
  if (connector < 0 || (exact.length === 1 && exact[0] >= connector)) e.push('key is not before connector');
  return e;
}

function connectorErrors(text) {
  const { parseConnectorFrontmatter } = require(path.join(ROOT, 'scripts/build-connector-registry.cjs'));
  const c = parseConnectorFrontmatter(text).connector;
  const e = [];
  if (!c || typeof c !== 'object' || Array.isArray(c)) return ['no connector map'];
  if (c.excluded !== true) e.push('connector.excluded is not true');
  if (typeof c.reason !== 'string' || !c.reason.trim()) e.push('connector.reason is missing or blank');
  return e;
}

function jobErrors(text) {
  const { parseFrontmatter } = require(path.join(ROOT, 'scripts/build-command-registry.cjs'));
  const js = require(path.join(ROOT, 'lib/core/job-sentence.cjs'));
  const fm = parseFrontmatter(text);
  const K = js.FRONTMATTER_KEYS;
  const e = [];
  for (const k of [K.when, K.want, K.so, K.status]) {
    if (typeof fm[k] !== 'string' || !fm[k]) e.push('missing ' + k);
  }
  if (fm[K.status] !== 'provisional') e.push(K.status + ' is not provisional');
  e.push(...js.slotErrors({ when: fm[K.when], want: fm[K.want], so: fm[K.so] }));
  return e;
}

function methodSection(text) {
  const { body } = frontmatterLines(text);
  const start = body.search(/^## Method/m);
  if (start < 0) throw new Error('no "## Method" section');
  const rest = body.slice(start + 1);
  const next = rest.search(/^## /m);
  return (next < 0 ? rest : rest.slice(0, next)).toLowerCase();
}

function methodErrors(text) {
  const m = methodSection(text);
  const e = [];
  let at = 0;
  for (const step of METHOD_STEPS) {
    const i = m.indexOf(step, at);
    if (i < 0) { e.push('method step "' + step + '" missing or out of order'); continue; }
    at = i + step.length;
  }
  if (!/decision gates[^\n]*2 to 5|2 to 5[^\n]*gates/.test(m)) e.push('decision gates do not state "2 to 5"');
  const tri = m.indexOf('triage', at);
  if (tri < 0) e.push('triage missing after the decision gates');
  let t = tri < 0 ? at : tri;
  for (const word of TRIAGE) {
    const i = m.indexOf(word, t);
    if (i < 0) { e.push('triage "' + word + '" missing or out of order'); continue; }
    t = i + word.length;
  }
  return e;
}

function forbiddenErrors(text) {
  const e = [];
  if (/\u2014/.test(text)) e.push('em dash');
  if (/\u2013/.test(text)) e.push('en dash');
  if (text.includes('brain_')) e.push('brain_ tool name');
  if (text.includes('mcp__')) e.push('mcp__ name');
  if (/mckinsey/i.test(text)) e.push('firm name');
  if (/hire-your-mck/i.test(text)) e.push('source skill name');
  return e;
}

function readAgent() {
  return fs.readFileSync(path.join(ROOT, AGENT_REL), 'utf8');
}

function none(errors) {
  assert.deepEqual(errors, []);
}

function main() {
  let failed = 0;
  function check(label, fn) {
    try {
      fn();
      console.log('ok: ' + label);
    } catch (e) {
      failed += 1;
      console.log('FAIL: ' + label + ' -- ' + (e && e.message ? e.message : String(e)));
    }
  }

  check('A1 tools is exactly [Read], no allowed-tools key', () => none(toolsErrors(readAgent())));
  check('A2 one omitClaudeMd: true line, after the tools list, before connector', () => none(omitErrors(readAgent())));
  check('A3 connector.excluded true with a non-empty reason', () => none(connectorErrors(readAgent())));
  check('A4 the 4 job keys, provisional, slots valid', () => none(jobErrors(readAgent())));
  check('A5 RECORD_KEYS line holds the 10 record keys in order', () => {
    assert.deepEqual(parseRecordKeys(readAgent()), RECORD_KEYS);
  });
  check('A6 REFUSAL_CODES line holds the 9 refusal codes in order', () => {
    assert.deepEqual(parseRefusalCodes(readAgent()), REFUSAL_CODES);
  });
  check('A7 the 7 method steps and the triage body, backup, drop, in order', () => none(methodErrors(readAgent())));
  check('A8 no em dash, en dash, brain_, mcp__, firm or source skill name', () => none(forbiddenErrors(readAgent())));
  check('A9 mutation control: an added Write tool and a dropped record key are caught', () => {
    const text = readAgent();
    const withWrite = text.replace(/^tools:\n  - Read$/m, 'tools:\n  - Read\n  - Write');
    assert.notEqual(withWrite, text, 'could not plant the Write tool');
    assert.ok(toolsErrors(withWrite).length > 0, 'toolsErrors missed the planted Write tool');
    const dropped = text.replace(/^RECORD_KEYS: (.*), findings$/m, 'RECORD_KEYS: $1');
    assert.notEqual(dropped, text, 'could not drop a record key');
    let caught = false;
    try {
      assert.deepEqual(parseRecordKeys(dropped), RECORD_KEYS);
    } catch (_e) {
      caught = true;
    }
    assert.ok(caught, 'the record key check missed the dropped key');
  });

  if (failed) {
    console.log(failed + ' FAILED');
    process.exit(1);
  }
  console.log('all passed');
}

if (require.main === module) {
  main();
} else {
  module.exports = { parseRecordKeys, parseRefusalCodes, RECORD_KEYS, REFUSAL_CODES };
}
