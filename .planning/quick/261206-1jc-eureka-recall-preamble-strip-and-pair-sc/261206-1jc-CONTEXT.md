# Quick Task 261206-1jc: Eureka recall preamble strip and pair-screen note cap - Context

**Gathered:** 2026-12-06
**Status:** Ready for planning

<domain>
## Task Boundary

Fix two Eureka defects in the MindrianOS plugin (repo ~/dev/MindrianOS-Plugin, branch main, no new branch). Both defects are in the plugin. The mindrian-eureka engine is not changed.

- D1. The research-planner recall pairs notes on house boilerplate, not on content.
- D2. The pair-screen host refuses the whole request when one selected note is longer than 4,096 characters.

</domain>

<decisions>
## Implementation Decisions

### D1: what recall ignores (owner chose "Both")
- Put one shared helper in `lib/core/research-planner/perspectives/shared.cjs` (for example `stripHousePreamble(text)`). It removes leading lines (after an optional `# heading` and blank lines) that start with `Status:` or `Labels.` / `Labels:` (case-insensitive). It stops at the first line that is not a preamble line. The `# heading` stays.
- Add the house label words to the recall STOPWORDS (or to a separate HOUSE_STOPWORDS that `tokenize` uses): observed, claimed, guess, guessed, proposed, status, labels, researcher, excerpt, confirmed, placeholder. Spell the set out in one place.
- Apply the strip in `textOfProps` and in the `titleOfProps` fallback (the first line of text), so every perspective (eureka, rs, hsi, whitespace, analogies, connections) gets it.
- A note that is only preamble keeps its id as its title. It is never dropped silently.

### D2: long notes in the pair screen (owner chose "Cut and warn")
- In `lib/mcp/eureka-pair-screen.cjs`, a note over `MAX_NODE_TEXT_CHARS` (4096) no longer refuses the request. Strip the preamble first (reuse the D1 helper), then cut to 4096 characters, and keep the cut on a word boundary where possible.
- Report every cut note in the plan result `plan_warnings.items`, one item per note: node id, original length, kept length. Use plain words. Never cut silently.
- Recompute any per-artifact `sha256` that the request carries over the text that is actually sent. Keep the `source_ref`.
- Keep the `bundle_too_large` refusal and every other refusal as they are.

### Claude's Discretion
- The exact helper names and the word-boundary rule.
- Whether the cut reuses an existing warning shape in eureka-pair-screen.cjs or adds a new one, provided the approval card shows it.

</decisions>

<specifics>
## Specific Ideas

- Write the tests first (red, then green). Existing test files for these modules are in `tests/`. Find them with `grep -rl "eureka-pair-screen\|perspectives/shared" tests`.
- D1 acceptance: run `node scripts/research-planner.cjs eureka-recall --room ~/MindrianRooms/als-decline-what-average-hides-2026-12 --mode quick` and read the JSON. No top pair can match mainly on the words status/proposed/read/observed/guess/labels, and the plan leaves must carry search phrases built from content titles. Evidence of the defect: run tag 20261205T230104Z, plan rp-2026-12-05-70c172ea (7 of 8 leaves have no query; the 8th joins two room titles with AND).
- The recall run writes only under the room's `.mindrian/` folder. That is allowed. Do not write to room.db by hand.
- D2 acceptance: a unit test with one 10,000-character note and one short note gives `ok: true`, a 4096-character text for the long note, and one warning that names it.
- Update the `screen` text in `skills/eureka/SKILL.md` (and any command copy of it): long notes are cut and named on the card. Plain English, no em dash.
- Release: this is not live until a release. Do not push. Before any push, review every commit that is ahead.

</specifics>

<canonical_refs>
## Canonical References

- lib/core/research-planner/perspectives/shared.cjs (textOfProps line 36, titleOfProps line 50, tokenize line 56)
- lib/core/research-planner/perspectives/eureka-recall.cjs (lexical lane, lines 445-490)
- lib/mcp/eureka-pair-screen.cjs (MAX_NODE_TEXT_CHARS line 161, refusal line 267)
- ~/dev/mindrian-eureka/src/mindrian_eureka/limits.py (engine has no per-note cap; MAX_TOTAL_TEXT_BYTES 20 MiB)

</canonical_refs>
