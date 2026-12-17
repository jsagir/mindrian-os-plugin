'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * lib/hmi/voice-style-log.cjs -- Phase 298-07 (R-08, rung 2: LOGGED)
 * =====================================================================
 * WHAT IT IS: the append-only evidence log for the voice policies (currently
 * `voice-hyphens-only` and `voice-glyph-present`). Rung 2 of the harness's
 * three-rung ladder (declared -> LOGGED -> blocking) means a violation is
 * recorded, never enforced. `scripts/check-voice-style.cjs` is the sole
 * writer; a human, or `evaluatePromotion` (plan 298-08), is the sole reader
 * that matters for a promotion decision.
 *
 * ROW SHAPE, exactly these keys in this order: `ts` (epoch ms, the freshness
 * key a doctor module reads, mirroring `card-fire-health-module.cjs:79`),
 * `timestamp` (ISO string), `policy_id`, `version` (from
 * `lib/core/repo-version.cjs::readRepoVersion()`, or the string `unknown` if
 * that call fails), `template_version` (369.6-06: the VERSION of lib/hmi/larry-identity.cjs), `result` (`fire` on write; a human later relabels a row
 * to `true_positive` or `false_positive`), `detail` (a capped excerpt, never
 * a whole turn), `session_id`.
 *
 * RETENTION DECISION (Pitfall 4, `298-RESEARCH.md`): this log carries no
 * time-based TTL of any kind. A `promotion_rule` names a `window_runs`
 * measured in RELEASES (e.g. 200 runs across a multi-week promotion
 * window). Card-fire's own 24-hour age-based eviction
 * (`scripts/check-card-fire.cjs:244`) prunes on every write -- copying that
 * here would silently evict evidence before a multi-release promotion
 * window could ever see it, making the `promotion_rule` structurally
 * unsatisfiable. This log is instead rotated by SIZE ONLY (see
 * ROTATE_THRESHOLD_BYTES below), never by age.
 *
 * APPEND-ONLY (not read-prune-rewrite): `appendVoiceStyleRow` always
 * `fs.appendFileSync`s one line. It never reads the whole file back in order
 * to rewrite it (contrast `card-fire`'s `appendInterceptLog`, which DOES
 * read-prune-rewrite for its own age-based eviction). A rewrite would
 * clobber a human's `result` relabelling the moment the next Stop hook
 * fires -- append-only is what makes that relabelling survive.
 *
 * Canon Part 8 (Graph Boundary): this module does LOCAL FILE WRITES ONLY,
 * under `$MINDRIAN_HOME` (default `~/.mindrian`). It never makes a network
 * call and never egresses anything. `detail` is capped (VOICE_STYLE_DETAIL_CAP
 * below) rather than storing a whole turn, so an untrusted model turn cannot
 * write an unbounded amount of its own text to local disk.
 *
 * NEVER-BLOCK CONTRACT: a diagnostic log write must NEVER block or throw the
 * Stop hook that calls it. Every exported write path is wrapped in a
 * swallow-all try/catch; every exported read path degrades to an empty
 * array rather than throwing. Both return plain values (never a rejected
 * promise, never a thrown error) so a caller never needs its own wrapper.
 *
 * `evaluatePromotion(policy, lines)` -- Phase 298-08 (D-02, R-03). ONE evaluator,
 * two printers (the future runner printer and the doctor module printer,
 * plan 298-08): the 2026-07-11 printer-must-match-counter lesson
 * (`card-fire-health-module.cjs:8-10`) applies here exactly -- a verdict is
 * computed ONCE, by this function, and every caller formats it, never
 * recomputes it. PURE and side-effect free: it reads its two arguments and
 * returns a plain object; it opens no file, writes no file, and never
 * assigns a rung anywhere (promotion stays a human edit to one policy
 * file). The load-bearing counting rule (Pitfall 5, `298-RESEARCH.md`):
 * `false_positive_rate` is computed over LABELED rows only
 * (`result` is `true_positive` or `false_positive`); a row whose `result`
 * is still the default `fire` counts toward `fires` only, never toward
 * either positive count, so an unreviewed log can never read as a fake
 * zero percent false-positive rate and auto-qualify for promotion.
 */

