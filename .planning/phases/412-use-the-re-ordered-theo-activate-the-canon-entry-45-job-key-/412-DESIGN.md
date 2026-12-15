---
phase: 412
kind: EGM Elephant design (for Goldfish review, then /gsd-plan-phase)
date: 2026-12-15
reads: 412-CONTEXT.md (OR-412-1..7, D-01 revised, D-02..08), 412-RESEARCH.md (facts, file:line), 412-THEO-DIGEST.md, 412-THEO-LANE-READINESS.md, 412-SYNC.md, egm-review/zoom_out_report.md and egm-review/comprehension_report.md (Resolution sections)
canon_parts: 8, 9, 11, 12
status: DRAFT r3 (stage 5 zoom-out and stage 6 comprehension resolutions applied), not yet re-reviewed
---

# 412 Design: use the re-ordered Theo and activate the entry 45 job key

Facts cited here have a file and line in 412-RESEARCH.md (R-numbers and section numbers refer to that file), or a file and line given in place.
Plugin paths are relative to /home/jsagi/dev/MindrianOS-Plugin. Theo paths are relative to /home/jsagi/Theo.

## 0. Read this first

### 0.1 Glossary

| Term | Meaning |
|---|---|
| Theo | The remote methodology server (theo-mcp.onrender.com). It holds the PWS method graph and answers MCP tool calls. Also called "the Brain". |
| Aura | The hosted Neo4j database Theo reads. A Theo subprocessor. |
| Render | The host that runs Theo. It keeps request logs. |
| Theo lane | The Theo-side work of this phase, done by Codex in ~/Theo. |
| Plugin lane | The MindrianOS plugin work of this phase, done by Claude in this repo. |
| Part 8 | Canon Part 8, the graph boundary: room data never goes to Theo (docs/MINDRIAN-CANON.md:264-324). |
| Canon, Appendix D | docs/MINDRIAN-CANON.md, the plugin constitution. Appendix D lists numbered dated rulings ("entries"). |
| Entry 45 | Appendix D entry 45 (MINDRIAN-CANON.md:884): a counsel-approved channel to send closed job handles to Theo. Not in force until its conditions are met. |
| Entry 48 | The new Appendix D entry this phase writes for the need-text channel. Not in force until counsel rules. |
| Counsel | The outside lawyer who approved entry 45 with conditions on 2026-12-02. |
| Guard | lib/core/part8-egress-guard.cjs. It decides every outbound Theo call: allow, block or ambiguous. |
| Wire | The network call to Theo. "On the wire" means sent to Theo. |
| Hook | scripts/part8-egress-guard-hook.cjs. It runs the guard on calls the model makes to MCP tools, before the tool runs. |
| Shim | scripts/mindrian-brain-mcp-client.cjs, the plugin's own `mindrian-brain` MCP server. Its brain_ask tool is the guarded door from the model to Theo. |
| callTool | lib/core/brain-client.cjs `callTool(name, args, opts)`, the one plugin function that sends a Theo call. It runs the guard with `wire: true` first. |
| theoVerdict | The guard function that decides a free-text string. It answers allow or block, never ambiguous (part8-egress-guard.cjs:2324). |
| Sprout | A short keyword query the guard may send. A sentence that reads as a room claim is not a sprout. |
| token_class | The guard's closed label for why a string blocked (section 4.1, step 1f). |
| Step 0c | The guard step that strips brain_ask `method_view` on the shim scope before the scan (part8-egress-guard.cjs:2584-2596). |
| method_view | A shim brain_ask argument that reads one recipe or method locally; it never goes on the wire. |
| Nest | One section folder of a room with a declared job. In Theo's API, `nest` is also the name of the optional three-handle object (3.1). |
| Active nest section | The section the person is working in now (the `section` argument or the session focus). It stays local. |
| Job | One of 20 closed user-job ids, for example `prepare-pitch`. |
| Pin | data/theo-method-pin.json: the local copy of Theo's closed lists, written only by scripts/refresh-framework-names.cjs. |
| Shape packet | The closed-vocabulary problem shape (problem type, stage, role, domain tag, constraint categories) that the 2026-11-08 owner ruling allows beside a generic question. |
| Ranked reads | recommend_chain and commands_for_problem_type: the two Theo reads that put job-serving rows first when they get a nest. |
| not_derivable | The job-match basis Theo returns on find_frameworks_for_problem_type: a chapter has no job, so no order change. |
| FeyMinto | The plugin's per-nest face (lib/core/feyminto/). It asks Theo four reads per nest and shows what Theo said. |
| Tag lead | A Theo search row with `matched_via: anchor_text`: a method found from its tags. A lead, never a method the person named. |
| anchor_fulltext | Theo brain_ask `search_mode` when tag search ran. |
| by_step | Theo's per-step job-fit facts on a scoped recommend_chain answer. |
| TIER_WORDS | The plain source phrases in lib/core/theo-additive-keys.cjs (for example "backed by PwS source passages"). |
| Signed build | A Theo build sha the owner listed in data/part8-activations.json after the evidence pack. |
| Doctor | scripts/doctor.cjs and its modules in lib/core/doctor/, the plugin health check. |
| Goldfish | A fresh reviewer agent with no conversation context (EGM method). |
| RELEASE-DONE | The message from the Theo release session (jsagi-e5) that freed Theo pushes. Received 2026-12-15 about 11:10 (412-SYNC.md). |

### 0.2 Live state (2026-12-15, from 412-SYNC.md)

