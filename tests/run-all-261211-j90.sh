#!/usr/bin/env bash
# Quick 261211-j90 (handoff item 4, "claims born unconnected") verification runner.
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

# The three j90 test files.
run "test-261211-j90-claim-provenance" node tests/test-261211-j90-claim-provenance.cjs
run "test-261211-j90-claim-provenance-tools" node tests/test-261211-j90-claim-provenance-tools.cjs
run "test-261211-j90-artifact-provenance" node tests/test-261211-j90-artifact-provenance.cjs

# Regressions: the claim and filing paths this task touches.
run "test-36925-an01" node tests/test-36925-an01.cjs
run "test-276-claim-write-primitive" node tests/test-276-claim-write-primitive.cjs
run "test-276-meeting-gate-wiring" node tests/test-276-meeting-gate-wiring.cjs
run "test-claim-writer-meeting-key" node tests/test-claim-writer-meeting-key.cjs
run "test-kwl-meeting-mcp-honesty" node tests/test-kwl-meeting-mcp-honesty.cjs
run "test-claim-caller-busy" node tests/test-claim-caller-busy.cjs
# Pre-existing red at c715b7f4d (before this task): fileArtifact first-body-line assertion.
run_known "test-i2x-t2-node-write-back" 1 \
  "fileArtifact: text is empty string when no usable body line" \
  node tests/test-i2x-t2-node-write-back.cjs
# Pre-existing red at c715b7f4d (before this task): the version-path UPDATE in typed-claim.cjs (claim-writer
# integrity fix, 2026-12-02) and two eureka-portfolio-calibrate.cjs statements are not in the inventory. This task
# adds no mutation statement: the scan count for typed-claim.cjs stays 1 and reasoning-write.cjs stays 0.
run_known "test-369-writer-inventory" 3 \
  "PASS=28 FAIL=1" \
  "lib/core/navigation/typed-claim.cjs: 1 unlisted mutation site(s)" \
  "scripts/eureka-portfolio-calibrate.cjs: 2 unlisted mutation site(s)" \
  node tests/test-369-writer-inventory.cjs
run "test-grade-grant" node tests/test-grade-grant.cjs
run "test-qa02-lane-a" node tests/test-qa02-lane-a.cjs
run "test-qa02-q22-undeclared-section" node tests/test-qa02-q22-undeclared-section.cjs
run "test-363-filing" node tests/test-363-filing.cjs
run "test-3696-operation-probe" node tests/test-3696-operation-probe.cjs
run "test-400-3-mcp-filing-index" node tests/test-400-3-mcp-filing-index.cjs
run "test-366-canon-at-filing" node tests/test-366-canon-at-filing.cjs
run "test-370-filedoor" node tests/test-370-filedoor.cjs
run "test-qa02-g-q19-filing-fidelity" node tests/test-qa02-g-q19-filing-fidelity.cjs
run "test-343-path-hygiene" node tests/test-343-path-hygiene.cjs
run "test-36925-rid-binding" node tests/test-36925-rid-binding.cjs

# Dash gate: no U+2013 or U+2014 in any file this quick task touches.
J90_FILES=(
  lib/core/navigation/typed-claim.cjs
  lib/core/navigation/reasoning-write.cjs
  lib/core/navigation.cjs
  lib/mcp/tools/claim.cjs
  lib/mcp/tool-router.cjs
  lib/mcp/tools/views.cjs
  lib/core/navigation/CONTEXT.md
  references/meeting/filing-protocol.md
  docs/2026-11-24-HANDOFF-room-wiring-faults-critical.md
  tests/test-261211-j90-claim-provenance.cjs
  tests/test-261211-j90-claim-provenance-tools.cjs
  tests/test-261211-j90-artifact-provenance.cjs
  tests/run-all-261211-j90.sh
  tests/run-all-150.8.sh
  tests/test-343-path-hygiene.cjs
  tests/test-270-tool-schema-budget.cjs
  tests/test-374-descriptions.cjs
  tests/test-374-engine-busy.cjs
  tests/fixtures/267/wire-snapshot-zod3.json
  tests/fixtures/267/wire-snapshot-zod4.json
  tests/fixtures/384-s7-tools-list-golden.json
  tests/test-366-canon-at-filing.cjs
  tests/test-36925-rid-binding.cjs
)
dash_gate() {
  local hits
  local status
  # A UTF-8 locale is needed for \x{2013} in a PCRE class; grep exit 1 means no hit, 0 a hit, 2 an error.
  hits="$(LC_ALL=C.UTF-8 grep -nP '[\x{2013}\x{2014}]' "${J90_FILES[@]}" 2>&1)"
  status=$?
  if [ "$status" -eq 1 ]; then
    echo "no em or en dash in ${#J90_FILES[@]} files"
    return 0
  fi
  printf '%s\n' "$hits" | head -n 20
  return 1
}
run "dash gate (U+2013, U+2014)" dash_gate

echo "========================================"
echo "  Quick 261211-j90 verification"
echo "  PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
echo "========================================"
echo "PASSED=$PASS FAILED=$FAIL"
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
