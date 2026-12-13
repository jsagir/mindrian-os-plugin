#!/usr/bin/env bash
# Phase 408 (the Minto opportunity mode of /mos:structure-argument, SEED-174) verification runner.
# Plan 408-09. Pattern: tests/run-all-407.sh.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds the recorded signature.
# A 408 test file in the folder that is not in the list below, or a listed file that is
# missing, is one FAILED leg named "408 test list" (never a skip).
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

# The explicit list of Phase 408 test files.
TESTS_408=(
  tests/test-408-writers.cjs
  tests/test-408-doors.cjs
  tests/test-408-module.cjs
  tests/test-408-agent.cjs
  tests/test-408-reference.cjs
  tests/test-408-script-read.cjs
  tests/test-408-script-file.cjs
  tests/test-408-part8.cjs
  tests/test-408-surface.cjs
)

# Leg "408 test list": the list must equal `ls tests/test-408-*.cjs`.
check_408_list() {
  local listed on_disk
  listed="$(printf '%s\n' "${TESTS_408[@]}" | sort)"
  on_disk="$(ls tests/test-408-*.cjs 2>/dev/null | sort)"
  if [ "$listed" = "$on_disk" ]; then
    echo "408 test list: ${#TESTS_408[@]} files, list equals the folder"
    return 0
  fi
  echo "408 test list differs from the folder:"
  diff <(printf '%s\n' "$listed") <(printf '%s\n' "$on_disk") | sed 's/^/  /'
  echo "  (< listed but missing, > in the folder but not listed)"
  return 1
}
run "408 test list" check_408_list

# The 408 legs. A missing listed file fails here too (node exits 1 on a missing file).
for t in "${TESTS_408[@]}"; do
  run "408: $t" node "$t"
done

# Neighbour suites. The bono and intel-pipeline legs (test-223-close-loop, test-223-intel-pipeline,
# test-261006-0hl-close-loop-cli) are the T19 proof that the default writer path is unchanged.
NEIGHBOURS=(
  tests/test-223-close-loop.cjs
  tests/test-223-intel-pipeline.cjs
  tests/test-223-supersedes-chain.cjs
  tests/test-223-part8-egress.cjs
  tests/test-261006-0hl-close-loop-cli.cjs
  tests/test-355-gate-opportunity-promotion.cjs
  tests/test-354-gate-subject-promotion.cjs
  tests/test-365-floor-gate.cjs
  tests/test-365-baseline.cjs
  tests/test-407-door-events.cjs
  tests/test-407-decision-audit-core.cjs
  tests/test-407-commit-door.cjs
  tests/test-407-commit-command.cjs
  tests/test-407-freeze-pin.cjs
  tests/test-407-part8.cjs
  tests/test-407-theo-sync.cjs
  tests/test-389-seed-structure.cjs
  tests/test-389-share.cjs
  tests/test-389-full-pyramid.cjs
  tests/test-389-retire-core.cjs
  tests/test-389-seed-cli.cjs
  tests/test-389-seed-egress.cjs
  tests/test-400-description-budget.cjs
  tests/test-larry-skill.cjs
  tests/test-403-omit-claudemd.cjs
  tests/test-401-tool-grants.cjs
  tests/test-359-prose-budget.cjs
  tests/test-369-writer-inventory.cjs
  tests/test-369-gate-raised.cjs
  tests/test-369-gate-mirror.cjs
  tests/test-369-gate-mirror-shell.cjs
  tests/test-198-chokepoint-guard.test.cjs
  tests/test-271-plugin-path-anchoring.cjs
  tests/test-274-script-invocation-anchoring.cjs
  tests/test-267-mcpv2-prompts.cjs
  tests/test-270-tool-schema-budget.cjs
  tests/test-384-s7-mcp-start.cjs
  tests/test-366-canon-at-filing.cjs
  tests/test-250-doctrine-fence.cjs
  # Plan 408-09 sweep: G8 pins that every gate.cjs change since the Phase 400 base deletes no
  # line (git diff --numstat). The door 1 edit of plan 408-02 deleted 2 lines; the leg guards it.
  tests/test-400-domain-gate.cjs
)
for t in "${NEIGHBOURS[@]}"; do
  run "neighbour: $t" node "$t"
done

# Theo reader checks.
for t in pin readers context shim tripwire chat-text offer-read; do
  run "Theo readers: $t" node "tests/test-tr-$t.cjs"
done

