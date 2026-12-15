---
phase: 412
kind: EGM Elephant design (for Goldfish review, then /gsd-plan-phase)
date: 2026-12-15
reads: 412-CONTEXT.md (OR-412-1..7, D-01 revised, D-02..08), 412-RESEARCH.md (facts, file:line), 412-THEO-DIGEST.md, 412-THEO-LANE-READINESS.md, 412-SYNC.md, egm-review/zoom_out_report.md (Resolution)
canon_parts: 8, 9, 11, 12
status: DRAFT r2 (stage 5 zoom-out resolutions applied), not yet re-reviewed
---

# 412 Design: use the re-ordered Theo and activate the entry 45 job key

Every fact cited here has a file and line in 412-RESEARCH.md (R-numbers and section numbers refer to that file).
Owner rulings OR-412-1 to OR-412-7 are locked. CTO decisions D-01 (revised 2026-12-15) to D-08, the CTO call of 2026-12-15 (jsagi-04, Theo no-forwarding) and the stage 5 resolutions are recorded here and not reopened.

## 1. Plain picture

Theo can sort its shelf by the job the person is doing. Today the plugin never says the job.
After 412 the plugin says the job as three closed handles (a job id, a section kind derived from the job, a random request id), only to the two ranked Theo reads, only on a Theo build the owner signed, and only after the owner signs the evidence pack.
Theo uses the job in its own memory to put the serving methods first. It does not pass the job to its database (the Theo lane change). Larry then says why a method is first, in plain words, with no score.
While counsel has not ruled, a call carries the job key or the shape packet, never both.
The person's own words (the words leg) are built but stay switched off until counsel answers.

## 2. Design rules (from the rulings)

1. One order: Theo's. The plugin adds no ranker and no resolver of methods. The job-key picker in section 4.3 picks a job by a fixed precedence; it never orders methods. There is one picker, not two (4.3).
2. Closed handles only on the wire. A bad nest is BLOCKED with a typed class, never declined to `ambiguous` (R1).
3. Unscoped calls keep their exact bytes. A scoped call appends one key, `nest`, last.
4. Four committed data bits in one file, all default off: `job_key_channel` (entry 45), `job_key_with_shape` (the combination, pending counsel), `words_leg` (new entry 48), plus the list `signed_theo_builds`. An environment variable can force a bit off. Nothing but a commit can turn a bit on or sign a build. One module owns the reader (4.1).
5. No score, rank, tier name or count reaches the person, in Larry's words or on the side panel. Theo's counts are read to choose words, then dropped.
6. The active nest section never goes on the wire. `section_kind` is derived from `job_id` alone (D-01 revised).
7. Each wording string has one source: `lib/core/theo-additive-keys.cjs` (the TIER_WORDS precedent). Other files point to it.
8. No em dash and no en dash in any file this phase writes.

## 3. Wire payloads (exact JSON)

### 3.1 The nest block

```json
{"section_kind": "solution-design", "job_id": "design-solution", "request_id": "3f2b8c1e-9a4d-4c7e-8b21-5d6f7a8b9c0d"}
```
- Exactly these three keys, in this order.
- `job_id`: a member of the pinned `user_job_ids` (20 ids).
- `section_kind`: derived from `job_id` alone (D-01): the first section in the pinned Theo canon (`nest_contract.sections`, pin order) whose primary `job_id` is the job; else `strategy`. It is always one of the pinned 12 kinds.
- `request_id`: `crypto.randomUUID()`, minted per call, never reused, never stored. Pattern `^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`.

### 3.2 recommend_chain

Unscoped (unchanged): `{"problem_type":"IllDefined","max_steps":6}`
Shaped (unchanged): `{"problem_type":"IllDefined","max_steps":6,"shape":{...}}`
Scoped: `{"problem_type":"IllDefined","max_steps":6,"nest":{...3.1...}}`
Shaped and scoped: only when `job_key_with_shape` is on (counsel). While it is off, a caller that has both sends the scoped form: nest wins, the shape is dropped, and the choice is recorded locally (`nest_provenance.shape_dropped: true`).

### 3.3 commands_for_problem_type

