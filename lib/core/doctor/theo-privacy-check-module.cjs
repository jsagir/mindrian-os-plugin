'use strict';
/*
 * lib/core/doctor/theo-privacy-check-module.cjs: the doctor module for strict mode.
 * Quick 261223-5bs. Shows 1 plain line: whether the privacy check on questions
 * to Theo only records, or blocks a flagged question (the user's own choice,
 * ~/.mindrian/privacy.json), and the last change of that choice. Warns when
 * the file cannot be read or the environment value is not known.
 *
 * Contract: check(ctx) -> { status:'ok'|'warn'|'error', detail, action_lines? }.
 * fix_supported:false. NO fix export: the choice needs the person's yes, so the
 * way to change it is /mos:setup privacy. Read-only, LOCAL-only, no network.
 * No em dashes.
 */
const setting = require('../part8-strict-setting.cjs');

function check(_ctx) {
  try {
    const last = setting.lastChangeLine();
    const detail = setting.plainLine() + (last ? '. ' + last : '');
    const source = setting.state().source;
    if (source === 'broken_file' || source === 'env_unknown') return { status: 'warn', detail: detail, action_lines: [setting.notice()] };
    return { status: 'ok', detail: detail };
  } catch (err) {
    return { status: 'error', detail: 'Theo privacy check: the state could not be read: ' + String((err && err.message) || err).slice(0, 160) };
  }
}

module.exports = { check };
