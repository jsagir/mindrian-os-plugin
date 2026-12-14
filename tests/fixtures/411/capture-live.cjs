#!/usr/bin/env node
'use strict';

/**
 * Phase 411 (Theo meaning search), plan 411-09, design 10, MEAN-18: the one-time live capture.
 *
 * NOT a test. Not in any run-all. Run by hand once:
 *   node tests/fixtures/411/capture-live.cjs
 *
 * Leg A: start local Theo (THEO_ROOT/dist/index.js, stdio) with THEO_HYBRID_SEARCH=1, wait for the encoder, then
 * call brain_ask with fixed invented generic questions until one reply is confident and one is not confident by
 * design 3.3 (decided through bc._test._composeTheoAsk). At most 6 brain_ask calls, a warm-up included.
 * Leg B: a scratch copy of THEO_ROOT/dist and package.json under os.tmpdir(), a node_modules link and no models
 * folder, so the encoder answers files_missing. 1 brain_ask call. Expect search_mode 'lexical' and
 * vector_unavailable.reason 'encoder_files_missing'.
 * Writes live-confident.json, live-unsure.json and live-fallback.json beside this file, each
 * {question, captured_at, theo_build_stamp, reply}, only for a reply that matched its kind.
 *
 * Secrets: the values of the Theo secrets file (~/.secrets/theo-graphrag.env) stay in memory and go only into the
 * Theo child env. This script never prints, logs or writes a value. Any child text it prints (the stderr tail on a
 * failure) first has each value of 6 or more characters replaced by "<redacted>".
 *
 * Part 8: every question is invented and generic. guard.theoVerdict must allow it before it is sent. No room is
 * bound; the plugin modules load with HOME and the rooms home in a scratch folder.
 *
 * THEO_ROOT: env THEO_ROOT, default path.join(os.homedir(), 'Theo'). This file holds no personal path.
 *
 * Exit: 0 when all 3 fixtures were written, 2 when 1 or 2 were written, 3 when none.
 * No em-dashes, no en-dashes.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REAL_HOME = os.homedir();
const REPO = path.resolve(__dirname, '..', '..', '..');
const OUT_DIR = __dirname;
const THEO_ROOT = process.env.THEO_ROOT ? path.resolve(process.env.THEO_ROOT) : path.join(REAL_HOME, 'Theo');
const ENV_FILE = path.join(REAL_HOME, '.secrets', 'theo-graphrag.env');

const QUESTIONS = [
  'When a team sees a trend, it wants to push it to its extreme',
  'what method helps a team decide',
  'what method helps test the riskiest assumption first',
  'When a team studies a market, it wants to find the job a customer hires a product for',
  'which method helps find the root cause of a recurring problem',
  'how to find hidden opportunities in an industry',
];
const FALLBACK_QUESTION = 'what method helps a team decide';
const MAX_CALLS_A = 6;
const POLLS = 20;
const POLL_MS = 500;
const CALL_TIMEOUT_MS = 120000;
const CALL_OPTS = { timeout: CALL_TIMEOUT_MS, maxTotalTimeout: CALL_TIMEOUT_MS };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));

// ---- secrets: in memory only ------------------------------------------------------------------------------------

function loadSecrets() {
  let text;
  try {
    text = fs.readFileSync(ENV_FILE, 'utf8');
  } catch (_e) {
    return null;
  }
  const parsed = {};
  const values = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    // Theo's own parser accepts '=' and ':' (src/connection/credentials.ts). Redact both kinds.
    const m = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*[:=]\s*(.*)$/.exec(line);
    if (!m) continue;
    let v = m[2].trim();
    if (v.length >= 2 && ((v[0] === '"' && v[v.length - 1] === '"') || (v[0] === "'" && v[v.length - 1] === "'"))) v = v.slice(1, -1);
    if (v.length >= 6) values.push(v);
    if (line.indexOf('=') !== -1 && /^(?:export\s+)?[A-Za-z_][A-Za-z0-9_]*\s*=/.test(line)) parsed[m[1]] = v;
  }
  // Longest first, so a value that holds a shorter value is redacted whole.
  values.sort((a, b) => b.length - a.length);
  return { parsed, values };
}

function redactor(values) {
  return (s) => {
    let out = String(s);
    for (const v of values) out = out.split(v).join('<redacted>');
    return out;
  };
}

// ---- the Theo child ---------------------------------------------------------------------------------------------

async function startTheo(entry, cwd, childEnv) {
  const { Client } = require('@modelcontextprotocol/client');
  const { StdioClientTransport } = require('@modelcontextprotocol/client/stdio');
  const transport = new StdioClientTransport({ command: process.execPath, args: [entry], cwd, env: childEnv, stderr: 'pipe' });
  let errTail = '';
  const stream = transport.stderr;
  if (stream) stream.on('data', (c) => { errTail = (errTail + c.toString('utf8')).slice(-2000); });
  const client = new Client({ name: 'mindrian-os-411-live-capture', version: '1.0.0' }, { capabilities: {} });
  const session = { client, transport, stderrTail: () => errTail, connected: false };
  await client.connect(transport);
  session.connected = true;
  return session;
}

async function stopTheo(session) {
  if (!session) return;
  try { await session.client.close(); } catch (_e) { /* best effort */ }
  try {
    const pid = session.transport && session.transport.pid;
    if (pid) process.kill(pid, 'SIGKILL');
  } catch (_e) { /* already gone */ }
}

