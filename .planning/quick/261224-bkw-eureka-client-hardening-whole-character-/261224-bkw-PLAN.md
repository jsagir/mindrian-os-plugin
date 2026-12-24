---
phase: quick-261224-bkw
quick_id: 261224-bkw
plan: 01
type: execute
wave: 1
depends_on: []
canon_parts: [7, 8, 9, 11]
canon_note: "Part 8 is not touched: no room content goes to the Brain. The Eureka engine is a local child process on the person's machine. Part 7: the existing cut helper is moved and shared, not written again. Part 9: no graph write changes. Part 11: no tool, command or HITL shape is added or changed."
base_commit: 3da4fa24f
scope: "Client side of the Eureka bridge only. Work on main. No push, no release, no version change, no CHANGELOG release section."
files_modified:
  - lib/core/safe-slice.cjs
  - lib/core/session-context-envelope.cjs
  - lib/core/navigation/engine-projection.cjs
  - lib/core/room-path-containment.cjs
  - lib/mcp/eureka-tool-contract.cjs
  - lib/mcp/tools/eureka-capability-jobs.cjs
  - lib/mcp/tools/eureka-capability-run.cjs
  - lib/mcp/tools/eureka-graph-analyze.cjs
  - lib/mcp/tools/eureka-graph-discovery-signals.cjs
  - tests/test-374-bkw-whole-characters.cjs
  - tests/test-374-bkw-unreadable-request.cjs
  - tests/test-374-bkw-kept-session.cjs
  - tests/test-374-bkw-refusal-message.cjs
  - tests/test-374-pair-screen-approval.cjs
  - docs/integrations/mindrian-eureka-engine.md
  - CHANGELOG.md
  - .planning/STATE.md
autonomous: true
requirements: [BKW-WHOLE-CHARACTERS, BKW-UNREADABLE-REQUEST, BKW-KEPT-SESSION, BKW-REFUSAL-MESSAGE]
must_haves:
  truths:
    - "A note, a file excerpt or a link field that is cut inside an emoji reaches the engine with whole characters only."
    - "When the engine answers a one-shot call or a start call with code -32700 or -32600, the person sees exactly: The request could not be read. Nothing was started."
    - "That answer has no repair command and the plugin does not send the request again."
    - "A pair-screen start with any other failure still answers start_unknown."
    - "A running job stays held after a reply that cannot be read. It is dropped when the engine process ends or its pipe is dead."
    - "A refusal that carries its own sentence shows that sentence, not a block of JSON. A known typed need still wins."
  artifacts:
    - path: "lib/core/safe-slice.cjs"
      provides: "safeSliceEnd and safeSlice, with no require"
      contains: "function safeSliceEnd"
    - path: "lib/mcp/eureka-tool-contract.cjs"
      provides: "isUnreadableRequest, requestUnreadableRefusal, REQUEST_UNREADABLE_MESSAGE, engineRejection"
      contains: "engine_request_unreadable"
    - path: "lib/mcp/tools/eureka-capability-jobs.cjs"
      provides: "an onerror handler that evicts only for a dead pipe"
      contains: "DEAD_PIPE_CODES"
  key_links:
    - from: "lib/core/session-context-envelope.cjs, lib/core/navigation/engine-projection.cjs, lib/core/room-path-containment.cjs, lib/mcp/eureka-tool-contract.cjs"
      to: "lib/core/safe-slice.cjs"
      via: "require"
      pattern: "safe-slice\\.cjs"
    - from: "startFailureRefusal"
      to: "requestUnreadableRefusal"
      via: "the first check in startFailureRefusal, so every one-shot route gets it"
      pattern: "isUnreadableRequest\\(error\\)"
    - from: "launchJob catch, pairDispatched branch"
      to: "requestUnreadableRefusal"
      via: "only for the two codes; every other error keeps unknownPairStart"
      pattern: "pairDispatched"
    - from: "decodeResponse and decodeEurekaResponse"
      to: "engineRejection"
      via: "one shared isError branch"
      pattern: "engineRejection\\("
---

