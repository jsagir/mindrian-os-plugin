---
kind: goldfish report
scope: command examination, Goldfish step: boundary findings (Canon Part 8 and Part 9)
role: codebase details, model fable
date: 2026-11-27
result: PARTIAL. 16 findings checked by reading; 10 named findings: 8 confirmed, 1 partly, 1 path confirmed with the block outcome open. No code ran.
---

# Command examination: boundary findings (Goldfish, codebase details)

Sorted by harm.

## F1 rs-explain: PATH CONFIRMED; BLOCK OUTCOME CANNOT DECIDE BY READING

- scripts/rs-explain-command.cjs:123-125 calls `brainClient.query(bundle.cypher, bundle.cypher_params)`. lib/core/brain-client.cjs:859-863 sends tool `brain_query` with `{cypher, params}`; :591-604 is a direct Node `fetch` to `${BRAIN_URL}/mcp` (default the remote Theo server, :41).
- Correction to the examination: the Cypher text is a constant template (lib/core/rs-nl-to-query.cjs:206, :217-219). The slug or topic travels in `params`. Both come from the words of the typed question (regex, rs-nl-to-query.cjs:89-117), not from room.db.
- Hook: NO. The script runs under Bash. The matcher (hooks/hooks.json:208) covers `mcp__...` tool names only.
- In-process guard: YES, 2 layers. `query()` classifies the cypher text only (brain-client.cjs:824-832). `callTool()` classifies all args (:502); `theoVerdict` decides every string leaf, `params.*` included (part8-egress-guard.cjs:2158-2166).
- Outcome: a short slug or topic is a "sprout". It passes as `generic_question` (guard :2044-2046) unless the bound room's lexicon matches it (:1986-1988). A topic of the user's venture that the lexicon does not hold goes to Theo.
- Second defect: the comment at :122 says "Aura local instance"; the client is the remote Theo. A room-graph query goes to the methodology server.
- Harm: the user's venture topic or room name can reach Theo with no card and no hook.
- Fix: delete the Cypher leg at rs-explain-command.cjs:122-136 (the SQL leg already answers locally).
- Deciding test: call `executeBundle` with a stubbed `fetch`, once with a bound room whose name equals the slug, once unbound; record whether `fetch` runs.

## F2 compare-ventures: CONFIRMED (instruction); terminal block LIKELY, NOT PROVEN

- commands/compare-ventures.md:92 tells the model to call the Brain search tool (and names a Cypher fallback tool); :93 gives the search text as the venture description from the room.
- Tools: `brain_search` exists (scripts/mindrian-brain-mcp-client.cjs:349). `read_neo4j_cypher` does not exist (lib/core/mindrian-brain-shim.test.cjs:82). `brain_find_patterns` (:85) is a pattern name, not a tool.
- Chat: lib/mcp/tool-router.cjs:1740 returns `buildContext`; :826-831 and :755 append the whole command file. CONFIRMED verbatim.
- Guard: the hook matcher covers the tool. A 2 to 3 sentence description is a body or an edge, so `sprouts_required` (guard :2038-2051). A description cut to a few generic words can pass. In the chat no hook runs; only the shim's own guard applies, and a claude.ai Theo connector has none.
- Harm: the model is told to send room text to the Brain.
- Fix: replace :92-94 with "send framework names and the problem type only".

## F3 find-connections and find-analogies: CONFIRMED (instruction)

- commands/find-connections.md:79 infers the concept from room state; :85-86 sends it. commands/find-analogies.md:184 sends "the abstract function description" to Brain search.
- Harm: room-derived text is proposed for a Brain call; safety depends on the guard alone.
- Fix: state "generic domain handle only; ask the user when none exists".

## F4 futures: CONFIRMED

- lib/core/futures/orchestrator.cjs:1223-1248: `runSignalResearch` calls `corpus.fetchCorpus` (:1244) with no approval input. `genericDomainHandle` (:1195-1201) keeps the first 6 words of the seed. Rule: lib/core/research-corpus.cjs:26-29. No code caller exists; commands/futures.md:127 tells the model to call it.
- Also CONFIRMED: files are written before the gate (orchestrator.cjs:340-367).
- Harm: 6 seed words go to an outside literature index with no card.
- Fix: require an approval token in `runSignalResearch`, as scripts/query-semantic-scholar.cjs:514-524 does.

## F5 rs-fetch: CONFIRMED

- commands/rs-fetch.md holds no word "approval", "card" or "confirm". scripts/rs-fetch-command.cjs:137 uses `MINDRIAN_ROOM || process.cwd()`; :144 runs `runDiscovery` at once. The engine fetches (scripts/rs-discovery-engine.cjs:239-241) and writes through the mirror (header :48-50; write site not read).
- Harm: topic words leave the machine and a discovery row lands, in any cwd, with no card.
- Fix: add the list-then-token step of whitespace external to the script.

## F6 intelligence research (chat): CONFIRMED at the caller

