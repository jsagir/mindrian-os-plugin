# Stage 6 Comprehension Test: 412-DESIGN.md r2

The paraphrases of both ranges match the intent (the full text is in the reviewer hand-back). Blockers: none.

Majors:
1. nestScopeFor return shape contradicts itself ({nest:null, local:{reason}} against a top-level reason).
2. The 10-minute build-sha cache opens a window where a new unsigned build receives scoped calls, which contradicts the 6.1 and 6.3 promises. JOBK-27 does not cover it.
3. Pinned job list name: user_job_ids against nest_contract.user_jobs; the validator field is not named.
4. Core terms are undefined: Theo, nest, active nest section, shape packet, canon/entry 45/Appendix D, Part 8, ranked reads, Theo lane, FeyMinto, not_derivable, step 0c, method_view, TIER_WORDS.
5. Locked rulings are cited, not stated.
6. Who strips need_text, and on which path (hook vs wire), is unclear.
7. Step 1f pseudocode leaves cases open (token classes; ambiguous verdict; key vs value).
8. A run-time "doctor WARN" has no stated mechanism.

Nits: "relevance" vs "fixed precedence" in 6.1; JOBK-08 baseline unexplained; request id purpose; why nest beats shape; wording single source has exceptions in 4.8 and 4.10; more undefined terms; counsel brief history and Theo-path clarity; Wave 2 order; evidence pack path placeholder.

## Resolution (jsagi-04, CTO call)
- M1, M3, M6, M7, M8 and all Nits: FIXED in r3 as proposed (one return shape; one field name; one strip path described end to end; 1f cases closed with named token classes from the source; run-time WARNs go to the existing doctor event log path, named).
- M2: FIXED. No cache on the scoped decision: the build sha cache lasts 60 seconds, the canon text and the brief state the window, and the Theo lane adds the storage-audit no-forwarding test to Theo CI, so every build keeps the property (a new evidence item). JOBK-27 gains a stale-cache case.
- M4, M5: FIXED. A glossary and a one-line summary of each locked ruling at the top of the design.