<objective>
Harden the plugin's Eureka client in 4 parts: whole-character cuts, one true sentence for a request that the engine could not read, a kept job session that survives a reply that cannot be read, and a readable refusal message.

Purpose: today one cut emoji can make a request unreadable. The person is then told that the engine did not start, and one unreadable reply can end a running job.
Output: 4 code changes with tests first (4 commits), then 1 commit for the documents. No push. No release.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@CLAUDE.md

All facts below were read or run at 3da4fa24f on 2026-12-24, unless a line says UNVERIFIED.

**The 4 faults were reproduced on the unchanged code** (scratch script, no repository change):
- A: a text cut at 4,096, a file excerpt cut at 4,000, the 4 edge fields and `readContainedTextExcerpt` each returned a string with half of a surrogate pair (`isWellFormed()` is false).
- B: codes -32700 and -32600 both gave reason `engine_unavailable`, cause `engine_start_failed`, message "The engine did not start. The default /mos:eureka run needs no engine."
- C: with the fake engine as a real child process, one line with `"id":null` removed the held session.
- D: the message was the JSON text of the refusal.

**The client package.** The Eureka client uses `@modelcontextprotocol/client` 2.1.0 (package.json:71), not `@modelcontextprotocol/sdk` 1.29. The error class is `ProtocolError`, with a numeric `.code`. `ProtocolErrorCode.ParseError` is -32700 and `ProtocolErrorCode.InvalidRequest` is -32600. Both are exported by the package. The source is `node_modules/@modelcontextprotocol/client/dist/`: `src-D0qEN74R.cjs`, `index.cjs` and `stdio.cjs`.

**Why a rejected call with one of these codes proves that nothing was started.**
- The client matches an error reply to a call by its id (`src-D0qEN74R.cjs:6029-6041`, `_onresponse`). A call is rejected with the reply's code only when the reply has the id of that call.
- A reply with `"id":null` fails the message schema (an id is a string or a whole number). A reply with no id matches no call. Both go to `onerror`, and the call stays pending. Seen in a probe with a real child.
- The engine promises: for a request line that it answers with one of these 2 codes, it starts nothing. This promise is from the task brief and is UNVERIFIED here.
- One exception exists. After a FINISHED call, the client builds a -32600 error itself when it holds a cached tool list and the reply has no structured content (`index.cjs:4221`). The tool list is cached only after `listTools()` or with a `toolDefinition` option. No Eureka client file uses either one. A test leg pins that.

**What reaches onerror** (read in the source; a star marks a case that was also run):

| Event | onclose too? | Decision |
|---|---|---|
| A reply with id null, or a line that fails the schema * | no | keep the session |
| A reply with no id or an unknown id * | no | keep the session |
| An unknown message, a progress note for an unknown token, a failed cancel note | no | keep the session |
| A write to a dead pipe: the child closed its input but still lives * (EPIPE) | NO | evict |
| An input buffer above 10 MiB | yes, the transport then closes itself | onclose evicts |
| The child process ends * | yes (onclose only) | onclose evicts |

So "onerror never evicts" is not enough. In the EPIPE case no onclose came and the next call waited until its deadline (the default is 15 minutes). A dead-pipe error carries a Node code. Protocol errors carry no code or a client code.

**Catch sites of a failed call.**
- These routes end in `startFailureRefusal` (`lib/mcp/eureka-tool-contract.cjs:237`): `eureka-capability-run.cjs:325`, `eureka-graph-analyze.cjs:60` and `:211`, `eureka-capability-jobs.cjs:324` and `:734`, `eureka-pair-screen.cjs:385`. One check at the top of that function covers them all. Each catch checks a cancel and a timeout first; keep that order.
- `eureka-capability-jobs.cjs:317` returns `unknownPairStart(args)` before that function. It needs its own line.
- Calls about a job that already runs (status, result, cancel, forget, and the poll loops) have their own answers, for example `engine_status_error`. Do not change them. A job was started there, so "Nothing was started" would be false.
- `eureka-graph-discovery-signals.cjs:69-83` maps reasons to fixed sentences. An unknown reason becomes `engine_failed`, so the new reason needs an entry. All other graph tools return the engine answer as it is.

