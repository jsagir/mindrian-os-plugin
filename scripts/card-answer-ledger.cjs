#!/usr/bin/env node
'use strict';

/**
 * scripts/card-answer-ledger.cjs -- Phase 367 plan 04: the host-attested card-answer hook.
 *
 * OR-1 (owner card 2026-11-26): "A CLI card answer is the human's approve: it lands as a confirmed
 * decision." Design section 6, trust rule: only a record written by the host hook counts. Claude
 * Code runs this hook (PostToolUse, matcher AskUserQuestion, timeout 3 s) after the human answered a
 * terminal card; transcript text, MCP arguments and room files never mint a decision.
 *
 * Stdin (spike S0, 367-S0-RESULT.md, Claude Code 2.1.332): top-level tool_use_id, cwd, session_id;
 * tool_response = {questions, answers: {<question text>: <label or typed text>}, annotations}. An
 * Esc-cancelled card fires no PostToolUse, so a cancel leaves no record by construction. A value
 * that matches no option label is a free-text (Other) answer: it is kept untrimmed and classified
 * answer_kind 'other' (a matched label is 'label'). Labels are stored as the card shows them; a
 * model-added " (Recommended)" suffix is removed only where the runner compares labels (plan 367-08).
 *
 * Per answered question it writes one spool file, flag wx, mode 0600, folder 0700:
 *   ~/.mindrian/card-answers/<room key>/<tool_use_id>.<q_index>.json
 *   {v: 1, room_key, tool_use_id, q_index, session_id, header, labels, question, chosen,
 *    answer_kind, answered_at, mac}
 * mac = HMAC-SHA256 with the card key ~/.mindrian/card-key over the canonical JSON of the other
 * fields (lib/core/room-key.cjs). The room is the session binding (session.primary only), else the
 * .room-root room of stdin.cwd; never the registry active room.
 *
 * Canon Part 8: no network, no Brain. Canon Part 9: this hook only records; the runner confirms
 * through navigation.confirmNode. It opens no room.db and requires no graph module. It never throws,
 * never writes stdout or stderr, and exits 0 on every path. Counters (diagnostic only) live in
 * ~/.mindrian/card-answers/<name>.count. Hyphens only. CJS.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const CAP_TEXT = 500;
const CAP_SHORT = 200; // lib/mcp/gate-raised.cjs CAP_HEADER and CAP_LABEL

function cut(v, n) {
  const s = typeof v === 'string' ? v : (v === undefined || v === null ? '' : String(v));
  return s.length > n ? s.slice(0, n) : s;
}

function bump(name) {
  try {
    const roomKey = require('../lib/core/room-key.cjs');
    const root = roomKey.cardSpoolRoot();
    fs.mkdirSync(root, { recursive: true, mode: 0o700 });
    const file = path.join(root, name + '.count');
    let n = 0;
    try { n = parseInt(fs.readFileSync(file, 'utf8').trim(), 10) || 0; } catch (_e) { n = 0; }
    const tmp = file + '.' + process.pid + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
    fs.writeFileSync(tmp, String(n + 1) + '\n', { mode: 0o600 });
    fs.renameSync(tmp, file);
  } catch (_e) { /* counters are diagnostic only */ }
}

function realOrNull(p) {
  try { return fs.realpathSync(p); } catch (_e) { return null; }
}

