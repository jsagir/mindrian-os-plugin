#!/usr/bin/env node
'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Quick 261223-5bs (owner ruling 2026-12-23): the setting of strict mode.
 * =======================================================================
 * Strict mode turns the Part 8 refusals back on. It is off unless the person
 * turns it on. This is the ONE place that reads, writes and describes the
 * choice: the key part8_strict (true or false) in ~/.mindrian/privacy.json.
 * The file is in the home folder, so a plugin update does not remove it.
 *
 * THE RULE (strictMode()), read on each call, never cached:
 *   MINDRIAN_PART8_STRICT wins over the file: 1, true, on or yes is on; 0,
 *     false, off or no is off; any other value that is not empty is on, and
 *     the status says so.
 *   No file is off. A file that is there but cannot be read, a broken link, a
 *     file that is not a JSON object, or a value that is not true or false is
 *     on: a broken file must not remove a protection that the user chose. An
 *     empty HOME is on too: the choice cannot be looked up.
 *
 * LOAD SAFETY: Node built-ins only and no other require. The callers
 * (part8-disposition.cjs, brain-client.cjs and the 3 guard hooks) require it
 * when they load, so strictMode() still answers when part8-disposition.cjs
 * cannot load. strictMode() never throws.
 *
 * THE TRACE: each change of the saved choice adds 1 line to
 * ~/.mindrian/telemetry/privacy-changes.log: <ISO time> <on|off> <surface>.
 * It holds no content. The status and the doctor show the last one.
 *
 * This module does not ask for a yes. Its callers do: the card of
 * /mos:setup privacy and the approval gate of lib/mcp/privacy-switch.cjs.
 *
 * CLI: node lib/core/part8-strict-setting.cjs status|on|off
 *
 * Every string that a person can see is plain English. Local files only, no
 * network. No em-dashes. License: BSL 1.1.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const KEY = 'part8_strict';
const ENV_NAME = 'MINDRIAN_PART8_STRICT';
const ENV_ON = Object.freeze(['1', 'true', 'on', 'yes']);
const ENV_OFF = Object.freeze(['0', 'false', 'off', 'no']);
const RECORDS_LINE = 'Theo privacy check: records only';
const STRICT_LINE = 'Theo privacy check: blocks flagged questions (strict mode)';
const ENV_NOTE = ENV_NAME + ' decides this for now, so the saved choice has no effect until it is removed.';
const ENV_UNKNOWN_NOTE = ENV_NAME + ' has a value that MindrianOS does not know, so flagged questions are blocked. Set it to on or off, or remove it.';
const BROKEN_NOTE = 'The saved privacy choice cannot be read, so flagged questions are blocked. Run /mos:setup privacy to save it again.';
// Added to a refusal that only strict mode causes.
const REFUSED_NOTE = 'This was stopped because strict mode is on. To turn it off, run /mos:setup privacy, or ask for it in chat.';

const SURFACE_WORDS = Object.freeze({
  setup_command: 'with the setup command',
  cli: 'in chat in Claude Code',
  desktop: 'in Claude Desktop chat',
  cowork: 'in Cowork',
});

/** A file under ~/.mindrian, or null when HOME is not a full path. */
function homeFile() {
  const home = os.homedir();
  return path.isAbsolute(home) ? path.join.apply(path, [home, '.mindrian'].concat(Array.from(arguments))) : null;
}

/** The setting file, computed on each call. */
function strictSettingPath() {
  return homeFile('privacy.json');
}

// True when p is there but what it points at is not (a broken link).
function brokenLink(p) {
  try { fs.lstatSync(p); } catch (_e) { return false; }
  try { fs.statSync(p); return false; } catch (_e) { return true; }
}

// { kind: 'missing' | 'broken' | 'ok', obj }. obj holds the keys to keep; it is
// {} when the file is missing or is not a JSON object. Never throws.
function readSaved() {
  let file;
  try { file = strictSettingPath(); } catch (_e) { return { kind: 'missing', obj: {} }; } // no home folder, so no saved choice
  if (file === null) return { kind: 'broken', obj: {} };
  let raw;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (e) {
    const gone = e && (e.code === 'ENOENT' || e.code === 'ENOTDIR') && !brokenLink(file) && !brokenLink(path.dirname(file));
    return { kind: gone ? 'missing' : 'broken', obj: {} };
  }
  let obj;
  try {
    obj = JSON.parse(raw.replace(/^\uFEFF/, ''));
  } catch (_e) {
    return { kind: 'broken', obj: {} };
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { kind: 'broken', obj: {} };
  const has = Object.prototype.hasOwnProperty.call(obj, KEY);
  return { kind: has && typeof obj[KEY] !== 'boolean' ? 'broken' : 'ok', obj: obj };
}

/**
 * The state now. `strict` is what the checks do; `saved` is the choice in the
 * file, or null when the file holds none. Never throws.
 */
function state() {
  const read = readSaved();
  const saved = read.kind === 'ok' && typeof read.obj[KEY] === 'boolean' ? read.obj[KEY] : null;
  const env = String(process.env[ENV_NAME] || '').trim().toLowerCase();
  if (ENV_ON.indexOf(env) !== -1) return { strict: true, source: 'env', saved: saved };
  if (ENV_OFF.indexOf(env) !== -1) return { strict: false, source: 'env', saved: saved };
  if (env) return { strict: true, source: 'env_unknown', saved: saved };
  if (read.kind === 'broken') return { strict: true, source: 'broken_file', saved: null };
  return { strict: saved === true, source: saved === null ? 'default' : 'file', saved: saved };
}

/** True when the refusals are on. Never throws, never cached. */
function strictMode() {
  return state().strict;
}

const CHANGE_RE = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}):\S+ (on|off) ([a-z_]{1,32})$/;

