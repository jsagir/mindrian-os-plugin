#!/usr/bin/env bash
# Quick 261211-m7q (the live meeting-run defects D1 to D17) verification runner.
# Pattern: tests/run-all-261211-k2m.sh.
# run: exit 0 PASSED, exit 77 SKIPPED (ENV GAP), any other exit FAILED.
# run_known: a pre-existing red passes only when its output holds EVERY recorded signature.
# No em or en dashes.
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# The measured HEAD before the first m7q commit (the plan commit 6388ed5d0).
M7Q_BASE=6388ed5d0682669a41b37edb48559d04b4dcde31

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

# The three m7q test files.
run "test-261211-m7q-meeting-claim-identity" node tests/test-261211-m7q-meeting-claim-identity.cjs
run "test-261211-m7q-meeting-target-and-date" node tests/test-261211-m7q-meeting-target-and-date.cjs
run "test-261211-m7q-cli-meeting-command" node tests/test-261211-m7q-cli-meeting-command.cjs

# The k2m aggregator (it runs the j90 aggregator), Phase 407, the freeze pin and the skill mirror check.
run "run-all-261211-k2m" bash tests/run-all-261211-k2m.sh
run "run-all-407" bash tests/run-all-407.sh
run "test-407-freeze-pin" node tests/test-407-freeze-pin.cjs
run "build-skill-mirrors --check" node scripts/build-skill-mirrors.cjs --check

# The meeting sweep (the 20 files measured at M7Q_BASE), in the ambient environment.
MEETING_SWEEP=(
  tests/test-261211-k2m-claim-provenance-repair.cjs
  tests/test-261211-k2m-file-meeting-claim-links.cjs
  tests/test-261211-k2m-repair-script.cjs
  tests/test-261211-j90-claim-provenance-tools.cjs
  tests/test-265-file-meeting-perspectives.cjs
  tests/test-276-meeting-gate-wiring.cjs
  tests/test-347-meeting-fanout-records.cjs
  tests/test-348-validity-window.cjs
  tests/test-354-concurrency-surfaces.cjs
  tests/test-354-gate-subject-promotion.cjs
  tests/test-355-gate-opportunity-promotion.cjs
  tests/test-365-acceptance-floor.cjs
  tests/test-365-acceptance-one-week.cjs
  tests/test-365-floor-gate.cjs
  tests/test-386-sprout-split-route.cjs
  tests/test-claim-caller-busy.cjs
  tests/test-claim-writer-meeting-key.cjs
  tests/test-desktop-stdio-session-binding.cjs
  tests/test-kwl-meeting-mcp-honesty.cjs
  tests/test-qa02-g-q18-meeting-notice.cjs
)
for f in "${MEETING_SWEEP[@]}"; do
  run "sweep $(basename "$f" .cjs)" node "$f"
done

# Regressions: the meeting command text, the script anchoring and the filing scans.
run "test-343-path-hygiene" node tests/test-343-path-hygiene.cjs
run "test-265-file-meeting-gates" node tests/test-265-file-meeting-gates.cjs
run "test-261127-bnd-command-text" node tests/test-261127-bnd-command-text.cjs
run "test-261127-bnd-shell-args-bash" node tests/test-261127-bnd-shell-args-bash.cjs
run "test-274-script-invocation-anchoring" node tests/test-274-script-invocation-anchoring.cjs
run "test-qa02-g-q19-filing-fidelity" node tests/test-qa02-g-q19-filing-fidelity.cjs
run "test-366-canon-at-filing" node tests/test-366-canon-at-filing.cjs
# Pre-existing red (recorded by quick 261211-j90 and 261211-k2m): the same unlisted sites. The typed-claim.cjs line
# moved from 598 to 615 with Task 1 (the line number is not part of the signature). Task 3 adds no mutation statement.
# Healed 2026-12-11 (quick 261211-n4v added task): the 3 sites are inventory rows U10 and D5; the KNOWN wrapper is gone.
run "test-369-writer-inventory" node tests/test-369-writer-inventory.cjs

# The decision audit stays untouched by this quick task (Phase 407 owns it).
# decision-audit.cjs: checked only over this quick task's own commit range (M7Q_BASE to M7Q_LAST, its last
# commit). Phase 408 plan 02 edits the file legitimately (commit 6817c327d, door 2, owner ruling OR-1); that
# edit is outside this quick task. CTO decision 2026-12-11.
# agents/decision-auditor.md: frozen forever, so it is checked against HEAD and the working tree.
M7Q_LAST=$(git rev-parse --verify --quiet "166eeac8e^{commit}")
decision_audit_unchanged() {
  [ -n "$M7Q_LAST" ] \
    && git diff --quiet "$M7Q_BASE" "$M7Q_LAST" -- lib/core/navigation/decision-audit.cjs \
    && git diff --quiet "$M7Q_BASE" HEAD -- agents/decision-auditor.md \
    && git diff --quiet -- agents/decision-auditor.md
}
run "decision-audit.cjs unchanged in M7Q_BASE..M7Q_LAST and agents/decision-auditor.md unchanged since M7Q_BASE" decision_audit_unchanged

# Dash gate: no U+2013 or U+2014 in any file of this quick task (the plan's files_modified that exist).
M7Q_FILES=(
  lib/core/navigation/typed-claim.cjs
  lib/core/navigation.cjs
  lib/mcp/tool-router.cjs
  lib/core/navigation/CONTEXT.md
  tests/test-343-path-hygiene.cjs
  tests/test-261211-m7q-meeting-claim-identity.cjs
  lib/mcp/tools/views.cjs
  lib/core/lazygraph-ops.cjs
  lib/core/claim-provenance-repair.cjs
  scripts/repair-claim-provenance.cjs
  references/meeting/filing-protocol.md
  tests/test-261211-m7q-meeting-target-and-date.cjs
  lib/core/meeting-filing.cjs
  scripts/mindrian-tools.cjs
  commands/file-meeting.md
  skills/file-meeting/SKILL.md
  tests/test-261211-m7q-cli-meeting-command.cjs
  tests/run-all-261211-m7q.sh
  .planning/seeds/SEED-175-file-meeting-claims-before-f8-and-fanout-readback.md
  tests/test-354-concurrency-surfaces.cjs
  tests/test-claim-caller-busy.cjs
)
dash_gate() {
  local hits
  local status
  # A UTF-8 locale is needed for \x{2013} in a PCRE class; grep exit 1 means no hit, 0 a hit, 2 an error.
  hits="$(LC_ALL=C.UTF-8 grep -nP '[\x{2013}\x{2014}]' "${M7Q_FILES[@]}" 2>&1)"
  status=$?
  if [ "$status" -eq 1 ]; then
    echo "no em or en dash in ${#M7Q_FILES[@]} files"
    return 0
  fi
  printf '%s\n' "$hits" | head -n 20
  return 1
}
run "dash gate (U+2013, U+2014)" dash_gate

echo "========================================"
echo "  Quick 261211-m7q verification"
echo "  PASSED=$PASS FAILED=$FAIL SKIPPED=$SKIP KNOWN=$KNOWN"
echo "========================================"
echo "PASSED=$PASS FAILED=$FAIL"
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
