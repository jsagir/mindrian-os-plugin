---
kind: rca
slug: part8-guard-blocks-name-checks-2026-12-15
status: diagnosed
date: 2026-12-15
classification: NEW FAILURE
canon_parts: [8]
---

# The Part 8 guard blocks framework-name checks against Theo

## Symptom
A session checked 4 method names against Theo. The guard blocked 3 of them as a possible leak. Only "Nested Hierarchies" passed. The owner changed the Canon on 2026-12-15 (Appendix D entry 45) to make the egress less strict, and that change shows no effect.

## Reproduction (run 2026-12-15, main and installed beta.111 give the same result)
- `classify()` with toolName `mcp__theo__normalize_framework_name`:
  - `{raw: "Nested Hierarchies"}` gives allow (a canonical name)
  - `{raw: "Reverse Salient"}` gives ambiguous
  - `{raw: "Blended Finance"}` gives ambiguous
- `mcp__theo-context__normalize_framework_name {framework: "Nested Hierarchies"}` gives ambiguous. A canonical name is blocked too.
- When the PreToolUse hook gets ambiguous, it exits 2 with the card "part 8 -- this may leak unknown".
- Control: `brain_ask {question: <name>}` and `brain_search {query: <name>}` allow 433 of 434 canon names and every free name tested. The one block is "I Like I Wish" (private_detail, from the leading first person "I").

## Root causes
1. **A catch-22 in the typed-read rule.** `TYPED_READ_TOOLS.normalize_framework_name` (lib/core/part8-egress-guard.cjs, about line 901) admits `raw` only when it is already a canonical handle. The tool exists to resolve a name that is NOT canonical yet, so the guard admits only the names that need no normalizing. That is why exactly the one canonical name passed.
2. **Unknown argument key.** theo-context's normalize tool takes `framework`, not `raw`. The table has only the Theo-server shape, so every theo-context normalize call is ambiguous and blocked, including canonical names.
3. **Entry 45 is not running code.** The entry 45 job-key channel is Phase 412 work. It is on unpushed main, and the activation flag `job_key_channel` stays off until plan 412-20 (the owner's custodian sign-off). The installed plugin is beta.111. Even when it is on, entry 45 covers only the five job fields on one route (job_id, phase_id, framework_id, problem_type, cynefin_domain). It does not touch name checks. Nothing in the current plan relaxes the name-check path.
4. **Scope (owner decision).** The hook matcher (hooks/hooks.json, the part8 matcher) also covers `theo__*`, `theo-context__*` and `claude_ai_Theo*__*`. The owner ruling of 2026-12-11 says Part 8 governs MindrianOS room data at the plugin egress, "not in Theo and not in theo-context".

## Proposed fix (not applied; Phase 412 plans write to this guard now)
- A. normalize_framework_name: admit one short rough name (a word cap, no digits, email, URL, currency or person-with-degree marker, no room-lexicon hit, through the same content scan brain_ask uses). It must not require the name to be canonical.
- B. Add the theo-context shape `{framework}` with the same rule.
- C. Owner decision: should the plugin guard police theo, theo-context and claude.ai Theo tools at all when no room is bound? Or always?
- Tests first: red legs for "Reverse Salient", "Blended Finance" and a canonical name on both tools, plus room canaries (an email, a person name with a degree, a room lexicon term), which must stay blocked.

## Gates
Part 8 (the room canaries stay blocked), all three surfaces (the hook loads only in local Claude Code), no em dashes, reuse (the existing content scan, no new scanner).

## Owner direction (2026-12-15, later)
- Scope C answered by the owner: "clean up the old Brain calls; the Mindrian mod (face) must change accordingly."
- Sequence ruled: finish Phase 412 first; the cleanup becomes Phase 413 (design review before the build), built on the finished 412 guard.
- Phase 413 scope draft: one Theo route for the plugin and the face mod; the guard decides only on that route; remove the retired matchers (pws-brain-mcp, claude_ai_PWS_Brain, the generic *__brain_* names) and the mindrian-brain shim-era names; normalize-name fix A and B above; the workspace mod (ui/mindrian-workspace-mod: src/runtime/ids.ts BRAIN_SERVER, src/registrars/pane.tsx:160 framework_techniques, src/pane/think/lookup.ts inCanon exact-only) follows the new route and accepts a rough name through Theo's normalize; the old copy ~/dev/mos-face-mod (advice.ts brain_ask, theo__search) is retired or migrated.

## Deeper root cause (owner: "Part 8 cannot supersede the Mindrian world")
- Part 8 text names the breach positively: a payload "containing user-specific strings (artifact bodies, meeting content, personal identifiers, proprietary numbers)". Generic framework handles are allowed.
- The guard implements the inverse: allow only what is PROVEN generic (move-set, canon handle, typed shape); "neither -> ambiguous (fail-closed toward gate, never silent-allow)" (lib/core/part8-egress-guard.cjs line 9). The hook blocks ambiguous on the Theo connector scopes.
- The "if unsure, block" sentence in Part 8 governs the PR gate (code review), not runtime queries. The guard carried it into runtime as default-deny. So every new word Mindrian thinks with must first be proven generic, and Part 8 gates the whole method world.
- Entry 45 does not change this: its own text says "Part 8 text is unchanged by this entry", it opens only five fixed fields on one route, and it is not in force (activation pending; flag off until 412-20).

## Second failure, same day: Tavily searches blocked by a timeout
- Symptom (another session, 17:15Z): every Tavily search blocked; "the safety check on outgoing searches kept timing out".
- Hook: scripts/web-credential-guard-hook.cjs, PreToolUse matcher WebSearch|WebFetch|tavily, timeout 5, "onFailure": "block" (hooks/hooks.json, 3 guard entries carry it).
- Measured: the hook runs in 194 to 295 ms (exit 0) on the same query. Load average 27 on 12 cores at the time (GSD test sweeps, a plugin test, a Playwright sweep).
- Root cause: a timeout is mapped to a refusal (onFailure block). Under load, node cold start plus the hook passes 5 s and the host blocks the call. The guard itself never said no.
- Fix: in quick 261215-q02, the onFailure "block" key is removed from all 3 entries; a red leg pins that no entry carries it.

## Resolution (quick 261215-q02, 2026-12-15)
- The symptom is closed by the log-only rule (owner ruling 2026-12-15, "do not block anything"). The hook and every in-process belt in lib/core/brain-client.cjs ask one switch, `RUNTIME_BLOCKS` in lib/core/part8-disposition.cjs. It is false, so a would-be refusal sends the call and writes 1 line to ~/.mindrian/telemetry/part8-egress-disclosure.log (closed tokens only, no payload byte).
- Carve-out: a Brain write (class write_blocked) keeps its refusal (owner ruling 2026-11-08, "the Brain stores nothing").
- Root causes 1 and 2 (the normalize catch-22 and the unknown `framework` key) still make the verdict ambiguous. The verdict is now logged, not blocked. Fixes A and B and scope C stay with Phase 413.
- Second failure: the onFailure "block" key is removed from the 3 PreToolUse guard entries (commit e1a29a38a). A host timeout or crash of a guard hook no longer refuses a call. Open: scripts/web-credential-guard-hook.cjs keeps its own internal deadline (about 4 s), which still exits 2 with web_credential_check_deadline under load (pinned by tests/test-400-3-guard-deadline.cjs G3). That path is out of scope of this quick task.
- Not moved to resolved/: Phase 413 owns the remaining fixes.