Unscoped (unchanged): `{"problem_type":"IllDefined"}`
Scoped: `{"problem_type":"IllDefined","nest":{...}}`
`limit` stays omitted (FeyMinto takes Theo's default of 50).

### 3.4 find_frameworks_for_problem_type

Unchanged at run time: `{"problem_type":"IllDefined"}`. The plugin never sends `nest` on this read: Theo answers basis `not_derivable` there, so a nest buys nothing but a repeat canon check. The read stays named in the entry 45 amendment (6.1) because Theo accepts the scope on it, and the guard row accepts a valid nest so the canon and the guard agree.

### 3.5 nest_contract

`{}`. Read by the pin refresh only (4.6). Never at run time.

### 3.6 theo_health (build check)

`{}`. The existing read. Its `build_stamp.sha` is compared with `signed_theo_builds` before any scoped call (4.3). Nothing new goes on the wire.

### 3.7 Words leg (built, off)

No new Theo key. The need text rides on the existing brain_ask `question`. The one caller is the mindrian-brain brain_ask shim (scripts/mindrian-brain-mcp-client.cjs:287-320), with an explicit opt-in argument `need_text: true` that Larry sets on his turn. The shim strips `need_text` before the wire (as it strips `method_view`, guard step 0c) and passes the call option `{need_text: true}` to `callTool`. The guard rows for find_bottlenecks, find_whitespace and persona_card exist, but 412 builds no caller for them (recorded limit against OR-412-3, 4.11).

## 4. Change per module

### 4.1 lib/core/part8-egress-guard.cjs (plan 412-01)

**Activation reader (one owner).** The guard owns it and exports `activation(name)` and `signedTheoBuilds()`. Senders (theo-ask.cjs, brain-client.cjs, the shim) call these exports; no second reader exists. File `data/part8-activations.json`:
```json
{"schema":"mos.part8-activations/1","job_key_channel":false,"job_key_with_shape":false,"words_leg":false,"signed_theo_builds":[]}
```
Read once with fs.readFileSync (no require; the hook module count stays flat). Unreadable or malformed means every bit off and no signed build. `MINDRIAN_PART8_FORCE_OFF=job_key_channel,job_key_with_shape,words_leg` forces bits off. Test seam `_resetActivationsForTest(path)`.

**Step 1e, nest arm.** Placed after 1d (shape arm) and before step 2. Step 1 (default-deny scan of the whole payload) still runs first and is unchanged.
```
1e. if payload has own key `nest`:
      base = _typedToolBase(toolName)
      if base not in NEST_SCOPED_TOOLS (recommend_chain, commands_for_problem_type, find_frameworks_for_problem_type):
          block {class: 'nest_not_accepted'}
      if activation('job_key_channel') !== true:
          block {class: 'job_key_inactive'}
      if payload has own key `shape` and activation('job_key_with_shape') !== true:
          block {class: 'nest_with_shape_inactive'}
      p = _proveNestBlock(payload.nest)        // exact 3 keys, pinned job, pinned section, UUID v4
      if !p.ok: block {class: 'nest_invalid', field: p.field}   // field is a key name, never a value
      rest = payload without `nest`
      v = _classifyUnscoped(rest, opts)         // the existing arm decides the rest
      if v.verdict === 'allow': return {verdict: 'allow', class: v.class, reason: v.reason + '; nest: closed handles'}
      return v.verdict === 'block' ? v : {verdict: 'block', class: 'nest_rest_unproven'}
```
- Why block on an `ambiguous` rest: a scoped call is a new channel. It must be fully proven or not sent.
- `_proveNestBlock` reads the pin through the existing `_loadMethodPinEnums`. A pin with no `nest_contract.section_kinds` gives an empty set, so every nest blocks `nest_invalid` (fail closed).
- The guard does not check the Theo build: it is synchronous and offline. The build check is on the sender (4.3).

**recommend_chain arm (:629-644)** gains one optional key, `shape`. Proof: `validateShapePacket(shape).ok === true` and `shape.problem_type === payload.problem_type`, through the existing lazy `_loadShapePacket`. This makes today's shaped call a proven allow instead of an ambiguous disclosure. The arm stays before framework_step, framework_techniques and case_story (test-361 leg 5). Shape plus nest is decided at 1e above.

**New TYPED_READ_TOOLS row** `nest_contract: {kind: 'handle', required: [], optional: [], fields: {}}` (D-02). `{}` already allows at 1b; the row documents the read.

**Step 1f, words leg.** After 1e. Applies when `opts.needText === true` and the tool base is in `WORDS_LEG_TOOLS = {brain_ask: ['question'], find_bottlenecks: ['question'], find_whitespace: ['question'], persona_card: ['question', 'mission']}`.
```
1f. if activation('words_leg') !== true: ignore needText (today's verdict, byte-identical)
    else, for each free-text key of the row that is present:
      s = scanForContent({[key]: value})              // the full default-deny list, run on the key itself
      if s.hit: block {class: 'content_set'}
      if _hasOpaqueSecretToken(value): block {class: 'content_set'}
      if value.length > 240: block {class: 'need_text_over_cap'}
      t = theoVerdict(value, {toolName, roomDir, lexicon})
      if t.verdict === 'block' and t.class !== 'sprouts_required': return t   // lexicon, credential, identifier, room content
      if t.class === 'sprouts_required' and t.token_class is not a prose-shape class: return t
    allow {class: 'need_text'}
```
- Why the explicit scan: today the free-text key of brain_ask is blanked before `scanForContent` (part8-egress-guard.cjs:2603-2606) and decided only in theoVerdict (:2660-2664). So 1f runs the scan on each key itself (stage 5 B2).
- What the leg widens, and only this: a `sprouts_required` verdict whose cause is the prose shape (a full sentence, part8-sprout-shape.cjs shape rules) becomes an allow. A room-lexicon term, a pasted span, a credential, an identifier, a place, a name or an email still blocks.
- Where `opts.needText` comes from: on the wire, only `callTool(name, args, {need_text: true})`. On the hook path, only for the shim scope (`_isShimBrainAsk`) when the payload carries `need_text: true`; the guard then strips the key, as step 0c strips `method_view`. A `need_text` key on any other tool name or on the wire (`opts.wire === true`) blocks `need_text_refused`. With `words_leg` off, the shim strips the key and the verdict is today's.

### 4.2 lib/core/brain-client.cjs (plans 412-03, 412-04)

- `recommendChain(problemType, maxSteps, opts)`: `opts.nest` is appended last. When `opts.nest` and a valid `opts.shape` are both present and `activation('job_key_with_shape') !== true`, the nest wins and the shape is dropped; the function returns `local.shape_dropped: true` beside the answer (never on the wire). No nest, no change in bytes.
- `callTool(name, args, callOpts)`: passes `needText: callOpts && callOpts.need_text === true` into `classify` opts. Default false.
- `_projectGroundingRow` (lead rows, :1833-1845): add `anchor_kind` (enum name, job, description) and `anchor_status` (enum ruled, draft) from `match.fulltext`, only when the value is in its enum. Never `rank`, never `score`.
- `_meaningBlock` (:1934-1960):
  - `anchor_fulltext` with no lead and no named row: add `tag_miss: true`.
  - `lexical` with `anchor_unavailable`: `{search_mode: 'lexical', tag_miss: true, tag_miss_reason: <anchor_index_missing|anchor_query_failed|anchor_read_timeout|other>}`.
  - `lexical` with `vector_unavailable` only: unchanged `{search_mode: 'lexical'}` (411 byte identity).
  - `candidates.fulltext` is read only to confirm a miss (`=== 0`). The number is never projected.
- `_projectFrameworkClaims` (:1971-1993): add per claim `source` (at most 2 anchor labels, each capped 120, label text only, no ids), `contested` (true when `anatomy.contested_by` is a non-empty list), `holds_when` (`anatomy.conditions`, capped 200), `not_when` (`anatomy.counter_conditions`, capped 200). Keys come from the widened lists in 4.4. Target rule unchanged: a lead alone never gets a claims read (`_claimsTarget`).
- `theoBuildSha()`: the `build_stamp.sha` of the existing theo_health read, cached per process for 10 minutes. Null when unknown.

### 4.3 The one job-key picker: lib/core/feyminto/theo-ask.cjs (plan 412-04)

One exported function, `nestScopeFor`. `nestHandles` calls it; suggest_next calls it. The CORE_SECTIONS check on the wire path (`nestHandles`, theo-ask.cjs:134-139) is removed: `nestHandles` keeps `section` and the nest job as local inputs only.

```
nestScopeFor({chatJobId, intentJobIds, nestJobId, goalJob, pin, buildSha})
  -> {nest: {section_kind, job_id, request_id}, local: {job_source, active_section?}} | {nest: null, local: {reason}}
```
- Off: `activation('job_key_channel') !== true` -> `{nest: null, reason: 'channel_off'}`.
- Unsigned build: `buildSha` null or not in `signedTheoBuilds()` -> `{nest: null, reason: 'theo_build_unsigned'}` and one doctor WARN `theo_build_unsigned` per process. The call goes unscoped with today's bytes.
- Precedence (OR-412-2), first valid wins:
  1. chat: `chatJobId` (the new suggest_next input, 4.5), else `intentJobIds[0]` (matchJobs, only when MINDRIAN_INTENT_MATCH=on).
  2. nest: `nestJobId` (getSectionJob of the active nest section).
  3. room: `goalJob.id` when `goalJob.state === 'set'`.
  4. none: `{nest: null, reason: 'no_job'}` (unscoped bytes).
- Valid means: a member of pin `user_job_ids`. An invalid id falls through to the next source. `explore` is valid for Theo; the goal gate keeps its own rule.
- `section_kind`: 3.1 rule, from `job_id` alone. The active nest section is kept in `local.active_section` only.
- `request_id`: `crypto.randomUUID()`.
- `local` goes to provenance only: FeyMinto `handles_on_wire` and the suggest_next field `nest_provenance`. It is never a wire key (JOBK-06).
- The chat job wins for that turn and changes neither the nest job nor the goal job. Nothing is written.

FeyMinto `askTheoForNest`: when a nest is returned, add it to the commands_for_problem_type and recommend_chain plans only (not find_frameworks_for_problem_type, 3.4). `handles_on_wire` gains `nest`.

**Shared mismatch helper.** `scopedWithFallback(callScoped, callUnscoped)` in theo-ask.cjs, used by suggest_next (through chain-recommender) and by FeyMinto. A scoped answer with `nest.status === 'mismatch'` (reasons unknown_section, job_not_in_canon) gets exactly one unscoped call. One doctor WARN `theo_nest_canon_drift` carries the reason enum only. No retry with the same nest. No loop. FeyMinto then shows the unscoped chain, never an empty one.

### 4.4 lib/core/theo-additive-keys.cjs (plans 412-03, 412-04, 412-05)

Widened and new pick-lists (each with a test; arm 8 of test-396-compose-envelope stays the tripwire):
- `THEO_CHAIN_ADDITIVE_KEYS` += `ranking`.
- `THEO_NEST_KEYS` = status, reason, job_id, job_match. (section_kind and request_id are not copied back to the model.)
- `THEO_JOB_MATCH_KEYS` = basis, by_step. (Counts steps_serving and steps_total are dropped.)
- `THEO_BY_STEP_KEYS` = step, job_fit, fit_source, statement_fit, statement.
- `THEO_STATEMENT_KEYS` = status, pws_jtbd, pws_jtbd_pws_backed, via.
- `THEO_RECIPE_KEYS` += never. `THEO_RECIPE_STEP_KEYS` += instruction. `THEO_RECIPE_OFFER_TURN_KEYS` += next_move_line.
- `THEO_BIAS_ROW_KEYS` += quote, how.
- `THEO_CLAIM_ADDITIVE_KEYS` += anchors. `THEO_ANATOMY_KEYS` += conditions, counter_conditions, contested_by. (No third claim list.)
- `THEO_ANCHOR_MATCH_KEYS` = anchor_kind, anchor_status.
- New `JOB_FIT_WORDS`, `TAG_LEAD_WORDS` and `STATEMENT_TAGS`: the one source for the wording in 4.7 and 4.9.
- `tierWords(tier, counts)` loses the counts branch (:84-93): the side panel says the tier words only, never "N PwS passages from M sources" (OR-412-7). The `counts` argument is ignored.

### 4.5 lib/mcp/tools/sensors.cjs suggest_next (plan 412-04)

- Input schema gains `job_id: z.enum(<pinned user_job_ids>).optional()`, described as: "The job the person is doing in this turn, mapped by you from the 20 ids. Omit when unsure." The enum is read from the pin at registration. The plan checks the tool-budget and description-parity tests.
- Order flips: goalJobFor, matchJobs, the nest job (the read part of resolveNextMoveCore, reused, not copied), `theoBuildSha()`, then `nestScopeFor`, then `chainOfferForReach(top, {nest})`, then methodContextForPull, then resolveNextMove.
- The reply gains `nest_provenance: {job_source, active_section?, shape_dropped?}` when a nest was sent, or `{reason}` when it was not. It is local text for the host model.

### 4.6 Pin, refresh and doctor (plan 412-02)

- `scripts/refresh-framework-names.cjs --live` also reads `nest_contract {}` once and writes `nest_contract: {version, section_kinds[12], user_jobs[20], canon_sha256, canon_plugin_tag, sections: [{section_kind, job_id, secondary_job_id}]}` into data/theo-method-pin.json through `buildMethodPin`. `--check` validates it offline; `user_jobs` must equal `user_job_ids` and JOB_VOCABULARY.
- Never hand-edit. Run `--live` only after RELEASE-DONE from jsagi-e5 and after the Theo lane deploy, so the pin matches the final hosted build.
- Doctor `theo-method-pin` module WARNs when `ctx.theoVocabularySha256` or `ctx.theoCanonSha256` differs from the pin (D-04), when data/section-job-canon.json and the pinned Theo sections disagree (R4, personas), and when the live build is not in `signed_theo_builds` (`theo_build_unsigned`).
- R4 (personas drift) is not fixed in 412. The fix is a Theo canon re-sync, owner call (10, O2). Because section_kind no longer comes from the active nest, the drift does not change the wire.

### 4.7 lib/brain/chain-recommender.cjs (plan 412-04)

- `chainOfferForReach(reach, {nest})` passes nest to `recommendChain(problemType, undefined, {nest})` through `scopedWithFallback` (4.3).
- The offer copies `ranking` and a narrowed `nest` (4.4) and adds `job_fit_words`: one plain clause per step that serves the job, taken from `JOB_FIT_WORDS` (4.4), chosen by fit, never ordered by the plugin. A `none` gives no clause: it means "not declared for this job", not "bad method".

### 4.8 lib/core/feyminto/theo-face.cjs (plan 412-04)

The "Section and job were not sent ... (THEO-PREP item 1)" lines (:238-239, :360, :369-370) become true statements from provenance: "Theo was told this nest's job ({job label})." when `nest` is in `handles_on_wire`; the old line when it is not, with the local reason (channel off, build unsigned, no job). tests/test-36925-theo-face.cjs:292-293 and :386-399 change in the same commit (R7).

### 4.9 Larry wording: skills/larry-personality/SKILL.md (plan 412-05)

Add to "Sourced Claims from Theo in chat" (:131) one rule per line. The exact strings live in `theo-additive-keys.cjs` (4.4); the SKILL text names the cases and quotes them from there:
- Tag lead by `anchor_kind` (job, description, name), then check fit with the person.
- Statement tags (D-06): ruled and PwS-backed "(PwS job statement)"; ruled, not PwS-backed "(job statement, not yet checked against PwS sources)"; draft "(draft job statement, not reviewed)". Never quote a draft as ruled.
- Claim line (OR-412-7): the claim, its source tag, "source: {label}", "holds when {holds_when}" when present, "contested" when contested. At most one claim line per turn.
- Bias line: the existing watch line plus "how: {how}" or the quoted source line when present.
- Tag miss: say the footing is thin; never call a row a match.
- Non-English need (D-08): translate to a short English methodology question first; the question takes the same guard path.
- Recipes: `offer.turn1.say` and `next_move_line` word for word.
- Words leg: set `need_text: true` on brain_ask only when the person's own need sentence is the question; never for a generic question. While the bit is off the flag changes nothing.
The theo-method-context "no claim line" rule (theo-method-context.cjs:411-413, CTO 2026-12-13) is replaced by the OR-412-7 claim line.
Plan 412-05 also checks whether the F.1 option confidence number (_blendConfidence, brain-client.cjs:1750-1756) reaches any person-facing text, and removes it there if it does.

### 4.10 Intake flows: file-a-source by flow (plan 412-06, D-05)

commands/file-meeting.md, commands/vault.md (import) and commands/research.md (file step) each gain one step: before filing, call the guarded brain_ask with `method_view {name: "file-a-source", depth: "next_step"}` and say the returned lines word for word. This reuses the shim's method_view door (guard step 0c, method-context-reader.cjs:208-231). An empty step framework list reads "practice, no method named". Lesson claims read "owner tier, proposed", never confirmed. The plan checks the MCP `meeting` tool for Desktop parity (Tri-Polar rule).

### 4.11 Words leg caller: scripts/mindrian-brain-mcp-client.cjs (plan 412-05)

- The brain_ask tool schema gains `need_text: z.literal(true).optional()`, described as: "Set only when the question is the person's own need sentence. Has no effect until the need-text channel is switched on."
- The handler strips `need_text` from the wire arguments and calls `callTool('brain_ask', args, {need_text: true})`.
- Recorded limit against OR-412-3: find_bottlenecks, find_whitespace and persona_card have guard rows but no plugin caller in 412. A caller for them is a later phase, after counsel rules.

## 5. Guard rows: summary table

| Tool | Required | Optional | Closed proofs | On failure |
|---|---|---|---|---|
| recommend_chain | problem_type, max_steps | shape, nest | problem_type enum; max_steps 1..6; shape by validateShapePacket and equal type; nest by 1e | shape unproven: ambiguous (today); nest bad: block nest_invalid; shape with nest while the bit is off: block nest_with_shape_inactive |
| commands_for_problem_type | problem_type | limit, nest | enum; limit 1..100; nest by 1e | nest bad: block |
| find_frameworks_for_problem_type | problem_type | nest (guard accepts; plugin never sends) | enum; nest by 1e | nest bad: block |
| any other tool | | nest present | none | block nest_not_accepted |
| nest_contract | | | none | n/a (`{}`) |
| brain_ask (shim scope) | as today | need_text (stripped) | 1f: scanForContent per key, credential shape, 240 cap, theoVerdict except the prose shape | off: today's verdict; need_text on another tool or on the wire: block need_text_refused |
| find_bottlenecks, find_whitespace, persona_card | as today | (call option only) | 1f as above | off: today's verdict |

All nest rows also block `job_key_inactive` while `job_key_channel` is off.

## 6. Canon text

### 6.1 Entry 45 amendment (owner signs, OR-412-4)

Append to Appendix D entry 45, after the activation sentence:

> **Amendment 1 (Phase 412, 2026-12-15, owner as Canon Custodian; ACTIVATION PENDING CONDITIONS).** The designated route is Theo's existing nest scope on three read-only reads: `recommend_chain`, `commands_for_problem_type` and `find_frameworks_for_problem_type`. No other Theo read accepts it. The scope is one optional object `nest` with exactly three values: `job_id` (one of the 20 closed job ids, pinned from Theo `nest_contract`), `section_kind` (one of the 12 closed section kinds, pinned from Theo `nest_contract`, derived from `job_id` alone and never from the person's current work) and `request_id` (a random UUID version 4 that the plugin mints per call and never stores; it identifies no person and no matter). These values ride beside the `problem_type` that Part 8 already allows. Until counsel rules on the combination, a call carries the scope or the closed shape packet of the 2026-11-08 ruling, never both. `phase_id`, `framework_id` and `cynefin_domain` are not sent in this amendment. The plugin picks the job by relevance (the turn, then the active section, then the room goal) and keeps that choice local. The plugin guard blocks any other key, any value outside the pinned lists and any scope on another read. The plugin sends the scope only to a Theo build the owner listed as signed. Theo uses `job_id` in process memory to order and mark results and does not send it, its label, `section_kind` or `request_id` to its database or any other subprocessor. The route turns on only after the owner signs the Phase 412 evidence pack. Part 8 text is unchanged.

