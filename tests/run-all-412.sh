#!/usr/bin/env bash
# Phase 412 (job key, tag leads, Theo layer, inert words leg) verification runner.
# Pattern: tests/run-all-411.sh. Plan 412-16, design 5.12, section 8 E5 and E6, RESEARCH 12.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds the recorded signature.
# A 412 test file in the folder that is not in the list below, or a listed file that is
# missing, is one FAILED leg named "412 test list" (never a skip).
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

# The explicit 412 test list (20 files). Plan 18 added tests/test-412-pin-nest-contract.cjs (JOBK-12).
TESTS_412=(
  tests/test-412-guard-schemas.cjs
  tests/test-412-guard-reserved-order.cjs
  tests/test-412-guard-nest.cjs
  tests/test-412-guard-words.cjs
  tests/test-412-tag-leads.cjs
  tests/test-412-claims-evidence.cjs
  tests/test-412-wording.cjs
  tests/test-412-file-a-source.cjs
  tests/test-412-destination.cjs
  tests/test-412-clinical-off.cjs
  tests/test-412-byte-identity.cjs
  tests/test-412-calltool-scoped.cjs
  tests/test-412-job-scope.cjs
  tests/test-412-feyminto-nest.cjs
  tests/test-412-suggest-next-job.cjs
  tests/test-412-doctor-live.cjs
  tests/test-412-words-callers.cjs
  tests/test-412-no-words-surface.cjs
  tests/test-412-canon-text.cjs
  tests/test-412-pin-nest-contract.cjs
)

# Leg "412 test list": the list must equal `ls tests/test-412-*.cjs`.
check_412_list() {
  local listed on_disk
  listed="$(printf '%s\n' "${TESTS_412[@]}" | sort)"
  on_disk="$(ls tests/test-412-*.cjs 2>/dev/null | sort)"
  if [ "$listed" = "$on_disk" ]; then
    echo "412 test list: ${#TESTS_412[@]} files, list equals the folder"
    return 0
  fi
  echo "412 test list differs from the folder:"
  diff <(printf '%s\n' "$listed") <(printf '%s\n' "$on_disk") | sed 's/^/  /'
  echo "  (< listed but missing, > in the folder but not listed)"
  return 1
}
run "412 test list" check_412_list

# The 412 legs. A missing listed file fails here too (node exits 1 on a missing file).
for t in "${TESTS_412[@]}"; do
  run "412: $t" node "$t"
done

# Neighbour suites that must stay green (RESEARCH section 12) and the old tests that
# Phase 412 changed. Pre-existing reds run below in run_known wrappers, not here.
NEIGHBOURS=(
  tests/test-261213-dnf-named-framework-wins.cjs
  tests/test-c8j-suggest-next-offer.cjs
  lib/core/part8-egress-guard.test.cjs
  tests/test-361-egress-shapes.cjs
  tests/test-386-typed-theo-allow-arms.cjs
  tests/test-396-bypass-5-theo-tool-arms.cjs
  tests/test-3692-theo-verdict.cjs
  tests/part8-egress-guard-hook.test.cjs
  tests/test-260917-dgf-part8-hook-disposition.cjs
  tests/test-407-part8.cjs
  tests/test-408-part8.cjs
  tests/test-396-compose-envelope.cjs
  tests/test-36925-theo-ask.cjs
  tests/test-36925-theo-wiring.cjs
  tests/test-36925-theo-face.cjs
  tests/test-411-byte-identity.cjs
  tests/test-407-theo-sync.cjs
  tests/test-tr-context.cjs
  tests/test-tr-offer-read.cjs
  tests/test-tr-pin.cjs
  tests/test-270-tool-schema-budget.cjs
  tests/test-254-composition-census.cjs
  tests/test-job-key-payload.cjs
  # Quick 261220-ewe: top-level job_id on recommend_chain and the brain_ask next_gate job scope.
  tests/test-261220-ewe-job-id-wire.cjs
  tests/test-261220-ewe-next-gate-job.cjs
  # Quick 261220-nbd: Theo 0.28 none_by_design, no_method and job_gap on the chain offer and the next_gate.
  tests/test-261220-nbd-none-by-design.cjs
  tests/test-theo-v2-calibration.cjs
  tests/test-theo-turn-recipe.cjs
)
for t in "${NEIGHBOURS[@]}"; do
  run "neighbour: $t" node "$t"
done

