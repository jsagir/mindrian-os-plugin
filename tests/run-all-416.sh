#!/usr/bin/env bash
# Phase 416 (one room truth, honest room guides, warnings that clear) verification runner.
# Pattern: tests/run-all-415.sh.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds the recorded signature.
# Every tests/test-416-*.cjs is discovered by glob (sorted), one process at a time.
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
  elif printf '%s' "$out" | grep -qF -e "$signature"; then
    echo ">>> $label: KNOWN (pre-existing red, signature matched)"; KNOWN=$((KNOWN+1))
  else
    echo ">>> $label: FAILED (exit $status, recorded signature NOT found: $signature)"; FAIL=$((FAIL+1))
  fi
  echo ""
}

mapfile -t TESTS_416 < <(ls tests/test-416-*.cjs 2>/dev/null | sort)
if [ "${#TESTS_416[@]}" -eq 0 ]; then
  run "416 test list" false
fi
for t in "${TESTS_416[@]}"; do
  run "416: $t" node "$t"
done

# Neighbours that read the same contracts: the session binding, the status line, the tool list.
for t in tests/test-desktop-stdio-session-binding.cjs tests/test-261108-ekl-status-active-room.cjs \
         tests/test-415-context-hub-leg.cjs tests/test-415-assumption-change.cjs tests/test-374-descriptions.cjs; do
  run "neighbour: $t" node "$t"
done
run "Theo V2 managed room guides" node tests/test-theo-v2-guide.cjs
run "panel dist is fresh" node scripts/build-mos-face.cjs --check

echo "PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
[ "$FAIL" -eq 0 ]