# Born-wired, projection, mirror, registry, harness, render and shape checks.
run "check: connector registry" node scripts/build-connector-registry.cjs --check
run "check: orchestration projection" node scripts/build-orchestration-projection.cjs --check
run "check: Larry skill" node scripts/build-larry-skill.cjs --check
run "check: skill mirrors" node scripts/build-skill-mirrors.cjs --check
run "check: command registry" node scripts/build-command-registry.cjs --check
run "check: harness manifest" node scripts/build-harness-manifest.cjs --check
run "check: render coverage" node scripts/check-render-coverage.cjs
run "check: shape declaration" node scripts/check-shape-declaration.cjs --check

# Job sentences: the 19 agents (18 plus agents/opportunity-pyramid-reasoner.md) all carry a sentence.
job_sentences_agents_19() {
  local out status
  out="$(node scripts/apply-job-sentences.cjs --check --require-all 2>&1)"
  status=$?
  printf '%s\n' "$out" | tail -n 8
  [ "$status" -eq 0 ] || return "$status"
  printf '%s' "$out" | grep -qF "agents 19/19" || { echo "agents 19/19 not found in the output"; return 1; }
  return 0
}
run "check: job sentences (agents 19/19)" job_sentences_agents_19

# Pre-existing reds (red at tag rollback/minto-opportunity-mode-start), each with its signature.
run_known "known: job sentences (S7, F1)" "framework_statements: 336" node tests/test-400-job-sentences.cjs
run_known "known: job sentence lib (L6)" "336 !== 184" node tests/test-400-job-sentence-lib.cjs
run_known "known: review lists (V1, V2)" "computed framework-statements" node tests/test-400-review-lists.cjs

# Neighbour test-369.26-registry-sync is red at the tag with the framework-names asset drift
# (assets/framework-names.json differs from data/framework-names.json; 407-10 precedent: the UI
# registry copy is refreshed by hand, sync-assets would also copy the drifting pair). The wrapper
# prints the signature only when that drift is the one failing leg; any other FAIL stays FAILED.
registry_sync_drift_only() {
  local out status
  out="$(node tests/test-369.26-registry-sync.cjs 2>&1)"
  status=$?
  printf '%s\n' "$out"
  [ "$status" -eq 0 ] && return 0
  if printf '%s\n' "$out" | grep -qx "7 passed, 1 failed" \
     && printf '%s\n' "$out" | grep -qF "FAIL assets/framework-names.json: differs from data/framework-names.json" \
     && [ "$(printf '%s\n' "$out" | grep -cE '^    FAIL assets/')" -eq 1 ]; then
    echo "DRIFT_ONLY_RED: framework-names asset drift is the one FAIL"
  fi
  return "$status"
}
run_known "known: registry sync (framework-names drift)" "DRIFT_ONLY_RED: framework-names asset drift is the one FAIL" registry_sync_drift_only

# Neighbour test-341-payload-ceiling arm 1 runs `run-harness.cjs --check`, which fails when the
# blocking policy gate-worktree-hygiene finds agent worktree folders under .claude/worktrees that
# git does not register (machine state, not code; doctor --acceptance at the 408-01 base names the
# same worktree-hygiene regression). The wrapper prints the signature only when arm 1 is the one
# FAIL and gate-worktree-hygiene is the one failing harness policy.
payload_ceiling_hygiene_only() {
  local out status harness fails
  out="$(node tests/test-341-payload-ceiling.cjs 2>&1)"
  status=$?
  printf '%s\n' "$out" | grep -E "PASS:|FAIL:|RESULT:" | cut -c1-200
  [ "$status" -eq 0 ] && return 0
  printf '%s\n' "$out" | grep -qx "RESULT: PASS=5 FAIL=1" || return "$status"
  printf '%s\n' "$out" | grep -qF "FAIL: arm 1: run-harness.cjs --check exits 0" || return "$status"
  harness="$(node scripts/run-harness.cjs --check 2>&1)"
  fails="$(printf '%s\n' "$harness" | grep -E '^[a-z0-9-]+ +[a-z]+ +fail ' | awk '{print $1}' | sort -u | tr '\n' ' ')"
  echo "failing harness policies: $fails"
  if [ "$fails" = "gate-worktree-hygiene " ]; then
    echo "HYGIENE_ONLY_RED: gate-worktree-hygiene is the one failing harness policy"
  fi
  return "$status"
}
run_known "known: payload ceiling arm 1 (worktree hygiene, machine state)" "HYGIENE_ONLY_RED: gate-worktree-hygiene is the one failing harness policy" payload_ceiling_hygiene_only

echo "PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
