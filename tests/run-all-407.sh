#!/usr/bin/env bash
# Phase 407 (decision audit v1, the commit door) verification runner.
# Plan 407-11. Pattern: tests/run-all-403.sh.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds the recorded signature.
# A 407 test file in the folder that is not in the list below, or a listed file that is
# missing, is one FAILED leg named "407 test list" (never a skip).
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

run_known() {
  local label="$1"; local signature="$2"; shift 2
  echo "--- $label ---"
  local out
  out="$("$@" 2>&1)"
  local status=$?
  printf '%s\n' "$out" | tail -n 15
  if [ "$status" -eq 0 ]; then
    echo ">>> $label: PASSED (known red healed - drop the run_known wrapper at phase close)"; PASS=$((PASS+1))
  elif printf '%s' "$out" | grep -qF -- "$signature"; then
    echo ">>> $label: KNOWN (pre-existing red, signature matched)"; KNOWN=$((KNOWN+1))
  else
    echo ">>> $label: FAILED (exit $status, recorded signature NOT found: $signature)"; FAIL=$((FAIL+1))
  fi
  echo ""
}

# The explicit list of Phase 407 test files.
TESTS_407=(
  tests/test-407-auditor-agent.cjs
  tests/test-407-door-events.cjs
  tests/test-407-decision-audit-core.cjs
  tests/test-407-commit-door.cjs
  tests/test-407-export-licence.cjs
  tests/test-407-export-licence-pdf.cjs
  tests/test-407-commit-command.cjs
  tests/test-407-part8.cjs
  tests/test-407-theo-sync.cjs
  # Gap closure 407: pins kill-test arm 1 (agents/decision-auditor.md) to the Codex freeze.
  tests/test-407-freeze-pin.cjs
)

# Leg "407 test list": the list must equal `ls tests/test-407-*.cjs`.
check_407_list() {
  local listed on_disk
  listed="$(printf '%s\n' "${TESTS_407[@]}" | sort)"
  on_disk="$(ls tests/test-407-*.cjs 2>/dev/null | sort)"
  if [ "$listed" = "$on_disk" ]; then
    echo "407 test list: ${#TESTS_407[@]} files, list equals the folder"
    return 0
  fi
  echo "407 test list differs from the folder:"
  diff <(printf '%s\n' "$listed") <(printf '%s\n' "$on_disk") | sed 's/^/  /'
  echo "  (< listed but missing, > in the folder but not listed)"
  return 1
}
run "407 test list" check_407_list

# The 407 legs. A missing listed file fails here too (node exits 1 on a missing file).
for t in "${TESTS_407[@]}"; do
  run "407: $t" node "$t"
done

# Neighbour suites.
NEIGHBOURS=(
  tests/test-396-compose-envelope.cjs
  tests/test-36925-theo-face.cjs
  tests/test-36925-theo-wiring.cjs
  tests/test-c8j-chain-consumer.cjs
  tests/test-c8j-suggest-next-offer.cjs
  tests/test-386-sprout-guidance.cjs
  tests/test-403-omit-claudemd.cjs
  tests/test-4002-rulings.cjs
  tests/test-198-chokepoint-guard.test.cjs
  tests/test-365-baseline.cjs
  tests/test-365-ladder-fence.cjs
  tests/test-369-gate-hardening.cjs
  tests/test-369-gate-mirror.cjs
  tests/test-369-gate-raised.cjs
  tests/test-367-card-ledger.cjs
  tests/test-367-catchup-cli.cjs
  tests/test-270-tool-schema-budget.cjs
  tests/test-374-descriptions.cjs
  tests/test-374-engine-busy.cjs
  tests/test-267-mcpv2-registration-api.cjs
  tests/test-384-s7-mcp-start.cjs
  tests/test-400-description-budget.cjs
  tests/test-274-script-invocation-anchoring.cjs
  tests/test-365-b5-renders.cjs
  # Plan 407-11 guard: the decision-advisor table hashes the registry labels; /mos:commit (407-10)
  # changed them, so a table that is not rebuilt with the registry fails B2 here.
  tests/test-399-table.cjs
)
for t in "${NEIGHBOURS[@]}"; do
  run "neighbour: $t" node "$t"
done

# Born-wired, projection, mirror, registry, harness, render and shape checks.
run "check: connector registry" node scripts/build-connector-registry.cjs --check
run "check: orchestration projection" node scripts/build-orchestration-projection.cjs --check
run "check: skill mirrors" node scripts/build-skill-mirrors.cjs --check
run "check: command registry" node scripts/build-command-registry.cjs --check
run "check: harness manifest" node scripts/build-harness-manifest.cjs --check
run "check: render coverage" node scripts/check-render-coverage.cjs
run "check: shape declaration" node scripts/check-shape-declaration.cjs --check

# Pre-existing reds (red at tag rollback/decision-audit-v1-start), each with its signature.
run_known "known: job sentences (S7, F1)" "framework_statements: 336" node tests/test-400-job-sentences.cjs
run_known "known: job sentence lib (L6)" "336 !== 184" node tests/test-400-job-sentence-lib.cjs
run_known "known: review lists (V1, V2)" "computed framework-statements" node tests/test-400-review-lists.cjs
run_known "known: theo ask compose (Arm 2, Arm 3a)" "# fail 2" node tests/test-339-theo-ask-compose.cjs

# Gap closure 407 (warning of 407-VERIFICATION.md): test-369-gate-recovery is load-dependent. A leg
# (5 or 6) fails with "database is locked" in about 2 of 3 runs at HEAD and in 3 of 4 runs at the tag
# rollback/decision-audit-v1-start, so it is not a 407 regression. The wrapper prints the signature
# only when every FAIL line of the run is a lock failure; any other FAIL stays FAILED.
recovery_lock_only() {
  local out status
  out="$(node tests/test-369-gate-recovery.cjs 2>&1)"
  status=$?
  printf '%s\n' "$out"
  [ "$status" -eq 0 ] && return 0
  if printf '%s\n' "$out" | awk '
      /^  FAIL / { fails++; want=1; next }
      want == 1 { if ($0 ~ /database is locked/) locked++; want=0 }
      END { exit !(fails > 0 && fails == locked) }'; then
    echo "LOCK_ONLY_RED: every FAIL is database is locked"
  fi
  return "$status"
}
run_known "known: gate recovery (lock flake, leg 5 or 6)" "LOCK_ONLY_RED: every FAIL is database is locked" recovery_lock_only

echo "PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