- Hosted Theo is build 7e28c4ad5f14f1ba16118588abece1d4f1bcb858 with THEO_ANCHOR_SEARCH=1 and hybrid search unset. brain_ask answers `anchor_fulltext` live, so D-07's live check can pass now.
- vocabulary_sha256 (11a19102...) and nest_contract are unchanged by Theo Phase 58. The pin is still stale (R8) and is re-pinned by 412-02.
- brain_ask question calls cost about 180 ms more at p50 with tag search on (owner exception on the Theo latency gate; Theo todo 2026-12-15-p58-hosted-anchor-latency.md, not in the 412 Codex lane). 412 adds no brain_ask call on the suggest_next path; the claims read keeps its 2,500 ms wait (FW_CLAIMS_WAIT_MS).
- The Theo freeze is lifted: the Theo lane may push after it reviews every commit ahead of origin, and never stages src/generated/*.
- 7e28c4ad is not a signed build. It does not have the Theo lane task 2 change (job values still reach Aura on the ranked reads), so it must never enter `signed_theo_builds`.

### 0.3 The locked rulings, one line each

Owner rulings (locked):
- OR-412-1 Tag leads: a tag-search row is a lead, never a named method and never a claims target; project its anchor_kind and anchor_status; set tag_miss.
- OR-412-2 Job by relevance: per call, the job comes from the chat turn, else the active nest, else the room goal, else none (unscoped, today's bytes); the source stays local.
- OR-412-3 Words: the person's need text goes to Theo too, through a new canon entry and a counsel brief, behind its own off switch until counsel answers; the rest of 412 ships without it.
- OR-412-4 Route: reuse Theo's existing nest reads; amend entry 45 to name them and the section_kind and request_id handles; the owner signs.
- OR-412-5 Live at the end: the last gate turns the route on after the owner signs an evidence pack (no retention, no forwarding, logs written down, guard tests, boundary scan, clinical route off, one live scoped answer).
- OR-412-6 Codex: Codex builds the Theo lane and reviews every gate as Goldfish and owner proxy.
- OR-412-7 Newer layer: claims, biases, recipes and job-fit reach Larry with their evidence (source, holder, conditions), never a score, rank or count.

CTO decisions (recorded):
- D-01 (revised 2026-12-15): section_kind comes from job_id alone: the first pinned Theo canon section whose primary job is the job, else `strategy`; the active nest section never goes on the wire.
- D-02: the closed lists (12 section kinds, 20 jobs, canon sha) come from Theo `nest_contract` through the pin; the guard checks against the pin; add a guard row for nest_contract.
- D-03: `nest` is a typed sub-object with three closed proofs; any extra key blocks; the free-text walk does not change; the words leg gets its own typed row, off by default.
- D-04: re-pin by the refresh script, never by hand; the doctor WARNs on vocabulary and canon sha drift.
- D-05: the intake flows ask for the `file-a-source` recipe by flow, not by job match; empty step frameworks mean "practice, no method named".
- D-06: Larry's words come from Theo's job-fit marks, anchor_kind and anchor_status, with the three statement source tags; recipes speak Theo's lines word for word.
- D-07: do not assume hosted tag search is on; the final gate checks one live anchor_fulltext answer.
- D-08: a non-English need becomes a short English methodology question before the Theo call, on the same guard path.
Also recorded: the CTO call of 2026-12-15 (jsagi-04): Theo must not forward job_id or its label to Aura; and the stage 5 and stage 6 review resolutions, applied in this r3.

## 1. Plain picture

Theo can sort its shelf by the job the person is doing. Today the plugin never says the job.
After 412 the plugin says the job as three closed handles: a job id, a section kind that follows from the job id, and a random request id. It sends them only to the two ranked reads, only to a Theo build the owner signed, and only after the owner signs the evidence pack.
Theo uses the job in its own memory to put the serving methods first. It does not pass the job to its database (the Theo lane change). Larry then says why a method is first, in plain words, with no score.
While counsel has not ruled, a call carries the job key or the shape packet, never both.
The person's own words (the words leg) are built but stay switched off until counsel answers.

## 2. Design rules

1. One order: Theo's. The plugin adds no ranker and no resolver of methods. The job-key picker (4.3) picks a job by a fixed order of sources; it never orders methods. There is one picker.
2. Closed handles only on the wire. A bad nest is BLOCKED with a typed class, never declined to `ambiguous` (R1).
3. Unscoped calls keep their exact bytes. A scoped call appends one key, `nest`, last.
4. Four committed data bits in one file, all default off: `job_key_channel` (entry 45), `job_key_with_shape` (the combination, pending counsel), `words_leg` (entry 48), plus the list `signed_theo_builds`. An environment variable can force a bit off. Only a commit can turn a bit on or sign a build. The guard owns the one reader (4.1).
5. No score, rank, tier name or count reaches the person, in Larry's words or on the side panel. Theo's counts are read to choose words, then dropped.
6. The active nest section never goes on the wire (D-01).
7. Every plugin-authored wording string of this phase lives in lib/core/theo-additive-keys.cjs, beside TIER_WORDS. Other files import it. Theo's own returned lines (recipe `say`, `next_move_line`) are quoted, not authored, so they are not plugin wording.
8. Run-time WARNs go to one count-only telemetry file and are read by the doctor (4.6). No room write.
9. No em dash and no en dash in any file this phase writes.

## 3. Wire payloads (exact JSON)

### 3.1 The nest block

```json
{"section_kind": "solution-design", "job_id": "design-solution", "request_id": "3f2b8c1e-9a4d-4c7e-8b21-5d6f7a8b9c0d"}
```
- Exactly these three keys, in this order.
- `job_id`: a member of the pin field `user_job_ids` (20 ids). The guard proves it against `_loadMethodPinEnums().user_job_ids`. The pin's new `nest_contract.user_jobs` must equal `user_job_ids` (checked by `validateMethodPin`, 4.6); the guard never reads `nest_contract.user_jobs` directly.
- `section_kind`: derived from `job_id` alone (D-01): the first entry of the pin field `nest_contract.sections` (Theo's order) whose `job_id` is the job; else `strategy`. It is always a member of the pin field `nest_contract.section_kinds` (12 kinds).
- `request_id`: `crypto.randomUUID()`, minted per call, never reused, never stored. Its only purpose: Theo echoes it in the answer, so a caller can match an answer to its call. It names no person and no matter. Pattern `^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`.

### 3.2 recommend_chain

Unscoped (unchanged): `{"problem_type":"IllDefined","max_steps":6}`
Shaped (unchanged): `{"problem_type":"IllDefined","max_steps":6,"shape":{...}}`
Scoped: `{"problem_type":"IllDefined","max_steps":6,"nest":{...3.1...}}`
Shaped and scoped: only when `job_key_with_shape` is on (counsel). While it is off, a caller that holds both sends the scoped form. The nest wins because it is what orders the chain; the shape on recommend_chain only adds two source labels (`problem_type_source`, `rung_source`) and a type check (Theo C/recommend-chain.ts:1182-1197). The drop is recorded locally as `local.shape_dropped: true`.

### 3.3 commands_for_problem_type

Unscoped (unchanged): `{"problem_type":"IllDefined"}`
Scoped: `{"problem_type":"IllDefined","nest":{...}}`
`limit` stays omitted (FeyMinto takes Theo's default of 50).

### 3.4 find_frameworks_for_problem_type

Unchanged at run time: `{"problem_type":"IllDefined"}`. The plugin never sends `nest` on this read: Theo answers `not_derivable` there, so a nest buys only a repeat canon check. The read stays named in the entry 45 amendment (6.1) because Theo accepts the scope on it, and the guard row accepts a valid nest so the canon and the guard agree.

### 3.5 nest_contract

`{}`. Read by the pin refresh only (4.6). Never at run time.

### 3.6 theo_health (build check)

`{}`. The existing read. Its `build_stamp.sha` is compared with `signed_theo_builds` before any scoped call (4.3). The plugin caches the sha for 60 seconds per process. Nothing new goes on the wire.

### 3.7 Words leg (built, off)

No new Theo key. The need text rides on the existing brain_ask `question`, with no `shape` (the combination stays a counsel question). The one caller is the shim brain_ask tool with the opt-in argument `need_text: true`; the full path is in 4.11. The guard rows for find_bottlenecks, find_whitespace and persona_card exist, but 412 builds no caller for them (recorded limit against OR-412-3, 4.11).

## 4. Change per module

### 4.1 lib/core/part8-egress-guard.cjs (plan 412-01)

**Activation reader (one owner).** The guard owns it and exports `activation(name)` and `signedTheoBuilds()`. Senders (theo-ask.cjs, brain-client.cjs, the shim) call these exports. No second reader exists. File `data/part8-activations.json`:
```json
{"schema":"mos.part8-activations/1","job_key_channel":false,"job_key_with_shape":false,"words_leg":false,"signed_theo_builds":[]}
```
Read once with fs.readFileSync (no require; the hook module count stays flat). Unreadable or malformed means every bit off and no signed build. `MINDRIAN_PART8_FORCE_OFF=job_key_channel,job_key_with_shape,words_leg` forces bits off. Test seam `_resetActivationsForTest(path)`.

**Pin enums.** `_loadMethodPinEnums()` gains `section_kinds` (from the pin field `nest_contract.section_kinds`). A pin without it gives an empty set (fail closed).

**Step 0d, need_text strip.** Next to step 0c, same rules. On a brain_ask payload with own key `need_text`:
- the tool name is a shim name (`_isShimBrainAsk`), `opts.wire !== true` and the value is exactly `true`: remove the key and set `needText = true` for this call;
- any other case (another tool name, `opts.wire === true`, any other value): block `need_text_refused`.
On the wire path, `needText` comes only from `opts.needText` (set by callTool, 4.2).

**Step 1e, nest arm.** After 1d (shape arm) and before step 2. Step 1 (the default-deny scan of the whole payload) still runs first and is unchanged.
```
1e. if payload has own key `nest`:
      base = _typedToolBase(toolName)
      if base not in NEST_SCOPED_TOOLS (recommend_chain, commands_for_problem_type, find_frameworks_for_problem_type):
          block {class: 'nest_not_accepted'}
      if activation('job_key_channel') !== true:
          block {class: 'job_key_inactive'}
      if payload has own key `shape` and activation('job_key_with_shape') !== true:
          block {class: 'nest_with_shape_inactive'}
      p = _proveNestBlock(payload.nest)        // exact 3 keys; job in user_job_ids; section in section_kinds; UUID v4
      if !p.ok: block {class: 'nest_invalid', field: p.field}   // field is a key name, never a value
      rest = payload without `nest`
      v = _classifyUnscoped(rest, opts)         // the existing arm decides the rest
      if v.verdict === 'allow': return {verdict: 'allow', class: v.class, reason: v.reason + '; nest: closed handles'}
      return v.verdict === 'block' ? v : {verdict: 'block', class: 'nest_rest_unproven'}
```
Why block on an `ambiguous` rest: a scoped call is a new channel. It must be fully proven or not sent. The guard does not check the Theo build: it is synchronous and offline. The build check is on the sender (4.3).

**recommend_chain arm (:629-644)** gains one optional key, `shape`. Proof: `validateShapePacket(shape).ok === true` and `shape.problem_type === payload.problem_type`, through the existing lazy `_loadShapePacket`. Today's shaped call becomes a proven allow instead of an ambiguous disclosure. The arm stays before framework_step, framework_techniques and case_story (test-361 leg 5). Shape plus nest is decided at 1e.

**New TYPED_READ_TOOLS row** `nest_contract: {kind: 'handle', required: [], optional: [], fields: {}}` (D-02). `{}` already allows at step 1b; the row documents the read.

**Step 1f, words leg, and the export `needTextVerdict(text, opts)`.** Placed BEFORE step 1d, so a model-supplied `shape` on the hook path cannot pre-empt it. Runs only when `needText === true` and the tool base is in `WORDS_LEG_TOOLS = {brain_ask: ['question'], find_bottlenecks: ['question'], find_whitespace: ['question'], persona_card: ['question', 'mission']}`. If `activation('words_leg') !== true`, step 1f does nothing and the call is decided exactly as today.
When on, the payload keys are decided as follows:
- A `shape` key, when present, must pass `validateShapePacket`; else block `shape_invalid`. (Step 1 already scanned it.)
- Any key that is not a free-text key of the row and not `shape` blocks `need_text_extra_key`.
- Each free-text key present is decided by `needTextVerdict(value, opts)`. The strictest result wins.

`needTextVerdict(text, opts)`, one implementation, also called by brain-client `ask()` (4.2):
```
if typeof text !== 'string' or text is empty:          block need_text_empty
s = scanForContent({q: text})                           // the full default-deny list on the text itself
if s.hit:                                              block content_set
if _hasOpaqueSecretToken(text):                        block content_set
if text.length > 240:                                  block need_text_over_cap
t = theoVerdict(text, {toolName, roomDir, lexicon})    // allow or block, never ambiguous
if t.verdict === 'allow':                              allow need_text
if t.class === 'content_set':                          return t
if t.class === 'room_content':                         return t   // token_class one of TOKEN_CLASSES (below)
if t.class === 'room_check_unavailable':               return t
if t.class === 'sprouts_required':
    if t.token_class !== 'edge_rule':                  return t   // body_shape, private_marker, pasted_text, room_check_unavailable
    if _hasUnknownProperName(text, false) or _scriptEdgeRule(text): block need_text_name
    allow need_text
return t                                               // any other block class: keep it
```
- Why the explicit scan: today the brain_ask free-text key is blanked before `scanForContent` (part8-egress-guard.cjs:2452-2471, :2603-2606) and decided only in theoVerdict (:2660-2664).
- The real token classes. `TOKEN_CLASSES` (part8-egress-guard.cjs:1746-1749) for `room_content`: room_term, claim, person, venture_name, room_name, room_file, private_context, identifier, name. The five `sprouts_required` classes, `SR_REASONS` (:2084-2090): body_shape, edge_rule, private_marker, room_check_unavailable, pasted_text.
- What the leg widens, and only this: `sprouts_required` with `edge_rule`, which theoVerdict raises for a prose rule hit, a first-person statement, a private possessive (`PRIVATE_POSSESSIVE`, :1795), a confidentiality word (`PRIVATE_CONFIDENTIAL`, :1796), an unknown proper name or the script name rule (:2259-2265). The leg allows the first four (a need sentence is first-person by nature) and keeps the name rules as a block (`need_text_name`). Every room-lexicon class, every content pattern (names of places, emails, identifiers), credentials, pasted text, bodies and private markers still block.

### 4.2 lib/core/brain-client.cjs (plans 412-03, 412-04, 412-05)

- `recommendChain(problemType, maxSteps, opts)`: `opts.nest` is appended last. When `opts.nest` and a valid `opts.shape` are both present and `activation('job_key_with_shape') !== true`, the nest wins and the shape is dropped; the function returns the answer with a local field `local: {shape_dropped: true}` (never on the wire). No nest, no change in bytes.
- `callTool(name, args, opts)`: the existing third argument (timeoutMs, signal; brain-client.cjs:422-440) gains `need_text`. callTool passes `needText: opts && opts.need_text === true` into `classify`. Default false.
- `ask(question, opts)`: `opts.need_text === true` and `activation('words_leg') === true` change two things only: the pre-gate calls `guard.needTextVerdict(question, ...)` in place of `_typedFreeformGate` (brain-client.cjs:1394-1417, called at :2396), and the wire is `{question}` with no shape, sent as `callTool('brain_ask', {question}, {need_text: true})`. The paste cut (`_cutPasteForTheo`, :1430) still runs first. With the bit off, `need_text` is ignored and ask() behaves as today.
- `_projectGroundingRow` (lead rows, :1833-1845): add `anchor_kind` (enum name, job, description) and `anchor_status` (enum ruled, draft) from `match.fulltext`, only when the value is in its enum. Never `rank`, never `score`.
- `_meaningBlock` (:1934-1960):
  - `anchor_fulltext` with no lead and no named row: add `tag_miss: true`.
  - `lexical` with `anchor_unavailable`: `{search_mode: 'lexical', tag_miss: true, tag_miss_reason: <anchor_index_missing|anchor_query_failed|anchor_read_timeout|other>}`.
  - `lexical` with `vector_unavailable` only: unchanged `{search_mode: 'lexical'}` (411 byte identity).
  - `candidates.fulltext` is read only to confirm a miss (`=== 0`). The number is never projected.
- `_projectFrameworkClaims` (:1971-1993): add per claim `source` (at most 2 anchor labels, each capped 120, label text only, no ids), `contested` (true when `anatomy.contested_by` is a non-empty list), `holds_when` (`anatomy.conditions`, capped 200), `not_when` (`anatomy.counter_conditions`, capped 200). Keys come from the widened lists in 4.4. A lead alone still never gets a claims read (`_claimsTarget`).
- `theoBuildSha()`: the `build_stamp.sha` of the existing theo_health read, cached per process for 60 seconds. Null when unknown or older than 60 seconds and the refresh read failed.

### 4.3 The one job-key picker: lib/core/feyminto/theo-ask.cjs (plan 412-04)

One exported function, `nestScopeFor`. `nestHandles` calls it; suggest_next calls it. The CORE_SECTIONS check on the wire path (`nestHandles`, theo-ask.cjs:134-139) is removed: `nestHandles` keeps `section` and the nest job as local inputs only.

```
nestScopeFor({chatJobId, intentJobIds, nestJobId, activeSection, goalJob, pin, buildSha})
  -> {nest: {section_kind, job_id, request_id} | null,
      local: {job_source: 'chat'|'nest'|'room'|null, active_section: string|null, shape_dropped: false, reason: string|null}}
```
One return shape always. `nest` is null exactly when `local.reason` is not null. `shape_dropped` is set to true later by recommendChain when it applies.
- `reason: 'channel_off'`: `activation('job_key_channel') !== true`.
- `reason: 'theo_build_unsigned'`: `buildSha` is null or not in `signedTheoBuilds()`. One telemetry event `theo_build_unsigned` per process (4.6). The call goes unscoped with today's bytes.
- Order of sources (OR-412-2), first valid wins:
  1. chat: `chatJobId` (the new suggest_next input, 4.5), else `intentJobIds[0]` (matchJobs, only when MINDRIAN_INTENT_MATCH=on). `job_source: 'chat'`.
  2. nest: `nestJobId` (getSectionJob of the active nest section). `job_source: 'nest'`.
  3. room: `goalJob.id` when `goalJob.state === 'set'`. `job_source: 'room'`.
  4. none: `reason: 'no_job'` (unscoped bytes).
- Valid means: a member of pin `user_job_ids`. An invalid id falls through to the next source. `explore` is valid for Theo; the goal gate keeps its own rule.
- `section_kind`: the 3.1 rule, from `job_id` alone. `activeSection` only fills `local.active_section`.
- `request_id`: `crypto.randomUUID()`.
- `local` goes to provenance only: FeyMinto `handles_on_wire` and the suggest_next field `nest_provenance`. It is never a wire key (JOBK-06).
- The chat job wins for that turn and changes neither the nest job nor the goal job. Nothing is written.

FeyMinto `askTheoForNest`: when a nest is returned, add it to the commands_for_problem_type and recommend_chain plans only (not find_frameworks_for_problem_type, 3.4). `handles_on_wire` gains `nest`.

**Shared mismatch helper.** `scopedWithFallback(callScoped, callUnscoped)` in theo-ask.cjs, used by suggest_next (through chain-recommender) and by FeyMinto. A scoped answer with `nest.status === 'mismatch'` (reasons unknown_section, job_not_in_canon) gets exactly one unscoped call. One telemetry event `theo_nest_canon_drift <reason>` is written (4.6). No retry with the same nest. No loop. FeyMinto then shows the unscoped chain, never an empty one.

### 4.4 lib/core/theo-additive-keys.cjs (plans 412-03, 412-04, 412-05)

Widened and new pick-lists (each with a test; arm 8 of tests/test-396-compose-envelope.cjs stays the tripwire for unnamed keys):
- `THEO_CHAIN_ADDITIVE_KEYS` += `ranking`.
- `THEO_NEST_KEYS` = status, reason, job_id, job_match. (section_kind and request_id are not copied back to the model.)
- `THEO_JOB_MATCH_KEYS` = basis, by_step. (Counts steps_serving and steps_total are dropped.)
- `THEO_BY_STEP_KEYS` = step, job_fit, fit_source, statement_fit, statement.
- `THEO_STATEMENT_KEYS` = status, pws_jtbd, pws_jtbd_pws_backed, via.
- `THEO_RECIPE_KEYS` += never. `THEO_RECIPE_STEP_KEYS` += instruction. `THEO_RECIPE_OFFER_TURN_KEYS` += next_move_line.
- `THEO_BIAS_ROW_KEYS` += quote, how.
- `THEO_CLAIM_ADDITIVE_KEYS` += anchors. `THEO_ANATOMY_KEYS` += conditions, counter_conditions, contested_by. (No third claim list.)
- `THEO_ANCHOR_MATCH_KEYS` = anchor_kind, anchor_status.
- Wording constants, the one source (rule 7): `JOB_FIT_WORDS` (serves_job, partial), `TAG_LEAD_WORDS` (job, description, name), `STATEMENT_TAGS` (ruled and PwS-backed, ruled not PwS-backed, draft), `CLAIM_LINE` and `BIAS_LINE` templates, `FACE_JOB_LINES` (sent, not sent with each local reason).
- `tierWords(tier, counts)` loses the counts branch (:84-93): the side panel says the tier words only, never "N PwS passages from M sources" (OR-412-7). The `counts` argument is ignored.

### 4.5 lib/mcp/tools/sensors.cjs suggest_next (plan 412-04)

- Input schema gains `job_id: z.enum(<pinned user_job_ids>).optional()`, described as: "The job the person is doing in this turn, mapped by you from the 20 ids. Omit when unsure." The enum is read from the pin at registration. The plan checks the tool-budget and description-parity tests.
- Order flips: goalJobFor, matchJobs, the nest job (the read part of resolveNextMoveCore, reused, not copied), `theoBuildSha()`, then `nestScopeFor`, then `chainOfferForReach(top, {nest})`, then methodContextForPull, then resolveNextMove.
- The reply gains `nest_provenance` (the `local` object of 4.3). It is local text for the host model.
- The tool's declared `hitl_why` (sensors.cjs:855) says "no write of any kind". It changes to say the call may append one count-only line to ~/.mindrian/telemetry/theo-scope.log and never writes the room (4.6).

### 4.6 Pin, refresh, doctor and the run-time event file (plan 412-02)

- `scripts/refresh-framework-names.cjs --live` also reads `nest_contract {}` once and writes `nest_contract: {version, section_kinds[12], user_jobs[20], canon_sha256, canon_plugin_tag, sections: [{section_kind, job_id, secondary_job_id}]}` into data/theo-method-pin.json through `buildMethodPin`, in Theo's order. `validateMethodPin` (`--check`, offline) requires `nest_contract.user_jobs` to equal `user_job_ids` and JOB_VOCABULARY, and every `sections[].section_kind` to be in `section_kinds`.
- Never hand-edit. RELEASE-DONE has come (0.2). Run `--live` after the Theo lane deploy of tasks 2 and 4, so the pin and the signed build match the final hosted build.
- Run-time events. No doctor event log exists today (grep of lib/core/doctor and scripts/doctor.cjs, PROVEN). The existing pattern is lib/core/part8-outage-log.cjs: one count-only line per event in `~/.mindrian/telemetry/part8-guard-outage.log`, Node built-ins only, never a payload byte, never throws. 412 adds the sibling `lib/core/theo-scope-log.cjs` with the same rules, writing `~/.mindrian/telemetry/theo-scope.log`, one line `<ISO time> <event> <reason>`, events `theo_build_unsigned` and `theo_nest_canon_drift` (reason `unknown_section` or `job_not_in_canon`). No value of a nest ever goes in the file.
- Doctor `theo-method-pin` module (lib/core/doctor/theo-method-pin-module.cjs) WARNs when: `ctx.theoVocabularySha256` or `ctx.theoCanonSha256` differs from the pin (D-04); data/section-job-canon.json and the pinned Theo sections disagree (R4, personas); `ctx.theoBuildSha` is not in `signed_theo_builds`; or theo-scope.log holds an event from the last 7 days.
- R4 (personas drift) is not fixed in 412. The fix is a Theo canon re-sync, owner call (10, O2). Because section_kind no longer comes from the active nest, the drift does not change the wire.

### 4.7 lib/brain/chain-recommender.cjs (plan 412-04)

- `chainOfferForReach(reach, {nest})` calls `recommendChain(problemType, undefined, {nest})` through `scopedWithFallback` (4.3).
- The offer copies `ranking` and a narrowed `nest` (4.4) and adds `job_fit_words`: one plain clause per step that serves the job, built from `JOB_FIT_WORDS` (4.4), chosen by fit, never ordered by the plugin. A `none` gives no clause: it means "not declared for this job", not "bad method".

### 4.8 lib/core/feyminto/theo-face.cjs (plan 412-04)

The "Section and job were not sent ... (THEO-PREP item 1)" lines (:238-239, :360, :369-370) are replaced by `FACE_JOB_LINES` (4.4): "Theo was told this nest's job ({job label})." when `nest` is in `handles_on_wire`; otherwise the line for the local reason (channel off, build unsigned, no job). tests/test-36925-theo-face.cjs:292-293 and :386-399 change in the same commit (R7).

### 4.9 Larry wording: skills/larry-personality/SKILL.md (plan 412-05)

Add to "Sourced Claims from Theo in chat" (:131) one rule per line. The strings are quoted from theo-additive-keys.cjs (4.4); a test keeps the SKILL text equal to the constants:
- Tag lead by `anchor_kind` (job, description, name), then check fit with the person.
- Statement tags (D-06): ruled and PwS-backed "(PwS job statement)"; ruled, not PwS-backed "(job statement, not yet checked against PwS sources)"; draft "(draft job statement, not reviewed)". Never quote a draft as ruled.
- Claim line (OR-412-7): the claim, its source tag, "source: {label}", "holds when {holds_when}" when present, "contested" when contested. At most one claim line per turn.
- Bias line: the existing watch line plus "how: {how}" or the quoted source line when present.
- Tag miss: say the footing is thin; never call a row a match.
- Non-English need (D-08): translate to a short English methodology question first; the question takes the same guard path.
- Recipes: Theo's `offer.turn1.say` and `next_move_line` word for word.
- Words leg: set `need_text: true` on brain_ask only when the question is the person's own need sentence; never for a generic question. While the bit is off the flag changes nothing.
The theo-method-context "no claim line" rule (theo-method-context.cjs:411-413, CTO 2026-12-13) is replaced by the OR-412-7 claim line.
Plan 412-05 also checks whether the F.1 option confidence number (_blendConfidence, brain-client.cjs:1750-1756) reaches any person-facing text, and removes it there if it does.

### 4.10 Intake flows: file-a-source by flow (plan 412-06, D-05)

commands/file-meeting.md, commands/vault.md (import) and commands/research.md (file step) each gain one step: before filing, call the guarded brain_ask with `method_view {name: "file-a-source", depth: "next_step"}` and say Theo's returned lines word for word (Theo's text, so rule 7 does not apply). This reuses the shim's method_view door (step 0c, lib/brain/method-context-reader.cjs:208-231). An empty step framework list reads "practice, no method named". Lesson claims read "owner tier, proposed", never confirmed. The plan checks the MCP `meeting` tool for Desktop parity (Tri-Polar rule).

### 4.11 Words leg caller, end to end: scripts/mindrian-brain-mcp-client.cjs (plan 412-05)

The path, in order. Every step is a no-op change while `words_leg` is off.
1. Larry calls the shim tool `brain_ask` with `{question, need_text: true}`. The schema gains `need_text: z.literal(true).optional()`, described as: "Set only when the question is the person's own need sentence. Has no effect until the need-text channel is switched on."
2. The host hook runs the guard on that payload (tool name is the shim name, wire not true). Step 0d strips `need_text` and sets `needText`. Step 1f decides the question with `needTextVerdict`. With the bit off, 0d still strips the key and the verdict is today's.
3. The shim handler (scripts/mindrian-brain-mcp-client.cjs:313-323) removes `need_text` from the arguments and calls `brainClient.ask(question, {need_text: true, meaningDirective: true})`. It does not pass the room shape on this call.
4. `ask()` runs the paste cut, then `needTextVerdict` as its pre-gate, then `callTool('brain_ask', {question}, {need_text: true})` (4.2).
5. `callTool` runs `classify` with `wire: true` and `needText: true`. A `need_text` key in the wire arguments would block `need_text_refused`, so the shim's removal in step 3 is enforced.
Recorded limit against OR-412-3: find_bottlenecks, find_whitespace and persona_card have guard rows but no plugin caller in 412. A caller for them is a later phase, after counsel rules.

## 5. Guard rows: summary table

| Tool | Required | Optional | Closed proofs | On failure |
|---|---|---|---|---|
| recommend_chain | problem_type, max_steps | shape, nest | problem_type enum; max_steps 1..6; shape by validateShapePacket and equal type; nest by 1e | shape unproven: ambiguous (today); nest bad: block nest_invalid; shape with nest while the bit is off: block nest_with_shape_inactive |
| commands_for_problem_type | problem_type | limit, nest | enum; limit 1..100; nest by 1e | nest bad: block |
| find_frameworks_for_problem_type | problem_type | nest (guard accepts; plugin never sends) | enum; nest by 1e | nest bad: block |
| any other tool | | nest present | none | block nest_not_accepted |
| nest_contract | | | none | n/a (`{}`) |
| brain_ask (shim scope) | as today | need_text (stripped at 0d) | 1f: needTextVerdict | bit off: today's verdict; need_text on another tool, on the wire or not `true`: block need_text_refused |
| find_bottlenecks, find_whitespace, persona_card | as today | (call option only) | 1f: needTextVerdict | bit off: today's verdict |

All nest rows also block `job_key_inactive` while `job_key_channel` is off.

## 6. Canon text

### 6.1 Entry 45 amendment (owner signs, OR-412-4)

Append to Appendix D entry 45, after the activation sentence:

> **Amendment 1 (Phase 412, 2026-12-15, owner as Canon Custodian; ACTIVATION PENDING CONDITIONS).** The designated route is Theo's existing nest scope on three read-only reads: `recommend_chain`, `commands_for_problem_type` and `find_frameworks_for_problem_type`. No other Theo read accepts it. The scope is one optional object `nest` with exactly three values: `job_id` (one of the 20 closed job ids, pinned from Theo `nest_contract`), `section_kind` (one of the 12 closed section kinds, pinned from Theo `nest_contract`, derived from `job_id` alone and never from the person's current work) and `request_id` (a random UUID version 4 that the plugin mints per call and never stores; Theo echoes it so an answer can be matched to its call; it identifies no person and no matter). These values ride beside the `problem_type` that Part 8 already allows. Until counsel rules on the combination, a call carries the scope or the closed shape packet of the 2026-11-08 ruling, never both. `phase_id`, `framework_id` and `cynefin_domain` are not sent in this amendment. The plugin picks the job by a fixed order of sources (the turn, then the active section, then the room goal) and keeps that choice local. The plugin guard blocks any other key, any value outside the pinned lists and any scope on another read. The plugin sends the scope only to a Theo build the owner listed as signed; it checks the build at most 60 seconds before each scoped call, so for at most 60 seconds after a Theo deploy a scoped call can reach a build not yet checked. Every Theo build runs, in Theo CI, a test proving that the scope values reach no database parameter, log line or file, so a build in that window keeps the property. Theo uses `job_id` in process memory to order and mark results and does not send it, its label, `section_kind` or `request_id` to its database or any other subprocessor. The route turns on only after the owner signs the Phase 412 evidence pack. Part 8 text is unchanged.

### 6.2 New entry 48: the need-text channel (ACTIVATION PENDING COUNSEL)

> 48. **Part 8 need-text channel: the person's own words on Theo question keys (owner ruling OR-412-3, 2026-12-15; ACTIVATION PENDING COUNSEL, not in force).** Scope: the sentence the person writes to describe what they need, sent as the `question` of `brain_ask` (the one caller built), and by later phases as the `question` of `find_bottlenecks` or `find_whitespace` or the `question` and `mission` of `persona_card`, to find methods by meaning. Today the guard sends such text only when it reads as a generic methodology question. This channel would also send a first-person need sentence. Controls while built: one plugin switch (`words_leg`), off by default, turned on only by a signed commit; only the plugin's own brain_ask tool can mark a call, and the mark never goes on the wire; no shape packet rides with the text; on each marked text the guard runs the full default-deny scan (place names, emails, identifiers and the other content patterns), the credential rule, a 240 character cap, the room-lexicon rule and the proper-name rules, and relaxes only the rule that refuses a first-person or possessive sentence; no room artifact, file, meeting text or identifier is attached. Known processing: Theo sends question terms and word grams, and in meaning mode a vector derived from the question, to its graph database, a Theo subprocessor (412-THEO-LANE-READINESS.md). Activation is blocked until counsel rules on: the data that may be sent, the subprocessor processing (or the in-memory alternative of the counsel brief), retention, and the clinical and regulated personas of Part 8. Part 8 text is unchanged by this entry; the LOCAL -> BRAIN: NO invariant stands for every other flow.

Bump the canon version (v1.30 -> v1.31) in the same commit as both entries. Mirror to docs/CANON-PHASE-MAP.md.

### 6.3 Counsel brief (one page, plain English)

**History.** On 2026-12-02 you approved, with conditions, a channel (entry 45) to send fixed job codes to Theo, our method server. It is not in force yet. This brief asks you to confirm how we will meet your conditions, and asks two new questions.

**How a call travels.** The plugin on the person's computer sends a small request to Theo, a server hosted by Render. Theo reads its method database, hosted by Neo4j Aura, and sends an answer back. Render and Aura are Theo's subprocessors.

**What we ask.**
1. Confirm that the job-key route may go live as amended (Theo reads that already exist, three fixed values).
2. May the job key travel together with the shape packet you already allowed?
3. Rule on a new channel (entry 48) that would send the person's own need sentence to Theo to find a method.

**The job key, in one picture.** A librarian can sort the shelf faster if you say what job you are doing. We say the job as a code from a fixed list of 20 (for example `prepare-pitch`), a section code from a fixed list of 12 that follows from the job code alone (so it says nothing about where the person is working), and a random ticket number that changes every call (Theo hands it back so the answer matches the question). No names, no text, no file. The plugin refuses to send anything else.

**What changed since your approval.**
- The route is Theo reads that already exist, not a new one.
- Two of those reads used to pass the job code on to the Aura database. Theo will now keep the job code in its own memory and never pass it on. You will see the test that proves this before go-live, and the same test runs on every new Theo version.
- The plugin sends the job code only to a Theo version the owner signed. It re-checks the version at most every 60 seconds, so for up to 60 seconds after Theo changes, a job code can reach a version not yet signed. The every-version test above covers that window.

**The combination question.** The shape packet you allowed on 2026-11-08 holds fixed-list values only (stage, role, domain, constraint categories). Until you rule, a call carries the job code or the shape packet, never both. Question: is the job code plus the shape packet still not linkable to a person? We believe a combination of fixed lists with no free text is not linkable, but entry 45 asks you to decide combinations.

**The evidence you will see before go-live.** The list in section 7 of the design.

**The words channel.** A person types "I need to show investors the market is real". Today the plugin sends that only if it reads as a generic method question. The new channel would send the person's first-person sentence.
- What Theo does with the words today: it turns them into search terms and word groups and sends them to the Aura database to search. In meaning mode Theo also sends a number list (a vector) made from the words. You must rule on this.
- Alternative A (not built): Theo searches a copy of its method index inside its own process, so the words never leave Theo.
- Alternative B (not built; a Theo-side item outside this phase; we ask you to rule on it first): Theo fetches a candidate set from its database using only the fixed codes (the job code and the problem type), then compares the sentence with those candidates in its own memory using its local meaning model. No term, word group or vector leaves Theo.
- Controls in every form: off by default, one signed switch, only the plugin's own question tool can use it, a length cap, the existing checks for place names, emails, identifiers, keys, personal names and the person's own room words, and no files attached.
- We ask you to rule on: which form may go live, under which retention, and whether the clinical and regulated personas (HIPAA, FDA Part 11, IRB, attorney-client) must keep it off.

**What stays the same.** Part 8 itself does not change. Room content, meetings, files and decisions never go to Theo.

## 7. Evidence pack for activation (OR-412-5)

The owner signs as Canon Custodian on one file: `.planning/phases/412-use-the-re-ordered-theo-activate-the-canon-entry-45-job-key-/412-EVIDENCE-PACK.md`. Each item names its proof. The signature commit adds the release sha to `signed_theo_builds` and flips `job_key_channel` to true. `job_key_with_shape` and `words_leg` stay false.

| # | Item | Owner of proof | Proof |
|---|---|---|---|
| E1 | No forwarding: job_id, job label, section_kind and request_id never reach Aura or any other sink | Theo lane (Codex) | Theo test with synthetic markers on success, mismatch, malformed input, timeout and driver failure; outbound parameter capture shows no marker (Codex task 2 and task 4) |
| E2 | No retention in Theo: no file, cache, log line or error text holds a marker | Theo lane | the same synthetic-marker test over stderr, files and caches; safe error codes replace free-form driver messages (Codex task 4) |
| E3 | Operational metadata written down | Theo lane | a doc listing every log stream (Render request log: method, status, path, client IP, request id, user agent, timing), its plan and its retention, read from the Render dashboard |
| E4 | Aura settings written down | Theo lane | query log on or off, parameter capture, retention; read from the Aura console |
| E5 | Plugin guard tests | plugin lane | JOBK-01 to JOBK-05 and JOBK-27 green, plus every suite in RESEARCH section 12 |
| E6 | Boundary scan | plugin lane | `node scripts/doctor.cjs --acceptance` Class O `agentshield-all-surfaces-clean` green, named in the pack as the canonical brain-boundary-scan (R5); plus a leg that classifies every scoped wire payload the 412 tests record |
| E7 | Clinical route off by default | plugin lane | `node tests/test-412-clinical-off.cjs` green. It asserts: (a) `data/part8-activations.json` as committed has `words_leg: false` and `job_key_with_shape: false`; (b) `grep -rniE "clinical" lib commands skills agents scripts` returns no line that also matches `nest|need_text|job_key` (today the grep finds only lib/mcp/app-views.cjs:83, lib/core/shallow-doc-parser.cjs:93-96 and :257, agents/framework-runner.md:47, none of them a sender); (c) with default settings, a fixture room whose shape has `domain_tag: medicine` sends no `nest` key and no need-text mark on any recorded wire call |
| E8 | One live scoped answer per path | plugin lane, final gate | captured hosted answers: one scoped recommend_chain (`nest.status: "scoped"`, Theo order kept), one `anchor_fulltext` tag lead, one claim line with its source |
| E9 | Signed build equals hosted build | both | `theo_health` build_stamp equal to the Theo lane release sha, and that sha is the only entry the signature commit adds to `signed_theo_builds` |
| E10 | No forwarding on every future build | Theo lane | the scoped-read no-forwarding test is part of tests/unit/storage-audit.test.ts and runs in .github/workflows/ci.yml on every push; the pack links one green CI run on the release sha. Whether Render deploys only after CI passes is UNVERIFIED; E3 records the answer |

### Theo lane (Codex) must deliver

1. Task 2: recommend_chain and commands_for_problem_type fetch job-independent candidates and job-fit facts, then order in process memory before any limit. `jobId` and `jobLabel` leave every Cypher parameter map. Unscoped answers stay byte-identical. Tests: ties, caps, missing jobs, unscoped parity. find_frameworks_for_problem_type unchanged.
2. Task 4: safe error codes on every path that can carry a parameter (src/http/serve.ts:224-225, src/index.ts:106-114, src/connection/executor.ts:370-374, src/connection/errors.ts:348-354). The synthetic-marker leak test of E1 and E2.
3. E10: the no-forwarding test in tests/unit/storage-audit.test.ts, run by Theo CI on every push.
4. E3 and E4 documents, including whether Render waits for CI before a deploy.
5. A check that hosted search mode is `anchor_fulltext` on the released sha (D-07).
6. Outside 412, for counsel: a short feasibility note on alternative B of the counsel brief. No build in 412.
7. Release discipline: RELEASE-DONE has come and the freeze is lifted (412-SYNC.md). Before each push, review every commit ahead of origin; never stage src/generated/*. No edit of the files 412-SYNC.md names. The anchor latency todo stays with jsagi-e5 unless the owner moves it.
8. Codex reviews each plugin plan diff as Goldfish and owner proxy (OR-412-6).

## 8. Requirements and acceptance tests

"The baseline string" in JOBK-08 means the wire string the plugin sends at commit 0ac2c2c81 (main at the date of this design), recorded once by the test from that commit's code path and stored as a fixture.

| ID | Requirement | Acceptance test |
|---|---|---|
| JOBK-01 | A valid nest on each of the three reads allows, with the switch on | guard test: 3 tools x valid nest -> allow; the reason names the nest |
| JOBK-02 | A bad nest blocks with a typed class, never ambiguous | guard test: unlisted job, free-text section (`acme-pitch`, `Dana Levi`), non-UUID, uppercase UUID, extra key, missing key, nest not an object -> block nest_invalid with the field name and no value |
| JOBK-03 | nest on any other tool blocks | guard test: brain_ask, method_claims, method_recipe + nest -> block nest_not_accepted |
| JOBK-04 | Switch off blocks every nest; unscoped calls unchanged | guard test with the activations file off: valid nest -> block job_key_inactive; plain payloads keep today's verdicts (test-361, test-386 green) |
| JOBK-05 | Shape plus nest blocks while `job_key_with_shape` is off; shape alone allows; a shape with a different type does not | guard test: shape + nest, bit off -> block nest_with_shape_inactive; bit on (seam) -> allow; shape alone -> allow known_tool_shape; shape type != problem_type -> not allow; recommendChain with both and the bit off sends nest only and returns `local.shape_dropped: true` |
| JOBK-06 | No `local` field reaches the wire | stub callTool records the payload; nest keys are exactly 3 and no wire string equals a `local` value |
| JOBK-07 | Order chat > nest > room > none; an invalid id falls through | unit test of nestScopeFor with all 16 presence combinations; every result has the one return shape of 4.3 |
| JOBK-08 | Unscoped bytes identical | recorded wire strings for recommend_chain, commands_for_problem_type and find_frameworks_for_problem_type with no job, with the channel off, and with an unsigned build: each equal to the baseline string; test-411-byte-identity green |
| JOBK-09 | Mismatch gives one unscoped call and one event, no loop, on both callers | stub returns mismatch job_not_in_canon: the suggest_next case and the FeyMinto case each make exactly 2 calls, write 1 line `theo_nest_canon_drift job_not_in_canon` to theo-scope.log (HOME seam), and FeyMinto shows the unscoped chain |
| JOBK-10 | suggest_next reads the job before the chain offer | test-c8j green; new test: a room with a goal job sends a nest on recommend_chain |
| JOBK-11 | section_kind derives from job_id alone | unit test with the pinned canon fixture: design-solution -> solution-design; understand-market -> market-analysis (first in Theo's order); prepare-pitch -> strategy; the same job with any active section gives the same section_kind |
| JOBK-12 | Pin carries nest_contract; refresh writes it; --check validates it | fixture snapshot test; `--check` exits 0 on the new pin, exits 4 on the old digest, and fails when `nest_contract.user_jobs` differs from `user_job_ids` |
| JOBK-13 | Doctor WARNs on vocabulary_sha256, canon_sha256, personas drift, an unsigned build and a recent theo-scope.log event | doctor module test with five fixtures |
| JOBK-14 | Tag leads carry anchor_kind and anchor_status, never rank or score | projection test on an anchor_fulltext fixture; test-261213-dnf and 411 projection green |
| JOBK-15 | tag_miss set only on a miss | fixtures: tag hit (no key), anchor_fulltext with no lead (tag_miss true), lexical + anchor_unavailable (tag_miss true + reason), lexical + vector_unavailable (unchanged) |
| JOBK-16 | Job-fit words follow Theo's order, come from JOB_FIT_WORDS and use no number | offer test: serves_job -> clause; none -> no clause; offer chain order equals Theo's chain order; no digit in any words string; chain-recommender and SKILL.md hold no copy of the strings (grep) |
| JOBK-17 | Claim line carries source, contested flag and conditions; no score or count | projection test plus reply-shape test |
| JOBK-18 | Draft statements never get the ruled tag | reply-shape test on a draft anchor_status row |
| JOBK-19 | Recipe offer speaks say and next_move_line word for word | offer test |
| JOBK-20 | file-a-source offered by flow at file-meeting, vault import and research file | command text test plus one shim method_view test that accepts empty step frameworks |
| JOBK-21 | Face says the job was sent only when it was, and why not when it was not | updated test-36925-theo-face legs, including channel off and unsigned build; lines equal FACE_JOB_LINES |
| JOBK-22 | Words leg off: need_text ignored, verdict unchanged | guard test: same payload with and without needText gives the same verdict; the shim with `need_text: true` sends the same wire bytes as without |
| JOBK-23 | Words leg on (test seam only): every 1f branch runs | guard test with a fixture activations file: need sentence with an email -> block content_set; with a place name (Haifa) -> block content_set; with a room-lexicon term -> block room_content; with an unknown proper name -> block need_text_name; credential token -> block content_set; over 240 -> block need_text_over_cap; pasted quote -> block sprouts_required pasted_text; a first-person need sentence that is sprouts_required edge_rule today -> allow need_text; an extra key -> block need_text_extra_key; `need_text` on a non-shim tool name, with wire true, or with a value other than true -> block need_text_refused |
| JOBK-24 | Canon entries 45 amendment and 48 present, version bumped, no dash | canon text test (grep) plus the existing canon release test |
| JOBK-25 | Every new or widened pick-list key has a test, and the arm 8 tripwire stays green | test-396-compose-envelope green; new arm per key |
| JOBK-26 | Live gate: E8, E9 and E10 captured; bits as signed | 412-07 live script output stored in the evidence pack |
| JOBK-27 | Unsigned or stale build: no nest is sent | test: buildSha null -> reason theo_build_unsigned; buildSha not in the list -> same; stale cache: a cached signed sha older than 60 seconds is re-read, and a re-read that returns an unsigned sha (or fails) sends no nest; within 60 seconds the cached sha is used; in every unsigned case the wire string equals the unscoped string and one theo-scope.log line is written per process |
| JOBK-28 | One picker and one activation reader | grep test: `CORE_SECTIONS` is not read on the theo-ask.cjs wire path; `nestScopeFor` is the only producer of a nest object in lib; `part8-activations.json` is opened only in part8-egress-guard.cjs |
| JOBK-29 | find_frameworks_for_problem_type is never sent a nest by the plugin | FeyMinto plan test: with a nest available, the find_frameworks args equal `{problem_type}` |
| JOBK-30 | Words leg end to end through the shim | test with the bit forced on in the seam: the hook verdict on `{question, need_text: true}` (shim name) uses 1f; the shim reaches the stubbed wire with `{question}` only (no need_text, no shape) and `opts.need_text === true`; with the bit off the same call is decided and sent as today |
| JOBK-31 | The side panel shows no count | tierWords test: corpus tier with counts gives the tier words only; no digit in panel tier text |
| JOBK-32 | E7 clinical-off check | `node tests/test-412-clinical-off.cjs` green (E7 a, b, c) |
| JOBK-33 | Run-time events are count-only and never hold a value | theo-scope-log test: every line matches `^\S+ (theo_build_unsigned|theo_nest_canon_drift) \S+$`; a synthetic job id or request id never appears in the file; a write failure never changes a call |
| JOBK-34 | suggest_next declared text matches the new behaviour | test: the hitl_why text names the telemetry line and still says no room write; the connector registry check stays green |

## 9. Plan split (waves, tests first)

Each plan: tests first, then code, then Codex diff review. Plugin plans run on main (no branch).

- Wave 1 (no Theo dependency, parallel):
  - 412-01 Guard: activation reader and file (all bits off, empty signed list), pin enum section_kinds, step 0d, step 1e, recommend_chain shape key, nest_contract row, step 1f and needTextVerdict. JOBK-01..05, 22, 23, 28 (reader part). Canon Custodian review on the diff.
  - 412-03 Tag leads and tag miss: projection and meaning block. JOBK-14, 15.
- Wave 2 (in order: 412-02 first, then 412-04):
  - 412-02 Pin, doctor and run-time event file: refresh writes nest_contract; validateMethodPin; theo-scope-log.cjs; doctor WARNs. JOBK-12, 13, 33. The `--live` run waits for the Theo lane deploy of tasks 2 and 4; the code and fixtures do not.
  - 412-04 Job key: nestScopeFor (one picker), theoBuildSha (60 seconds), suggest_next flip, input and hitl_why, FeyMinto plan, scopedWithFallback, chain offer words, face lines. JOBK-06..11, 16, 21, 27, 28 (picker part), 29, 34. It needs the guard of 412-01 and the pin shape of 412-02.
- Wave 3:
  - 412-05 Larry wording and the Theo layer: widened pick-lists, wording constants, tierWords without counts, SKILL.md rules, the shim need_text caller and ask() path, the _blendConfidence check. JOBK-17..19, 25, 30, 31.
  - 412-06 file-a-source by flow. JOBK-20.
  - Canon commit: entry 45 amendment and entry 48, v1.31. JOBK-24. The owner signs the amendment text.
- Wave 4 (final gate, owner):
  - 412-07 Evidence pack assembled (E1 to E10, with JOBK-32), owner signs; the signature commit adds the release sha to `signed_theo_builds` and flips `job_key_channel` to true; live capture (E8). `job_key_with_shape` and `words_leg` stay false. Release notes and README refresh. A real-room run read by the owner.

## 10. Open items

- O2 (owner, Theo canon): personas drift (R4). Recommendation: re-sync Theo's section-job canon from the plugin at the next Theo canon sync and set `ratified` only after the owner ratifies. It does not block 412: section_kind comes from the pinned Theo canon, so the wire is consistent either way.
- O5 (counsel): the combination question and the words-leg form (6.3). Neither blocks the 412 release; both bits stay off.
