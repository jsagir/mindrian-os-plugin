# Stage 5 Initial Zoom Out Review: 412-DESIGN.md r1

## Inventive Catalyst (Mode REVIEW)

Verdict: false compromises found.

1. Blocker: shape + nest combination. The design sends shape and nest together (3.2, 4.2, guard row, JOBK-05, 6.1 text), but "Resolved design questions" says the job key travels alone until counsel rules, and entry 45 sends combinations to counsel. Fix: a separate committed bit job_key_with_shape, off by default; block nest_with_shape_inactive; fixed precedence rule; remove the shape clause from the 6.1 text or make it conditional.
2. Major: trust is checked once for one Theo build sha (E9). A later Theo build can bring Aura forwarding back with no gate. Fix: signed_theo_builds list in the activations file; compare theo_health build_stamp; an unsigned build goes unscoped with today's bytes and a doctor WARN theo_build_unsigned.
3. Major: section_kind from the active nest puts room state on the wire for no function (Theo does not order by it). Fix: derive section_kind from job_id alone (rule b, else strategy); keep the active section local. Touches D-01.
4. Major: the counsel brief gives two options for the words. A third form exists: Theo fetches a candidate set by closed handles and matches the need text in process memory with its local encoder, so no terms leave Theo. Add it as a Theo-lane item outside this phase; ask counsel to rule on it first.
5. Nit: nest on find_frameworks_for_problem_type is a repeat canon check. Fix: keep the read named in 6.1, but do not send nest on it at run time.

## Zoom Out (Skeptical Architect)

Verdict: REVISE. Context sufficiency PASS.

- B1 Blocker: shape + nest combination contradicts "Resolved design questions" in 3.2, 4.1, 4.2, JOBK-05, 6.1 and 6.3 (same as Catalyst 1).
- B2 Blocker: step 1f says the step 1 scan ran on every key, but for brain_ask the question is blanked before scanForContent (part8-egress-guard.cjs:2464-2471, :2603-2606) and checked only in theoVerdict (:2660-2664). Entry 48 text, the counsel brief and JOBK-23 state checks that would not run.
- M1 Major: nestScopeFor next to nestHandles is a second resolver (theo-ask.cjs:134-139, CORE_SECTIONS 11 kinds). Use one.
- M2 Major: nest on find_frameworks_for_problem_type gains nothing (same as Catalyst 5).
- M3 Major: the words leg has no caller; name one with an end-to-end test, or record the limit against OR-412-3.
- M4 Major: mismatch rule (one unscoped retry) covers suggest_next only; FeyMinto would show an empty chain. Shared helper.
- N1 widen THEO_ANATOMY_KEYS and THEO_CLAIM_ADDITIVE_KEYS instead of a third list. N2 section_kind ladder too detailed for an echo. N3 one module owns the activation reader. N4 O1 open and resolved; E7 rests on a GUESS. N5 job-fit wording in three places; name one source.

## Resolution (jsagi-04 as Elephant owner, CTO call)

- Catalyst 1 + B1: FIXED. While counsel is open a call carries nest or shape, never both. A separate committed bit job_key_with_shape, off. The guard blocks the pair (nest_with_shape_inactive). recommendChain: nest wins, shape is dropped, the choice is kept in local provenance. 6.1 text and 6.3 brief move the combination to the counsel question. JOBK-05: shape + nest blocks with the bit off.
- B2: FIXED. Step 1f runs scanForContent on each words-leg free-text key and then theoVerdict. Entry 48 and the brief state only checks that run. JOBK-23 adds brain_ask cases with an email and a place name.
- Catalyst 2: FIXED. signed_theo_builds in the activations file; an unsigned or unknown build goes unscoped with today's bytes and a doctor WARN.
- Catalyst 3 + N2: FIXED, D-01 revised by the CTO: section_kind is derived from job_id alone (first pinned Theo canon section whose primary job is the job, else strategy). The active nest section stays local.
- Catalyst 4: FIXED. Third form in the counsel brief (handle-bounded candidate set, in-memory match with Theo's local encoder), marked a Theo-lane item outside 412; counsel asked to rule on it first.
- Catalyst 5 + M2: FIXED. No nest on find_frameworks_for_problem_type at run time; canon text still names the read.
- M1: FIXED. One resolver: nestHandles calls nestScopeFor; the CORE_SECTIONS check on the wire path goes.
- M3: FIXED. Caller named: the mindrian-brain brain_ask path with an explicit need_text opt-in from Larry's turn; end-to-end test with the bit forced on in the test seam.
- M4: FIXED. One shared mismatch helper for suggest_next and FeyMinto; JOBK-09 gets a FeyMinto case.
- N1, N3, N4, N5: FIXED as proposed.
