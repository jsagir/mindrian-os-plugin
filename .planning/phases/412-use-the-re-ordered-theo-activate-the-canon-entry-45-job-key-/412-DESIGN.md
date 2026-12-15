---
phase: 412
kind: EGM Elephant design (for Goldfish review, then /gsd-plan-phase)
date: 2026-12-15 (all times UTC)
reads: 412-CONTEXT.md (OR-412-1..7 with the OR-412-3 clarification, D-01 revised, D-02..09), 412-RESEARCH.md (facts, file:line), 412-THEO-DIGEST.md, 412-THEO-LANE-READINESS.md, 412-THEO-LANE-BUILD.md, 412-SYNC.md, egm-review/*_report.md (Resolution sections of stages 5 to 8)
canon_parts: 8, 9, 11, 12
status: DRAFT r5 (stage 5 to 8 resolutions, D-09 and the OR-412-3 clarification applied), not yet re-reviewed
---

# 412 Design: use the re-ordered Theo and activate the entry 45 job key

Each fact in this design carries a file and line in place, or a pointer to 412-RESEARCH.md (R-numbers and section numbers refer to that file), or a 412-SYNC.md or 412-THEO-LANE-BUILD.md pointer. A statement without a source is a design decision, not a fact.
Plugin paths are relative to /home/jsagi/dev/MindrianOS-Plugin. Theo paths are relative to /home/jsagi/Theo. "Theo C/" means Theo src/mcp/content/.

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
| Shim | The plugin's own `mindrian-brain` MCP server. Code: scripts/mindrian-brain-mcp-client.cjs; bin/mindrian-brain-mcp-client.cjs:8 only loads it. Its brain_ask tool is the guarded door from the model to Theo. |
| callTool | lib/core/brain-client.cjs `callTool(name, args, opts)`, the one plugin function that sends a Theo request. It runs the guard with `wire: true` first. |
| Dispatch | One callTool invocation. It can make more than one HTTP attempt (retries, brain-client.cjs:607-721). |
| theoVerdict | The guard function that decides a free-text string. It answers allow or block, never ambiguous (part8-egress-guard.cjs:2324). |
| Sprout | A short keyword query that the guard allows. A sentence that reads as a room claim is not a sprout. |
| token_class | The guard's closed label for why a string was blocked (5.1). |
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
| not_derivable | The job-match basis Theo returns on find_frameworks_for_problem_type: a chapter has no job, so the order does not change. |
| FeyMinto | The plugin's per-nest face (lib/core/feyminto/). It asks Theo four reads per nest and shows what Theo said. |
| Tag lead | A Theo search row with `matched_via: anchor_text`: a method found from its tags. A lead, never a method the person named. |
| anchor_fulltext | Theo brain_ask `search_mode` when tag search ran. |
| by_step | Theo's per-step job-fit facts on a scoped recommend_chain answer. |
| TIER_WORDS | The plain source phrases in lib/core/theo-additive-keys.cjs:43-48. |
| Attestation | The theo_health field `nest_no_forwarding {attested, test, build_sha}` (Theo src/mcp/health.ts:561-567). `attested` is true only on a clean build whose recorded audit passed (D-09: the audit covers nest values). |
| Positive control | In the Theo audit, a synthetic question marker that MUST reach the database driver. It proves the recorder sees outbound values, so an absent nest marker means something (D-09). |
| Verified destination | The plugin's check, inside callTool, that the Theo it is about to call is the hosted origin, a clean build and attested (5.2). |
| Activation commit | The plugin commit that turns a bit on after its gate is met. For `words_leg` it also ships the model-facing parts of the leg (5.11). |
| Doctor | scripts/doctor.cjs and its modules in lib/core/doctor/, the plugin health check. |
| Goldfish | A fresh reviewer agent with no conversation context (EGM method). |
| RELEASE-DONE | The message from the Theo release session (jsagi-e5) that freed Theo pushes (412-SYNC.md:20-21). |

### 0.2 Live state (2026-12-15)

- Hosted Theo is build 7e28c4ad5f14f1ba16118588abece1d4f1bcb858 with THEO_ANCHOR_SEARCH=1 and hybrid search unset; brain_ask answers `anchor_fulltext` live (412-SYNC.md:22). vocabulary_sha256 (11a19102...) and nest_contract are unchanged by Theo Phase 58 (412-SYNC.md:23). The pin is still stale (R8).
- jsagi-e5 reports brain_ask question calls about 180 ms slower at p50 with tag search on (412-SYNC.md:24; a Theo Phase 58 measurement). 412 adds no brain_ask call on the suggest_next path. It adds one capped theo_health read there, cached 60 seconds (5.2).
- The Theo freeze is lifted (412-SYNC.md:21).
- Theo local main is f2a3c046, 13 commits ahead of origin 7e28c4ad, not pushed (git status, RESEARCH section 16): local ranking for the ranked reads, safe error codes, the recording-driver audit, the CI audit job, the health attestation, the D-09 audit (T4) and the "Fix Theo too" changes (T5). None is hosted.
- With T4 (b6b0d4bc) the audit is nest-only and the question marker is a positive control; `nest_no_forwarding.attested` is true on a clean build of f2a3c046 (Codex report, round 2; typecheck clean, unit 4,579 pass, 0 fail; not re-run in this session).
- Render deploys theo-mcp on every commit to main and does not wait for CI (autoDeploy=yes, trigger commit; 412-THEO-LANE-BUILD.md "Verification and deployment"). A push of Theo main therefore deploys at once. jsagi-e5 approved T7 only after one green CI run on main; the owner flips the Render dashboard setting at go-live (T7).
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
- D-09: the theo_health attestation covers nest values (entry 45) only; question text is the words leg, known to reach Aura, disclosed to counsel (entry 48) and off; in the audit the question marker is a positive control that must reach the driver.
Also recorded: the CTO call of 2026-12-15 (jsagi-04): Theo must not forward job_id or its label to Aura; and the stage 5 to 8 review resolutions, applied in this r5.

## 1. Plain picture

Theo can sort its shelf by the job the person is doing. Today the plugin never says the job.
After 412 the plugin can say the job as one nest block: a job id, a section kind that follows from the job id, and a random request id. callTool builds the block itself, at the moment it sends, and only for the two ranked reads.
callTool sends the block only to the hosted Theo, on a clean build that attests it never forwards these values. It never sends the block for a clinical room. It sends nothing new until the owner signs the evidence pack.
Once Theo lane task T1 is deployed, Theo keeps the job in process memory (RAM, for one request) to put serving methods first and does not pass it to its database. Larry then says why a method is first, in plain words, with no score.
While counsel has not ruled, a request carries the nest block or the shape packet, never both.
The person's own words (the words leg) are built and tested for the four words-leg tools. The model sees nothing of the leg until the activation commit, which waits for counsel.

## 2. Goals and Non-Goals

Goals:
- G1. The person's job reaches Theo's two ranked reads as closed handles, and Theo's job-first order reaches Larry as plain words.
- G2. Tag-search rows, claims, biases, recipes and job-fit reach Larry as sourced lines, never scores or named methods.
- G3. The pin matches live Theo, including nest_contract.
- G4. The words leg is built and tested on four Theo tools (brain_ask, find_bottlenecks, find_whitespace, persona_card without a name), off until counsel, with Theo using the question (OR-412-3 clarification).
- G5. The owner can sign activation on release-bound evidence.

Non-Goals:
- No second resolver or ranker of methods. Theo's order is the order.
- No new reach, no new Theo route, no new Theo tool.
- No Theo canon ingest and no fix of the personas drift (O2).
- No model-facing words-leg surface before the activation commit.
- No new run-time log file (suggest_next keeps "no write of any kind", sensors.cjs:538).
- Deferred: Theo meaning search only on a tag miss (Theo gate); the 30-question blind test of tag-search recall (Theo); alternative B of the counsel brief (Theo lane note only).

## 3. Design rules

1. One order: Theo's. The job-key picker (5.3) picks a job by a fixed order of sources. It never orders methods and checks no switch.
2. Closed handles only, built in one place. Only callTool mints a nest block (5.2). callTool refuses a nest block passed in by any caller, and the guard refuses a nest block on any request that is not on the wire.
3. A bad or unexpected payload on a job-bearing read or a words-leg tool is BLOCKED with a fixed code, never declined to `ambiguous` (R1).
4. Unscoped calls keep their exact bytes. A scoped call appends one key, `nest`, last.
5. Two committed bits in one file, both shipped as false: `job_key_channel` (entry 45) and `words_leg` (entry 48). The environment variable `MINDRIAN_PART8_FORCE_OFF` can force a bit to false. It cannot set one to true. A bit becomes true only through a commit to the plugin source that ships in a plugin release. The guard owns the one reader (5.1). The channel bit is checked in callTool before minting and in guard step 1e.
6. Never both: a request never carries a nest block and a shape packet together. callTool drops the shape and records `shape_dropped`. A switch for the combination comes only with a counsel answer.
7. No score, rank, tier name or count reaches the person, in Larry's words or on the side panel. Theo's counts are read to choose words, then dropped.
8. The active nest section never goes on the wire (D-01). No clinical room ever sends a nest block or a need text.
9. Every plugin-authored wording string of this phase lives in lib/core/theo-additive-keys.cjs, beside TIER_WORDS. Theo's own returned lines (recipe `say`, `next_move_line`) are quoted, not authored.
10. No em dash and no en dash in any file this phase writes.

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
A dispatch that holds both a job scope and a shape sends the scoped form (rule 6). The nest block is kept because it orders the chain; the shape on recommend_chain only adds two source labels (`problem_type_source`, `rung_source`) and a type check (Theo C/recommend-chain.ts:1164-1178 in the 2026-12-15 tree). The drop is recorded in the dispatch provenance as `shape_dropped: true` (5.2).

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

### 4.5 nest_contract and theo_health

Both `{}`. nest_contract is read by the pin refresh only (5.6). theo_health is read by the verified-destination check (5.2) and by the doctor (5.6).

### 4.6 Words leg (built, off)

When `words_leg` is true, the words-leg tools send exactly these shapes. No `shape`, no `need_text` key, no other key. The mark `need_text` lives only in local call options.
```json
{"question":"I need to show investors the market is real"}
```
(brain_ask)
```json
{"question":"I need to show investors the market is real","limit":10}
```
(find_bottlenecks and find_whitespace; `limit` optional, 1 to 50: Theo C/find-bottlenecks.ts:380-388, C/find-whitespace.ts:425-433)
```json
{"hat":"white","archetype":"Founder","question":"I need to show investors the market is real","mission":"test whether the market is real"}
```
(persona_card; `archetype` and `mission` optional; no `name` and no `surname`, which needs Theo lane T5; the hat and archetype values are members of Theo's enums, PERSONA_HATS and PERSONA_ARCHETYPES, Theo C/persona-card.ts:55, :58; the plan pins them)
When `words_leg` is false, a marked need is refused by the guard before any request (zero outbound requests).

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

**Pin enums.** `_loadMethodPinEnums()` gains `section_kinds` (the `section_kind` values of `nest_contract.section_job_canon.sections`) and `section_for_job` (the D-01 map). A pin without them gives empty sets (fail closed).

**Raw payload.** Step 0 normalizes every string leaf (part8-egress-guard.cjs:2582, :1650-1659). Step 0d, step 1e, step 1f and the exact-schema rule decide on the raw payload exactly as callTool will send it, captured before step 0, as `typedPayload` already is for theo_method_step (:2580-2581).

**Exact schemas on job-bearing reads.** For recommend_chain, commands_for_problem_type and find_frameworks_for_problem_type, on every scope, a payload that the typed arm does not prove is BLOCKED with class `schema_invalid` and one fixed `code`: `extra_key` (an unknown key; the key name is never echoed, because a key name can carry user text), `problem_type` (not in RECOMMEND_CHAIN_PROBLEM_TYPES, :500-503), `max_steps`, `limit` or `shape`. It is never declined to `ambiguous`. Valid unscoped payloads keep today's verdict and bytes (JOBK-08). Behaviour change: an off-enum problem_type such as `Trinity` or `Compass`, sent with a disclosure today, now blocks; Theo treats both as meta-categories and matches nothing for them (Theo C/recommend-chain.ts:47-50). JOBK-35 proves that no plugin alias output is off-enum.

**recommend_chain arm (:629-644)** gains one optional key, `shape`. Proof: `validateShapePacket(shape).ok === true` and `shape.problem_type === payload.problem_type`, through the existing lazy `_loadShapePacket`. Today's shaped call becomes a proven allow instead of an ambiguous disclosure. The arm stays before framework_step, framework_techniques and case_story (test-361 leg 5).

**Step 0d, need_text on the hook path.** Next to step 0c. On a payload with own key `need_text` (only the shim's brain_ask schema can carry it, and only after the activation commit, 5.11):
- tool name is a shim brain_ask name (`_isShimBrainAsk`), `opts.wire !== true`, value exactly `true`: remove the key and set `needText = true` for this verdict;
- any other case (another tool name, `opts.wire === true`, any other value): block `need_text_refused`.

**Step 1e, nest arm (on the wire only).** After 1d and before step 2. Step 1 (the default-deny scan of the whole payload) still runs first and is unchanged.
- No `opts.wire === true`: block `nest_not_on_wire` (every hook scope).
- Tool not a ranked read: block `nest_not_accepted`.
- `activation('job_key_channel')` false: block `job_key_inactive`.
- A `shape` key beside the nest block: block `nest_with_shape` (rule 6).
- `_proveNestBlock(raw.nest)` fails: block `nest_invalid` with one fixed code (`extra_key`, `job_id`, `section_kind`, `request_id`, `not_object`). The proof: exactly three keys in order; job in `user_job_ids`; `section_kind === section_for_job[job]`; the UUID v4 pattern.
- The rest (raw payload without `nest`) is not proved by the tool's own exact arm (`_proveKnownToolShape`): block `schema_invalid` with its code. So a rest of `{}` cannot pass as an empty payload.
- Else allow `known_tool_shape`, reason "nest: closed handles".
callTool's front check (5.2) refuses a caller-supplied nest block before minting, so a nest block that reaches 1e on the wire was minted by callTool.

**New TYPED_READ_TOOLS row** `nest_contract: {kind: 'handle', required: [], optional: [], fields: {}}` (D-02). `{}` already allows at step 1b; the row documents the read.

**Step 1f, the words leg: the one refusal point.** Placed before step 1d. Runs when `needText === true` (from step 0d, or from `opts.needText`, which only callTool sets). Rows, exact keys:
```
WORDS_LEG_TOOLS = {
  brain_ask:        { text: ['question'],             closed: {} },
  find_bottlenecks: { text: ['question'],             closed: { limit: int 1..50 } },
  find_whitespace:  { text: ['question'],             closed: { limit: int 1..50 } },
  persona_card:     { text: ['question', 'mission'],  closed: { hat: pinned enum, archetype: pinned enum (optional) } },
}
```
- `activation('words_leg')` false: block `need_text_inactive`. This is the only refusal point while the leg is off: callTool and ask() reach it through the guard before any request (zero outbound requests).
- Tool not in the rows: block `need_text_refused`.
- A `shape` key: block `need_text_with_shape`.
- Any key outside the row (on persona_card this includes `name` and `surname`): block `schema_invalid`, code `extra_key`.
- A closed key outside its range or enum: block `schema_invalid` with its key as the fixed code.
- Each text key present: decided by `needTextVerdict`.

**`needTextVerdict(text, opts)`**, exported, one implementation, also called by brain-client `ask()` (5.2). It runs these checks, each on its own; any block wins:
- not a non-empty string: `need_text_empty`;
- the full default-deny scan on the text itself (`scanForContent`): `content_set` (place names, emails, identifiers and the other patterns);
- a credential-shaped token (`_hasOpaqueSecretToken`): `content_set`;
- longer than 240 characters: `need_text_over_cap`;
- a confidentiality word (`PRIVATE_CONFIDENTIAL`, :1796): `need_text_confidential`;
- a private-claim marker (`_hasPrivateMarker`, :2125): `sprouts_required`, token_class `private_marker`;
- an unknown proper name or the script name rule (`_hasUnknownProperName`, :1945; `_scriptEdgeRule`, :1907): `need_text_name`;
- the room check cannot run: `room_check_unavailable`;
- a room-lexicon hit (`matchLexicon`, part8-room-lexicon.cjs:766): `room_content` with a token_class from TOKEN_CLASSES;
- a quoted span or a body by shape (`classifyShape`): `sprouts_required`, token_class `pasted_text` or `body_shape`;
- last, `theoVerdict(text)`: allow gives allow `need_text`; `sprouts_required` with token_class `edge_rule` gives allow `need_text` (the one relaxation); any other block is returned.
The plan fixes the order of the checks.
- Why the scan runs on the text itself: today the brain_ask free-text key is blanked before `scanForContent` (:2452-2471, :2603-2606) and decided only in theoVerdict (:2660-2664).
- The real token classes. `TOKEN_CLASSES` (:1746-1749): room_term, claim, person, venture_name, room_name, room_file, private_context, identifier, name. The five `sprouts_required` classes, `SR_REASONS` (:2084-2090): body_shape, edge_rule, private_marker, room_check_unavailable, pasted_text.
- The one relaxation. theoVerdict raises edge_rule for a prose pattern (`_hasProseHit`, :2130, used at :2176), a first-person statement (part8-sprout-shape.cjs:761), a private possessive (`PRIVATE_POSSESSIVE`, :1795), a confidentiality word (:1796) or a name rule (:2259-2265). The confidentiality and name causes are refused by their own checks above, so the relaxation passes only first-person and possessive prose. Example: "our confidential launch plan" blocks `need_text_confidential`.

### 5.2 lib/core/brain-client.cjs (plans 412-03, 412-04, 412-05)

**Front check.** `args` holds own key `nest` from any caller: callTool returns the block sentinel `nest_not_accepted`. No request.

**Scoped dispatch.** callTool's existing third argument (timeoutMs, signal, retryMax; brain-client.cjs:422-445) gains `jobScope` and `need_text`. With `opts.jobScope = {job_id, job_source}` and a ranked-read tool, callTool decides before the first attempt:
1. `activation('job_key_channel')` is true; else send unscoped.
2. Clinical exclusion: the bound room's shape packet (`buildShapePacket`, brain-shape-packet.cjs:354) has `domain_tag: medicine`, or the room cannot be read: send unscoped. The check runs before any shape is dropped.
3. `job_id` is in pin `user_job_ids`; else send unscoped.
4. Verified destination (below); else send unscoped.
5. Mint the nest block: `section_kind` from `section_for_job`, `request_id` from `crypto.randomUUID()`. Append it last. If `args.shape` is present, remove it and set `shape_dropped`.
6. Run the guard with `wire: true`.
Before every retry attempt of a scoped dispatch, callTool repeats step 4 (from the cache). If it now fails, the attempt is sent unscoped.
"Send unscoped" means the exact bytes of today's call (JOBK-08).
Provenance per dispatch: `{tool, job_id, job_source, section_kind, shape_dropped, scoped: true|false, reason}`, returned beside the answer as `local.scope` and copied by callers into `handles_on_wire` or `nest_provenance`. `reason` is one of `channel_off`, `clinical_room`, `job_not_pinned`, `destination_unverified:<origin|not_hosted|dirty|not_attested|attestation_sha|health_unreachable>`, or null. The request_id is not recorded. Nothing is written to disk.

**Verified destination.** One exported pure function, `destinationVerdict(health, brainUrl)`, used by callTool and by the doctor (5.6). It passes only when all hold:
- `brainUrl` (`getBrainUrl()`, brain-client.cjs:2538) equals `https://theo-mcp.onrender.com`. A `MINDRIAN_BRAIN_URL` override (:41) fails.
- `health.served_as === "hosted"` and `health.build_stamp.dirty === false` (Theo src/mcp/health.ts:297-305, :378).
- `health.nest_no_forwarding.attested === true` and `health.nest_no_forwarding.build_sha === health.build_stamp.sha` (Theo src/mcp/health.ts:561-567).
In callTool the health read is capped: `callTool('theo_health', {}, {retryMax: 0, rateLimitRetries: 0, timeoutMs: 1500})`, the pattern of brain-client.cjs:3163. A timeout or error fails the check. The result, pass or fail, is cached per process for 60 seconds.

**Need text.** `callTool(name, args, {need_text: true})` first applies the clinical exclusion (refusal `need_text_clinical`, no request), then passes `needText: true` into `classify`. While `words_leg` is false the guard returns `need_text_inactive` and no request is made.
One sender for the three non-ask tools: `needTextCall(tool, fields)` builds the exact 4.6 arguments for find_bottlenecks, find_whitespace or persona_card and calls `callTool(tool, args, {need_text: true})`.

**ask(question, opts).** With `opts.need_text === true`: apply the clinical exclusion; run the paste cut (`_cutPasteForTheo`, :1430); then `guard.needTextVerdict(question, ...)` in place of `_typedFreeformGate` (:1394-1417, called at :2396); then `callTool('brain_ask', {question}, {need_text: true})`. No shape. While `words_leg` is false, `needTextVerdict` returns `need_text_inactive` (it checks the bit) and no request is made. With the flag absent, ask() is unchanged.

**recommendChain(problemType, maxSteps, opts)** passes `opts.jobScope` to callTool. It never builds a nest block.

**Projections.**
- `_projectGroundingRow` (lead rows, :1833-1845): add `anchor_kind` (enum name, job, description) and `anchor_status` (enum ruled, draft) from `match.fulltext`, only when the value is in its enum. Never `rank`, never `score`.
- `_meaningBlock` (:1934-1960), the miss rule: `tag_miss: true` only when `search_mode` is `anchor_fulltext`, no named row is present, no lead row is present, and `candidates.fulltext` is 0 or absent. A named row with zero leads is a named hit, not a miss. `lexical` with `anchor_unavailable` gives `{search_mode: 'lexical', tag_miss: true, tag_miss_reason: <anchor_index_missing|anchor_query_failed|anchor_read_timeout|other>}`. `lexical` with `vector_unavailable` only stays `{search_mode: 'lexical'}` (411 byte identity). The candidates number is never projected.
- `_projectFrameworkClaims` (:1971-1993), per claim: `source` (at most 2 anchor labels, each capped 120, label text only, no ids), `held_by` (capped 120), `contested_by` (capped 120; Theo sends a nullable string, Theo C/method-claims.ts:240, :348), `holds_when` (`anatomy.conditions`, capped 200), `not_when` (`anatomy.counter_conditions`, capped 200). A lead alone still never gets a claims read (`_claimsTarget`).

### 5.3 The one job-key picker: lib/core/feyminto/theo-ask.cjs (plan 412-04)

One exported function, `jobScopeFor`. It only picks a job and its source. It checks no switch, builds no nest block, derives no section kind and mints no id (callTool does, 5.2). `nestHandles` calls it; suggest_next calls it. The CORE_SECTIONS check on the wire path (theo-ask.cjs:134-139) is removed.
```
jobScopeFor({chatJobId, intentJobIds, nestJobId, activeSection, goalJob, pin})
  -> {job_id: string|null, job_source: 'chat'|'nest'|'room'|null, active_section: string|null}
```
One return shape always. `job_id` and `job_source` are both null exactly when no source gave a valid job.
- Order of sources (OR-412-2), first valid wins: (1) chat: `chatJobId` (the new suggest_next input, 5.5), else `intentJobIds[0]` (matchJobs, only when MINDRIAN_INTENT_MATCH=on); (2) nest: `nestJobId` (getSectionJob of the active nest section); (3) room: `goalJob.id` when `goalJob.state === 'set'`.
- Valid means a member of pin `user_job_ids`. An invalid id falls through to the next source. `explore` is valid for Theo; the goal gate keeps its own rule.
- `active_section` is local provenance only.
- The chat job wins for that turn and changes neither the nest job nor the goal job. Nothing is written.

FeyMinto `askTheoForNest` passes `{jobScope}` to callTool on the commands_for_problem_type and recommend_chain steps only. Each step's `local.scope` goes into `handles_on_wire` per call.

**Shared mismatch helper.** `scopedWithFallback(callScoped, callUnscoped)` in theo-ask.cjs, used by suggest_next (through chain-recommender) and by FeyMinto. A scoped answer with `nest.status === 'mismatch'` (reasons unknown_section, job_not_in_canon) gets exactly one unscoped call; its provenance carries `reason: canon_mismatch:<reason>`. No retry with the same job. No loop. FeyMinto then shows the unscoped chain, never an empty one. The doctor sees the underlying drift through the canon sha WARN (D-04, 5.6).

### 5.4 lib/core/theo-additive-keys.cjs (plans 412-03, 412-04, 412-05)

Widened and new pick-lists (each with a test; arm 8 of tests/test-396-compose-envelope.cjs stays the tripwire for unnamed keys):
- `THEO_CHAIN_ADDITIVE_KEYS` += `ranking`.
- `THEO_NEST_KEYS` = status, reason, job_id, job_match. (section_kind and request_id are not copied back to the model.)
- `THEO_JOB_MATCH_KEYS` = basis, by_step. (The counts steps_serving and steps_total are dropped.)
- `THEO_BY_STEP_KEYS` = step, job_fit, fit_source, statement_fit, statement.
- `THEO_STATEMENT_KEYS` = status, pws_jtbd, pws_jtbd_pws_backed, via.
- `THEO_RECIPE_KEYS` += never. `THEO_RECIPE_STEP_KEYS` += instruction. `THEO_RECIPE_OFFER_TURN_KEYS` += next_move_line.
- `THEO_BIAS_ROW_KEYS` += quote, how.
- `THEO_CLAIM_ADDITIVE_KEYS` += anchors, held_by. `THEO_ANATOMY_KEYS` += conditions, counter_conditions, contested_by. (No third claim list.)
- `THEO_ANCHOR_MATCH_KEYS` = anchor_kind, anchor_status.
- Wording constants, the one source (rule 9): `JOB_FIT_WORDS` (serves_job, partial), `TAG_LEAD_WORDS` (job, description, name), `STATEMENT_TAGS` (ruled and PwS-backed, ruled not PwS-backed, draft), `CLAIM_LINE` and `BIAS_LINE` templates, `FACE_JOB_LINES` (sent; not sent, one line per provenance reason), `NEED_TEXT_OFF_LINE` (shipped in the words_leg activation commit, 5.11).
- `tierWords(tier, counts)` loses the counts branch (:84-93). The side panel says the tier words only (OR-412-7). The `counts` argument is ignored.

### 5.5 lib/mcp/tools/sensors.cjs suggest_next (plan 412-04)

- The input schema (sensors.cjs:520-524) gains `job_id: z.enum(<pinned user_job_ids>).optional()`, described as: "The job the person is doing in this turn, mapped by you from the 20 ids. Omit when unsure." The enum is read from the pin at registration. The plan checks the tool-budget and description-parity tests.
- Order flips: goalJobFor, matchJobs, the nest job (the read part of resolveNextMoveCore, reused, not copied), then `jobScopeFor`, then `chainOfferForReach(top, {jobScope})`, then methodContextForPull, then resolveNextMove.
- The reply gains `nest_provenance`: the picker result plus the dispatch provenance of 5.2. It is local text for the host model.
- The declared `hitl_why` (sensors.cjs:855) does not change: the call still makes no write of any kind (fence 5, sensors.cjs:538).

### 5.6 Pin, refresh and doctor (plan 412-02)

- `scripts/refresh-framework-names.cjs --live` also reads `nest_contract {}` once and writes into data/theo-method-pin.json, through `buildMethodPin`, the field `nest_contract: {version, user_jobs, section_job_canon: {sha256, plugin_tag, ratified, sections: [{section_kind, job_id, secondary_job_id}]}}`, with Theo's names and order (Theo C/nest-contract.ts:259-281). `validateMethodPin` (`--check`, offline) requires `user_jobs` to equal `user_job_ids` and JOB_VOCABULARY, and 12 distinct `section_kind` values.
- The refresh also pins the persona_card enums (PERSONA_HATS, PERSONA_ARCHETYPES) if `vocabulary_snapshot` serves them. If it does not, the Theo lane adds them to the snapshot (T5) and the guard rows decline persona_card until they are pinned (fail closed).
- Never hand-edit. Run `--live` after the Theo lane deploy of T1 to T5 (8), so the pin matches the attested hosted build.
- Doctor, live destination check: lib/core/doctor/class-m-brain-smoke.cjs already reads theo_health (:249-256). It adds `destination_verified` (pass or the reason code) from `destinationVerdict(health, getBrainUrl())`. No log file.
- Doctor `theo-method-pin` module (lib/core/doctor/theo-method-pin-module.cjs) WARNs when `ctx.theoVocabularySha256` or `ctx.theoCanonSha256` differs from the pin (D-04), or when data/section-job-canon.json and the pinned Theo sections disagree (R4, personas). A Theo canon mismatch at run time shows up here as canon sha drift.
- R4 (personas drift) is not fixed in 412 (O2). Because section_kind no longer comes from the active nest, the drift does not change the wire.

### 5.7 lib/brain/chain-recommender.cjs (plan 412-04)

- `chainOfferForReach(reach, {jobScope})` calls `recommendChain(problemType, undefined, {jobScope})` through `scopedWithFallback` (5.3).
- The offer copies `ranking` and a narrowed `nest` (5.4) and adds `job_fit_words`: one plain clause per step that serves the job, built from `JOB_FIT_WORDS`, chosen by fit, never ordered by the plugin. A `none` gives no clause: it means "not declared for this job", not "bad method".

### 5.8 lib/core/feyminto/theo-face.cjs (plan 412-04)

The "Section and job were not sent ... (THEO-PREP item 1)" lines (:238-239, :360, :369-370) are replaced by `FACE_JOB_LINES`: "Theo was told this nest's job ({job label})." when the step's provenance says `scoped: true`; otherwise the line for its reason (channel off, clinical room, job not pinned, destination unverified, canon mismatch, no job). tests/test-36925-theo-face.cjs:292-293 and :386-399 change in the same commit (R7).

### 5.9 Larry wording: skills/larry-personality/SKILL.md (plan 412-05)

Add to "Sourced Claims from Theo in chat" (:131) one rule per line. The strings are quoted from theo-additive-keys.cjs (5.4); a test keeps the SKILL text equal to the constants:
- Tag lead by `anchor_kind` (job, description, name), then check fit with the person.
- Statement tags (D-06): ruled and PwS-backed "(PwS job statement)"; ruled, not PwS-backed "(job statement, not yet checked against PwS sources)"; draft "(draft job statement, not reviewed)". Never quote a draft as ruled.
- Claim line (OR-412-7): the claim, its source tag, "source: {label}", "held by {held_by}" when present, "holds when {holds_when}" when present, "contested by {contested_by}" when present. At most one claim line per turn.
- Bias line: the existing watch line plus "how: {how}" or the quoted source line when present.
- Tag miss: say the footing is thin; never call a row a match.
- Non-English need (D-08): translate to a short English methodology question first; the question takes the same guard path.
- Recipes: Theo's `offer.turn1.say` and `next_move_line` word for word.
The words-leg rule (when to mark a need) is NOT added in 412. It ships in the words_leg activation commit (5.11).
The theo-method-context "no claim line" rule (theo-method-context.cjs:411-413, CTO 2026-12-13) is replaced by the OR-412-7 claim line.
Plan 412-05 also checks whether the F.1 option confidence number (_blendConfidence, brain-client.cjs:1750-1756) reaches any person-facing text, and removes it there if it does.

### 5.10 Intake flows: file-a-source by flow (plan 412-06, D-05)

commands/file-meeting.md, commands/vault.md (import) and commands/research.md (file step) each gain one step: before filing, call the guarded brain_ask with `method_view {name: "file-a-source", depth: "next_step"}` and say Theo's returned lines word for word. This reuses the shim's method_view door (step 0c, lib/brain/method-context-reader.cjs:208-231). An empty step framework list reads "practice, no method named". Lesson claims read "owner tier, proposed", never confirmed. The plan checks the MCP `meeting` tool for Desktop parity (Tri-Polar rule).

### 5.11 Words leg: what ships in 412 and what ships at activation (plan 412-05)

Ships in 412 (inert while `words_leg` is false):
- Guard step 0d, step 1f with the four rows, and `needTextVerdict` (5.1).
- callTool `need_text`, the clinical exclusion, `needTextCall` and the ask() path (5.2).
- Seam tests that set the bit true in a test activations file (JOBK-23, JOBK-30, JOBK-39).

Ships only in the words_leg activation commit (after counsel, with the bit):
- The shim brain_ask schema field `need_text: z.literal(true).optional()` (scripts/mindrian-brain-mcp-client.cjs:292-312) and the handler change (:313-323): strip the key, apply the clinical exclusion before it drops the room shape, then call `brainClient.ask(question, {need_text: true, meaningDirective: true})` with no shape.
- The callers of `needTextCall`: commands/find-bottlenecks.md and commands/whitespace.md send the person's need as `question`; commands/persona.md sends hat, archetype, question and mission, never a name.
- The SKILL.md rule for when to mark a need, and `NEED_TEXT_OFF_LINE`.
So the model sees no words-leg field, rule or command step while the bit is false, and makes no refused call. JOBK-40 checks this in 412.

The end-to-end path after activation, for brain_ask:
1. Larry calls the shim `brain_ask` with `{question, need_text: true}`.
2. The hook runs the guard: step 0d strips `need_text`, step 1f decides the question.
3. The shim handler checks the clinical exclusion, strips the key and calls `ask()` with no shape.
4. `ask()` runs the paste cut, then `needTextVerdict`, then `callTool('brain_ask', {question}, {need_text: true})`.
5. callTool runs `classify` with `wire: true` and `needText: true`; step 1f decides again.
For find_bottlenecks, find_whitespace and persona_card the path starts at the command step, goes through `needTextCall` and then callTool (steps 5 only); no hook step applies because the plugin, not the model, makes the call.

## 6. Guard rows: summary table

| Tool | Required | Optional | Closed proofs | On failure |
|---|---|---|---|---|
| recommend_chain | problem_type, max_steps | shape; nest (wire) | problem_type enum; max_steps 1..6; shape by validateShapePacket and equal type; nest by 1e | block schema_invalid (fixed code); nest: block (1e classes) |
| commands_for_problem_type | problem_type | limit; nest (wire) | enum; limit 1..100; nest by 1e | block schema_invalid; nest: block |
| find_frameworks_for_problem_type | problem_type | none | enum | block schema_invalid; any nest: block nest_not_accepted |
| any tool, nest off the wire | | | | block nest_not_on_wire |
| any other tool, nest on the wire | | | | block nest_not_accepted |
| nest_contract | | | none | n/a (`{}`) |
| brain_ask, marked | question | none | 1f, needTextVerdict | bit false: block need_text_inactive; extra key: schema_invalid extra_key; shape: need_text_with_shape |
| find_bottlenecks, find_whitespace, marked | question | limit 1..50 | 1f, needTextVerdict | as brain_ask |
| persona_card, marked | hat, question | archetype, mission | hat and archetype in pinned enums; needTextVerdict on question and mission | as brain_ask; `name` or `surname`: schema_invalid extra_key |
| need_text key on a non-shim tool, on the wire, or not `true` | | | | block need_text_refused |

## 7. Canon text

### 7.1 Entry 45 amendment (owner signs, OR-412-4)

Append to Appendix D entry 45, after the activation sentence:

> **Amendment 1 (Phase 412, 2026-12-15, owner as Canon Custodian; ACTIVATION PENDING CONDITIONS).** The designated route is Theo's existing nest scope. Theo accepts it on three read-only reads: `recommend_chain`, `commands_for_problem_type` and `find_frameworks_for_problem_type`; the plugin sends it only on the first two. The scope is one optional object `nest` with exactly three values: `job_id` (one of the 20 closed job ids, pinned from Theo `nest_contract`), `section_kind` (one of the 12 closed section kinds, pinned from Theo `nest_contract`, derived from `job_id` alone and never from the person's current work) and `request_id` (a random UUID version 4 that the plugin mints per request and never stores; Theo's schema requires it and echoes it; it identifies no person and no matter). These values ride beside the `problem_type` that Part 8 already allows. A request carries the scope or the closed shape packet of the 2026-11-08 ruling, never both, unless counsel later rules otherwise. `phase_id`, `framework_id` and `cynefin_domain` are not sent in this amendment. The plugin picks the job by a fixed order of sources (the turn, then the active section, then the room goal) and keeps that choice local. Only the plugin's request function builds the scope, at the moment of sending; it refuses a scope from any caller, and the plugin guard blocks a scope off the wire, any other key, any value outside the pinned lists and any scope on another read. The plugin never sends the scope for a room in the medicine domain. Before each scoped request, and before each retry, the plugin checks that the destination is the hosted Theo, a build made from committed code, and a build that attests the property below; the check result is reused for at most 60 seconds. The property: Theo uses `job_id` in process memory to order and mark results and does not send it, its label, `section_kind` or `request_id` to its database, a log, a file or any other subprocessor. Every Theo build proves the property with an audit that records every value the database driver receives; a synthetic question marker must reach the driver in the same audit, so the audit is shown to see outbound values; only a build that passed carries the attestation; Theo deploys a build only after its checks pass. The route turns on only after the owner signs the Phase 412 evidence pack. Part 8 text is unchanged.

### 7.2 New entry 48: the need-text channel (ACTIVATION PENDING COUNSEL)

> 48. **Part 8 need-text channel: the person's own sentence on Theo question keys (owner ruling OR-412-3 and its clarification, 2026-12-15; ACTIVATION PENDING COUNSEL, not in force).** Scope: the sentence the person writes to describe what they need, sent to find methods by meaning, as the `question` of `brain_ask`, `find_bottlenecks` and `find_whitespace`, and as the `question` and `mission` of `persona_card`, which is called without a person's name. Theo uses the question on all four tools. Today the guard sends such text only when it reads as a generic methodology question. This channel would also send a first-person need sentence. Controls while built: one plugin switch (`words_leg`), shipped off; it can be turned on only by a commit to the plugin source that ships in a plugin release, and a user setting can only turn it off; while it is off, the model is shown no part of the channel and the plugin guard refuses a marked sentence before any request; only the plugin's own tools can mark a request, and the mark never goes on the wire; no shape packet and no other free value rides with the sentence; a room in the medicine domain never uses the channel; on each marked text the plugin runs, each on its own, the full default-deny scan (place names, emails, identifiers and the other content patterns), the credential rule, a 240 character cap, the confidentiality-word rule, the private-marker rule, the proper-name rules and the room-vocabulary rule, and relaxes only the rule that refuses first-person or possessive prose; no room artifact, file, meeting text or identifier is attached. Known processing: Theo sends question terms and word grams, and in meaning mode a vector derived from the question, to its graph database, a Theo subprocessor (412-THEO-LANE-READINESS.md; 412-THEO-LANE-BUILD.md). The Theo attestation of entry 45 does not cover this text. Activation is blocked until counsel rules on: the data that may be sent, the subprocessor processing (or an in-memory alternative of the counsel brief), retention, and the clinical and regulated personas of Part 8. Part 8 text is unchanged by this entry; the LOCAL -> BRAIN: NO invariant stands for every other flow.

Bump the canon version (v1.30 -> v1.31) in the same commit as both entries. Mirror to docs/CANON-PHASE-MAP.md.

### 7.3 Counsel brief (one page, plain English)

**History.** On 2026-12-02 you approved, with conditions, a channel (entry 45) to send fixed job codes to Theo, our method server. It is not in force yet. This brief asks you to confirm how we meet your conditions, and asks two new questions.

**How a request travels, in full.** The plugin on the person's computer sends one HTTPS request to Theo, hosted by Render. The request carries: the address `theo-mcp.onrender.com/mcp`; a random install number (32 hex characters, made from nothing about the person or the machine, the same for every request from one install); the runtime's standard software name; and the body, which names one Theo tool and its arguments. Render logs, for each request, the method, status, host, path, the sender's IP address, a Render request number, the software name, timing and size; we saw no body in its logs. Theo then reads its method database, hosted by Neo4j Aura. Render and Aura are Theo's subprocessors.

**What we ask.**
1. Confirm that the job-key route may go live as amended (Theo reads that already exist, three fixed values).
2. May the job code travel together with the shape packet you already allowed?
3. Rule on a new channel (entry 48) that would send the person's own need sentence to Theo to find a method.

**The job key, in one picture.** A librarian can sort the shelf faster if you say what job you are doing. We say the job as a code from a fixed list of 20 (for example `prepare-pitch`), a section code from a fixed list of 12 that follows from the job code alone (so it says nothing about where the person is working), and a random ticket number that changes for every request (Theo's form requires it, and Theo hands it back). No names, no text, no file. The plugin builds these three values itself at the moment it sends, and refuses to send them from anywhere else.

**What changed since your approval.**
- The route is Theo reads that already exist, not a new one.
- Two of those reads used to pass the job code on to the Aura database. After this phase Theo keeps the job code in its working memory for that one request and never passes it on.
- Every new Theo version runs an audit that records every value Theo hands to its database software. The audit proves the job code never gets there, and also proves the recorder works, because a test question must get there. Only a version that passed carries a pass mark, and Theo deploys a version only after its checks pass. Before each request with a job code, the plugin checks that it is talking to the hosted Theo, a version built from committed code, and a version with the pass mark. It reuses that check for at most 60 seconds.
- A room in the medicine domain never sends a job code.

**The combination question.** The shape packet you allowed on 2026-11-08 holds fixed-list values only (stage, role, domain, constraint categories). Today a request carries the job code or the shape packet, never both. Question: is the job code plus the shape packet, plus the install number above, still not linkable to a person? We believe fixed lists with no free text are not linkable, but entry 45 asks you to decide combinations.

**The evidence you will see before go-live.** Section 8 of the design, each item tied to the exact Theo version that goes live.

**The words channel.** A person types "I need to show investors the market is real". Today the plugin sends that only if it reads as a generic method question. The new channel would send the person's first-person sentence to four Theo tools: the method search, the bottleneck finder, the whitespace finder and the persona card (the card is made without any person's name).
- What Theo does with the words: on the method search it turns them into search terms and word groups and sends them to the Aura database to search; in meaning mode it also sends a number list (a vector) made from the words. The audit above records this on purpose: the words reach the database, and the pass mark does not cover them. You must rule on this.
- Alternative A (not built): Theo searches a copy of its method index inside its own process, so the words never leave Theo.
- Alternative B (not built; a Theo-side item outside this phase; we ask you to rule on it first): Theo fetches a candidate set from its database using only the problem type, a fixed value already allowed, then compares the sentence with those candidates in its own memory using its local meaning model. No term, word group, vector or job code leaves Theo.
- Controls in every form: shipped off and invisible to the AI model while off, turned on only by a plugin release, refused without any request while off, only the plugin's own tools can use it, never for a medicine-domain room, a length cap, and separate checks for place names, emails, identifiers, keys, confidentiality words, personal names and the person's own room words, and no files attached.
- We ask you to rule on: which form may go live, under which retention, and whether the clinical and regulated personas (HIPAA, FDA Part 11, IRB, attorney-client) must keep it off.

**What stays the same.** Part 8 itself does not change. Room content, meetings, files and decisions never go to Theo.

## 8. Evidence pack for activation (OR-412-5)

The owner signs as Canon Custodian on one file: `.planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-EVIDENCE-PACK.md`. The owner signs the mechanism once (the attestation gate), not a list of builds. The signature commit flips `job_key_channel` to true. `words_leg` stays false. Every item is bound to one release: the Theo build sha that is hosted when the owner signs ("the release sha").

| # | Item | Owner of proof | Proof |
|---|---|---|---|
| E1 | No forwarding of nest values on the release sha (D-09) | Theo lane | the audit (tests/unit/storage-audit.test.ts, recording driver at the driver boundary through the real executor, :990-1107 on dd8a5221) green in the CI run of the release sha: nest markers (job_id, job label, section_kind, request_id) absent from every Cypher parameter map, log, file and error text on success, mismatch, malformed input, timeout, driver failure and close failure; the brain_ask question marker present at the driver (positive control); plus one post-deploy run of synthetic markers against the hosted release sha, with Render and stderr logs inspected |
| E2 | No retention of nest values in Theo on the release sha | Theo lane | the same audit over stderr, files and caches; fixed error codes in place (8c9b4098, aba52e7e) |
| E3 | Operational metadata written down | Theo lane | a doc listing every log stream (Render request log fields as in 4.7, Theo stderr counts and timings), the Render plan and its retention, read from the Render dashboard |
| E4 | Aura settings written down | Theo lane | query log on or off, parameter capture, retention; read from the Aura console |
| E5 | Plugin guard and dispatch tests | plugin lane | JOBK-01 to JOBK-05, JOBK-27, JOBK-35 to JOBK-37 green, plus every suite in RESEARCH section 12 |
| E6 | Boundary scan | plugin lane | `node scripts/doctor.cjs --acceptance` Class O `agentshield-all-surfaces-clean` green, named in the pack as the canonical brain-boundary-scan (R5); plus a leg that classifies every scoped wire payload the 412 tests record |
| E7 | Clinical exclusion | plugin lane | `node tests/test-412-clinical-off.cjs` green. It asserts: (a) the committed activations file has `words_leg: false`; (b) with the channel bit true in the test seam, a fixture room whose STATE.md gives `domain_tag: medicine` makes recommend_chain and commands_for_problem_type requests whose recorded outbound bytes hold no `nest` key, and a marked need makes zero outbound requests (`need_text_clinical`); (c) the same fixture with `domain_tag: unknown` does send the nest block, so the test proves the exclusion and not a dead path |
| E8 | One live scoped answer per path, before the signature | plugin lane | with the channel bit true in a local test seam only (never committed), against the hosted release sha: one scoped recommend_chain (`nest.status: "scoped"`, Theo order kept), one `anchor_fulltext` tag lead, one claim line with its source; captured into the pack before the owner signs |
| E9 | Destination check passes on the release sha and fails on 7e28c4ad | plugin lane | the live theo_health of the release sha passes `destinationVerdict`; a recorded theo_health of 7e28c4ad (no `nest_no_forwarding`) fails it; the doctor class-m report shows `destination_verified: pass` |
| E10 | The property holds on every future build, and only checked builds deploy | Theo lane, jsagi-e5 | the audit job in .github/workflows/ci.yml (:26-56 on fd7483e1) runs on every push; `npm postbuild` writes the attestation only after a complete pass on a clean build (cc7e3c9e, dd8a5221); Render theo-mcp set to deploy only after CI checks pass (T7); one green hosted CI run on the release sha linked |

### Theo lane (Codex, with jsagi-e5 for Render)

Done on Theo local main f2a3c046 (not pushed; 412-THEO-LANE-BUILD.md and the round 2 import):
- T1 local ranking: recommend_chain and commands_for_problem_type fetch job-independent facts and rank in process memory before limits; unscoped output preserved (f06b07e6, 3da466c5; Theo C/recommend-chain.ts:1181-1198, :1274-1277; C/commands-for-problem-type.ts:378-398). Live Aura parity and response size: UNVERIFIED.
- T2 safe error codes: fixed codes replace free-form messages (8c9b4098, aba52e7e).
- T3 the recording-driver audit through the real executor for the three scoped reads and brain_ask (137d523d; tests/unit/storage-audit.test.ts:990-1107).
- E10 CI job (fd7483e1) and the health attestation `nest_no_forwarding` (cc7e3c9e, dd8a5221; src/mcp/health.ts:561-567).
- T4 (D-09) the nest-only audit with question positive controls (b6b0d4bc); `attested` is true on a clean f2a3c046 build.
- T5 (OR-412-3 clarification): find_bottlenecks and find_whitespace rank locally by the question's words before the limit (2d908b75); persona_card renders from an archetype, a question or a mission without a name (74c47fd7; `name` is now optional, `hat` stays required, Theo C/persona-card.ts:109-115); tests dd0baf4c and f2a3c046.

Running:
- Round 3: CI green on main (fix or quarantine tests/unit/influence-payload.test.ts and phase42-command-pws-grounding.test.ts).

Still to deliver:
- T5 remainder: serve PERSONA_HATS and PERSONA_ARCHETYPES in vocabulary_snapshot if they are not there, so the plugin can pin them (UNVERIFIED whether they are served); confirm the audit treats the question of find_bottlenecks and find_whitespace as a positive control.
- T6: E3 and E4 documents.
- T7 (go-live, after one green CI run on main, approved by jsagi-e5): the owner flips the Render theo-mcp dashboard setting to "After CI Checks Pass" (NEEDS_HUMAN at go-live). The fallback, a deploy hook called only from a successful main push job pinned to github.sha, is not planned. Until T7 a push of Theo main deploys at once; push only when an immediate deploy is acceptable.
- T8: a check that hosted search mode is `anchor_fulltext` on the release sha (D-07).
- T9 (outside 412, for counsel): a short feasibility note on alternative B of the counsel brief. No build in 412.
- T10: before each push, review every commit ahead of origin; never stage src/generated/*. No edit of the files 412-SYNC.md names. The anchor latency todo stays with jsagi-e5 unless the owner moves it.
- T11: Codex reviews each plugin plan diff as Goldfish and owner proxy (OR-412-6).

## 9. Requirements and acceptance tests

"The baseline string" means the wire string the plugin sends at commit 0ac2c2c81 (main at the date of this design), recorded once from that commit's code path and stored as a fixture. A row marked REMOVED keeps its number so references stay stable.

| ID | Requirement | Acceptance test |
|---|---|---|
| JOBK-01 | A minted nest block on each ranked read allows, on the wire, with the bit on | guard test: 2 tools x valid block with `wire: true` -> allow; reason names the nest |
| JOBK-02 | A bad nest block blocks with a fixed code, never ambiguous | guard test: unlisted job, section_kind not equal to the D-01 derivation, free-text section (`acme-pitch`, `Dana Levi`), non-UUID, uppercase UUID, extra key, missing key, block not an object -> block nest_invalid with a fixed code and no value |
| JOBK-03 | A nest block off the wire or on another tool blocks | guard test: `mcp__theo__recommend_chain`, the shim name and a claude.ai connector name + nest without `wire` -> nest_not_on_wire; brain_ask, method_claims, method_recipe, find_frameworks_for_problem_type + nest on the wire -> nest_not_accepted |
| JOBK-04 | Channel bit false blocks every nest block; unscoped calls unchanged | guard test with the activations file false: a valid block on the wire -> job_key_inactive; plain payloads keep today's verdicts (test-361, test-386 green) |
| JOBK-05 | Never both; shape alone allows; a shape with a different type does not | guard test: shape + nest on the wire -> nest_with_shape; shape alone -> allow known_tool_shape; shape type != problem_type -> schema_invalid code shape; callTool with a jobScope and a shape sends the nest block only and reports `shape_dropped: true` |
| JOBK-06 | No provenance field reaches the wire | stub fetch records the request body; nest keys are exactly 3; no wire string equals a provenance value |
| JOBK-07 | Order chat > nest > room > none; an invalid id falls through | unit test of jobScopeFor with all 16 presence combinations; every result has the one return shape of 5.3 |
| JOBK-08 | Unscoped bytes identical | recorded wire strings for the 3 reads with no job, with the channel bit false, with an unverified destination and with a clinical room: each equal to the baseline string; test-411-byte-identity green |
| JOBK-09 | Mismatch gives one unscoped call, no loop, on both callers | stub returns mismatch job_not_in_canon: the suggest_next case and the FeyMinto case each make exactly 2 dispatches, the second unscoped, provenance `reason: canon_mismatch:job_not_in_canon`, and FeyMinto shows the unscoped chain; no file is written |
| JOBK-10 | suggest_next reads the job before the chain offer | test-c8j green; new test: a room with a goal job makes a scoped recommend_chain dispatch |
| JOBK-11 | section_kind derives from job_id alone | unit test with the pinned canon fixture: design-solution -> solution-design; understand-market -> market-analysis (first in Theo's order); prepare-pitch -> strategy; the same job with any active section gives the same section_kind |
| JOBK-12 | Pin carries nest_contract with Theo's names; refresh writes it; --check validates it | fixture snapshot test; `--check` exits 0 on the new pin, exits 4 on the old digest, and fails when `nest_contract.user_jobs` differs from `user_job_ids` or the sections give fewer than 12 kinds |
| JOBK-13 | Doctor WARNs on vocabulary_sha256, canon sha and personas drift; class-m reports the destination verdict | doctor module test with three fixtures; class-m test with a passing health, a 7e28c4ad health and a timeout |
| JOBK-14 | Tag leads carry anchor_kind and anchor_status, never rank or score | projection test on an anchor_fulltext fixture; test-261213-dnf and 411 projection green |
| JOBK-15 | tag_miss set only on a miss | fixtures: tag hit (no key); named row with zero leads (no key); anchor_fulltext with no named row, no lead and candidates.fulltext 0 (tag_miss true); lexical + anchor_unavailable (tag_miss true + reason); lexical + vector_unavailable (unchanged) |
| JOBK-16 | Job-fit words follow Theo's order, come from JOB_FIT_WORDS and use no number | offer test: serves_job -> clause; none -> no clause; offer chain order equals Theo's chain order; no digit in any words string; chain-recommender and SKILL.md hold no copy of the strings (grep) |
| JOBK-17 | Claim line carries source, holder, contest and conditions; no score or count | projection test (anchors, held_by, contested_by, conditions, counter_conditions) plus reply-shape test |
| JOBK-18 | Draft statements never get the ruled tag | reply-shape test on a draft anchor_status row |
| JOBK-19 | Recipe offer speaks say and next_move_line word for word | offer test |
| JOBK-20 | file-a-source offered by flow at file-meeting, vault import and research file | command text test plus one shim method_view test that accepts empty step frameworks |
| JOBK-21 | Face says the job was sent only when it was, and why not when it was not | updated test-36925-theo-face legs for each reason; lines equal FACE_JOB_LINES |
| JOBK-22 | Words leg off: a marked need is refused with zero outbound requests, at the guard | test: callTool with need_text on each of the four tools, needTextCall, ask() with need_text, and a hook payload `{question, need_text: true}` on the shim name all end in `need_text_inactive` from the guard; a stubbed fetch counts 0 requests |
| JOBK-23 | Words leg on (test seam only): every needTextVerdict check runs | guard test: email -> content_set; place name (Haifa) -> content_set; credential token -> content_set; over 240 -> need_text_over_cap; "our confidential launch plan" -> need_text_confidential; private marker -> private_marker; unknown proper name -> need_text_name; room-lexicon term -> room_content; pasted quote -> pasted_text; body -> body_shape; first-person need sentence that is edge_rule today -> allow need_text; with a shape -> need_text_with_shape; extra key -> schema_invalid extra_key; `need_text` on a non-shim tool, with wire true, or not `true` -> need_text_refused |
| JOBK-24 | Canon entries 45 amendment and 48 present, version bumped, no dash | canon text test (grep) plus the existing canon release test |
| JOBK-25 | Every new or widened pick-list key has a test, and the arm 8 tripwire stays green | test-396-compose-envelope green; new arm per key |
| JOBK-26 | Live gate: E8, E9 and E10 captured on the release sha before the signature; bits as signed | 412-07 live script output stored in the evidence pack |
| JOBK-27 | Unverified destination: no nest block is sent | tests: MINDRIAN_BRAIN_URL override -> origin; `served_as: stdio` -> not_hosted; `dirty: true` -> dirty; `nest_no_forwarding.attested: false` -> not_attested; a recorded 7e28c4ad health (no `nest_no_forwarding`) -> not_attested; build_sha != build_stamp.sha -> attestation_sha; health timeout at 1500 ms -> health_unreachable; stale cache: a cached pass older than 60 seconds is re-read and a failing re-read sends unscoped; within 60 seconds the cache is used; a negative result is cached 60 seconds (one health read, not one per dispatch); a retry attempt after the cache turns negative goes unscoped; in every case the wire string equals the unscoped string and the provenance carries the reason |
| JOBK-28 | One picker, one minting point, one activation reader | grep test: `CORE_SECTIONS` is not read on the theo-ask.cjs wire path; `crypto.randomUUID` for a nest block appears only in callTool's scoped dispatch; `part8-activations.json` is opened only in part8-egress-guard.cjs; jobScopeFor reads no activation bit |
| JOBK-29 | find_frameworks_for_problem_type never carries a nest block | FeyMinto plan test: with a job scope available, the find_frameworks request body equals `{problem_type}` |
| JOBK-30 | Words leg end to end (test seam only) | with the bit true in the seam and the activation-commit shim change applied in the test: the hook verdict on `{question, need_text: true}` (shim name) uses 1f; the shim reaches the stubbed fetch with `{question}` only (no need_text, no shape) and `need_text` in call options; needTextCall for find_bottlenecks and persona_card reaches the stubbed fetch with the exact 4.6 bodies |
| JOBK-31 | The side panel shows no count | tierWords test: corpus tier with counts gives the tier words only; no digit in panel tier text |
| JOBK-32 | E7 clinical exclusion check | `node tests/test-412-clinical-off.cjs` green (E7 a, b, c) |
| JOBK-33 | REMOVED in r5 (no run-time event file) | none |
| JOBK-34 | REMOVED in r5 (hitl_why does not change) | none |
| JOBK-35 | Exact schemas on job-bearing reads, fixed codes; no plugin alias output is off-enum | guard test on every scope: `{problem_type: "prepare-pitch", max_steps: 6}` -> schema_invalid problem_type; `{problem_type: "IllDefined", max_steps: 6, job_id: "prepare-pitch"}` -> schema_invalid extra_key with no key name in the verdict; commands_for_problem_type + `job_id` -> same; `Trinity` -> schema_invalid problem_type; every valid unscoped payload of RESEARCH section 1.3 keeps its verdict; and a test that runs every value of the plugin's problem-type alias tables (`_brainProblemTypeAliases`, brain-client.cjs:3381-3392, and FeyMinto's LENS_TO_THEO_ID) through `_normalizeBrainProblemType` and asserts each output is in RECOMMEND_CHAIN_PROBLEM_TYPES |
| JOBK-36 | Guard decides the raw arguments exactly as sent | guard test: a nest block whose `job_id` holds a fullwidth or zero-width variant of a pinned id -> block (no normalization rescues it); a rest of `{}` beside a nest block -> block schema_invalid |
| JOBK-37 | A nest block from a caller never leaves | callTool test: args with own key `nest` from FeyMinto, recommendChain or an exported-callTool caller -> nest_not_accepted, zero outbound requests |
| JOBK-38 | One request_id per dispatch | callTool test: two scoped dispatches carry two distinct request_ids; the HTTP retries of one dispatch carry the same request_id; no request_id in provenance or handles_fingerprint |
| JOBK-39 | The three non-ask words rows (test seam only) | guard test with the bit true: find_bottlenecks `{question, limit: 10}` -> allow need_text; `limit: 51` -> schema_invalid limit; find_whitespace the same; persona_card `{hat, question, mission}` -> allow; with `name` or `surname` -> schema_invalid extra_key; hat outside the pinned enum -> schema_invalid hat; an unpinned enum (pin without persona enums) -> block |
| JOBK-40 | No model-facing words-leg surface in 412 | grep test on the 412 tree: the shim brain_ask schema has no `need_text`; SKILL.md has no words-leg marking rule; commands/find-bottlenecks.md, commands/whitespace.md and commands/persona.md call no needTextCall; `words_leg` is false in data/part8-activations.json |

## 10. Plan split (waves, tests first)

Each plan: tests first, then code, then Codex diff review. Plugin plans run on main (no branch).

- Wave 1 (no Theo dependency, parallel):
  - 412-01 Guard: activation reader and file (both bits false), pin enums, raw-payload capture, exact schemas with fixed codes, step 0d, step 1e (wire only), recommend_chain shape key, nest_contract row, step 1f with the four rows and needTextVerdict. JOBK-01..05, 22 (guard part), 23, 28 (reader part), 35, 36, 39. Canon Custodian review on the diff.
  - 412-03 Tag leads and tag miss: projection and meaning block. JOBK-14, 15.
- Wave 2 (in order: 412-02 first, then 412-04):
  - 412-02 Pin and doctor: refresh writes nest_contract and the persona enums; validateMethodPin; doctor WARNs; class-m destination field. JOBK-12, 13. The `--live` run waits for the Theo lane deploy of T1 to T5; the code and fixtures do not.
  - 412-04 Job key: jobScopeFor, callTool front check and scoped dispatch (channel, clinical rule, verified destination, minting, shape drop, retry re-check, provenance), destinationVerdict, suggest_next flip and input, FeyMinto plan, scopedWithFallback, chain offer words, face lines. JOBK-06..11, 16, 21, 27, 28 (picker and minting part), 29, 32, 37, 38. It needs 412-01 and the pin shape of 412-02.
- Wave 3:
  - 412-05 Larry wording, the Theo layer and the inert words-leg code: widened pick-lists, wording constants, tierWords without counts, SKILL.md rules (no words-leg rule), callTool need_text, needTextCall, the ask() path, the _blendConfidence check. JOBK-17..19, 22 (caller part), 25, 30, 31, 40.
  - 412-06 file-a-source by flow. JOBK-20.
  - Canon commit: entry 45 amendment and entry 48, v1.31. JOBK-24. The owner signs the amendment text.
- Wave 4 (final gate, owner):
  - 412-07 Theo T4 to T8 done and T7 (Render after CI) applied with jsagi-e5; evidence pack assembled (E1 to E10) against the release sha; E8 captured before the signature; owner signs; the signature commit flips `job_key_channel` to true. `words_leg` stays false. JOBK-26. Release notes and README refresh. A real-room run read by the owner.
- Later, outside 412: the words_leg activation commit after counsel (the 5.11 activation list).

## 11. Alternatives Considered

| # | Option | Decision | Reason |
|---|---|---|---|
| A1 | A list of signed Theo build shas in the plugin (r2, r3) | Rejected | Every Theo deploy would go dark for job scoping until a plugin release with the new sha reached users (dark time). The 60 second cache meant the per-build test was the real gate anyway. The attested property (5.2, 8) keeps the guarantee without the dark time. |
| A2 | section_kind from the active nest section (r1 D-01) | Rejected | It puts room state on the wire, and Theo does not order by section_kind (RESEARCH section 4). |
| A3 | An environment variable that turns a bit on | Rejected | A stray setting could open a counsel-gated channel. Env can only force off. |
| A4 | A theo_health read on every scoped request, with no cache | Rejected | One more round trip per scoped request, up to the 20 second default timeout (brain-client.cjs:48). A 1,500 ms cap plus a 60 second cache, backed by the per-build audit, is chosen. |
| A5 | No request_id | Not possible | Theo's schema requires all three keys (Theo C/nest-scope.ts:91-99). |
| A6 | A new dedicated Theo route | Rejected | OR-412-4: reuse the existing nest reads. |
| A7 | The picker or callers build the nest block (r1 to r3) | Rejected | Exported callTool callers and the model could bypass the picker's checks (codex_critic_report.md Blocker 4). callTool mints the block. |
| A8 | Decline a bad nest block or an unknown key to `ambiguous` | Rejected | The plugin wire proceeds on `ambiguous` (RESEARCH R1, section 1.3). |
| A9 | Send the nest block on find_frameworks_for_problem_type | Rejected | Theo answers not_derivable; no order change. |
| A10 | A `job_key_with_shape` switch now (r2 to r4) | Rejected | Speculative: no counsel answer exists. The fixed rule "never both" holds until counsel rules; a switch comes with that answer. |
| A11 | Words-leg rows for find_bottlenecks, find_whitespace and persona_card removed (r4) | Reversed | Owner answer "Fix Theo too" (OR-412-3 clarification): Theo will use the question and persona_card works without a name (T5), so the rows return. |
| A12 | Relax every edge_rule cause on need text | Rejected | It would pass confidentiality words and names (codex_critic_report.md Blocker 6). Only first-person and possessive prose is relaxed. |
| A13 | Words leg sends a local vector to Theo (handoff option 2) | Rejected for 412 | A vector derived from room text is still derived room data; it needs its own ruling. |
| A14 | Keep the clinical exclusion as a test of a mark | Rejected | The mark is always removed before the wire, so such a test proves nothing (codex_critic_report.md Blocker 5). E7 checks real outbound bytes. |
| A15 | A run-time telemetry file for scope events (r3, r4) | Rejected | It breaks the suggest_next "no write of any kind" fence (sensors.cjs:538). The doctor reads the destination live (class-m, 5.6) and canon drift through the sha WARN. |
| A16 | Show the words-leg field and rule to the model while the bit is off (r4) | Rejected | Every stated need would make a refused call. The model-facing parts ship with the activation commit (5.11). |
| A17 | An attestation that also covers question text (Codex's stricter rule, 412-THEO-LANE-BUILD.md) | Rejected by D-09 | Question text is known to reach Aura, is disclosed to counsel and is the words leg, which stays off. The question marker becomes a positive control. |
| A18 | Deploy the exact CI-tested artifact, or verify a signed CI receipt bound to the build digest (412-THEO-LANE-BUILD.md "Health") | Deferred | Stronger than a build self-report. For 412 the self-report plus "deploy only after CI passes" (T7) is the gate; L9 records the residual risk. |

## 12. Risks and Mitigations

| # | Risk | Mitigation |
|---|---|---|
| R1 | A bad nest block or an unknown key goes out as `ambiguous` | Block with fixed codes; exact schemas (5.1); JOBK-02, 35, 36 |
| R2 | Theo forwards job values to Aura | T1 done locally; attestation gate; E1, E10; JOBK-27 |
| R3 | Every question already reaches Aura as terms and grams | Words leg off and invisible; entry 48 and the counsel brief state it; the attestation does not claim it (D-09) |
| R4 | Personas drift between the plugin and Theo canon | Doctor WARN; section_kind from the Theo pin only; O2 |
| R5 | No script named brain-boundary-scan | E6 names the doctor Class O check |
| R6 | The shaped recommend_chain call is ambiguous today | The shape key joins the typed arm (5.1) |
| R7 | Face tests pin the "not sent" lines | Changed in the same commit (5.8) |
| R8 | The pin is stale | 412-02 re-pin after the Theo lane deploy |
| R9 | Render keeps request metadata, including the client IP | E3 writes it down; the counsel brief shows it (7.3) |
| R10 | Hosted tag search on | D-07 check on the release sha (T8) |
| L1 | brain_ask about 180 ms slower at p50 (412-SYNC.md:24) | Not a 412 change; 412 adds no brain_ask call on suggest_next |
| L3 | The hosted build 7e28c4ad has no attestation | The destination check refuses it until the T1 to T5 build (f2a3c046 or later) is deployed after T7 (E9, JOBK-27) |
| L4 | Off-enum problem types (`Trinity`, `Compass`, unmapped tokens) now block on job-bearing reads | Theo matches nothing for them (Theo C/recommend-chain.ts:47-50); JOBK-35 proves the plugin's own alias outputs stay in the enum |
| L5 | The theo_health read adds latency to suggest_next | Capped at 1,500 ms, retryMax 0, cached 60 seconds pass or fail |
| L6 | A 60 second window after a Theo deploy | Every deployed build carries the property through the per-build audit, once T7 makes Render deploy only after CI passes |
| L8 | A room with no readable STATE.md counts as clinical | Fail closed: no nest block, no need text; such a room still gets unscoped answers |
| L9 | The attestation is a build self-report | `postbuild` writes it only after a complete pass on a clean build, and only CI-passed commits deploy (T7); A18 records the stronger option |
| L10 | Until T7, a push of Theo main deploys at once, and since T4 a clean f2a3c046 build reports `attested: true`, so a push before T7 can open the plugin gate on a build CI never passed | No push of Theo main before one green CI run on main and T7 (jsagi-e5 approval, owner flips the Render setting); T10 push discipline; the plugin bit `job_key_channel` stays false until the signature in any case |
| L11 | The audit records at the driver boundary with a recording driver through the real executor, not a live Aura session | E1 adds a post-deploy synthetic-marker run against the hosted release sha; Codex (T11) confirms the boundary covers every parameter path |

## 13. Open items

- O2 (owner, Theo canon): personas drift (R4). Recommendation: re-sync Theo's section-job canon from the plugin at the next Theo canon sync and set `ratified` only after the owner ratifies. It does not block 412.
- O5 (counsel): the combination question and the words-leg form (7.3). Neither blocks the 412 release; `words_leg` stays false and "never both" holds.
