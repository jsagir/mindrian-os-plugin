'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Quick 261215-q02 (owner ruling 2026-12-15, "do not block anything"): the
 * shared re-pin helpers for the suites that asserted a Part 8 guard block.
 * The hook now exits 0 and prints nothing on every guard verdict (except a
 * Brain write, class write_blocked). The verdict itself is unchanged, so a
 * leg that checked the block now checks classify() on the same payload.
 *
 * No em-dashes. License: BSL 1.1.
 */

const path = require('node:path');

const GUARD = path.join(__dirname, '..', '..', 'lib', 'core', 'part8-egress-guard.cjs');

// The hook proceeded: exit 0 and no Part 8 card or refusal text on stderr.
function hookProceeded(r) {
  if (!r) return false;
  const err = String(r.stderr || '');
  return r.status === 0 && !/Canon Part 8/.test(err) && !/"zones"/.test(err);
}

// classify() on a hook envelope (a JSON string or an object with tool_name
// and tool_input). opts may carry roomDir and roomStatus.
function envelopeVerdict(envelope, opts) {
  const p = typeof envelope === 'string' ? JSON.parse(envelope) : envelope;
  return require(GUARD).classify(p.tool_input, Object.assign({ toolName: p.tool_name }, opts || {}));
}

// The disclosure lines the hook (or a belt) wrote under a HOME folder.
function disclosureLines(home) {
  try {
    return require('node:fs').readFileSync(path.join(home || require('node:os').homedir(), '.mindrian', 'telemetry', 'part8-egress-disclosure.log'), 'utf8').split('\n').filter(Boolean);
  } catch (_e) {
    return [];
  }
}

// Run fn() and return the disclosure lines it added under home.
function newDisclosureLines(home, fn) {
  const before = disclosureLines(home).length;
  const result = fn();
  return { result: result, lines: disclosureLines(home).slice(before) };
}

module.exports = { hookProceeded, envelopeVerdict, disclosureLines, newDisclosureLines, GUARD };
