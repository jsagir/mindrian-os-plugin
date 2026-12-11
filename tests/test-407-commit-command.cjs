#!/usr/bin/env node
'use strict';

/**
 * Phase 407 plan 10 (design tasks T11 and T12) -- the /mos:commit command, its skill
 * mirror, its per-surface behaviour, and the commitment wiring of the four export commands.
 * ==========================================================================
 * Legs K1 to K8 (task 1): the command frontmatter (Form B hitl_stages, job keys, connector),
 * the door sequence in the body, the two surface sections (CLI, Desktop Code tab and Remote
 * Control dispatch the auditor; the Desktop chat offers only the no_audit override), the
 * refusal table, the server dispatch directive with a null verdict (in process), the
 * mirror, the registry row, and the voice and Part 8 fences.
 *
 * The frontmatter is read with the registry parser (scripts/build-command-registry.cjs) for
 * the flat keys and with the shape parser (scripts/check-shape-declaration.cjs) for the
 * nested keys (hitl_stages, connector), so the test reads what the two gates read.
 *
 * K5 runs the gate tools in this process on a capture server (the test-407-commit-door
 * house style): a temp HOME, a hermetic rooms home, one fixture room, one bound session.
 * No network, no Brain (Canon Part 8).
 *
 * Output: one "ok <leg>" line per passing leg, one "FAIL <leg>" line per failing leg.
 * Exit 0 when every leg passes, 1 otherwise. Hyphens only, no em or en dash. CJS.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const COMMAND_REL = 'commands/commit.md';
const SKILL_REL = 'skills/commit/SKILL.md';

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos407-10-'));
const ORIGINAL_CWD = process.cwd();
process.env.HOME = TMP;
process.env.USERPROFILE = TMP;
process.env.MINDRIAN_ROOMS_HOME = path.join(TMP, 'roomshome');
fs.mkdirSync(process.env.MINDRIAN_ROOMS_HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
process.env.MINDRIAN_BRAIN_TIMEOUT_MS = '500';
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.CLAUDE_CODE_SESSION_ID;
delete process.env.MINDRIAN_TEST_MODE;

const registryParser = require(path.join(REPO, 'scripts', 'build-command-registry.cjs'));
const shapeParser = require(path.join(REPO, 'scripts', 'check-shape-declaration.cjs'));
const js = require(path.join(REPO, 'lib', 'core', 'job-sentence.cjs'));

let passed = 0;
let failed = 0;
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('ok ' + name);
  } catch (err) {
    failed += 1;
    const msg = err && err.message ? err.message : String(err);
    console.log('FAIL ' + name);
    console.log('    ' + msg.split('\n').slice(0, 6).join('\n    '));
  }
}

function read(rel) {
  return fs.readFileSync(path.join(REPO, rel), 'utf8');
}

function bodyOf(md) {
  const m = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(md);
  return m ? md.slice(m[0].length) : md;
}

// The text of one "## " section whose heading matches re, up to the next "## " heading.
function sectionOf(body, re) {
  const lines = body.split('\n');
  let start = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (/^## /.test(lines[i]) && re.test(lines[i])) { start = i; break; }
  }
  if (start === -1) return null;
  let end = lines.length;
  for (let j = start + 1; j < lines.length; j += 1) {
    if (/^## /.test(lines[j])) { end = j; break; }
  }
  return lines.slice(start, end).join('\n');
}

// Find each pattern in order; each search starts after the previous match.
function inOrder(text, patterns) {
  let at = 0;
  const missing = [];
  for (const p of patterns) {
    const re = new RegExp(p.source, p.flags.indexOf('g') === -1 ? p.flags + 'g' : p.flags);
    re.lastIndex = at;
    const m = re.exec(text);
    if (!m) { missing.push(String(p)); continue; }
    at = m.index + m[0].length;
  }
  return missing;
}

// The design 4.2 refusal codes, in table order.
const REFUSAL_CODES = [
  'audit_required',
  'audit_stale',
  'audit_incomplete',
  'audit_unanswered',
  'audit_attempts_exhausted',
  'audit_run_unknown',
  'audit_packet_mismatch',
  'commit_confirmed_elsewhere',
  'commit_door_only',
];

// The test-250 doctrine fence list (tests/test-250-doctrine-fence.cjs FORBIDDEN, copied
// verbatim) joined with the Part 12 grade and praise words the shipped voice tests use
// (tests/test-364-entry-points.cjs P6 and tests/test-363-run-quick.cjs).
const DOCTRINE_FORBIDDEN = [
  /silent fallback/i,
  /never mention (failures|this bookkeeping)/i,
  /graceful degradation everywhere/i,
  /never tell (the )?user about degradation/i,
];
const PRAISE = /\b(grade|graded|score|scored|great|excellent|congrat\w*|well done|impressive|fantastic|amazing)\b/i;
const BRAIN_CALL = /\bbrain_[a-z_]+\b|mcp__[a-z0-9_-]*brain|mcp__theo|\btheo_[a-z_]+\b/i;
const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);

// -- in-process gate tools on a capture server (test-407-commit-door house style) ----------
function makeServer() {
  const captured = new Map();
  return {
    captured: captured,
    registerTool: function (name, config, handler) {
      captured.set(name, { config: config || {}, handler: handler });
    },
    server: { getClientCapabilities: function () { return {}; } },
  };
}

function parseResponse(raw) {
  const text = raw && raw.content && raw.content[0] && raw.content[0].text;
  try { return JSON.parse(text); } catch (_e) { return { _unparsed: String(text).slice(0, 300) }; }
}

async function main() {
  const md = fs.existsSync(path.join(REPO, COMMAND_REL)) ? read(COMMAND_REL) : '';
  const body = bodyOf(md);

  await leg('K1 frontmatter: name commit, two hitl_stages (F.0 gate, F.9 ordered), hitl_why, 4 valid job keys, connector excluded with a reason or wired', async () => {
    assert.ok(md.length > 0, COMMAND_REL + ' is missing');
    const fm = registryParser.parseFrontmatter(md);
    assert.equal(fm.name, 'commit');
    const full = shapeParser.parseFrontmatter(md);
    assert.ok(full && typeof full === 'object', 'shape parser read nothing');
    assert.equal(full.hitl_shape, undefined, 'Form B only: no hitl_shape beside hitl_stages');
    assert.ok(Array.isArray(full.hitl_stages), 'hitl_stages is a list');
    assert.equal(full.hitl_stages.length, 2, 'exactly two stages');
    const byShapes = full.hitl_stages.map((s) => JSON.stringify(s.shapes) + ' ' + s.mode).sort();
    assert.deepEqual(byShapes, ['["F.0"] gate', '["F.9"] ordered']);
    for (const st of full.hitl_stages) assert.ok(typeof st.stage === 'string' && st.stage.trim().length > 0, 'stage name');
    assert.ok(typeof full.hitl_why === 'string' && full.hitl_why.trim().length > 0, 'hitl_why');
    const slots = js.slotsFromFrontmatter(fm);
    assert.ok(slots, 'the 3 job slots are present');
    assert.deepEqual(js.slotErrors(slots), []);
    assert.equal(fm[js.FRONTMATTER_KEYS.status], 'provisional');
    const c = full.connector || {};
    if (c.excluded === true) {
      assert.ok(typeof c.reason === 'string' && c.reason.trim().length > 0, 'excluded needs a reason');
    } else {
      const keys = ['connects_to_spine', 'sensor_triggers', 'reach_id', 'sub_mode', 'framework', 'posture', 'hierarchy_rank', 'filing', 'plan_gated', 'web_scope', 'surface'];
      for (const k of keys) assert.ok(Object.prototype.hasOwnProperty.call(c, k), 'wired connector misses ' + k);
    }
  });

  await leg('K2 the body names the door sequence in order: open, decision-auditor, file_audit, draw_findings, gate_answer, reason card, draw_commit, gate_answer approve', async () => {
    const missing = inOrder(body, [
      /commit_decision[^\n]*\bop\b[^\n]*`?open`?/,
      /decision-auditor/,
      /file_audit/,
      /draw_findings/,
      /gate_answer/,
      /reason card/,
      /draw_commit/,
      /gate_answer[^\n]*approve/,
    ]);
    assert.deepEqual(missing, [], 'not found in order: ' + missing.join(', '));
  });

  await leg('K3 (T12) one dispatch section for the CLI, the Desktop Code tab and Remote Control; one Desktop chat section with override no_audit only', async () => {
    const cli = sectionOf(body, /Remote Control/);
    assert.ok(cli, 'no "## " section names Remote Control');
    assert.match(cli, /\bCLI\b/);
    assert.match(cli, /Code tab/);
    assert.match(cli, /Agent tool/);
    assert.match(cli, /subagent_type[^\n]*decision-auditor/);
    assert.match(cli, /audit_request/);
    assert.match(cli, /quoted data/);
    assert.match(cli, /file_audit/);
    const chat = sectionOf(body, /Desktop chat/);
    assert.ok(chat, 'no "## " section names the Desktop chat');
    assert.match(chat, /chat and Cowork are one surface/);
    assert.ok(chat.indexOf('override: "no_audit"') !== -1, 'the Desktop chat section names override: "no_audit"');
    assert.match(chat, /draw_commit/);
    for (const banned of ['Agent tool', 'decision-auditor', 'file_audit']) {
      assert.equal(chat.indexOf(banned), -1, 'the Desktop chat section names ' + banned);
    }
  });

  await leg('K4 each design 4.2 refusal code is stated once with a next step; only a recorded commitment can be named with --commitment', async () => {
    for (const code of REFUSAL_CODES) {
      const rows = body.split('\n').filter((l) => l.startsWith('| `' + code + '` |'));
      assert.equal(rows.length, 1, code + ' has ' + rows.length + ' table rows');
      const cells = rows[0].split('|').map((s) => s.trim()).filter(Boolean);
      assert.ok(cells.length >= 3 && cells[cells.length - 1].length > 0, code + ' row has no next step');
    }
    assert.match(body, /--commitment <id>/);
    assert.match(body, /recorded commitment/);
    assert.match(body, /exploration/);
  });

  await leg('K5 (T12) in process: commit_decision open returns requires_host_dispatch true with verdict null and no verdict, audit or record value', async () => {
    process.chdir(TMP);
    try {
      const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
      const roomDbMod = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
      const gateModule = require(path.join(REPO, 'lib', 'mcp', 'tools', 'gate.cjs'));
      const { buildRoom369, writeRegistry } = require(path.join(__dirname, 'helpers', 'fixture-room-369.cjs'));
      const { writeSessionBinding } = require(path.join(REPO, 'lib', 'core', 'session-binding.cjs'));
      void navigation;
      const built = buildRoom369({
        tmpDir: path.join(TMP, 'rooms', 'k5'),
        slug: 'k5',
        variant: 'wide',
        migrate: true,
        seed: [{ kind: 'claim', text: 'Commit command 407-10 claim stays in this fixture room only.', variant: 'k5-0' }],
      });
      writeRegistry(process.env.MINDRIAN_ROOMS_HOME, [{ slug: built.slug, abs_path: built.roomDir }], built.slug);
      const sid = 'sess-407-10-k5';
      writeSessionBinding(sid, { bound: [built.slug], primary: built.slug, sticky: false }, { home: process.env.MINDRIAN_ROOMS_HOME });
      const db = roomDbMod.openRoomDb(built.roomDir);
      let about = null;
      try {
        const row = db.prepare("SELECT id FROM nodes WHERE id LIKE 'claim:%' ORDER BY rowid LIMIT 1").get();
        about = row && row.id;
      } finally {
        roomDbMod.closeRoomDb(db);
      }
      assert.ok(about, 'fixture claim present');
      const server = makeServer();
      gateModule.register(server, { fallbackRoomDir: built.roomDir });
      const entry = server.captured.get('commit_decision');
      assert.ok(entry, 'commit_decision is registered');
      const res = parseResponse(await entry.handler({ op: 'open', about_node_id: about, commit_verb: 'recommend', statement: 'We recommend the fixture move.' }, { sessionId: sid }));
      assert.equal(res.ok, true, JSON.stringify(res));
      assert.ok(res.dispatch && typeof res.dispatch === 'object', 'dispatch present');
      assert.equal(res.dispatch.requires_host_dispatch, true);
      assert.equal(res.dispatch.verdict, null);
      assert.equal(res.dispatch.agent, 'decision-auditor');
      for (const k of ['verdict', 'audit', 'record']) {
        assert.ok(res[k] === undefined || res[k] === null, 'top-level ' + k + ' carries a value: ' + JSON.stringify(res[k]));
      }
      assert.ok(res.audit_request && /^dar_[0-9a-f]{16}$/.test(res.audit_request.run_id), 'audit_request with a run id');
      assert.equal(res.audit_request.record, undefined, 'the request carries no record');
    } finally {
      process.chdir(ORIGINAL_CWD);
    }
  });

  await leg('K6 skills/commit/SKILL.md exists and build-skill-mirrors --check exits 0', async () => {
    assert.ok(fs.existsSync(path.join(REPO, SKILL_REL)), SKILL_REL + ' is missing');
    const r = spawnSync(process.execPath, [path.join(REPO, 'scripts', 'build-skill-mirrors.cjs'), '--check'], { cwd: REPO, encoding: 'utf8' });
    assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
  });

  await leg('K7 data/command-registry.json holds a commit row with a non-null job_sentence', async () => {
    const reg = JSON.parse(read('data/command-registry.json'));
    const row = reg.commands.find((x) => x.command === 'commit' || x.command === '/mos:commit');
    assert.ok(row, 'no commit row');
    assert.ok(row.job_sentence && typeof row.job_sentence === 'object', 'job_sentence is null');
    const { status, ...slots } = row.job_sentence;
    assert.equal(status, 'provisional');
    assert.deepEqual(js.slotErrors(slots), []);
  });

  await leg('K8 the command and its mirror hold no em or en dash, no Theo or brain_ tool call, no grade or praise word, no test-250 doctrine phrase', async () => {
    const files = [COMMAND_REL, SKILL_REL];
    for (const rel of files) {
      assert.ok(fs.existsSync(path.join(REPO, rel)), rel + ' is missing');
      const text = read(rel);
      assert.equal(text.indexOf(EM), -1, rel + ' has an em dash');
      assert.equal(text.indexOf(EN), -1, rel + ' has an en dash');
      const call = BRAIN_CALL.exec(text);
      assert.equal(call, null, rel + ' names a Brain or Theo tool: ' + (call && call[0]));
      const praise = PRAISE.exec(text);
      assert.equal(praise, null, rel + ' has a grade or praise word: ' + (praise && praise[0]));
      for (const re of DOCTRINE_FORBIDDEN) assert.equal(re.test(text), false, rel + ' matches ' + re);
    }
  });

  // ==============================================================================
  // Task 2: K9 to K12, the four export commands (design 4.7, "Who passes the flag")
  // ==============================================================================

  // The step heading that runs each command's script; the licence section sits before it.
  const EXPORTS = {
    'commands/deck.md': { step: /^## Resolving and running$/m, flagged: /node "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/generate-deck\.cjs" "\$ROOM_DIR" --commitment <id>/ },
    'commands/present.md': { step: /^## Step 2: Generate All 6 Views$/m, flagged: /node "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/generate-presentation\.cjs" room\/ --commitment <id>/ },
    'commands/publish.md': { step: /^## Flow$/m, flagged: /bash "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/publish-ops" deploy "\$ROOM_DIR" --commitment <id>/ },
    'commands/export.md': { step: /^## Generate the PDF$/m, flagged: /python3 "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/render-pdf" \{type\} --room room\/ --commitment <id>/ },
  };
  const LICENCE_HEADING = /Commitment licence \(Phase 407\)/;
  const SCRIPT_CALL = /\b(node|bash|python3|sh|npx)\s+["']?[^\s"']*scripts\//;

  await leg('K9 each export command calls commit_decision list before its script, offers the commitments on one card with an exploration option, and passes --commitment only for the picked ids', async () => {
    for (const [rel, spec] of Object.entries(EXPORTS)) {
      const b = bodyOf(read(rel));
      const sec = sectionOf(b, LICENCE_HEADING);
      assert.ok(sec, rel + ': no "## Commitment licence (Phase 407)" section');
      const headings = b.split('\n').filter((l) => /^## /.test(l) && LICENCE_HEADING.test(l));
      assert.equal(headings.length, 1, rel + ': ' + headings.length + ' licence sections');
      const stepAt = b.search(spec.step);
      assert.ok(stepAt !== -1, rel + ': the script step heading is missing');
      assert.ok(b.indexOf(sec) < stepAt, rel + ': the licence section is not before the script step');
      assert.match(sec, /`commit_decision` tool with op `list`/, rel);
      assert.match(sec, /Empty list[^\n]*as before, with no flag[^\n]*exploration/, rel);
      assert.match(sec, /AskUserQuestion card/, rel);
      assert.ok(sec.indexOf('"None, export as exploration"') !== -1, rel + ': no exploration option');
      assert.match(sec, /`--commitment <id>` after the [^\n]*room path[^\n]* only for the ids the navigator picks/, rel);
      assert.match(sec, /navigator's pick decides/, rel);
      assert.match(sec, /never Larry's reading of the content/, rel);
    }
  });

  await leg('K10 each export command reads the stamp line: <ids> licensed; exploration or no line is exploration said in one line; exit code 3 offers /mos:commit or an exploration export', async () => {
    for (const rel of Object.keys(EXPORTS)) {
      const sec = sectionOf(bodyOf(read(rel)), LICENCE_HEADING) || '';
      assert.ok(sec.indexOf('`commitment-licence: <ids>`') !== -1, rel + ': no licensed stamp line');
      assert.ok(sec.indexOf('`commitment-licence: exploration`') !== -1, rel + ': no exploration stamp line');
      assert.match(sec, /no such line at all, means the output is exploration/, rel);
      assert.match(sec, /one plain line/, rel);
      assert.match(sec, /Exit code 3 means a named id is not a recorded door commitment/, rel);
      assert.match(sec, /`\/mos:commit`/, rel);
      assert.match(sec, /exploration export without the flag/, rel);
      assert.match(sec, /Desktop chat \(chat and Cowork are one surface\)[^\n]*advice only/, rel);
    }
  });

  await leg('K11 the flagged calls sit after the room path; publish deploys the same ids and still generates the exploration views only when index.html is missing; every script call is anchored', async () => {
    for (const [rel, spec] of Object.entries(EXPORTS)) {
      const b = bodyOf(read(rel));
      assert.match(b, spec.flagged, rel + ': flagged call missing');
      const bare = b.split('\n').filter((l) => SCRIPT_CALL.test(l) && l.indexOf('${CLAUDE_PLUGIN_ROOT}') === -1);
      assert.deepEqual(bare, [], rel + ': script call without the plugin-root anchor');
    }
    const pub = bodyOf(read('commands/publish.md'));
    assert.match(pub, /Check if `\$ROOM_DIR\/exports\/presentation\/index\.html` exists\.\n\nIf not: "Let me generate your presentation first\."\n```bash\nnode "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/generate-presentation\.cjs" "\$ROOM_DIR"\n```/, 'publish: the exploration generate-if-missing step changed');
    assert.match(pub, /node "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/generate-presentation\.cjs" "\$ROOM_DIR" --commitment <id>/, 'publish: the licensed views are not generated with the same ids');
    assert.match(pub, /bash "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/publish-ops" deploy "\$ROOM_DIR"\n/, 'publish: the unflagged deploy is gone');
    const exp = bodyOf(read('commands/export.md'));
    assert.match(exp, /python3 "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/render-pdf" \{type\} --room room\/\n/, 'export: the unflagged render-pdf call is gone');
    const pre = bodyOf(read('commands/present.md'));
    assert.match(pre, /node "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/generate-presentation\.cjs" room\/\n/, 'present: the unflagged call is gone');
  });

  await leg('K12 the four mirrors equal the generator output and the four description lines are byte-identical to fc2192ec1', async () => {
    const r = spawnSync(process.execPath, [path.join(REPO, 'scripts', 'build-skill-mirrors.cjs'), '--check'], { cwd: REPO, encoding: 'utf8' });
    assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
    for (const rel of Object.keys(EXPORTS)) {
      const name = path.basename(rel, '.md');
      // The generator rewrites the plugin-root anchor in a mirror (build-skill-mirrors.cjs
      // exception classes), so the body is compared after that one rewrite is undone.
      const LONG_ANCHOR = '${MINDRIAN_OS_ROOT:-${CLAUDE_PLUGIN_ROOT:?MindrianOS install root not found. Set MINDRIAN_OS_ROOT (see lib/core/active-plugin-root.cjs) or run from Claude Code.}}';
      const mirrorBody = bodyOf(read('skills/' + name + '/SKILL.md')).split(LONG_ANCHOR).join('${CLAUDE_PLUGIN_ROOT}');
      assert.ok(mirrorBody === bodyOf(read(rel)), rel + ': the mirror body differs from the command body');
      assert.match(mirrorBody, LICENCE_HEADING, rel + ': the mirror has no licence section');
      const g = spawnSync('git', ['show', 'fc2192ec1:' + rel], { cwd: REPO, encoding: 'utf8' });
      assert.equal(g.status, 0, 'git show fc2192ec1:' + rel + ' failed');
      const was = g.stdout.split('\n').find((l) => l.startsWith('description:'));
      const now = read(rel).split('\n').find((l) => l.startsWith('description:'));
      assert.equal(now, was, rel + ': description line changed');
    }
  });

  console.log('\npassed=' + passed + ' failed=' + failed);
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.log('FAIL harness: ' + (err && err.stack ? err.stack : String(err)));
  process.exit(1);
});
