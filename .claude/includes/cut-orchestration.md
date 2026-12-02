# Cut Orchestration (measured on cut 1, 2026-11-28)

The general rules (written contract per lane, orchestrator on decisions, checkpoint handoff, measure from the first request) are in the owner's user-level instructions. This file holds the MindrianOS details.

## Start of a cut

- Create `.planning/cuts/<version>/SESSIONS.md` before the first lane starts. It lists: the root session ids, one line per lane (owner session, worktree folder named `MindrianOS-Plugin-<lane>`, scope, completion check), and the start time. Update it when a lane starts or ends.
- One lane = one worktree = one branch. Merge into the staging branch one lane at a time, scan the diff first (personal names, home paths, em and en dashes), and keep planning files out of lane merges: they travel in one planning commit.
- Narrow agents start without the project instruction file (Phase 403, `omitClaudeMd`). Keep a delegated brief short and put file and line references in it.

## During a cut

- Run the full gate script once per merge window, not after every lane. Include `run-all-400.5.sh`, `run-all-400.4.sh`, `run-all-400.sh` and the suites named in `CUT-1-SCOPE.md` section 4.
- Write `.planning/cuts/<version>/HANDOFF.md` when the orchestrator context passes about 250K tokens: done, running (session ids), checks passed, next decision. Resume from it in a new session. This is a trial: record in the file whether any lane was dispatched twice.
- Wait once per event with one monitor and one long fallback wake-up. Do not answer an unchanged stop-hook result with new tool calls.
- Release steps that need the owner stay with the owner: the real-room receipt (a person reads it), the Theo apply line, the release script, the key-holder question.

## End of a cut

Run `python3 ~/.claude/scripts/cut-usage-report.py --roots <ids> --lanes MindrianOS-Plugin --since <start>` and file the output with the verification results and the rework count (lanes redone after a handoff) in `.planning/cuts/<version>/USAGE.md`.

Cut 1 baseline for comparison (measured from the transcripts, the orchestrator family `a0dd4fa1` only): 3,661 calls, 7.10 M output tokens, 940 M cache reads, median context 242 K; 88% of the calls came from subagents. Unchanged stop-hook replies and waiting were 8.8% of cache reads across the whole cut.