// RUNG_LADDER: the harness's three-rung promotion ladder (declared -> logged
// -> blocking). evaluatePromotion never assigns to this ladder; it only
// reads a policy's current position on it to compute `next_rung`.
const RUNG_LADDER = ['declared', 'logged', 'blocking'];

// DENOMINATOR_POLICY_ID: Phase 369.6-06 (D-18). One row per evaluated Stop turn, so a violation
// rate per policy and template version can be computed. It is a count, never a violation.
const DENOMINATOR_POLICY_ID = 'voice-turn-evaluated';

function nextRungOnLadder(currentRung) {
  const idx = RUNG_LADDER.indexOf(currentRung);
  if (idx === -1 || idx === RUNG_LADDER.length - 1) return null;
  return RUNG_LADDER[idx + 1];
}

// evaluatePromotion(policy, lines) -- see the header comment above for the
// full contract. Returns exactly nine keys on every input, including empty
// input: window_runs, fires, true_positives, false_positives,
// false_positive_rate, met, reasons, next_rung, edit_line.
function evaluatePromotion(policy, lines) {
  const p = policy && typeof policy === 'object' ? policy : {};
  // 369.6-06: denominator rows (policy_id voice-turn-evaluated) are not evidence of a fire.
  const rows = (Array.isArray(lines) ? lines : []).filter(function (r) {
    return !(r && typeof r === 'object' && r.policy_id === DENOMINATOR_POLICY_ID);
  });
  const rule = p.promotion_rule && typeof p.promotion_rule === 'object' ? p.promotion_rule : null;
  const ruleIsWellFormed =
    !!rule &&
    Number.isFinite(rule.window_runs) &&
    Number.isFinite(rule.max_false_positive_rate) &&
    Number.isFinite(rule.min_true_positives);

  const fires = rows.length;
  let truePositives = 0;
  let falsePositives = 0;
  for (const row of rows) {
    const result = row && typeof row === 'object' ? row.result : undefined;
    if (result === 'true_positive') truePositives += 1;
    else if (result === 'false_positive') falsePositives += 1;
    // A default/unlabeled 'fire' row (or any other value) counts only
    // toward `fires`, never toward either labeled count -- the load-bearing
    // rule above.
  }
  const labeledCount = truePositives + falsePositives;
  // Never a fake zero: with zero labeled rows the rate is null, not 0.
  const falsePositiveRate = labeledCount > 0 ? falsePositives / labeledCount : null;
  const windowRuns = ruleIsWellFormed ? rule.window_runs : 0;

  function buildVerdict(met, reasons) {
    const next = met ? nextRungOnLadder(p.rung) : null;
    const editLine = next ? '"rung": "' + next + '",' : '';
    return {
      window_runs: windowRuns,
      fires: fires,
      true_positives: truePositives,
      false_positives: falsePositives,
      false_positive_rate: falsePositiveRate,
      met: met,
      reasons: reasons,
      next_rung: next,
      edit_line: editLine,
    };
  }

  if (!ruleIsWellFormed) {
    return buildVerdict(false, [
      'promotion_rule missing or malformed: window_runs, max_false_positive_rate and min_true_positives must all be finite numbers',
    ]);
  }
  if (rows.length === 0) {
    return buildVerdict(false, ['no evidence rows: the log has zero rows for this policy']);
  }
  if (p.rung === 'blocking') {
    return buildVerdict(false, ['already at rung "blocking": there is no further rung to promote to']);
  }
  if (labeledCount < rule.min_true_positives) {
    return buildVerdict(false, [
      'labeled rows (' + labeledCount + ') below min_true_positives (' + rule.min_true_positives + '): an unreviewed log cannot auto-qualify for promotion',
    ]);
  }
  if (falsePositiveRate !== null && falsePositiveRate > rule.max_false_positive_rate) {
    return buildVerdict(false, [
      'false_positive_rate (' + falsePositiveRate.toFixed(4) + ') exceeds max_false_positive_rate (' + rule.max_false_positive_rate + ')',
    ]);
  }
  return buildVerdict(true, []);
}

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

