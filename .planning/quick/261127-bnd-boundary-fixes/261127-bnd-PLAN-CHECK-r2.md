---
kind: plan check
target: 261127-bnd-PLAN.md r2
base: origin/main 88c8306e7
date: 2026-11-27
verdict: PASS WITH CHANGES (3 blockers, 4 warnings)
---

# Plan check of the boundary fixes plan r2

## Findings

- Missed call sites, blocker: commands/file-meeting.md:316 (mirror skills/file-meeting/SKILL.md:311): `scripts/create-speaker-profile <room_dir> <speaker-slug> <speaker-role> <display-name>`; the name comes from a transcript and has no quotes (a ninth script). commands/room.md:318 and 346: `claim-checks.cjs show --room "<room path>" <id or words>`, no quotes; the plan lists it under "Observed" and does not fix it.
- Lower class, list only: commands/skill.md:88 and :101; commands/find-connections.md:102; commands/room.md:554; commands/vault.md:117; commands/persona.md:594.
- Warning: the new text of commands/find-analogies.md:184 and pipelines/analogy/03-search.md:58 keeps `brain_search_semantic`; no file in lib, scripts or bin has that tool; case B3 does not see a bare name.
- graph-query: the plan uses both controls (read-only handle plus a first-keyword allow-list); cases Q1 to Q16 cover the write forms. Warning, not in the goal: no time limit or row limit; a recursive WITH can block the server.
- Temp files, blocker: "the OS temp directory" only: shared folder, no mode, predictable name, no removal. commands/persona.md:160 and 463 already use `mktemp -d`.
- Ratchet, blocker: P2 pins the pair and P3 pins the file; a new unsafe line with a known pair, or a new `$ARGUMENTS` line in one of the 32 files, passes; a placeholder with no quotes is not seen.
- Base-green: `doctor.cjs --acceptance` runs in the session environment (plan lines 222, 646, 1242); scripts/doctor.cjs:3733 takes `process.env.HOME`, so the run writes to the real install state; G4 misses a point that goes from PASS to SKIP or is absent.
- OR-47 outside evidence: absent.

## Exact edits

C1 (blocker). Add scripts/create-speaker-profile to Task 4 and to `files_modified` (56 files). Contract row 9: `create-speaker-profile <room_dir> <speaker-slug> --role-file <file> --name-file <file>`; the file form applies when argument 3 starts with `--`; first line of each file; refusal exit 1 before any folder is made. New text of commands/file-meeting.md line 316: write the speaker's role and display name to `<speaker-role.txt>` and `<speaker-name.txt>` (rule of C2), then run `bash "${CLAUDE_PLUGIN_ROOT}/scripts/create-speaker-profile" <room_dir> <speaker-slug> --role-file <speaker-role.txt> --name-file <speaker-name.txt>`. Add cases P1 (payload, no canary), P2 (refusal), P3 (old form). In Task 5 add `claim-checks.cjs show --words-file <file>`; replace `<id or words>` at commands/room.md 318 and 346 with `--words-file <words.txt>`; add case C4. Update the red counts and the count "12 lines, 8 scripts".
C2 (blocker). In every "New text (exact)" line of Tasks 4 to 6, replace "to a temp file outside the room (the OS temp directory)" with "to a file in a new private directory outside the room and the repository (run `mktemp -d`; only the user can read it)". Append to the last line that uses the file: "Then remove that directory, also when the person declines." Measure the 380 tests again.
C3 (blocker). Cases X4 and X5: pin the count of occurrences for each pair and the count of lines for each file (16 occurrences; 38 lines in 32 files). A count above the pin fails. Add to X6: a second `"<mode>"` line in a copy of commands/rooms.md fails. Add strict class P4 (0 allowed): a line that calls `scripts/` with a placeholder, with or without quotes, that matches `/display-name|words|text|answer|question|topic|context|venture_name/`.
C4. Steps G1 and G3: `DH="$PWD/$Q/doctor-home"; mkdir -p "$DH/.mindrian"; HOME="$DH" USERPROFILE="$DH" MINDRIAN_HOME="$DH/.mindrian" node scripts/doctor.cjs --acceptance`. Use the same folder for both runs. G4 becomes `comm -23 <(pts PASS before) <(pts PASS after)` and prints nothing.
C5 (OR-47). Add a section "Outside evidence (the main session runs it; the executor does not write it)", with records in `$Q/evidence/`: (a) a probe written before the build takes each new command line from HEAD, puts `$(touch MARKER)` and a backtick form in the files, runs the line with `bash -c` in an empty folder; result 0 MARKER files; control: the same payload in the line of origin/main makes a MARKER; (b) rs-explain with the 5 questions under `node --require <recorder of net, tls and fetch>`: 0 lines at HEAD, 2 or more at origin/main; (c) sha256 of a seeded room.db is equal before and after UPDATE, DELETE and VACUUM INTO through `mindrian-tools.cjs graph query`. Add to `<output>`: the builder answers the 4 points of OR-47 in the SUMMARY before the first edit.

Risks: C4 can make the PASS set smaller, so the gate becomes weaker; measure it one time. `mktemp -d` and the Write tool can name different paths under Windows Git Bash.