**Do not use `typedRefusal` for the new answer.** It adds a repair command, an engine state and the tail "The default /mos:eureka run needs no engine."

**The cut helper.** `safeSliceEnd(text, end)` is at `lib/core/session-context-envelope.cjs:211` and is not exported. All 3 core files are already reached by a hook (walker of `tests/test-369-hook-require-graph.cjs`: 53 roots, 471 files). A new file with no require adds one small file read. `room-path-containment.cjs` loads only node:fs, node:path and node:crypto today, so it must not load the envelope module.

**Test names.** `tests/run-all-374.sh` finds `tests/test-374-*` by glob, checks each file for the two forbidden dashes, and is a hard leg of `tests/run-all-366.sh:180`. The new tests use the prefix `test-374-bkw-`, so they ride the release gate with no runner edit.

**Results before this task** (compare with these, not with "all green"):

| Command | Result at 3da4fa24f |
|---|---|
| `node lib/core/navigation/engine-projection.test.cjs` | exit 0 |
| tests: 400.4-eureka-excerpt, 374-caps, 354-room-symlink-containment, 374-engine-busy, 374-pair-screen-approval, eureka-capability-run, eureka-373-02-error-scrub, eureka-graph-discovery-signals, 261118-vbv-eureka-deadline-sites, 369-hook-require-graph, k1u-session-start-envelope, 380-gate-wiring, 234-dist-bundle | exit 0 each |
| `node tests/test-402-session-start-cap.cjs` | 10 passed, 1 failed: S14 (compares a test file with an old base) |
| `bash tests/run-all-374.sh` | PASS=21 FAIL=0 SKIPPED=1 |
| `bash tests/run-all-387.sh` | PASS=12 FAIL=1 SKIPPED=1; red: 387-eureka-installed-layout leg I1 (78 tools, 76 expected) |
| `bash tests/run-all-400.4.sh` (needs more than 5 minutes) | PASSED=99 FAILED=8 KNOWN=5; red: 400.4-one-voice, 399-problem-axes, 400-3-legacy-cascade-steps, 400-cause-effect-axis, 400-job-sentence-lib, 400-job-sentences, 400-review-lists, run-all-400.sh |
| `node scripts/build-connector-registry.cjs --check`, `node scripts/check-render-coverage.cjs` | OK, 0 gap |
| `bash tests/run-all-366.sh` | not run, UNVERIFIED |

`tests/fixtures/400.4/baseline-b0b71ecc5.txt` is a list of test files with PASS or FAIL. It holds no text hash, so a changed cut cannot change it. Do not edit it.
</context>

