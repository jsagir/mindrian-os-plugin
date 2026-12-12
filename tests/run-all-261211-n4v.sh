#!/usr/bin/env bash
# Quick 261211-n4v (the second live meeting-run findings N1 to N5 and R6) verification runner.
# Pattern: tests/run-all-261211-m7q.sh.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds EVERY recorded signature.
# Owner ruling 2026-12-11 (card "This machine's zone"): a clock time with no zone is read in the time zone of
# this machine for new filings; the output names the zone; stored dates are not touched (replaces PD-6).
# No em or en dashes.
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# The measured HEAD before the first n4v code commit (the plan commit 33a621a66).
N4V_BASE=33a621a666069d03a5473f6887b3fcb1a7b214fc

PASS=0
FAIL=0
SKIP=0
KNOWN=0

run() {
  local label="$1"; shift
  echo "--- $label ---"
  "$@"
  local status=$?
  if [ "$status" -eq 0 ]; then
    echo ">>> $label: PASSED"; PASS=$((PASS+1))
  elif [ "$status" -eq 77 ]; then
    echo ">>> $label: SKIPPED (ENV GAP)"; SKIP=$((SKIP+1))
  else
    echo ">>> $label: FAILED"; FAIL=$((FAIL+1))
  fi
  echo ""
}

# run_known <label> <signature-count> <signature>... <command>...
run_known() {
  local label="$1"; local n="$2"; shift 2
  local sigs=()
  local i
  for ((i = 0; i < n; i++)); do sigs+=("$1"); shift; done
  echo "--- $label ---"
  local out
  out="$("$@" 2>&1)"
  local status=$?
  printf '%s\n' "$out" | tail -n 15
  if [ "$status" -eq 0 ]; then
    echo ">>> $label: PASSED (known red healed - drop the run_known wrapper)"; PASS=$((PASS+1))
    echo ""
    return
  fi
  local missing=""
  for s in "${sigs[@]}"; do
    if ! printf '%s' "$out" | grep -qF -- "$s"; then missing="$s"; break; fi
  done
  if [ -z "$missing" ]; then
    echo ">>> $label: KNOWN (pre-existing red, signature matched)"; KNOWN=$((KNOWN+1))
  else
    echo ">>> $label: FAILED (exit $status, recorded signature NOT found: $missing)"; FAIL=$((FAIL+1))
  fi
  echo ""
}

# The three n4v test files.
run "test-261211-n4v-zone-stamp-cli" node tests/test-261211-n4v-zone-stamp-cli.cjs
run "test-261211-n4v-mcp-meeting-date" node tests/test-261211-n4v-mcp-meeting-date.cjs
run "test-261211-n4v-command-text" node tests/test-261211-n4v-command-text.cjs

# The temporal unit tests (resolver, gate, dual stamp).
run "node --test temporal (resolve-relative-time, date-sync-gate, dual-stamp)" \
  node --test lib/core/temporal/resolve-relative-time.test.cjs lib/core/temporal/date-sync-gate.test.cjs lib/core/temporal/dual-stamp.test.cjs

# Pinned text and provenance guards.
run "test-qa02-g-q18-meeting-notice" node tests/test-qa02-g-q18-meeting-notice.cjs
run "test-261211-j90-artifact-provenance" node tests/test-261211-j90-artifact-provenance.cjs
run "test-261211-j90-claim-provenance" node tests/test-261211-j90-claim-provenance.cjs
run "test-343-path-hygiene" node tests/test-343-path-hygiene.cjs
# Pre-existing red at N4V_BASE (recorded by run-all-369.1.sh and run-all-261127-bnd.sh): the skip-listed
# trending-to-absurd mirror differs from the generator EXPECTED content. Not an n4v file.
run_known "test-234-plugin-root-migrated" 2 \
  "18 passed, 1 failed" \
  "a write-mode run would REVERT: skills/trending-to-absurd/SKILL.md" \
  node tests/test-234-plugin-root-migrated.cjs
run "test-265-mos-reason-fanout" node tests/test-265-mos-reason-fanout.cjs
run "feynman-prompts-drift" node lib/memory/feynman-prompts-drift.test.cjs
run "test-355-stamp-coverage" node tests/test-355-stamp-coverage.cjs

