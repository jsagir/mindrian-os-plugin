#!/usr/bin/env node
'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Quick 261223-5bs (owner ruling 2026-12-23): the user control of strict mode.
 * ==========================================================================
 * Strict mode turns the Part 8 refusals back on. It is off unless the person
 * turns it on. lib/core/part8-disposition.cjs owns the rule (strictMode()) and
 * the path of the file (~/.mindrian/privacy.json); this module reads, writes
 * and describes the saved choice. The file is in the home folder, so a plugin
 * update does not remove it.
 *
 * This module does not ask for a yes. Its callers do: the card of
 * /mos:setup privacy and the approval gate of lib/mcp/privacy-switch.cjs.
 *
 * CLI: node lib/core/part8-strict-setting.cjs status|on|off
 *
 * Every string that a person can see is plain English. Local file only, no
 * network. No em-dashes. License: BSL 1.1.
 */

const fs = require('node:fs');
const path = require('node:path');

const disposition = require('./part8-disposition.cjs');

const KEY = 'part8_strict';
const ENV_NAME = 'MINDRIAN_PART8_STRICT';
const RECORDS_LINE = 'Theo privacy check: records only';
const STRICT_LINE = 'Theo privacy check: blocks flagged questions (strict mode)';
const ENV_NOTE = ENV_NAME + ' decides this for now, so the saved choice has no effect until it is removed.';

// { kind: 'missing' | 'broken' | 'ok', obj }. obj holds the keys to keep; it is
// {} when the file is missing or is not a JSON object.
function readSaved() {
  let raw;
  try {
    raw = fs.readFileSync(disposition.strictSettingPath(), 'utf8');
  } catch (e) {
    return { kind: e && (e.code === 'ENOENT' || e.code === 'ENOTDIR') ? 'missing' : 'broken', obj: {} };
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

function envDecides() {
  return ['1', 'true', '0', 'false'].indexOf(String(process.env[ENV_NAME] || '').trim().toLowerCase()) !== -1;
}

/**
 * The state now. `strict` is what the checks do; `saved` is the choice in the
 * file, or null when the file holds none.
 */
function state() {
  let saved = { kind: 'missing', obj: {} };
  try { saved = readSaved(); } catch (_e) { /* no home folder: nothing is saved */ }
  const value = saved.kind === 'ok' && typeof saved.obj[KEY] === 'boolean' ? saved.obj[KEY] : null;
  let source = 'default';
  if (envDecides()) source = 'env';
  else if (saved.kind === 'broken') source = 'broken_file';
  else if (value !== null) source = 'file';
  return { strict: disposition.strictMode(), source: source, saved: value };
}

/** Save the choice. ok is true only when the value read back is the value asked for. */
function setStrict(on) {
  if (typeof on !== 'boolean') return Object.assign({ ok: false }, state(), { repaired: false, reason: 'bad_value' });
  let tmp = null;
  let repaired = false;
  try {
    const file = disposition.strictSettingPath();
    const before = readSaved();
    repaired = before.kind === 'broken';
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
  return Object.assign({ ok: true }, now, { repaired: repaired });
}

/** The 1 line that a person sees: on the CLI, in the doctor and in chat. */
function plainLine() {
  return disposition.strictMode() ? STRICT_LINE : RECORDS_LINE;
}

module.exports = { state, setStrict, plainLine, ENV_NOTE };

function runCli(word) {
  const say = (text) => process.stdout.write(text + '\n');
  if (word === 'on' || word === 'off') {
    const out = setStrict(word === 'on');
    say(plainLine());
    if (out.source === 'env') say(ENV_NOTE);
    if (out.ok) return 0;
    say('The choice could not be saved. Check that you can write to ' + disposition.strictSettingPath() + ', then try again.');
    return 1;
  }
  if (word === 'status') {
    const now = state();
    say(plainLine());
    if (now.source === 'env') say(ENV_NOTE);
    if (now.source === 'broken_file') say('The saved privacy choice cannot be read, so flagged questions are blocked. Run /mos:setup privacy to save it again.');
    return 0;
  }
  say('Choose one: status, on or off.');
  return 1;
}

if (require.main === module) process.exitCode = runCli(process.argv[2]);
