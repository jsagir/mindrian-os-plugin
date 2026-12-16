---
phase: 412
kind: EGM Elephant design (final revision before /gsd-plan-phase)
date: 2026-12-15 (all times UTC)
reads: 412-CONTEXT.md (OR-412-1..7 with the OR-412-3 clarification, D-01 revised, D-02..09), 412-RESEARCH.md (facts, file:line), 412-THEO-DIGEST.md, 412-THEO-LANE-READINESS.md, 412-THEO-LANE-BUILD.md, 412-SYNC.md, egm-review/*_report.md (Resolution sections of stages 5 to 9)
canon_parts: 8, 9, 11, 12
status: r7, final (stage 5 to 9 resolutions and the stage 9 final resolution applied)
---

# 412 Design: use the re-ordered Theo and activate the entry 45 job key

Each fact in this design carries a file and line in place, or a pointer to 412-RESEARCH.md (R-numbers and section numbers refer to that file), or a 412-SYNC.md or 412-THEO-LANE-BUILD.md pointer. A statement without a source is a design decision, not a fact. Plugin line numbers were re-read at plugin commit f6db39e3e.
Plugin paths are relative to /home/jsagi/dev/MindrianOS-Plugin. Theo paths are relative to /home/jsagi/Theo. "Theo C/" means Theo src/mcp/content/.

**Delivery split.** Phase 412 activates entry 45 (the job route) end to end. The words leg (entry 48) ships inert, with its canon text marked pending counsel. The two activations are separate owner decisions.

## 0. Read this first

### 0.1 Glossary

| Term | Meaning |
|---|---|
| PWS | Problems Worth Solving, the method the plugin teaches. |
| Larry | The plugin's teaching persona in chat. Larry says Theo's material to the person. |
| Theo | The remote method server (theo-mcp.onrender.com). It holds the PWS method graph and answers MCP tool calls. Also called "the Brain". |
| Aura | The hosted Neo4j database Theo reads. A Theo subprocessor. |
| Render | The host that runs Theo. It keeps request logs and deploys Theo builds. |
| Theo lane | The Theo-side work of this phase, done by Codex in ~/Theo. |
| Plugin lane | The plugin work of this phase, done by Claude in this repo. |
| Part 8 | Canon Part 8, the graph boundary: room data never goes to Theo (docs/MINDRIAN-CANON.md:264-324). |
| Canon, Appendix D | docs/MINDRIAN-CANON.md, the plugin constitution. Appendix D lists numbered dated rulings ("entries"). |
| Entry 45 | Appendix D entry 45 (MINDRIAN-CANON.md:884): a counsel-approved channel to send closed job handles to Theo. Not in force until its conditions are met. |
| Entry 48 | The new Appendix D entry this phase writes for the need-text channel. Not in force until counsel rules. |
| Counsel | The outside lawyer who approved entry 45 with conditions on 2026-12-02. |
| Guard | lib/core/part8-egress-guard.cjs. It gives every outbound Theo call a verdict: allow, block or ambiguous. |
| Wire | The network request to Theo. "On the wire" means in the request Theo receives. |
| Hook | scripts/part8-egress-guard-hook.cjs. It runs the guard on every MCP tool call the model makes to a Theo-shaped tool, before the tool runs. A "hook scope" is one such tool name family (the plugin shim, `mcp__theo__*`, the claude.ai Theo connectors). |
| Shim | The plugin's own `mindrian-brain` MCP server. Code: scripts/mindrian-brain-mcp-client.cjs; bin/mindrian-brain-mcp-client.cjs:8 only loads it. |
| callTool | lib/core/brain-client.cjs:452 `callTool(name, args, opts)`, the one plugin function that sends a Theo request. |
| Dispatch | One callTool invocation. It can make more than one HTTP attempt (retries, brain-client.cjs:607-721). |
| Request snapshot | The frozen, serialized `arguments` of one dispatch (5.2). The guard decides it, and the same bytes are sent. |
| theoVerdict | The guard function that decides a free-text string. It answers allow or block, never ambiguous (part8-egress-guard.cjs:2324). |
| Sprout | A short keyword query that the guard allows. A sentence that reads as a room claim is not a sprout. |
| token_class | The guard's closed label for why a string was blocked (5.1). |
| Reserved keys | `nest`, `need_text`, `job` and `packet_version`. The guard decides them before any existing allow (5.1, step R). |
| Step 0c | The guard step that strips brain_ask `method_view` on the shim scope before the scan (part8-egress-guard.cjs:2584-2596). |
| method_view | A shim brain_ask argument that reads one recipe or method locally. It never goes on the wire. |
| Nest | One section folder of a room with a declared job. |
| Nest block | Theo's optional three-handle object named `nest` on a ranked read (4.1). |
| Active nest section | The section the person is working in now (the `section` argument or the session focus). It stays local. |
| Job | One of 20 closed user-job ids, for example `prepare-pitch`. |
| Serve a job | Theo marks a method or command `job_fit: serves_job` when a stored command or a ruled job statement links it to the job (Theo C/job-fit.ts:440-451). |
| Chapter | A PWS book chapter node in Theo. find_frameworks_for_problem_type returns chapters. |
| Pin | data/theo-method-pin.json: the local copy of Theo's closed lists, written only by scripts/refresh-framework-names.cjs. |
| Shape packet | The closed-vocabulary problem shape (problem type, stage, role, domain tag, constraint categories) that the 2026-11-08 owner ruling allows beside a generic question (lib/core/brain-shape-packet.cjs:354). |
| Ranked reads | recommend_chain and commands_for_problem_type: the two Theo reads that put job-serving rows first when they get a nest block. |
| Words-leg tools | brain_ask, find_bottlenecks, find_whitespace and persona_card: the four Theo tools that take the person's need text when the words leg is on (OR-412-3). |
| Eligible room | A room that may send a nest block or a need text: bound, with a readable STATE.md frontmatter, and not in the medicine domain (5.2, clinical predicate). |
| not_derivable | The job-match basis Theo returns on find_frameworks_for_problem_type: a chapter has no job, so the order does not change. |
| FeyMinto | The plugin's per-nest face (lib/core/feyminto/). It asks Theo four reads per nest and shows what Theo said. |
| Tag lead | A Theo search row with `matched_via: anchor_text`: a method found from its tags. A lead, never a method the person named. |
| anchor_fulltext | Theo brain_ask `search_mode` when tag search ran. |
| by_step | Theo's per-step job-fit facts on a scoped recommend_chain answer. |
| TIER_WORDS | The plain source phrases in lib/core/theo-additive-keys.cjs:43-48. |
| Attestation | The theo_health field `nest_no_forwarding {attested, test, build_sha}` (Theo src/mcp/health.ts:561-567). `attested` is true only on a clean build whose recorded audit passed (D-09: the audit covers nest values). |
| Positive control | In the Theo audit, a synthetic brain_ask question marker that MUST reach the database driver. It proves the recorder sees outbound values (D-09). |
| Negative control | In the Theo audit, a marker that must NOT reach the driver: the nest values, and the find_bottlenecks and find_whitespace question text, which stay in Theo. |
| Verified destination | The plugin's check, inside callTool, that the Theo it is about to call is the hosted origin, a clean build and attested (5.2). |
| Admission | Theo's own per-request check (T12): a nest-taking read refuses a nest block unless the serving build is attested. |
| Activation commit | The plugin commit that turns a bit on after its gate is met. For `words_leg` it also ships the model-facing parts of the leg (5.11). |
| Doctor | scripts/doctor.cjs and its modules in lib/core/doctor/, the plugin health check. |
| Goldfish | A fresh reviewer agent with no conversation context (EGM method). |
| RELEASE-DONE | The message from the Theo release session (jsagi-e5) that freed Theo pushes (412-SYNC.md:20-21). |

### 0.2 Live state (2026-12-15)

- Hosted Theo is build 7e28c4ad5f14f1ba16118588abece1d4f1bcb858 with THEO_ANCHOR_SEARCH=1 and hybrid search unset; brain_ask answers `anchor_fulltext` live (412-SYNC.md:22). vocabulary_sha256 (11a19102...) and nest_contract are unchanged by Theo Phase 58 (412-SYNC.md:23). The pin is still stale (R8).
- jsagi-e5 reports brain_ask question calls about 180 ms slower at p50 with tag search on (412-SYNC.md:24; a Theo Phase 58 measurement). 412 adds no brain_ask call on the suggest_next path. It adds one capped theo_health read there, cached 60 seconds (5.2).
- Theo local main is 4a22a2c9, 16 commits ahead of origin 7e28c4ad, not pushed (RESEARCH section 16.2). It holds T1 to T5 (f06b07e6..f2a3c046) and three CI fixes of round 3 (6da942fe, 562854e4, 4a22a2c9). On a clean build of f2a3c046 `nest_no_forwarding.attested` is true; typecheck clean; unit 4,579 pass, 0 fail (Codex report; not re-run here).
- Render deploys theo-mcp on every commit to main and does not wait for CI (autoDeploy=yes, trigger commit; 412-THEO-LANE-BUILD.md "Verification and deployment"). A push of Theo main deploys at once. T7 (8) fixes the order: branch, green CI, the owner flips Render, then main.
- 7e28c4ad has no attestation and its ranked reads still send job values to Aura (412-THEO-LANE-READINESS.md "Nest flow"). The verified-destination check refuses it (JOBK-27).

### 0.3 The locked rulings, one line each

Owner rulings (locked):
- OR-412-1 Tag leads: a tag-search row is a lead, never a named method and never a claims target; project its anchor_kind and anchor_status; read candidates.fulltext; set tag_miss.
- OR-412-2 Job by relevance: per call, the job comes from the chat turn, else the active nest, else the room goal, else none (unscoped, today's bytes); the source stays local.
- OR-412-3 Words: the person's need text goes to Theo too, through a new canon entry and a counsel brief, behind its own off switch until counsel answers; the rest of 412 ships without it. The free-text `question` of find_bottlenecks, find_whitespace and persona_card belongs to the same leg.
- OR-412-3 clarification (owner card 2026-12-15, "Fix Theo too"): Theo must actually use the question on find_bottlenecks and find_whitespace, and persona_card must work without a person's name; this is Theo lane work in 412.
- OR-412-4 Route: reuse Theo's existing nest reads; amend entry 45 to name them and the section_kind and request_id handles; the owner signs.
- OR-412-5 Live at the end: the last gate turns the route on after the owner signs an evidence pack (no retention, no forwarding, logs written down, guard tests, boundary scan, clinical route off, one live scoped answer).
- OR-412-6 Codex: Codex builds the Theo lane and reviews every gate as Goldfish and owner proxy.
- OR-412-7 Newer layer: claims, biases, recipes and job-fit reach Larry with their evidence (source, holder, conditions), never a score, rank or count.

CTO decisions (recorded):
- D-01 (revised 2026-12-15): section_kind comes from job_id alone: the first pinned Theo canon section whose primary job is the job, else `strategy`; the active nest section never goes on the wire.
- D-02: the closed lists (12 section kinds, 20 jobs, canon sha) come from Theo `nest_contract` through the pin; the guard checks against the pin; add a guard row for nest_contract.
- D-03: the nest block is a typed sub-object with three closed proofs; any extra key blocks; the free-text walk does not change; the words leg gets its own typed row, off by default.
- D-04: re-pin by the refresh script, never by hand; the doctor WARNs on vocabulary and canon sha drift.
- D-05: the intake flows ask for the `file-a-source` recipe by flow, not by job match; empty step frameworks mean "practice, no method named".
- D-06: Larry's words come from Theo's job-fit marks, anchor_kind and anchor_status, with the three statement source tags; recipes speak Theo's lines word for word.
- D-07: do not assume hosted tag search is on; the final gate checks one live anchor_fulltext answer.
- D-08: a non-English need becomes a short English methodology question before the Theo call, on the same guard path.
- D-09: the theo_health attestation covers nest values (entry 45) only; question text is the words leg, known to reach Aura, disclosed to counsel (entry 48) and off; in the audit the brain_ask question marker is a positive control.
Also recorded: the CTO call of 2026-12-15 (jsagi-04): Theo must not forward job_id or its label to Aura; and the stage 5 to 9 review resolutions, applied in this r6.

## 1. Plain picture

Theo can sort its shelf by the job the person is doing. Today the plugin never says the job.
After 412 the plugin can say the job as one nest block: a job id, a section kind that follows from the job id, and a random request id. callTool builds the block itself, at the moment it sends, and only for the two ranked reads.
callTool sends the block only from an eligible room, only to the hosted Theo, and only on a clean build that attests it never forwards these values; Theo also checks its own attestation on each request. It sends nothing new until the owner signs the evidence pack.
Once Theo lane task T1 is deployed, Theo keeps the job in process memory (RAM, for one request) to put serving methods first and, as its audit records, does not hand it to its database driver. Larry then says why a method is first, in plain words, with no score.
Under this design a request carries the nest block or the shape packet, never both.
The person's own words (the words leg) are built and tested for the four words-leg tools. The model sees nothing of the leg until a separate activation commit, which waits for counsel.

## 2. Goals and Non-Goals

Goals:
- G1. The person's job reaches Theo's two ranked reads as closed handles, and Theo's job-first order reaches Larry as plain words.
- G2. Tag-search rows, claims, biases, recipes and job-fit reach Larry as sourced lines, never scores or named methods.
- G3. The pin matches live Theo, including nest_contract and the persona enums.
- G4. The words leg is built and tested on four Theo tools (brain_ask, find_bottlenecks, find_whitespace, persona_card without a name), off until counsel, with Theo using the question (OR-412-3 clarification).
- G5. The owner can sign the entry 45 activation on release-bound evidence.

Non-Goals:
- No second resolver or ranker of methods. Theo's order is the order.
- No new reach, no new Theo route, no new Theo tool.
- No Theo canon ingest and no fix of the personas drift (O1).
- No model-facing words-leg surface before the words_leg activation commit.
- No new run-time log file (suggest_next keeps "no write of any kind", sensors.cjs:538).
- No change to the return value of callTool for any caller (5.2, onScope).
- Deferred: Theo meaning search only on a tag miss (Theo gate); the 30-question blind test of tag-search recall (Theo); alternative B of the counsel brief (Theo lane note only).

## 3. Design rules

1. One order: Theo's. The job-key picker (5.3) picks a job by a fixed order of sources. It never orders methods and checks no switch.
2. Closed handles only, built in one place. Only callTool mints a nest block (5.2). callTool refuses a nest block passed in by any caller, and the guard refuses a nest block on any request that is not on the wire.
3. Reserved keys are decided before every existing allow (5.1, step R). A bad or unexpected payload on a job-bearing read or a words-leg tool is BLOCKED with a fixed code, never declined to `ambiguous` (R1).
4. One guard run per request snapshot. The bytes the guard decided are the bytes sent (5.2).
5. Unscoped calls keep their exact bytes. A scoped call appends one key, `nest`, last.
6. Two committed bits in one file, both shipped as false: `job_key_channel` (entry 45) and `words_leg` (entry 48). The environment variable `MINDRIAN_PART8_FORCE_OFF` can force a bit to false. It cannot set one to true. A bit becomes true only through a commit to the plugin source that ships in a plugin release. The guard owns the one reader (5.1). callTool checks `job_key_channel` before minting, and guard step 1e checks it again on the wire.
7. Never both: a request never carries a nest block and a shape packet together. callTool drops the shape and records `shape_dropped`. A switch for the combination comes only with a counsel answer.
8. No score, rank, tier name or count reaches the person, in Larry's words or on the side panel. Theo's counts are read to choose words, then dropped.
9. The active nest section never goes on the wire (D-01). Only an eligible room sends a nest block or a need text.
10. Every plugin-authored wording string of this phase lives in lib/core/theo-additive-keys.cjs, beside TIER_WORDS, with the exact text in 5.4. Theo's own returned lines (recipe `say`, `next_move_line`) are quoted, not authored.
11. No em dash and no en dash in any file this phase writes.

## 4. Wire payloads (exact JSON)

Each block below is one exact request `arguments` object. Example values are real members of the closed lists.

### 4.1 The nest block

```json
{"section_kind":"solution-design","job_id":"design-solution","request_id":"3f2b8c1e-9a4d-4c7e-8b21-5d6f7a8b9c0d"}
```
- Exactly these three keys, in this order. Theo requires all three (Theo C/nest-scope.ts:91-99).
- `job_id`: a member of the pin field `user_job_ids` (20 ids).
- `section_kind`: derived from `job_id` alone (D-01): the first entry of the pin field `nest_contract.section_job_canon.sections` (Theo's order, Theo C/nest-contract.ts:267-279) whose `job_id` is the job; else `strategy`.
- `request_id`: `crypto.randomUUID()`, one per dispatch. All HTTP attempts of one dispatch carry the same value; two dispatches carry two values. Never stored, and never part of `handles_fingerprint`. Theo's schema requires it; Theo echoes it so a caller can match an answer to its request. It names no person and no matter (a matter is a client case or project).

### 4.2 recommend_chain

Unscoped (unchanged):
```json
{"problem_type":"IllDefined","max_steps":6}
```
Shaped (unchanged):
```json
{"problem_type":"IllDefined","max_steps":6,"shape":{"schema_version":1,"problem_type":"IllDefined","stage":"Phase1","role":"founder","domain_tag":"unknown","constraint_categories":[]}}
```
Scoped:
```json
{"problem_type":"IllDefined","max_steps":6,"nest":{"section_kind":"solution-design","job_id":"design-solution","request_id":"3f2b8c1e-9a4d-4c7e-8b21-5d6f7a8b9c0d"}}
```
A dispatch that holds both a job scope and a shape sends the scoped form (rule 7). The nest block is kept because it orders the chain; the shape on recommend_chain only adds two source labels (`problem_type_source`, `rung_source`) and a type check (Theo C/recommend-chain.ts:1164-1178 in the 2026-12-15 tree). The drop is recorded in the dispatch provenance as `shape_dropped: true` (5.2).

### 4.3 commands_for_problem_type

Unscoped (unchanged):
```json
{"problem_type":"IllDefined"}
```
Scoped:
```json
{"problem_type":"IllDefined","nest":{"section_kind":"solution-design","job_id":"design-solution","request_id":"3f2b8c1e-9a4d-4c7e-8b21-5d6f7a8b9c0d"}}
```
`limit` stays omitted, so Theo uses its default of 50 (Theo C/commands-for-problem-type.ts:143, :360).

### 4.4 find_frameworks_for_problem_type

```json
{"problem_type":"IllDefined"}
```
Unchanged. The plugin never sends a nest block on this read: Theo answers `not_derivable` there, so a nest block adds only a repeat canon check. The read stays named in the entry 45 amendment (7.1) because Theo accepts the scope on it.

### 4.5 nest_contract, theo_health and vocabulary_snapshot

All `{}`. nest_contract is read by the pin refresh (5.6). theo_health is read by the verified-destination check (5.2) and by the doctor (5.6). vocabulary_snapshot is read by the pin refresh and by the doctor (5.6).

### 4.6 Words leg (built, off)

When `words_leg` is true, the words-leg tools send exactly these shapes. No `shape`, no `need_text` key, no other key. The mark `need_text` lives only in local call options.
brain_ask:
```json
{"question":"I need to show investors the market is real"}
```
find_bottlenecks and find_whitespace (`limit` optional, 1 to 50: Theo C/find-bottlenecks.ts:380-388, C/find-whitespace.ts:425-433):
```json
{"question":"I need to show investors the market is real","limit":10}
```
persona_card (`archetype` and `mission` optional; no `name` and no `surname`; `name` is optional on Theo since 74c47fd7, Theo C/persona-card.ts:109-115; values from PERSONA_HATS and PERSONA_ARCHETYPES, C/persona-card.ts:55, :58):
```json
{"hat":"white","archetype":"Founder","question":"I need to show investors the market is real","mission":"Test whether the market is real"}
```
While `words_leg` is false, any request that carries a words-leg text field on find_bottlenecks, find_whitespace or persona_card, or a marked brain_ask question, is refused by the guard before any request (zero outbound requests).

### 4.7 The whole request envelope (for counsel)

Every Theo request is an HTTPS POST to `https://theo-mcp.onrender.com/mcp` (brain-client.cjs:41, :619-631) with:
- headers `Content-Type: application/json`, `Accept: application/json, text/event-stream`, and `x-theo-install-id: <32 hex>` (a random 128-bit value per install, derived from nothing; lib/core/install-id.cjs:20-30, :63); the runtime's default user agent;
- body `{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":<tool>,"arguments":<one object of 4.1 to 4.6>}}`;
- what Render logs about each request: method, status, host, path, client IP, Render request id, user agent, timing and response size, no body seen (412-THEO-LANE-BUILD.md "Verification and deployment"). Theo stderr holds retrieval counts and timings (same source).

## 5. Change per module

### 5.1 lib/core/part8-egress-guard.cjs (plan 412-01)

**Activation reader (one owner).** The guard owns it and exports `activation(name)`. Senders call it; no second reader exists. File `data/part8-activations.json`:
```json
{"schema":"mos.part8-activations/3","job_key_channel":false,"words_leg":false}
```
Read once with fs.readFileSync (no require; the hook module count stays flat). Unreadable or malformed means both bits false. `MINDRIAN_PART8_FORCE_OFF=job_key_channel,words_leg` forces the listed bits false. Test seam `_resetActivationsForTest(path)`.

**Pin enums.** `_loadMethodPinEnums()` (:949-970) gains `section_kinds` (the `section_kind` values of `nest_contract.section_job_canon.sections`), `section_for_job` (the D-01 map), `persona_hats` and `persona_archetypes` (pin field `persona_enums.hats` and `persona_enums.archetypes`, 5.6). An empty set fails closed: every nest block blocks `nest_invalid`, and every persona_card words row blocks `schema_invalid` code `hat`.

**Raw payload.** Step 0 normalizes every string leaf (:2582, :1650-1659). Step R, step 1e, step 1f and the exact-schema rule decide on the raw payload, captured before step 0, as `typedPayload` already is for theo_method_step (:2580-2581). On the wire, the raw payload is the object parsed back from the request snapshot bytes (5.2).

**Step R, reserved keys, first.** It runs right after the non-object check (:2548-2550) and before step 0a (the operational and auth allows, :2558-2564). It can only block or mark; it never allows.
- Own key `nest` on any tool: decided by the step 1e rules below, now, before 0a. A non-blocking result marks the payload so that step 1b (empty payload, :2618-2620), step 2b (packet, :2668-2672) and step 3d (generic) do not allow it; only step 1e can.
- Own key `need_text` on any tool: decided by the step 0d rules, now.
- On a job-bearing read (recommend_chain, commands_for_problem_type, find_frameworks_for_problem_type) or a words-leg tool, own key `job` or `packet_version`: block `schema_invalid` code `extra_key`. On other tools their existing packet rule is unchanged.
- On find_bottlenecks, find_whitespace or persona_card, a `question` or `mission` key: the payload is need text whether marked or not (the Theo tools now use these fields, T5). It goes to step 1f.
- Negative tests (JOBK-41): an operational tool name, an auth tool name, a `{}`-rest, a packet-shaped payload and a generic content payload, each carrying a reserved key, each end in a block with zero outbound requests.

**Exact schemas on job-bearing reads.** For recommend_chain, commands_for_problem_type and find_frameworks_for_problem_type, on every scope, a payload that the typed arm does not prove is BLOCKED with class `schema_invalid` and one fixed `code`: `extra_key` (an unknown key; the key name is never echoed, because a key name can carry user text), `problem_type` (not in RECOMMEND_CHAIN_PROBLEM_TYPES, :500-503), `max_steps`, `limit` or `shape`. It is never declined to `ambiguous`. Valid unscoped payloads keep today's verdict and bytes (JOBK-08). Behaviour change: an off-enum problem_type such as `Trinity` or `Compass`, sent with a disclosure today, now blocks; Theo treats both as meta-categories and matches nothing for them (Theo C/recommend-chain.ts:47-50). JOBK-35 proves that no plugin alias output is off-enum.

**The prover.** A new `_proveKnownToolShapeWithReason(payload, toolName) -> {ok: true, class, reason} | {ok: false, code}` gives the fixed code. The old `_proveKnownToolShape` (:607) keeps its signature as a wrapper (`r.ok ? {class, reason} : null`), so tests/test-361-egress-shapes.cjs and tests/test-386-typed-theo-allow-arms.cjs stay unchanged.

**recommend_chain arm (:629-644)** gains one optional key, `shape`. Proof: `validateShapePacket(shape).ok === true` and `shape.problem_type === payload.problem_type`, through the existing lazy `_loadShapePacket` (:1339-1348). Today's shaped call becomes a proven allow instead of an ambiguous disclosure. The arm stays before framework_step, framework_techniques and case_story (test-361 leg 5).

**Step 0d, need_text on the hook path.** Next to step 0c; called from step R. On a payload with own key `need_text` (only the shim's brain_ask schema can carry it, and only after the words_leg activation commit, 5.11):
1. `activation('words_leg')` false: block `need_text_inactive`.
2. Tool name not a shim brain_ask name (`_isShimBrainAsk`, :452), or `opts.wire === true`, or the value is not exactly `true`: block `need_text_refused`.
3. Else remove the key and set `needText = true` for this verdict.

**Step 1e, nest rules (on the wire only).** Decided in step R. The checks, in order, each with one outcome:
1. No `opts.wire === true`: block `nest_not_on_wire` (every hook scope).
2. Tool not a ranked read: block `nest_not_accepted`.
3. `activation('job_key_channel')` false: block `job_key_inactive`.
4. A `shape` key beside the nest block: block `nest_with_shape` (rule 7).
5. `_proveNestBlock(raw.nest)` fails: block `nest_invalid` with one fixed code (`not_object`, `extra_key`, `job_id`, `section_kind`, `request_id`). The proof: exactly three keys in order; job in `user_job_ids`; `section_kind === section_for_job[job]`; the UUID v4 pattern of 4.1.
6. The nest block in the serialized snapshot is not deep-equal to `opts.mintedNest` (the scope object callTool minted for this dispatch, 5.2): block `nest_not_minted`. A nest block in a snapshot with no `opts.mintedNest` (an unscoped dispatch) blocks the same way.
7. The rest (raw payload without `nest`) fails `_proveKnownToolShapeWithReason`: block `schema_invalid` with its code. A rest of `{}` fails here.
8. Else allow `known_tool_shape`, reason "nest: closed handles". Step 1 (the default-deny scan) still runs on the whole payload before this allow.
callTool's front check (5.2) refuses a caller-supplied nest block before minting, so a nest block that reaches step 1e on the wire was minted by callTool.

**New TYPED_READ_TOOLS row** `nest_contract: {kind: 'handle', required: [], optional: [], fields: {}}` (D-02). `{}` already allows at step 1b; the row documents the read.

**Step 1f, the words leg: the one refusal point.** Placed before step 1d. Runs when `needText === true` (from step 0d, from step R for the three non-ask tools, or from `opts.needText`, which only callTool sets). Rows, exact keys and caps:
```
WORDS_LEG_TOOLS = {
  brain_ask:        { text: ['question'],            cap: SHAPED_QUESTION_CAP (240, :1334), closed: {} },
  find_bottlenecks: { text: ['question'],            cap: SHAPED_QUESTION_CAP (240),        closed: { limit: int 1..50 } },
  find_whitespace:  { text: ['question'],            cap: SHAPED_QUESTION_CAP (240),        closed: { limit: int 1..50 } },
  persona_card:     { text: ['question', 'mission'], cap: 200 per field (PERSONA_TEXT_MAX, Theo C/persona-card.ts:82),
                      closed: { hat: persona_hats (required), archetype: persona_archetypes (optional) } },
}
```
The payload checks, in this order, each with one outcome:
1. `activation('words_leg')` false: block `need_text_inactive`. Checked first, so a contentful need still returns `need_text_inactive` while the leg is off.
2. Tool not in the rows: block `need_text_refused`.
3. A `shape` key: block `need_text_with_shape`.
4. Any key outside the row (on persona_card this includes `name` and `surname`): block `schema_invalid` code `extra_key`.
5. A closed key missing, outside its range or outside its pinned enum: block `schema_invalid` with that key name as the fixed code (`limit`, `hat`, `archetype`).
6. Each text key present, in row order: `needTextVerdict(value, {toolName, cap, roomDir, roomStatus, lexicon})`. The first block is returned.
7. Else allow `need_text`.

**`needTextVerdict(text, opts)`**, exported, one implementation, also called by brain-client `ask()` (5.2). The checks, in this fixed order, each with one outcome code:
1. `activation('words_leg')` false: `need_text_inactive`.
2. Not a non-empty string: `need_text_empty`.
3. A letter outside the Latin script (D-08 asks for an English question): `need_text_script`.
4. Longer than `opts.cap`: `need_text_over_cap`.
5. The default-deny scan on the text itself, through the string-level scanner: `_safeAudit(text)` (part8-egress-guard.cjs:141-149), which calls `egress.auditQueryString(text, EGRESS_SURFACE)` (rs-egress-prompts.cjs:70-90) with the bare string, normalized, against FORBIDDEN_PATTERNS and the web-credential check. A false result is `content_set` (place names, emails, identifiers and the other patterns). `scanForContent` (:125-131) is NOT used here: it calls `auditQueryObject`, which takes a non-null object and throws a TypeError on a string (rs-egress-prompts.cjs:130-136), and `scanForContent` would read that throw as a hit and block every need.
6. A credential-shaped token (`_hasOpaqueSecretToken`, :1181): `content_set`.
7. A protected private word: `PRIVATE_WORD` (:2121: confidential, secret, proprietary, undisclosed, internal only, under nda) or `PRIVATE_CONFIDENTIAL` (:1796): `need_text_confidential`.
8. An unknown proper name (`_hasUnknownProperName(text, false)`, :1945): `need_text_name`.
9. The room check cannot run (`opts.roomStatus` not `bound`): `room_check_unavailable`.
10. A room-lexicon hit (`matchLexicon`, part8-room-lexicon.cjs:766): `room_content`, with a token_class from TOKEN_CLASSES.
11. A quoted span or a body by shape (`classifyShape`): `sprouts_required` with token_class `pasted_text` or `body_shape`.
12. `theoVerdict(text)`: an allow gives allow `need_text`; a `sprouts_required` block with token_class `edge_rule` or `private_marker` gives allow `need_text` (the one relaxation); any other block is returned.
- Why the scan runs on the text itself: today the brain_ask free-text key is blanked before `scanForContent` (:2452-2471, :2603-2606) and decided only in theoVerdict (:2660-2664). A probe in this session: `auditQueryString` passes "I need to show investors the market is real" and "our market size", and hits on "I need investors in Haifa" and on an email address (RESEARCH section 16.3).
- The real token classes. `TOKEN_CLASSES` (:1746-1749): room_term, claim, person, venture_name, room_name, room_file, private_context, identifier, name. The five `sprouts_required` classes, `SR_REASONS` (:2084-2090): body_shape, edge_rule, private_marker, room_check_unavailable, pasted_text.
- The one relaxation, and why it is grammar only. theoVerdict raises `private_marker` through `_hasPrivateMarker` (:2125-2128), which fires on PRIVATE_WORD (:2121), POSSESSIVE_MARKER (:2122), FIRST_PERSON_CLAUSE_MARKER (:2123), PRIVATE_POSSESSIVE (:1795) or a first-person statement shape; it raises `edge_rule` for a prose pattern (`_hasProseHit`, :2130, used at :2176), a first-person statement (part8-sprout-shape.cjs:761), PRIVATE_POSSESSIVE, PRIVATE_CONFIDENTIAL or a name rule (:2259-2265). Checks 3, 7 and 8 already refused the script, protected-word and name causes on their own. So at check 12 the two relaxed classes can only come from first-person or possessive grammar or a prose pattern. Example: "I need to show investors the market is real" passes; "our confidential launch plan" blocks at check 7.

### 5.2 lib/core/brain-client.cjs (plans 412-03, 412-04, 412-05)

**callTool order (every call).** callTool (:452) does these steps in order. Steps 2 and 3 apply only with `opts.jobScope` or `opts.need_text`; without them, steps 4 to 7 produce today's request bytes exactly (JOBK-08).
1. Front check: `args` holds own key `nest`: return the sentinel `{error: 'egress_blocked', tool, egress_class: 'nest_not_accepted'}`. No request.
2. Scope decision (`opts.jobScope = {job_id, job_source}`, ranked read only): the room predicate, the channel bit, the pinned job and the verified destination (below). Any failure means unscoped, with its provenance reason.
3. If scoped: copy `args`, append the minted nest block last (`section_kind` from `section_for_job`, `request_id` from `crypto.randomUUID()`), and remove `shape` if present (`shape_dropped: true`).
4. Snapshot: `copy = _plainSnapshot(sendArgs)`, a deep copy that accepts only plain data: strings, finite numbers, booleans, null, arrays, and objects whose prototype is `Object.prototype` or null, with own enumerable data properties only. It refuses a `toJSON` key, any accessor property (getter or setter), any other prototype, and any other value type, with the sentinel `{error: 'egress_blocked', tool, egress_class: 'args_not_plain'}` and no request. Then `argsJson = JSON.stringify(copy)` and `snapshot = Object.freeze(JSON.parse(argsJson))`.
5. One guard run on `snapshot`, with `wire: true`, `mintedNest` (the nest block minted in step 3, else absent), `needText` from `opts.need_text`, and `roomDir`, `roomStatus` and `lexiconScope` from `_resolveEgressRoomDir()` (:1174) whenever the tool is free-form, has a genericFallback row (today's rule, :524-533), is find_bottlenecks, find_whitespace or persona_card (by tool name, on every call, marked or not), or `opts.need_text` is true.
6. The body is built from the same bytes: `'{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":' + JSON.stringify(toolName) + ',"arguments":' + argsJson + '}}'`. This string equals today's `JSON.stringify({...params: {name, arguments: args}})` (:627-632) for the same args; JOBK-08 proves it.
7. Every HTTP attempt of the dispatch sends that same body string.
Retries of a scoped dispatch: before each retry attempt, callTool repeats the verified-destination check (from the cache). If it now fails: restore the original `args` (shape included), go back to step 4, run the guard again on the new snapshot, and send unscoped from then on.
Redirects: a scoped dispatch sets `redirect: 'error'` on the tools/call fetch, so a redirect fails the attempt instead of carrying the nest block to another host. Unscoped calls keep the default.
Need text: with `opts.need_text`, step 2 applies the room predicate (refusal sentinel `need_text_room` or `need_text_clinical`, no request); the guard (step 5) is the one place that refuses `need_text_inactive`.

**Return contract.** The return value of callTool does not change for any caller. Provenance goes out only through an optional callback: `opts.onScope(prov)`, called once per dispatch after the last attempt, never for an unscoped call that had no `jobScope`. `prov = {tool, job_id, job_source, section_kind, shape_dropped, scoped_any_attempt, scoped_final, reason}`. `reason` is one of `channel_off`, `room_unbound`, `room_no_state`, `room_state_malformed`, `clinical_room`, `job_not_pinned`, `destination_unverified:<origin|not_hosted|dirty|not_attested|attestation_sha|health_unreachable>`, or null. The request_id is not in `prov`. Nothing is written to disk.

**The room predicate (clinical rule).** A new exported pure function in lib/core/brain-shape-packet.cjs, `roomEligibility(roomStatus, roomDir) -> {ok: true} | {ok: false, reason}`:
- `roomStatus !== 'bound'` (from `_resolveEgressRoomDir()`): `room_unbound`. No bound room means unscoped.
- STATE.md missing or unreadable (`readTextOrNull`, brain-shape-packet.cjs:146-153), or without a frontmatter block: `room_no_state`.
- A strict frontmatter parse fails: `room_state_malformed`. The strict parser, `readFrontmatterStrict(text) -> {ok: true, fm} | {ok: false}`, reads the block exactly as `readFrontmatter` (:185-215) does, but where `readFrontmatter` skips a line (a line that is not blank, not a comment, not a list item under an open list and not `key: value`, the `if (!kv) continue` at :200-201), the strict parser fails.
- `deriveDomainTag(fm, loadVocabulary()).value === 'medicine'` on the strict frontmatter: `clinical_room`. This reuses deriveDomainTag's own precedence (:309-319): the first of `domain`, `industry`, `sector` whose value is a nonempty string, lowercased, and a vocabulary member.
- Else `{ok: true}`.
Near-synonyms (`healthcare`, `biotech`, `pharma`) do not resolve to `medicine`, because the domain vocabulary is canon (data/brain-shape-vocabulary.json); JOBK-32 states and tests this. `buildShapePacket` is not used for this rule, because it maps an unreadable room to `unknown` (:351-364) and cannot tell unreadable from unknown.

**Verified destination.** One exported pure function, `destinationVerdict(health, brainUrl)`, used by callTool and by the doctor (5.6). It passes only when all hold:
- `brainUrl` (`getBrainUrl()`, :2538) equals `https://theo-mcp.onrender.com`. A `MINDRIAN_BRAIN_URL` override (:41) fails (`origin`).
- `health.served_as === "hosted"` (`not_hosted`) and `health.build_stamp.dirty === false` (`dirty`) (Theo src/mcp/health.ts:297-305, :378).
- `health.nest_no_forwarding.attested === true` (`not_attested`) and `health.nest_no_forwarding.build_sha === health.build_stamp.sha` (`attestation_sha`) (Theo src/mcp/health.ts:561-567).
In callTool the health read is capped: `callTool('theo_health', {}, {retryMax: 0, rateLimitRetries: 0, timeoutMs: 1500})`, the pattern of :3163. A timeout or error fails the check (`health_unreachable`). The result, pass or fail, is cached per process for 60 seconds.
The cached result cannot prove which build serves the next request (a rollout or a rollback can change it). Theo's own admission (T12) closes that gap for every build from T12 on. The residual risk is in section 8 for the owner to accept in words.

**Need-text senders.** `needTextCall(tool, fields)` builds the exact 4.6 arguments for find_bottlenecks, find_whitespace or persona_card and calls `callTool(tool, args, {need_text: true})`. `ask(question, opts)` with `opts.need_text === true`: apply the room predicate; run the paste cut (`_cutPasteForTheo`, :1430); then `guard.needTextVerdict(question, ...)` in place of `_typedFreeformGate` (:1394-1417, called at :2396); then `callTool('brain_ask', {question}, {need_text: true})`. No shape. With the flag absent, ask() is unchanged.

**recommendChain(problemType, maxSteps, opts)** (:3428) passes `opts.jobScope` and `opts.onScope` to callTool. It never builds a nest block.

**Projections.**
- `_projectGroundingRow` (lead rows, :1833-1845): add `anchor_kind` (enum name, job, description) and `anchor_status` (enum ruled, draft) from `match.fulltext`, only when the value is in its enum. Never `rank`, never `score`.
- `_meaningBlock` (:1939-1967), the miss rule: `tag_miss: true` only when `search_mode` is `anchor_fulltext`, no named row is present, no lead row is present, and `candidates.fulltext` is 0 or absent. A named row with zero leads is a named hit, not a miss. `lexical` with `anchor_unavailable` gives `{search_mode: 'lexical', tag_miss: true, tag_miss_reason: <anchor_index_missing|anchor_query_failed|anchor_read_timeout|other>}`. `lexical` with `vector_unavailable` only stays `{search_mode: 'lexical'}` (411 byte identity). `HYBRID_TOP_KEYS` (:1889) keeps stripping `candidates`; the number is read before the strip and never projected.
- `_projectFrameworkClaims` (:1973-1993), per claim: `source_kinds` (the `anchorLabel` of at most 2 anchors, one of PwsChunk, MethodologyChunk, Chunk, BrainRecord; Theo C/method-claims.ts:247, :294-301; `anchorId` and `label` are dropped), `held_by` (capped 120), `contested_by` (capped 120; a nullable string, Theo C/method-claims.ts:240, :348), `holds_when` (`anatomy.conditions`, capped 200), `not_when` (`anatomy.counter_conditions`, capped 200). A lead alone still never gets a claims read (`_claimsTarget`, :1996).

### 5.3 The one job-key picker: lib/core/feyminto/theo-ask.cjs (plan 412-04)

One exported function, `jobScopeFor`. It only picks a job and its source. It checks no switch, builds no nest block, derives no section kind and mints no id (callTool does, 5.2).
```
jobScopeFor({chatJobId, intentJobIds, nestJobId, activeSection, goalJob, goalNestJobId, pin})
  -> {job_id: string|null, job_source: 'chat'|'nest'|'room'|null, active_section: string|null}
```
One return shape always. `job_id` and `job_source` are both null exactly when no source gave a valid job.
- Order of sources (OR-412-2), first valid wins: (1) chat: `chatJobId`, else `intentJobIds[0]`; (2) nest: `nestJobId`; (3) room: `goalJob.id` when `goalJob.state === 'set'`, else `goalNestJobId` (the job of a nest that the goal-job map picked).
- Valid means a member of pin `user_job_ids`. An invalid id falls through to the next source. `explore` is valid for Theo; the goal gate keeps its own rule.
- `active_section` is local provenance only.
- The chat job wins for that turn and changes neither the nest job nor the goal job. Nothing is written.

Callers and their inputs:
- suggest_next (5.5): `chatJobId` from the new input `job_id`; `intentJobIds` from `matchJobs(user_text).ids` (sensors.cjs:581; empty unless MINDRIAN_INTENT_MATCH=on, job-match.cjs:28); `nestJobId` from `getSectionJob(section, roomDir).job_id` when `readNestSection` returns source `argument` or `focus`; `goalNestJobId` from that same lookup when the nest came from the goal-job map (sensors.cjs:426), which counts as source `room`; `goalJob` from `goalJobFor(roomDir)` (sensors.cjs:114).
- FeyMinto `nestHandles`: `nestJobId` from `getSectionJob(section, roomDir).job_id`, `activeSection` = the nest section; no chat or room input. The CORE_SECTIONS check on the wire path (theo-ask.cjs:135) is removed.

FeyMinto `askTheoForNest` passes `{jobScope, onScope}` to callTool on the commands_for_problem_type and recommend_chain steps only. `handles_on_wire` stays a list of key names (theo-face.cjs:195, :445; brief.cjs:475; next-move.cjs:734 read it as strings); it gains the string `nest` when any attempt of a step carried the block (`scoped_any_attempt`). A new field on the ask result, `nest_provenance`, holds the `prov` record of each scoped step (5.2).

**Shared mismatch helper.** `scopedWithFallback(callScoped, callUnscoped)` in theo-ask.cjs, used by suggest_next (through chain-recommender) and by FeyMinto. A scoped answer whose `nest.status` is `mismatch` (reasons `unknown_section`, `job_not_in_canon`, or the retired `pair_not_primary`) or `refused` (Theo admission, T12, reason `build_not_attested`) gets exactly one unscoped call; its provenance carries `reason: canon_mismatch:<reason>` or `theo_refused:<reason>`. No retry with the same job. No loop. FeyMinto then shows the unscoped chain, never an empty one. The doctor sees canon drift through the canon sha WARN (D-04, 5.6).

### 5.4 lib/core/theo-additive-keys.cjs (plans 412-03, 412-04, 412-05)

Widened and new pick-lists (lines :24-38 today; each change has a test; arm 8 of tests/test-396-compose-envelope.cjs stays the tripwire for unnamed keys):
- `THEO_CHAIN_ADDITIVE_KEYS` += `ranking`.
- `THEO_NEST_KEYS` = status, reason, job_id, job_match. (section_kind and request_id are not copied back to the model.)
- `THEO_JOB_MATCH_KEYS` = basis, by_step. (The counts steps_serving and steps_total are dropped.)
- `THEO_BY_STEP_KEYS` = step, job_fit, fit_source, statement_fit, statement.
- `THEO_STATEMENT_KEYS` = status, pws_jtbd, pws_jtbd_pws_backed, via.
- `THEO_RECIPE_KEYS` += never. `THEO_RECIPE_STEP_KEYS` += instruction. `THEO_RECIPE_OFFER_TURN_KEYS` += next_move_line.
- `THEO_BIAS_ROW_KEYS` += quote, how.
- `THEO_CLAIM_ADDITIVE_KEYS` += anchors, held_by. `THEO_ANATOMY_KEYS` += conditions, counter_conditions, contested_by. (No third claim list.) The comment at :31 ("held_by is not read") changes to say held_by is read for the claim line.
- `THEO_ANCHOR_MATCH_KEYS` = anchor_kind, anchor_status.
- `tierWords(tier, counts)` (:105-115) loses the counts branch (:108-113). The side panel says the tier words only (OR-412-7). The `counts` argument is ignored.

The wording constants, exact strings (rule 10). `{...}` is a slot filled by code; nothing else varies.
```
JOB_FIT_WORDS = {                       // keyed on by_step[].job_fit only
  serves_job: 'Theo puts {framework} here because it serves your job ({job_label}).',
  none: null,                           // no clause
}
STATEMENT_TAGS = {
  ruled_backed:   '(PwS job statement)',
  ruled_unbacked: '(job statement, not yet checked against PwS sources)',
  draft:          '(draft job statement, not reviewed)',
}
TAG_LEAD_WORDS = {
  job:         'Theo suggests {framework} because it is built for the job you describe.',
  description: 'Theo suggests {framework}; its description matches what you are after.',
  name:        'Theo suggests {framework}; your words come close to its name.',
}
TAG_MISS_LINE = 'Theo found no method for these words, so the footing here is thin.'
SOURCE_KIND_WORDS = {
  PwsChunk:         'a PwS book passage',
  MethodologyChunk: 'a method text passage',
  Chunk:            'a source passage',
  BrainRecord:      'an older Brain record',
  unknown:          'source not stated',
}
CLAIM_LINE = '{claim} ({source_tag}; source: {source_kind}{held}{holds}{not_holds}{contested})'
  held      = '; held by {held_by}'            // empty when held_by is null
  holds     = '; holds when {holds_when}'      // empty when absent
  not_holds = '; not when {not_when}'          // empty when absent
  contested = '; contested by {contested_by}'  // empty when null
BIAS_LINE = 'Watch for: {warning_sign} Avoid it: {avoidance} ({words}).{how}{quote}'
  how   = ' How it works: {how}.'              // empty when absent
  quote = ' Source: "{quote}".'                // only when how is absent
FACE_JOB_LINES = {
  sent:                   "Theo was told this nest's job ({job_label}) and put the methods that serve it first.",
  channel_off:            "Theo was not told this nest's job: the job channel is off.",
  room_unbound:           "Theo was not told this nest's job: no room is bound to this session.",
  room_no_state:          "Theo was not told this nest's job: the room's STATE.md could not be read.",
  room_state_malformed:   "Theo was not told this nest's job: the room's STATE.md header could not be read cleanly.",
  clinical_room:          "Theo was not told this nest's job: a medicine-domain room never sends it.",
  job_not_pinned:         "Theo was not told this nest's job: the job is not on Theo's list.",
  destination_unverified: "Theo was not told this nest's job: this Theo build could not be checked.",
  canon_mismatch:         "Theo did not accept this nest's job, so it answered without it.",
  theo_refused:           "Theo refused this nest's job on this build, so it answered without it.",
  no_job:                 'Theo was not told a job: none is set for this nest.',
}
NEED_TEXT_OFF_LINE = 'MindrianOS does not send your own sentence to Theo yet, so I asked Theo a general method question instead.'   // ships in the words_leg activation commit
```
BIAS_LINE keeps the existing watch template text (theo-method-context.cjs:83) as its prefix. The JOB_FIT_WORDS `{job_label}` is the plain label of the job (data/job-vocabulary.json `label`).

### 5.5 lib/mcp/tools/sensors.cjs suggest_next (plan 412-04)

- The input schema (sensors.cjs:520-524) gains `job_id: z.enum(<pinned user_job_ids>).optional()`, described as: "The job the person is doing in this turn, mapped by you from the 20 ids. Omit when unsure." The enum is read from the pin at registration. The plan checks the tool-budget and description-parity tests.
- Extract `readNestSection(sessionId, roomDir, section) -> {section: string|null, source: 'argument'|'focus'|null}` from the inline read at sensors.cjs:386-395 (the focus read needs `sessionId`, navigation.resolveFocusSection). resolveNextMoveCore calls it; suggest_next calls it before the chain offer.
- Order flips: goalJobFor, matchJobs, readNestSection and the nest job, then `jobScopeFor`, then `chainOfferForReach(top, {jobScope, onScope})`, then methodContextForPull, then resolveNextMove.
- The reply gains `nest_provenance`: the picker result plus the `prov` record from onScope. It is local text for the host model.
- The declared `hitl_why` (sensors.cjs:855) does not change: the call still makes no write of any kind (fence 5, sensors.cjs:538).

### 5.6 Pin, refresh and doctor (plan 412-02)

- `scripts/refresh-framework-names.cjs --live` also reads `nest_contract {}` once and writes into data/theo-method-pin.json, through `buildMethodPin` (lib/core/theo-method-pin.cjs:100), the field `nest_contract: {version, user_jobs, section_job_canon: {sha256, plugin_tag, ratified, sections: [{section_kind, job_id, secondary_job_id}]}}`, with Theo's names and order (Theo C/nest-contract.ts:259-281). Other nest_contract fields are not pinned.
- It also writes `persona_enums: {hats, archetypes}` from the vocabulary_snapshot field the Theo lane adds (T5 remainder). Today vocabulary_snapshot does not serve them (RESEARCH section 16.2); until it does, `--live` refuses with a typed reason and the guard declines persona_card (fail closed).
- `validateMethodPin` (`--check`, offline) requires `nest_contract.user_jobs` to equal `user_job_ids` and JOB_VOCABULARY, 12 distinct `section_kind` values, and non-empty persona enum lists. On a failure `--check` exits 1 (refresh-framework-names.cjs runCheck returns 1).
- Never hand-edit. Run `--live` after the Theo lane deploy of T1 to T5 and T12 (8), so the pin matches the attested hosted build.
- Doctor, live checks under `--brain-smoke` (scripts/doctor.cjs:4425-4433 and :4683): lib/core/doctor/class-m-brain-smoke.cjs already reads theo_health (:249-256). It also reads vocabulary_snapshot (`vocabularySnapshot`, brain-client.cjs:3249), then:
  - adds `destination_verified` (pass or the reason code) from `destinationVerdict(health, getBrainUrl())`;
  - calls the theo-method-pin module's `check()` with `ctx.theoBuildSha` (`health.build_stamp.sha`), `ctx.theoVocabularySha256` (the snapshot's `vocabulary_sha256`) and `ctx.theoCanonSha256` (`health.nest_contract.canon_sha256`, Theo src/mcp/health.ts:407-413), and attaches the result as `report.checks['theo-method-pin-live']`.
- The theo-method-pin module (lib/core/doctor/theo-method-pin-module.cjs) WARNs when the build sha (today, :34-39), the vocabulary sha or the canon sha differs from the pin (D-04), or when data/section-job-canon.json and the pinned Theo sections disagree (R4, personas).
- R4 (personas drift) is not fixed in 412 (O1). Because section_kind no longer comes from the active nest, the drift does not change the wire.

### 5.7 lib/brain/chain-recommender.cjs (plan 412-04)

- `chainOfferForReach(reach, {jobScope, onScope})` (chain-recommender.cjs:604) calls `recommendChain(problemType, undefined, {jobScope, onScope})` through `scopedWithFallback` (5.3).
- The offer copies `ranking` and a narrowed `nest` (5.4) and adds `job_fit_words`: one clause per step whose `job_fit` is `serves_job`, built from `JOB_FIT_WORDS`, in Theo's step order. A `none` gives no clause: it means "not declared for this job", not "bad method". `statement_fit` (strong, partial) chooses no words; it is carried for the statement tag only.

### 5.8 lib/core/feyminto/theo-face.cjs (plan 412-04)

The "Section and job were not sent ... (THEO-PREP item 1)" lines (:238-239), the job clause at :360 and the lens line at :369 are replaced by `FACE_JOB_LINES`: `sent` when the step's `nest_provenance` record says `scoped_final: true`; otherwise the line for its reason. The line at :370 (THEO-PREP item 2, frameworks already in play) stays. tests/test-36925-theo-face.cjs:292-293 and :386-399 change in the same commit (R7).

### 5.9 Larry wording: skills/larry-personality/SKILL.md (plan 412-05)

Add to "Sourced Claims from Theo in chat" (:131) one rule per line. The SKILL text quotes the 5.4 strings, and a test keeps every quoted string equal to its constant (JOBK-16). After the edit, run `node scripts/build-skill-mirrors.cjs` (the mirror check of tests/run-all-411.sh:144).
- Tag lead: say the `TAG_LEAD_WORDS` line for its `anchor_kind`, then check fit with the person.
- Tag miss: say `TAG_MISS_LINE`; never call a row a match.
- Statement tags (D-06): use `STATEMENT_TAGS`. Never quote a draft as ruled.
- Claim line (OR-412-7): `CLAIM_LINE`, at most one claim line per turn.
- Bias line: `BIAS_LINE`.
- Non-English need (D-08): translate to a short English methodology question first; the question takes the same guard path.
- Recipes: Theo's `offer.turn1.say` and `next_move_line` word for word.
The words-leg rule (when to mark a need) is NOT added in 412. It ships in the words_leg activation commit (5.11).
The theo-method-context "no claim line" rule (theo-method-context.cjs:401-403, CTO 2026-12-13) is replaced by the OR-412-7 claim line.
Plan 412-05 also checks whether the F.1 option confidence number (_blendConfidence, brain-client.cjs:1750-1756) reaches any person-facing text, and removes it there if it does.

### 5.10 Intake flows: file-a-source by flow (plan 412-06, D-05)

commands/file-meeting.md, commands/vault.md (import) and commands/research.md (file step) each gain one step: before filing, call the guarded brain_ask with `method_view {name: "file-a-source", depth: "next_step"}` and say Theo's returned lines word for word. This reuses the shim's method_view door (step 0c, lib/brain/method-context-reader.cjs:208-231). An empty step framework list reads "practice, no method named". Lesson claims read "owner tier, proposed", never confirmed. The plan checks the MCP `meeting` tool for Desktop parity (Tri-Polar rule).

### 5.11 Words leg: what ships in 412 and what ships at activation (plan 412-05)

Ships in 412 (inert while `words_leg` is false):
- Guard step R (words fields), step 0d, step 1f with the four rows, and `needTextVerdict` (5.1).
- callTool `need_text`, the room predicate, `needTextCall` and the ask() path (5.2).
- Seam tests that set the bit true in a test activations file (JOBK-23, JOBK-30, JOBK-39).

Ships only in the words_leg activation commit (after counsel, with the bit; outside 412):
- The shim brain_ask schema field `need_text: z.literal(true).optional()` (scripts/mindrian-brain-mcp-client.cjs:292-312) and the handler change (:313-323): strip the key, apply the room predicate before it drops the room shape, then call `brainClient.ask(question, {need_text: true, meaningDirective: true})` with no shape.
- The callers of `needTextCall`: commands/find-bottlenecks.md and commands/whitespace.md send the person's need as `question`; commands/persona.md sends hat, archetype, question and mission, never a name.
- The SKILL.md rule for when to mark a need, and `NEED_TEXT_OFF_LINE`.
So the model sees no words-leg field, rule or command step while the bit is false, and makes no refused call. JOBK-40 checks this in 412.

The path after activation, for brain_ask: (1) Larry calls the shim `brain_ask` with `{question, need_text: true}`; (2) the hook runs the guard, step 0d strips `need_text` and step 1f decides the question; (3) the shim handler checks the room predicate, strips the key and calls `ask()` with no shape; (4) `ask()` runs the paste cut, `needTextVerdict`, then `callTool('brain_ask', {question}, {need_text: true})`; (5) callTool runs the guard on the snapshot with `wire: true` and `needText: true`.
For find_bottlenecks, find_whitespace and persona_card, the path starts at the command step and goes through `needTextCall` to callTool (step 5 only). No hook step applies, because the plugin, not the model, makes the call. A model call straight to a Theo connector with these fields is decided by step R and step 1f on the hook.

### 5.12 Files to create and modify

Create:
- data/part8-activations.json
- tests/test-412-guard-reserved-order.cjs, tests/test-412-guard-nest.cjs, tests/test-412-guard-schemas.cjs, tests/test-412-guard-words.cjs (plan 412-01)
- tests/test-412-tag-leads.cjs (plan 412-03)
- tests/test-412-pin-nest-contract.cjs, tests/test-412-doctor-live.cjs (plan 412-02)
- tests/test-412-calltool-scoped.cjs, tests/test-412-destination.cjs, tests/test-412-clinical-off.cjs, tests/test-412-job-scope.cjs, tests/test-412-suggest-next-job.cjs, tests/test-412-feyminto-nest.cjs, tests/test-412-byte-identity.cjs (plan 412-04)
- tests/test-412-claims-evidence.cjs, tests/test-412-wording.cjs, tests/test-412-words-callers.cjs, tests/test-412-no-words-surface.cjs (plan 412-05)
- tests/test-412-file-a-source.cjs (plan 412-06)
- tests/test-412-canon-text.cjs (canon commit)
- tests/fixtures/412/ (baseline request strings at 0ac2c2c81, theo_health fixtures for 7e28c4ad and an attested build, a pin fixture, medicine and unknown-domain room fixtures)
- tests/run-all-412.sh (aggregator; added to RELEASE_GATE_SUITES in scripts/release-lib/suite-gate.sh:35)
- .planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-EVIDENCE-PACK.md (plan 412-07)

Modify:
- lib/core/part8-egress-guard.cjs (5.1)
- lib/core/brain-client.cjs (5.2)
- lib/core/brain-shape-packet.cjs (`roomEligibility`, 5.2)
- lib/core/feyminto/theo-ask.cjs (5.3), lib/core/feyminto/theo-face.cjs (5.8)
- lib/core/theo-additive-keys.cjs (5.4), lib/core/theo-method-context.cjs (claim and bias lines, 5.4, 5.9)
- lib/brain/chain-recommender.cjs (5.7)
- lib/mcp/tools/sensors.cjs (5.5)
- scripts/refresh-framework-names.cjs, lib/core/theo-method-pin.cjs, data/theo-method-pin.json (by the refresh only) (5.6)
- lib/core/doctor/class-m-brain-smoke.cjs, lib/core/doctor/theo-method-pin-module.cjs, scripts/doctor.cjs (5.6)
- skills/larry-personality/SKILL.md and its mirrors (5.9)
- commands/file-meeting.md, commands/vault.md, commands/research.md (5.10)
- docs/MINDRIAN-CANON.md, docs/CANON-PHASE-MAP.md (7)
- scripts/release-lib/suite-gate.sh (run-all-412)
- tests/test-36925-theo-face.cjs (the changed legs, 5.8)

Checked, not modified: lib/core/feyminto/brief.cjs:475 and lib/core/feyminto/next-move.cjs:734 (they print `handles_on_wire` as strings; it stays a string list).

Not modified in 412 (words_leg activation commit): scripts/mindrian-brain-mcp-client.cjs, commands/find-bottlenecks.md, commands/whitespace.md, commands/persona.md.

## 6. Guard rows: summary table

| Tool | Required | Optional | Closed proofs | On failure |
|---|---|---|---|---|
| any tool, own key `nest` or `need_text` | | | step R first, before operational, auth, empty, packet and generic allows | block (1e or 0d codes) |
| recommend_chain | problem_type, max_steps | shape; nest (wire) | problem_type enum; max_steps 1..6; shape by validateShapePacket and equal type; nest by 1e | block schema_invalid (fixed code); nest: 1e codes |
| commands_for_problem_type | problem_type | limit; nest (wire) | enum; limit 1..100; nest by 1e | block schema_invalid; nest: 1e codes |
| find_frameworks_for_problem_type | problem_type | none | enum | block schema_invalid; any nest: nest_not_accepted |
| job-bearing reads and words-leg tools, `job` or `packet_version` | | | | block schema_invalid extra_key |
| nest_contract | | | none | n/a (`{}`) |
| brain_ask, marked | question | none | 1f, needTextVerdict, cap 240 | bit false: need_text_inactive; extra key: schema_invalid extra_key; shape: need_text_with_shape |
| find_bottlenecks, find_whitespace (text fields present, marked or not) | question | limit 1..50 | 1f, needTextVerdict, cap 240 | as brain_ask |
| persona_card (text fields present, marked or not) | hat, question or mission | archetype, mission or question | hat and archetype in pinned enums; needTextVerdict on each text field, cap 200 | as brain_ask; `name` or `surname`: schema_invalid extra_key |
| `need_text` on a non-shim tool, on the wire, or not `true` | | | | block need_text_refused (after the bit check) |

## 7. Canon text

### 7.1 Entry 45 amendment (owner signs, OR-412-4)

Append to Appendix D entry 45, after the activation sentence:

> **Amendment 1 (Phase 412, 2026-12-15, owner as Canon Custodian; ACTIVATION PENDING CONDITIONS).**
>
> *Route.* The designated route is Theo's existing nest scope. Theo accepts it on three read-only reads: `recommend_chain`, `commands_for_problem_type` and `find_frameworks_for_problem_type`. The plugin sends it only on the first two.
>
> *Values.* The scope is one optional object `nest` with exactly three values. `job_id` is one of the 20 closed job ids, pinned from Theo `nest_contract`. `section_kind` is one of the 12 closed section kinds, pinned from Theo `nest_contract`, derived from `job_id` alone and never from the person's current work. `request_id` is a random UUID version 4 that the plugin mints per request and never stores; Theo's schema requires it and echoes it; it identifies no person and no matter. These values ride beside the `problem_type` that Part 8 already allows. A request carries the scope or the closed shape packet of the 2026-11-08 ruling, never both, unless counsel later rules otherwise. `phase_id`, `framework_id` and `cynefin_domain` are not sent in this amendment.
>
> *Plugin controls.* The plugin picks the job by a fixed order of sources (the turn, then the active section, then the room goal) and keeps that choice local. Only the plugin's request function builds the scope, at the moment of sending. It refuses a scope from any caller. The plugin guard decides the scope before any other rule, on the exact bytes that are sent, and blocks a scope off the wire, any other key, any value outside the pinned lists and any scope on another read. The plugin sends the scope only from a room that is bound, has a readable state file and is not in the medicine domain. Before each scoped request, and before each retry, the plugin checks that the destination is the hosted Theo, a build made from committed code, and a build that carries the attestation below. The check result is reused for at most 60 seconds. A scoped request does not follow a redirect.
>
> *Theo controls.* Theo uses `job_id` in process memory to order and mark results. Theo's audit records every value Theo hands to its database driver and checks Theo's logs, files and error text; in that audit the scope values never appear, and a synthetic question marker does appear, which shows the recorder sees outbound values. Only a build that passed the audit carries the attestation. Each scoped read checks the serving build's own attestation and refuses the scope without it. Render and Aura handling of requests is written down in the Phase 412 evidence pack.
>
> *Activation.* The route turns on only after the owner signs the Phase 412 evidence pack, including the residual risk it states. Part 8 text is unchanged.

### 7.2 New entry 48: the need-text channel (ACTIVATION PENDING COUNSEL)

> 48. **Part 8 need-text channel: the person's own sentence on Theo question keys (owner ruling OR-412-3 and its clarification, 2026-12-15; ACTIVATION PENDING COUNSEL, not in force).**
>
> *Scope.* The sentence the person writes to describe what they need, sent to find methods by meaning: the `question` of `brain_ask`, `find_bottlenecks` and `find_whitespace`, and the `question` and `mission` of `persona_card`, which is called without a person's name. Today the guard sends such text only when it reads as a generic methodology question. This channel would also send a first-person need sentence.
>
> *Controls while built.* One plugin switch (`words_leg`), shipped off. It can be turned on only by a commit to the plugin source that ships in a plugin release; a user setting can only turn it off. While it is off, the model is shown no part of the channel, and the plugin guard refuses any marked sentence, and any such field on the three non-search tools, before any request. Only the plugin's own tools can mark a request, and the mark never goes on the wire. No shape packet and no other free value rides with the sentence. Only a room that is bound, has a readable state file and is not in the medicine domain can use the channel. On each sentence the plugin runs, each on its own: a Latin-script check, a length cap (240 characters, 200 on the persona card), the full default-deny scan (place names, emails, identifiers and the other content patterns), the credential rule, the protected-word rule (confidential, secret, proprietary, undisclosed, internal only, under NDA), the unknown-proper-name rule and the room-vocabulary rule. It relaxes only the rules that refuse first-person or possessive grammar. No room artifact, file, meeting text or identifier is attached.
>
> *Known processing.* On `brain_ask`, Theo sends question terms and word grams, and in meaning mode a vector derived from the question, to its graph database, a Theo subprocessor (412-THEO-LANE-READINESS.md; 412-THEO-LANE-BUILD.md). On `find_bottlenecks` and `find_whitespace`, Theo ranks locally by the question's words, and its audit shows the text does not reach the database driver. The Theo attestation of entry 45 does not cover question text.
>
> *Activation.* Blocked until counsel rules on: the data that may be sent, the subprocessor processing (or an in-memory alternative of the counsel brief), retention, and the clinical and regulated personas of Part 8. Activating entry 45 does not activate this entry. Part 8 text is unchanged by this entry; the LOCAL -> BRAIN: NO invariant stands for every other flow.

Bump the canon version (v1.30 -> v1.31) in the same commit as both entries. Mirror to docs/CANON-PHASE-MAP.md.

### 7.3 Counsel brief (plain English)

**History.** On 2026-12-02 you approved, with conditions, a channel (entry 45) to send fixed job codes to Theo, our method server. It is not in force yet. This brief asks you to confirm how we meet your conditions, and asks two new questions. The two channels are separate decisions: the job channel can go live without the words channel.

**How a request travels, in full.** The plugin on the person's computer sends one HTTPS request to Theo, hosted by Render. The request carries: the address `theo-mcp.onrender.com/mcp`; a random install number (32 hex characters, made from nothing about the person or the machine, the same for every request from one install); the runtime's standard software name; and the body, which names one Theo tool and its arguments. Render logs, for each request, the method, status, host, path, the sender's IP address, a Render request number, the software name, timing and size; we saw no body in its logs. Theo then reads its method database, hosted by Neo4j Aura. Render and Aura are Theo's subprocessors.

**What we ask.**
1. Confirm that the job-key route may go live as amended (Theo reads that already exist, three fixed values).
2. May the job code travel together with the shape packet you already allowed?
3. Rule on a new channel (entry 48) that would send the person's own need sentence to Theo to find a method.

**The job key, in one picture.** A librarian can pick the right shelf first if you say what job you are doing. We say the job as a code from a fixed list of 20 (for example `prepare-pitch`), a section code from a fixed list of 12 that follows from the job code alone (so it says nothing about where the person is working), and a random ticket number that changes for every request (Theo's form requires it, and Theo hands it back). No names, no text, no file. The plugin builds these three values itself at the moment it sends, and refuses to send them from anywhere else.

**What changed since your approval.**
- The route is Theo reads that already exist, not a new one.
- Two of those reads used to pass the job code on to the Aura database. After this phase Theo uses the job code in its working memory for that one request. Theo's audit records everything Theo hands to its database software, and the job code is not there. The audit does not see inside Aura or Render; their log settings are written down for you in the evidence pack.
- Every new Theo version runs that audit. Only a version that passed carries a pass mark. Once the go-live step is done, Render deploys a Theo version only after its checks pass; before that step, Render deploys every change at once.
- Before each request with a job code, the plugin checks that it is talking to the hosted Theo, a version built from committed code, and a version with the pass mark. It reuses that check for at most 60 seconds. Theo also checks its own pass mark on each request and refuses the job code without it.
- One gap remains, and the owner accepts it in writing at sign-off: if Render rolls back to a Theo version older than these changes within 60 seconds of a passed check, that old version has no per-request check and passes the job code on to its database.
- A room in the medicine domain, a room the plugin cannot read, and a session with no room never send a job code.

**The combination question.** The shape packet you allowed on 2026-11-08 holds fixed-list values only (stage, role, domain, constraint categories). Under this design a request carries the job code or the shape packet, never both. Question: is the job code plus the shape packet, plus the install number above, still not linkable to a person? Our reading is that fixed lists with no free text are not linkable, but entry 45 asks you to decide combinations.

**The evidence you will see before go-live.** Section 8 of the design, each item tied to the exact Theo version that goes live.

**The words channel.** A person types "I need to show investors the market is real". Today the plugin sends that only if it reads as a generic method question. The new channel would send the person's first-person sentence to four Theo tools: the method search, the bottleneck finder, the whitespace finder and the persona card (the card is made without any person's name).
- What Theo does with the words: on the method search it turns them into search terms and word groups and sends them to the Aura database; in meaning mode it also sends a number list (a vector) made from the words. The audit records this on purpose, and the pass mark does not cover it. On the bottleneck and whitespace finders, Theo ranks by the words in its own memory, and the audit shows the words do not reach the database software. You must rule on this.
- Alternative A (not built): Theo searches a copy of its method index inside its own process, so the words never leave Theo.
- Alternative B (not built; a Theo-side item outside this phase; we ask you to rule on it first): Theo fetches a candidate set from its database using only the problem type, a fixed value already allowed, then compares the sentence with those candidates in its own memory using its local meaning model. No term, word group, vector or job code leaves Theo.
- Controls in every form: shipped off and invisible to the AI model while off, turned on only by a plugin release, refused without any request while off, only the plugin's own tools can use it, only from an eligible room, a length cap, and separate checks for place names, emails, identifiers, keys, protected words such as "confidential", unknown proper names and the person's own room words, and no files attached.
- We ask you to rule on: which form may go live, under which retention, and whether the clinical and regulated personas (HIPAA, FDA Part 11, IRB, attorney-client) must keep it off.

**What stays the same.** Part 8 itself does not change. Room content, meetings, files and decisions never go to Theo, except the person's own need sentence if you approve entry 48.

## 8. Evidence pack for activation (OR-412-5)

The owner signs as Canon Custodian on one file: `.planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-EVIDENCE-PACK.md`. The owner signs the mechanism once (the attestation gate), not a list of builds. The signature commit flips `job_key_channel` to true. `words_leg` stays false. Every item is bound to one release: the Theo build sha that is hosted when the owner signs ("the release sha").

| # | Item | Owner of proof | Proof |
|---|---|---|---|
| E1 | No nest value reaches the database driver on the release sha (D-09) | Theo lane | the audit (tests/unit/storage-audit.test.ts, recording driver at the driver boundary through the real executor) green in the CI run of the release sha: nest markers (job_id, job label, section_kind, request_id) absent from every recorded Cypher parameter map, log line, written file and error text on success, mismatch, malformed input, timeout, driver failure and close failure; the brain_ask question marker present at the driver (positive control); the find_bottlenecks and find_whitespace question markers absent (negative control); plus one post-deploy run of synthetic markers against the hosted release sha, with Render and stderr logs inspected |
| E2 | No nest value in Theo's logs, files or error text on the release sha | Theo lane | the same audit over stderr, written files and caches; fixed error codes in place (8c9b4098, aba52e7e). Retention inside Aura and Render is not covered by this item; see E3 and E4 |
| E3 | Operational metadata written down | Theo lane | a doc listing every log stream (Render request log fields as in 4.7, Theo stderr counts and timings), the Render plan and its retention, read from the Render dashboard |
| E4 | Aura settings written down | Theo lane | query log on or off, parameter capture, retention; read from the Aura console |
| E5 | Plugin guard and dispatch tests | plugin lane | JOBK-01 to JOBK-05, JOBK-27, JOBK-35 to JOBK-38 and JOBK-41 green, plus every suite in RESEARCH section 12 and tests/run-all-412.sh |
| E6 | Boundary scan | plugin lane | `node scripts/doctor.cjs --acceptance` Class O `agentshield-all-surfaces-clean` green, named in the pack as the canonical brain-boundary-scan (R5); plus a leg that classifies every scoped wire payload the 412 tests record |
| E7 | Clinical exclusion | plugin lane | `node tests/test-412-clinical-off.cjs` green. It asserts: (a) the committed activations file has `words_leg: false`; (b) with the channel bit true in the test seam, a bound fixture room whose STATE.md frontmatter has `domain: medicine` makes recommend_chain and commands_for_problem_type requests whose recorded outbound bytes hold no `nest` key, and a marked need makes zero outbound requests (`need_text_clinical`); (c) the same with no bound room (`room_unbound`), with a room without STATE.md frontmatter (`room_no_state`), and with a frontmatter that holds one malformed line beside `domain: unknown` (`room_state_malformed`); (c2) `domain: ""` (empty) with `industry: medicine` is clinical, following deriveDomainTag's first-nonempty precedence; (d) a room with `domain: healthcare` does send the nest block, stating that near-synonyms are not excluded; (e) a room with `domain: unknown` sends the nest block, so the test proves the exclusion and not a dead path |
| E8 | One live scoped answer per path, before the signature | plugin lane | with the channel bit true in a local test seam only (never committed), against the hosted release sha: one scoped recommend_chain (`nest.status: "scoped"`, Theo order kept), one `anchor_fulltext` tag lead, one claim line with its source; captured into the pack before the owner signs |
| E9 | Destination check passes on the release sha and fails on 7e28c4ad | plugin lane | the live theo_health of the release sha passes `destinationVerdict`; a recorded theo_health of 7e28c4ad (no `nest_no_forwarding`) fails it; the doctor `--brain-smoke` report shows `destination_verified: pass` and `theo-method-pin-live` with no WARN |
| E10 | The property holds on every future build, and only checked builds deploy | Theo lane, owner | the audit job in .github/workflows/ci.yml (fd7483e1) runs on every push; `npm postbuild` writes the attestation only after a complete pass on a clean build (cc7e3c9e, dd8a5221); T7 done (Render deploys only after CI checks pass); one green hosted CI run on the release sha linked |
| E11 | Theo admission on the release sha | Theo lane | T12 test: a nest-taking read on an unattested build answers `nest.status: "mismatch"`, reason `build_unattested`, before any query, and uses no job value; on an attested build it answers scoped (amended 2026-12-16 by owner decision to the names Theo serves at b365daea; the row named `refused` and `build_not_attested` before) |

**Residual risk, for the owner to accept in words at sign-off.** The pack carries this line, and the owner signs under it:
"I accept that if Render rolls theo-mcp back to a build older than Theo commit f06b07e6 within 60 seconds of a passed plugin destination check, scoped requests in that window reach a build that sends the job id and its label to Aura. Every build from T12 on refuses the scope unless it is attested, so this gap exists only for rollbacks to builds before T12."

### Theo lane (Codex; jsagi-e5 and the owner for Render)

Done on Theo local main (not pushed; 412-THEO-LANE-BUILD.md and the round 2 and 3 imports):
- T1 local ranking: recommend_chain and commands_for_problem_type fetch job-independent facts and rank in process memory before limits; unscoped output preserved (f06b07e6, 3da466c5; Theo C/recommend-chain.ts:1181-1198, :1274-1277; C/commands-for-problem-type.ts:378-398). Live Aura parity and response size: UNVERIFIED.
- T2 safe error codes (8c9b4098, aba52e7e).
- T3 the recording-driver audit through the real executor for the three scoped reads and brain_ask (137d523d; tests/unit/storage-audit.test.ts:990-1107 on dd8a5221).
- E10 CI audit job (fd7483e1) and the health attestation `nest_no_forwarding` (cc7e3c9e, dd8a5221; src/mcp/health.ts:561-567).
- T4 (D-09) the nest-only audit with the brain_ask question as a positive control (b6b0d4bc); `attested` true on a clean f2a3c046 build.
- T5 (OR-412-3 clarification): find_bottlenecks and find_whitespace rank locally by the question's words before the limit (2d908b75); persona_card renders without a name, `hat` stays required (74c47fd7; Theo C/persona-card.ts:109-115); tests dd0baf4c and f2a3c046.
- Round 3 CI fixes (6da942fe, 562854e4, 4a22a2c9). A green CI run on a hosted branch: not yet seen.

Still to deliver:
- T5 remainder: serve `persona: {hats, archetypes}` in vocabulary_snapshot (it does not serve them today, RESEARCH section 16.2), so the plugin can pin them; make the find_bottlenecks and find_whitespace question markers negative controls in the audit (their text stays in Theo).
- T6: E3 and E4 documents.
- T7 (go-live, in this order; `job_key_channel` stays false throughout): (1) push the Theo work to a branch, not main, so Render does not deploy it; (2) get one green CI run on that branch; (3) the owner flips the Render theo-mcp dashboard setting to "After CI Checks Pass" (NEEDS_HUMAN at go-live; jsagi-e5 approved this order); (4) fast-forward main to the branch, so Render deploys it only after CI passes on main.
- T8: a check that hosted search mode is `anchor_fulltext` on the release sha (D-07).
- T9 (outside 412, for counsel): a short feasibility note on alternative B of the counsel brief. No build in 412.
- T10: before each push, review every commit ahead of origin; never stage src/generated/*. No edit of the files 412-SYNC.md names. The anchor latency todo stays with jsagi-e5 unless the owner moves it.
- T11: Codex reviews each plugin plan diff as Goldfish and owner proxy (OR-412-6).
- T12 (admission): recommend_chain, commands_for_problem_type and find_frameworks_for_problem_type check the serving build's own `nest_no_forwarding.attested` on each request; without it they answer `nest: {status: "refused", reason: "build_not_attested", ...}` before any query and use no job value. E11 tests it. (As served at b365daea: `nest: {status: "mismatch", reason: "build_unattested"}`; the plugin treats any `mismatch` with one unscoped call, so the fallback is the same. Row E11 amended 2026-12-16.)

## 9. Requirements and acceptance tests

"The baseline string" means the request body the plugin sends at commit 0ac2c2c81 (main at the date of the first design), recorded once from that commit's code path and stored in tests/fixtures/412/. A row marked REMOVED keeps its number so references stay stable. Test file names are in 5.12.

| ID | Requirement | Acceptance test |
|---|---|---|
| JOBK-01 | A minted nest block on each ranked read allows, on the wire, with the bit on | test-412-guard-nest: 2 tools x valid block with `wire: true` -> allow; reason names the nest |
| JOBK-02 | A bad nest block blocks with a fixed code, never ambiguous | test-412-guard-nest: unlisted job, section_kind not equal to the D-01 derivation, free-text section (`acme-pitch`, `Dana Levi`), non-UUID, uppercase UUID, extra key, missing key, block not an object -> block nest_invalid with a fixed code and no value |
| JOBK-03 | A nest block off the wire or on another tool blocks | test-412-guard-nest: `mcp__theo__recommend_chain`, the shim name and a claude.ai connector name + nest without `wire` -> nest_not_on_wire; brain_ask, method_claims, method_recipe, find_frameworks_for_problem_type + nest on the wire -> nest_not_accepted |
| JOBK-04 | Channel bit false blocks every nest block; unscoped calls unchanged | test-412-guard-nest with the activations file false: a valid block on the wire -> job_key_inactive; plain payloads keep today's verdicts (test-361, test-386 green) |
| JOBK-05 | Never both; shape alone allows; a shape with a different type does not | test-412-guard-nest: shape + nest on the wire -> nest_with_shape; shape alone -> allow known_tool_shape; shape type != problem_type -> schema_invalid code shape; test-412-calltool-scoped: a jobScope plus a shape sends the nest block only and onScope reports `shape_dropped: true` |
| JOBK-06 | No provenance field reaches the wire, and callTool's return value is unchanged | test-412-calltool-scoped: stub fetch records the body; nest keys are exactly 3; no body string equals a `prov` value; the return value of a scoped and an unscoped call has the same keys as today's for the same answer |
| JOBK-07 | Order chat > nest > room > none; an invalid id falls through | test-412-job-scope: all presence combinations of chatJobId, intentJobIds, nestJobId, goalJob, goalNestJobId; every result has the one return shape of 5.3 |
| JOBK-08 | Unscoped bytes identical | test-412-byte-identity: recorded request bodies for the 3 reads with no job, with the channel bit false, with an unverified destination, with an ineligible room, and for 5 other tools through the snapshot path: each equal to the baseline string; test-411-byte-identity green |
| JOBK-09 | Mismatch or refusal gives one unscoped call, no loop, on both callers | test-412-feyminto-nest and test-412-suggest-next-job: stub returns `mismatch job_not_in_canon`, then `refused build_not_attested`: each caller makes exactly 2 dispatches, the second unscoped, provenance `canon_mismatch:job_not_in_canon` or `theo_refused:build_not_attested`, and FeyMinto shows the unscoped chain; no file is written |
| JOBK-10 | suggest_next reads the job before the chain offer | test-c8j green; test-412-suggest-next-job: a room with a goal job makes a scoped recommend_chain dispatch; a goal-job-mapped nest gives job_source `room` |
| JOBK-11 | section_kind derives from job_id alone | test-412-job-scope with the pinned canon fixture: design-solution -> solution-design; understand-market -> market-analysis (first in Theo's order); prepare-pitch -> strategy; the same job with any active section gives the same section_kind |
| JOBK-12 | Pin carries nest_contract and persona enums with Theo's names; refresh writes them; --check validates them | test-412-pin-nest-contract: fixture snapshot; `--check` exits 0 on the new pin and exits 1 on the old digest, when `nest_contract.user_jobs` differs from `user_job_ids`, when the sections give fewer than 12 kinds, or when a persona enum list is empty |
| JOBK-13 | Doctor live checks fill the pin module context and report the destination | test-412-doctor-live: class-m with a passing health and snapshot (no WARN), a 7e28c4ad health (`destination_verified: not_attested`), a vocabulary sha drift, a canon sha drift and a personas drift fixture (each WARN), and a timeout |
| JOBK-14 | Tag leads carry anchor_kind and anchor_status, never rank or score | test-412-tag-leads on an anchor_fulltext fixture; test-261213-dnf and 411 projection green |
| JOBK-15 | tag_miss set only on a miss | test-412-tag-leads: tag hit (no key); named row with zero leads (no key); anchor_fulltext with no named row, no lead and candidates.fulltext 0 (tag_miss true); lexical + anchor_unavailable (tag_miss true + reason); lexical + vector_unavailable (unchanged) |
| JOBK-16 | Job-fit words follow Theo's order, come from JOB_FIT_WORDS and use no number | test-412-wording: serves_job -> clause; none -> no clause; statement_fit picks no words; offer clause order equals Theo's step order; no digit in any words string; chain-recommender holds no copy of a string; every string SKILL.md quotes equals its constant |
| JOBK-17 | Claim line carries source kind, holder, conditions and contest; no score or count | test-412-claims-evidence: projection (anchorLabel to source_kinds, anchorId dropped, held_by, contested_by, conditions, counter_conditions) and the CLAIM_LINE render |
| JOBK-18 | Draft statements never get the ruled tag | test-412-wording on a draft anchor_status row |
| JOBK-19 | Recipe offer speaks say and next_move_line word for word | test-412-wording offer leg |
| JOBK-20 | file-a-source offered by flow at file-meeting, vault import and research file | test-412-file-a-source: command text plus one shim method_view leg that accepts empty step frameworks |
| JOBK-21 | Face says the job was sent only when it was, and why not when it was not | tests/test-36925-theo-face.cjs updated legs for each FACE_JOB_LINES reason; the THEO-PREP item 2 line at :370 stays |
| JOBK-22 | Words leg off: refused with zero outbound requests, at the guard | test-412-guard-words and test-412-words-callers: callTool with need_text on each of the four tools, needTextCall, ask() with need_text, a hook payload `{question, need_text: true}` on the shim name, and an unmarked `mcp__theo__find_bottlenecks {question}` all end in `need_text_inactive`, also when the text holds an email; a stubbed fetch counts 0 requests |
| JOBK-23 | Words leg on (test seam only): every needTextVerdict check runs, in order | test-412-guard-words: non-Latin letters -> need_text_script; over 240 -> need_text_over_cap; email -> content_set; place name ("I need investors in Haifa") -> content_set; credential token -> content_set; "our confidential launch plan" -> need_text_confidential; "secret pricing" -> need_text_confidential; unknown proper name -> need_text_name; room unbound -> room_check_unavailable; room-lexicon term -> room_content; pasted quote -> pasted_text; body -> body_shape; "I need to show investors the market is real" -> allow need_text (proves the content scan takes the bare string and does not block every need); "our market size" -> allow need_text; a test that `scanForContent` is never called by needTextVerdict; with a shape -> need_text_with_shape; extra key -> schema_invalid extra_key; `need_text` on a non-shim tool, with wire true, or not `true` -> need_text_refused |
| JOBK-24 | Canon entries 45 amendment and 48 present, version bumped, no dash | test-412-canon-text (grep) plus the existing canon release test |
| JOBK-25 | Every new or widened pick-list key has a test, and the arm 8 tripwire stays green | test-396-compose-envelope green; test-412-claims-evidence and test-412-wording arms per key |
| JOBK-26 | Live gate: E8 to E11 captured on the release sha before the signature; bits as signed | the 412-07 live script output stored in the evidence pack |
| JOBK-27 | Unverified destination: no nest block is sent | test-412-destination: MINDRIAN_BRAIN_URL override -> origin; `served_as: stdio` -> not_hosted; `dirty: true` -> dirty; `attested: false` -> not_attested; a recorded 7e28c4ad health -> not_attested; build_sha != build_stamp.sha -> attestation_sha; health timeout at 1500 ms -> health_unreachable; stale cache: a cached pass older than 60 seconds is re-read and a failing re-read sends unscoped; within 60 seconds the cache is used; a negative result is cached 60 seconds; a retry after the cache turns negative restores the original args (shape included), re-runs the guard and sends unscoped, and onScope reports `scoped_any_attempt: true, scoped_final: false`; a 3xx answer to a scoped attempt fails the attempt (no redirect followed) |
| JOBK-28 | One picker, one minting point, one activation reader | test-412-no-words-surface grep legs, excluding tests/ and comment lines: `CORE_SECTIONS` is not read on the theo-ask.cjs wire path; `crypto.randomUUID` for a nest block appears only in callTool's scoped dispatch; `part8-activations.json` is opened only in part8-egress-guard.cjs; jobScopeFor reads no activation bit |
| JOBK-29 | find_frameworks_for_problem_type never carries a nest block | test-412-feyminto-nest: with a job scope available, the find_frameworks request body equals `{problem_type}` |
| JOBK-30 | Words leg end to end (test seam only) | test-412-words-callers with the bit true and the activation-commit shim change applied in the test: the hook verdict on `{question, need_text: true}` (shim name) uses 1f; the shim reaches the stubbed fetch with `{question}` only; needTextCall for find_bottlenecks and persona_card reaches the stubbed fetch with the exact 4.6 bodies |
| JOBK-31 | The side panel shows no count | test-412-wording: tierWords with counts gives the tier words only; no digit in panel tier text |
| JOBK-32 | Clinical exclusion and room eligibility, strict parse | tests/test-412-clinical-off.cjs green (E7 a to e, including c2 and the malformed-line case) |
| JOBK-33 | REMOVED in r5 (no run-time event file) | none |
| JOBK-34 | REMOVED in r5 (hitl_why does not change) | none |
| JOBK-35 | Exact schemas on job-bearing reads, fixed codes; no plugin alias output is off-enum | test-412-guard-schemas on every scope: `{problem_type: "prepare-pitch", max_steps: 6}` -> schema_invalid problem_type; `{problem_type: "IllDefined", max_steps: 6, job_id: "prepare-pitch"}` -> schema_invalid extra_key with no key name in the verdict; commands_for_problem_type + `job_id` -> same; `Trinity` -> schema_invalid problem_type; every valid unscoped payload of RESEARCH section 1.3 keeps its verdict; every value of `_brainProblemTypeAliases` (brain-client.cjs:3365) and FeyMinto's LENS_TO_THEO_ID (theo-ask.cjs:78) through `_normalizeBrainProblemType` (:3381) is in RECOMMEND_CHAIN_PROBLEM_TYPES |
| JOBK-36 | Guard decides the raw arguments exactly as sent | test-412-guard-nest: a nest block whose `job_id` holds a fullwidth or zero-width variant of a pinned id -> block; a rest of `{}` beside a nest block -> block schema_invalid; test-412-calltool-scoped: the object the guard decided is parsed from the same string that forms the body; args holding a `toJSON` key, a getter, a class instance, a Date, a Map or a function -> args_not_plain, zero outbound requests; a guard call on a snapshot whose nest differs from `mintedNest` in one value -> nest_not_minted; a snapshot with a nest and no `mintedNest` -> nest_not_minted |
| JOBK-37 | A nest block from a caller never leaves | test-412-calltool-scoped: args with own key `nest` from FeyMinto, recommendChain or an exported-callTool caller -> nest_not_accepted, zero outbound requests; a payload object whose `nest` is an accessor that appears only on serialization -> args_not_plain, zero outbound requests |
| JOBK-38 | One request_id per dispatch | test-412-calltool-scoped: two scoped dispatches carry two distinct request_ids; the HTTP retries of one dispatch carry the same body; no request_id in prov or handles_fingerprint |
| JOBK-39 | The three non-ask words rows (test seam only) | test-412-guard-words with the bit true: find_bottlenecks `{question, limit: 10}` -> allow need_text; `limit: 51` -> schema_invalid limit; find_whitespace the same; persona_card `{hat, question, mission}` -> allow; a 201-character mission -> need_text_over_cap; with `name` or `surname` -> schema_invalid extra_key; hat outside the pinned enum -> schema_invalid hat; a pin without persona enums -> schema_invalid hat; test-412-calltool-scoped: an unmarked callTool to find_bottlenecks, find_whitespace or persona_card passes roomDir, roomStatus and lexiconScope to the guard (spy), so a room-lexicon term in `question` blocks room_content even without `need_text` |
| JOBK-40 | No model-facing words-leg surface in 412 | test-412-no-words-surface: the shim brain_ask schema has no `need_text`; SKILL.md has no words-leg marking rule; commands/find-bottlenecks.md, commands/whitespace.md and commands/persona.md call no needTextCall; `words_leg` is false in data/part8-activations.json |
| JOBK-41 | Reserved keys are decided before every existing allow | test-412-guard-reserved-order: a reserved key (`nest`, `need_text`) on an operational tool name, an auth tool name, with an otherwise empty payload, on a packet-shaped payload and on a generic content tool; `job` and `packet_version` on a job-bearing read and on find_bottlenecks: each ends in a block; zero outbound requests through callTool |

## 10. Plan split (waves, tests first)

Each plan: tests first, then code, then Codex diff review. Plugin plans run on main (no branch).

- Wave 1 (no Theo dependency, parallel):
  - 412-01 Guard: activation reader and file (both bits false), pin enums, raw-payload capture, step R, exact schemas and the reason-returning prover, step 0d, step 1e, recommend_chain shape key, nest_contract row, step 1f with the four rows and needTextVerdict. JOBK-01..05, 22 (guard part), 23, 28 (reader part), 35, 36 (guard part), 39, 41. Canon Custodian review on the diff.
  - 412-03 Tag leads and tag miss: projection and meaning block. JOBK-14, 15.
- Wave 2 (in order: 412-02 first, then 412-04):
  - 412-02 Pin and doctor: refresh writes nest_contract and persona enums; validateMethodPin; the doctor live checks. JOBK-12, 13. The `--live` run waits for the Theo lane deploy; the code and fixtures do not.
  - 412-04 Job key: callTool order (front check, scope decision, snapshot, one guard run, same bytes, retries, redirects, onScope), roomEligibility, destinationVerdict, jobScopeFor, readNestSection, suggest_next flip and input, FeyMinto plan and nest_provenance, scopedWithFallback, chain offer words, face lines. JOBK-06..11, 16 (offer part), 21, 27, 28 (picker and minting part), 29, 32, 36 (callTool part), 37, 38. It needs 412-01 and the pin shape of 412-02.
- Wave 3:
  - 412-05 Larry wording, the Theo layer and the inert words-leg code: widened pick-lists, wording constants, tierWords without counts, SKILL.md rules (no words-leg rule) and mirrors, callTool need_text, needTextCall, the ask() path, the _blendConfidence check. JOBK-16, 17..19, 22 (caller part), 25, 30, 31, 40.
  - 412-06 file-a-source by flow. JOBK-20.
  - Canon commit: entry 45 amendment and entry 48, v1.31. JOBK-24. The owner signs the amendment text.
- Wave 4 (final gate, owner):
  - 412-07 Theo T5 remainder, T6, T8 and T12 done; T7 in its order with jsagi-e5 and the owner; evidence pack assembled (E1 to E11) against the release sha; E8 captured before the signature; the owner signs, including the residual-risk line; the signature commit flips `job_key_channel` to true. `words_leg` stays false. JOBK-26. Release notes and README refresh. A real-room run read by the owner.
- Later, outside 412: the words_leg activation commit after counsel (the 5.11 activation list).

## 11. Alternatives Considered

| # | Option | Decision | Reason |
|---|---|---|---|
| A1 | A list of signed Theo build shas in the plugin (r2, r3) | Rejected | After every Theo deploy, job scoping would stop until a plugin release with the new sha reached users. The 60 second cache meant the per-build audit was the real gate anyway. The attestation gate plus Theo admission (5.2, T12) keeps the guarantee without that gap. |
| A2 | section_kind from the active nest section (r1 D-01) | Rejected | It puts room state on the wire, and Theo does not order by section_kind (RESEARCH section 4). |
| A3 | An environment variable that turns a bit on | Rejected | A stray setting could open a counsel-gated channel. Env can only force off. |
| A4 | A theo_health read on every scoped request, with no cache | Rejected | One more round trip per scoped request, up to the 20 second default timeout (brain-client.cjs:48). A 1,500 ms cap plus a 60 second cache, backed by the per-build audit and Theo admission, is chosen. |
| A5 | No request_id | Not possible | Theo's schema requires all three keys (Theo C/nest-scope.ts:91-99). |
| A6 | A new dedicated Theo route | Rejected | OR-412-4: reuse the existing nest reads. |
| A7 | The picker or callers build the nest block (r1 to r3) | Rejected | Exported callTool callers and the model could bypass the picker's checks (codex_critic_report.md Blocker 4). callTool mints the block. |
| A8 | Decline a bad nest block or an unknown key to `ambiguous` | Rejected | The plugin wire proceeds on `ambiguous` (RESEARCH R1, section 1.3). |
| A9 | Send the nest block on find_frameworks_for_problem_type | Rejected | Theo answers not_derivable; no order change. |
| A10 | A `job_key_with_shape` switch now (r2 to r4) | Rejected | No counsel answer exists. The fixed rule "never both" holds until counsel rules; a switch comes with that answer. |
| A11 | Words-leg rows for find_bottlenecks, find_whitespace and persona_card removed (r4) | Reversed | Owner answer "Fix Theo too": Theo uses the question and persona_card works without a name (T5), so the rows return. |
| A12 | Relax every edge_rule and private_marker cause on need text | Rejected | It would pass protected words and names (codex_critic_report.md Blocker 6). Those causes get their own checks first; only grammar is relaxed. |
| A13 | Words leg sends a local vector to Theo (handoff option 2) | Rejected for 412 | A vector derived from room text is still derived room data; it needs its own ruling. |
| A14 | Keep the clinical exclusion as a test of a mark | Rejected | The mark is always removed before the wire, so such a test proves nothing (codex_critic_report.md Blocker 5). E7 checks real outbound bytes. |
| A15 | A run-time telemetry file for scope events (r3, r4) | Rejected | It breaks the suggest_next "no write of any kind" fence (sensors.cjs:538). The doctor reads the destination live and canon drift through the sha WARN. |
| A16 | Show the words-leg field and rule to the model while the bit is off (r4) | Rejected | Every stated need would make a refused call. The model-facing parts ship with the activation commit (5.11). |
| A17 | An attestation that also covers question text (412-THEO-LANE-BUILD.md) | Rejected by D-09 | Question text is known to reach Aura, is disclosed to counsel and is the words leg, which stays off. The brain_ask question marker is a positive control. |
| A18 | Deploy the exact CI-tested artifact, or verify a signed CI receipt bound to the build digest (412-THEO-LANE-BUILD.md "Health") | Deferred | Stronger than a build self-report. For 412 the self-report, "deploy only after CI passes" (T7) and Theo admission (T12) are the gate; L7 records the residual. |
| A19 | Return provenance inside callTool's result (r4) | Rejected | It changes the result for every caller and touches the pick-lists and tripwire. `opts.onScope` keeps the result unchanged. |
| A20 | Use buildShapePacket for the clinical rule (r4) | Rejected | It reads an unreadable room as `unknown` (brain-shape-packet.cjs:351-364) and cannot fail closed. `roomEligibility` separates unbound, unreadable and medicine. |
| A21 | Treat the cached destination check as proof of the serving build | Rejected | A rollout or rollback can change the build after the check. Theo admission (T12) checks each request; the pre-T12 rollback gap is the owner-accepted residual (8). |

## 12. Risks and Mitigations

| # | Risk | Mitigation |
|---|---|---|
| R1 | A bad nest block or an unknown key goes out as `ambiguous` | Step R and exact schemas with fixed codes (5.1); JOBK-02, 35, 36, 41 |
| R2 | Theo forwards job values to Aura | T1; attestation gate; Theo admission (T12); E1, E10, E11; JOBK-27 |
| R3 | Every brain_ask question already reaches Aura as terms and grams | Words leg off and invisible; entry 48 and the counsel brief state it; the attestation does not claim it (D-09) |
| R4 | Personas drift between the plugin and Theo canon | Doctor WARN; section_kind from the Theo pin only; O1 |
| R5 | No script named brain-boundary-scan | E6 names the doctor Class O check |
| R6 | The shaped recommend_chain call is ambiguous today | The shape key joins the typed arm (5.1) |
| R7 | Face tests pin the "not sent" lines | Changed in the same commit (5.8) |
| R8 | The pin is stale | 412-02 re-pin after the Theo lane deploy |
| R9 | Render keeps request metadata, including the client IP | E3 writes it down; the counsel brief shows it (7.3) |
| R10 | Hosted tag search on | D-07 check on the release sha (T8) |
| L1 | brain_ask about 180 ms slower at p50 (412-SYNC.md:24) | Not a 412 change; 412 adds no brain_ask call on suggest_next |
| L2 | The hosted build 7e28c4ad has no attestation | The destination check refuses it until the T1 to T12 build is deployed after T7 (E9, JOBK-27) |
| L3 | Off-enum problem types (`Trinity`, `Compass`, unmapped tokens) now block on job-bearing reads | Theo matches nothing for them (Theo C/recommend-chain.ts:47-50); JOBK-35 proves the plugin's own alias outputs stay in the enum |
| L4 | The theo_health read adds latency to suggest_next | Capped at 1,500 ms, retryMax 0, cached 60 seconds pass or fail |
| L5 | A rollback within 60 seconds to a build before T12 | Owner-accepted residual (8); Theo admission covers every build from T12 on |
| L6 | An ineligible room (unbound, no STATE.md frontmatter, medicine) never sends a job | Fail closed by design; such a room still gets unscoped answers |
| L7 | The attestation is a build self-report | `postbuild` writes it only after a complete pass on a clean build; only CI-passed commits deploy after T7; A18 records the stronger option |
| L8 | Until T7, a push of Theo main deploys at once, and an attested build could go live without CI | T7 order: branch, green CI, owner flips Render, then main; T10 push discipline; `job_key_channel` stays false until the signature |
| L9 | The audit records at the driver boundary with a recording driver, not a live Aura session | E1 adds a post-deploy synthetic-marker run against the hosted release sha; E4 documents Aura settings |
| L10 | callTool is the hottest plugin path, and 412 changes its order for every call | JOBK-08 byte identity over scoped, unscoped and other tools; JOBK-06 unchanged return value; the full release gate suites |

## 13. Open items

- O1 (owner, Theo canon): personas drift (R4). Recommendation: re-sync Theo's section-job canon from the plugin at the next Theo canon sync and set `ratified` only after the owner ratifies. It does not block 412.
- O2 (counsel): the combination question and the words-leg form (7.3). Neither blocks the 412 release; `words_leg` stays false and "never both" holds.
