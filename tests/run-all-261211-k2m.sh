#!/usr/bin/env bash
# Quick 261211-k2m (handoff item 4: the CLI file-meeting links and the room repair) verification runner.
# Pattern: tests/run-all-407.sh.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds EVERY recorded signature.
# No em or en dashes.
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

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

# The three k2m test files.
run "test-261211-k2m-file-meeting-claim-links" node tests/test-261211-k2m-file-meeting-claim-links.cjs
run "test-261211-k2m-claim-provenance-repair" node tests/test-261211-k2m-claim-provenance-repair.cjs
run "test-261211-k2m-repair-script" node tests/test-261211-k2m-repair-script.cjs

# The j90 aggregator this task builds on, and the skill mirror check.
run "run-all-261211-j90" bash tests/run-all-261211-j90.sh
run "build-skill-mirrors --check" node scripts/build-skill-mirrors.cjs --check

# Regressions: the meeting command text, the claim writer and the scans of lib and scripts.
run "test-347-meeting-fanout-records" node tests/test-347-meeting-fanout-records.cjs
run "test-265-file-meeting-gates" node tests/test-265-file-meeting-gates.cjs
run "test-265-file-meeting-perspectives" node tests/test-265-file-meeting-perspectives.cjs
run "test-kwl-meeting-mcp-honesty" node tests/test-kwl-meeting-mcp-honesty.cjs
run "test-261127-bnd-command-text" node tests/test-261127-bnd-command-text.cjs
run "test-261127-bnd-shell-args-bash" node tests/test-261127-bnd-shell-args-bash.cjs
# Pre-existing red, independent of this task: RS6 runs scripts/research-speaker, which this task does not touch
# (it failed with the same output before Task 2 and after Task 1, which changed only the command text RS9 reads).
run_known "test-386-research-speaker-approval" 2 \
  "FAIL - RS6: no token" \
  "ok - RS9" \
  node tests/test-386-research-speaker-approval.cjs
run "test-386-transcribe-audio-disclosure" node tests/test-386-transcribe-audio-disclosure.cjs
run "test-348-validity-window" node tests/test-348-validity-window.cjs
run "test-347-layer-graph-declaration" node tests/test-347-layer-graph-declaration.cjs
run "test-post-filing-selector" node tests/test-post-filing-selector.cjs
run "test-274-script-invocation-anchoring" node tests/test-274-script-invocation-anchoring.cjs
run "reward-rule-linter.test" node lib/core/reward-rule-linter.test.cjs
# Pre-existing red at c715b7f4d (recorded by quick 261211-j90): the same three unlisted sites. This task adds no
# mutation statement: the new repair module and script name none.
run_known "test-369-writer-inventory" 3 \
  "PASS=28 FAIL=1" \
  "lib/core/navigation/typed-claim.cjs: 1 unlisted mutation site(s)" \
  "scripts/eureka-portfolio-calibrate.cjs: 2 unlisted mutation site(s)" \
  node tests/test-369-writer-inventory.cjs
run "test-343-path-hygiene" node tests/test-343-path-hygiene.cjs
run "test-380-status-parity" node tests/test-380-status-parity.cjs
run "test-claim-writer-integrity" node tests/test-claim-writer-integrity.cjs
run "test-claim-writer-meeting-key" node tests/test-claim-writer-meeting-key.cjs
run "test-claim-caller-busy" node tests/test-claim-caller-busy.cjs

# Dash gate: no U+2013 or U+2014 in any file of this quick task (the plan's files_modified).
K2M_FILES=(
  tests/test-261211-k2m-file-meeting-claim-links.cjs
  commands/file-meeting.md
  skills/file-meeting/SKILL.md
  references/meeting/filing-protocol.md
  tests/test-347-meeting-fanout-records.cjs
  tests/test-261211-k2m-claim-provenance-repair.cjs
  lib/core/navigation/typed-claim.cjs
  lib/core/navigation.cjs
  lib/core/research-planner/perspectives/eureka-recall.cjs
  lib/core/claim-provenance-repair.cjs
  tests/test-261211-k2m-repair-script.cjs
  scripts/repair-claim-provenance.cjs
  lib/core/navigation/CONTEXT.md
  tests/test-343-path-hygiene.cjs
  docs/2026-11-24-HANDOFF-room-wiring-faults-critical.md
  tests/run-all-261211-k2m.sh
)
dash_gate() {
  local hits
  local status
  # A UTF-8 locale is needed for \x{2013} in a PCRE class; grep exit 1 means no hit, 0 a hit, 2 an error.
  hits="$(LC_ALL=C.UTF-8 grep -nP '[\x{2013}\x{2014}]' "${K2M_FILES[@]}" 2>&1)"
  status=$?
  if [ "$status" -eq 1 ]; then
    echo "no em or en dash in ${#K2M_FILES[@]} files"
    return 0
  fi
  printf '%s\n' "$hits" | head -n 20
  return 1
}
run "dash gate (U+2013, U+2014)" dash_gate

echo "========================================"
echo "  Quick 261211-k2m verification"
echo "  PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
echo "========================================"
echo "PASSED=$PASS FAILED=$FAIL"
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
