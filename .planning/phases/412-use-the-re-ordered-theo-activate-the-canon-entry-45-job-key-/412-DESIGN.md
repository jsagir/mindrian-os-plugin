---
phase: 412
kind: EGM Elephant design (for Goldfish review, then /gsd-plan-phase)
date: 2026-12-15 (all times UTC)
reads: 412-CONTEXT.md (OR-412-1..7, D-01 revised, D-02..08), 412-RESEARCH.md (facts, file:line), 412-THEO-DIGEST.md, 412-THEO-LANE-READINESS.md, 412-SYNC.md, egm-review/zoom_out_report.md, egm-review/comprehension_report.md, egm-review/critic_report.md and egm-review/codex_critic_report.md (Resolution sections)
canon_parts: 8, 9, 11, 12
status: DRAFT r4 (stage 5, 6 and 7 resolutions applied), not yet re-reviewed
---

# 412 Design: use the re-ordered Theo and activate the entry 45 job key

Each fact in this design carries a file and line in place, or a pointer to 412-RESEARCH.md (R-numbers and section numbers refer to that file), or a 412-SYNC.md line. A statement without a source is a design decision, not a fact.
Plugin paths are relative to /home/jsagi/dev/MindrianOS-Plugin. Theo paths are relative to /home/jsagi/Theo. "Theo C/" means Theo src/mcp/content/.

## 0. Read this first

### 0.1 Glossary

| Term | Meaning |
|---|---|
| PWS | Problems Worth Solving, the method the plugin teaches. |
| Larry | The plugin's teaching persona in chat. Larry says Theo's material to the person. |
| Theo | The remote method server (theo-mcp.onrender.com). It holds the PWS method graph and answers MCP tool calls. Also called "the Brain". |
| Aura | The hosted Neo4j database Theo reads. A Theo subprocessor. |
| Render | The host that runs Theo. It keeps request logs. |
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
| token_class | The guard's closed label for why a string was blocked (5.1, step 1f). |
| Step 0c | The guard step that strips brain_ask `method_view` on the shim scope before the scan (part8-egress-guard.cjs:2584-2596). |
| method_view | A shim brain_ask argument that reads one recipe or method locally. It never goes on the wire. |
| Nest | One section folder of a room with a declared job. |
| Nest block | Theo's optional three-handle object named `nest` on a ranked read (4.1). |
| Active nest section | The section the person is working in now (the `section` argument or the session focus). It stays local. |
| Job | One of 20 closed user-job ids, for example `prepare-pitch`. |
| Serve a job | Theo marks a method or command `job_fit: serves_job` when a stored command or a ruled job statement links it to the job (Theo C/job-fit.ts:440-451). |
| Chapter | A PWS book chapter node in Theo. find_frameworks_for_problem_type returns chapters. |
| Pin | data/theo-method-pin.json: the local copy of Theo's closed lists, written only by scripts/refresh-framework-names.cjs. |
| Shape packet | The closed-vocabulary problem shape (problem type, stage, role, domain tag, constraint categories) that the 2026-11-08 owner ruling allows beside a generic question (lib/core/brain-shape-packet.cjs:354-395). |
| Ranked reads | recommend_chain and commands_for_problem_type: the two Theo reads that put job-serving rows first when they get a nest block. |
| not_derivable | The job-match basis Theo returns on find_frameworks_for_problem_type: a chapter has no job, so the order does not change. |
| FeyMinto | The plugin's per-nest face (lib/core/feyminto/). It asks Theo four reads per nest and shows what Theo said. |
| Tag lead | A Theo search row with `matched_via: anchor_text`: a method found from its tags. A lead, never a method the person named. |
| anchor_fulltext | Theo brain_ask `search_mode` when tag search ran. |
| by_step | Theo's per-step job-fit facts on a scoped recommend_chain answer. |
| TIER_WORDS | The plain source phrases in lib/core/theo-additive-keys.cjs:43-48. |
| Attestation | A Theo-reported fact, compiled into a build only after that build passed the real-driver no-forwarding test (4.6, 8). |
| Verified destination | The plugin's check, inside callTool, that the Theo it is about to call is the hosted origin, a clean build and carries the attestation (5.2). |
| Doctor | scripts/doctor.cjs and its modules in lib/core/doctor/, the plugin health check. |
| Goldfish | A fresh reviewer agent with no conversation context (EGM method). |
| RELEASE-DONE | The message from the Theo release session (jsagi-e5) that freed Theo pushes (412-SYNC.md:20-21). |

### 0.2 Live state (2026-12-15, 412-SYNC.md:20-24)

- Hosted Theo is build 7e28c4ad5f14f1ba16118588abece1d4f1bcb858 with THEO_ANCHOR_SEARCH=1 and hybrid search unset. brain_ask answers `anchor_fulltext` live (412-SYNC.md:22).
- vocabulary_sha256 (11a19102...) and nest_contract are unchanged by Theo Phase 58 (412-SYNC.md:23). The pin is still stale (R8); plan 412-02 re-pins it.
- jsagi-e5 reports brain_ask question calls about 180 ms slower at p50 with tag search on (412-SYNC.md:24; the measurement belongs to the Theo Phase 58 gate, not to this phase). 412 adds no brain_ask call on the suggest_next path. It adds one capped theo_health read there, cached 60 seconds (5.2).
- The Theo freeze is lifted (412-SYNC.md:21).
- 7e28c4ad does not have Theo lane task 2: on that build the ranked reads still send job values to Aura (412-THEO-LANE-READINESS.md "Nest flow"). It has no attestation, so the verified-destination check refuses it (JOBK-27).

### 0.3 The locked rulings, one line each