### 6.2 New entry 48: the need-text channel (ACTIVATION PENDING COUNSEL)

> 48. **Part 8 need-text channel: the person's own words on Theo question keys (owner ruling OR-412-3, 2026-12-15; ACTIVATION PENDING COUNSEL, not in force).** Scope: the sentence the person writes to describe what they need, sent as the `question` of `brain_ask` (the one caller built), and by later phases as the `question` of `find_bottlenecks` or `find_whitespace` or the `question` and `mission` of `persona_card`, to find methods by meaning. Today the guard sends such text only when it reads as a generic methodology question. This channel would also send a full need sentence. Controls while built: one plugin switch (`words_leg`), off by default, turned on only by a signed commit; the plugin marks each such call locally, and only the plugin's own brain_ask shim can set the mark; on each marked key the guard runs the full default-deny scan (names, places, emails, identifiers), the credential rule, a 240 character cap and the room-lexicon rule, and only the full-sentence shape rule is relaxed; no room artifact, file, meeting text or identifier is attached. Known processing: Theo sends question terms and word grams, and in meaning mode a vector derived from the question, to its graph database, a Theo subprocessor (412-THEO-LANE-READINESS.md). Activation is blocked until counsel rules on: the data that may be sent, the subprocessor processing (or the in-memory alternative of the counsel brief), retention, and the clinical and regulated personas of Part 8. Part 8 text is unchanged by this entry; the LOCAL -> BRAIN: NO invariant stands for every other flow.

