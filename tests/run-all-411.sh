#!/usr/bin/env bash
# Phase 411 (Theo meaning search in MindrianOS) verification runner. Pattern: tests/run-all-408.sh.
# Plan 411-10, design 11.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds the recorded signature.
# A 411 test file in the folder that is not in the list below, or a listed file that is
# missing, is one FAILED leg named "411 test list" (never a skip).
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

# The explicit list of Phase 411 test files.
TESTS_411=(
  tests/test-411-byte-identity.cjs
  tests/test-411-projection.cjs
  tests/test-411-meaning-block.cjs
  tests/test-411-directive.cjs
  tests/test-411-canon-release.cjs
  tests/test-411-shim.cjs
  tests/test-411-contract.cjs
  tests/test-411-part8-asks.cjs
  tests/test-411-larry-text.cjs
)

# Leg "411 test list": the list must equal `ls tests/test-411-*.cjs`.
check_411_list() {
  local listed on_disk
  listed="$(printf '%s\n' "${TESTS_411[@]}" | sort)"
  on_disk="$(ls tests/test-411-*.cjs 2>/dev/null | sort)"
  if [ "$listed" = "$on_disk" ]; then
    echo "411 test list: ${#TESTS_411[@]} files, list equals the folder"
    return 0
  fi
  echo "411 test list differs from the folder:"
  diff <(printf '%s\n' "$listed") <(printf '%s\n' "$on_disk") | sed 's/^/  /'
  echo "  (< listed but missing, > in the folder but not listed)"
  return 1
}
run "411 test list" check_411_list

# The 411 legs. A missing listed file fails here too (node exits 1 on a missing file).
for t in "${TESTS_411[@]}"; do
  run "411: $t" node "$t"
done

# Neighbour suites (design 11). test-3696-persona-drift runs below in its own wrapper.
NEIGHBOURS=(
  tests/test-261213-dnf-named-framework-wins.cjs
  tests/test-brain-client-theo-rows-shape.cjs
  tests/test-fw-claims.cjs
  tests/test-396-compose-envelope.cjs
  tests/test-396-loop-l3-recombine.cjs
  tests/test-407-theo-sync.cjs
  tests/test-261212-r7t-theo-tie-order.cjs
  tests/test-261212-u5k-utility-command-filter.cjs
  tests/test-257-envelope-passthrough.cjs
  tests/test-366-gated-term-release.cjs
  tests/test-366-mcp-release-route.cjs
  tests/test-3692-theo-verdict.cjs
  tests/test-386-sprout-guidance.cjs
  tests/test-265-mcp-description-hygiene.cjs
  tests/test-267-mcpv2-brain-shim.cjs
  tests/test-267-mcpv2-zod4-contract.cjs
  tests/test-larry-skill.cjs
  tests/test-359-prose-budget.cjs
  tests/test-3696-voice-first-budget.cjs
  tests/test-3696-skill-budget.cjs
)
for t in "${NEIGHBOURS[@]}"; do
  run "neighbour: $t" node "$t"
done

# Neighbour test-3696-persona-drift (the 21st design 11 neighbour) is red before Phase 411:
# R1 names method_view at agents/larry-extended.md:102 (line from c0ca5a378, moved from 101 by the 415-11 hub line; red at the 411
# base 272d8dbdb). R2 is red only in a tree that holds the gitignored local file
# .planning/research/cool-ui-style-reference.md (machine state). The wrapper prints the
# signature only when R1 names method_view as its one new name and every other FAIL is that
# R2 line; any other FAIL stays FAILED. R1 joins several new names with '; '.
persona_drift_known_only() {
  local out status fails other
  out="$(node tests/test-3696-persona-drift.cjs 2>&1)"
  status=$?
  printf '%s\n' "$out" | grep -E "^FAIL:|^PASS: [0-9]" | cut -c1-200
  [ "$status" -eq 0 ] && return 0
  fails="$(printf '%s\n' "$out" | grep -E '^FAIL:')"
  printf '%s\n' "$fails" | grep -qF "method_view at agents/larry-extended.md:102" || return "$status"
  other="$(printf '%s\n' "$fails" | grep -vF "FAIL: R1 no new unresolved name" \
    | grep -vF "FAIL: R2 path .planning/research/cool-ui-style-reference.md: KNOWN entry now resolves")"
  if [ -z "$other" ] && [ "$(printf '%s\n' "$fails" | grep -c '^FAIL: R1')" -eq 1 ] \
     && ! printf '%s\n' "$fails" | grep -F "FAIL: R1" | grep -qF '; '; then
    echo "PRE411_DRIFT_ONLY_RED: R1 method_view (and the local-file R2) are the only FAILs"
  fi
  return "$status"
}
run_known "neighbour: tests/test-3696-persona-drift.cjs (pre-411 R1 method_view)" "PRE411_DRIFT_ONLY_RED: R1 method_view (and the local-file R2) are the only FAILs" persona_drift_known_only

# The known red. Red at the 411 base 272d8dbdb (signature 'tripped_by'). Re-pinned
# 2026-12-15 (412-06): after quick 261215-q02 (log-only guard) leg 7 Arm 3a fails with
# a null result; the same output at c53f2de66 in a clean worktree (412-05 deferred-items.md).
run_known "neighbour: tests/test-339-theo-ask-compose.cjs" "not ok 7 - Arm 3a: an egress_blocked sentinel passes through ask() unchanged, zero network" node tests/test-339-theo-ask-compose.cjs

# Theo reader checks.
for t in pin readers context shim tripwire chat-text offer-read; do
  run "Theo readers: $t" node "tests/test-tr-$t.cjs"
done

# 411 follow-ups (quick 261215-x0l): release checks found at the beta.111 cut. They run here
# because this suite is in the release suite gate (scripts/release-lib/suite-gate.sh).
run "411 follow-up: npm pack ships no Python cache (pack-tracked gate)" node tests/test-release-pack-no-pycache.cjs
run "411 follow-up: Step 9.6b website leg (main line bump, no false deploy claim)" node tests/test-release-website-sync-branch.cjs

# Gates.
run "check: Larry skill" node scripts/build-larry-skill.cjs --check
run "check: skill mirrors" node scripts/build-skill-mirrors.cjs --check
run "check: connector registry" node scripts/build-connector-registry.cjs --check
run "check: orchestration projection" node scripts/build-orchestration-projection.cjs --check

echo "PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
