---
phase: 412
kind: EGM Elephant design (for Goldfish review, then /gsd-plan-phase)
date: 2026-12-15
reads: 412-CONTEXT.md (OR-412-1..7, D-01..08), 412-RESEARCH.md (facts, file:line), 412-THEO-DIGEST.md, 412-THEO-LANE-READINESS.md, 412-SYNC.md
canon_parts: 8, 9, 11, 12
status: DRAFT r1, not reviewed
---

# 412 Design: use the re-ordered Theo and activate the entry 45 job key

Every fact cited here has a file and line in 412-RESEARCH.md (R-numbers and section numbers refer to that file).
Owner rulings OR-412-1 to OR-412-7 are locked. CTO decisions D-01 to D-08 and the CTO call of 2026-12-15 (jsagi-04, Theo no-forwarding) are recorded and not reopened here.

## 1. Plain picture

Theo can sort its shelf by the job the person is doing. Today the plugin never says the job.
After 412 the plugin says the job as three closed handles (a job id, a section kind, a random request id), only to the three Theo reads that take them, only after the owner signs the evidence pack.
Theo uses the job in its own memory to put the serving methods first. It does not pass the job to its database (the Theo lane change). Larry then says why a method is first, in plain words, with no score.
The person's own words (the words leg) are built but stay switched off until counsel answers.

## 2. Design rules (from the rulings)

1. One order: Theo's. The plugin adds no ranker and no resolver of methods. The job-key picker in section 4.3 picks a job by a fixed precedence; it never orders methods.
2. Closed handles only on the wire. A bad nest is BLOCKED with a typed class, never declined to `ambiguous` (R1).
3. Unscoped calls keep their exact bytes. A scoped call appends one key, `nest`, last.
4. Two switches, both committed data bits, both default off: `job_key_channel` (entry 45) and `words_leg` (new entry 48). An environment variable can force a switch off. Nothing but a commit can turn one on.
5. No score, rank, tier name or count reaches the person. Theo's counts are read to choose words, then dropped.
6. No em dash and no en dash in any file this phase writes.

## 3. Wire payloads (exact JSON)

### 3.1 The nest block

```json
{"section_kind": "solution-design", "job_id": "design-solution", "request_id": "3f2b8c1e-9a4d-4c7e-8b21-5d6f7a8b9c0d"}
```
- Exactly these three keys, in this order.
- `job_id`: a member of the pinned `user_job_ids` (20 ids).
- `section_kind`: a member of the pinned `nest_contract.section_kinds` (12 kinds, new pin field, section 4.6).
- `request_id`: `crypto.randomUUID()`, minted per call, never reused, never stored. Pattern `^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`.

### 3.2 recommend_chain

Unscoped (unchanged): `{"problem_type":"IllDefined","max_steps":6}`
Shaped (unchanged): `{"problem_type":"IllDefined","max_steps":6,"shape":{...}}`
Scoped: `{"problem_type":"IllDefined","max_steps":6,"nest":{...3.1...}}`
Shaped and scoped: `{"problem_type":"IllDefined","max_steps":6,"shape":{...},"nest":{...}}`

### 3.3 commands_for_problem_type