Bump the canon version (v1.30 -> v1.31) in the same commit as both entries. Mirror to docs/CANON-PHASE-MAP.md.

### 6.3 Counsel brief (one page, plain English)

**What we ask.** Three questions. First: confirm that the job-key route of entry 45 may go live as amended (Theo reads that already exist, three fixed values). Second: may the job key travel together with the shape packet you already allowed? Third: rule on a new channel (entry 48) that would send the person's own need sentence to Theo to find a method.

**The job key, in one picture.** A librarian can sort the shelf faster if you say what job you are doing. We say the job as a code from a fixed list of 20 (for example `prepare-pitch`), a section code from a fixed list of 12 that follows from the job code alone (so it says nothing about where the person is working), and a random ticket number that changes every call. No names, no text, no file. The plugin refuses to send anything else.

**What changed since your 2026-12-02 approval.**
- The route is Theo reads that already exist, not a new one.
- Two of the reads used to pass the job code to Theo's hosted database (Neo4j Aura). Theo will now keep the job code in its own memory and never pass it on. You will see the test that proves this before go-live.
- The plugin sends the job code only to a Theo version the owner signed after that test. A new Theo version gets no job code until it is signed again.

**The combination question.** The shape packet you allowed on 2026-11-08 holds fixed-list values only (stage, role, domain, constraint categories). Until you rule, a call carries the job code or the shape packet, never both. Question: is the job code plus the shape packet still not linkable to a person? We believe a combination of fixed lists with no free text is not linkable, but entry 45 asks you to decide combinations.