function parseText(result) {
  const item = result && Array.isArray(result.content) ? result.content[0] : null;
  if (!item || item.type !== 'text') throw new Error('the tool result has no text item');
  return JSON.parse(item.text);
}

async function health(session) {
  return parseText(await session.client.callTool({ name: 'theo_health', arguments: {} }, CALL_OPTS));
}

async function ask(session, question) {
  return parseText(await session.client.callTool({ name: 'brain_ask', arguments: { question } }, CALL_OPTS));
}

function encoderStatus(h) {
  return h && h.encoder && typeof h.encoder.status === 'string' ? h.encoder.status : 'absent';
}

async function pollEncoder(session, until) {
  let h = null;
  for (let i = 0; i < POLLS; i++) {
    h = await health(session);
    if (until.indexOf(encoderStatus(h)) !== -1) return h;
    await wait(POLL_MS);
  }
  return h;
}

// ---- main -------------------------------------------------------------------------------------------------------

async function main() {
  const secrets = loadSecrets();
  if (!secrets) {
    process.stdout.write('live leg not run: env file missing\n');
    return 3;
  }
  const redact = redactor(secrets.values);
  // Built from the real env BEFORE the plugin isolation below, so the child keeps the real HOME.
  const childEnv = Object.assign({}, process.env, secrets.parsed, { THEO_HYBRID_SEARCH: '1' });

  // Isolate the plugin modules: no room, no real Brain.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-live-'));
  const home = path.join(tmp, 'home');
  const rooms = path.join(tmp, 'rooms');
  fs.mkdirSync(home);
  fs.mkdirSync(rooms);
  process.env.HOME = home;
  process.env.USERPROFILE = home;
  process.env.MINDRIAN_ROOMS_HOME = rooms;
  process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9/unused-411-live';
  process.env.MINDRIAN_BRAIN_KEY = 'synthetic-411-live-key';
  delete process.env.CLAUDE_ACTIVE_ROOM;
  delete process.env.CLAUDE_CODE_SESSION_ID;
  delete process.env.MINDRIAN_BRAIN_SHAPE;
  delete process.env.MINDRIAN_MEANING_DIRECTIVE;

  const guard = require(path.join(REPO, 'lib', 'core', 'part8-egress-guard.cjs'));
  const bc = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
  const F = require('./fixtures.cjs');

  const allowed = [];
  for (const q of QUESTIONS) {
    const v = guard.theoVerdict({ question: q }, { toolName: 'brain_ask', roomDir: null, roomStatus: 'unbound' });
    if (v && v.verdict === 'allow') allowed.push(q);
    else process.stdout.write('question skipped by the guard: ' + (v && v.class) + '\n');
  }
  const fbVerdict = guard.theoVerdict({ question: FALLBACK_QUESTION }, { toolName: 'brain_ask', roomDir: null, roomStatus: 'unbound' });
  const fallbackAllowed = !!fbVerdict && fbVerdict.verdict === 'allow';
  if (!fallbackAllowed) process.stdout.write('fallback question skipped by the guard: ' + (fbVerdict && fbVerdict.class) + '\n');

  async function kindOf(reply, question) {
    const composed = await bc._test._composeTheoAsk(clone(reply), question, F.depsChain2(), { rung: 'IllDefined', meaningDirective: true });
    const meaning = composed && composed.grounding && composed.grounding.meaning;
    const pick = meaning && meaning.pick;
    if (pick && typeof pick === 'object' && pick.confident === true) return 'confident';
    if (pick && typeof pick === 'object' && pick.confident === false) return 'unsure';
    return 'neither';
  }

  const captured = {};
  const reasons = { confident: '', unsure: '', fallback: '' };
  const log = [];
  let buildStamp = null;
  let callsA = 0;
  let callsB = 0;

  // ---- leg A ----
  let a = null;
  try {
    a = await startTheo(path.join(THEO_ROOT, 'dist', 'index.js'), THEO_ROOT, childEnv);
    let h = await pollEncoder(a, ['ready', 'failed', 'files_missing']);
    buildStamp = h && h.build_stamp ? h.build_stamp : null;
    process.stdout.write('leg A: encoder status ' + encoderStatus(h) + '\n');
    let qi = 0;
    if (encoderStatus(h) === 'off' && allowed.length > 0) {
      const q = allowed[0];
      const reply = await ask(a, q);
      callsA += 1;
      h = await pollEncoder(a, ['ready', 'failed', 'files_missing']);
      process.stdout.write('leg A: after the warm-up, encoder status ' + encoderStatus(h) + '\n');
      if (reply && reply.search_mode === 'hybrid') {
        const k = await kindOf(reply, q);
        log.push({ q, kind: k, search_mode: reply.search_mode, warmup: true });
        if ((k === 'confident' || k === 'unsure') && !captured[k]) captured[k] = { question: q, reply };
        qi = 1;
      } else {
        log.push({ q, kind: 'neither', search_mode: reply && reply.search_mode, warmup: true,
          reason: reply && reply.vector_unavailable ? reply.vector_unavailable.reason : undefined });
      }
    }
    while (callsA < MAX_CALLS_A && qi < allowed.length && !(captured.confident && captured.unsure)) {
      const q = allowed[qi++];
      const reply = await ask(a, q);
      callsA += 1;
      const k = reply && reply.search_mode === 'hybrid' ? await kindOf(reply, q) : 'neither';
      log.push({ q, kind: k, search_mode: reply && reply.search_mode,
        reason: reply && reply.vector_unavailable ? reply.vector_unavailable.reason : undefined });
      if ((k === 'confident' || k === 'unsure') && !captured[k]) captured[k] = { question: q, reply };
    }
    if (!captured.confident) reasons.confident = 'no confident reply in ' + callsA + ' brain_ask calls';
    if (!captured.unsure) reasons.unsure = 'no not-confident reply in ' + callsA + ' brain_ask calls';
  } catch (e) {
    const why = 'leg A failed: ' + redact(e && e.message ? e.message : e).split('\n')[0];
    process.stdout.write(why + '\n');
    if (a) process.stdout.write('leg A stderr tail: ' + redact(a.stderrTail()).slice(-600) + '\n');
    if (!captured.confident) reasons.confident = why;
    if (!captured.unsure) reasons.unsure = why;
  } finally {
    await stopTheo(a);
  }

  // ---- leg B ----
  let b = null;
  let scratch = null;
  try {
    if (!fallbackAllowed) throw new Error('the guard did not allow the fallback question');
    scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'mos411-theo-fallback-'));
    fs.cpSync(path.join(THEO_ROOT, 'dist'), path.join(scratch, 'dist'), { recursive: true });
    fs.copyFileSync(path.join(THEO_ROOT, 'package.json'), path.join(scratch, 'package.json'));
    fs.symlinkSync(path.join(THEO_ROOT, 'node_modules'), path.join(scratch, 'node_modules'), 'dir');
    b = await startTheo(path.join(scratch, 'dist', 'index.js'), scratch, childEnv);
    const h = await pollEncoder(b, ['files_missing', 'failed', 'ready']);
    process.stdout.write('leg B: encoder status ' + encoderStatus(h) + '\n');
    if (!buildStamp && h && h.build_stamp) buildStamp = h.build_stamp;
    const reply = await ask(b, FALLBACK_QUESTION);
    callsB += 1;
    const reason = reply && reply.vector_unavailable ? reply.vector_unavailable.reason : undefined;
    log.push({ q: FALLBACK_QUESTION, kind: 'fallback-leg', search_mode: reply && reply.search_mode, reason });
    if (reply && reply.search_mode === 'lexical' && reason === 'encoder_files_missing') {
      captured.fallback = { question: FALLBACK_QUESTION, reply, stamp: h && h.build_stamp ? h.build_stamp : buildStamp };
    } else {
      reasons.fallback = 'the reply was search_mode ' + (reply && reply.search_mode) + ', reason ' + reason;
    }
  } catch (e) {
    const why = 'leg B failed: ' + redact(e && e.message ? e.message : e).split('\n')[0];
    process.stdout.write(why + '\n');
    if (b) process.stdout.write('leg B stderr tail: ' + redact(b.stderrTail()).slice(-600) + '\n');
    reasons.fallback = why;
  } finally {
    await stopTheo(b);
    if (scratch) { try { fs.rmSync(scratch, { recursive: true, force: true }); } catch (_e) { /* best effort */ } }
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
  }

  // ---- write ----
  for (const l of log) {
    process.stdout.write('call: ' + JSON.stringify(l.q) + ' -> search_mode ' + l.search_mode + ', kind ' + l.kind
      + (l.reason ? ', reason ' + l.reason : '') + (l.warmup ? ' (warm-up)' : '') + '\n');
  }
  process.stdout.write('build_stamp: ' + JSON.stringify(buildStamp) + '\n');
  process.stdout.write('brain_ask calls: leg A ' + callsA + ', leg B ' + callsB + '\n');

  let written = 0;
  for (const kind of ['confident', 'unsure', 'fallback']) {
    const file = 'live-' + kind + '.json';
    const c = captured[kind];
    if (!c) {
      process.stdout.write(file + ': not captured: ' + (reasons[kind] || 'unknown') + '\n');
      continue;
    }
    const doc = {
      question: c.question,
      captured_at: new Date().toISOString(),
      theo_build_stamp: c.stamp || buildStamp,
      reply: c.reply,
    };
    const body = JSON.stringify(doc, null, 2) + '\n';
    // Never write a secret value: refuse the file when any value is in it.
    if (secrets.values.some((v) => body.indexOf(v) !== -1)) {
      process.stdout.write(file + ': not captured: the reply holds a secret value; refused\n');
      continue;
    }
    fs.writeFileSync(path.join(OUT_DIR, file), body);
    written += 1;
    process.stdout.write(file + ': written\n');
  }
  if (written === 3) return 0;
  return written > 0 ? 2 : 3;
}

main().then((code) => process.exit(code), (e) => {
  process.stdout.write('live leg not run: ' + String(e && e.message ? e.message : e).split('\n')[0] + '\n');
  process.exit(3);
});
