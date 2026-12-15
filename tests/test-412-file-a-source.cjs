#!/usr/bin/env node
'use strict';

/**
 * Phase 412 plan 03 (design 412-DESIGN.md r7, section 5.10, D-05, row JOBK-20): Theo's file-a-source recipe is
 * offered by flow at the three intake points, not by job match. The pinned recipe's user_jobs leave out
 * file-meeting (RESEARCH section 9), so a job match never offers it.
 *
 *   F1  commands/file-meeting.md, commands/vault.md (import flow) and commands/research.md (file step) each hold
 *       the exact phrase once, inside the section that runs before the write.
 *   F2  each step holds "word for word", "practice, no method named" and "owner tier, proposed".
 *   F3  build-skill-mirrors --check exits 0 (the mirrors are generated, never hand-edited).
 *   F4  viewContext (method_view file-a-source, next_step) resolves the recipe from the pin with no wire call of its
 *       own: the stub brain-client sees one read, the pinned recipe id only, and step 1 (no step frameworks) reads
 *       "practice, no method named".
 *   F5  the brain_ask payload each step asks for classifies allow on the shim name after step 0c, and method_view is
 *       refused on the wire and on a non-shim name (the key never reaches the wire).
 *   F6  Tri-Polar: the MCP meeting tool's file-meeting reference response (no knowledge_type, no claim_text) holds
 *       the same step.
 *
 * node:test, CJS. No network. No em or en dashes.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test, after } = require('node:test');

// Isolate HOME and the rooms home before any plugin module loads.
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos412-fas-'));
const HOME = path.join(TMP, 'home');
const ROOMS = path.join(TMP, 'rooms');
const ROOM = path.join(ROOMS, 'fas-room');
fs.mkdirSync(HOME);
fs.mkdirSync(ROOMS);
fs.mkdirSync(ROOM);
process.env.HOME = HOME;
process.env.USERPROFILE = HOME;
process.env.MINDRIAN_ROOMS_HOME = ROOMS;
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;

const REPO = path.resolve(__dirname, '..');
after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const PHRASE = 'method_view {name: "file-a-source", depth: "next_step"}';
const MUST = ['word for word', 'practice, no method named', 'owner tier, proposed'];
const SHIM = 'mcp__plugin_mos_mindrian-brain__brain_ask';
// The step body, from its first words to its last (the step number and heading around it may differ per file).
const STEP_RE = /Before filing, ask Theo how to file this source:[\s\S]*?continue filing\./;

// Each command: the heading the step must follow and the heading of the write step it must precede.
const COMMANDS = [
  { file: 'commands/file-meeting.md', from: '## Step 2: Speaker Identification', to: '## Step 2b: Name the meeting and file its transcript' },
  { file: 'commands/vault.md', from: '## Subcommand: import', to: '### Step 2: Run the pipeline' },
  { file: 'commands/research.md', from: '## Stage 6 -- F.1 FILING SELECTOR', to: '## Stage 7 -- WIRING' },
];

const read = (rel) => fs.readFileSync(path.join(REPO, rel), 'utf8');
const count = (hay, needle) => hay.split(needle).length - 1;

// The paragraph that holds the phrase (blank-line separated), or ''.
function stepParagraph(text) {
  const paras = text.split(/\n\s*\n/);
  return paras.find((p) => p.indexOf(PHRASE) !== -1) || '';
}

test('F1: each intake command holds the step once, before its write step', () => {
  for (const c of COMMANDS) {
    const text = read(c.file);
    assert.equal(count(text, PHRASE), 1, c.file + ': the phrase appears exactly once');
    const at = text.indexOf(PHRASE);
    const from = text.indexOf(c.from);
    const to = text.indexOf(c.to);
    assert.ok(from !== -1 && to !== -1, c.file + ': anchor headings exist');
    assert.ok(at > from && at < to, c.file + ': the step sits after "' + c.from + '" and before "' + c.to + '"');
  }
  // research.md has a second filing path (plan-run mode, F.8 basket): it runs Stage 6b before the basket and file-run.
  const research = read('commands/research.md');
  const filing = research.indexOf('### Filing (F.8, only on approval)');
  const ref = research.indexOf('run the Theo step of Stage 6b once', filing);
  const basket = research.indexOf('research-planner.cjs" basket', filing);
  const fileRun = research.indexOf('research-planner.cjs" file-run', filing);
  assert.ok(filing !== -1 && ref > filing && ref < basket && basket < fileRun, 'plan-run filing runs Stage 6b before the basket and file-run');
});

test('F2: each step says the lines word for word, the practice text and the owner tier words', () => {
  for (const c of COMMANDS) {
    const p = stepParagraph(read(c.file));
    assert.ok(p.length > 0, c.file + ': step paragraph found');
    for (const s of MUST) assert.ok(p.indexOf(s) !== -1, c.file + ': step holds "' + s + '"');
    assert.ok(/never confirmed/.test(p), c.file + ': a lesson claim is never confirmed');
    assert.ok(!/[\u2013\u2014]/.test(p), c.file + ': no em or en dash in the step');
  }
});

test('F3: the skill mirrors match their commands', () => {
  const r = spawnSync(process.execPath, [path.join(REPO, 'scripts', 'build-skill-mirrors.cjs'), '--check'], { cwd: REPO, encoding: 'utf8' });
  assert.equal(r.status, 0, 'build-skill-mirrors --check: ' + (r.stdout || '') + (r.stderr || ''));
});

test('F4: method_view file-a-source resolves from the pin; an empty step reads the practice text', async () => {
  const reader = require(path.join(REPO, 'lib', 'brain', 'method-context-reader.cjs'));
  const FAS = JSON.parse(fs.readFileSync(path.join(REPO, 'tests', 'fixtures', '409-theo-readers', 'method_recipe.file-a-source.json'), 'utf8'));
  const pin = require(path.join(REPO, 'lib', 'core', 'theo-method-context.cjs')).loadPin();
  const row = pin.recipes.find((r) => r.recipe_id === 'file-a-source');
  assert.ok(row, 'the committed pin holds file-a-source');
  assert.ok(row.step_frameworks.some((s) => Array.isArray(s) && s.length === 0), 'the pin row has an empty step framework list');
  assert.equal(row.user_jobs.indexOf('file-meeting'), -1, 'file-meeting is not a pinned user job (offer is by flow, D-05)');

  const calls = [];
  const brainClient = {
    methodRecipe: async (a) => { calls.push(['recipe', a]); return { status: 'served', data: FAS }; },
    methodBiases: async (n) => { calls.push(['biases', n]); return { status: 'not_served', data: null }; },
    methodClaims: async (n) => { calls.push(['claims', n]); return { status: 'not_served', data: null }; },
  };
  const mc = await reader.methodContextForAsk({
    methodView: { name: 'file-a-source', depth: 'next_step' },
    envelope: { grounding: {} },
    roomDir: ROOM,
    deps: { brainClient, pin, goalJobId: null },
  });
  assert.deepEqual(calls, [['recipe', { recipe_id: 'file-a-source' }]], 'one read, the pinned recipe id only');
  assert.equal(mc.kind, 'recipe_offer');
  assert.equal(mc.status, 'served');
  assert.equal(mc.recipe.title, 'File a source');
  assert.deepEqual(mc.recipe.step.methods, [], 'step 1 names no method');
  assert.ok(mc.say.some((l) => l.indexOf('(practice, no method named)') !== -1), 'say holds the practice text: ' + JSON.stringify(mc.say));
});

test('F5: the step payload is allowed on the shim and method_view never reaches the wire', () => {
  const guard = require(path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs'));
  const mv = { name: 'file-a-source', depth: 'next_step' };
  for (const c of COMMANDS) {
    const p = stepParagraph(read(c.file));
    const m = /question: "([^"]+)"/.exec(p);
    assert.ok(m, c.file + ': the step names its fixed generic question');
    assert.equal(m[1], 'file a source', c.file + ': the question is the fixed generic text');
    assert.equal(count(p, '`question:'), 1, c.file + ': one question field');
    assert.ok(/Put no words from the source in the call\./.test(p), c.file + ': the step forbids source words in the call');
    const payload = { question: m[1], method_view: mv };
    const v = guard.classify(payload, { toolName: SHIM });
    assert.equal(v.verdict, 'allow', c.file + ': ' + JSON.stringify(v));
    assert.deepEqual(v, guard.classify({ question: m[1] }, { toolName: SHIM }), 'step 0c strips method_view before the scan');
    assert.equal(guard.classify(payload, { toolName: SHIM, wire: true }).class, 'method_view_refused', 'refused on the wire');
    assert.equal(guard.classify(payload, { toolName: 'mcp__theo__brain_ask' }).class, 'method_view_refused', 'refused off the shim');
  }
});

test('F6: the MCP meeting tool reference response carries the same step (Tri-Polar)', async () => {
  const { registerRouterTools } = require(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs'));
  const captured = new Map();
  const server = {
    tool: (name, description, schema, handler) => captured.set(name, { handler }),
    registerTool: (name, config, handler) => captured.set(name, { handler }),
  };
  for (const surface of ['desktop', 'cli']) {
    captured.clear();
    registerRouterTools(server, ROOM, REPO, { full: '' }, surface);
    assert.ok(captured.has('meeting'), surface + ': the meeting tool registered');
    const res = await captured.get('meeting').handler({ command: 'file-meeting' }, {});
    const text = res && res.content && res.content[0] ? res.content[0].text : '';
    assert.ok(text.indexOf('## File Meeting (reference only, nothing written)') !== -1, 'the reference branch answered');
    assert.ok(text.indexOf(PHRASE) !== -1, 'the response names the file-a-source step');
    const p = stepParagraph(text);
    for (const s of MUST) assert.ok(p.indexOf(s) !== -1, 'the response step holds "' + s + '"');
    const body = (s) => {
      const m = STEP_RE.exec(s);
      return m ? m[0].replace(/\s+/g, ' ') : null;
    };
    assert.ok(body(text), 'the response holds the step body');
    assert.equal(body(text), body(read('commands/file-meeting.md')), surface + ': the MCP step equals the CLI command step');
  }
});
