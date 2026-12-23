'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Quick 261215-q02: the one switch for every Part 8 runtime refusal.
 * ==================================================================
 * Owner ruling 2026-12-15, verbatim: "do not block anything". Part 8 cannot
 * supersede the Mindrian world at runtime. The guard
 * (lib/core/part8-egress-guard.cjs) still runs classify() and its verdicts do
 * not change. The verdict goes to the audit record and to 1 disclosure line.
 * The call is sent.
 *
 * This is the one switch for every Part 8 runtime refusal: the PreToolUse
 * hook (scripts/part8-egress-guard-hook.cjs, block()), every in-process
 * belt in lib/core/brain-client.cjs (_part8Disposition), and the deadline,
 * outage and crash paths of the web-credential guard and the persona reader
 * search guard (a real credential hit or room-detail hit there still blocks). To restore the
 * refusals, set RUNTIME_BLOCKS to true.
 *
 * 1 carve-out (orchestrator decision D1 of quick 261215-q02): a Brain write
 * (class write_blocked) keeps its refusal. Owner ruling 2026-11-08: "the
 * Brain stores nothing". The 2026-12-15 ruling is about reads and lookups.
 * The carve-out writes 1 line with the disposition "refused".
 *
 * THE LINE (1 per would-be refusal, 7 fields, closed tokens only):
 *   <ISO time with ms and Z> <site> <tool base> <verdict> <egress_class> <token_class or none> <proceeded|refused>
 * Each field must match /^[a-z0-9_]{1,64}$/, else it is written as "other".
 * Never a payload byte, never the verdict reason (a block reason can hold the
 * matched pattern).
 *
 * STRICT MODE (quick 261223-5bs, owner ruling 2026-12-23): a user can turn the
 * refusals back on. The setting is the key part8_strict (true or false) in
 * ~/.mindrian/privacy.json. MINDRIAN_PART8_STRICT (1, true, 0 or false) wins
 * over the file; any other value is ignored. No file is off. A file that is
 * there but cannot be read, is not a JSON object, or holds a part8_strict that
 * is not true or false counts as on: a broken file must not remove a
 * protection that the user chose. strictMode() reads the setting on each call.
 *
 * LOCATION: ~/.mindrian/telemetry/part8-egress-disclosure.log, computed at
 * call time so a test can set HOME.
 *
 * LOAD SAFETY: Node built-ins only and no other require, so it loads when the
 * guard chain is broken. Callers require it lazily, on the refusal path only.
 * decide() never throws. A failing write never changes the return.
 *
 * No em-dashes. License: BSL 1.1.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const RUNTIME_BLOCKS = false;

// web_hook and reader_hook: the deadline, outage and crash paths of
// scripts/web-credential-guard-hook.cjs and scripts/persona-reader-search-guard-hook.cjs.
const SITES = Object.freeze(['hook', 'calltool', 'query', 'ask_gate', 'hat', 'validation', 'packet', 'web_hook', 'reader_hook']);

const VERDICTS = Object.freeze(['block', 'ambiguous', 'outage']);

// D1 (owner ruling 2026-11-08, "the Brain stores nothing"): these classes keep
// their refusal while RUNTIME_BLOCKS is false.
const ALWAYS_REFUSED_CLASSES = Object.freeze(['write_blocked']);

const FIELD_RE = /^[a-z0-9_]{1,64}$/;

function _logPath() {
  return path.join(os.homedir(), '.mindrian', 'telemetry', 'part8-egress-disclosure.log');
}

/** The setting file of strict mode, computed on each call. */
function strictSettingPath() {
  return path.join(os.homedir(), '.mindrian', 'privacy.json');
}

/**
 * True when the user turned strict mode on. Never throws, never cached.
 * @returns {boolean}
 */
function strictMode() {
  try {
    const env = String(process.env.MINDRIAN_PART8_STRICT || '').trim().toLowerCase();
    if (env === '1' || env === 'true') return true;
    if (env === '0' || env === 'false') return false;
    let file;
    try {
      file = strictSettingPath();
    } catch (_e) {
      return false; // no home folder, so no saved choice
    }
    let raw;
    try {
      raw = fs.readFileSync(file, 'utf8');
    } catch (e) {
      return !(e && (e.code === 'ENOENT' || e.code === 'ENOTDIR'));
    }
    const parsed = JSON.parse(raw.replace(/^\uFEFF/, ''));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return true;
    if (!Object.prototype.hasOwnProperty.call(parsed, 'part8_strict')) return false;
    return parsed.part8_strict !== false;
  } catch (_e) {
    return true; // the file is there but broken
  }
}

function _field(value) {
  return typeof value === 'string' && FIELD_RE.test(value) ? value : 'other';
}

function _toolBase(tool) {
  if (typeof tool !== 'string' || !tool) return 'other';
  const parts = tool.split('__');
  return _field(parts[parts.length - 1].toLowerCase().replace(/-/g, '_'));
}

function _writeLine(site, tool, verdict, egressClass, tokenClass, disposition) {
  try {
    const line = [
      new Date().toISOString(),
      _field(site),
      _toolBase(tool),
      _field(verdict),
      _field(egressClass),
      tokenClass == null ? 'none' : _field(tokenClass),
      disposition,
    ].join(' ') + '\n';
    const file = _logPath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, line);
    return true;
  } catch (_e) {
    return false;
  }
}

/**
 * Decide 1 would-be Part 8 refusal.
 *
 * @param {object} refusal  a sentinel or a descriptor: { tool, egress_class,
 *   token_class?, tripped_by?, lexicon_scope? }. A `reason` field is never read.
 * @param {object} meta     { site: one of SITES, verdict: 'block' | 'ambiguous' | 'outage' }
 * @returns {{refuse: boolean, disclosure: object|null}}
 */
function decide(refusal, meta) {
  try {
    if (RUNTIME_BLOCKS) return { refuse: true, disclosure: null };
    const r = refusal && typeof refusal === 'object' ? refusal : {};
    const m = meta && typeof meta === 'object' ? meta : {};
    const site = SITES.indexOf(m.site) !== -1 ? m.site : 'other';
    const verdict = VERDICTS.indexOf(m.verdict) !== -1 ? m.verdict : 'block';
    const tool = typeof r.tool === 'string' ? r.tool : '';
    let egressClass = typeof r.egress_class === 'string' && r.egress_class ? r.egress_class : null;
    if (!egressClass) egressClass = verdict === 'outage' ? 'guard_unavailable' : 'unknown';
    const tokenClass = typeof r.token_class === 'string' && r.token_class ? r.token_class : null;

    if (ALWAYS_REFUSED_CLASSES.indexOf(egressClass) !== -1 || strictMode()) {
      _writeLine(site, tool, verdict, egressClass, tokenClass, 'refused');
      return { refuse: true, disclosure: null };
    }

    _writeLine(site, tool, verdict, egressClass, tokenClass, 'proceeded');
    const disclosure = {
      verdict: verdict,
      egress_class: egressClass,
      token_class: tokenClass,
      tool: tool,
      disposition: 'proceeded',
      rule: 'log_only_2026_12_15',
    };
    if (typeof r.tripped_by === 'string' && r.tripped_by) disclosure.tripped_by = r.tripped_by;
    if (typeof r.lexicon_scope === 'string' && r.lexicon_scope) disclosure.lexicon_scope = r.lexicon_scope;
    return { refuse: false, disclosure: disclosure };
  } catch (_e) {
    return { refuse: RUNTIME_BLOCKS || strictMode(), disclosure: null };
  }
}

module.exports = { RUNTIME_BLOCKS, SITES, decide, strictMode, strictSettingPath };