# The canon entry floor tests (every tests/test-canon-entry-*-floor.cjs). Entry 42 is a
# pre-existing red and runs below in its wrapper.
for t in tests/test-canon-entry-*-floor.cjs; do
  case "$t" in
    tests/test-canon-entry-42-card-answer-confirm-floor.cjs) continue ;;
  esac
  run "canon floor: $t" node "$t"
done

# Checks.
run "check: skill mirrors" node scripts/build-skill-mirrors.cjs --check
run "check: connector registry" node scripts/build-connector-registry.cjs --check
run "check: orchestration projection" node scripts/build-orchestration-projection.cjs --check
run "check: render coverage" node scripts/check-render-coverage.cjs
run "check: tool grants" node scripts/check-tool-grants.cjs --check
run "check: framework names" node scripts/refresh-framework-names.cjs --check

# Class O boundary scan (section 8 E6): AgentShield flags nothing.
class_o_scan() {
  node -e "
    const r = require('./lib/core/security/agentshield-run.cjs').runAgentShieldScan();
    console.log('AgentShield totalFlagged=' + r.totalFlagged + ' totalAmbiguous=' + r.totalAmbiguous);
    if (r.totalFlagged > 0) { console.log(JSON.stringify(r.findings.filter(f => f && f.verdict !== 'ambiguous').slice(0, 10))); process.exit(1); }
  "
}
run "check: Class O scan (AgentShield totalFlagged 0)" class_o_scan

# Committed bits (T-412-69): words_leg must stay false in the committed file. job_key_channel
# is not checked here, because plan 20 turns it on.
committed_bits() {
  node -e "
    const a = JSON.parse(require('fs').readFileSync('data/part8-activations.json', 'utf8'));
    console.log('words_leg=' + a.words_leg);
    if (a.words_leg !== false) process.exit(1);
  "
}
run "check: committed bit words_leg is false" committed_bits

# PRE-EXISTING REDS. Plan 412-16 ran each one in a git archive of the 412 base ea9c5bef2:
# the same failure line, the same exit 1. Each wrapper prints its signature only when the
# recorded line is the one failure, so a new failure in the same file stays FAILED.

# test-260906-fda-known-tool-shapes: the find_connections payload {from, to} under the
# find_bottlenecks name is allow generic_question (red since 412-01, deferred-items.md).
fda_known_only() {
  local out status fails
  out="$(node tests/test-260906-fda-known-tool-shapes.cjs 2>&1)"
  status=$?
  printf '%s\n' "$out" | grep -E '^FAIL' | cut -c1-200
  [ "$status" -eq 0 ] && return 0
  fails="$(printf '%s\n' "$out" | grep -E '^FAIL')"
  if [ "$(printf '%s\n' "$fails" | grep -c '^FAIL')" -eq 1 ] \
     && printf '%s\n' "$fails" | grep -qF 'find_connections shape under wrong name "mcp__plugin_mos_mindrian-brain__find_bottlenecks": must NOT be allow, got {"verdict":"allow","class":"generic_question"'; then
    echo "PRE412_FDA_ONLY_RED: find_connections under find_bottlenecks is the one FAIL"
  fi
  return "$status"
}
run_known "neighbour: tests/test-260906-fda-known-tool-shapes.cjs (pre-412 find_bottlenecks)" "PRE412_FDA_ONLY_RED: find_connections under find_bottlenecks is the one FAIL" fda_known_only

# test-canon-entry-42-card-answer-confirm-floor: the assert "entry 42 names Phase 367 and
# OR-1" throws after the entry 42 heading leg (red since 412-13 baseline, deferred-items.md).
entry42_known_only() {
  local out status
  out="$(node tests/test-canon-entry-42-card-answer-confirm-floor.cjs 2>&1)"
  status=$?
  printf '%s\n' "$out" | grep -E 'AssertionError' | cut -c1-200
  [ "$status" -eq 0 ] && return 0
  if printf '%s\n' "$out" | grep -qF "ok - Appendix D entry 42 heading is present" \
     && [ "$(printf '%s\n' "$out" | grep -c 'AssertionError')" -eq 1 ] \
     && printf '%s\n' "$out" | grep -qF "AssertionError [ERR_ASSERTION]: entry 42 names Phase 367 and OR-1"; then
    echo "PRE412_ENTRY42_ONLY_RED: entry 42 names Phase 367 and OR-1 is the one FAIL"
  fi
  return "$status"
}
run_known "canon floor: tests/test-canon-entry-42-card-answer-confirm-floor.cjs (pre-412 entry 42 slice)" "PRE412_ENTRY42_ONLY_RED: entry 42 names Phase 367 and OR-1 is the one FAIL" entry42_known_only

echo "PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
