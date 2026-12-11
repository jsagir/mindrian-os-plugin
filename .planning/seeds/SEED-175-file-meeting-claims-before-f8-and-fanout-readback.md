---
id: SEED-175
status: planted
planted: 2026-12-11
planted_during: quick 261211-m7q (live meeting-run defects, Task 3)
trigger_when: the next change to Step 3b or Step 4 of commands/file-meeting.md, or the next live run of /mos:file-meeting
scope: small
canon_parts: [3, 9, 11]
related: commands/file-meeting.md, skills/file-meeting/SKILL.md, /tmp/claude-1000/s/295605194505/scratchpad/livemeeting/TRANSCRIPT.md (session scratch, lines 124 and 125)
---

# SEED-175: file-meeting writes the claims before the F.8 confirm, and the Step 3b readback has no fallback

Both problems existed before quick 261211-k2m. Quick 261211-m7q did not change them; it only recorded them here.
The live end-to-end run of the meeting claim-link flow (quick 261211-j90 and 261211-k2m, run at cd1cb7900) found
both. The run record is the session scratch file named in `related` (D11 at line 124, D12 at line 125).

## Problem D11: the claims exist before the navigator confirms

Step 3b sub-step 5 of commands/file-meeting.md (line 774 at the time of planting, the heading
"Call `navigation.writeClaimNode(db, params)` ONCE PER CONSOLIDATED CLAIM") writes every consolidated claim to
room.db, at review_status proposed, through `meeting claims`. Sub-step 7 and Step 4 (line 925, "No artifact files
until the navigator confirms; the claims are already saved as proposed") then say that nothing files without the
navigator. The claims are already in the graph before the F.8 confirm. The text reads as if Step 4 gates the
claim write. It gates only the artifacts.

Decide one of these:
- Keep the order and make the text say plainly that the F.8 confirm gates artifacts, not claims (a rejected nugget
  leaves its claim at proposed).
- Move the claim write after the F.8 confirm, so a nugget the navigator turns off writes no claim.

## Problem D12: the readback has no path when the fan-out did not run

Step 3b sub-step 1 (line 727) reads the five perspective rows back through `navigation.readChainState(db,
meetingRunId)`. When the Step 3a fan-out did not run, or a worker failed and its record was not persisted, the
text gives no path to the claim set. In the live run the model extracted the claims by hand.

Add one rule: which source the merge reads when fewer than five records exist (the records that exist plus the
orchestrator's own extraction, named as such in the reasoning line), and how the navigator is told.

## Out of scope here

The claim writer, the meeting key and the CLI commands (quick 261211-m7q). Only the command text order and the
readback fallback.
