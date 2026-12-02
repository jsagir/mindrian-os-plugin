# Phase 402 independent code review

Findings are sorted by severity. Evidence below is from the current worktree. No build test was run.

## Blocker

None found.

## Major

### M1. K4-R1 conflicts with the current block envelope

PROVEN: K4-R1 says that the intercept block has no `continue` key, but `buildEnforcementEnvelope` still sets `continue: false` at `scripts/check-card-fire.cjs:867-877`. Its acceptance criterion says the same at `402-DESIGN.md:541,548`. The tests pin `continue === false` at `tests/test-ga4-card-fire-interceptor.cjs:187-188`, `tests/test-ga4-card-fire-e2e-179.cjs:120-121,575-576`, and `tests/test-359-declared-arm.cjs:542-543`. The second Stop route also has the key and exposes the slug `stop-gate-relevant-unanswered` as its `reason` (`scripts/on-stop:117-122`). Claude displays this field to the person, as the code comments state (`scripts/check-card-fire.cjs:862-865`). The slug is not safe for a person to read. K4-R2 requires a calm fixed phrase at both sites (`402-DESIGN.md:542`).

Fix: remove `continue: false` from both block objects, replace the on-stop slug with a fixed calm phrase, and update the named tests to assert the new envelope.

### M2. The lock attempt limit does not prove the 4,000 ms maximum

PROVEN: K4-R5 sets `W` to measured p95 free-lock time over 20 runs, then subtracts it from 4,000 ms (`402-DESIGN.md:545`). It labels the result a worst-case limit. A p95 value is not a maximum. The existing code has 300 attempts and a 20 ms sleep (`scripts/check-card-fire.cjs:958-977`); two calls occur on the longest intercept and pass paths (`:1827-1841`, `:1849-1855`). The old comment claims about 6 seconds and cites an old 5-second hook row (`:958-975`), while K4-R5 uses the 4-second bound. The design requires measurement before selecting attempts, so that number is not yet measured; 300 is the current code value and is not an acceptable design result under its own bound.

Fix: define and measure a conservative upper bound for non-sleep work under lock contention, include it in the formula, and select an attempts value that meets the 4,000 ms route limit.

### M3. The flag-on route omits the `stop_hook_active` guard by design

PROVEN: the flag-on route in `scripts/on-stop:117-123` emits a block. K4-R4 and K4-R5 apply only to `scripts/check-card-fire.cjs`, and section 15 explicitly excludes the flag-on route (`402-DESIGN.md:544-545,550`). The design names the future owner as the phase that makes `MINDRIAN_MCP_FIRST` default-on (`:498`). Therefore the current slice cannot make both routes safe if the flag becomes default-on before that follow-up ships.

Fix: make the follow-up guard a release dependency and prevent the default flag change until that route implements and verifies the loop guard and bounded wait.

## Minor

### m1. The missing-list failure mode is safe, but the review did not execute it

PROVEN: the design makes `hot-tools.cjs` a required module and says a missing file must stop server startup (`402-DESIGN.md:3.3`). It rejects the silent zero-mark path (`:3.3`). This is the right failure mode: it fails closed instead of deferring every tool. No server was started with the file missing, so runtime behavior remains UNVERIFIED.

Fix: add or retain an isolated test that proves a missing required list fails server startup before the flip.

### m2. `stop_hook_active` deliberately consumes the reached gate

PROVEN: K4-R4 makes the active-hook path log, clear both counters, consume reached gates, and pass (`402-DESIGN.md:544`). The existing pass route also clears both counters and consumes reached gates (`scripts/check-card-fire.cjs:1847-1856`). This avoids a stale mint and a growing session count. The specified order does not leave either counter or gate in a stale state. The flag-on route is excluded as stated in M3.

Fix: assert both counters are zero and the reached gate is consumed in the new active-hook test, as AC1.3 requires (`402-DESIGN.md:548`).

## Verdict

**402: READY WITH CHANGES.** Resolve M1 and M2 before the card-fire build. Keep the flag-on owner gate in place before any default-on change.

STATUS: DONE
CHANGED: `.planning/phases/402-lighter-runtime/402-CODEX-REVIEW.md` only.
VERIFIED: Read the design, context, research, both prior reviews, named source files, and named tests by inspection. Confirmed all 23 hot-list names occur as quoted tool identifiers in `lib/mcp/`. No tests or runtime probes were run.
UNVERIFIED: The 23 hot-list names against the complete live registration census; actual missing-module startup behavior; lock timing and selected attempt count; all test outcomes; the other build branch.
RISKS: A p95 measurement can understate a worst-case duration. The flag-on route can loop if it becomes the default before its follow-up fix.
NEXT: Apply M1 and M2, then verify the card-fire tests and timing acceptance before merge.
