#!/usr/bin/env bash
# Phase 414 (hook diet) verification runner. Pattern: tests/run-all-411.sh.
# Plan 414-08, design 5.2 and 7.2.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds the recorded signature.
# Every run_known below is red at BASE_414 (c8332b393) with the same signature (414-08-SUMMARY.md).
# A 414 test file in the folder that is not in the list below, or a listed file that is
# missing, is one FAILED leg named "414 test list" (never a skip).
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

unset_flag() { env -u MINDRIAN_MCP_FIRST NODE_ENV=test "$@"; }
cli_flag() { env MINDRIAN_MCP_FIRST=cli NODE_ENV=test "$@"; }

# (1) The explicit list of Phase 414 test files.
TESTS_414=(
  tests/test-414-no-fail-closed.cjs
  tests/test-414-posttool-dispatch.cjs
  tests/test-414-stop-flag-gone.cjs
  tests/test-414-stop-intake.cjs
  tests/test-414-voice-cadence.cjs
  tests/test-414-write-scope-direct.cjs
)

check_414_list() {
  local listed on_disk
  listed="$(printf '%s\n' "${TESTS_414[@]}" | sort)"
  on_disk="$(ls tests/test-414-*.cjs 2>/dev/null | sort)"
  if [ "$listed" = "$on_disk" ]; then
    echo "414 test list: ${#TESTS_414[@]} files, list equals the folder"
    return 0
  fi
  echo "414 test list differs from the folder:"
  diff <(printf '%s\n' "$listed") <(printf '%s\n' "$on_disk") | sed 's/^/  /'
  echo "  (< listed but missing, > in the folder but not listed)"
  return 1
}
run "414 test list" check_414_list

# (2) The 414 legs; the two Stop tests also run with the cli flag value.
for t in "${TESTS_414[@]}"; do
  run "414: $t" unset_flag node "$t"
done
run "414 (cli): tests/test-414-stop-intake.cjs" cli_flag node tests/test-414-stop-intake.cjs
run "414 (cli): tests/test-414-stop-flag-gone.cjs" cli_flag node tests/test-414-stop-flag-gone.cjs

# (3) Phase suites and the hook neighbours (design 5.2).
# run-all-400.4 holds 7 legs red at BASE_414 (5 of them its own known reds); run-all-400.5 runs it as one leg.
run_known "suite: tests/run-all-400.4.sh" "PASSED=100 FAILED=7 KNOWN=5" unset_flag bash tests/run-all-400.4.sh
run_known "suite: tests/run-all-400.5.sh" "PASSED=5 FAILED=1" unset_flag bash tests/run-all-400.5.sh
for t in tests/test-369-hook-require-graph.cjs tests/test-386-last-session-baseline.cjs tests/test-3696-voice-reminder.cjs \
         tests/test-3696-identity-parity.cjs tests/test-346-catalogue-schema.cjs tests/test-389-hook-unwire.cjs; do
  run "neighbour: $t" unset_flag node "$t"
done

# (4) Design 7.2 files and the extra files the 414 SUMMARYs name.
for t in tests/test-198-adapter-budget.test.cjs tests/test-198-local-only.test.cjs tests/test-198-stop-gate-retry-ceiling.test.cjs \
         tests/test-3551-concurrency.cjs tests/test-402-card-fire-envelope.cjs tests/test-tr-tripwire.cjs \
         tests/test-261030-8vd-onstop-wait.cjs tests/test-quick-260911-juq-hooks-json-top-level.cjs \
         lib/memory/userpromptsubmit-integration.test.cjs tests/test-run-hook-cmd.cjs test/83-write-scope-check.test.cjs \
         tests/test-402-hook-stdout-shape.cjs tests/test-367-catchup-cli.cjs tests/test-400.4-cold-start-replay.cjs \
         tests/test-400.4-hook-budget.cjs tests/test-400.5-dispatch-notes.cjs tests/test-3696-voice-log-denominator.cjs \
         tests/test-400-3-room-db-scripts.cjs tests/test-209-engine-arm-contract.cjs tests/test-r1-posttooluse-interceptor-spike.cjs \
         tests/test-224-resolver-fallback.cjs; do
  run "7.2: $t" unset_flag node "$t"
done
run "7.2: tests/test-400.5-load-20.cjs --self-test" unset_flag node tests/test-400.5-load-20.cjs --self-test

# (6) Known reds: each is red at BASE_414 with the same signature (414-08-SUMMARY.md).
run_known "7.2: tests/test-3551-tri-polar.cjs" "PASS: 8 FAIL: 1" unset_flag node tests/test-3551-tri-polar.cjs
run_known "7.2: tests/test-261029-qef-hook-timeouts.cjs" "hook-timeouts: 1 FAILED" unset_flag node tests/test-261029-qef-hook-timeouts.cjs
run_known "7.2: test/83-hook-dispatch.test.cjs" "83-hook-dispatch: 4/6 passed" unset_flag node test/83-hook-dispatch.test.cjs
run_known "7.2: tests/test-auto-explore-fingerprint.cjs" "# fail 1" unset_flag node tests/test-auto-explore-fingerprint.cjs

# (5) Build checks.
run "check: build-connector-registry --check" node scripts/build-connector-registry.cjs --check
run "check: build-orchestration-projection --check" node scripts/build-orchestration-projection.cjs --check
run "check: check-render-coverage" node scripts/check-render-coverage.cjs

echo "======================================"
echo "Phase 414: PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
echo "======================================"
[ "$FAIL" -eq 0 ]