**The evidence you will see before go-live.** The list in section 7.

**The words channel.** A person types "I need to show investors the market is real". Today the plugin sends that only if it reads as a generic method question. The new channel would send the person's full sentence.
- What happens to the words today in Theo: Theo turns them into search terms and word groups and sends them to its hosted database to search. In meaning mode Theo also sends a number list (a vector) made from the words. The database company is a Theo subprocessor. You must rule on this.
- Alternative A (not built): Theo searches a copy of its method index inside its own process, so the words never leave Theo.
- Alternative B (not built, a Theo-lane item outside this phase; we ask you to rule on it first): Theo fetches a candidate set from its database using only the fixed codes (the job code and the problem type), then compares the sentence with those candidates in its own memory using its local meaning model. No term, word group or vector leaves Theo.
- Controls in every form: off by default, one signed switch, only the plugin's own question tool can use it, a length cap, the existing scan for names, places, emails, keys and the person's own room words, and no files attached.
- We ask you to rule on: which form may go live, under which retention, and whether the clinical and regulated personas (HIPAA, FDA Part 11, IRB, attorney-client) must keep it off.

**What stays the same.** Part 8 itself does not change. Room content, meetings, files and decisions never go to Theo.

## 7. Evidence pack for activation (OR-412-5)

The owner signs as Canon Custodian on one file: `.planning/phases/412-.../412-EVIDENCE-PACK.md`. Each item names its proof. The signature commit adds the release sha to `signed_theo_builds` and flips `job_key_channel` to true. `job_key_with_shape` and `words_leg` stay false.