<rules>
- Write the test first. Run it and see the named legs fail. Then write the code. Record the failing output in the SUMMARY.
- One commit for each part, with the tests and the code together. Message form: `fix(261224-bkw): ...`. Stage only the files of that task by name. The working tree holds untracked files of other sessions; do not stage them.
- Hooks and MCP server files stay `.cjs`. Add no dependency.
- No em dash and no en dash in any file. No real person name. No path or internal detail of the private engine repository in a shipped file or test. Use generic words: "a reply that cannot be read", "half of a surrogate pair".
- Write an emoji in a test as `'\u{1F600}'`, not as a literal character.
- The only new sentence for a person is: The request could not be read. Nothing was started.
- Do not change a tool name, a tool description or an input schema. `tests/test-374-engine-busy.cjs` B9 and `tests/test-374-descriptions.cjs` pin them.
</rules>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1 (Part A): cut text at whole characters</name>
  <files>tests/test-374-bkw-whole-characters.cjs, lib/core/safe-slice.cjs, lib/core/session-context-envelope.cjs, lib/core/navigation/engine-projection.cjs, lib/core/room-path-containment.cjs</files>
  <behavior>
    Use an in-memory node:sqlite database with the nodes and edges tables (see tests/test-400.4-eureka-excerpt.cjs, makeDb) and a temp room folder. The emoji is U+1F600.
    - A1: a text property of 4,095 letters, the emoji and a tail gives 4,095 letters. text_truncated is true. text_sha256 is still the hash of the full text.
    - A2: an injected reader that returns 3,999 letters, the emoji and a tail gives 3,999 letters. text_truncated is true. text_sha256 is the hash of those 3,999 letters.
    - A3: the edge fields transform (limit 1000), created_at (128), evidence (2000) and quarantine_source (200), each with the emoji across the limit, give limit minus 1 letters.
    - A4: readContainedTextExcerpt with maxChars 4000 on a file with the emoji across the limit gives 3,999 letters and truncated true.
    - A5: for A1 to A4, every returned string is well formed (String.prototype.isWellFormed), and the JSON of the snapshot holds no escaped half pair (no match for a backslash, u, d, then 8 to f).
    - A6: a cut that does not touch a pair gives the same string as a plain slice: plain letters over the limit, an emoji that ends exactly at the limit, and a text of exactly the limit.
    - A7: a property that already holds half of a pair (written through JSON.stringify) comes out with U+FFFD in its place, for text, title, an attribute and an edge field. text_sha256 equals the hash of the original string (Node hashes both forms to the same bytes; checked).
    - A8: safeSliceEnd and safeSlice direct cases: end 0, end above the length, an empty text. The envelope module loads safe-slice.cjs and has no safeSliceEnd function of its own (source check).
    Legs A1 to A5, A7 and A8 fail before the code. A6 cases on the projection pass before and after.
  </behavior>
  <action>
    Create lib/core/safe-slice.cjs with no require at all. Move safeSliceEnd(text, end) there unchanged, with its comment. Add safeSlice(text, max), which returns the text from 0 to safeSliceEnd(text, max). Export both. In the header, state the Canon Part 7 reason: the helper already existed as a private function of the session context module, and low-level modules must share it without loading that module.
    In session-context-envelope.cjs, delete the local function and require safeSliceEnd from ./safe-slice.cjs. Change the header line "Node built-ins only" so that it also names this one local file. Change nothing else there.
    In engine-projection.cjs, use safeSlice at line 68 (file excerpt), line 73 (node text) and lines 179, 180, 181 and 183 (transform, created_at, evidence, quarantine_source). Line 182 is pws_confidence, a fixed word list with no cut; leave it. Keep the truncation conditions as they are, because they compare lengths and stay correct.
    In room-path-containment.cjs, use safeSlice at line 266. Line 263 removes one replacement character after a byte cut; leave it.
    Half of a pair that is already in a stored property: this is one line, so it is in scope. In parseProperties of engine-projection.cjs, give JSON.parse a reviver that returns value.toWellFormed() for a string and the value itself for any other type. It covers node and edge properties in one place. Text read from a file cannot hold half of a pair, because the UTF-8 decoder never makes one.
    Do not change the 3 other inline copies of this check (cutNoteText in lib/mcp/eureka-pair-screen.cjs, lib/core/radar/changelog-slice.cjs, lib/core/room-render-analyze.cjs). They are correct today.
    Commit: fix(261224-bkw): cut Eureka text at whole characters
  </action>
  <verify>
    <automated>node tests/test-374-bkw-whole-characters.cjs && node lib/core/navigation/engine-projection.test.cjs && node tests/test-400.4-eureka-excerpt.cjs && node tests/test-374-caps.cjs && node tests/test-354-room-symlink-containment.cjs && node tests/test-eureka-graph-projection.cjs && node tests/test-k1u-session-start-envelope.cjs && node tests/test-369-hook-require-graph.cjs && node tests/test-400.4-hook-budget.cjs</automated>
    Also run `node tests/test-402-session-start-cap.cjs`. Expected: 10 passed, 1 failed, only S14 (the same as before).
  </verify>
  <done>All legs A1 to A8 pass. No cut on the path from the room to the engine leaves half of a pair. The helper has one home.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2 (Part B): one true sentence for a request that the engine could not read</name>
  <files>tests/test-374-bkw-unreadable-request.cjs, tests/test-374-pair-screen-approval.cjs, lib/mcp/eureka-tool-contract.cjs, lib/mcp/tools/eureka-capability-jobs.cjs, lib/mcp/tools/eureka-graph-discovery-signals.cjs</files>
  <behavior>
    Use an in-process fake transport and fake client (see makeWorld in tests/test-374-engine-busy.cjs and tests/test-261118-vbv-eureka-deadline-sites.cjs). The rejected error is a ProtocolError of the client package. Run each leg for -32700 and for -32600.
    - U1: callEurekaCapability, callEurekaWorkflow, callEurekaOpportunityScout, startCapability for a generic job, and planPairScreen on its plan call each return exactly { ok: false, reason: 'engine_request_unreadable', message: 'The request could not be read. Nothing was started.' }.
    - U2: in each case of U1 the rejected tool was called 1 time, no other call followed, and the client was closed.
    - U3: a rejected connect gives the same answer.
    - U4: the tool answer built by response() holds the sentence in its text part. It does not hold "The engine did not start.", "/mos:eureka", a fix, a cause or an engine_state.
    - U5: runDiscoverySignal gives the same reason and the same sentence.
    - U6: the limits. Codes -32603 and -32602 and a plain Error keep reason engine_unavailable with cause engine_start_failed. A request timeout keeps engine_timeout. A -32600 on the status call of a held job keeps engine_status_error, and its text does not hold "Nothing was started".
    - U7: the real client with a small child script written to a temp folder. An error reply with the id of the call rejects that call with the code. An error reply with id null does not settle the call, and the later true reply does.
    - U8: source check. No file lib/mcp/eureka-*.cjs or lib/mcp/tools/eureka-*.cjs uses listTools or toolDefinition.
    New legs in tests/test-374-pair-screen-approval.cjs, through its onStart hook:
    - U9: an approved start that is rejected with one of the 2 codes gives chain_result with reason engine_request_unreadable, status refused, executed false and the exact sentence. The start route was called 1 time. A second answer to the same gate is a replay and makes no second call.
    - U10: an approved start that is rejected with -32603, with -32001, with the string code CONNECTION_CLOSED or with no code still gives start_unknown with executed null.
    Put the text marker of that test file in the error message, so its disclosure check covers the new path. U6, U7, U8 and U10 pass before and after. The others fail before.
  </behavior>
  <action>
    In eureka-tool-contract.cjs, import ProtocolErrorCode beside SdkErrorCode, with the numeric values as the fallback (the same form as SDK_REQUEST_TIMEOUT_CODE). Add 3 exports: REQUEST_UNREADABLE_MESSAGE (the fixed sentence), isUnreadableRequest(error) (true only for an error object whose code is one of the 2 numbers), and requestUnreadableRefusal() (exactly ok, reason and message; build it like engineTimeoutRefusal, not with typedRefusal).
    Make isUnreadableRequest(error) the first check in startFailureRefusal, before the text classifier. Do not add engine_start_line to this answer. Do not change the resolver file: its causes are engine states, and this is not an engine state.
    In eureka-capability-jobs.cjs line 317, return requestUnreadableRefusal() when the pair start was dispatched and isUnreadableRequest(error) is true. In every other case return unknownPairStart(args) as today. Do not change line 279: a start reply with isError stays start_unknown.
    Put the reasoning in the comment there: the client rejects a call with a reply's code only when the reply has the id of that call, so the engine refused this request before any start; a reply with no usable id never reaches this catch; every other error leaves the start unknown. Also name the one client-made -32600 and say that these clients never read the tool list.
    In eureka-graph-discovery-signals.cjs, add engine_request_unreadable to ENGINE_CALL_FAILURES with the imported constant, so the sentence has one source.
    Do not send the request again on any path.
    Commit: fix(261224-bkw): say that the request could not be read when the engine says so
  </action>
  <verify>
    <automated>node tests/test-374-bkw-unreadable-request.cjs && node tests/test-374-pair-screen-approval.cjs && node tests/test-374-engine-busy.cjs && node tests/test-261118-vbv-eureka-deadline-sites.cjs && node tests/test-387-eureka-engine-states.cjs && node tests/test-387-eureka-route-needs.cjs && node tests/test-eureka-373-02-error-scrub.cjs && node tests/test-eureka-graph-discovery-signals.cjs && node tests/test-eureka-capability-run.cjs</automated>
  </verify>
  <done>Both codes give the fixed sentence on every one-shot route and on a start. No route sends twice. Every other start failure of the pair screen stays start_unknown.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 3 (Part C): keep the job session after a reply that cannot be read</name>
  <files>tests/test-374-bkw-kept-session.cjs, lib/mcp/tools/eureka-capability-jobs.cjs</files>
  <behavior>
    Start a generic job through startCapability, then call the handlers that the module put on the client. The job is held when jobs.sessions has its id.
    - K1: onerror with a plain Error, with an error that has no code, and with a client error that has a string code such as REQUEST_TIMEOUT: the job is still held, the client was not closed, and the next jobStatus answers ok.
    - K2: onclose: the job is no longer held, and the client was closed 1 time. A second onclose does nothing.
    - K3: K1 and then onclose on the same session: the job is dropped.
    - K4: onerror with code EPIPE, ECONNRESET, ERR_STREAM_DESTROYED or ERR_STREAM_WRITE_AFTER_END: the job is dropped.
    - K5: after K1 the busy guard still answers engine_busy, so no second engine child can end the running job.
    - K6: a real child. Use the fake engine fixture through a launcher script (see prepareEngine in tests/test-396-eureka-deadline.cjs) that writes one line with id null and error code -32700 to its output when a control file appears. Start opportunity.synthesize_discovery_signals, make the control file, wait until the launcher removes it, then wait 200 ms. The job is still held, jobStatus answers ok, and observed.jsonl has 1 start row.
    - K7: the same child is then ended by its process id (session.client.transport.pid). The job is dropped within 5 seconds.
    On win32 print "skip - " for K6 and K7, because the fixture is an executable script. Close every session and child in a finally block.
    K1, K3, K5 and K6 fail before the code. In K3 the early drop is the failure: assert that the job is held between the 2 calls.
  </behavior>
  <action>
    In attachEviction, keep evict and onclose = evict. Replace onerror = evict with a handler that calls evict only when the error has a string code in a frozen set DEAD_PIPE_CODES: EPIPE, ECONNRESET, ERR_STREAM_DESTROYED, ERR_STREAM_WRITE_AFTER_END.
    Replace the comment above the function. State: a reply that the client cannot match or parse calls onerror while the engine still runs, so it must not end the job; a process that ends calls onclose; a write to a dead pipe calls onerror with a Node code and may never call onclose, so that case still evicts.
    Add no log line and no counter. The module has no such convention.
    Known effect, to record in the SUMMARY: a call that waits while such a reply arrives now waits for its own answer or its deadline. Before, the eviction ended it at once, together with the job.
    Commit: fix(261224-bkw): keep a running Eureka job after a reply that cannot be read
  </action>
  <verify>
    <automated>node tests/test-374-bkw-kept-session.cjs && node tests/test-374-engine-busy.cjs && node tests/test-374-recovery.cjs && node tests/test-374-forget.cjs && node tests/test-374-job-owner.cjs && node tests/test-261118-vbv-eureka-deadline-sites.cjs && node tests/test-eureka-capability-run.cjs</automated>
  </verify>
  <done>One unreadable reply no longer ends a job. An ended process and a dead pipe still free the session.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 4 (Part D): show the sentence of a refusal, not its JSON</name>
  <files>tests/test-374-bkw-refusal-message.cjs, lib/mcp/eureka-tool-contract.cjs, lib/mcp/tools/eureka-capability-run.cjs, lib/mcp/tools/eureka-graph-analyze.cjs</files>
  <behavior>
    Run each leg through decodeResponse and through callEurekaWorkflow with a fake client.
    - R1: isError with a content text only gives the same result as today: reason engine_rejected_request and that text. With no content it gives the fallback message.
    - R2: isError with structuredContent { status: 'refused', code: 'run_failed', message: 'The requested operation failed.', details: {} } and a content text that holds its JSON gives exactly { ok: false, reason: 'engine_rejected_request', message: 'The requested operation failed.' }.
    - R3: a known typed need still returns the typed answer: once with the need in the content text (use a text from tests/test-387-eureka-route-needs.cjs), and once with the need only in structuredContent.message and an empty content list.
    - R4: a message of 499 letters, the emoji and a tail is cut to at most 500 characters and is well formed. Control characters become spaces.
    - R5: structuredContent with another status, an empty message, a message that is not a string, or an array gives today's text.
    - R6: status refused WITHOUT isError is unchanged: ok true with the structured result. The pair screen reads that shape.
    R2, the second case of R3 and R4 fail before the code. The others pass before and after.
  </behavior>
  <action>
    decodeEurekaResponse in eureka-graph-analyze.cjs (line 66) is a second copy of the same isError branch, and the graph tools use it. Fix both with one helper.
    In eureka-tool-contract.cjs add and export engineRejection(response, fallbackMessage). It joins the content texts as today. It reads structuredContent only when that is a plain object with status refused and a string message that is not blank. Order: first refusalFromEngineText on the content text, then refusalFromEngineText on the structured message, then the structured message, then the content text, then the fallback. The typed answer stays first, because Phase 387 plan 11 gives a known need its fixed sentence and its fix.
    Clean the structured message only: replace control characters with a space, trim it, and cut it with safeSlice (Task 1) at a named limit of 500 characters. The content text path stays byte-identical to today.
    Let decodeResponse and decodeEurekaResponse return engineRejection(...) when isError is true. Remove the refusalFromEngineText import from a file that no longer uses it. Change nothing below the isError branch. The two routes that replace engine text with fixed text (the pair-screen plan and the 5 discovery signals) keep doing so.
    Commit: fix(261224-bkw): show the sentence of a Eureka refusal instead of its JSON
  </action>
  <verify>
    <automated>node tests/test-374-bkw-refusal-message.cjs && node tests/test-387-eureka-route-needs.cjs && node tests/test-eureka-373-02-error-scrub.cjs && node tests/test-eureka-capability-run.cjs && node tests/test-374-pair-screen-approval.cjs && node tests/test-374-routes.cjs && node tests/test-eureka-mcp-tools.cjs</automated>
  </verify>
  <done>A refusal with its own sentence shows that sentence in both decoders. Typed needs and plain text refusals answer as before.</done>
