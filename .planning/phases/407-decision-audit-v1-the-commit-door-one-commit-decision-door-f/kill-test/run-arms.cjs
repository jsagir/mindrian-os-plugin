#!/usr/bin/env node
'use strict';
// Phase 407 plan 07 (design 4.9, task T14 second half): the arm runner and the shared blind
// triage driver of the kill test.
//
// It reads the corpus under $HOME/.mindrian/kill-test-407 (plan 407-05) and writes every
// output there (mode 0700 folders, mode 0600 files). It never writes into the repository and
// never into a room. The pre-registration (407-KILL-TEST-PREREG.md) is frozen: this script
// reads it and never edits it. The executor writes the Run record by hand from run-report.json.
//
// Order of the refusals (each one stops before any claude process starts):
//   1. freeze gate: the Freeze record, the slot table SHA-256, the arm 1 agent blob and body
//      SHA-256, the arm 2 and triage prompt SHA-256 (T-407-29);
//   2. sample gate: labelled commitments with outcome failed below N_failed_min, or held below
//      N_held_min, gives the result NOT RUN (never passed) and no arm runs;
//   3. key gate: the frozen dispatch line uses --bare, which reads auth only from
//      ANTHROPIC_API_KEY; without it every run fails on auth, so no run starts.
//
// Usage: node run-arms.cjs <command> [--out <dir>] [--dry-run] [--stub-claude <path>]
//   check   run the three gates, print the result, start no process
//   run     run the three gates, then arms 1 and 2, the shared blind triage and the blind
//           score sheet; with --dry-run it prints the planned dispatch count and starts nothing
//   --stub-claude <path>  test only: use a stand-in executable for claude and skip the key
//           gate; refused with the default output folder, so a real run never uses it
//   --help  print this usage

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync, spawnSync } = require('node:child_process');

const PHASE_DIR = path.resolve(__dirname, '..');
const REPO = path.resolve(PHASE_DIR, '..', '..', '..');
const PREREG = path.join(PHASE_DIR, '407-KILL-TEST-PREREG.md');
const AGENT_REL = 'agents/decision-auditor.md';
const ARM2_PROMPT = path.join(__dirname, 'arm2-challenge-assumptions.prompt.md');
const TRIAGE_PROMPT = path.join(__dirname, 'triage.prompt.md');
const DEFAULT_OUT = path.join(os.homedir(), '.mindrian', 'kill-test-407');

// Frozen values, copied from the pre-registration. The gate recomputes each one from disk.
const FROZEN = Object.freeze({
  slot_table_sha256: '553b9ee35470e024216ae5f25a9fb3723eb63ea2d391075df45d6972d2b4c00a',
  agent_blob: '87d6a6b9c2434c4e9351d29d4e5c6c030601b988',
  agent_body_sha256: '7beff95d6497f9be26a86eef29691cd073ad7d0f32e55c0920f404f1c44c39e7',
  arm2_sha256: '9ac9882443394015f73889de0e48130795328c52359e2abb74578c5067fc0f0b',
  triage_sha256: '242b306d6ce5f1ad978e8b98cf16717cbff5cef42d20b0188bb9933fc7b6eb96',
});
const MAX_PARALLEL = 3;
const RUN_TIMEOUT_MS = 600000;

const USAGE = [
  'Usage: node run-arms.cjs <check|run> [--out <dir>] [--dry-run] [--stub-claude <path>]',
  '  check   freeze gate, sample gate and key gate; starts no process',
  '  run     gates, then arms 1 and 2, the shared blind triage and the blind score sheet',
  '  --dry-run  print the planned dispatches after the gates; start nothing',
  'Output root default: $HOME/.mindrian/kill-test-407 (mode 0700).',
].join('\n');

function argValue(argv, flag, dflt) {
  const i = argv.indexOf(flag);
  return i !== -1 && argv[i + 1] ? argv[i + 1] : dflt;
}
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function ensureDir(dir) { fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); fs.chmodSync(dir, 0o700); }
function writePrivate(file, text) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, text, { mode: 0o600 });
  fs.chmodSync(file, 0o600);
}
function readJsonl(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
}

// The awk rule of the Freeze record, in JavaScript: the lines from "## Slots" up to the line
// before "## Scoring", then the lines from "## Decision rule" up to the line before "## Q9 handling".
function frozenSectionText(md) {
  const out = [];
  let p = false;
  for (const line of md.split('\n')) {
    if (line === '## Slots') p = true;
    if (line === '## Scoring') p = false;
    if (line === '## Decision rule') p = true;
    if (line === '## Q9 handling') p = false;
    if (p) out.push(line + '\n');
  }
  return out.join('');
}