// The write guard's ancestor rule (lib/core/session-binding.cjs isRoomInWriteScope with the
// registry parent chain of scripts/write-scope-check.cjs): a room is in scope when it is the bound
// room or one of its sub-rooms. Every registered sub-room lives inside its parent folder (its
// registry path is nested, resolve-active-room.cjs registryRoomPath), so the hook tests the same
// rule on real paths: the cwd room is the bound room or lies under it.
function isSameOrDescendant(child, parent) {
  const c = realOrNull(child);
  const p = realOrNull(parent);
  if (!c || !p) return false;
  if (c === p) return true;
  const rel = path.relative(p, c);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

function pickRoom(stdin) {
  let bound = null;
  const sessionId = typeof stdin.session_id === 'string' && stdin.session_id.length > 0 ? stdin.session_id : null;
  if (sessionId) {
    try {
      const r = require('../lib/mcp/session-room.cjs').resolveMcpSessionRoom({ sessionId: sessionId, noFloor: true, quiet: true });
      if (r && r.source === 'session.primary' && typeof r.dir === 'string' && r.dir) bound = r.dir;
    } catch (_e) { bound = null; }
  }
  let cwdRoom = null;
  if (typeof stdin.cwd === 'string' && stdin.cwd.length > 0) {
    try {
      const r = require('../lib/core/room-root.cjs').resolveRoomRoot(stdin.cwd);
      if (typeof r === 'string' && r) cwdRoom = r;
    } catch (_e) { cwdRoom = null; }
  }
  if (bound && !cwdRoom) return { room: bound };
  if (cwdRoom && !bound) return { room: cwdRoom };
  if (!bound && !cwdRoom) return { skip: 'no_room' };
  if (isSameOrDescendant(cwdRoom, bound)) return { room: bound };
  return { skip: 'room_conflict' };
}

function readKey(roomKey, pkf) {
  const file = roomKey.cardKeyPath();
  let key = pkf.readPrivateFileUtf8(file);
  if (!key) {
    pkf.createPrivateFileOnce(file, crypto.randomBytes(32).toString('hex'));
    key = pkf.readPrivateFileUtf8(file);
  }
  return key && /^[0-9a-f]{64}$/.test(key) ? key : null;
}

function main(raw) {
  let stdin = null;
  try { stdin = JSON.parse(raw); } catch (_e) { return; }
  if (!stdin || typeof stdin !== 'object') return;
  const toolName = stdin.tool_name || stdin.toolName || '';
  if (toolName !== 'AskUserQuestion') return;
  const toolInput = stdin.tool_input || stdin.toolInput || {};
  const toolResp = stdin.tool_response || stdin.toolResponse || {};

  // S0: answers_path tool_response.answers, tool_use_id_field tool_use_id.
  const answers = (toolResp && typeof toolResp === 'object' && toolResp.answers && typeof toolResp.answers === 'object'
    && !Array.isArray(toolResp.answers)) ? toolResp.answers : null;
  const toolUseId = typeof stdin.tool_use_id === 'string' ? stdin.tool_use_id : (typeof stdin.toolUseId === 'string' ? stdin.toolUseId : '');
  if (!answers || Object.keys(answers).length === 0 || !toolUseId || !/^[A-Za-z0-9_.-]{1,200}$/.test(toolUseId)) {
    bump('skipped');
    return;
  }

  const pick = pickRoom(stdin);
  if (!pick.room) { bump(pick.skip); return; }

  const roomKey = require('../lib/core/room-key.cjs');
  const pkf = require('../lib/core/private-key-file.cjs');
  const rk = roomKey.roomKey(pick.room);
  const spoolDir = roomKey.cardSpoolDirFor(pick.room);
  if (!rk || !spoolDir) { bump('no_room'); return; }

  const key = readKey(roomKey, pkf);
  if (!key) { bump('key_error'); return; }

  const questions = Array.isArray(toolInput.questions) ? toolInput.questions
    : (Array.isArray(toolResp.questions) ? toolResp.questions : []);
  const sessionId = typeof stdin.session_id === 'string' && stdin.session_id.length > 0 ? stdin.session_id : null;
  let made = false;
  for (let i = 0; i < questions.length; i += 1) {
    const q = questions[i];
    if (!q || typeof q !== 'object' || typeof q.question !== 'string') continue;
    if (!Object.prototype.hasOwnProperty.call(answers, q.question)) continue;
    const value = answers[q.question];
    if (value === undefined || value === null) continue;
    const rawLabels = Array.isArray(q.options) ? q.options.map((o) => (o && typeof o.label === 'string' ? o.label : '')) : [];
    const chosenFull = String(value);
    const record = {
      v: 1,
      room_key: rk,
      tool_use_id: toolUseId,
      q_index: i,
      session_id: sessionId,
      header: cut(q.header, CAP_SHORT),
      labels: rawLabels.map((l) => cut(l, CAP_SHORT)),
      question: cut(q.question, CAP_TEXT),
      chosen: cut(chosenFull, CAP_TEXT),
      answer_kind: rawLabels.indexOf(chosenFull) !== -1 ? 'label' : 'other',
      answered_at: new Date().toISOString(),
    };
    record.mac = roomKey.cardMac(key, record);
    try {
      if (!made) { fs.mkdirSync(spoolDir, { recursive: true, mode: 0o700 }); made = true; }
      fs.writeFileSync(path.join(spoolDir, toolUseId + '.' + i + '.json'), JSON.stringify(record) + '\n', { flag: 'wx', mode: 0o600 });
    } catch (e) {
      if (!e || e.code !== 'EEXIST') bump('write_error');
    }
  }
}

let buf = '';
try {
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (d) => { buf += d; });
  process.stdin.on('end', () => {
    try { main(buf); } catch (_e) { /* never throw */ }
    process.exit(0);
  });
  process.stdin.on('error', () => process.exit(0));
} catch (_e) {
  process.exit(0);
}