Unscoped (unchanged): `{"problem_type":"IllDefined"}`
Scoped: `{"problem_type":"IllDefined","nest":{...}}`
`limit` stays omitted (FeyMinto takes Theo's default of 50).

### 3.4 find_frameworks_for_problem_type

Unscoped (unchanged): `{"problem_type":"IllDefined"}`
Scoped: `{"problem_type":"IllDefined","nest":{...}}`
Use: the canon check only (basis `not_derivable`). This read binds only problem_type in Aura (R2, Codex).

### 3.5 nest_contract

`{}`. Read by the pin refresh only (section 4.6). Never at run time.

### 3.6 Words leg (built, off)

No new Theo key. The need text rides on the existing free-text keys: brain_ask `question`; find_bottlenecks and find_whitespace `question`; persona_card `question` and `mission`. The plugin marks the call locally with the call option `{need_text: true}`. The marker never goes on the wire.

## 4. Change per module

### 4.1 lib/core/part8-egress-guard.cjs (plan 412-01)

New step 1e, "nest arm", placed after 1d (shape arm) and before step 2. Step 1 (default-deny scan of the whole payload) still runs first and is unchanged.

```
1e. if payload has own key `nest`:
      base = _typedToolBase(toolName)
      if base not in NEST_SCOPED_TOOLS (recommend_chain, commands_for_problem_type, find_frameworks_for_problem_type):
          block {class: 'nest_not_accepted'}
      if activation('job_key_channel') !== true:
          block {class: 'job_key_inactive'}
      p = _proveNestBlock(payload.nest)        // exact 3 keys, pinned job, pinned section, UUID v4
      if !p.ok: block {class: 'nest_invalid', field: p.field}   // field is a key name, never a value
      rest = payload without `nest`
      v = _classifyUnscoped(rest, opts)         // the existing arm decides the rest
      if v.verdict === 'allow': return {verdict: 'allow', class: v.class, reason: v.reason + '; nest: closed handles'}
      return v.verdict === 'block' ? v : {verdict: 'block', class: 'nest_rest_unproven'}
```

- Why block on `ambiguous` rest: a scoped call is a new channel. It must be fully proven or not sent.
- `_proveNestBlock` reads the pin through the existing `_loadMethodPinEnums` (fs.readFileSync, no require; hook module count stays flat). A pin with no `nest_contract.section_kinds` gives an empty set, so every nest blocks `nest_invalid` (fail closed).
- The recommend_chain arm (:629-644) gains one optional key, `shape`. Proof: `validateShapePacket(shape).ok === true` and `shape.problem_type === payload.problem_type`. The shape helper is the lazy loader already in this file (`_loadShapePacket`). The arm stays before framework_step, framework_techniques and case_story (test-361 leg 5).
- Activation reader: `data/part8-activations.json` `{"schema":"mos.part8-activations/1","job_key_channel":false,"words_leg":false}`. Read once with fs.readFileSync. Unreadable means all off. `MINDRIAN_PART8_FORCE_OFF=job_key_channel,words_leg` forces off. Test seam `_resetActivationsForTest(path)`.
- New TYPED_READ_TOOLS row: `nest_contract: {kind: 'handle', required: [], optional: [], fields: {}}` (D-02). `{}` already allows at 1b; the row documents the read.
- Words leg row (OR-412-3, D-03), step 1f, after 1e:
```
1f. if opts.needText === true and base in WORDS_LEG_TOOLS:
      if activation('words_leg') !== true: ignore opts.needText (today's verdict, byte-identical)
      else: the default-deny scan of step 1 already ran on every key;
            block credential-shaped tokens (_hasOpaqueSecretToken);
            block a string over NEED_TEXT_CAP (240, the shaped cap);
            allow {class: 'need_text'}
```
  `WORDS_LEG_TOOLS = {brain_ask: ['question'], find_bottlenecks: ['question'], find_whitespace: ['question'], persona_card: ['question', 'mission']}`. `opts.needText` is set only by brain-client `callTool(name, args, {need_text: true})`. The hook (model-issued path) never passes it, so the hook verdict never widens. The exact allow rule for the on state is a counsel question (section 7); the rule above is the proposed default.

### 4.2 lib/core/brain-client.cjs (plans 412-03, 412-04)

- `recommendChain(problemType, maxSteps, opts)`: `opts.nest` (already built by the job-key picker) is appended last on both the shaped and the plain payload. No nest, no change in bytes.
- `callTool(name, args, callOpts)`: pass `needText: callOpts && callOpts.need_text === true` into `classify` opts. Default false.
- `_projectGroundingRow` (lead rows, :1833-1845): add `anchor_kind` (enum name, job, description) and `anchor_status` (enum ruled, draft) from `match.fulltext`, only when the value is in its enum. Never `rank`, never `score`.
- `_meaningBlock` (:1934-1960):
  - `anchor_fulltext` with no lead and no named row: add `tag_miss: true`.
  - `lexical` with `anchor_unavailable`: return `{search_mode: 'lexical', tag_miss: true, tag_miss_reason: <anchor_index_missing|anchor_query_failed|anchor_read_timeout|other>}`.
  - `lexical` with `vector_unavailable` only: unchanged `{search_mode: 'lexical'}` (411 byte identity).
  - `candidates.fulltext` is read only to confirm a miss (`=== 0`). The number is never projected.
- `_projectFrameworkClaims` (:1971-1993): add per claim `source` (at most 2 anchor labels, each capped 120, label text only, no ids), `contested` (true when `anatomy.contested_by` is a non-empty list), `holds_when` (`anatomy.conditions`, capped 200), `not_when` (`anatomy.counter_conditions`, capped 200). Names come from a new pick-list (4.4). Target rule unchanged: a lead alone never gets a claims read (`_claimsTarget`).

### 4.3 Job-key picker: lib/core/feyminto/theo-ask.cjs (plan 412-04)

One exported function next to `nestHandles` (reuse, no new module):

```
nestScopeFor({chatJobId, intentJobIds, nestSection, nestJobId, goalJob, pin, activeSection})
  -> {nest: {section_kind, job_id, request_id}, local: {job_source, section_source}} | null
```
- Precedence (OR-412-2), first valid wins:
  1. chat: `chatJobId` (the new suggest_next input, 4.5), else `intentJobIds[0]` (matchJobs, only when MINDRIAN_INTENT_MATCH=on).
  2. nest: `nestJobId` (getSectionJob of the active nest section).
  3. room: `goalJob.id` when `goalJob.state === 'set'`.
  4. none: return null (the caller sends the unscoped bytes).
- Valid means: a member of pin `user_job_ids`. An invalid id falls through to the next source. `explore` is valid for Theo; the goal gate keeps its own rule.
- `section_kind` (D-01): (a) the active nest section when it is one of the pinned 12 and the pinned Theo canon lists the job as its primary or secondary job; else (b) the first pinned Theo canon section whose primary job is the job; else (c) the active nest section when it is one of the 12; else (d) `strategy`. `section_source` records a, b, c or d locally.
- `request_id`: `crypto.randomUUID()`.
- Returns null when `activation('job_key_channel') !== true`. So no nest is built while the channel is off.
- `job_source` and `section_source` go to local provenance only: FeyMinto `handles_on_wire` and a new `nest_provenance` field on the suggest_next reply. Neither is ever a wire key (test JOBK-06).
- The chat job wins for that turn and does not change the nest job or the goal job. Nothing is written.

FeyMinto `askTheoForNest`: when `handles.nest` is present, add it to the commands_for_problem_type and recommend_chain plans (and find_frameworks_for_problem_type as the canon check). `handles_on_wire` gains `nest`.

### 4.4 lib/core/theo-additive-keys.cjs (plans 412-03, 412-04, 412-05)

New and widened pick-lists (each with a test; arm 8 of test-396-compose-envelope stays the tripwire):
- `THEO_CHAIN_ADDITIVE_KEYS` += `ranking`.
- `THEO_NEST_KEYS` = status, reason, job_id, job_match. (section_kind and request_id are not copied back to the model.)
- `THEO_JOB_MATCH_KEYS` = basis, by_step. (Counts steps_serving and steps_total are dropped.)
- `THEO_BY_STEP_KEYS` = step, job_fit, fit_source, statement_fit, statement.
- `THEO_STATEMENT_KEYS` = status, pws_jtbd, pws_jtbd_pws_backed, via.
- `THEO_RECIPE_KEYS` += never. `THEO_RECIPE_STEP_KEYS` += instruction. `THEO_RECIPE_OFFER_TURN_KEYS` += next_move_line.
- `THEO_BIAS_ROW_KEYS` += quote, how.
- `THEO_CLAIM_EVIDENCE_KEYS` = anchors, contested_by, conditions, counter_conditions (read, then projected as in 4.2).
- `THEO_ANCHOR_MATCH_KEYS` = anchor_kind, anchor_status.

### 4.5 lib/mcp/tools/sensors.cjs suggest_next (plan 412-04)

- Input schema gains `job_id: z.enum(<pinned user_job_ids>).optional()`, described as: "The job the person is doing in this turn, mapped by you from the 20 ids. Omit when unsure." The enum is read from the pin at registration. Check the tool-budget and description-parity tests in the plan.
- Order flips: goalJobFor, matchJobs, nest section and nest job (the read part of resolveNextMoveCore, reused, not copied), then `nestScopeFor`, then `chainOfferForReach(top, {nest})`, then methodContextForPull, then resolveNextMove.
- Mismatch handling: a scoped answer with `nest.status === 'mismatch'` (reasons unknown_section, job_not_in_canon) gets exactly one unscoped call. The doctor ledger records one WARN `theo_nest_canon_drift` with the reason enum only. No retry with the same nest. No loop (test JOBK-09).
- The reply gains `nest_provenance: {job_source, section_source}` when a nest was sent. It is local text for the host model.

### 4.6 Pin, refresh and doctor (plan 412-02)

- `scripts/refresh-framework-names.cjs --live` also reads `nest_contract {}` once and writes `nest_contract: {version, section_kinds[12], user_jobs[20], canon_sha256, canon_plugin_tag, sections: [{section_kind, job_id, secondary_job_id}]}` into data/theo-method-pin.json through `buildMethodPin`. `--check` validates it offline; `user_jobs` must equal `user_job_ids` and JOB_VOCABULARY.
- Never hand-edit. Run `--live` only after RELEASE-DONE from jsagi-e5 and after the Theo lane deploy, so the pin matches the final hosted build.
- Doctor `theo-method-pin` module: WARN when `ctx.theoVocabularySha256` or `ctx.theoCanonSha256` differs from the pin (D-04). WARN when the plugin data/section-job-canon.json and the pinned Theo sections disagree (R4, personas).
- R4 itself (personas drift) is not fixed in 412. Theo canon is beta.83 and `ratified: false`. The WARN makes it visible. The fix is a Theo canon re-sync, owner call (section 10).

### 4.7 lib/brain/chain-recommender.cjs (plan 412-04)

- `chainOfferForReach(reach, {nest})` passes nest to `recommendChain(problemType, undefined, {nest})`.
- The offer copies `ranking` and a narrowed `nest` (4.4) and adds `job_fit_words`: one plain clause per step that serves the job, chosen by fit, never ordered by the plugin.
  - serves_job: "Theo puts {framework} here because it serves your job ({job label})."
  - none: no clause. A `none` means "not declared for this job", not "bad method".
  - statement fit `partial`: "it partly serves your job".

### 4.8 lib/core/feyminto/theo-face.cjs (plan 412-04)

The "Section and job were not sent ... (THEO-PREP item 1)" lines (:238-239, :360, :369-370) become true statements from provenance: "Theo was told this nest's job ({job label}) and section." when `nest` is in `handles_on_wire`; the old line when it is not. tests/test-36925-theo-face.cjs:292-293 and :386-399 change in the same commit (R7).

### 4.9 Larry wording: skills/larry-personality/SKILL.md (plan 412-05)

Add to "Sourced Claims from Theo in chat" (:131) one rule, one item per line:
- Tag lead: `job` "Theo suggests X because it is built for the job you describe."; `description` "Theo suggests X; its description matches what you are after."; `name` "Theo suggests X; your words come close to its name." Then check fit with the person.
- Statement tags (D-06): ruled and PwS-backed "(PwS job statement)"; ruled, not PwS-backed "(job statement, not yet checked against PwS sources)"; draft "(draft job statement, not reviewed)". Never quote a draft as ruled.
- Claim line (OR-412-7): the claim, then its source tag, then "source: {label}", then "holds when {holds_when}" when present. A contested claim says "contested". At most one claim line per turn.
- Bias line: the existing watch line plus "how: {how}" or the quoted source line when present.
- Tag miss: say the footing is thin; never call a row a match.
- Non-English need (D-08): translate to a short English methodology question first; the question takes the same guard path.
- Recipes: `offer.turn1.say` and `next_move_line` word for word.
The theo-method-context "no claim line" rule (theo-method-context.cjs:411-413, CTO 2026-12-13) is replaced by the OR-412-7 claim line.

### 4.10 Intake flows: file-a-source by flow (plan 412-06, D-05)

commands/file-meeting.md, commands/vault.md (import) and commands/research.md (file step) each gain one step: before filing, call the guarded brain_ask with `method_view {name: "file-a-source", depth: "next_step"}` and say the returned lines word for word. This reuses the shim's method_view door (guard step 0c, method-context-reader.cjs:208-231). An empty step framework list reads "practice, no method named". Lesson claims read "owner tier, proposed", never confirmed. The plan checks the MCP `meeting` tool for Desktop parity (Tri-Polar rule).

## 5. Guard rows: summary table

| Tool | Required | Optional | Closed proofs | On failure |
|---|---|---|---|---|
| recommend_chain | problem_type, max_steps | shape, nest | problem_type enum; max_steps 1..6; shape by validateShapePacket and equal type; nest by 1e | shape or rest unproven: ambiguous (today); nest bad: block nest_invalid |
| commands_for_problem_type | problem_type | limit, nest | enum; limit 1..100; nest by 1e | nest bad: block |
| find_frameworks_for_problem_type | problem_type | nest | enum; nest by 1e | nest bad: block |
| any other tool | | nest present | none | block nest_not_accepted |
| nest_contract | | | none | n/a (`{}`) |
| words leg tools | as today | | step 1 scan, credential shape, 240 cap | off: today's verdict |

All three nest rows also block `job_key_inactive` while the switch is off.

## 6. Canon text

### 6.1 Entry 45 amendment (owner signs, OR-412-4)

Append to Appendix D entry 45, after the activation sentence:

> **Amendment 1 (Phase 412, 2026-12-15, owner as Canon Custodian; ACTIVATION PENDING CONDITIONS).** The designated route is Theo's existing nest scope on three read-only reads: `recommend_chain`, `commands_for_problem_type` and `find_frameworks_for_problem_type`. No other Theo read accepts it. The scope is one optional object `nest` with exactly three values: `job_id` (one of the 20 closed job ids, pinned from Theo `nest_contract`), `section_kind` (one of the 12 closed section kinds, pinned from Theo `nest_contract`) and `request_id` (a random UUID version 4 that the plugin mints per call and never stores; it identifies no person and no matter). These values ride beside the `problem_type` and the closed shape packet that Part 8 already allows. `phase_id`, `framework_id` and `cynefin_domain` are not sent in this amendment. The plugin picks the job by relevance (the turn, then the active section, then the room goal) and keeps that choice local. The plugin guard blocks any other key, any value outside the pinned lists and any nest on another read. Theo uses `job_id` in process memory to order and mark results and does not send it, its label, `section_kind` or `request_id` to its database or any other subprocessor. The route turns on only after the owner signs the Phase 412 evidence pack. Part 8 text is unchanged.

### 6.2 New entry 48: the need-text channel (ACTIVATION PENDING COUNSEL)

> 48. **Part 8 need-text channel: the person's own words on four Theo question keys (owner ruling OR-412-3, 2026-12-15; ACTIVATION PENDING COUNSEL, not in force).** Scope: the text the person writes to describe what they need, sent as the `question` of `brain_ask`, `find_bottlenecks` or `find_whitespace`, or the `question` and `mission` of `persona_card`, to find methods by meaning. Today the guard sends such text only when it reads as a generic methodology question with no room-local token. This channel would also send need text that carries room context. Controls while built: one plugin switch (`words_leg`), off by default, turned on only by a signed commit; the plugin marks each such call locally and the model-issued path can never use the channel; the default-deny scan, the credential rule and a 240 character cap still apply; no room artifact, file, meeting text or identifier is attached. Known processing: Theo sends question terms and word grams, and in meaning mode a vector derived from the question, to its graph database, a Theo subprocessor (412-THEO-LANE-READINESS.md). Activation is blocked until counsel rules on: the data that may be sent, the subprocessor processing, retention, and the clinical and regulated personas of Part 8. Part 8 text is unchanged by this entry; the LOCAL -> BRAIN: NO invariant stands for every other flow.

Bump the canon version (v1.30 -> v1.31) in the same commit as both entries. Mirror to docs/CANON-PHASE-MAP.md.

### 6.3 Counsel brief (one page, plain English)

**What we ask.** Two questions. First: confirm that the job-key route of entry 45 may go live as amended (three Theo reads, three fixed values). Second: rule on a new channel (entry 48) that would send the person's own words to Theo to find a method.

**The job key, in one picture.** A librarian can sort the shelf faster if you say what job you are doing. We say the job as a code from a fixed list of 20 (for example `prepare-pitch`), a section code from a fixed list of 12 (for example `market-analysis`) and a random ticket number that changes every call. No names, no text, no file. The plugin refuses to send anything else.

**What changed since your 2026-12-02 approval.**
- The route is three existing Theo reads, not a new one.
- Two of the three reads used to pass the job code to Theo's hosted database (Neo4j Aura). Theo will now keep the job code in its own memory and never pass it on. We will show you the test that proves this before go-live.
- The job code can travel with the shape packet you already allowed (stage, role, domain, constraint categories, all fixed lists). Question for you: is this combination still not linkable to a person? We believe a combination of fixed lists, with no free text, is not linkable, but entry 45 asks you to decide combinations.

**The evidence you will see before go-live.** The list in section 8.

**The words channel.** A person types "I need to show investors the market is real". Today the plugin sends that only if it reads as a generic method question with no room words. The new channel would send it even when it has context from the person's work.
- What happens to the words: Theo turns them into search terms and word groups and sends them to its hosted database to search. In meaning mode Theo also sends a number list (a vector) made from the words. The database company is a Theo subprocessor.
- Alternative: Theo could search a copy of its method index inside its own process, so the words never leave Theo. This costs build time and speed. We have not built it.
- Controls: off by default, one signed switch, a length cap, the existing scan for names, places, emails and keys, and no files attached.
- We ask you to rule on: may the words go to the subprocessor, under which retention, and must the clinical and regulated personas (HIPAA, FDA Part 11, IRB, attorney-client) keep it off.

**What stays the same.** Part 8 itself does not change. Room content, meetings, files and decisions never go to Theo.

## 7. Evidence pack for activation (OR-412-5)

The owner signs as Canon Custodian on one file: `.planning/phases/412-.../412-EVIDENCE-PACK.md`. Each item names its proof file.

| # | Item | Owner of proof | Proof |
|---|---|---|---|
| E1 | No forwarding: job_id, job label, section_kind and request_id never reach Aura or any other sink | Theo lane (Codex) | Theo test with synthetic markers on success, mismatch, malformed input, timeout and driver failure; outbound parameter capture shows no marker (Codex task 2 and task 4) |
| E2 | No retention in Theo: no file, cache, log line or error text holds a marker | Theo lane | same synthetic-marker test over stderr, files and caches; safe error codes replace free-form driver messages (Codex task 4) |
| E3 | Operational metadata written down | Theo lane | a doc listing every log stream (Render request log: method, status, path, client IP, request id, user agent, timing), its plan and its retention, read from the Render dashboard |
| E4 | Aura settings written down | Theo lane | query log on or off, parameter capture, retention; read from the Aura console |
| E5 | Plugin guard tests | plugin lane | JOBK-01 to JOBK-05 green, plus every suite in section 12 of RESEARCH |
| E6 | Boundary scan | plugin lane | `node scripts/doctor.cjs --acceptance` Class O `agentshield-all-surfaces-clean` green, named in the pack as the canonical brain-boundary-scan (R5); plus a new leg that classifies every scoped wire payload the 412 tests record |
| E7 | Clinical route off by default | plugin lane | a test that the P2.IND clinical path (whatever surface names it) sends no nest and no need text with default settings. GUESS: no clinical route exists in code; the test then proves the absence |
| E8 | One live scoped answer per path | plugin lane, final gate | captured hosted answers: one scoped recommend_chain (`nest.status: "scoped"`, Theo order kept), one `anchor_fulltext` tag lead, one claim line with its source |
| E9 | Hosted build stamp | both | `theo_health` build_stamp equal to the Theo lane release sha |

### Theo lane (Codex) must deliver

1. Task 2: recommend_chain and commands_for_problem_type fetch job-independent candidates and job-fit facts, then order in process memory before any limit. `jobId` and `jobLabel` leave every Cypher parameter map. Unscoped answers stay byte-identical. Tests: ties, caps, missing jobs, unscoped parity. find_frameworks_for_problem_type unchanged.
2. Task 4: safe error codes on every path that can carry a parameter (src/http/serve.ts:224-225, src/index.ts:106-114, src/connection/executor.ts:370-374, src/connection/errors.ts:348-354). The synthetic-marker leak test of E1 and E2.
3. E3 and E4 documents.
4. A check that hosted search mode is `anchor_fulltext` on the released sha (D-07).
5. Release discipline: no push and no Render change before RELEASE-DONE from jsagi-e5 (412-SYNC.md). No edit of the files 412-SYNC.md names.
6. Codex reviews each plugin plan diff as Goldfish and owner proxy (OR-412-6).

## 8. Requirements and acceptance tests

| ID | Requirement | Acceptance test |
|---|---|---|
| JOBK-01 | A valid nest on each of the three reads allows, with the switch on | guard test: 3 tools x valid nest -> allow; the reason names the nest |
| JOBK-02 | A bad nest blocks with a typed class, never ambiguous | guard test: unlisted job, free-text section (`acme-pitch`, `Dana Levi`), non-UUID, uppercase UUID, extra key, missing key, nest not an object -> block nest_invalid with the field name and no value |
| JOBK-03 | nest on any other tool blocks | guard test: brain_ask, method_claims, method_recipe + nest -> block nest_not_accepted |
| JOBK-04 | Switch off blocks every nest; unscoped calls unchanged | guard test with activations file off: valid nest -> block job_key_inactive; plain payloads keep today's verdicts (test-361, test-386 green) |
| JOBK-05 | Shaped and scoped recommend_chain allows; a shape with a different type does not | guard test: shape + nest allow; shape type != problem_type -> not allow |
| JOBK-06 | job_source and section_source never reach the wire | stub callTool records the payload; assert keys of nest are exactly 3 and no string equals a source name |
| JOBK-07 | Precedence chat > nest > room > none; an invalid id falls through | unit test of nestScopeFor with all 16 presence combinations |
| JOBK-08 | Unscoped bytes identical | recorded wire string for recommend_chain, commands_for_problem_type, find_frameworks_for_problem_type with no job: equal to the 0ac2c2c81 string; test-411-byte-identity green |
| JOBK-09 | Mismatch gives one unscoped call and one WARN, no loop | stub returns mismatch job_not_in_canon: exactly 2 calls total, 1 WARN with the reason enum only |
| JOBK-10 | suggest_next reads the job before the chain offer | test-c8j green; new test: a room with a goal job sends a nest on recommend_chain |
| JOBK-11 | section_kind per D-01, cases a to d | unit test with the pinned canon fixture, including personas and a job with no section (prepare-pitch -> strategy or the active section) |
| JOBK-12 | Pin carries nest_contract; refresh writes it; --check validates it | fixture snapshot test; `--check` exits 0 on the new pin and 4 on the old digest |
| JOBK-13 | Doctor WARNs on vocabulary_sha256, canon_sha256 and personas drift | doctor module test with three fixtures |
| JOBK-14 | Tag leads carry anchor_kind and anchor_status, never rank or score | projection test on an anchor_fulltext fixture; test-261213-dnf and 411 projection green |
| JOBK-15 | tag_miss set only on a miss | fixtures: tag hit (no key), anchor_fulltext with no lead (tag_miss true), lexical + anchor_unavailable (tag_miss true + reason), lexical + vector_unavailable (unchanged) |
| JOBK-16 | Job-fit words follow Theo's order and use no number | offer test: by_step serves_job -> clause; none -> no clause; the offer chain order equals Theo's chain order; no digit in any words string |
| JOBK-17 | Claim line carries source, contested flag and conditions; no score or count | projection test plus reply-shape test |
| JOBK-18 | Draft statements never get the ruled tag | reply-shape test on a draft anchor_status row |
| JOBK-19 | Recipe offer speaks say and next_move_line word for word | offer test |
| JOBK-20 | file-a-source offered by flow at file-meeting, vault import and research file | command text test plus one shim method_view test that accepts empty step frameworks |
| JOBK-21 | Face says the job was sent only when it was | updated test-36925-theo-face legs |
| JOBK-22 | Words leg off: needText ignored, verdict unchanged | guard test: same payload with and without needText gives the same verdict |
| JOBK-23 | Words leg on (test seam only): credential token, over cap and city name block; a plain need allows need_text; the hook path never allows need_text | guard test with a fixture activations file |
| JOBK-24 | Canon entries 45 amendment and 48 present, version bumped, no dash | canon text test (grep) plus the existing canon release test |
| JOBK-25 | Every new pick-list key has a test, and arm 8 tripwire stays green | test-396-compose-envelope green; new arm per key |
| JOBK-26 | Live gate: E8 and E9 captured; both switches stay as signed | 412-07 live script output stored in the evidence pack |

## 9. Plan split (waves, tests first)

Each plan: tests first, then code, then Codex diff review. Plugin plans run on main (no branch).

- Wave 1 (no Theo dependency, parallel):
  - 412-01 Guard: activations file, step 1e, recommend_chain shape key, nest_contract row, words leg row 1f. JOBK-01..05, 22, 23. Canon Custodian review on the diff.
  - 412-03 Tag leads and tag miss: projection and meaning block. JOBK-14, 15.
- Wave 2:
  - 412-02 Pin and doctor: refresh writes nest_contract; doctor WARNs. JOBK-12, 13. The `--live` run waits for RELEASE-DONE and the Theo lane deploy; the code and fixtures do not.
  - 412-04 Job key: nestScopeFor, suggest_next flip and input, FeyMinto plan, chain offer words, face lines, mismatch rule. JOBK-06..11, 16, 21. Depends on 412-01 and the pin shape of 412-02.
- Wave 3:
  - 412-05 Larry wording and the Theo layer: pick-lists for claims, biases, recipes; SKILL.md rules. JOBK-17..19, 25.
  - 412-06 file-a-source by flow. JOBK-20.
  - Canon commit: entry 45 amendment and entry 48, v1.31. JOBK-24. Owner signs the amendment text.
- Wave 4 (final gate, owner):
  - 412-07 Evidence pack assembled (E1 to E9), owner signs, commit flips `job_key_channel` to true, live capture (E8). `words_leg` stays false. Release notes and README refresh. Real-room run read by the owner.

## 10. Open items

- O1 (owner): the side panel prints passage and source counts (theo-additive-keys.cjs:84-93). OR-412-7 forbids counts to the person. Keep or remove on the panel? Recommendation: remove in 412-05, panel keeps the tier words.
- O2 (owner, Theo canon): personas drift (R4). Recommendation: re-sync Theo's section-job canon from the plugin at the next Theo canon sync and set `ratified` only after the owner ratifies.
- O3 (Goldfish): D-01 fallback (d) `strategy` for a job with no canon section is a CTO choice in this design. Theo ignores section_kind for ordering (RESEARCH section 4), so the choice changes only the echo.
- O4: the F.1 option confidence number (_blendConfidence) may reach the person. UNVERIFIED. Check in 412-05 and remove from any person-facing text if it does.

## Resolved design questions (jsagi-04, CTO call, 2026-12-15)

- Side panel passage and source counts (theo-additive-keys.cjs:84-93): remove them in 412-05 and keep only the tier words. OR-412-7 forbids counts to the person.
- Counsel brief on combinations: ask counsel to rule on two forms, the job key alone and the job key with the 2026-11-08 shape packet. Until counsel rules, the job key travels alone. The shape packet keeps its own existing path.