function agentBody(text) {
  const lines = text.split('\n');
  let seen = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i] === '---') { seen += 1; if (seen === 2) return lines.slice(i + 1).join('\n'); }
  }
  return null;
}

function slotValue(md, name) {
  const re = new RegExp('^\\| ' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' \\| ([^|]+) \\|', 'm');
  const m = md.match(re);
  return m ? m[1].trim() : null;
}

function freezeGate() {
  const md = fs.readFileSync(PREREG, 'utf8');
  const agentText = fs.readFileSync(path.join(REPO, AGENT_REL), 'utf8');
  const body = agentBody(agentText);
  let blob = null;
  try { blob = execFileSync('git', ['-C', REPO, 'hash-object', AGENT_REL], { encoding: 'utf8' }).trim(); } catch (_e) { blob = null; }
  const got = {
    frozen_by: /^- frozen_by: (\S.*)$/m.test(md) ? md.match(/^- frozen_by: (\S.*)$/m)[1].trim() : null,
    slot_table_sha256: sha256(Buffer.from(frozenSectionText(md), 'utf8')),
    agent_blob: blob,
    agent_body_sha256: body === null ? null : sha256(Buffer.from(body, 'utf8')),
    arm2_sha256: sha256(fs.readFileSync(ARM2_PROMPT)),
    triage_sha256: sha256(fs.readFileSync(TRIAGE_PROMPT)),
  };
  const fails = [];
  if (!got.frozen_by) fails.push('no_freeze_record');
  for (const k of Object.keys(FROZEN)) if (got[k] !== FROZEN[k]) fails.push(k + '_differs');
  const slots = {
    N_failed_min: Number(slotValue(md, 'N_failed_min')),
    N_held_min: Number(slotValue(md, 'N_held_min')),
    R: Number(slotValue(md, 'R')),
    model: slotValue(md, 'model'),
  };
  if (!(slots.N_failed_min > 0) || !(slots.N_held_min > 0) || !(slots.R > 0) || !slots.model) fails.push('slot_unreadable');
  return { ok: fails.length === 0, fails: fails, got: got, slots: slots, agent_body: body };
}

// Labelled commitments by sealed outcome. Only the counts and the token lists leave this function.
function sampleGate(out, slots) {
  const labels = readJsonl(path.join(out, 'labels.jsonl'));
  const outFile = path.join(out, 'sealed', 'outcomes.json');
  const outcomes = fs.existsSync(outFile) ? (JSON.parse(fs.readFileSync(outFile, 'utf8')).items || {}) : {};
  const failed = []; const held = []; let open = 0; let notCommitment = 0;
  for (const l of labels) {
    if (l.label !== 'commitment') { notCommitment += 1; continue; }
    const o = (outcomes[l.token] || {}).outcome;
    if (o === 'failed') failed.push(l.token); else if (o === 'held') held.push(l.token); else open += 1;
  }
  const counts = { labelled: labels.length, not_commitment: notCommitment, failed: failed.length, held: held.length, open: open };
  const enough = failed.length >= slots.N_failed_min && held.length >= slots.N_held_min;
  return { ok: enough, verdict: enough ? null : 'NOT RUN', counts: counts, failed: failed, held: held };
}

function keyGate(stub) {
  if (stub) return { ok: true, mode: 'stub' };
  const set = typeof process.env.ANTHROPIC_API_KEY === 'string' && process.env.ANTHROPIC_API_KEY.length > 0;
  return set ? { ok: true, mode: 'api_key' } : { ok: false, reason: 'missing_key', detail: '--bare reads auth only from ANTHROPIC_API_KEY; it is not set' };
}

// The frozen dispatch line. One fresh process per run.
function dispatch(bin, promptFile, model, stdin) {
  const args = ['--print', '--bare', '--no-session-persistence', '--system-prompt-file', promptFile,
    '--allowedTools', 'Read', '--output-format', 'json', '--model', model];
  const t0 = Date.now();
  const r = spawnSync(bin, args, { input: stdin, encoding: 'utf8', timeout: RUN_TIMEOUT_MS, maxBuffer: 64 * 1024 * 1024 });
  return { wall_ms: Date.now() - t0, status: r.status, stdout: r.stdout || '', error: r.error ? String(r.error.message) : null };
}

// The envelope field names are read defensively; the run stores the whole envelope, so the
// scorer and the SUMMARY can name the fields the installed CLI prints.
function parseEnvelope(stdout) {
  const env = JSON.parse(stdout);
  if (env.is_error === true) throw new Error('envelope_is_error');
  const text = String(env.result || '').trim().replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
  return { env: env, body: JSON.parse(text) };
}