# The four schema guards (no input schema moved).
run "test-270-tool-schema-budget" node tests/test-270-tool-schema-budget.cjs
run "test-374-engine-busy" node tests/test-374-engine-busy.cjs
run "test-267-mcpv2-registration-api" node tests/test-267-mcpv2-registration-api.cjs
run "test-384-s7-mcp-start" node tests/test-384-s7-mcp-start.cjs

# The m7q aggregator (it nests k2m, j90, 407, the freeze pin and the skill mirror check).
run "run-all-261211-m7q" bash tests/run-all-261211-m7q.sh

# The decision audit stays untouched by this quick task (Phase 407 owns it).
# decision-audit.cjs: checked only over this quick task's own commit range (N4V_BASE to N4V_LAST, its last
# commit). Phase 408 plan 02 edits the file legitimately (commit 6817c327d, door 2, owner ruling OR-1); that
# edit is outside this quick task. CTO decision 2026-12-11.
# agents/decision-auditor.md: frozen forever, so it is checked against HEAD and the working tree.
N4V_LAST=$(git rev-parse --verify --quiet "655572794^{commit}")
decision_audit_unchanged() {
  [ -n "$N4V_LAST" ] \
    && git diff --quiet "$N4V_BASE" "$N4V_LAST" -- lib/core/navigation/decision-audit.cjs \
    && git diff --quiet "$N4V_BASE" HEAD -- agents/decision-auditor.md \
    && git diff --quiet -- agents/decision-auditor.md
}
run "decision-audit.cjs unchanged in N4V_BASE..N4V_LAST and agents/decision-auditor.md unchanged since N4V_BASE" decision_audit_unchanged

# Dash gate: no U+2013 or U+2014 in any file changed since N4V_BASE (files that still exist). .planning/STATE.md
# holds the history of every session, so only the lines added since N4V_BASE are checked there.
dash_gate() {
  local files=()
  local f
  while IFS= read -r f; do
    [ "$f" = ".planning/STATE.md" ] && continue
    # CHANGELOG.md holds old released entries with dashes; only its added lines are checked below.
    [ "$f" = "CHANGELOG.md" ] && continue
    [ -f "$f" ] && files+=("$f")
  done < <(git diff --name-only "$N4V_BASE" HEAD)
  local state_hits
  state_hits="$(git diff "$N4V_BASE" HEAD -- .planning/STATE.md | grep '^+' | grep -v '^+++' | LC_ALL=C.UTF-8 grep -nP '[\x{2013}\x{2014}]')"
  if [ -n "$state_hits" ]; then
    echo ".planning/STATE.md lines added since N4V_BASE hold a dash:"
    printf '%s\n' "$state_hits" | head -n 5
    return 1
  fi
  local changelog_hits
  changelog_hits="$(git diff "$N4V_BASE" HEAD -- CHANGELOG.md | grep '^+' | grep -v '^+++' | LC_ALL=C.UTF-8 grep -nP '[\x{2013}\x{2014}]')"
  if [ -n "$changelog_hits" ]; then
    echo "CHANGELOG.md lines added since N4V_BASE hold a dash:"
    printf '%s\n' "$changelog_hits" | head -n 5
    return 1
  fi
  if [ "${#files[@]}" -eq 0 ]; then
    echo "no file changed since N4V_BASE"
    return 1
  fi
  local hits
  local status
  # A UTF-8 locale is needed for \x{2013} in a PCRE class; grep exit 1 means no hit, 0 a hit, 2 an error.
  hits="$(LC_ALL=C.UTF-8 grep -nP '[\x{2013}\x{2014}]' "${files[@]}" 2>&1)"
  status=$?
  if [ "$status" -eq 1 ]; then
    echo "no em or en dash in ${#files[@]} files changed since N4V_BASE"
    return 0
  fi
  printf '%s\n' "$hits" | head -n 20
  return 1
}
run "dash gate (U+2013, U+2014)" dash_gate

echo "========================================"
echo "  Quick 261211-n4v verification"
echo "  PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
echo "========================================"
echo "PASSED=$PASS FAILED=$FAIL"
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