function changesPath() {
  return homeFile('telemetry', 'privacy-changes.log');
}

// The last change: { on, when, surface }, or null. Never throws.
function lastChange() {
  try {
    const lines = fs.readFileSync(changesPath(), 'utf8').split('\n');
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      const m = CHANGE_RE.exec(lines[i]);
      if (m) return { on: m[3] === 'on', when: m[1] + ' ' + m[2] + ' UTC', surface: m[4] };
    }
  } catch (_e) { /* no list of changes */ }
  return null;
}

function recordChange(on, surface) {
  try {
    const file = changesPath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const word = Object.prototype.hasOwnProperty.call(SURFACE_WORDS, surface) ? surface : 'other';
    fs.appendFileSync(file, new Date().toISOString() + ' ' + (on ? 'on' : 'off') + ' ' + word + '\n', { mode: 0o600 });
    return true;
  } catch (_e) {
    return false;
  }
}

/**
 * Save the choice. ok is true only when the value read back is the value asked
 * for. `surface` is a key of SURFACE_WORDS. `logged` is false when the choice
 * was saved but its line could not be written.
 */
function setStrict(on, surface) {
  if (typeof on !== 'boolean') return Object.assign({ ok: false }, state(), { repaired: false, reason: 'bad_value' });
  let tmp = null;
  let before;
  try {
    const file = strictSettingPath();
    before = readSaved();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const name = file + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 10);
    fs.writeFileSync(name, JSON.stringify(Object.assign({}, before.obj, { [KEY]: on }), null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    tmp = name;
    fs.renameSync(tmp, file);
  } catch (_e) {
    if (tmp) { try { fs.unlinkSync(tmp); } catch (_e2) { /* best effort */ } }
    return Object.assign({ ok: false }, state(), { repaired: false, reason: 'write_failed' });
  }
  const now = state();
  if (now.saved !== on) return Object.assign({ ok: false }, now, { repaired: false, reason: 'read_back_failed' });
  const last = lastChange();
  const changed = before.kind !== 'ok' || before.obj[KEY] !== on || (last !== null && last.on !== on);
  return Object.assign({ ok: true }, now, { repaired: before.kind === 'broken', logged: changed ? recordChange(on, surface) : true });
}

/** The 1 line that a person sees: on the CLI, in the doctor and in chat. */
function plainLine() {
  return strictMode() ? STRICT_LINE : RECORDS_LINE;
}

/** The sentence that explains an unusual state, or null. */
function notice() {
  return { env: ENV_NOTE, env_unknown: ENV_UNKNOWN_NOTE, broken_file: BROKEN_NOTE }[state().source] || null;
}

/** The sentence about the last change, or null when there is none. */
function lastChangeLine() {
  const last = lastChange();
  if (!last) return null;
  const how = SURFACE_WORDS[last.surface] ? ', ' + SURFACE_WORDS[last.surface] : '';
  const other = (state().saved === true) !== last.on ? ' The saved choice was changed in another way after that.' : '';
  return 'Last change: turned ' + (last.on ? 'on' : 'off') + ', ' + last.when + how + '.' + other;
}

module.exports = { strictMode, strictSettingPath, state, setStrict, plainLine, notice, lastChangeLine, REFUSED_NOTE };

function runCli(word) {
  const say = (text) => { if (text) process.stdout.write(text + '\n'); };
  if (word === 'on' || word === 'off') {
    const out = setStrict(word === 'on', 'setup_command');
    say(plainLine());
    if (out.source === 'env' || out.source === 'env_unknown') say(notice());
    if (!out.ok) {
      say('The choice could not be saved. Check that you can write to ' + (strictSettingPath() || 'your home folder') + ', then try again.');
      return 1;
    }
    if (!out.logged) say('The choice is saved, but it could not be added to the list of changes.');
    return 0;
  }
  if (word === 'status') {
    say(plainLine());
    say(notice());
    say(lastChangeLine());
    return 0;
  }
  say('Choose one: status, on or off.');
  return 1;
}

if (require.main === module) process.exitCode = runCli(process.argv[2]);