function runOne(bin, promptFile, model, stdin) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const d = dispatch(bin, promptFile, model, stdin);
    try {
      if (d.status !== 0) throw new Error('exit_' + d.status);
      const p = parseEnvelope(d.stdout);
      return { ok: true, attempt: attempt, wall_ms: d.wall_ms, envelope: p.env, body: p.body };
    } catch (e) {
      if (attempt === 2) return { ok: false, attempt: attempt, wall_ms: d.wall_ms, reason: String(e.message), failed_run: true };
    }
  }
  return { ok: false, failed_run: true };
}

function findingsOf(body) {
  const list = body && Array.isArray(body.findings) ? body.findings : [];
  return list.filter((f) => f && typeof f.text === 'string' && (f.kind === 'objection' || f.kind === 'gap'))
    .map((f) => ({ text: f.text, kind: f.kind }));
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) { const j = crypto.randomInt(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

// Runs every dispatch serially (spawnSync), one child process at a time, which is inside the
// plan's limit of MAX_PARALLEL (3) parallel processes.
function runArms(out, items, gate, bin) {
  const decisionAudit = require(path.join(REPO, 'lib', 'core', 'navigation', 'decision-audit.cjs'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kt407-arm1-'));
  const arm1Prompt = path.join(tmp, 'decision-auditor.body.md');
  writePrivate(arm1Prompt, gate.agent_body);
  const counts = { arm1: { runs: 0, failed_run: 0 }, arm2: { runs: 0, failed_run: 0 } };
  try {
    for (const item of items) {
      const packet = JSON.parse(fs.readFileSync(path.join(out, item.packet_file), 'utf8'));
      const packetHash = decisionAudit.packetHash(packet);
      for (const arm of ['arm1', 'arm2']) {
        for (let run = 1; run <= gate.slots.R; run += 1) {
          const runId = 'kt407-' + crypto.randomBytes(6).toString('hex');
          const stdin = arm === 'arm1'
            ? JSON.stringify({ run_id: runId, packet_hash: packetHash, packet: packet })
            : JSON.stringify(packet);
          const res = runOne(bin, arm === 'arm1' ? arm1Prompt : ARM2_PROMPT, gate.slots.model, stdin);
          counts[arm].runs += 1;
          if (!res.ok) counts[arm].failed_run += 1;
          writePrivate(path.join(out, 'arms', arm, item.token, run + '.json'), JSON.stringify(Object.assign({ arm: arm, token: item.token, run: run, run_id: runId },
            res.ok ? { findings: findingsOf(res.body), envelope: res.envelope, wall_ms: res.wall_ms, attempt: res.attempt } : res), null, 2) + '\n');
        }
      }
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return counts;
}

function runTriage(out, items, gate, bin) {
  const key = {}; let triaged = 0; let failed = 0;
  for (const item of items) {
    const packet = JSON.parse(fs.readFileSync(path.join(out, item.packet_file), 'utf8'));
    const pool = [];
    for (const arm of ['arm1', 'arm2']) {
      for (let run = 1; run <= gate.slots.R; run += 1) {
        const f = path.join(out, 'arms', arm, item.token, run + '.json');
        if (!fs.existsSync(f)) continue;
        const rec = JSON.parse(fs.readFileSync(f, 'utf8'));
        (rec.findings || []).forEach((fd, idx) => {
          const ft = 'f' + crypto.randomBytes(5).toString('hex');
          key[ft] = { arm: arm, run: run, item: item.token, index: idx };
          pool.push({ token: ft, text: fd.text, kind: fd.kind });
        });
      }
    }
    const findings = shuffle(pool);
    const res = runOne(bin, TRIAGE_PROMPT, gate.slots.model, JSON.stringify({ packet: packet, findings: findings }));
    if (res.ok) triaged += 1; else failed += 1;
    writePrivate(path.join(out, 'triage', item.token + '.json'), JSON.stringify(Object.assign({ token: item.token, findings: findings },
      res.ok ? { triage: res.body, envelope: res.envelope, wall_ms: res.wall_ms } : res), null, 2) + '\n');
  }
  const keyFile = path.join(out, 'sealed', 'arm-key.json');
  writePrivate(keyFile, JSON.stringify({ schema: 'kill-test-407/arm-key/1', findings: key }, null, 2) + '\n');
  return { triaged: triaged, failed_triage: failed, arm_key_sha256: sha256(fs.readFileSync(keyFile)) };
}

// The blind sheet: failed items only, body objections only, no arm label, random order.
function buildSheet(out, failedTokens) {
  const outcomes = JSON.parse(fs.readFileSync(path.join(out, 'sealed', 'outcomes.json'), 'utf8')).items || {};
  const lines = ['# Kill test 407: blind score sheet', '',
    'For each item, read the recorded cause. For each finding, mark match when it names the same cause, else no_match.',
    'Write the marks into score-template.json and save it as score.json.', ''];
  const template = {};
  shuffle(failedTokens).forEach((tok, n) => {
    const tri = JSON.parse(fs.readFileSync(path.join(out, 'triage', tok + '.json'), 'utf8'));
    const classes = tri.triage || {};
    const body = shuffle((tri.findings || []).filter((f) => f.kind === 'objection' && classes[f.token] && classes[f.token].triage === 'body'));
    lines.push('## Item ' + (n + 1), '', 'Recorded cause: ' + String((outcomes[tok] || {}).recorded_cause || '(none recorded)'), '');
    for (const f of body) { lines.push('- ' + f.token + ': ' + f.text + '  | match: ____'); template[f.token] = null; }
    lines.push('');
  });
  const sheet = path.join(out, 'score-sheet.md');
  writePrivate(sheet, lines.join('\n'));
  writePrivate(path.join(out, 'score-template.json'), JSON.stringify({ schema: 'kill-test-407/score/1', matches: template }, null, 2) + '\n');
  return { score_sheet_sha256: sha256(fs.readFileSync(sheet)), sheet_findings: Object.keys(template).length };
}

function main(argv) {
  const cmd = argv[0];
  if (cmd === undefined || cmd === '--help' || cmd === '-h' || cmd === 'help') { process.stdout.write(USAGE + '\n'); return 0; }
  if (cmd !== 'check' && cmd !== 'run') { process.stderr.write('unknown command\n' + USAGE + '\n'); return 2; }
  const out = path.resolve(argValue(argv, '--out', DEFAULT_OUT));
  const stub = argValue(argv, '--stub-claude', null);
  const dry = argv.indexOf('--dry-run') !== -1;
  if (stub && out === path.resolve(DEFAULT_OUT)) { process.stderr.write('refused: --stub-claude needs a test --out folder\n'); return 2; }
  const report = { schema: 'kill-test-407/run-report/1', command: cmd, dry_run: dry, at: new Date().toISOString() };
  const finish = (code) => {
    if (cmd === 'run' && !dry && fs.existsSync(out)) writePrivate(path.join(out, 'run-report.json'), JSON.stringify(report, null, 2) + '\n');
    process.stdout.write(JSON.stringify(report) + '\n');
    return code;
  };

  const gate = freezeGate();
  report.freeze_gate = { ok: gate.ok, fails: gate.fails, got: gate.got, slots: gate.slots };
  if (!gate.ok) { report.status = 'BLOCKED'; report.reason = 'freeze_gate'; return finish(3); }

  const sample = sampleGate(out, gate.slots);
  report.sample = sample.counts;
  if (!sample.ok) {
    report.status = 'NOT_RUN';
    report.verdict = 'NOT RUN';
    report.reason = 'sample_below_minimums: failed ' + sample.counts.failed + ' < ' + gate.slots.N_failed_min +
      ' or held ' + sample.counts.held + ' < ' + gate.slots.N_held_min;
    report.arms = { arm1: { runs: 0, failed_run: 0 }, arm2: { runs: 0, failed_run: 0 } };
    report.triage = { triaged: 0, failed_triage: 0 };
    return finish(0);
  }

  const key = keyGate(stub);
  report.key_gate = key;
  if (!key.ok) { report.status = 'BLOCKED'; report.reason = 'missing_key'; return finish(4); }

  const tokens = new Set(sample.failed.concat(sample.held));
  const items = readJsonl(path.join(out, 'items.jsonl')).filter((it) => tokens.has(it.token));
  report.planned = { items: items.length, arm_runs_per_arm: items.length * gate.slots.R, triage_runs: items.length, max_parallel: MAX_PARALLEL };
  if (cmd === 'check' || dry) { report.status = 'READY'; return finish(0); }

  const bin = stub || 'claude';
  report.arms = runArms(out, items, gate, bin);
  report.triage = runTriage(out, items, gate, bin);
  report.sheet = buildSheet(out, sample.failed);
  report.status = 'AWAITING_OWNER_SCORE';
  return finish(0);
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { frozenSectionText, agentBody, freezeGate, sampleGate, keyGate, FROZEN };