// VOICE_STYLE_DETAIL_CAP: the `detail` field is a short excerpt plus an
// offset, never a whole turn (Canon Part 8, T-298-02 information-disclosure
// mitigation). Follows card-fire's INTERCEPT_LOG_TEXT_CAP precedent
// (scripts/check-card-fire.cjs:251), sized smaller since `detail` is a
// diagnostic excerpt, not the whole captured turn text.
const VOICE_STYLE_DETAIL_CAP = 500;

// ROTATE_THRESHOLD_BYTES: when voice-style.jsonl exceeds this size, it is
// renamed to voice-style.jsonl.1 (overwriting any prior .1) before the new
// row is appended to a fresh file. SIZE-based only, never time-based (see
// the retention decision above) -- 5 MiB comfortably holds many thousands
// of rows before rotation, and rotation never deletes evidence outright,
// it only moves the older half out of the active file.
const ROTATE_THRESHOLD_BYTES = 5 * 1024 * 1024;

// mindrianHome() / voiceStyleLogPath() -- the MINDRIAN_HOME resolver,
// inlined exactly as the four shipped sites do (lib/core/doctor/card-fire-
// health-module.cjs:41-46 is the canonical one). Exported for hermetic
// tests so tests/test-298-voice-log.cjs can point MINDRIAN_HOME at a
// scratch directory and never touch the real ~/.mindrian.
function mindrianHome() {
  return process.env.MINDRIAN_HOME || path.join(os.homedir(), '.mindrian');
}
function voiceStyleLogPath() {
  return path.join(mindrianHome(), 'voice-style.jsonl');
}

// resolveVersion() -- best-effort read of the repo version stamp. Never
// throws; a failed read (e.g. this module running from a worktree checkout
// that repo-version.cjs itself refuses, per its own contamination guard)
// writes the string 'unknown' rather than blocking the log write.
function resolveVersion() {
  try {
    // Lazy require: keeps this module loadable even in a context where
    // repo-version.cjs's own root-resolution would throw (e.g. a scratch
    // test directory with no plugin.json/package.json pair).
    const { readRepoVersion } = require('../core/repo-version.cjs');
    const result = readRepoVersion();
    return typeof result.version === 'string' ? result.version : 'unknown';
  } catch (_e) {
    return 'unknown';
  }
}

// rotateIfNeeded(fp) -- size-based rotation only (never time-based). Renames
// the current log to `<fp>.1` (overwriting any prior `.1`) when it exceeds
// ROTATE_THRESHOLD_BYTES, immediately before the new row is appended. Best-
// effort: any rotation failure is swallowed and the write proceeds against
// the (possibly oversized) existing file rather than blocking the hook.
function rotateIfNeeded(fp) {
  try {
    const st = fs.statSync(fp);
    if (st.size >= ROTATE_THRESHOLD_BYTES) {
      fs.renameSync(fp, fp + '.1');
    }
  } catch (_e) {
    /* missing file (nothing to rotate) or a rename fault; either way, proceed */
  }
}

// resolveTemplateVersion() -- Phase 369.6-06 (D-44, A-04): the VERSION of lib/hmi/larry-identity.cjs
// stamped on every row, so a rate can be read per template version. 'unknown' on any fault.
function resolveTemplateVersion() {
  try {
    const v = require('./larry-identity.cjs').VERSION;
    return typeof v === 'string' && v ? v : 'unknown';
  } catch (_e) {
    return 'unknown';
  }
}