</task>

<task type="auto">
  <name>Task 5: documents and the full gate run</name>
  <files>docs/integrations/mindrian-eureka-engine.md, CHANGELOG.md, .planning/STATE.md</files>
  <action>
    In the engine guide, below the table under "Answers." (line 100 to 109), add one short paragraph: when the engine reports that it could not read a request, the answer has reason engine_request_unreadable and the message "The request could not be read. Nothing was started." It has no engine state and no fix, because the engine runs and there is nothing to repair. Say that a pair-screen start with any other failure stays start_unknown.
    In CHANGELOG.md, under the existing heading "## [Unreleased] -- v2.0.0-beta.124 (in progress)", add "### Fixed" with 4 plain entries in the style of the beta.123 section: (1) a long note that is cut inside an emoji no longer makes a Eureka request unreadable; (2) when Eureka cannot read a request, MindrianOS says so and no longer says that the engine did not start; (3) one unreadable reply no longer ends a running Eureka job; (4) a refusal from Eureka shows its sentence and not raw data. Change no version and no released section.
    In .planning/STATE.md, add one row at the top of "Quick Tasks Completed" with the 4 commit ids, the test results and "not released".
    Then run the gates in the verification section. If tests/test-234-dist-bundle.cjs fails, run node scripts/build-dist-bundles.cjs and commit the bundles in a separate commit: chore(261224-bkw): rebuild the dist bundles.
    Write the SUMMARY. Add the planning files with git add -f. Commit: docs(261224-bkw): engine guide, changelog lines, state row, plan and summary
  </action>
  <verify>
    <automated>node tests/test-387-eureka-docs-wording.cjs && node tests/test-387-eureka-engine-states.cjs && node tests/test-380-gate-wiring.cjs && node tests/test-234-dist-bundle.cjs && node scripts/build-connector-registry.cjs --check && node scripts/check-render-coverage.cjs && node scripts/check-tool-honesty.cjs --check && bash tests/run-all-374.sh</automated>
  </verify>
  <done>The documents match the behaviour. Every suite has the result of the "before" table or a better one, and the 4 new test files pass inside run-all-374.sh.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|---|---|
