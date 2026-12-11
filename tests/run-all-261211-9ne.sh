#!/usr/bin/env bash
# Quick 261211-9ne aggregator: rollback checkpoints (scripts/rollback-checkpoint,
# docs/rollback/). Legs: the hermetic temp-repo test, bash -n, the no-push gate,
# the npm payload gate and the dash gate. Hyphens only. exit 0 -> FAILED=0.

set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PASS=0; FAIL=0

run() {
  local label="$1"; shift
  echo "--- $label ---"
  "$@"
  local status=$?
  if [ "$status" -eq 0 ]; then echo ">>> $label: PASSED"; PASS=$((PASS+1))
  else echo ">>> $label: FAILED"; FAIL=$((FAIL+1)); fi
  echo ""
}

run "261211-9ne rollback checkpoint test" node tests/test-261211-9ne-rollback-checkpoint.cjs

run "bash -n scripts/rollback-checkpoint" bash -n scripts/rollback-checkpoint

run "no push and no hard reset outside comments" bash -c '
  hits=$(grep -v "^[[:space:]]*#" scripts/rollback-checkpoint | grep -nE "git[[:space:]]+push|reset[[:space:]]+--hard")
  if [ -n "$hits" ]; then echo "forbidden lines:"; echo "$hits"; exit 1; fi
  exit 0'

run "npm payload leaves out scripts/rollback-checkpoint" bash -c '
  npm pack --dry-run --json --ignore-scripts 2>/dev/null | node -e "
    let s = \"\";
    process.stdin.on(\"data\", (d) => { s += d; });
    process.stdin.on(\"end\", () => {
      const j = JSON.parse(s);
      const files = (j[0] && j[0].files) || [];
      if (files.length === 0) { console.log(\"npm pack returned no file list\"); process.exit(1); }
      const hit = files.some((f) => f.path === \"scripts/rollback-checkpoint\");
      console.log(\"payload files: \" + files.length + \"; rollback-checkpoint shipped: \" + hit);
      process.exit(hit ? 1 : 0);
    });"'

run "no em-dash or en-dash in 261211-9ne files" bash -c '
  files=$(ls -d scripts/rollback-checkpoint docs/rollback/*.md tests/test-261211-9ne-*.cjs tests/run-all-261211-9ne.sh 2>/dev/null)
  hits=$(LC_ALL=C grep -lP "\xE2\x80\x94|\xE2\x80\x93" $files)
  if [ -n "$hits" ]; then echo "dash hits:"; echo "$hits"; exit 1; fi
  exit 0'

echo "PASSED=$PASS FAILED=$FAIL"
[ "$FAIL" -eq 0 ]