// appendVoiceStyleRow(row) -- fills defaults, ensures the home directory
// exists, rotates by size if needed, then appends exactly one JSONL line.
// Never throws (a diagnostic write must never block the calling Stop hook).
// Returns true on a successful append, false on any failure (for testability
// only -- no caller is required to check the return value).
function appendVoiceStyleRow(row) {
  try {
    const r = row && typeof row === 'object' ? row : {};
    const now = Date.now();
    const detail = typeof r.detail === 'string' ? r.detail.slice(0, VOICE_STYLE_DETAIL_CAP) : '';
    const record = {
      ts: now,
      timestamp: new Date(now).toISOString(),
      policy_id: typeof r.policy_id === 'string' ? r.policy_id : '',
      version: resolveVersion(),
      template_version: resolveTemplateVersion(),
      result: typeof r.result === 'string' ? r.result : 'fire',
      detail: detail,
      session_id: typeof r.session_id === 'string' ? r.session_id : '',
    };
    for (const key of ['turn_id','glyph_color','post_glyph_color','gate_turn','gate_source','glyph_correct','room_bound']) {
      if (Object.prototype.hasOwnProperty.call(r,key)) record[key]=r[key];
    }
    const fp = voiceStyleLogPath();
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    rotateIfNeeded(fp);
    fs.appendFileSync(fp, JSON.stringify(record) + '\n', 'utf8');
    return true;
  } catch (_e) {
    // Swallow-all: a diagnostic write must never block or throw the hook.
    return false;
  }
}

// readVoiceStyleRows(logPathOrNull) -- reads the log (or the given path, the
// hermetic-test seam), splitting on newlines and JSON.parsing each line. A
// malformed line is dropped; the surrounding rows still parse. A missing
// file returns an empty array. Never throws.
function readVoiceStyleRows(logPathOrNull) {
  const fp = typeof logPathOrNull === 'string' ? logPathOrNull : voiceStyleLogPath();
  const out = [];
  try {
    const raw = fs.readFileSync(fp, 'utf8');
    const lines = raw.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        out.push(JSON.parse(trimmed));
      } catch (_eLine) {
        continue; // drop the malformed line, never throw
      }
    }
  } catch (_e) {
    /* missing / unreadable log -> empty array */
  }
  return out;
}

// computeRates(rows) -- Phase 369.6-06 (D-18). Pure. Returns
// { [policy_id]: { [template_version]: { violations, evaluated, rate } } }.
// `evaluated` is the count of voice-turn-evaluated rows of that template version (the same number
// for every policy under that version). `violations` counts rows of the policy that are not
// labelled false_positive. `rate` is violations / evaluated, or null when evaluated is 0 (never a
// fake zero), or null with reason 'denominator_incomplete' when violations exceed evaluated (416 L7). Rows without a template_version (written before this plan) group under 'unversioned'.
function computeRates(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const evaluated = {};
  const viol = {};
  for (const r of list) {
    if (!r || typeof r !== 'object' || typeof r.policy_id !== 'string' || !r.policy_id) continue;
    const tv = typeof r.template_version === 'string' && r.template_version ? r.template_version : 'unversioned';
    if (r.policy_id === DENOMINATOR_POLICY_ID) {
      evaluated[tv] = (evaluated[tv] || 0) + 1;
    } else {
      // The policy is reportable as soon as one row names it, even when every row is a labelled
      // false_positive (a reviewed policy with zero violations reads 0 of N, not absent).
      if (!viol[r.policy_id]) viol[r.policy_id] = {};
      viol[r.policy_id][tv] = viol[r.policy_id][tv] || 0;
      if (r.result !== 'false_positive') viol[r.policy_id][tv] += 1;
    }
  }
  const out = {};
  for (const pid of Object.keys(viol)) {
    out[pid] = {};
    const versions = new Set(Object.keys(viol[pid]).concat(Object.keys(evaluated)));
    for (const tv of versions) {
      const v = viol[pid][tv] || 0;
      const e = evaluated[tv] || 0;
      // Phase 416 L7 (F7): more violations than evaluated turns means some writers recorded no
      // turn count; a rate over that broken denominator is not printed (never 2500%).
      if (e > 0 && v > e) out[pid][tv] = { violations: v, evaluated: e, rate: null, reason: 'denominator_incomplete' };
      else out[pid][tv] = { violations: v, evaluated: e, rate: e > 0 ? v / e : null };
    }
  }
  return out;
}

