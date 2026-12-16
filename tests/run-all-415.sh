#!/usr/bin/env bash
# Phase 415 (room AGENTS.md hub and ONTOLOGY.md) verification runner.
# Pattern: tests/run-all-412.sh. Plan 415-01, design section 2 (S1) and section 1.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds the recorded signature.
# Every tests/test-415-*.cjs is discovered by glob (sorted), so a later 415 plan adds a
# test file without an edit here. Two plans share a wave three times; the other plan's
# committed red test can show as FAILED while both run (see the 415 plan map).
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

# The 415 legs, discovered by glob in sorted order.
mapfile -t TESTS_415 < <(ls tests/test-415-*.cjs 2>/dev/null | sort)
if [ "${#TESTS_415[@]}" -eq 0 ]; then
  run "415 test list" false
fi
for t in "${TESTS_415[@]}"; do
  run "415: $t" node "$t"
done

# The phase canon floor tests (entry 50 from plan 415-01; entry 51 from plan 415-12 when present).
for t in tests/test-canon-entry-50-*.cjs tests/test-canon-entry-51-*.cjs; do
  [ -f "$t" ] || continue
  run "canon floor: $t" node "$t"
done

# Neighbour suites that phase 415 changes or depends on.
NEIGHBOURS=(
  tests/test-343-room-graph-integrity.cjs
  tests/test-graph-derivation-verdict.cjs
  tests/test-400-domain-gate.cjs
)
for t in "${NEIGHBOURS[@]}"; do
  run "neighbour: $t" node "$t"
done

# PRE-EXISTING REDS (design section 1, RESEARCH findings 10 and 11). Plan 415-01 ran each
# one on main at 3c806f40e before any 415 code change: the same failure lines, exit 1.
# Each wrapper prints its signature only when the recorded lines are the only failures,
# so a new failure in the same file stays FAILED.

# test-131-substrate: two legs pin an exact Set delta (12 passed, 2 failed).
t131_known_only() {
  local out status fails
  out="$(node tests/test-131-substrate.cjs 2>&1)"
  status=$?
  printf '%s\n' "$out" | grep -E '^\s*FAIL' | cut -c1-200
  [ "$status" -eq 0 ] && return 0
  fails="$(printf '%s\n' "$out" | grep -E '^\s*FAIL')"
  if [ "$(printf '%s\n' "$fails" | grep -cE '^\s*FAIL')" -eq 2 ] \
     && printf '%s\n' "$fails" | grep -qF 'FAIL test1_researchEdgeTypesPresentAdditively: edge-type net-new delta over the pre-131 Set must be exactly 2' \
     && printf '%s\n' "$fails" | grep -qF 'FAIL test2_researchEventTypesPresentAdditively: event-type net-new delta over the pre-131 Set must be exactly 3' \
     && printf '%s\n' "$out" | grep -qF 'Phase 131-01 research substrate: 12 passed, 2 failed'; then
    echo "PRE415_T131_EXACT_DELTA_RED: test1 and test2 exact-delta legs are the two FAILs"
  fi
  return "$status"
}
run_known "known red: tests/test-131-substrate.cjs (pre-415 exact Set delta)" "PRE415_T131_EXACT_DELTA_RED: test1 and test2 exact-delta legs are the two FAILs" t131_known_only

# test-365-never-do-gate: N12 byte identity against GATE_BASE (PASS 74, FAIL 1).
t365_known_only() {
  local out status fails
  out="$(node tests/test-365-never-do-gate.cjs 2>&1)"
  status=$?
  printf '%s\n' "$out" | grep -E '^FAIL' | cut -c1-200
  [ "$status" -eq 0 ] && return 0
  fails="$(printf '%s\n' "$out" | grep -E '^FAIL:')"
  if [ "$(printf '%s\n' "$fails" | grep -c '^FAIL:')" -eq 1 ] \
     && printf '%s\n' "$fails" | grep -qF 'FAIL: N12 lib/mcp/tools/gate.cjs is byte-identical to GATE_BASE'; then
    echo "PRE415_T365_N12_BYTE_RED: N12 gate.cjs byte identity is the one FAIL"
  fi
  return "$status"
}
run_known "known red: tests/test-365-never-do-gate.cjs (pre-415 N12 GATE_BASE)" "PRE415_T365_N12_BYTE_RED: N12 gate.cjs byte identity is the one FAIL" t365_known_only

echo "PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
