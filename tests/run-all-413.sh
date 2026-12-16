#!/usr/bin/env bash
# Phase 413 (one Theo route; clean up the old Brain calls) verification runner. Pattern: tests/run-all-411.sh.
# Plan 413-01 (W0). Each later plan fills its wave section with the gate suites of DESIGN Section 6.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds the recorded signature.
# A 413 test file in the folder that is not in the list below, or a listed file that is
# missing, is one FAILED leg named "413 test list" (never a skip).
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
export NODE_ENV=test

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

# The explicit list of Phase 413 test files.
TESTS_413=(
  tests/test-413-one-route.cjs
)

# Leg "413 test list": the list must equal `ls tests/test-413-*.cjs`.
check_413_list() {
  local listed on_disk
  listed="$(printf '%s\n' "${TESTS_413[@]}" | sort)"
  on_disk="$(ls tests/test-413-*.cjs 2>/dev/null | sort)"
  if [ "$listed" = "$on_disk" ]; then
    echo "413 test list: ${#TESTS_413[@]} files, list equals the folder"
    return 0
  fi
  echo "413 test list differs from the folder:"
  diff <(printf '%s\n' "$listed") <(printf '%s\n' "$on_disk") | sed 's/^/  /'
  echo "  (< listed but missing, > in the folder but not listed)"
  return 1
}
run "413 test list" check_413_list

# The 413 legs. W0: every leg equals its W0 state. Each plan changes this to --pending <next wave>;
# 413-11 changes it to --strict.
run "413: tests/test-413-one-route.cjs" node tests/test-413-one-route.cjs

# ---- W1a gate (413-02) ----

# ---- W1b gate (413-03) ----

# ---- W1c gate (413-04) ----

# ---- W1d gate (413-05) ----

# ---- W2c gate (413-06) ----

# ---- W2d gate (413-07) ----

# ---- W2e gate (413-07) ----

# ---- W3a gate (413-08) ----

# ---- W3b gate (413-09) ----

# ---- W4 gate (413-10) ----

echo "=== run-all-413: $PASS passed, $FAIL failed, $SKIP skipped, $KNOWN known ==="
[ "$FAIL" -eq 0 ] || exit 1
[ "$SKIP" -eq 0 ] || exit 77
exit 0
