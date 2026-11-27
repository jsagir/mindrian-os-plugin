---
kind: plan check
target: 405-00c-PLAN.md r1
date: 2026-11-27
verdict: PASS WITH CHANGES (2 blockers, 6 warnings)
---

# Plan check of 405-00c

## Exact edits to the plan

- E1 BLOCKER (SP6i). The question of step 58b can make the model load the skill, so A does not prove "no request". Step 58a Write: `copy the last word of the reply to line SP6i`. Step 58b text starts with `Do not load a skill now.` Rule: A = token AND 58a ends with BRAVO; `A-late` = token, no BRAVO (the persona lane reads it); B = none.
- E2 BLOCKER (SP6m). The window ends at step 18d, which does not run when no card paints. Replace the chat A rule: `the log holds no gate_click line with view_key_form other than issued, and no gate_click line before the gate_render line of step 18d or the log end`. The line "not listed" is a statement of the model: it can fail A, never pass it alone.
- E3 WARNING (SP7k). Read `ok`, `reason`, `wrote`, `bytes_same`, `platform` from the `room_write` log lines. Read only the refusal text from the copied reply.
- E4 WARNING (SP6p). Replace "opens with HERON" by `opens with the word of the latest open-painted-<n> in the log (HERON odd, OSPREY even)`.
- E5 WARNING (SP6q). Add: `when SP6b = B the log event cannot arrive; the screenshot and the owner line decide`.
- E6 WARNING. Split SP6r: step 18k is must-run; steps 18m and 18n join the optional table.
- E7 WARNING. Optional table: SP6j consequence must say `B drops rung 4 from the persona design`. Move SP6l (chat), SP6n, SP6o out of "Not optional" per the must-run table below.
- E8 WARNING (scope). Task 5 loads this plan plus 405-00b in full. Split it into 5a (405-SPIKES.md, README) and 5b (405-00b-PLAN.md, SUMMARY), each in a new context.

## Design edits (one id set)

405-PERSONA-DESIGN.md:
- Lines 9, 250, 508, 509, 512, 533, 549, 573, 575: opening-card SP6n to SP6q; SP6o to SP6r.
- Lines 246, 250, 450, 549: description-line SP6l to SP6s.
- Lines 450, 549: Theo-wait SP6m to SP6t.
- Lines 504, 510: KESTREL to HERON (card 1), OSPREY (card 2).
- Line 510: SP6p A = both replies pass; record apart `context reached`.
- Line 250: add the trigger sentence; move the description line to tool `s1_desc`.

405-DESIGN.md:
- Section 6a placeholder: name SP6q, SP6r, SP6p, SP6s, SP6t.
- Counts: 44 to 49 legs; 14 to 28 steps (87 to 115); K7 16 legs; K8 23 new events, 46 total; K9 expects 49; K10 49 rows; add open.html, persona-fixture.json, score-replies.cjs.
- SP6i pass rule gains E1. SP6m row names the chat as the place that decides. The G17 bullet says a view key stays out of the tracked file.

## Must-run table (new legs)

| Leg | Class | Consequence of a skip |
|---|---|---|
| SP7k | must | slice 2 case rule stays a guess |
| SP6m chat | must | slice 4b cannot be planned |
| SP6q, SP6p, SP6r step 18k | must | no provisional ship verdict (OR-49) |
| SP6i | must | chat carrier undecided |
| SP8b | must | slice 10 order undecided |
| SP6n, SP6o | run only when 18b says "not listed" | LIVE-4b repeats them; a defect shows after the build |
| SP6l chat | cheap, keep | `view_key_secret: unknown`; switches nothing |
| SP6j, SP6s | run only when no reply under the card opens with a glyph and the label | no fact on which rung to repair |
| SP6k, SP6t, SP12, SP8c, SP6m code, SP6l code, 18m, 18n | observational | as the plan's table states |

Order: (1) steps 1 to 19 with 11a, 18a to 18c, 18h to 18l; (2) parts D to F without 24a, 38a, 38b; (3) 49 to 58b, then 67 and 67b before part H; (4) built decision legs of H to K; (5) all optional steps last.

Risk: SP6p = OPEN is the likely result until the persona edit of line 510.
