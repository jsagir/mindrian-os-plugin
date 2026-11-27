---
phase: quick-261127-tcx
quick_id: 261127-tcx
plan: 01
type: execute
wave: 1
depends_on: []
# The paths below are relative to the root of the NEW worktree ~/dev/theo-context-namecheck
# (repository theo-context). They are NOT paths of this plugin repository.
files_modified:
  - test/canon-name-check.test.js
  - test/tool-list-contract.test.js
  - test/fixtures/tool-list-before-name-check.json
  - test/authored-walkthrough.test.js
  - canon-names.js
  - data/canon-framework-names.json
  - scripts/sync-canon-names.mjs
  - limits.js
  - server.js
  - docs/TOOL-JTBD.md
  - .planning/quick/261127-tcx-framework-name-check/261127-tcx-SUMMARY.md
autonomous: true
requirements: [QUICK-261127-tcx]
owner_decision: "OR-50 (2026-11-27, LOCKED): the main session may change the theo-context repository so that the tools a recipe uses accept a canonical framework name and nothing else (canon list check before any upstream call, strict input objects, a length cap), with tests; own branch, own worktree; no push and no deploy without the owner; the free-text tools keep their behaviour; Part 8 holds in every test. OR-46 (LOCKED): in the Desktop chat the only route to Theo is theo-context, and the check lives in the input schemas of that server."

must_haves:
  truths:
    - "A call to framework_steps, or to framework_walkthrough in authored mode, with a value that is not a canon framework name gets HTTP 400 with one fixed JSON-RPC error (code -32602, message that starts with FRAMEWORK_NOT_CANONICAL), makes 0 upstream calls and writes 0 log events; the reply does not hold the value (D-01, D-05)"
    - "A canon name in another case or with surrounding space is accepted, and the upstream receives the canon spelling from the list of the server, not the bytes of the caller (D-03)"
    - "A canon name returns the same result shape as before the change; the fixture test/fixtures/framework-step-phase42-live.json pins it"
    - "An unknown key is refused for each of the 16 tools; an empty value, a blank value and a value longer than 96 characters are refused for the 2 name fields; each refusal makes 0 upstream calls (D-04)"
    - "The tool list after the change equals the tool list of the base commit (sha256 996c4516...364e4, equal to the live list of 2026-11-27) except exactly 2 maxLength values, 128 to 96 (D-06)"
    - "The free-text tools (canon_search, normalize_framework_name, framework_connection, framework_concepts, glossary_taxonomy, play_method, play_sort, prepare_feedback) behave as before (D-07)"
    - "The branch fix/framework-name-check holds 3 commits on top of 5df1ffe; it is not on the remote; no other worktree of the repository has a new edit from this plan"
  artifacts:
    - path: "canon-names.js"
      provides: "The canon list reader, the normalisation, the fixed refusal text, the upstream boundary guard"
      exports: ["CANON_NAME_MAX", "NOT_CANONICAL_CODE", "NOT_CANONICAL_MESSAGE", "NOT_CANONICAL_DATA", "CANON_FRAMEWORK_NAMES", "canonicalFrameworkName", "assertCanonicalUpstreamArgs"]
    - path: "data/canon-framework-names.json"
      provides: "The canon framework names, names only, with date, count and hash"
      contains: "theo-context.canon-framework-names/v1"
    - path: "scripts/sync-canon-names.mjs"
      provides: "One command that writes or checks the list file from the plugin canon snapshot"
      contains: "--check"
    - path: "test/canon-name-check.test.js"
      provides: "17 cases: 4 unit cases of the list and the guard, 1 unit pin, 7 HTTP refusal and normalisation cases, 5 HTTP pins"
      contains: "FRAMEWORK_NOT_CANONICAL"
    - path: "test/tool-list-contract.test.js"
      provides: "3 cases: the tool list before and after"
      contains: "tool-list-before-name-check.json"
    - path: "test/fixtures/tool-list-before-name-check.json"
      provides: "The tool list of the base commit, ASCII only"
      contains: "996c451658bee8a172530a283331f9b20edbc9e0868d1827511aca1bcca364e4"
  key_links:
    - from: "limits.js (canonHandle)"
      to: "canon-names.js (canonicalFrameworkName)"
      via: "a refine with the message FRAMEWORK_NOT_CANONICAL on the 2 name fields"
      pattern: "canonHandle"
    - from: "server.js (the tools/call check before the MCP handler)"
      to: "canon-names.js (NOT_CANONICAL_MESSAGE, NOT_CANONICAL_DATA)"
      via: "a failed parse whose every issue is the canon issue"
      pattern: "NOT_CANONICAL_MESSAGE"
    - from: "server.js (callTheo and guardedInvoke)"
      to: "canon-names.js (assertCanonicalUpstreamArgs)"
      via: "one call beside assertReadOnlyArgs, before any upstream work"
      pattern: 'assertCanonicalUpstreamArgs\(name, args\)'
    - from: "canon-names.js"
      to: "data/canon-framework-names.json"
      via: "readFileSync at start; a broken list stops the start"
      pattern: "canon-framework-names.json"
---

<objective>
Make the theo-context server refuse, by itself, every value that is not a canon framework name on the 2 doors that read framework steps: `framework_steps` and `framework_walkthrough` in authored mode (D-01).

Purpose: in the Claude Desktop chat the only route to Theo is this server (OR-46), and no local guard hook runs there. Canon Part 8: no room content and no user text may reach a Theo server; only a generic framework name or a problem type. Finding (PROVEN on unchanged code, 2026-11-27): `framework_steps` takes one string of 1 to 128 characters, checks a pattern only, and forwards a sentence to the upstream. OR-50 lets the main session make the needed change in the theo-context repository.

Output:
1. Tests first, red before the change: 20 new cases in 2 files and 1 fixture (the tool list of the base commit).
2. A canon list file (names only), one small module, one sync script.
3. A change of 2 schema fields in limits.js and of 7 places in server.js.
4. 3 commits on the new branch `fix/framework-name-check`, and a SUMMARY inside the new worktree. No push. No deploy.

This plan changes no code in the plugin repository. The owner makes the push and the deploy (last section).
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
@$HOME/.claude/protocols/agent-interaction-protocol.md
</execution_context>

<context>
Target: the repository theo-context (the methodology MCP server of the MindrianOS product). Its main checkout is ~/dev/theo-context, on the branch `pws-graphrag-chat`, with uncommitted work of another person (32 commits ahead of its remote branch, 5 behind). Do not read from that working tree and do not write to it. This plan reads the repository by git ref only.

## Execution facts (binding)

- The build runs in a NEW git worktree of the theo-context repository: ~/dev/theo-context-namecheck.
- New branch: `fix/framework-name-check`, cut from the deployed branch's remote ref `origin/main` at commit `5df1ffea44a79e1218109fe186222161ab9a4d2b` ("Play kit: work inside sandboxed host frames", 2026-11-12). `git ls-remote origin` showed on 2026-11-27 that the remote `main` is at this commit and that `main` is the default branch.
- `npm ci --ignore-scripts` in the new worktree (the tests need node_modules; this is the build command of render.yaml line 10).
- Commits by explicit paths only. NO push. NO deploy. No edit in the other worktrees of that repository (~/dev/theo-context, ~/dev/theo-context-fit, ~/dev/theo-context-copilotkit, ~/dev/theo-hebu).
- The SUMMARY is written inside the new worktree.
- No room content and no private text in any test: generic framework names and generic sentences only.
- No em dash and no en dash in any added line.
- Each commit message ends with the attribution lines that the executing session's own system reminder gives. Do not copy a model name from this plan.
- No commit message holds a deploy skip phrase (`[skip render]`, `[render skip]`, `[skip deploy]`, `[deploy skip]`, `[skip cd]`, `[cd skip]`). Reason: the host reads the newest commit of a push; a skip phrase there would stop the deploy that the owner wants later.
- Tool hook risk: on 2026-11-27 a PreToolUse path guard refused a Write of the planner to a path outside the session worktree. UNVERIFIED: whether it allows a Write in ~/dev/theo-context-namecheck from a session that starts in another worktree. If a hook refuses a Write or an Edit there, stop and report; the main session then starts the executor with its working folder in the new worktree. Do not write a file through the shell to go around a hook.

## Research record (2026-11-27; PROVEN unless marked; ref = origin/main at 5df1ffe unless stated)