// glyphRate(rows, keep) -- Phase 414-04: evaluated turns and glyph misses (not false_positive)
// among the rows that keep(row) accepts. rate is null when evaluated is 0 (never a fake zero).
function glyphRate(rows, keep) {
  let evaluated = 0;
  let misses = 0;
  for (const r of rows) {
    if (!r || typeof r !== 'object' || !keep(r)) continue;
    if (r.policy_id === DENOMINATOR_POLICY_ID) evaluated += 1;
    else if (r.policy_id === 'voice-glyph-present' && r.result !== 'false_positive') misses += 1;
  }
  return { evaluated: evaluated, misses: misses, rate: evaluated > 0 ? misses / evaluated : null };
}

// checkReminderRevert(opts) -- Phase 414-04 (OR-414-7, design 3.4). The automatic revert of the
// voice reminder cadence. The first run stores the version 7 glyph-miss baseline (0.008 when
// version 7 has under 200 evaluated rows or a null rate) in voice-reminder-mode.json, so a log
// rotation cannot lose it. When version 8 room rows (room_bound true) reach 200 evaluated, 5
// misses and more than 2 times the baseline, it writes mode 'every'. It never re-arms; deleting
// the file re-arms. This function is the only writer of the file. opts.now is a test seam.
// Never throws: returns the record, or null on a fault.
function checkReminderRevert(opts) {
  try {
    const now = opts && Number.isFinite(opts.now) ? opts.now : Date.now();
    const modePath = path.join(mindrianHome(), 'voice-reminder-mode.json');
    let rec = null;
    try { rec = JSON.parse(fs.readFileSync(modePath, 'utf8')); } catch (_e) { rec = null; }
    if (rec && rec.mode === 'every') return rec;
    const live = voiceStyleLogPath();
    const rows = readVoiceStyleRows(live + '.1').concat(readVoiceStyleRows(live));
    let write = false;
    if (!rec || typeof rec.baseline_rate !== 'number') {
      const v7 = glyphRate(rows, function (r) { return r.template_version === '7'; });
      const thin = v7.evaluated < 200 || v7.rate === null;
      rec = { mode: 'cadence', baseline_rate: thin ? 0.008 : v7.rate, baseline_n: v7.evaluated, at: new Date(now).toISOString() };
      write = true;
    }
    const v8 = glyphRate(rows, function (r) { return r.template_version === '8' && r.room_bound === true; });
    if (v8.evaluated >= 200 && v8.misses >= 5 && v8.rate > 2 * rec.baseline_rate) {
      rec = Object.assign({}, rec, { mode: 'every', reverted_at: new Date(now).toISOString(), v8_rate: v8.rate });
      write = true;
    }
    if (write) {
      fs.mkdirSync(path.dirname(modePath), { recursive: true });
      const tmp = modePath + '.' + process.pid + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(rec) + '\n', 'utf8');
      fs.renameSync(tmp, modePath);
    }
    return rec;
  } catch (_e) {
    return null;
  }
}

module.exports = {
  appendVoiceStyleRow,
  checkReminderRevert,
  computeRates,
  DENOMINATOR_POLICY_ID,
  readVoiceStyleRows,
  evaluatePromotion,
  VOICE_STYLE_DETAIL_CAP,
  ROTATE_THRESHOLD_BYTES,
  // exported for hermetic tests:
  mindrianHome,
  voiceStyleLogPath,
};