| room text to engine child | Note text goes to a local process. No network and no Brain call. |
| engine child to plugin answer | Engine text and codes decide what the person is told. |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|---|---|---|---|---|
| T-bkw-01 | Repudiation | launchJob, pair-screen start | mitigate | "Nothing was started" only for the 2 codes on a rejected call; U10 pins start_unknown for all other failures; U8 pins the client-made -32600 exception |
| T-bkw-02 | Denial of service | attachEviction | mitigate | A dead pipe and an ended process still free the session (K2, K4, K7); the 30-minute lifetime stays |
| T-bkw-03 | Tampering | busy guard | mitigate | The held job keeps the guard on after an unreadable reply (K5) |
| T-bkw-04 | Information disclosure | engineRejection | mitigate | Only the message field is read, never code or details; control characters removed; 500 characters at most |
| T-bkw-05 | Information disclosure | requestUnreadableRefusal | mitigate | Fixed sentence only; the text of the error never enters the answer (marker check in U9) |
| T-bkw-SC | Tampering | npm installs | accept | No package is installed or changed |
</threat_model>

<out_of_scope>
- The engine repository and its reply behaviour.
- The answers of status, result, cancel and forget calls for these 2 codes (a job was already started there).
- Half of a surrogate pair in a node id, an edge type or the person's own request object. Task 1 covers stored properties and file text only.
- A shorter deadline for the status call of a held job.
- The red legs that are listed in the "before" table.
</out_of_scope>