| # | Item | Owner of proof | Proof |
|---|---|---|---|
| E1 | No forwarding: job_id, job label, section_kind and request_id never reach Aura or any other sink | Theo lane (Codex) | Theo test with synthetic markers on success, mismatch, malformed input, timeout and driver failure; outbound parameter capture shows no marker (Codex task 2 and task 4) |
| E2 | No retention in Theo: no file, cache, log line or error text holds a marker | Theo lane | the same synthetic-marker test over stderr, files and caches; safe error codes replace free-form driver messages (Codex task 4) |
| E3 | Operational metadata written down | Theo lane | a doc listing every log stream (Render request log: method, status, path, client IP, request id, user agent, timing), its plan and its retention, read from the Render dashboard |
| E4 | Aura settings written down | Theo lane | query log on or off, parameter capture, retention; read from the Aura console |
| E5 | Plugin guard tests | plugin lane | JOBK-01 to JOBK-05 and JOBK-27 green, plus every suite in RESEARCH section 12 |
| E6 | Boundary scan | plugin lane | `node scripts/doctor.cjs --acceptance` Class O `agentshield-all-surfaces-clean` green, named in the pack as the canonical brain-boundary-scan (R5); plus a leg that classifies every scoped wire payload the 412 tests record |
| E7 | Clinical route off by default | plugin lane | `node tests/test-412-clinical-off.cjs` green. It asserts: (a) `data/part8-activations.json` as committed has `words_leg: false` and `job_key_with_shape: false`; (b) `grep -rniE "clinical" lib commands skills agents scripts` returns no line that also matches `nest|need_text|job_key` (today the grep finds only app-views.cjs:83, shallow-doc-parser.cjs:93-96 and :257, agents/framework-runner.md:47, none of them a sender); (c) with default settings, a fixture room whose shape has `domain_tag: medicine` sends no `nest` key and no need-text mark on any recorded wire call |
| E8 | One live scoped answer per path | plugin lane, final gate | captured hosted answers: one scoped recommend_chain (`nest.status: "scoped"`, Theo order kept), one `anchor_fulltext` tag lead, one claim line with its source |
| E9 | Signed build equals hosted build | both | `theo_health` build_stamp equal to the Theo lane release sha, and that sha is the only entry the signature commit adds to `signed_theo_builds` |