R1, which branch is deployed.
- render.yaml is the same file (26 lines) at origin/main (5df1ffe), origin/pws-graphrag-chat (0f0ec9c), the local pws-graphrag-chat (4e016c7) and origin/HebU-pws (7e38e53). It defines one web service `theo-context`: `buildCommand: npm ci --ignore-scripts` (line 10), `startCommand: npm start` (line 11; package.json line 10 makes this `node server.js`), `healthCheckPath: /health` (line 12), `THEO_URL` = the theo-mcp service (lines 20-21). It has no `branch` key and no `autoDeploy` or `autoDeployTrigger` key. So render.yaml does not name the branch.
- Live read, no tool call: `initialize` on the live server returns version 0.19.0. `tools/list` returns 16 tools. A local handler built from origin/main at 5df1ffe gives the same 16 tools, equal in every key (name, title, description, inputSchema, outputSchema, annotations, _meta) after a key sort: sha256 `996c451658bee8a172530a283331f9b20edbc9e0868d1827511aca1bcca364e4`. The catalog of pws-graphrag-chat differs: it registers `framework_cards` and no `normalize_framework_name` (theo-core.js lines 109 and 12-15 at 0f0ec9c). Result: the live service runs the code of `main`.
- Repository records: .planning/STATE.md lines 31-33 say that a push to `main` of origin without a skip tag "may trigger a Render deploy" and that the exact trigger is the dashboard setting (UNVERIFIED there too). docs/RELEASE-STATUS.md lines 21 to 117 hold 14 records of the form "pushed to origin/main ... Render reports <version>". Line 201 holds the service id and the dashboard link.
- Host documentation (read 2026-11-27): a service with no `branch` key in the same repository as its blueprint uses the branch of the blueprint; a new service with no trigger key deploys on each commit to its branch; an existing service keeps its dashboard value.
- UNVERIFIED (only the hosting dashboard shows it): the branch setting of the service, the auto-deploy setting, the exact deployed commit, and whether a pull request preview is on. Working conclusion: a push to `main` deploys by itself; a push of another branch does not.
- render.claude.yaml (service theo-claude, `branch: theo-claude`, "proposed") and render.spring.yaml (service theo-spring) exist only on the pws-graphrag-chat line. They are other services. This plan does not reach them.

R2, the 16 tools (schemas in limits.js lines 26-71 and play-tools.js lines 33-52; registration in server.js lines 181-306 and play-tools.js lines 84-122). Every input object is a strict object; the live list shows `additionalProperties: false` on all 16. One upstream door: `callTheo` (server.js lines 59-83), an MCP client to `THEO_URL`, with an allowlist of 8 operations (lines 24-28).

| Tool | Input | Kind | Goes where |
|---|---|---|---|
| framework_steps | `framework` 1-128, pattern | pattern only, no canon check | upstream `framework_step` (server.js 278-280) |
| framework_walkthrough | guide: enum of 10 ids, step 1-7, type enum; authored: `framework_name` 1-128 pattern, `step_id` strict id pattern | guide = enums; authored name = pattern only | guide local; authored upstream `framework_step` (219-254) |
| framework_route | `problem_type` enum of 4, `max_steps` 1-6 | enums | upstream `recommend_chain` (270-273) |
| show_theo_face | 3 enums (8, 9, 52 values) | enums | local |
| larry_move, review_guide, problem_lenses | enums or empty | enums | local; problem_lenses upstream `classify_problem_type` with `{}` |
| canon_search | `query` 1-256, up to 16 terms | FREE TEXT | upstream `search_theo_chunks_fulltext` (263-266) |
| normalize_framework_name | `framework` 1-128 pattern | FREE TEXT by purpose (a rough name) | upstream `normalize_framework_name` as `raw` (281-283) |
| framework_connection | `from`, `to` 1-128 pattern | pattern only | upstream `find_connections` (274-277) |
| framework_concepts | `framework` 1-128 pattern | pattern only | upstream `framework_concepts`; a failed result echoes the value (line 299) |
| concept_relations | `concept_id` slug pattern up to 128 | pattern only (a slug can hold words) | upstream `concept_relations` |
| glossary_taxonomy | `term` up to 64, up to 8 words | short FREE TEXT | local lookup only (methodology.js 21-37) |
| play_method | `framework` 1-160 no pattern; `items[]` text up to 160, 12 items | name: exact member of 327 registry names after trim and lower case (play-tools.js 96-97); items FREE TEXT | local card only |
| play_sort | cards, bins, title, lead | FREE TEXT | local card only |
| prepare_feedback | 5 text fields up to 1,200 | FREE TEXT | local card only |

Tools the MindrianOS recipe path uses: `framework_steps` (steps), `framework_route` (the selector), `show_theo_face` (optional), "and no other" (404-DESIGN.md r4, 3.8, lines 420-426). `framework_walkthrough` authored mode is "a second door to the same upstream read" (line 437); the change request O6 item 1 (line 746) names its `framework_name` too. `framework_route` and `show_theo_face` have no free string; they need no change.

R3, the canon list.
- The theo-context repository holds NO list of the Theo canon framework names. It holds data/framework-shape-registry.json (327 names of the visual registry; framework-cards.js lines 3-5 and 31), data/canonical-face-names.json (52; limits.js line 5), data/framework-contracts.json (17) and 10 guide ids (methodology.js line 5). The server learns a canon name only by the upstream call `normalize_framework_name`, which forwards the input.
- The canon list source is the plugin snapshot data/framework-names.json (commit cba218deb, `snapshot_date` 2026-11-27, read from Theo `list_frameworks`; file sha256 `431cfcdccb27690352c86c29f67ce4b8d235c17874446c59f18079b03e1895e0`; the same blob at origin/main and at HEAD of work/405-desktop). It holds 427 names (426 `framework_names` and 1 `curated_extras`). sha256 of the 427 names joined by a line feed: `39a08c4890dff4fe01c1eea710dd9d6931befae7abefab0f71f46bd660979bc4`.
- Longest canon name: 81 characters. All 427 names match the handle pattern of limits.js line 12. No name has surrounding space. No 2 names are equal after trim and lower case. "Red Teaming" and "Root Cause Analysis" are members.
- The registry is not the canon: 317 of its 327 names are canon names, 10 are not, and 110 canon names are not in it.
- Normalisation today: none on the handle tools (the exact string goes upstream; authored mode compares the returned name exactly, server.js line 229). `play_method` uses trim and lower case (play-tools.js line 96).