Owner rulings (locked):
- OR-412-1 Tag leads: a tag-search row is a lead, never a named method and never a claims target; project its anchor_kind and anchor_status; read candidates.fulltext; set tag_miss.
- OR-412-2 Job by relevance: per call, the job comes from the chat turn, else the active nest, else the room goal, else none (unscoped, today's bytes); the source stays local.
- OR-412-3 Words: the person's need text goes to Theo too, through a new canon entry and a counsel brief, behind its own off switch until counsel answers; the rest of 412 ships without it.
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
Also recorded: the CTO call of 2026-12-15 (jsagi-04): Theo must not forward job_id or its label to Aura; and the stage 5, 6 and 7 review resolutions, applied in this r4.

## 1. Plain picture

Theo can sort its shelf by the job the person is doing. Today the plugin never says the job.
After 412 the plugin can say the job as one nest block: a job id, a section kind that follows from the job id, and a random request id. callTool builds the block itself, at the moment it sends, and only to the two ranked reads.
callTool sends the block only to the hosted Theo, on a clean build that attests it never forwards these values. It never sends the block for a clinical room. It sends nothing new until the owner signs the evidence pack.
Once Theo lane task 2 is deployed, Theo keeps the job in process memory (RAM, for one request) to put serving methods first and does not pass it to its database. Larry then says why a method is first, in plain words, with no score.
While counsel has not ruled, a call carries the nest block or the shape packet, never both.
The person's own words (the words leg) are built, but while the switch is off a marked need is refused and nothing is sent.

## 2. Goals and Non-Goals

Goals:
- G1. The person's job reaches Theo's two ranked reads as closed handles, and Theo's job-first order reaches Larry as plain words.
- G2. Tag-search rows, claims, biases, recipes and job-fit reach Larry as sourced lines, never scores or named methods.
- G3. The pin matches live Theo, including nest_contract.
- G4. The words leg is built, tested and off.
- G5. The owner can sign activation on release-bound evidence.

Non-Goals:
- No second resolver or ranker of methods. Theo's order is the order.
- No new reach, no new Theo route, no new Theo tool.
- No Theo canon ingest and no fix of the personas drift (O2).
- No words-leg caller for find_bottlenecks, find_whitespace or persona_card (12, limit L2).
- Deferred: Theo meaning search only on a tag miss (Theo gate); the 30-question blind test of tag-search recall (Theo); alternative B of the counsel brief (Theo lane note only).

## 3. Design rules

1. One order: Theo's. The job-key picker (5.3) picks a job by a fixed order of sources. It never orders methods.
2. Closed handles only, built in one place. Only callTool mints a nest block (5.2). A nest block from any caller, the model included, is blocked.
3. A bad or unexpected payload on a job-bearing read is BLOCKED with a fixed code, never declined to `ambiguous` (R1, Codex B2).
4. Unscoped calls keep their exact bytes. A scoped call appends one key, `nest`, last.
5. Three committed bits in one file, all shipped as false: `job_key_channel` (entry 45), `job_key_with_shape` (the combination, pending counsel) and `words_leg` (entry 48). The environment variable `MINDRIAN_PART8_FORCE_OFF` can force a bit to false. It cannot set one to true. A bit becomes true only through a commit to the plugin source that ships in a plugin release. The guard owns the one reader (5.1).
6. No score, rank, tier name or count reaches the person, in Larry's words or on the side panel. Theo's counts are read to choose words, then dropped.
7. The active nest section never goes on the wire (D-01). No clinical room ever sends a nest block or a need text.
8. Every plugin-authored wording string of this phase lives in lib/core/theo-additive-keys.cjs, beside TIER_WORDS. Theo's own returned lines (recipe `say`, `next_move_line`) are quoted, not authored.
9. Run-time WARNs go to one count-only telemetry file that the doctor reads (5.6). No room write.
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
Shaped and scoped: only when `job_key_with_shape` is true (counsel). While it is false, a dispatch that holds both sends the scoped form. The nest block is kept because it orders the chain; the shape on recommend_chain only adds two source labels (`problem_type_source`, `rung_source`) and a type check (Theo C/recommend-chain.ts:1164-1178 in the Theo working tree of 2026-12-15, which Codex is editing; :1185-1199 at the stage 7 review). The drop is recorded in the dispatch provenance as `shape_dropped: true` (5.2).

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

Both `{}`. nest_contract is read by the pin refresh only (5.6). theo_health is read by the verified-destination check (5.2).

### 4.6 Words leg (built, off)

When `words_leg` is true, the one caller (5.11) sends:
```json
{"question":"I need to show investors the market is real"}
```
No `shape`, no `need_text` key, no other key. The mark `need_text` lives only in local call options. When `words_leg` is false, a marked need is refused before any request (zero outbound requests).

### 4.7 The whole request envelope (for counsel)

Every Theo request is an HTTPS POST to `https://theo-mcp.onrender.com/mcp` (brain-client.cjs:41, :619-631) with:
- headers `Content-Type: application/json`, `Accept: application/json, text/event-stream`, and `x-theo-install-id: <32 hex>` (a random 128-bit value per install, derived from nothing; lib/core/install-id.cjs:20-30, :63); the runtime's default user agent;
- body `{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":<tool>,"arguments":<one object of 4.1 to 4.6>}}`;
- what Render logs about each request: method, status, path, client IP, Render request id, user agent, timing and response size, no body seen (412-THEO-LANE-READINESS.md "Render and hosted flag").

## 5. Change per module

### 5.1 lib/core/part8-egress-guard.cjs (plan 412-01)

**Activation reader (one owner).** The guard owns it and exports `activation(name)`. Senders call it; no second reader exists. File `data/part8-activations.json`:
```json
{"schema":"mos.part8-activations/2","job_key_channel":false,"job_key_with_shape":false,"words_leg":false}
```
Read once with fs.readFileSync (no require; the hook module count stays flat). Unreadable or malformed means every bit false. `MINDRIAN_PART8_FORCE_OFF=job_key_channel,job_key_with_shape,words_leg` forces the listed bits false. Test seam `_resetActivationsForTest(path)`.

**Pin enums.** `_loadMethodPinEnums()` gains `section_kinds` (the `section_kind` values of `nest_contract.section_job_canon.sections`) and `section_for_job` (the D-01 map). A pin without them gives empty sets (fail closed).

**Raw payload.** Step 0 normalizes every string leaf (part8-egress-guard.cjs:2582, :1650-1659). Steps 0d, 1e and the exact-schema rule below decide on the raw payload exactly as callTool will send it, captured before step 0, as `typedPayload` already is for theo_method_step (:2580-2581).

**Exact schemas on job-bearing reads (Codex B2).** For recommend_chain, commands_for_problem_type and find_frameworks_for_problem_type, on every scope, a payload that the typed arm does not prove is BLOCKED with class `schema_invalid` and one fixed `code`: `extra_key` (an unknown key; the key name is never echoed, because a key name can carry user text), `problem_type` (not in RECOMMEND_CHAIN_PROBLEM_TYPES, :500-503), `max_steps`, `limit` or `shape`. It is never declined to `ambiguous`. Valid unscoped payloads keep today's verdict and bytes (JOBK-08). Behaviour change: an off-enum problem_type such as `Trinity` or `Compass`, sent with a disclosure today, now blocks; Theo treats both as meta-categories and matches nothing for them (Theo C/recommend-chain.ts:47-50).

**recommend_chain arm (:629-644)** gains one optional key, `shape`. Proof: `validateShapePacket(shape).ok === true` and `shape.problem_type === payload.problem_type`, through the existing lazy `_loadShapePacket`. Today's shaped call becomes a proven allow instead of an ambiguous disclosure. The arm stays before framework_step, framework_techniques and case_story (test-361 leg 5).

**Step 0d, need_text.** Next to step 0c. On a payload with own key `need_text`:
- tool name is a shim brain_ask name (`_isShimBrainAsk`), `opts.wire !== true`, value exactly `true`, and `activation('words_leg') === true`: remove the key and set `needText = true` for this verdict;
- same, but `words_leg` is false: block `need_text_inactive`;
- any other case (another tool name, `opts.wire === true`, any other value): block `need_text_refused`.
On the wire path, `needText` comes only from `opts.needText`, which callTool sets (5.2).

**Step 1e, nest arm (on the wire only).** After 1d and before step 2. Step 1 (the default-deny scan of the whole payload) still runs first and is unchanged.
```
1e. if raw payload has own key `nest`:
      if opts.wire !== true:                         block nest_not_on_wire        // every hook scope
      if opts.nestMinted !== true:                   block nest_from_caller        // callTool did not build it
      base = _typedToolBase(toolName)
      if base not in RANKED_READS (recommend_chain, commands_for_problem_type):
                                                     block nest_not_accepted
      if activation('job_key_channel') !== true:     block job_key_inactive
      if raw payload has own key `shape` and activation('job_key_with_shape') !== true:
                                                     block nest_with_shape_inactive
      p = _proveNestBlock(raw.nest)    // exact 3 keys in order; job in user_job_ids;
                                       // section_kind === section_for_job[job]; UUID v4 pattern
      if !p.ok:                                      block nest_invalid, code p.code   // extra_key | job_id | section_kind | request_id | not_object
      rest = raw payload without `nest`
      if !_proveKnownToolShape(rest, toolName):      block schema_invalid, code as above
      allow known_tool_shape, reason 'nest: closed handles'
```
- The rest is proved by the tool's own exact arm, not by full classify, so a rest of `{}` cannot pass as an empty payload (Codex B3).
- `opts.nestMinted` is an in-process option. Only callTool sets it, after it minted the block (5.2). The hook never sets it.
- find_frameworks_for_problem_type is not in RANKED_READS: the plugin never sends it a block (4.4).

**New TYPED_READ_TOOLS row** `nest_contract: {kind: 'handle', required: [], optional: [], fields: {}}` (D-02). `{}` already allows at step 1b; the row documents the read.

**Step 1f, words leg, and the export `needTextVerdict(text, opts)`.** Placed before step 1d. Runs only when `needText === true` and the tool base is `brain_ask` (`WORDS_LEG_TOOLS = {brain_ask: ['question']}`).
- A `shape` key present: block `need_text_with_shape`.
- Any key other than `question`: block `schema_invalid`, code `extra_key`.
- `question`: decided by `needTextVerdict`.

`needTextVerdict(text, opts)` is one implementation, also called by brain-client `ask()` (5.2). Each check runs on its own, in this order; the first block wins:
```
1  not a non-empty string:                                     block need_text_empty
2  scanForContent({q: text}).hit:                              block content_set      // place names, emails, identifiers, the default-deny list
3  _hasOpaqueSecretToken(text):                                block content_set
4  text.length > 240:                                          block need_text_over_cap
5  PRIVATE_CONFIDENTIAL.test(text) (:1796):                    block need_text_confidential
6  _hasPrivateMarker(text, shape) (:2125):                     block sprouts_required, token_class private_marker
7  _hasUnknownProperName(text, false) (:1945) or _scriptEdgeRule(text) (:1907):
                                                               block need_text_name
8  room status unavailable:                                    block room_check_unavailable
9  matchLexicon(text, lexicon) hit (part8-room-lexicon.cjs:766):
                                                               block room_content, token_class from TOKEN_CLASSES
10 classifyShape(text): quoted -> block sprouts_required pasted_text; body -> block sprouts_required body_shape
11 t = theoVerdict(text, ...):
     allow                                   -> allow need_text
     sprouts_required with token_class edge_rule -> allow need_text
     any other block                          -> return t
```
- Why the scan runs on the text itself: today the brain_ask free-text key is blanked before `scanForContent` (:2452-2471, :2603-2606) and decided only in theoVerdict (:2660-2664).
- The real token classes. `TOKEN_CLASSES` (:1746-1749) for `room_content`: room_term, claim, person, venture_name, room_name, room_file, private_context, identifier, name. The five `sprouts_required` classes, `SR_REASONS` (:2084-2090): body_shape, edge_rule, private_marker, room_check_unavailable, pasted_text.
- What the leg relaxes, and only this: in step 11, `edge_rule`. theoVerdict raises edge_rule for a prose pattern hit (`_hasProseHit`, :2130, used at :2176), a first-person statement (part8-sprout-shape.cjs:761), a private possessive (`PRIVATE_POSSESSIVE`, :1795), a confidentiality word (:1796) or a name rule (:2259-2265). Steps 5 and 7 already refused the confidentiality and name causes on their own, so the only edge_rule causes left at step 11 are first-person and possessive prose. Example: "our confidential launch plan" blocks at step 5.

### 5.2 lib/core/brain-client.cjs (plans 412-03, 412-04, 412-05)

**Scoped dispatch inside callTool.** callTool's existing third argument (timeoutMs, signal, retryMax; brain-client.cjs:422-445) gains `jobScope` and `need_text`.
- `args` holds own key `nest` from any caller: return the block sentinel `nest_from_caller`. No request.
- `opts.jobScope = {job_id, job_source}` and the tool is a ranked read: callTool decides, in this order, before the first attempt:
  1. `activation('job_key_channel') === true`; else send unscoped.
  2. Clinical exclusion (Codex B5): the bound room's shape packet (`buildShapePacket`, brain-shape-packet.cjs:354) has `domain_tag: medicine`, or the room cannot be read: send unscoped. The check runs before any shape is dropped.
  3. `job_id` is in pin `user_job_ids`; else send unscoped.
  4. Verified destination (below); else send unscoped and write the event `theo_destination_unverified <reason>`.
  5. Mint the nest block: `section_kind` from `section_for_job`, `request_id` from `crypto.randomUUID()`. Append it last. If `args.shape` is present and `job_key_with_shape` is false, remove the shape and set `shape_dropped`.
  6. Run the guard with `nestMinted: true`.
- Before every retry attempt of a scoped dispatch, callTool repeats step 4 (from the cache). If it now fails, the attempt is sent unscoped.
- "Send unscoped" means the exact bytes of today's call (JOBK-08).
- Provenance per dispatch (Codex M4): `{tool, job_id, job_source, section_kind, shape_dropped, scoped: true|false, reason}`, returned beside the answer as `local.scope` and copied by callers into `handles_on_wire` or `nest_provenance`. The request_id is not recorded.

**Verified destination (replaces the r3 signed-build list).** `_destinationVerified()` passes only when all hold:
- `getBrainUrl()` (brain-client.cjs:2538) equals `https://theo-mcp.onrender.com`. A `MINDRIAN_BRAIN_URL` override (:41) fails the check.
- theo_health answers `served_as: "hosted"` and `build_stamp.dirty === false` (Theo src/mcp/health.ts:297-305, :378).
- theo_health carries the attestation `nest_values_not_forwarded` at version 1 whose `sha` equals `build_stamp.sha` (a Theo lane addition, 8 item T3).
The health read is capped: `callTool('theo_health', {}, {retryMax: 0, rateLimitRetries: 0, timeoutMs: 1500})`, the pattern of brain-client.cjs:3163. A timeout or error is a failed check. The result, pass or fail, is cached per process for 60 seconds.

**Need text.** `callTool(name, args, {need_text: true})` passes `needText: true` into `classify`. When `words_leg` is false, callTool returns the sentinel `need_text_inactive` with no request. When the bound room is clinical (step 2 above), it returns `need_text_clinical` with no request.

**ask(question, opts).** With `opts.need_text === true`: if `words_leg` is false or the room is clinical, return the refusal with no request. Else: run the paste cut (`_cutPasteForTheo`, :1430), then `guard.needTextVerdict(question, ...)` in place of `_typedFreeformGate` (:1394-1417, called at :2396), then `callTool('brain_ask', {question}, {need_text: true})`. No shape. With the flag absent, ask() is unchanged.

**recommendChain(problemType, maxSteps, opts)** passes `opts.jobScope` to callTool. It never builds a nest block.

**Projections.**
- `_projectGroundingRow` (lead rows, :1833-1845): add `anchor_kind` (enum name, job, description) and `anchor_status` (enum ruled, draft) from `match.fulltext`, only when the value is in its enum. Never `rank`, never `score`.
- `_meaningBlock` (:1934-1960), the miss rule: `tag_miss: true` only when `search_mode` is `anchor_fulltext`, no named row is present, no lead row is present, and `candidates.fulltext` is 0 or absent. A named row with zero leads is a named hit, not a miss. `lexical` with `anchor_unavailable` gives `{search_mode: 'lexical', tag_miss: true, tag_miss_reason: <anchor_index_missing|anchor_query_failed|anchor_read_timeout|other>}`. `lexical` with `vector_unavailable` only stays `{search_mode: 'lexical'}` (411 byte identity). The candidates number is never projected.
- `_projectFrameworkClaims` (:1971-1993), per claim (Codex M5): `source` (at most 2 anchor labels, each capped 120, label text only, no ids), `held_by` (capped 120), `contested_by` (capped 120; Theo sends a nullable string, Theo C/method-claims.ts:240, :348), `holds_when` (`anatomy.conditions`, capped 200), `not_when` (`anatomy.counter_conditions`, capped 200). A lead alone still never gets a claims read (`_claimsTarget`).

### 5.3 The one job-key picker: lib/core/feyminto/theo-ask.cjs (plan 412-04)

One exported function, `jobScopeFor`. It picks a job and its source. It does not build a nest block, derive a section kind or mint an id (callTool does, 5.2). `nestHandles` calls it; suggest_next calls it. The CORE_SECTIONS check on the wire path (theo-ask.cjs:134-139) is removed.
```
jobScopeFor({chatJobId, intentJobIds, nestJobId, activeSection, goalJob, pin})
  -> {job_id: string|null, job_source: 'chat'|'nest'|'room'|null, active_section: string|null, reason: string|null}
```
One return shape always. `job_id` is null exactly when `reason` is not null.
- `reason: 'channel_off'` when `activation('job_key_channel')` is false.
- Order of sources (OR-412-2), first valid wins: (1) chat: `chatJobId` (the new suggest_next input, 5.5), else `intentJobIds[0]` (matchJobs, only when MINDRIAN_INTENT_MATCH=on); (2) nest: `nestJobId` (getSectionJob of the active nest section); (3) room: `goalJob.id` when `goalJob.state === 'set'`; (4) none: `reason: 'no_job'`.
- Valid means a member of pin `user_job_ids`. An invalid id falls through to the next source. `explore` is valid for Theo; the goal gate keeps its own rule.
- `active_section` is local provenance only.
- The chat job wins for that turn and changes neither the nest job nor the goal job. Nothing is written.

FeyMinto `askTheoForNest` passes `{jobScope}` to callTool on the commands_for_problem_type and recommend_chain steps only. Each step's `local.scope` goes into `handles_on_wire` per call.

**Shared mismatch helper.** `scopedWithFallback(callScoped, callUnscoped)` in theo-ask.cjs, used by suggest_next (through chain-recommender) and by FeyMinto. A scoped answer with `nest.status === 'mismatch'` (reasons unknown_section, job_not_in_canon) gets exactly one unscoped call, and the event `theo_nest_canon_drift <reason>` is written (5.6). No retry with the same job. No loop. FeyMinto then shows the unscoped chain, never an empty one.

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
- Wording constants, the one source (rule 8): `JOB_FIT_WORDS` (serves_job, partial), `TAG_LEAD_WORDS` (job, description, name), `STATEMENT_TAGS` (ruled and PwS-backed, ruled not PwS-backed, draft), `CLAIM_LINE` and `BIAS_LINE` templates, `FACE_JOB_LINES` (sent; not sent, one line per local reason).
- `tierWords(tier, counts)` loses the counts branch (:84-93). The side panel says the tier words only (OR-412-7). The `counts` argument is ignored.

### 5.5 lib/mcp/tools/sensors.cjs suggest_next (plan 412-04)

- The input schema (sensors.cjs:520-524) gains `job_id: z.enum(<pinned user_job_ids>).optional()`, described as: "The job the person is doing in this turn, mapped by you from the 20 ids. Omit when unsure." The enum is read from the pin at registration. The plan checks the tool-budget and description-parity tests.
- Order flips: goalJobFor, matchJobs, the nest job (the read part of resolveNextMoveCore, reused, not copied), then `jobScopeFor`, then `chainOfferForReach(top, {jobScope})`, then methodContextForPull, then resolveNextMove.
- The reply gains `nest_provenance`: the picker result plus the dispatch provenance of 5.2. It is local text for the host model.
- The declared `hitl_why` (sensors.cjs:855) says "no write of any kind". It changes to say the call may append one count-only line to ~/.mindrian/telemetry/theo-scope.log and never writes the room.

### 5.6 Pin, refresh, doctor and the run-time event file (plan 412-02)

- `scripts/refresh-framework-names.cjs --live` also reads `nest_contract {}` once and writes into data/theo-method-pin.json, through `buildMethodPin`, the field `nest_contract: {version, user_jobs, section_job_canon: {sha256, plugin_tag, ratified, sections: [{section_kind, job_id, secondary_job_id}]}}`, with Theo's names and order (Theo C/nest-contract.ts:259-281). `validateMethodPin` (`--check`, offline) requires `user_jobs` to equal `user_job_ids` and JOB_VOCABULARY, and 12 distinct `section_kind` values.
- Never hand-edit. Run `--live` after the Theo lane deploy of tasks T1 to T3 (8), so the pin matches the attested hosted build.
- Run-time events. No doctor event log exists today (grep of lib/core/doctor and scripts/doctor.cjs, 412-RESEARCH.md section 15). The existing pattern is lib/core/part8-outage-log.cjs: one count-only line per event in `~/.mindrian/telemetry/part8-guard-outage.log` (:21, :48-49), Node built-ins only, never a payload byte, never throws. 412 adds the sibling `lib/core/theo-scope-log.cjs` with the same rules, writing `~/.mindrian/telemetry/theo-scope.log`, one line `<ISO time> <event> <reason>`. Events: `theo_destination_unverified` (reasons `origin`, `not_hosted`, `dirty`, `no_attestation`, `attestation_sha`, `health_unreachable`) and `theo_nest_canon_drift` (reasons `unknown_section`, `job_not_in_canon`). No nest value ever goes in the file.
- Doctor `theo-method-pin` module (lib/core/doctor/theo-method-pin-module.cjs) WARNs when: `ctx.theoVocabularySha256` or `ctx.theoCanonSha256` differs from the pin (D-04); data/section-job-canon.json and the pinned Theo sections disagree (R4, personas); or theo-scope.log holds an event from the last 7 days.
- R4 (personas drift) is not fixed in 412 (O2). Because section_kind no longer comes from the active nest, the drift does not change the wire.

### 5.7 lib/brain/chain-recommender.cjs (plan 412-04)

- `chainOfferForReach(reach, {jobScope})` calls `recommendChain(problemType, undefined, {jobScope})` through `scopedWithFallback` (5.3).
- The offer copies `ranking` and a narrowed `nest` (5.4) and adds `job_fit_words`: one plain clause per step that serves the job, built from `JOB_FIT_WORDS`, chosen by fit, never ordered by the plugin. A `none` gives no clause: it means "not declared for this job", not "bad method".

### 5.8 lib/core/feyminto/theo-face.cjs (plan 412-04)

The "Section and job were not sent ... (THEO-PREP item 1)" lines (:238-239, :360, :369-370) are replaced by `FACE_JOB_LINES`: "Theo was told this nest's job ({job label})." when the step's provenance says `scoped: true`; otherwise the line for its reason (channel off, destination unverified, clinical room, no job). tests/test-36925-theo-face.cjs:292-293 and :386-399 change in the same commit (R7).

### 5.9 Larry wording: skills/larry-personality/SKILL.md (plan 412-05)

Add to "Sourced Claims from Theo in chat" (:131) one rule per line. The strings are quoted from theo-additive-keys.cjs (5.4); a test keeps the SKILL text equal to the constants:
- Tag lead by `anchor_kind` (job, description, name), then check fit with the person.
- Statement tags (D-06): ruled and PwS-backed "(PwS job statement)"; ruled, not PwS-backed "(job statement, not yet checked against PwS sources)"; draft "(draft job statement, not reviewed)". Never quote a draft as ruled.
- Claim line (OR-412-7): the claim, its source tag, "source: {label}", "held by {held_by}" when present, "holds when {holds_when}" when present, "contested by {contested_by}" when present. At most one claim line per turn.
- Bias line: the existing watch line plus "how: {how}" or the quoted source line when present.
- Tag miss: say the footing is thin; never call a row a match.
- Non-English need (D-08): translate to a short English methodology question first; the question takes the same guard path.
- Recipes: Theo's `offer.turn1.say` and `next_move_line` word for word.
- Words leg: set `need_text: true` on brain_ask only when the question is the person's own need sentence. While the switch is off, the call is refused; say that the plugin does not send the person's own sentence yet, and ask a generic method question instead.
The theo-method-context "no claim line" rule (theo-method-context.cjs:411-413, CTO 2026-12-13) is replaced by the OR-412-7 claim line.
Plan 412-05 also checks whether the F.1 option confidence number (_blendConfidence, brain-client.cjs:1750-1756) reaches any person-facing text, and removes it there if it does.

### 5.10 Intake flows: file-a-source by flow (plan 412-06, D-05)

commands/file-meeting.md, commands/vault.md (import) and commands/research.md (file step) each gain one step: before filing, call the guarded brain_ask with `method_view {name: "file-a-source", depth: "next_step"}` and say Theo's returned lines word for word. This reuses the shim's method_view door (step 0c, lib/brain/method-context-reader.cjs:208-231). An empty step framework list reads "practice, no method named". Lesson claims read "owner tier, proposed", never confirmed. The plan checks the MCP `meeting` tool for Desktop parity (Tri-Polar rule).

### 5.11 Words leg caller, end to end: scripts/mindrian-brain-mcp-client.cjs (plan 412-05)

The path, in order.
1. Larry calls the shim tool `brain_ask` with `{question, need_text: true}`. The schema (:307-312) gains `need_text: z.literal(true).optional()`, described as: "Set only when the question is the person's own need sentence. Refused while the need-text channel is off."
2. The hook runs the guard on that payload. Step 0d: with `words_leg` false it blocks `need_text_inactive`, so the tool never runs. With it true, 0d strips the key and step 1f decides the question; a model-supplied `shape` blocks `need_text_with_shape`.
3. The shim handler (:313-323) checks, before it drops the room shape: `words_leg` false gives the refusal `need_text_inactive`; a clinical room (room shape `domain_tag: medicine`) gives `need_text_clinical`. Both return with zero outbound requests. Else it calls `brainClient.ask(question, {need_text: true, meaningDirective: true})` with no shape.
4. `ask()` runs the paste cut, then `needTextVerdict`, then `callTool('brain_ask', {question}, {need_text: true})` (5.2).
5. `callTool` re-checks the bit and the clinical rule, then runs `classify` with `wire: true` and `needText: true`. A `need_text` key in the wire arguments blocks `need_text_refused`.
Limit L2 (recorded against OR-412-3): find_bottlenecks, find_whitespace and persona_card get no words-leg row and no caller in 412. Their schemas, room binding and persona name rules make the rows ineffective today (codex_critic_report.md Major 1).

## 6. Guard rows: summary table

| Tool | Required | Optional | Closed proofs | On failure |
|---|---|---|---|---|
| recommend_chain | problem_type, max_steps | shape; nest (wire, minted) | problem_type enum; max_steps 1..6; shape by validateShapePacket and equal type; nest by 1e | block schema_invalid (fixed code); nest: block (1e classes) |
| commands_for_problem_type | problem_type | limit; nest (wire, minted) | enum; limit 1..100; nest by 1e | block schema_invalid; nest: block |
| find_frameworks_for_problem_type | problem_type | none | enum | block schema_invalid; any nest: block nest_not_accepted |
| any tool, nest on a hook scope | | | | block nest_not_on_wire |
| any other tool, nest on the wire | | | | block nest_not_accepted |
| nest_contract | | | none | n/a (`{}`) |
| brain_ask, shim scope | as today | need_text (0d) | 1f: no shape, no extra key, needTextVerdict | bit false: block need_text_inactive; need_text on another tool, on the wire or not `true`: block need_text_refused |

## 7. Canon text

### 7.1 Entry 45 amendment (owner signs, OR-412-4)

Append to Appendix D entry 45, after the activation sentence:

> **Amendment 1 (Phase 412, 2026-12-15, owner as Canon Custodian; ACTIVATION PENDING CONDITIONS).** The designated route is Theo's existing nest scope. Theo accepts it on three read-only reads: `recommend_chain`, `commands_for_problem_type` and `find_frameworks_for_problem_type`; the plugin sends it only on the first two. The scope is one optional object `nest` with exactly three values: `job_id` (one of the 20 closed job ids, pinned from Theo `nest_contract`), `section_kind` (one of the 12 closed section kinds, pinned from Theo `nest_contract`, derived from `job_id` alone and never from the person's current work) and `request_id` (a random UUID version 4 that the plugin mints per request and never stores; Theo's schema requires it and echoes it; it identifies no person and no matter). These values ride beside the `problem_type` that Part 8 already allows. Until counsel rules on the combination, a request carries the scope or the closed shape packet of the 2026-11-08 ruling, never both. `phase_id`, `framework_id` and `cynefin_domain` are not sent in this amendment. The plugin picks the job by a fixed order of sources (the turn, then the active section, then the room goal) and keeps that choice local. Only the plugin's request function builds the scope, at the moment of sending; the plugin guard blocks a scope from any other source, any other key, any value outside the pinned lists and any scope on another read. The plugin never sends the scope for a room in the medicine domain. Before each scoped request, and before each retry, the plugin checks that the destination is the hosted Theo, a build made from committed code, and a build that attests the property below; the check result is reused for at most 60 seconds. The property: Theo uses `job_id` in process memory to order and mark results and does not send it, its label, `section_kind` or `request_id` to its database, a log, a file or any other subprocessor. Every Theo build proves the property with a test that uses the real database driver, and only a build that passed the test carries the attestation. The route turns on only after the owner signs the Phase 412 evidence pack. Part 8 text is unchanged.

### 7.2 New entry 48: the need-text channel (ACTIVATION PENDING COUNSEL)

> 48. **Part 8 need-text channel: the person's own sentence on the Theo question key (owner ruling OR-412-3, 2026-12-15; ACTIVATION PENDING COUNSEL, not in force).** Scope: the sentence the person writes to describe what they need, sent as the `question` of `brain_ask` through the plugin's own question tool, to find methods by meaning. Today the guard sends such text only when it reads as a generic methodology question. This channel would also send a first-person need sentence. Controls while built: one plugin switch (`words_leg`), shipped off; it can be turned on only by a commit to the plugin source that ships in a plugin release, and a user setting can only turn it off; while it is off, a marked sentence is refused and no request is made; only the plugin's own question tool can mark a request, and the mark never goes on the wire; no shape packet and no other value rides with the sentence; a room in the medicine domain never uses the channel; on each marked sentence the plugin runs, each on its own, the full default-deny scan (place names, emails, identifiers and the other content patterns), the credential rule, a 240 character cap, the confidentiality-word rule, the private-marker rule, the proper-name rules and the room-vocabulary rule, and relaxes only the rule that refuses first-person or possessive prose; no room artifact, file, meeting text or identifier is attached. Known processing: Theo sends question terms and word grams, and in meaning mode a vector derived from the question, to its graph database, a Theo subprocessor (412-THEO-LANE-READINESS.md). Activation is blocked until counsel rules on: the data that may be sent, the subprocessor processing (or an in-memory alternative of the counsel brief), retention, and the clinical and regulated personas of Part 8. Part 8 text is unchanged by this entry; the LOCAL -> BRAIN: NO invariant stands for every other flow.

Bump the canon version (v1.30 -> v1.31) in the same commit as both entries. Mirror to docs/CANON-PHASE-MAP.md.

### 7.3 Counsel brief (one page, plain English)

**History.** On 2026-12-02 you approved, with conditions, a channel (entry 45) to send fixed job codes to Theo, our method server. It is not in force yet. This brief asks you to confirm how we meet your conditions, and asks two new questions.

**How a request travels, in full.** The plugin on the person's computer sends one HTTPS request to Theo, hosted by Render. The request carries: the address `theo-mcp.onrender.com/mcp`; a random install number (32 hex characters, made from nothing about the person or the machine, the same for every request from one install); the runtime's standard software name; and the body, which names one Theo tool and its arguments. Render logs, for each request, the method, status, path, the sender's IP address, a Render request number, the software name, timing and size; we saw no body in its logs. Theo then reads its method database, hosted by Neo4j Aura. Render and Aura are Theo's subprocessors.

**What we ask.**
1. Confirm that the job-key route may go live as amended (Theo reads that already exist, three fixed values).
2. May the job code travel together with the shape packet you already allowed?
3. Rule on a new channel (entry 48) that would send the person's own need sentence to Theo to find a method.

**The job key, in one picture.** A librarian can sort the shelf faster if you say what job you are doing. We say the job as a code from a fixed list of 20 (for example `prepare-pitch`), a section code from a fixed list of 12 that follows from the job code alone (so it says nothing about where the person is working), and a random ticket number that changes for every request (Theo's form requires it, and Theo hands it back). No names, no text, no file. The plugin builds these three values itself at the moment it sends, and refuses to send them from anywhere else.

**What changed since your approval.**
- The route is Theo reads that already exist, not a new one.
- Two of those reads used to pass the job code on to the Aura database. After this phase Theo keeps the job code in its working memory for that one request and never passes it on.
- Every new Theo version must pass a test, with the real database software, that proves the job code never reaches the database, a log or a file. Only a version that passed carries a pass mark. Before each request with a job code, the plugin checks that it is talking to the hosted Theo, a version built from committed code, and a version with the pass mark. It reuses that check for at most 60 seconds.
- A room in the medicine domain never sends a job code.

**The combination question.** The shape packet you allowed on 2026-11-08 holds fixed-list values only (stage, role, domain, constraint categories). Until you rule, a request carries the job code or the shape packet, never both. Question: is the job code plus the shape packet, plus the install number above, still not linkable to a person? We believe fixed lists with no free text are not linkable, but entry 45 asks you to decide combinations.

**The evidence you will see before go-live.** Section 8 of the design, each item tied to the exact Theo version that goes live.

**The words channel.** A person types "I need to show investors the market is real". Today the plugin sends that only if it reads as a generic method question. The new channel would send the person's first-person sentence.
- What Theo does with the words today: it turns them into search terms and word groups and sends them to the Aura database to search. In meaning mode Theo also sends a number list (a vector) made from the words. You must rule on this.
- Alternative A (not built): Theo searches a copy of its method index inside its own process, so the words never leave Theo.
- Alternative B (not built; a Theo-side item outside this phase; we ask you to rule on it first): Theo fetches a candidate set from its database using only the problem type, a fixed value already allowed, then compares the sentence with those candidates in its own memory using its local meaning model. No term, word group, vector or job code leaves Theo.
- Controls in every form: shipped off, turned on only by a plugin release, refused without any request while off, only the plugin's own question tool can use it, never for a medicine-domain room, a length cap, and separate checks for place names, emails, identifiers, keys, confidentiality words, personal names and the person's own room words, and no files attached.
- We ask you to rule on: which form may go live, under which retention, and whether the clinical and regulated personas (HIPAA, FDA Part 11, IRB, attorney-client) must keep it off.

**What stays the same.** Part 8 itself does not change. Room content, meetings, files and decisions never go to Theo.

## 8. Evidence pack for activation (OR-412-5)

The owner signs as Canon Custodian on one file: `.planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-EVIDENCE-PACK.md`. The owner signs the mechanism once (the attestation gate), not a list of builds. The signature commit flips `job_key_channel` to true. `job_key_with_shape` and `words_leg` stay false. Every item is bound to one release: the Theo build sha that is hosted when the owner signs ("the release sha").

| # | Item | Owner of proof | Proof |
|---|---|---|---|
| E1 | No forwarding on the release sha: job_id, job label, section_kind, request_id and a brain_ask question marker never reach an Aura parameter or any other sink | Theo lane | the real-driver no-forwarding test (T3) green in the CI run of the release sha; plus one post-deploy run of synthetic markers against the hosted release sha, with Render and stderr logs inspected for the markers |
| E2 | No retention in Theo on the release sha | Theo lane | the same test over stderr, files and caches, on success, mismatch, malformed input, timeout and driver failure; safe error codes in place (T2) |
| E3 | Operational metadata written down | Theo lane | a doc listing every log stream (Render request log fields as in 4.7), its plan and its retention, read from the Render dashboard; and whether Render deploys only after CI passes (else the CI-triggered deploy hook that makes it so) |
| E4 | Aura settings written down | Theo lane | query log on or off, parameter capture, retention; read from the Aura console |
| E5 | Plugin guard and dispatch tests | plugin lane | JOBK-01 to JOBK-05, JOBK-27, JOBK-35 to JOBK-37 green, plus every suite in RESEARCH section 12 |
| E6 | Boundary scan | plugin lane | `node scripts/doctor.cjs --acceptance` Class O `agentshield-all-surfaces-clean` green, named in the pack as the canonical brain-boundary-scan (R5); plus a leg that classifies every scoped wire payload the 412 tests record |
| E7 | Clinical exclusion | plugin lane | `node tests/test-412-clinical-off.cjs` green. It asserts: (a) the committed activations file has `words_leg: false` and `job_key_with_shape: false`; (b) with the channel bit on in the test seam, a fixture room whose STATE.md gives `domain_tag: medicine` makes recommend_chain and commands_for_problem_type requests whose recorded outbound bytes hold no `nest` key, and a marked need makes zero outbound requests (`need_text_clinical`); (c) the same fixture with `domain_tag: unknown` does send the nest block, so the test proves the exclusion and not a dead path |
| E8 | One live scoped answer per path, before the signature | plugin lane | with the channel bit on in a local test seam only (never committed), against the hosted release sha: one scoped recommend_chain (`nest.status: "scoped"`, Theo order kept), one `anchor_fulltext` tag lead, one claim line with its source; captured into the pack before the owner signs |
| E9 | Destination check passes on the release sha and fails on 7e28c4ad | plugin lane | the live theo_health of the release sha passes `_destinationVerified()`; a recorded theo_health of 7e28c4ad (no attestation) fails it |
| E10 | The property holds on every future build | Theo lane | the real-driver test runs in .github/workflows/ci.yml on every push, and the attestation is compiled only from a passing run (T3, T4) |

### Theo lane (Codex) must deliver

- T1 (Codex task 2): recommend_chain and commands_for_problem_type fetch job-independent candidates and job-fit facts, then order in process memory before any limit. `jobId` and `jobLabel` leave every Cypher parameter map. Unscoped answers stay byte-identical. Tests: ties, caps, missing jobs, unscoped parity. find_frameworks_for_problem_type unchanged.
- T2 (Codex task 4): safe error codes on every path that can carry a parameter (src/http/serve.ts:224-225, src/index.ts:106-114, src/connection/executor.ts:370-374, src/connection/errors.ts:348-354).
- T3: the real-driver no-forwarding test. It uses the real neo4j driver (not the mocked driver of tests/unit/storage-audit.test.ts) with synthetic markers in the nest values and in a brain_ask question, and captures outbound parameters, logs, files and error text. It runs in CI on every push.
- T4: the attestation. theo_health gains `attestations: {nest_values_not_forwarded: {version: 1, sha: <build sha>}}`, compiled only into a build whose T3 run passed. Name and shape are proposed here; the Theo lane fixes them and the plugin pins them.
- T5: E3 and E4 documents, including whether Render waits for CI before a deploy.
- T6: a check that hosted search mode is `anchor_fulltext` on the release sha (D-07).
- T7 (outside 412, for counsel): a short feasibility note on alternative B of the counsel brief. No build in 412.
- T8: before each push, review every commit ahead of origin; never stage src/generated/*. No edit of the files 412-SYNC.md names. The anchor latency todo stays with jsagi-e5 unless the owner moves it.
- T9: Codex reviews each plugin plan diff as Goldfish and owner proxy (OR-412-6).

## 9. Requirements and acceptance tests

"The baseline string" means the wire string the plugin sends at commit 0ac2c2c81 (main at the date of this design), recorded once from that commit's code path and stored as a fixture.

| ID | Requirement | Acceptance test |
|---|---|---|
| JOBK-01 | A minted nest block on each ranked read allows, on the wire, with the bit on | guard test: 2 tools x valid block with `wire: true, nestMinted: true` -> allow; reason names the nest |
| JOBK-02 | A bad nest block blocks with a fixed code, never ambiguous | guard test: unlisted job, section_kind not equal to the D-01 derivation, free-text section (`acme-pitch`, `Dana Levi`), non-UUID, uppercase UUID, extra key, missing key, block not an object -> block nest_invalid with a fixed code and no value |
| JOBK-03 | A nest block on any other tool blocks; on any hook scope it blocks | guard test: brain_ask, method_claims, method_recipe, find_frameworks_for_problem_type + nest on the wire -> nest_not_accepted; `mcp__theo__recommend_chain`, the shim name and a claude.ai connector name + nest without `wire` -> nest_not_on_wire; wire without nestMinted -> nest_from_caller |
| JOBK-04 | Channel bit false blocks every nest block; unscoped calls unchanged | guard test with the activations file false: minted block -> job_key_inactive; plain payloads keep today's verdicts (test-361, test-386 green) |
| JOBK-05 | Shape plus nest blocks while `job_key_with_shape` is false; shape alone allows; a shape with a different type does not | guard test: shape + minted nest, bit false -> nest_with_shape_inactive; bit true (seam) -> allow; shape alone -> allow known_tool_shape; shape type != problem_type -> block schema_invalid code shape; callTool with jobScope and a shape, bit false, sends the nest block only and reports `shape_dropped: true` |
| JOBK-06 | No provenance field reaches the wire | stub fetch records the request body; nest keys are exactly 3; no wire string equals a provenance value |
| JOBK-07 | Order chat > nest > room > none; an invalid id falls through | unit test of jobScopeFor with all 16 presence combinations; every result has the one return shape of 5.3 |
| JOBK-08 | Unscoped bytes identical | recorded wire strings for the 3 reads with no job, with the channel bit false, with an unverified destination and with a clinical room: each equal to the baseline string; test-411-byte-identity green |
| JOBK-09 | Mismatch gives one unscoped call and one event, no loop, on both callers | stub returns mismatch job_not_in_canon: the suggest_next case and the FeyMinto case each make exactly 2 dispatches, write 1 line `theo_nest_canon_drift job_not_in_canon` to theo-scope.log (HOME seam), and FeyMinto shows the unscoped chain |
| JOBK-10 | suggest_next reads the job before the chain offer | test-c8j green; new test: a room with a goal job makes a scoped recommend_chain dispatch |
| JOBK-11 | section_kind derives from job_id alone | unit test with the pinned canon fixture: design-solution -> solution-design; understand-market -> market-analysis (first in Theo's order); prepare-pitch -> strategy; the same job with any active section gives the same section_kind |
| JOBK-12 | Pin carries nest_contract with Theo's names; refresh writes it; --check validates it | fixture snapshot test; `--check` exits 0 on the new pin, exits 4 on the old digest, and fails when `nest_contract.user_jobs` differs from `user_job_ids` or the sections give fewer than 12 kinds |
| JOBK-13 | Doctor WARNs on vocabulary_sha256, canon sha, personas drift and a recent theo-scope.log event | doctor module test with four fixtures |
| JOBK-14 | Tag leads carry anchor_kind and anchor_status, never rank or score | projection test on an anchor_fulltext fixture; test-261213-dnf and 411 projection green |
| JOBK-15 | tag_miss set only on a miss | fixtures: tag hit (no key); named row with zero leads (no key, Codex Nit 2); anchor_fulltext with no named row, no lead and candidates.fulltext 0 (tag_miss true); lexical + anchor_unavailable (tag_miss true + reason); lexical + vector_unavailable (unchanged) |
| JOBK-16 | Job-fit words follow Theo's order, come from JOB_FIT_WORDS and use no number | offer test: serves_job -> clause; none -> no clause; offer chain order equals Theo's chain order; no digit in any words string; chain-recommender and SKILL.md hold no copy of the strings (grep) |
| JOBK-17 | Claim line carries source, holder, contest and conditions; no score or count | projection test (anchors, held_by, contested_by, conditions, counter_conditions) plus reply-shape test |
| JOBK-18 | Draft statements never get the ruled tag | reply-shape test on a draft anchor_status row |
| JOBK-19 | Recipe offer speaks say and next_move_line word for word | offer test |
| JOBK-20 | file-a-source offered by flow at file-meeting, vault import and research file | command text test plus one shim method_view test that accepts empty step frameworks |
| JOBK-21 | Face says the job was sent only when it was, and why not when it was not | updated test-36925-theo-face legs for each reason; lines equal FACE_JOB_LINES |
| JOBK-22 | Words leg off: a marked need is refused with zero outbound requests | test: hook verdict need_text_inactive; shim returns need_text_inactive; ask() and callTool with need_text return the refusal; a stubbed fetch counts 0 requests in all four |
| JOBK-23 | Words leg on (test seam only): every needTextVerdict branch runs | guard test: email -> content_set; place name (Haifa) -> content_set; credential token -> content_set; over 240 -> need_text_over_cap; "our confidential launch plan" -> need_text_confidential; private marker -> private_marker; unknown proper name -> need_text_name; room-lexicon term -> room_content; pasted quote -> pasted_text; body -> body_shape; first-person need sentence that is edge_rule today -> allow need_text; with a shape -> need_text_with_shape; extra key -> schema_invalid extra_key; `need_text` on a non-shim tool, with wire true, or not `true` -> need_text_refused |
| JOBK-24 | Canon entries 45 amendment and 48 present, version bumped, no dash | canon text test (grep) plus the existing canon release test |
| JOBK-25 | Every new or widened pick-list key has a test, and the arm 8 tripwire stays green | test-396-compose-envelope green; new arm per key |
| JOBK-26 | Live gate: E8, E9 and E10 captured on the release sha before the signature; bits as signed | 412-07 live script output stored in the evidence pack |
| JOBK-27 | Unverified destination: no nest block is sent | tests: MINDRIAN_BRAIN_URL override -> origin; `served_as: stdio` -> not_hosted; `dirty: true` -> dirty; a recorded 7e28c4ad health (no attestation) -> no_attestation; attestation sha != build sha -> attestation_sha; health timeout at 1500 ms -> health_unreachable; stale cache: a cached pass older than 60 seconds is re-read and a failing re-read sends unscoped; within 60 seconds the cache is used; a negative result is cached 60 seconds (one health read, not one per dispatch); a retry attempt after the cache turns negative goes unscoped; in every case the wire string equals the unscoped string and one theo-scope.log line is written |
| JOBK-28 | One picker, one minting point, one activation reader | grep test: `CORE_SECTIONS` is not read on the theo-ask.cjs wire path; `crypto.randomUUID` for a nest block appears only in callTool's scoped dispatch; `part8-activations.json` is opened only in part8-egress-guard.cjs |
| JOBK-29 | find_frameworks_for_problem_type never carries a nest block | FeyMinto plan test: with a job scope available, the find_frameworks request body equals `{problem_type}` |
| JOBK-30 | Words leg end to end through the shim | test with the bit true in the seam: the hook verdict on `{question, need_text: true}` (shim name) uses 1f; the shim reaches the stubbed fetch with `{question}` only (no need_text, no shape) and `need_text` in call options; with the bit false see JOBK-22 |
| JOBK-31 | The side panel shows no count | tierWords test: corpus tier with counts gives the tier words only; no digit in panel tier text |
| JOBK-32 | E7 clinical exclusion check | `node tests/test-412-clinical-off.cjs` green (E7 a, b, c) |
| JOBK-33 | Run-time events are count-only and never hold a value | theo-scope-log test: every line matches `^\S+ (theo_destination_unverified\|theo_nest_canon_drift) \S+$`; a synthetic job id or request id never appears in the file; a write failure never changes a call |
| JOBK-34 | suggest_next declared text matches the new behaviour | test: the hitl_why text names the telemetry line and still says no room write; the connector registry check stays green |
| JOBK-35 | Exact schemas on job-bearing reads, fixed codes | guard test on every scope: `{problem_type: "prepare-pitch", max_steps: 6}` -> schema_invalid problem_type; `{problem_type: "IllDefined", max_steps: 6, job_id: "prepare-pitch"}` -> schema_invalid extra_key with no key name in the verdict; commands_for_problem_type + `job_id` -> same; `Trinity` -> schema_invalid problem_type; every valid unscoped payload of RESEARCH section 1.3 keeps its verdict |
| JOBK-36 | 1e decides the raw arguments exactly as sent | guard test: a nest block whose `job_id` holds a fullwidth or zero-width variant of a pinned id -> block (no normalization rescues it); a rest of `{}` beside a nest block -> block schema_invalid |
| JOBK-37 | A nest block from a caller never leaves | callTool test: args with own key `nest` from FeyMinto, recommendChain or an exported-callTool caller -> nest_from_caller, zero outbound requests |
| JOBK-38 | One request_id per dispatch | callTool test: two scoped dispatches carry two distinct request_ids; the HTTP retries of one dispatch carry the same request_id; no request_id in provenance or handles_fingerprint |

## 10. Plan split (waves, tests first)

Each plan: tests first, then code, then Codex diff review. Plugin plans run on main (no branch).

- Wave 1 (no Theo dependency, parallel):
  - 412-01 Guard: activation reader and file (all bits false), pin enums, raw-payload capture, exact schemas with fixed codes, step 0d, step 1e (wire only), recommend_chain shape key, nest_contract row, step 1f and needTextVerdict. JOBK-01..05, 22 (guard part), 23, 28 (reader part), 35, 36. Canon Custodian review on the diff.
  - 412-03 Tag leads and tag miss: projection and meaning block. JOBK-14, 15.
- Wave 2 (in order: 412-02 first, then 412-04):
  - 412-02 Pin, doctor and run-time event file: refresh writes nest_contract; validateMethodPin; theo-scope-log.cjs; doctor WARNs. JOBK-12, 13, 33. The `--live` run waits for the Theo lane deploy of T1 to T4; the code and fixtures do not.
  - 412-04 Job key: jobScopeFor, callTool scoped dispatch (clinical rule, verified destination, minting, retry re-check, provenance), suggest_next flip, input and hitl_why, FeyMinto plan, scopedWithFallback, chain offer words, face lines. JOBK-06..11, 16, 21, 27, 28 (picker and minting part), 29, 32, 34, 37, 38. It needs 412-01 and the pin shape of 412-02.
- Wave 3:
  - 412-05 Larry wording and the Theo layer: widened pick-lists, wording constants, tierWords without counts, SKILL.md rules, the shim need_text caller and the ask() path, the _blendConfidence check. JOBK-17..19, 22 (caller part), 25, 30, 31.
  - 412-06 file-a-source by flow. JOBK-20.
  - Canon commit: entry 45 amendment and entry 48, v1.31. JOBK-24. The owner signs the amendment text.
- Wave 4 (final gate, owner):
  - 412-07 Evidence pack assembled (E1 to E10) against the release sha, E8 captured before the signature, owner signs; the signature commit flips `job_key_channel` to true. `job_key_with_shape` and `words_leg` stay false. JOBK-26. Release notes and README refresh. A real-room run read by the owner.

## 11. Alternatives Considered

| # | Option | Decision | Reason |
|---|---|---|---|
| A1 | A list of signed Theo build shas in the plugin (r2, r3) | Rejected | Every Theo deploy would go dark for job scoping until a plugin release with the new sha reached users (dark time). The 60 second cache meant the per-build CI test was the real gate anyway. The attested property (5.2, 8) keeps the guarantee without the dark time. |
| A2 | section_kind from the active nest section (r1 D-01) | Rejected | It puts room state on the wire, and Theo does not order by section_kind (RESEARCH section 4). |
| A3 | An environment variable that turns a bit on | Rejected | A stray setting could open a counsel-gated channel. Env can only force off. |
| A4 | A theo_health read on every scoped request, with no cache | Rejected | One more round trip per scoped request, up to the 20 second default timeout (brain-client.cjs:48). A 1,500 ms cap plus a 60 second cache, backed by the per-build test, is chosen. |
| A5 | No request_id | Not possible | Theo's schema requires all three keys (Theo C/nest-scope.ts:91-99). |
| A6 | A new dedicated Theo route | Rejected | OR-412-4: reuse the existing nest reads. |
| A7 | The picker or callers build the nest block (r1 to r3) | Rejected | Exported callTool callers and the model could bypass the picker's checks (codex_critic_report.md Blocker 4). callTool mints the block. |
| A8 | Decline a bad nest block or an unknown key to `ambiguous` | Rejected | The plugin wire proceeds on `ambiguous` (RESEARCH R1, section 1.3). |
| A9 | Send the nest block on find_frameworks_for_problem_type | Rejected | Theo answers not_derivable; no order change. |
| A10 | Send nest block and shape together now | Deferred to counsel | Entry 45 sends combinations to counsel. |
| A11 | Words-leg rows for find_bottlenecks, find_whitespace and persona_card | Removed from 412 | No caller, and the rows are ineffective today (Limit L2). |
| A12 | Relax every edge_rule cause on need text | Rejected | It would pass confidentiality words and names (codex_critic_report.md Blocker 6). Only first-person and possessive prose is relaxed. |
| A13 | Words leg sends a local vector to Theo (handoff option 2) | Rejected for 412 | A vector derived from room text is still derived room data; it needs its own ruling. |
| A14 | Keep the clinical exclusion as a test of a mark | Rejected | The mark is always removed before the wire, so such a test proves nothing (codex_critic_report.md Blocker 5). E7 checks real outbound bytes. |

## 12. Risks and Mitigations

| # | Risk | Mitigation |
|---|---|---|
| R1 | A bad nest block or an unknown key goes out as `ambiguous` | Block with fixed codes; exact schemas on job-bearing reads (5.1); JOBK-02, 35, 36 |
| R2 | Theo forwards job values to Aura | Theo lane T1; attestation gate; E1, E10; JOBK-27 |
| R3 | Every question already reaches Aura as terms and grams | Words leg off; entry 48 and the counsel brief state it; alternatives A and B for counsel |
| R4 | Personas drift between the plugin and Theo canon | Doctor WARN; section_kind from the Theo pin only; O2 |
| R5 | No script named brain-boundary-scan | E6 names the doctor Class O check |
| R6 | The shaped recommend_chain call is ambiguous today | The shape key joins the typed arm (5.1) |
| R7 | Face tests pin the "not sent" lines | Changed in the same commit (5.8) |
| R8 | The pin is stale | 412-02 re-pin after the Theo lane deploy |
| R9 | Render keeps request metadata, including the client IP | E3 writes it down; the counsel brief shows it (7.3) |
| R10 | Hosted tag search on | D-07 check on the release sha (T6) |
| L1 | brain_ask about 180 ms slower at p50 (412-SYNC.md:24) | Not a 412 change; 412 adds no brain_ask call on suggest_next |
| L2 | No words-leg caller for three Theo tools | Recorded against OR-412-3 (5.11) |
| L3 | The hosted build 7e28c4ad has no attestation | The destination check refuses it until T1 to T4 deploy (E9, JOBK-27) |
| L4 | Off-enum problem types (`Trinity`, `Compass`, unmapped tokens) now block on job-bearing reads | Theo matches nothing for them (Theo C/recommend-chain.ts:47-50); JOBK-35 |
| L5 | The theo_health read adds latency to suggest_next | Capped at 1,500 ms, retryMax 0, cached 60 seconds pass or fail |
| L6 | A 60 second window after a Theo deploy | Every build carries the property through the per-build test (E10); whether Render waits for CI is E3 |
| L7 | A new telemetry file outside the room | Count-only lines, no values (JOBK-33); declared text updated (JOBK-34) |
| L8 | A room with no readable STATE.md counts as clinical | Fail closed: no nest block, no need text; such a room still gets unscoped answers |

## 13. Open items

- O2 (owner, Theo canon): personas drift (R4). Recommendation: re-sync Theo's section-job canon from the plugin at the next Theo canon sync and set `ratified` only after the owner ratifies. It does not block 412.
- O5 (counsel): the combination question and the words-leg form (7.3). Neither blocks the 412 release; both bits stay false.