### Theo lane (Codex) must deliver

1. Task 2: recommend_chain and commands_for_problem_type fetch job-independent candidates and job-fit facts, then order in process memory before any limit. `jobId` and `jobLabel` leave every Cypher parameter map. Unscoped answers stay byte-identical. Tests: ties, caps, missing jobs, unscoped parity. find_frameworks_for_problem_type unchanged.
2. Task 4: safe error codes on every path that can carry a parameter (src/http/serve.ts:224-225, src/index.ts:106-114, src/connection/executor.ts:370-374, src/connection/errors.ts:348-354). The synthetic-marker leak test of E1 and E2.
3. E3 and E4 documents.
4. A check that hosted search mode is `anchor_fulltext` on the released sha (D-07).
5. Outside 412, for counsel: a short feasibility note on alternative B of the counsel brief (candidate set by closed handles, in-memory match with Theo's local encoder). No build in 412.
6. Release discipline: no push and no Render change before RELEASE-DONE from jsagi-e5 (412-SYNC.md). No edit of the files 412-SYNC.md names.
7. Codex reviews each plugin plan diff as Goldfish and owner proxy (OR-412-6).

## 8. Requirements and acceptance tests

| ID | Requirement | Acceptance test |
|---|---|---|
| JOBK-01 | A valid nest on each of the three reads allows, with the switch on | guard test: 3 tools x valid nest -> allow; the reason names the nest |
| JOBK-02 | A bad nest blocks with a typed class, never ambiguous | guard test: unlisted job, free-text section (`acme-pitch`, `Dana Levi`), non-UUID, uppercase UUID, extra key, missing key, nest not an object -> block nest_invalid with the field name and no value |
| JOBK-03 | nest on any other tool blocks | guard test: brain_ask, method_claims, method_recipe + nest -> block nest_not_accepted |
| JOBK-04 | Switch off blocks every nest; unscoped calls unchanged | guard test with the activations file off: valid nest -> block job_key_inactive; plain payloads keep today's verdicts (test-361, test-386 green) |
| JOBK-05 | Shape plus nest blocks while `job_key_with_shape` is off; shape alone allows; a shape with a different type does not | guard test: shape + nest, bit off -> block nest_with_shape_inactive; bit on (seam) -> allow; shape alone -> allow known_tool_shape; shape type != problem_type -> not allow; recommendChain with both and the bit off sends nest only and returns `shape_dropped: true` |
| JOBK-06 | job_source, active_section and shape_dropped never reach the wire | stub callTool records the payload; nest keys are exactly 3 and no wire string equals a local field value |
| JOBK-07 | Precedence chat > nest > room > none; an invalid id falls through | unit test of nestScopeFor with all 16 presence combinations |
| JOBK-08 | Unscoped bytes identical | recorded wire strings for recommend_chain, commands_for_problem_type and find_frameworks_for_problem_type with no job, with the channel off, and with an unsigned build: each equal to the 0ac2c2c81 string; test-411-byte-identity green |
| JOBK-09 | Mismatch gives one unscoped call and one WARN, no loop, on both callers | stub returns mismatch job_not_in_canon: suggest_next case and FeyMinto case each make exactly 2 calls, write 1 WARN with the reason enum only, and FeyMinto shows the unscoped chain |
| JOBK-10 | suggest_next reads the job before the chain offer | test-c8j green; new test: a room with a goal job sends a nest on recommend_chain |
| JOBK-11 | section_kind derives from job_id alone | unit test with the pinned canon fixture: design-solution -> solution-design; understand-market -> market-analysis (first in pin order); prepare-pitch -> strategy; the same job with any active section gives the same section_kind |
| JOBK-12 | Pin carries nest_contract; refresh writes it; --check validates it | fixture snapshot test; `--check` exits 0 on the new pin and 4 on the old digest |
| JOBK-13 | Doctor WARNs on vocabulary_sha256, canon_sha256, personas drift and an unsigned build | doctor module test with four fixtures |
| JOBK-14 | Tag leads carry anchor_kind and anchor_status, never rank or score | projection test on an anchor_fulltext fixture; test-261213-dnf and 411 projection green |
| JOBK-15 | tag_miss set only on a miss | fixtures: tag hit (no key), anchor_fulltext with no lead (tag_miss true), lexical + anchor_unavailable (tag_miss true + reason), lexical + vector_unavailable (unchanged) |
| JOBK-16 | Job-fit words follow Theo's order, come from JOB_FIT_WORDS and use no number | offer test: serves_job -> clause; none -> no clause; offer chain order equals Theo's chain order; no digit in any words string; chain-recommender and SKILL.md hold no copy of the strings (grep) |
| JOBK-17 | Claim line carries source, contested flag and conditions; no score or count | projection test plus reply-shape test |
| JOBK-18 | Draft statements never get the ruled tag | reply-shape test on a draft anchor_status row |
| JOBK-19 | Recipe offer speaks say and next_move_line word for word | offer test |
| JOBK-20 | file-a-source offered by flow at file-meeting, vault import and research file | command text test plus one shim method_view test that accepts empty step frameworks |
| JOBK-21 | Face says the job was sent only when it was, and why not when it was not | updated test-36925-theo-face legs, including channel off and unsigned build |
| JOBK-22 | Words leg off: needText ignored, verdict unchanged | guard test: same payload with and without needText gives the same verdict; shim with `need_text: true` sends the same wire bytes as without |
| JOBK-23 | Words leg on (test seam only): every 1f check runs | guard test with a fixture activations file: brain_ask need sentence with an email -> block content_set; with a place name (Haifa) -> block content_set; with a room-lexicon term -> block; credential token -> block; over 240 -> block need_text_over_cap; a plain need sentence that is sprouts_required today -> allow need_text; `need_text` key on a non-shim tool name or with wire true -> block need_text_refused |
| JOBK-24 | Canon entries 45 amendment and 48 present, version bumped, no dash | canon text test (grep) plus the existing canon release test |
| JOBK-25 | Every new or widened pick-list key has a test, and the arm 8 tripwire stays green | test-396-compose-envelope green; new arm per key |
| JOBK-26 | Live gate: E8 and E9 captured; bits as signed | 412-07 live script output stored in the evidence pack |
| JOBK-27 | Unsigned Theo build: no nest is sent | test: buildSha null, and buildSha not in the list -> nestScopeFor returns reason theo_build_unsigned; the wire string equals the unscoped string; one doctor WARN per process |
| JOBK-28 | One picker and one activation reader | grep test: `CORE_SECTIONS` is not read on the theo-ask.cjs wire path; `nestScopeFor` is the only producer of a nest object in lib; `part8-activations.json` is opened only in part8-egress-guard.cjs |
| JOBK-29 | find_frameworks_for_problem_type is never sent a nest by the plugin | FeyMinto plan test: with a nest available, the find_frameworks args equal `{problem_type}` |
| JOBK-30 | Words leg end to end through the shim | test with the bit forced on in the seam: shim brain_ask with `need_text: true` and a need sentence reaches the stubbed wire with the question and without the `need_text` key; with the bit off the same call is decided as today |
| JOBK-31 | The side panel shows no count | tierWords test: corpus tier with counts gives the tier words only; no digit in panel tier text |
| JOBK-32 | E7 clinical-off check | `node tests/test-412-clinical-off.cjs` green (E7 a, b, c) |

## 9. Plan split (waves, tests first)

Each plan: tests first, then code, then Codex diff review. Plugin plans run on main (no branch).

- Wave 1 (no Theo dependency, parallel):
  - 412-01 Guard: activation reader and file (all bits off, empty signed list), step 1e, recommend_chain shape key, nest_contract row, step 1f, shim-scope need_text strip. JOBK-01..05, 22, 23, 28 (reader part). Canon Custodian review on the diff.
  - 412-03 Tag leads and tag miss: projection and meaning block. JOBK-14, 15.
- Wave 2:
  - 412-02 Pin and doctor: refresh writes nest_contract; doctor WARNs. JOBK-12, 13. The `--live` run waits for RELEASE-DONE and the Theo lane deploy; the code and fixtures do not.
  - 412-04 Job key: nestScopeFor (one picker), theoBuildSha, suggest_next flip and input, FeyMinto plan, scopedWithFallback, chain offer words, face lines. JOBK-06..11, 16, 21, 27, 28 (picker part), 29. Depends on 412-01 and the pin shape of 412-02.
- Wave 3:
  - 412-05 Larry wording and the Theo layer: widened pick-lists, wording constants, tierWords without counts, SKILL.md rules, the shim need_text caller, the _blendConfidence check. JOBK-17..19, 25, 30, 31.
  - 412-06 file-a-source by flow. JOBK-20.
  - Canon commit: entry 45 amendment and entry 48, v1.31. JOBK-24. The owner signs the amendment text.
- Wave 4 (final gate, owner):
  - 412-07 Evidence pack assembled (E1 to E9, with JOBK-32), owner signs; the signature commit adds the release sha to `signed_theo_builds` and flips `job_key_channel` to true; live capture (E8). `job_key_with_shape` and `words_leg` stay false. Release notes and README refresh. A real-room run read by the owner.

## 10. Open items

- O2 (owner, Theo canon): personas drift (R4). Recommendation: re-sync Theo's section-job canon from the plugin at the next Theo canon sync and set `ratified` only after the owner ratifies. It does not block 412: section_kind comes from the pinned Theo canon, so the wire is consistent either way.
- O5 (counsel): the combination question and the words-leg form (6.3). Neither blocks the 412 release; both bits stay off.