- lib/mcp/tool-router.cjs:865-893 calls `runSourceLens` with no approval. The driver gates on source keys only (lib/lens-engine/source-lens-driver.cjs:527-534).
- Harm: a chat topic triggers a web fetch with no card.
- Fix: return the query list and a token first.

## F7 room_graph graph-query: CONFIRMED by reading; write effect UNVERIFIED by run

- tool-router.cjs:1350, :1373 pass the model string. lib/core/graph-ops.cjs:208-216 and lazygraph-ops.cjs:1052-1064 run `conn.prepare(sql)` then `stmt.all()`. `openGraph` opens read-write (:443-468). No read-only check exists.
- Harm: one model-written DELETE or UPDATE can change room.db outside navigation.cjs.
- Fix: open this path with `readOnly: true`.
- Deciding test: send `DELETE FROM nodes WHERE 0` plus a real UPDATE to a temp room; compare row values.

## F8 intel-pipeline: CONFIRMED

- lib/core/intel-pipeline.cjs:318 default `gateFn` returns `{approved: true}`; used at :385, :422, :536. No caller exists in lib, scripts or bin; commands/intel-pipeline.md:80, :140 leave the call to the model.
- Harm: a call with no `gateFn` fetches and writes with no human answer.
- Fix: default to `{approved: false}`.

## F9 methodology and analysis tools: CONFIRMED

- tool-router.cjs:1595, :1642 call `recordStep`; lib/mcp/pipeline-state.cjs:180-184, :201 write `completed_at` and an output path for a step that did not run.
- Harm: false room state with no card.
- Fix: record only after `artifact_file` succeeds.

## F10 `orchestration admin`: CONFIRMED

- tool-router.cjs:537 lists `admin`. No handler and no identity check exists in lib/mcp. The fallback at :2180 returns commands/admin.md through `loadReference` (:755).
- The text gives: the hidden command, the identity gate design and allowlist path (admin.md:64-78), and the exact `brain-admin.cjs` lines to list, create, revoke and extend keys (:112, :174, :219, :233).
- Harm: any chat user reads the key-administration procedure; execution still needs a local shell (UNVERIFIED whether `brain-admin.cjs` asks for a credential).
- Fix: remove `admin` from `ORCHESTRATION_COMMANDS` or return "not available here".

## F11 causal: PARTLY CONFIRMED

- lazygraph-ops.cjs:1263 writes through `insertNode`, not the claim writer. CONFIRMED.
- "No proposed status": NOT CONFIRMED. No `review_status` is passed (node-insert.cjs:218, :239), so the column default `'proposed'` applies (migrations/phase-109-nodes-provenance.cjs:42, :299).
- Harm: causal claims skip the claim writer's provenance rules.
- Fix: route scripts/causal-to-graph.cjs:111 through `writeClaimNode`.

## F12 whitespace: :447 is TRUE, :527 is FALSE; approval comes first: CONFIRMED

- scripts/query-semantic-scholar.cjs:91-125 builds queries from artifact titles and sections; :218 can use the room directory name. :514-524 refuses without the token. scripts/whitespace-command.cjs:724-751 prints the list and sends nothing.
- Harm: a false privacy sentence.
- Fix: delete the sentence at commands/whitespace.md:527 that says no user-specific string is ever sent.

## F13 wiki editor: CONFIRMED by the command text only

- commands/wiki.md:100 (not :99): Save rewrites the file, no confirmation, no conflict check. Server code not read.
- Fix: add a confirm step in the editor.

## F14 file-meeting: NOT CONFIRMED as a Part 9 breach

- commands/file-meeting.md:681 writes claims before the gate at :786, but as `proposed` (:787). That is the Part 9 rule. Only the sentence "Nothing files" is false.
- Fix: reword :786.

## F15 scheduled-tasks Task 4: NOT CONFIRMED

- lib/core/scheduled-scanner.cjs:268-272 sends nothing without an approval and records a typed skip. commands/scheduled-tasks.md:183-184 does not say so.

## F16 commands/update.md:39: CONFIRMED

- A personal name is present, with a cohort label and a date.
- Fix: replace with "a field report".

## Report fields

- STATUS: PARTIAL
- UNVERIFIED: (1) F1 and F2 guard outcome for a short string; needs the stubbed-fetch test. (2) F7 write through `stmt.all()`; needs one run. (3) Not read: lib/core/part8-egress-guard.cjs lines 931-1929, brain-client.cjs after :1089, the wiki server, the rs-discovery-engine write site, deep-grade agent tools, publish password storage, new-project batch `confirmNode`.
- RISKS: the examination cites compare-ventures :93 and wiki :99; the true lines are :92-93 and :100. In the chat a Theo connector without the shim has no Part 8 guard at all, so F2 and F3 depend on the instruction text alone.
- NEXT: run the F1 stubbed-fetch test, then fix F1 and F2 first (delete the Cypher leg; rewrite compare-ventures.md:92-94).