R4, the tests.
- 14 test files, test/*.test.js, and 1 fixture. `npm test` is `node --test --test-concurrency=1 test/*.test.js` (package.json line 11). Baseline at 5df1ffe, run by the planner in a scratch copy with Node v22.23.1: 63 tests, 63 pass, 0 fail, 13.3 seconds.
- No test calls the network. Each handler gets a stub `invoke`; each server binds 127.0.0.1 on port 0; test/boundary.test.js lines 20-23 call `callTheo` with names that fail before a connection (server.js line 60); the auth tests inject a local key set or a stub fetch.
- Outside `npm test`: scripts/live-audit.mjs and scripts/reliability-probe.mjs call the live upstream. Not run by this plan.

## Planner checks on unchanged code (5df1ffe, stub upstream, in memory)

- `framework_steps` forwards to the upstream, with 1 upstream call each: a sentence, "Red Teaming extra", a value of 97 characters, "  adaptive LEADERSHIP " (as typed). Authored mode does the same.
- For each of the 16 tools: a small valid input gives HTTP 200; the same input with 1 unknown key gives HTTP 400, error code -32602, message `Unknown tool or invalid bounded arguments.`, 0 upstream calls.
- An empty value, a blank value and a value of 129 characters on the 2 name fields give the same HTTP 400 with 0 upstream calls.
- `framework_steps` with "Adaptive Leadership" and the fixture reply: HTTP 200; result keys `content` and `structuredContent`; both equal the fixture; 1 upstream call `framework_step` with `{framework: "Adaptive Leadership"}`; 1 log event.
- zod 4.4.3: a value that passes the length, the pattern and the non-empty rule and is not in the list gives exactly 1 issue (code `custom`, message `FRAMEWORK_NOT_CANONICAL`), also in the walkthrough schema in authored mode. An unknown key, an over-long value, an empty value or a bad character gives other issues too. The issue holds no input text. A refine is not written into the JSON schema; with max 96 the schema shows `maxLength: 96` and the same pattern.
- The 2 inline node forms of the verify commands (`node -e` with `require` of a JSON file, and `node --input-type=module -e` with a relative import) work in this ESM package.

## Design choices (planner discretion, inside OR-50 and OR-46)

- D-01 Where the check lives: in the input schemas of the 2 name fields (OR-46 words), as a refine. So every parse refuses a non-member: the tools/call check before the MCP handler (server.js lines 437-441) and the parse inside each tool handler. A third gate stands at the upstream door: `assertCanonicalUpstreamArgs` beside `assertReadOnlyArgs` (server.js lines 61 and 323).
- D-02 The canon list is a file in the repository, copied from the plugin snapshot (names only), not the 327 name registry (it lacks 110 canon names) and not a list read from the upstream at start (a new upstream operation and a new failure mode; not the smallest change). Cost: the list can be older than Theo (risk T-tcx-07).
- D-03 Normalisation, stated: trim of surrounding space, then lower case; then exact match. No other change (inner double space, a final period or an added word is a miss). After a match the server uses the canon spelling of its own list in the upstream call, in the identity check and in `requested_framework_name`.
- D-04 Length cap: 96 (404-DESIGN.md O6 item 3). Longest canon name: 81. Margin: 15. The cap is in the schema, so the advertised `maxLength` of the 2 fields changes from 128 to 96.
- D-05 The one fixed refusal for a non-member: HTTP 400, JSON-RPC error, code -32602 (the envelope this server uses today for refused arguments), message `FRAMEWORK_NOT_CANONICAL: send one exact canon framework name and nothing else. No upstream call was made.`, and `error.data` = `{refusal: "FRAMEWORK_NOT_CANONICAL", upstream_calls: 0, canon_snapshot_date, canon_count}`. It names no other tool (a hint to `normalize_framework_name` would steer rough text to a tool that forwards it). The existing refusals (unknown key, empty, over-long, bad character) keep their message byte for byte.
- D-06 No change to a tool name, title, description, output schema, annotation or result shape; no version change (0.19.0 stays); no change to `/health`; no enum of 427 names in the schema (O6 item 4, optional, not done); no change to the server instructions or the skill text.
- D-07 The free-text tools are NOT changed (owner limit of OR-50; 404 owner item O7). `normalize_framework_name` keeps the loose handle because a rough name is its job. `play_method.framework` (O6 item 5) is not changed; it has an exact member check against the registry today.
- D-08 4 stub names in test/authored-walkthrough.test.js are not canon names ("Missing", "Empty", "Alias", "Broken"). The change would refuse them before the stub. They become canon names; no assertion changes.

Map to the change request O6 (404-DESIGN.md lines 745-752): item 1 done (D-01, D-05); item 2 done (case P1, all 16 tools); item 3 done (D-04); item 4 not done; item 5 not done (D-07); item 6 done in another form (`error.data` on the refusal; no version and no health change, to keep D-06); item 7 done (case H1).

## Limits (hard)

- No push, no `git fetch`, no pull, no merge, no rebase, no `git stash`, no `git worktree prune`, no `git add -A`, no `git add .`, no `git commit -a`. Stage explicit paths, and commit with the same explicit paths after `--`.
- In ~/dev/theo-context run only: `git ls-remote`, `git worktree add` (Task 1 Step 0) and read-only git commands with `-C`. Run no command that changes its working tree, its index or its checked-out branch.
- Do not edit: render.yaml, package.json, package-lock.json, play-tools.js, framework-cards.js, methodology.js, interaction-moves.js, auth.js, plugin.json, mcp.json, README.md, ARCHITECTURE.md, skills/**, .planning/STATE.md, scripts/package.py, scripts/live-audit.mjs, scripts/reliability-probe.mjs, any tool name, title or description string, any output schema.
- Do not weaken an assertion of an existing test.
- Do not call the live server and do not call the live upstream. Every test uses a stub upstream.
- No user name, no host name and no home path in a tracked file. No private text and no room content in a test.
- A failing check stops the task. Report it. A subagent does not address the owner.

## Out of scope, recorded

- scripts/package.py lines 59 and 70 hold a list of shipped files without play-tools.js, which server.js line 4 imports; so the package builder fails its own import check on the base commit already (read, not run). The 2 new runtime files of this plan are not in that list either. A separate task repairs the list.
- scripts/live-audit.mjs line 34 expects 7 tool names (the server has 16), and line 83 expects `unknown_framework` for a name that is not a canon name; after this change that call is refused. scripts/reliability-probe.mjs line 32 uses 4 names that are canon names. Both scripts are manual and are not in `npm test`.
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Make the worktree, then write the red tests and the tool list snapshot</name>
  <files>test/canon-name-check.test.js, test/tool-list-contract.test.js, test/fixtures/tool-list-before-name-check.json, test/authored-walkthrough.test.js</files>
  <read_first>In the new worktree after Step 0: test/normalize-framework-name.test.js (all 65 lines: the `withServer` helper, the `wire` helper, the raw POST form for a refusal); test/authored-walkthrough.test.js (lines 69-86 and 174-191); test/public-boundary.test.js (lines 9-17, the log collector); server.js (lines 256-283 and 415-441); limits.js (lines 12-13, 46-71); test/fixtures/framework-step-phase42-live.json (keys only: `responses["Adaptive Leadership"]`, `responses["Beautiful Question Framework"]`)</read_first>
  <behavior>
    Each test name starts with its id and 1 space. All tests are top-level `test()` calls. "red" = fails on the unchanged code; "pin" = passes before and after the change.
    File test/canon-name-check.test.js (17 cases):
    - U1 (red): data/canon-framework-names.json is sound: `schema` is `theo-context.canon-framework-names/v1`; `count` equals the number of names; the sha256 of the names joined by a line feed equals `names_sha256`; no name has surrounding space; no 2 names are equal after trim and lower case; the longest name is not longer than `CANON_NAME_MAX`; every name passes `SCHEMAS.framework_steps`; "Red Teaming", "Root Cause Analysis" and "Six Thinking Hats" are members. The test prints the count and the longest length with `t.diagnostic`.
    - U2 (red): `canonicalFrameworkName`: "Red Teaming" gives "Red Teaming"; "  red TEAMING " gives "Red Teaming"; each canon name gives itself; "Red  Teaming" (2 inner spaces), "Red Teaming.", "Red Teaming extra", "The Red Teaming", "", 7, null, undefined and an object give null. `CANON_NAME_MAX` is 96.
    - U3 (red): `SCHEMAS.framework_steps` and `SCHEMAS.framework_walkthrough` (authored mode) refuse the sentence S1 and a value of 97 letters, and accept "Red Teaming" and "  red TEAMING ".
    - U4 (pin): `SCHEMAS.normalize_framework_name`, `SCHEMAS.framework_connection` and `SCHEMAS.framework_concepts` accept "JTBD" and a value of 128 letters.
    - U5 (red): `assertCanonicalUpstreamArgs`: it throws for `("framework_step", {framework: S1})` and for `("framework_step", {framework: "red teaming"})` (not the canon spelling); the error message does not hold the value; it returns for `("framework_step", {framework: "Red Teaming"})` and for `("recommend_chain", {problem_type: "Wicked", max_steps: 3})`.
    - H1 (red): POST tools/call `framework_steps` with S1: status 400; the JSON body deep-equals the fixed body of D-05 with the sent id; the body text does not hold S1; 0 upstream calls; 0 log events.
    - H2 (red): the same for "Red Teaming extra", "Red Teaming.", "Red  Teaming" and "The Red Teaming": each gives status 400 and the fixed message; 0 upstream calls.
    - H3 (red): the reply bodies for S1 and for S2, sent with the same id, are the same text.
    - H4 (red): POST tools/call `framework_walkthrough` with `{mode: "authored", framework_name: S1}`, and the same with a valid `step_id`: status 400, the fixed body; 0 upstream calls; 0 log events.
    - H5 (red): a value of 97 letters on `framework_steps` and on authored `framework_name`: status 400, code -32602, the message `Unknown tool or invalid bounded arguments.`; 0 upstream calls.
    - H6 (red): `framework_steps` with "  adaptive LEADERSHIP ": no error; the stub got exactly 1 call, `framework_step` with `{framework: "Adaptive Leadership"}`; `structuredContent` deep-equals the fixture reply.
    - H7 (red): authored mode with "adaptive leadership": status `found`; `requested_framework_name` is "Adaptive Leadership"; the stub got `{framework: "Adaptive Leadership"}`.
    - P1 (pin): for each of the 16 tools, the small valid input of the action text gives a status that is not 400, and the same input with the key `zz_unknown` gives status 400, code -32602 and 0 upstream calls; in `listTools` every `inputSchema.additionalProperties` is false.
    - P2 (pin): "", "   " and a value of 129 letters, on `framework_steps` and on authored `framework_name`: status 400, code -32602, message `Unknown tool or invalid bounded arguments.`, 0 upstream calls.
    - P3 (pin): `framework_steps` with "Adaptive Leadership", and with "Beautiful Question Framework": `isError` is undefined; the result keys are exactly `content` and `structuredContent`; `content` has 1 text item whose parsed text deep-equals the fixture reply; `structuredContent` deep-equals the fixture reply; the stub got exactly `framework_step` with `{framework: <the name>}`; exactly 1 log event with the keys duration_ms, event, outcome, reason_code, tool.
    - P4 (pin): `framework_route` has no free string (its `problem_type` has an enum of 4 values and `max_steps` is an integer); `{problem_type: "wicked", max_steps: 3}` gives 400; a valid call reaches `recommend_chain` with exactly the 2 keys; `show_theo_face` with `framework_name: "Not A Face Name"` gives 400.
    - P5 (pin): the free-text tools are unchanged: `normalize_framework_name` with "JTBD" reaches the upstream as `{raw: "JTBD"}`; `canon_search` with "problem framing" reaches `search_theo_chunks_fulltext`; `framework_connection` with "Method A" and "Method B" reaches `find_connections` with `limit: 5`; `framework_concepts` with "Method A" makes at least 1 upstream call, and each call is `framework_concepts` with exactly `{framework: "Method A"}` (the server can try a concept read 2 times; do not assert the number); `play_method` with "Ansoff Matrix", `play_sort` with `{}`, `prepare_feedback` with `{title: "generic note"}` and `glossary_taxonomy` with `{term: "reverse salient"}` make 0 upstream calls and give no HTTP 400.
    File test/tool-list-contract.test.js (3 cases):
    - T1 (pin): for each of the 16 tools the key set, and every key other than `inputSchema` (name, title, description, annotations, outputSchema, _meta), deep-equals the fixture.
    - T2 (red): the list of leaf differences between the fixture and the present tool list is exactly 2 entries: `framework_steps.inputSchema.properties.framework.maxLength` 128 to 96, and `framework_walkthrough.inputSchema.properties.framework_name.maxLength` 128 to 96. The test prints the differences and the sha256 of the present list with `t.diagnostic`.
    - T3 (pin): the sha256 computed from the `tools` of the fixture equals the `tools_sha256` of the fixture and equals `996c451658bee8a172530a283331f9b20edbc9e0868d1827511aca1bcca364e4`.
  </behavior>
  <action>
Step 0, the worktree (the main session may do this step before it starts the executor). Run `git -C ~/dev/theo-context ls-remote origin refs/heads/main`. It must print the commit 5df1ffea44a79e1218109fe186222161ab9a4d2b; else stop and report (the deployed branch moved; the base needs a new decision). If the folder ~/dev/theo-context-namecheck does not exist, run `git -C ~/dev/theo-context worktree add -b fix/framework-name-check ~/dev/theo-context-namecheck 5df1ffea44a79e1218109fe186222161ab9a4d2b`. Give the commit id, not a branch name, so the new branch gets no upstream. Do all later work in the new worktree. There: `git branch --show-current` must print `fix/framework-name-check` and `git rev-parse HEAD` must print the base commit. Check `node --version` (22.22.2 or newer). Run `npm ci --ignore-scripts`. Then `git status --short` must print nothing. Run the suite with `--test-reporter=tap`: it must report 63 tests and 63 pass; else stop.

Step 1, existing test, names only (D-08). In test/authored-walkthrough.test.js change only stub framework names. Lines 69-86: "Missing" to "Red Teaming", "Empty" to "Root Cause Analysis", "Alias" to "Process Mapping", in the stub branches, in the row `name` values, in the `refusals` entry and in the loop list. Lines 174-191: the requested name "Broken" to "Dominant Design", and the 3 stub rows named "Broken" to "Dominant Design"; keep the row "Different Framework" (it is the identity mismatch case). Change no assertion and no other line. The 7 tests of the file must still pass on the unchanged server.

Step 2, test/tool-list-contract.test.js and the fixture. Use only Node built-in modules and the MCP client that the other tests use. Start a handler with a stub upstream that throws, list the tools through the client, and sort the tools by name. Define one canonical text: the JSON text, with no added space, of the tool array after a recursive sort of the keys of every object (array order is kept). The hash is the sha256 of that text in UTF-8. Writer path: when the environment variable `THEO_WRITE_TOOL_SNAPSHOT` is `1` and the fixture file does not exist, the first test writes test/fixtures/tool-list-before-name-check.json and passes; when the file exists the variable does nothing. The fixture is one JSON object with the keys `note` (one sentence: the tool list of the base commit before the canonical name check), `base_commit` (from the environment variable `THEO_SNAPSHOT_BASE`), `tools_sha256` and `tools`. Write it with 2-space indentation and with every character above U+007F as a JSON `\u` escape, so the file is ASCII only (the tool descriptions hold typographic characters; the parsed content stays equal). Then run the file once with `THEO_WRITE_TOOL_SNAPSHOT=1` and `THEO_SNAPSHOT_BASE` set to the base commit, with `MCP_URL`, `THEO_PLAY_KIT`, `PUBLIC_ORIGIN`, `THEO_URL` and `THEO_AUTH_ISSUER` not set. Precondition of that run: `git status --short -- server.js limits.js play-tools.js` prints nothing. The `tools_sha256` in the fixture must be the value of T3; if it differs, stop and report both values (do not edit the constant). Then implement T1, T2 and T3 of the behavior block. T2 computes the leaf differences with a small recursive walk (path as a dotted string that starts with the tool name).

Step 3, test/canon-name-check.test.js. Follow the style of test/normalize-framework-name.test.js. Harness: `createHandler(stub, {log: e => events.push(e), limits: {requestsPerMinute: 1000, callsPerMinute: 1000}})`; the stub records each call and returns, as an MCP text result with `structuredContent`, the fixture reply for the requested name when the fixture has it, else `{rows: [], diagnostics}` with the diagnostics object of the fixture. Send each refusal case as a raw `fetch` POST of one JSON-RPC `tools/call` request with a fixed id; send each success case through the MCP client. Import `createHandler` from ../server.js and `SCHEMAS` from ../limits.js with static imports. Import ../canon-names.js only with `await import()` inside the bodies of U1, U2 and U5, and read data/canon-framework-names.json only inside the bodies of U1, H1, H3 and H4; so the pins stay green while the module and the file do not exist. Fixed strings: S1 = `please read the steps of the method for this case`; S2 = `zz probe not a framework name zz`. In H1 write the expected message and the expected `data` keys as literals in the test; take `canon_snapshot_date` and `canon_count` from the list file. Small valid inputs for P1: canon_search `{query: "problem framing"}`; concept_relations `{concept_id: "fogg-behavior-model"}`; framework_concepts `{framework: "Six Thinking Hats"}`; framework_connection `{from: "Six Thinking Hats", to: "Systems Thinking"}`; framework_route `{problem_type: "Wicked", max_steps: 3}`; framework_steps `{framework: "Six Thinking Hats"}`; framework_walkthrough `{mode: "authored", framework_name: "Six Thinking Hats"}`; glossary_taxonomy `{term: "reverse salient"}`; larry_move `{move: "ask"}`; normalize_framework_name `{framework: "Six Thinking Hats"}`; play_method `{framework: "Ansoff Matrix"}`; play_sort `{}`; prepare_feedback `{}`; problem_lenses `{}`; review_guide `{profile: "thinking"}`; show_theo_face `{phase: "explore"}`. Use no other sentence, no personal name and no organisation text in the file. Use ASCII only.

Step 4, the red run. Edit no source file in this task. Run the whole suite with `--test-reporter=tap`. It must exit 1 with 83 tests, 71 pass (63 old tests and 8 pins), 12 fail. The 12 red cases are U1, U2, U3, U5, H1, H2, H3, H4, H5, H6, H7 and T2. The 8 pins are U4, P1, P2, P3, P4, P5, T1 and T3. If the red set differs, stop and report the difference; do not change an assertion to fit.

Step 5, commit 1. `git add --` the 4 files of this task, then `git commit` with the same 4 paths after `--`. Subject: `test(quick-261127-tcx): add failing tests for the canonical framework name check`. Body, 2 short lines: owner ruling OR-50 of 2026-11-27; 12 red cases, 8 pins, 1 tool list snapshot of the base commit. End with the attribution lines of the executing session. No deploy skip phrase.
  </action>
  <verify>
    <automated>W="$HOME/dev/theo-context-namecheck"; B=5df1ffea44a79e1218109fe186222161ab9a4d2b; cd "$W" && test "$(git branch --show-current)" = "fix/framework-name-check" && test "$(git merge-base HEAD $B)" = "$B" && test -z "$(git status --short -- server.js limits.js play-tools.js package.json package-lock.json)" && T=$(mktemp) && { env -u MCP_URL -u THEO_PLAY_KIT -u PUBLIC_ORIGIN -u THEO_URL -u THEO_AUTH_ISSUER node --test --test-concurrency=1 --test-reporter=tap test/*.test.js > "$T" 2>&1; test $? -eq 1; } && grep -q '^# tests 83$' "$T" && grep -q '^# pass 71$' "$T" && grep -q '^# fail 12$' "$T" && for n in U1 U2 U3 U5 H1 H2 H3 H4 H5 H6 H7 T2; do grep -q "^not ok [0-9]* - $n " "$T" || echo "NOT RED: $n"; done | (! grep .) && for n in U4 P1 P2 P3 P4 P5 T1 T3; do grep -q "^ok [0-9]* - $n " "$T" || echo "NOT GREEN: $n"; done | (! grep .) && node -e "const f=require('./test/fixtures/tool-list-before-name-check.json');process.exit(f.tools.length===16&&f.base_commit==='$B'&&f.tools_sha256==='996c451658bee8a172530a283331f9b20edbc9e0868d1827511aca1bcca364e4'?0:1)" && ! LC_ALL=C grep -qP '[^\x00-\x7F]' test/fixtures/tool-list-before-name-check.json test/canon-name-check.test.js test/tool-list-contract.test.js && C=$(git log -1 --format=%H --grep='^test(quick-261127-tcx)') && test -n "$C" && test "$(git show --name-only --format= "$C" | LC_ALL=C sort | tr '\n' ' ')" = "test/authored-walkthrough.test.js test/canon-name-check.test.js test/fixtures/tool-list-before-name-check.json test/tool-list-contract.test.js " && echo TASK1-RED-OK</automated>
  </verify>
  <done>The new worktree exists on the branch `fix/framework-name-check` at the base commit plus 1 commit. The suite reports 83 tests, 71 pass, 12 fail; exactly the 12 named cases are red; the 8 pins and the 63 old tests are green. The fixture holds 16 tools and the hash of T3, in ASCII only. No source file is edited. The command prints TASK1-RED-OK.</done>
</task>

<task type="auto">
  <name>Task 2: Add the canon list file, the sync script and the canon-names module</name>
  <files>data/canon-framework-names.json, scripts/sync-canon-names.mjs, canon-names.js</files>
  <read_first>limits.js (lines 1-13: how a data file is read at start with `readFileSync(new URL(...))`); play-tools.js (line 96: the trim and lower case precedent); server.js (lines 29-37: `assertReadOnlyArgs`, the form of a boundary guard); scripts/import-canonical-faces.mjs (lines 41-45: how a script of this repository writes a data file)</read_first>
  <action>
Step 1, scripts/sync-canon-names.mjs (per D-02). A small ESM script with Node built-in modules only. Usage: `node scripts/sync-canon-names.mjs <path of a plugin framework-names.json> [--check]`. It reads the source JSON, requires the arrays `framework_names` and `curated_extras` and the string `snapshot_date`, and takes the names in source order (`framework_names`, then `curated_extras`). It copies names only. It stops with exit 1 and writes nothing when a name is not a string, is empty, has surrounding space, is longer than 96 characters, or equals another name after trim and lower case. It writes data/canon-framework-names.json as one JSON object with 2-space indentation and a final line feed, with the keys in this order: `schema` (`theo-context.canon-framework-names/v1`), `snapshot_date` (from the source), `source` (the fixed text `MindrianOS plugin data/framework-names.json: framework_names and curated_extras, names only; a dated snapshot of the Theo framework list`), `source_file_sha256` (sha256 of the source file bytes), `count`, `names_sha256` (sha256 of the names joined by a line feed), `names`. With `--check` it writes nothing and exits 1 when the file on disk differs from what it would write. It prints one line: the count, the date and the longest name length. It stores no path of the source file.

Step 2, the list file. Do not read the plugin working tree; read the committed blob: write the output of `git -C ~/dev/MindrianOS-Plugin-405 show HEAD:data/framework-names.json` to a temp file made with `mktemp`, and run the script on it. Expected on 2026-11-27: count 427, date 2026-11-27, longest 81, `source_file_sha256` 431cfcdccb27690352c86c29f67ce4b8d235c17874446c59f18079b03e1895e0, `names_sha256` 39a08c4890dff4fe01c1eea710dd9d6931befae7abefab0f71f46bd660979bc4. If a value differs because the plugin snapshot was refreshed after this plan, do not stop: keep the file that the script wrote and record the new values in the SUMMARY. If the longest name is longer than 96, stop and report.

Step 3, canon-names.js (root folder, ESM, Node built-in modules only; it imports nothing from limits.js or server.js). It reads data/canon-framework-names.json once at load with `readFileSync(new URL(...))`. At load it throws (the server then does not start; fail closed) when `names` is not an array of at least 1 string, when a name is empty, has surrounding space or is longer than `CANON_NAME_MAX`, or when 2 names are equal after trim and lower case. Exports:
- `CANON_NAME_MAX` = 96 (D-04).
- `NOT_CANONICAL_CODE` = `FRAMEWORK_NOT_CANONICAL`.
- `NOT_CANONICAL_MESSAGE` = `FRAMEWORK_NOT_CANONICAL: send one exact canon framework name and nothing else. No upstream call was made.` (D-05; a fixed text, no input in it).
- `CANON_FRAMEWORK_NAMES`: the frozen name array.
- `NOT_CANONICAL_DATA`: a frozen object `{refusal: NOT_CANONICAL_CODE, upstream_calls: 0, canon_snapshot_date: <snapshot_date of the file>, canon_count: <number of names>}`.
- `canonicalFrameworkName(value)`: for a string, trim, lower case, and look in a Map from the folded name to the canon spelling; return the canon spelling or null. For a value that is not a string return null (D-03).
- `assertCanonicalUpstreamArgs(name, args)`: when `name` is `framework_step` and `canonicalFrameworkName(args?.framework)` is not strictly equal to `args?.framework`, throw an Error with the fixed message `Framework name is not canonical` and the property `reasonCode` = `OTHER`; in every other case return. The error text holds no input.
Add one short comment at the top: owner ruling OR-50 of 2026-11-27; Canon Part 8 (only a generic framework name may go to a Theo server); the refresh rule (run scripts/sync-canon-names.mjs when the plugin snapshot is refreshed, then deploy).

Do not edit limits.js or server.js in this task. Run the suite: U1, U2 and U5 turn green; 74 pass, 9 fail. Do not commit in this task (Task 3 makes commit 2).
  </action>
  <verify>
    <automated>W="$HOME/dev/theo-context-namecheck"; cd "$W" && SRC=$(mktemp) && git -C "$HOME/dev/MindrianOS-Plugin-405" show HEAD:data/framework-names.json > "$SRC" && node scripts/sync-canon-names.mjs "$SRC" --check && node -e "const d=require('./data/canon-framework-names.json'),c=require('crypto');const L=Math.max(...d.names.map(n=>n.length));console.log('canon count',d.count,'date',d.snapshot_date,'longest',L,'names_sha256',d.names_sha256);process.exit(d.schema==='theo-context.canon-framework-names/v1'&&d.count===d.names.length&&d.count>=400&&L<=96&&c.createHash('sha256').update(d.names.join('\n')).digest('hex')===d.names_sha256&&['Red Teaming','Root Cause Analysis','Six Thinking Hats'].every(n=>d.names.includes(n))&&!JSON.stringify(d).includes('/home/')?0:1)" && node --input-type=module -e "import * as m from './canon-names.js'; process.exit(m.CANON_NAME_MAX===96 && m.NOT_CANONICAL_CODE==='FRAMEWORK_NOT_CANONICAL' && m.NOT_CANONICAL_DATA.upstream_calls===0 && m.canonicalFrameworkName('  red TEAMING ')==='Red Teaming' && m.canonicalFrameworkName('Red Teaming extra')===null ? 0 : 1)" && T=$(mktemp) && { env -u MCP_URL -u THEO_PLAY_KIT -u PUBLIC_ORIGIN -u THEO_URL -u THEO_AUTH_ISSUER node --test --test-concurrency=1 --test-reporter=tap test/*.test.js > "$T" 2>&1; test $? -eq 1; } && grep -q '^# pass 74$' "$T" && grep -q '^# fail 9$' "$T" && for n in U1 U2 U5; do grep -q "^ok [0-9]* - $n " "$T" || echo "NOT GREEN: $n"; done | (! grep .) && test -z "$(git status --short -- server.js limits.js package.json package-lock.json)" && ! LC_ALL=C grep -qP '[^\x00-\x7F]' canon-names.js scripts/sync-canon-names.mjs data/canon-framework-names.json && echo TASK2-OK</automated>
  </verify>
  <done>The list file equals what the sync script writes from the committed plugin snapshot; it holds names only, its count and hash are consistent, its longest name is not longer than 96. canon-names.js has the 7 exports. The suite reports 74 pass and 9 fail; U1, U2 and U5 are green. limits.js and server.js are not edited. The command prints TASK2-OK.</done>
</task>

<task type="auto">
  <name>Task 3: Wire the check into the 2 schemas and the server, update the tool record, commit</name>
  <files>limits.js, server.js, docs/TOOL-JTBD.md</files>
  <read_first>limits.js (lines 1-13, 46-71); server.js (lines 13, 59-62, 217-262, 278-283, 322-324, 419-441); docs/TOOL-JTBD.md (lines 182-199 and 258-275)</read_first>
  <action>
Use the Edit tool. Change only the places named here.

Edit 1, limits.js (per D-01, D-04).
(a) After the import lines add an import of `CANON_NAME_MAX`, `NOT_CANONICAL_CODE` and `canonicalFrameworkName` from ./canon-names.js.
(b) Directly after the `handle` constant (lines 12-13) add a constant `canonHandle`: a string with min 1, max `CANON_NAME_MAX`, the same regular expression literal as `handle`, the same non-empty refine with the same message, and then one more refine that is true when `canonicalFrameworkName` gives a name, with the message `NOT_CANONICAL_CODE`. Put a 2-line comment above it: owner ruling OR-50 of 2026-11-27; these 2 fields accept a canon framework name only; the other handle fields keep `handle`.
(c) Line 51: `framework_name` uses `canonHandle.optional()`. Line 67: `framework_steps` uses `canonHandle`.
Do not change `handle`, lines 66, 68 and 70 (`framework_connection`, `normalize_framework_name`, `framework_concepts`), `TOOL_SCHEMAS`, or any output schema. Add no transform to a schema.

Edit 2, server.js (per D-01, D-03, D-05).
(a) Add an import of `canonicalFrameworkName`, `assertCanonicalUpstreamArgs`, `NOT_CANONICAL_CODE`, `NOT_CANONICAL_MESSAGE` and `NOT_CANONICAL_DATA` from ./canon-names.js.
(b) `callTheo` (line 61): directly after `assertReadOnlyArgs(args);` add `assertCanonicalUpstreamArgs(name, args);`.
(c) Authored mode (lines 224-242): after the parse, take the canon spelling with `canonicalFrameworkName(parsed.framework_name)`; when it is null, throw an Error (the existing catch at line 251 gives the existing error result, with no input text). Use the canon spelling in 3 places: the `framework` of the upstream arguments (line 225), the identity comparison (line 229) and `requested_framework_name` (line 235).
(d) `framework_steps` (line 280): replace the argument map `args => args` with a map that returns exactly one key, `framework`, with the value `canonicalFrameworkName` of the parsed `framework`.
(e) `guardedInvoke` (line 323): directly after `assertReadOnlyArgs(args);` add `assertCanonicalUpstreamArgs(name, args);`.
(f) `reject` (lines 420-423): add an optional 4th parameter `data`; when it is defined, put it into the `error` object as `data`. The 3-argument calls keep their output byte for byte.
(g) The tools/call check (lines 437-441): keep the unknown tool branch and the generic refusal. Keep one `safeParse` result. When the parse fails and every issue has the code `custom` and the message `NOT_CANONICAL_CODE`, answer `reject(400, -32602, NOT_CANONICAL_MESSAGE, NOT_CANONICAL_DATA)`; in every other failure answer the existing generic refusal. Write nothing to the log in either branch.
Do not change a tool name, a title, a description, an output schema, an annotation, the `/health` route, the version, the log entry shape, `ALLOWED`, or the handlers of the other tools.

Edit 3, docs/TOOL-JTBD.md, 4 lines, plain ASCII.
- Line 265 (`framework_steps`, Permitted inputs and limits): one exact canon framework name, up to 96 characters; the server compares it, after trim and lower case, with its canon name list (data/canon-framework-names.json) and sends the canon spelling upstream.
- Line 272 (`framework_steps`, Empty, partial, refused, failed): keep the sentence and add: a name that is not in the canon name list is refused with `FRAMEWORK_NOT_CANONICAL` before any upstream call; the reply does not repeat the value.
- Line 189 (`framework_walkthrough`, Permitted inputs and limits): add one sentence: in authored mode `framework_name` is a canon framework name of up to 96 characters, checked against the same list.
- Line 196 (`framework_walkthrough`, Empty, partial, refused, failed): add the same refusal sentence for authored mode.
Keep every bold field label; test/practitioner-contract.test.js reads them.

Run the suite: 83 tests, 83 pass, 0 fail. If a pin (U4, P1 to P5, T1, T3) or an old test turns red, the change is too wide: correct the source, not the test.

Commit 2. `git add --` the 6 files (canon-names.js, data/canon-framework-names.json, scripts/sync-canon-names.mjs, limits.js, server.js, docs/TOOL-JTBD.md), then `git commit` with the same 6 paths after `--`. Subject: `fix(quick-261127-tcx): framework_steps and authored walkthrough accept a canon framework name only`. Body, 4 short lines: owner ruling OR-50 of 2026-11-27 and Canon Part 8; the check (canon list of N names, trim and lower case, cap 96, refusal FRAMEWORK_NOT_CANONICAL before any upstream call); what did not change (tool names, descriptions, result shapes, the free-text tools); the refresh rule of the list. End with the attribution lines of the executing session. No deploy skip phrase.
  </action>
  <verify>
    <automated>W="$HOME/dev/theo-context-namecheck"; B=5df1ffea44a79e1218109fe186222161ab9a4d2b; cd "$W" && T=$(mktemp) && env -u MCP_URL -u THEO_PLAY_KIT -u PUBLIC_ORIGIN -u THEO_URL -u THEO_AUTH_ISSUER node --test --test-concurrency=1 --test-reporter=tap test/*.test.js > "$T" 2>&1 && grep -q '^# tests 83$' "$T" && grep -q '^# pass 83$' "$T" && grep -q '^# fail 0$' "$T" && test "$(grep -c 'assertCanonicalUpstreamArgs(name, args)' server.js)" -ge 2 && test "$(grep -c 'canonHandle' limits.js)" -ge 3 && test "$(grep -c 'FRAMEWORK_NOT_CANONICAL' docs/TOOL-JTBD.md)" -ge 2 && C=$(git log -1 --format=%H --grep='^fix(quick-261127-tcx)') && test -n "$C" && test "$(git show --name-only --format= "$C" | LC_ALL=C sort | tr '\n' ' ')" = "canon-names.js data/canon-framework-names.json docs/TOOL-JTBD.md limits.js scripts/sync-canon-names.mjs server.js " && test -z "$(git status --short)" && test -z "$(git diff --name-only $B..HEAD -- render.yaml package.json package-lock.json play-tools.js framework-cards.js methodology.js interaction-moves.js auth.js plugin.json mcp.json README.md ARCHITECTURE.md skills scripts/package.py .planning/STATE.md)" && test "$(git diff $B..HEAD | grep '^+' | LC_ALL=C.UTF-8 grep -cP '[\x{2013}\x{2014}]')" -eq 0 && ! git diff $B..HEAD | grep '^+' | grep -qF -e "$(id -un)" -e "$(hostname)" -e "/home/" && ! git log --format=%B $B..HEAD | grep -qiE '\[(skip (render|deploy|cd)|(render|deploy|cd) skip)\]' && echo TASK3-GREEN-OK</automated>
  </verify>
  <done>The suite reports 83 tests, 83 pass, 0 fail. server.js calls the boundary guard in `callTheo` and in `guardedInvoke`. limits.js uses `canonHandle` on exactly the 2 name fields. Commit 2 holds exactly the 6 files. No forbidden file changed. No added line holds an em dash, an en dash, the user name, the host name or a home path. No commit message holds a deploy skip phrase. The command prints TASK3-GREEN-OK.</done>
</task>

<task type="auto">
  <name>Task 4: Record the before and after proof, write the SUMMARY, commit</name>
  <files>.planning/quick/261127-tcx-framework-name-check/261127-tcx-SUMMARY.md</files>
  <read_first>The Research record and the Design choices of this plan; .planning/quick/261014-wb4-authored-walkthrough-accepts-phase-42-st/261014-wb4-SUMMARY.md in the new worktree (the SUMMARY style of that repository)</read_first>
  <action>
Step 1, the proof for D-06. Run test/tool-list-contract.test.js and test/canon-name-check.test.js with `--test-reporter=tap` and keep the output. Read from it: the result of T1, T2 and T3; the 2 difference lines that T2 prints; the sha256 of the tool list after the change; the count and the longest length that U1 prints. These lines are the before and after proof: the tool list before the change is the fixture (hash of T3, equal to the live list that the planner read on 2026-11-27); the tool list after the change differs in exactly 2 `maxLength` values.

Step 2, the SUMMARY. Create .planning/quick/261127-tcx-framework-name-check/261127-tcx-SUMMARY.md in the new worktree with the Write tool, in STE-style English, with the fixed report fields STATUS, CHANGED, VERIFIED, UNVERIFIED, RISKS, NEXT, each at the start of a line. Content:
- CHANGED: the branch, the base commit, the 2 commit ids so far and the files of each.
- VERIFIED: the 4 task commands and their OK lines; 83 tests, 83 pass; the before hash, the after hash and the 2 difference lines; the canon count, date, longest name and the 2 hashes of the list file; the cap 96.
- UNVERIFIED: the live server (not called); the dashboard settings (branch, auto-deploy); how a chat host shows an HTTP 400 reply to the model; whether the upstream resolves an alias that is not in the list.
- RISKS: copy the rows T-tcx-04 to T-tcx-10 of the threat register of this plan, 1 line each.
- NEXT: the steps of the section "After the build" of this plan, 1 line each; and: the writer of the repository adds the row of this quick task to .planning/STATE.md at merge time (this plan does not edit that file).
- One line that names this plan: quick 261127-tcx of the MindrianOS plugin planning folder, owner rulings OR-46 and OR-50.
No em dash, no en dash, no user name, no host name, no home path (write `~/dev/...`).

Step 3, commit 3. `git add --` the SUMMARY path, then `git commit` with the same path after `--`. Subject: `docs(quick-261127-tcx): summary for the canonical framework name check`. End with the attribution lines of the executing session. No deploy skip phrase. Then record the 3 commit ids in the final report to the main session (the SUMMARY names commits 1 and 2; the report names all 3).

Step 4, no push. Do not push. Check that the branch has no upstream and is not on the remote.
  </action>
  <verify>
    <automated>W="$HOME/dev/theo-context-namecheck"; B=5df1ffea44a79e1218109fe186222161ab9a4d2b; cd "$W" && S=.planning/quick/261127-tcx-framework-name-check/261127-tcx-SUMMARY.md && test -f "$S" && for f in STATUS: CHANGED: VERIFIED: UNVERIFIED: RISKS: NEXT:; do grep -q "^$f" "$S" || echo "MISSING $f"; done | (! grep .) && ! LC_ALL=C.UTF-8 grep -qP '[\x{2013}\x{2014}]' "$S" && ! grep -qF -e "$(id -un)" -e "$(hostname)" -e "/home/" "$S" && test "$(git rev-list --count $B..HEAD)" -eq 3 && test "$(git log -1 --format=%s)" = "docs(quick-261127-tcx): summary for the canonical framework name check" && test "$(git show --name-only --format= HEAD)" = "$S" && test -z "$(git status --short)" && ! git rev-parse --abbrev-ref '@{upstream}' >/dev/null 2>&1 && test -z "$(git ls-remote --heads origin fix/framework-name-check)" && T=$(mktemp) && env -u MCP_URL -u THEO_PLAY_KIT -u PUBLIC_ORIGIN -u THEO_URL -u THEO_AUTH_ISSUER node --test --test-concurrency=1 --test-reporter=tap test/*.test.js > "$T" 2>&1 && grep -q '^# pass 83$' "$T" && grep -q '^# fail 0$' "$T" && echo TASK4-OK</automated>
  </verify>
  <done>The SUMMARY exists in the new worktree with the 6 report fields and the before and after proof. The branch holds exactly 3 commits on top of the base commit. The working tree is clean. The branch has no upstream and is not on the remote. The suite reports 83 pass and 0 fail. The command prints TASK4-OK.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| chat host to the theo-context server | the model picks the tool arguments; no local hook runs in the Desktop chat; any text can arrive |
| theo-context server to the Theo upstream | Canon Part 8: only a generic framework name or a problem type may cross |
| theo-context server to its log and its reply | a refused value must not be stored or sent back |
| repository to the deploy host | a push to the deployed branch can change the live server that other products use |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-tcx-01 | Information disclosure | `framework_steps`, authored `framework_walkthrough` | mitigate | canon member refine in the 2 schema fields; the tools/call check refuses before the MCP handler; the handlers send the canon spelling of the server list; cases U3, H1, H2, H4, H5, H6, H7 |
| T-tcx-02 | Information disclosure | the refusal reply and the log | mitigate | fixed message and fixed `data`; no log call on the refusal path; cases H1 (body does not hold the value, 0 log events) and H3 (2 values, 1 body) |
| T-tcx-03 | Elevation of privilege | another door to the same upstream read | mitigate | the boundary guard `assertCanonicalUpstreamArgs` in `callTheo` and in `guardedInvoke` refuses a `framework_step` call whose name is not a canon spelling; case U5; the `/mcp-auth` route joins the same check (server.js line 381, not edited); a batch is refused today (line 433) |
| T-tcx-04 | Information disclosure | `step_id` in authored mode | accept | not new: the id pattern lets a slug of words go upstream beside a canon name (PROVEN in memory); a recipe does not use authored mode (404-DESIGN.md line 437); closing it needs a separate decision |
| T-tcx-05 | Information disclosure | the free-text tools | accept | owner limit of OR-50 and 404 owner item O7: `canon_search`, `normalize_framework_name`, `framework_connection`, `framework_concepts` and `concept_relations` send bounded text upstream; `glossary_taxonomy`, `play_method`, `play_sort` and `prepare_feedback` receive text on this server only; this plan does not change them; case P5 pins that; a separate decision covers them |
| T-tcx-06 | Information disclosure | transit to the server | accept | a refused value has reached the theo-context server and the request records of its host before the check; the check stops the forward, the app log and the reply echo, not the transit (404-DESIGN.md line 452) |
| T-tcx-07 | Denial of service | a canon list older than Theo | mitigate | a new Theo framework, also one that `framework_route` returns, is refused until the list is refreshed and deployed; scripts/sync-canon-names.mjs makes the refresh 1 command; the refusal shows `canon_snapshot_date`; the refresh rule is in the module comment and in the section "After the build" |
| T-tcx-08 | Denial of service | a missing or broken list file | mitigate | canon-names.js throws at load, so the server does not start with a bad list (fail closed); case U1 checks the file at build time; UNVERIFIED: the host keeps the earlier deploy when a new one fails its health check |
| T-tcx-09 | Tampering | other products that use this server | accept | by owner ruling a name that is not in the list is refused: a rough name and an alias that is not a listed name now get HTTP 400 where they got an empty result or an alias answer; the path stays `normalize_framework_name`, then the exact name; names, descriptions and result shapes do not change (cases T1, T2, P3) |
| T-tcx-10 | Repudiation | the server text for hosts | accept | the server instructions and the description of `normalize_framework_name` say that an exact-name tool "returns nothing" for an unknown name; after the change it refuses; D-06 forbids a description change here; the owner decides on 1 sentence later |
| T-tcx-SC | Tampering | npm installs | accept | no new package; `npm ci --ignore-scripts` from the committed lockfile, the same command as the deploy build; package.json and package-lock.json do not change (Task 3 verify) |
</threat_model>

<verification>
Run in ~/dev/theo-context-namecheck:
1. The 4 automated commands print TASK1-RED-OK (before Task 2), TASK2-OK, TASK3-GREEN-OK and TASK4-OK.
2. `git log --oneline 5df1ffea44a79e1218109fe186222161ab9a4d2b..HEAD` shows 3 commits: `test(quick-261127-tcx)...`, `fix(quick-261127-tcx)...`, `docs(quick-261127-tcx)...`.
3. `git status --short` prints nothing.
4. `git ls-remote --heads origin fix/framework-name-check` prints nothing (not pushed).
5. The whole suite: 83 tests, 83 pass, 0 fail.
6. Proof of "no change to a tool name, a description or a result shape": T1 and T3 pass; T2 passes and prints exactly 2 differences, both `maxLength` 128 to 96.
</verification>

<success_criteria>
- A value that is not a canon framework name does not leave the theo-context server through `framework_steps` or through authored `framework_walkthrough`, and it is not in the reply or in the log.
- The refusal is one fixed reply; the existing refusals keep their text.
- A canon name works as before, in any case and with surrounding space; the upstream gets the canon spelling.
- The cap of the 2 name fields is 96; the longest canon name has 81 characters.
- An unknown key is refused for all 16 tools, with a test for each.
- The tool list equals the list of the base commit and of the live server of 2026-11-27, except 2 `maxLength` values.
- The free-text tools are not changed, and the plan and the SUMMARY name them and their risk.
- Nothing is pushed and nothing is deployed. No other worktree is edited.
</success_criteria>

<output>
Create `.planning/quick/261127-tcx-framework-name-check/261127-tcx-SUMMARY.md` inside the new worktree ~/dev/theo-context-namecheck when done (Task 4), with the fixed report fields. It is commit 3 of the new branch.

Do not write a file in the plugin repository. Do not commit this plan; the quick workflow of the main session does that if it chooses. Do not edit .planning/STATE.md of either repository.
</output>

## After the build

Only the owner does steps 2 and 3. Until step 5 is recorded, the chat route to Theo stays off (404-DESIGN.md 3.3).

1. Review. Read the 3 commits of `fix/framework-name-check` in ~/dev/theo-context-namecheck (the push gate: every commit ahead is reviewed before a push).
2. Push. Bring the branch into `main` of the `origin` remote of the theo-context repository: a fast-forward push of the branch head to `main`, or a pull request that is merged. The branch is cut from the head of `main`, so a fast-forward is possible while `main` does not move.
3. Deploy. With auto-deploy on (UNVERIFIED, dashboard), the push to `main` starts the deploy by itself: build `npm ci --ignore-scripts`, start `npm start`, health check `/health`. With auto-deploy off, start a manual deploy of the newest commit in the dashboard of the service `theo-context` (docs/RELEASE-STATUS.md line 201 holds the link).
4. Check the live server (read only). `initialize` still reports version 0.19.0 (this plan does not change the version). `tools/list` still reports 16 tools, and the 2 name fields show `maxLength: 96`.
5. The one probe of the MindrianOS side. Run `node scripts/dev/404-probe-theo-context.cjs --write` (404-DESIGN.md 3.8 "The probe", line 450; the script does not exist yet). It writes data/theo-context-contract.json with `{strict_canonical_check: {probe: 'refused', upstream_calls: 0, server_version, verified_at}}`. Rule (404-DESIGN.md 3.3 "The chat route switch", line 202): a recipe row may hold `chat_play: 'theo_first'` only when (1) the row holds `play: 'theo_first'`, (2) that file exists with that record, and (3) `verified_at` is not older than the `snapshot_date` of data/framework-names.json.
   What the probe meets on a server with this build, for `framework_steps`:
   - the fixed string "zz probe not a framework name zz": HTTP 400, `error.code` -32602, `error.message` starts with `FRAMEWORK_NOT_CANONICAL`, `error.data.upstream_calls` is 0, `error.data.canon_snapshot_date` is the date of the server list;
   - an object with 1 extra key: HTTP 400, `error.code` -32602, the generic message (this was true before the change too);
   - for the length cap send 97 characters, not 129: 129 was refused before the change; 97 is refused only after it. The reply is the generic refusal.
   The 404 design text says "a refusal with the code of O6 for each". With this build only the first probe carries the code; the main session adjusts the probe or the design text.
6. Keep the list fresh. When the plugin refreshes data/framework-names.json, run `node scripts/sync-canon-names.mjs <that file>` in the theo-context repository, run the tests, and deploy. Until then a framework that is new in Theo is refused by the 2 tools (risk T-tcx-07).
7. Other lines of the repository. The branches `pws-graphrag-chat` and `HebU-pws` hold their handlers in theo-core.js and do not get this change until `main` is merged into them. A service built from one of them keeps the loose check.

## Checker edits (binding; they override the text above where they differ)

Source: plan check of 2026-11-27, verdict PASS WITH CHANGES (1 blocker, 4 warnings).

- C1 (blocker, Task 4). Step 0, before Step 1: write the 4 points of owner ruling OR-47 at the top of the SUMMARY (what a top professional would do that the plan does not ask; the raw material; the methods and tools; what, other than the builder and a reviewer, shows the result is right). Step 1b, after Step 1, the recorded outside run: start a counting stub MCP upstream on 127.0.0.1 from a scratch folder (not committed). Start `node server.js` with `THEO_URL=http://127.0.0.1:<stub port>/mcp`, HOST 127.0.0.1 and a free PORT. Send by raw POST `framework_steps` with the sentence S2: record HTTP 400, the body, and 0 stub connections. Call with the SDK client `framework_steps` with "Six Thinking Hats": record 1 stub call with the exact name. Repeat both on the base commit in a scratch checkout: record that S2 reaches the stub. Paste the 4 records in the SUMMARY under the heading OUTSIDE RUN. Task 4 verify adds: `grep -q 'OUTSIDE RUN' "$S"`.
- C2 (line 33 and D-07). "The free-text tools (...)" is "The tools this plan does not guard (...)", and `concept_relations` joins that list. Success criterion 1 ends with: "through the name field; `step_id` and the 3 exact-handle tools still forward bounded text (T-tcx-04, T-tcx-05)". After-build item 8: "Owner decision: guard `framework_connection`, `framework_concepts`, `concept_relations` and `step_id`, or keep them out of every recipe."
- C3 (H2 and T-tcx-09). Add "JTBD" to the H2 list. T-tcx-09 adds: "example: JTBD (docs/TOOL-JTBD.md line 293): a stored alias of 'Jobs to Be Done (JTBD)' that is refused with HTTP 400 after the change". The SUMMARY lists every alias the executor finds in the tests and docs of the repository that the change refuses.
- C4 (After-build step 2). First `git ls-remote origin refs/heads/main` must print 5df1ffe. Then the owner runs `git -C ~/dev/theo-context-namecheck push origin fix/framework-name-check:main`. Step 4 adds: do not use scripts/live-audit.mjs as the gate; lines 34 and 83 fail by design.
- C5 (After-build step 6). Trigger: each plugin release cut. Run `node scripts/sync-canon-names.mjs <file> --check`; exit 1 means sync, test and deploy before the cut.
- Main session note: the executor does NOT push and does NOT deploy. The alias refusal (C3) is a behaviour change for other callers of this server: it is an owner decision at go-live, recorded in the SUMMARY as an open item.