<source_audit>
| Source item | Where |
|---|---|
| Part A: cuts at lines 68, 73, 179 to 183 and 266, the helper location, hook cost, a half pair already in the source | Task 1 |
| Part B: the two codes, the fixed sentence, no repair command, no resend, start_unknown stays | Task 2 |
| Part C: onerror rule, onclose rule, the list of onerror events, a real child leg | Task 3 and the context table |
| Part D: structured refusal message, typed need first, bound | Task 4 |
| Gates, dist bundles, Unreleased line, STATE row, planning files | Task 5 |
</source_audit>

<verification>
After the last code commit. Run the long suites in the background, one at a time, with the output in a file outside the repository. Read only the summary lines.
1. `bash tests/run-all-374.sh`. Expected: PASS=25 FAIL=0 SKIPPED=1 (21 before, plus the 4 new files).
2. `bash tests/run-all-387.sh`. Expected: only the installed-layout leg I1 is red, as before.
3. `bash tests/run-all-400.4.sh`. Expected: no red file that is not in the "before" table.
4. `bash tests/run-all-366.sh`. It has no "before" result. For each red leg, run that leg in a detached worktree of 3da4fa24f outside the repository, with node_modules linked. A leg that is red there is not from this task; name it in the SUMMARY.
5. `git diff --name-only 3da4fa24f HEAD`. Expected: only files_modified, this quick folder, and bundles if they were rebuilt. Name a commit of another session in the SUMMARY.
6. Search the added lines for an em dash, an en dash, a home path and a person name. Expected: none.
</verification>

<success_criteria>
- The 6 truths in must_haves hold, each with a test leg.
- Each suite in the "before" table has the same result or a better one.
- 4 code commits (one per part) and 1 documents commit are on main. Nothing was pushed or released.
</success_criteria>

<output>
Create `.planning/quick/261224-bkw-eureka-client-hardening-whole-character-/261224-bkw-SUMMARY.md`. Record: the failing output of each new test before its code, the before and after table, the known effect of Task 3, and each UNVERIFIED item.
</output>
