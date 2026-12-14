---
phase: 411
step: design (Elephant), revision 2 after the Goldfish review
date: 2026-12-14
base: 272d8dbdb (main)
theo_ref: 34a31dc3 (read only)
canon_parts: [8, 11, 12]
inputs: 411-CONTEXT.md (owner rulings locked), 411-RESEARCH.md (facts), 411-DRAFT-SPIKE.patch (reference only; it does not run, RESEARCH 2.1)
---
# Phase 411 design: Theo meaning search in MindrianOS

## 0. The idea in plain words

Theo can now find a method by what the person means, not only by its name. Theo marks such a row
`matched_via: 'meaning'`. Today MindrianOS reads every framework row as "the person said this name".
So a guess by meaning would be treated as a fact. This design does four things:

1. It keeps a meaning row as a lead. It never counts it as a name the person said.
2. It adds one small summary, `grounding.meaning`: the search mode, a pick, choices and next methods.
3. It lets one very sure pick steer the answer, only on the person's own ask, with an off switch.
4. It tells Larry, in the brain_ask description, how to ask and how to speak about a lead.

An answer that carries no hybrid-only key stays byte-identical (section 1). A fallback answer differs from a
lexical answer only by `grounding.meaning: {search_mode: 'lexical'}`.

## 1. The three answer kinds

| kind | how the client knows | envelope change |
|---|---|---|
| lexical | `search_mode` absent, or `'lexical'` with no `vector_unavailable` object | none |
| fallback | `search_mode: 'lexical'` and `vector_unavailable` is a plain object | `grounding.meaning = {search_mode: 'lexical'}` only; top-level `encoder` and `vector_unavailable` removed |
| hybrid | `search_mode: 'hybrid'` | meaning rows projected; `grounding.meaning` (hybrid form); top-level hybrid keys removed; directive and claims may follow a sure pick |

Byte-identity claim, limited: an answer with none of the hybrid-only keys (`vector_unavailable`, `encoder`,
`fusion`, `candidates`, `neighbours`, `neighbours_status`, `query_truncated`, `encoder_coverage`) and with
no row of `matched_via: 'meaning'` or `kind: 'recipe'` composes byte-identical to the base golden. No claim is
made for any other answer. The client never reads `theo_health` to decide the kind.

## 2. Scope item 1: the row projection (`_projectGroundingRow`, lib/core/brain-client.cjs line 1810)

Helpers reused: `_FW_ROW_STR` (line 1806) for strings, `_plainObject` (line 1803) for objects.

### 2.1 Name rows (`kind 'framework'`, `matched_via` not `'meaning'`)

No change. Same keys, caps and order as today.

### 2.2 Framework meaning rows (`kind 'framework'`, `matched_via 'meaning'`)

| key | type | rule |
|---|---|---|
| `kind` | `'framework'` | |
| `name` | string, 1 to 128 chars | row dropped when invalid |
| `tier` | string at most 32 chars, else absent | |
| `matched_via` | `'meaning'` | |
| `definition`, `definition_from`, `job` | string at most 400 chars | kept when valid |
| `read_next` | `{framework?, tools?}` | same filter as a name row |

Not projected: `match`, `core_principle`, `why`, `how`, `deliverables`, `sources`, `source_chunks`.
The match numbers are read from the raw payload rows only (section 3.3). Larry never needs them.

### 2.3 Recipe meaning rows (`kind 'recipe'`)

| key | type | rule |
|---|---|---|
| `kind` | `'recipe'` | |
| `name` | string, 1 to 128 chars | row dropped when invalid |
| `matched_via` | `'meaning'` | a recipe row with another `matched_via` is dropped |
| `definition`, `definition_from`, `job` | string at most 400 chars | |
| `read_next` | `{recipe_id?: string at most 128, tools?: ['method_recipe']}` | other tools dropped |

A recipe row never becomes a chunk row (fixes F2 of CONTEXT). A row with an unknown `kind` is dropped.
A row with no `kind` keeps the chunk projection, as today.

### 2.4 Cap

At most 5 meaning rows are kept, in Theo's order (Theo sends at most 5).

## 3. Scope item 2: `grounding.meaning`

### 3.1 When it exists

`_meaningBlock(payload)` returns null unless `payload.search_mode === 'hybrid'`, or
`payload.search_mode === 'lexical'` and `_plainObject(payload.vector_unavailable)` is not null.
Null means the key is not added.

### 3.2 Keys, types and order

```
fallback: { search_mode: 'lexical' }
hybrid:   {
  search_mode: 'hybrid',
  pick: null | {
    kind: 'framework' | 'recipe',
    name: string<=128,
    confident: boolean,
    recipe_id?: string<=128           // recipe pick only, from read_next.recipe_id
  },
  choices?: [ { kind, name } ],       // 2 or 3 items, rules in 3.4
  next_methods?: [ string<=128 ]      // 1 to 5 names, rules in 3.5
}
```

No other key. Encoder, fallback reason, truncation, english-only and neighbour status are not carried.

Size bound: `search_mode` about 25 bytes; `pick` at most about 330 bytes; `choices` at most 3 x about 160
bytes = 480 bytes; `next_methods` at most 5 x 130 bytes = 650 bytes; keys and punctuation about 100 bytes.
Worst case about 1.6 KB. Test M10 caps the JSON at 1,700 bytes.

### 3.3 The pick and the confident rule

Computed from the RAW `payload.rows`, before projection. Let `named` be the set of rows with
`kind === 'framework'` and `matched_via !== 'meaning'`. Let `M` be the raw rows with `matched_via === 'meaning'`
and a valid `kind` and `name`, in Theo's order, cut at 5.

- No `M` row: `pick` is null, but only when `named` is empty. When `named` is not empty, the key `pick` is
  absent and so are `choices` and `next_methods`: the block is `{search_mode: 'hybrid'}`.
- Else `pick` is `M[0]` and `confident` is true only when ALL hold:
  1. `named` is empty. A tie of two named rows also counts as not empty.
  2. `M[0].match.vector.rank === 1` and `M[0].match.fulltext.rank === 1` (finite integers).
  3. Margin: `M[0].match.vector.score` is strictly greater than the vector score of every other `M` row, and
     `M[0].match.fulltext.score` is strictly greater than the fulltext score of every other `M` row. A null
     source on another row counts as no score (it never blocks). A non-finite score on `M[0]` makes it false.
  4. Neither source of `M[0]` has `anchor_status: 'draft'`.
- When `named` is not empty, `pick` is absent (above), so a named method is never shadowed by a lead.
- Why: two independent searches agree on the top method, with a clear lead over the next methods, on a
  reviewed anchor. The precision of the rule is a guess (RISKS K-02).

### 3.4 `choices`

Present only when `pick` is present, `pick.confident` is false, and `M` has 2 or more rows.
The first 3 `M` rows, `{kind, name}` only. The pick is choice 1. Absent when a named row exists (3.3).

### 3.5 `next_methods`

From `payload.neighbours`, no extra wire call. Only groups with `of === pick.name`, `direction === 'out'` and
`names` an array:
- framework pick: `via` in `FEEDS_INTO`, `NEXT_IN_RECIPE`;
- recipe pick: `via === 'FIRST_STEP'`.
Names deduplicated in order, each a valid `_FW_ROW_STR(name, 128)`, the pick's own name removed, at most 5.

### 3.6 Placement

`grounding.meaning` is set after `option_order` and before `stampWireFacts`, on the success path and on the
catch path. So `shape_source` and `lexicon_scope` stay the last keys, as today.

## 4. Scope item 3: the directive

### 4.1 Named mention (fixes F1 of CONTEXT)

`_namedFrameworkMention(rows)` (line 1899) filters out `matched_via === 'meaning'` rows BEFORE it takes the first
row and BEFORE the tie check. So a meaning row of the same name length never makes a tie (test D7).

### 4.2 The rule (`_guidedDirective(chainChoice, named, rung, meaning, allowMeaning)`)

1. A named row wins (today): `framework_source: 'named'`.
2. Else, when `allowMeaning` is true and `meaning.pick` is `{kind: 'framework', confident: true}`:
   `{questions: [], framework: pick.name, stage: rung, framework_source: 'meaning', chain_framework?}`.
   `chain_framework` is the chain rank-1 name, only when it differs.
3. Else: today's shape `{questions: [], framework: chainChoice, stage: rung}`, no source key.
   A tie of named rows lands here, as today (test D8).
A recipe pick never takes the directive. The same on the success path and the catch path.

### 4.3 `allowMeaning`

`allowMeaning = opts.meaningDirective === true && process.env.MINDRIAN_MEANING_DIRECTIVE !== '0'`.

- `ask(question, opts)` JSDoc gains `opts.meaningDirective?: boolean`: "true lets a sure meaning pick steer the
  directive; local only, never sent". `ask()` copies it into `composeOpts.meaningDirective`. It is never put in
  the `callTool('brain_ask', ...)` arguments.
- Only scripts/mindrian-brain-mcp-client.cjs line 322 sets it:
  `brainClient.ask(question, Object.assign(roomShape.shape ? { shape: roomShape.shape } : {}, { meaningDirective: true }))`.
- Machine-template callers (brain-router line 505, rs-chain-feeder line 204, rs-explain line 150,
  part8-split-route line 362, part8-shape-acceptance) do not set it. They still get `grounding.meaning`.
- The off switch `MINDRIAN_MEANING_DIRECTIVE=0` turns off only the directive change. Claims (section 5) and the
  auto method context (4.4) follow the directive, so they turn off with it. The projection and
  `grounding.meaning` stay.

### 4.4 Auto method context follows the meaning pick

lib/brain/method-context-reader.cjs `autoContext` (lines 167 to 199): when
`envelope.directive.guided.framework_source === 'meaning'`, the name list is
`[guided.framework].concat(option names without it)`. Every other case keeps today's list.

## 5. Scope item 4: method claims

`_attachFrameworkClaims` (line 1864) picks its target in this order:
1. The first row with `kind 'framework'` and `matched_via !== 'meaning'`.
2. Else, when `envelope.directive.guided.framework_source === 'meaning'`, the meaning row whose `name` equals
   `guided.framework`.
3. Else no read.
The wire carries only a name Theo returned. Wait and cap unchanged (2,500 ms, 5 claims).

## 6. Top-level keys (fixes F3 of CONTEXT)

In `_composeTheoAsk`, on both paths, after `out = Object.assign({}, payload)`, delete: `encoder`,
`vector_unavailable`, `fusion`, `candidates`, `neighbours`, `neighbours_status`, `query_truncated`,
`encoder_coverage`. `search_mode` and `rows` stay, because they exist today.
Accepted: top-level `rows` stays the raw Theo row list, with meaning rows and their `match` numbers, for
in-process callers only. No in-process caller reads top-level `rows` (RESEARCH 3.1), and `wrapDirective`
drops it on the MCP path. Changing it would break byte identity.

## 7. Scope item 5: "did you mean" on the canon release path

File: lib/core/research-planner/canon-release.cjs. Helper reused: `isObj` (line 72).

- `interpret(res)` (line 303), miss case only: adds `leads` when `res.meaning_candidates` is an array.
  `leads` = at most 3 items `{kind: 'framework' | 'recipe', name: string<=128}`; invalid items dropped; `match`
  not kept. Hit, failure and block cases are unchanged.
- `releaseTerm` (line 374) output adds only `did_you_mean: leads`, only when `leads` has 1 or more items.
- Unchanged: `outcome 'miss'`, `release_miss 1`, `proposed false`, no `proposeRow` call, the 23-key audit row,
  `result_ids []`. A lead is never written as a translation or as `canon_name`.
- The result reaches the host through the gate_answer `chain_result` (test R7).

## 8. Scope item 6: Larry text

Decision (CTO): every rule the person feels goes in the brain_ask tool description. Every surface reads it at
call time, Desktop chat included. The planned file references/brain/meaning-leads.md is DROPPED. Brain-query
detail goes into agents/brain-query.md and references/brain/query-patterns.md.
Why the agent line only shrinks: agents/larry-extended.md body is 13,529 B of a 13,530 B cap
(tests/test-3696-voice-first-budget.cjs), and its machinery share is 30.0 of a 30 cap. So the agent cannot grow.

### 8.1 agents/larry-extended.md line 101 (move 4)

Replace `or the one a \`brain_ask\` framework row names` (44 bytes) with `or a \`brain_ask\` named or sure pick` (35 bytes).
New line:
```
4. Run the method the navigator names or picks, or a `brain_ask` named or sure pick, in the same turn: read its steps via `brain_ask` `method_view` depth `full` (or theo-context method tools); never offer to pull it later.
```
Then run `node scripts/build-larry-skill.cjs` (regenerates skills/larry-extended/SKILL.md line 83).
Then re-base both keys of `FROZEN_SHA` in tests/test-359-prose-budget.cjs, `LARRY_OUTSIDE_GATES` (line 74) and
`SKILL_OUTSIDE_ITEM5` (line 90), each with a dated line:
`// re-based by 411 (MEAN-13), 2026-12-14: was <old first 12>...<old last 4> (move 4: a named or sure pick runs; a meaning lead does not)`.

### 8.2 brain_ask description (scripts/mindrian-brain-mcp-client.cjs line 291)

Append after the current last sentence:
```
Ask with a method name, a problem type or a few keywords. When no method name fits, ask one general job sentence in the third person, at most 30 words, for example: When a team sees a trend, it wants to push it to its extreme. Never write I, we, my, our, a name, a number or a place. A meaning pick or choice is a lead, not a verdict. framework_source meaning is a sure pick: run it now with method_view depth full. A recipe pick: offer it once, then read it with method_view by its recipe_id. If method_context is absent, call method_view depth full. A pick that is not sure: show its choices on one card, with none of these last. search_mode lexical: claim no meaning match. Never say a score or a rank. For did_you_mean say: No method has that name. Close in meaning: A, B.
```
Then update the brain_ask description in tests/fixtures/267/wire-snapshot-zod3.json and wire-snapshot-zod4.json
(the only brain_ask entry, zod3 line 1798). The text must pass tests/test-265-mcp-description-hygiene.cjs and
keep the tests/test-tr-shim.cjs H13 sentence.

### 8.3 Other text

| file | change |
|---|---|
| agents/brain-query.md line 60 | keep "A Brain call carries sprouts and never a body." After the sprout sentence add: "When no method name fits, one general job sentence is the second form: third person, at most 30 words, with no names, numbers, places, quotes or room terms." |
| agents/brain-query.md line 61 | append: "; a row with `matched_via` `meaning` is a lead, never the anchor; `grounding.meaning` holds the pick, the choices and the next methods" |
| references/brain/query-patterns.md lines 14 to 15 | same addition as brain-query line 60 |
| references/brain/query-patterns.md line 61 | add: "- `grounding.meaning` -- the meaning-search pick, choices and next methods; a pick or a choice is a lead" |
| references/brain/sprout-split-route.md line 7 | after "A Brain call carries sprouts and never a body." add: "When no method name fits, one general job sentence in the third person, at most 30 words, is the second form." |
| commands/act.md line 170 | append: "A row with `matched_via` `meaning` is a lead, not a match." Then run `node scripts/build-skill-mirrors.cjs` (regenerates skills/act/SKILL.md). Do not edit skills/act/SKILL.md by hand. |
| skills/larry-personality/SKILL.md after line 214 | add: "A did-you-mean lead and a lexical fallback are the same signal: say the footing is thin, and never call a lead a match." No backticks (machinery share 14.7 of 15). |

Register for every line Larry says: plain words. Never: score, rank, vector, encoder, model name, meaning
search. The canon-release line is exactly "No method has that name. Close in meaning: A, B."

## 9. Scope item 7: tests

Fixtures are invented: method names, enum values, invented scores. No room text. node:test, CJS.
Folder: tests/fixtures/411/.

### 9.1 Golden seams (captured at base 272d8dbdb, in the red commit, BEFORE any code change)

Script tests/fixtures/411/capture-goldens.cjs (not a test file) writes tests/fixtures/411/golden-*.json:

| golden | seam | input |
|---|---|---|
| compose-chunk | `bc._test._composeTheoAsk(payload, question, deps, opts)` | payload `{answer_mode: 'structured_rows', rows: [CHUNK_A, CHUNK_B], search_mode: 'lexical', query_terms: 'q', effective_top_k: 8}`; question `'what is a method for an assumption'`; deps `{recommendChain: async () => CHAIN_2, query: async () => ({records: COMMAND_RECORDS})}`; opts `{rung: 'IllDefined'}` |
| compose-named | same | rows `[NAME_ROW_EXACT, CHUNK_A]`, same deps and opts |
| compose-alias | same | rows `[NAME_ROW_ALIAS, CHUNK_A]` |
| compose-shaped | same | chunk payload plus `grounding_order: 'shape_boosted'`; opts `{rung: 'IllDefined', shape: SHAPE_FIXTURE, shapeOnWire: true, shapeSource: 'room', lexiconScope: 'session'}` |
| compose-catch | same | deps `recommendChain` throws |
| ask-incumbent | `bc.ask(question)` through tests/helpers/brain-capture-server.cjs (the tests/test-396-loop-l3-recombine.cjs pattern: `startCaptureServer`, `setToolReplies`, env `MINDRIAN_BRAIN_URL`, `MINDRIAN_BRAIN_KEY`) | brain_ask reply carries `directive` |
| ask-lexical | same seam | brain_ask reply = compose-named payload; recommend_chain reply = CHAIN_2 |
| shim-lexical | the brain_ask MCP tool through the capture server (the tests/test-tr-shim.cjs pattern) | same replies; the tool output text |

CHUNK_A, CHUNK_B, CHAIN_2, COMMAND_RECORDS, NAME_ROW_EXACT, NAME_ROW_ALIAS and SHAPE_FIXTURE are constants in
tests/fixtures/411/fixtures.cjs, shared by capture and tests.

### 9.2 Test files

| file | cases |
|---|---|
| tests/test-411-byte-identity.cjs | B1 each compose golden equals the new output as JSON text. B2 `search_mode` absent equals the chunk golden. B3 for each of the 6 reasons and one unknown reason, the fallback output minus `grounding.meaning` equals the lexical golden as JSON text, and `grounding.meaning` is `{search_mode: 'lexical'}`. B4 ask-incumbent through the capture server: same object as the reply, deep-equal to the golden. B5 ask-lexical equals its golden. B6 hybrid: none of the 8 top-level keys of section 6 remain; `search_mode` and raw `rows` remain; same on the catch path. |
| tests/test-411-projection.cjs | P1 a framework meaning row has exactly the 2.2 keys; no `match`. P2 a recipe row per 2.3, never `{}`. P3 a name over 128 chars drops the row. P4 at most 5 meaning rows. P5 an unknown kind is dropped; a row with no kind keeps the chunk projection. P6 a name row deep-equals today's projection. |
| tests/test-411-meaning-block.cjs | M1 fallback form for each reason. M2 confident when rules 1 to 4 hold. M3 not confident for: vector rank 2; fulltext null; a draft anchor; vector score equal to another row (margin); fulltext score equal to another row; a NaN score. M4 a named row: no `pick`, no `choices`, no `next_methods`. M5 a tie of two named rows: same as M4. M6 no meaning row and no named row: `pick: null`. M7 choices only when not confident and 2 or more rows; at most 3; pick is first. M8 next_methods: FEEDS_INTO out and NEXT_IN_RECIPE out only; deduplicated; pick name removed; at most 5; FEEDS_INTO in, COMPLEMENTS, ALIAS_OF ignored. M9 recipe pick: FIRST_STEP out only; `recipe_id` set. M10 worst-case block is at most 1,700 bytes. M11 the block has no key other than the 4 of 3.2. M12 `grounding.meaning` sits after `option_order` and before `shape_source` on both paths. |
| tests/test-411-directive.cjs | D1 named row wins over a confident pick. D2 confident framework pick with `meaningDirective: true`: source `meaning`, `chain_framework` set. D3 same without the opt: today's shape. D4 with the opt and `MINDRIAN_MEANING_DIRECTIVE=0`: today's shape, no claims read, `grounding.meaning` still present. D5 not confident: today's shape. D6 recipe pick: today's shape. D7 a named row and a meaning row with names of the same length: the named row wins, no tie. D8 a tie of two named rows with a confident-looking meaning row: today's chain shape. D9 pick equal to the chain choice: no `chain_framework`. D10 catch path follows D1 to D9. C1 claims read for the named row. C2 claims read for the pick when the directive took it. C3 confident pick without the opt: zero reads. C4 not confident: zero reads. S0 source check: the string `meaningDirective` appears only in lib/core/brain-client.cjs and scripts/mindrian-brain-mcp-client.cjs (plus tests). |
| tests/test-411-canon-release.cjs | R1 hybrid not-found: `did_you_mean` (at most 3). R2 normalize fallback: no `did_you_mean`. R3 no `proposeRow` call; `outcome 'miss'`; `release_miss 1`. R4 the audit row has the same 23 keys and `result_ids []`. R5 an old not-found answer gives today's output object. R6 invalid candidates dropped. R7 through `mintReleaseGate` and gate_answer: the `chain_result` of the approve answer holds `did_you_mean`. |
| tests/test-411-shim.cjs | Capture server, MCP brain_ask tool. S1 lexical reply: output equals shim-lexical golden. S2 hybrid confident: `grounding.meaning`, `framework_source 'meaning'`, no top-level hybrid key. S3 hybrid not confident: `choices`, chain directive. S4 fallback: only `grounding.meaning` differs from S1. S5 the captured brain_ask arguments are exactly `{question}` or `{question, shape}`. S6 with a pin fixture, the auto `method_context` names the pick. S7 the description holds the 8.2 text. |
| tests/test-411-contract.cjs | Replays the 3 live fixtures of section 10 (confident, not confident, fallback) through `_composeTheoAsk` and the shim. Checks the envelope kind and the 3.2 shape. Exit 77 (SKIPPED) when the fixtures are absent. |
| tests/test-411-part8-asks.cjs | Pins RESEARCH section 4 with `theoVerdict` and `classify` (`wire: true`), room unbound: third-person job asks and "what method helps" asks allow; asks 8, 9, 10, 17, 19, 23 block with the recorded class and token. The 8.2 example sentence allows. |
| tests/test-411-larry-text.cjs | L1 agents/larry-extended.md line 101 holds "named or sure pick" and not "framework row names". L2 brain-query.md, query-patterns.md, sprout-split-route.md, commands/act.md and larry-personality hold the 8.3 lines; "A Brain call carries sprouts and never a body." stays in all three Brain files. L3 no em dash or en dash in any changed file. |

The skill render check is not duplicated: tests/test-larry-skill.cjs and `build-larry-skill --check` cover it.

## 10. Live leg (local Theo, flag on)

Feasibility (RESEARCH 7): Theo dist exists, the encoder files exist, the env file holds `NEO4J_URI`. Feasible.
No live call was made in the design step.

Script tests/fixtures/411/capture-live.cjs (not a test, run by hand once in execute):
1. Load ~/.secrets/theo-graphrag.env into the child env only. Never print a value. Never write it to a file.
2. Start `node /home/jsagi/Theo/dist/index.js` (stdio) with `THEO_HYBRID_SEARCH=1`. Wait until `theo_health`
   reports the encoder ready.
3. Call `brain_ask` with invented generic questions until one reply is confident and one is not confident by
   rule 3.3. Start with "When a team sees a trend, it wants to push it to its extreme" and
   "what method helps a team decide". At most 6 calls.
4. Fallback: copy dist/ and package.json to a scratch folder with a node_modules link and no models/ folder.
   Start it with `THEO_HYBRID_SEARCH=1` and call one question. Expect `vector_unavailable.reason`
   `encoder_files_missing`.
5. Write tests/fixtures/411/live-confident.json, live-unsure.json, live-fallback.json with the raw replies plus
   `{theo_build_stamp, captured_at, question}`. The questions are invented; nothing from a room goes out.
If the run fails (no network, Aura down, no confident answer in 6 calls), record that in the phase SUMMARY for the
owner. Then the contract test skips (exit 77) and the invented fixtures of 9.2 stand alone.

## 11. tests/run-all-411.sh

Structure of tests/run-all-408.sh: `run`, `run_known`, exit 0, 77, other; the list must equal
`ls tests/test-411-*.cjs`.

```
TESTS_411=(
  tests/test-411-byte-identity.cjs
  tests/test-411-projection.cjs
  tests/test-411-meaning-block.cjs
  tests/test-411-directive.cjs
  tests/test-411-canon-release.cjs
  tests/test-411-shim.cjs
  tests/test-411-contract.cjs
  tests/test-411-part8-asks.cjs
  tests/test-411-larry-text.cjs
)
NEIGHBOURS=(
  tests/test-261213-dnf-named-framework-wins.cjs
  tests/test-brain-client-theo-rows-shape.cjs
  tests/test-fw-claims.cjs
  tests/test-396-compose-envelope.cjs
  tests/test-396-loop-l3-recombine.cjs
  tests/test-407-theo-sync.cjs
  tests/test-261212-r7t-theo-tie-order.cjs
  tests/test-261212-u5k-utility-command-filter.cjs
  tests/test-257-envelope-passthrough.cjs
  tests/test-366-gated-term-release.cjs
  tests/test-366-mcp-release-route.cjs
  tests/test-3692-theo-verdict.cjs
  tests/test-386-sprout-guidance.cjs
  tests/test-265-mcp-description-hygiene.cjs
  tests/test-267-mcpv2-brain-shim.cjs
  tests/test-267-mcpv2-zod4-contract.cjs
  tests/test-larry-skill.cjs
  tests/test-359-prose-budget.cjs
  tests/test-3696-voice-first-budget.cjs
  tests/test-3696-skill-budget.cjs
  tests/test-3696-persona-drift.cjs
)
```
Known red: `run_known "neighbour: tests/test-339-theo-ask-compose.cjs" "'tripped_by'" node tests/test-339-theo-ask-compose.cjs`.
Reader checks: `for t in pin readers context shim tripwire chat-text offer-read; do run "Theo readers: $t" node "tests/test-tr-$t.cjs"; done`.
Gates: `node scripts/build-larry-skill.cjs --check`, `node scripts/build-skill-mirrors.cjs --check`,
`node scripts/build-connector-registry.cjs --check`, `node scripts/build-orchestration-projection.cjs --check`.

Release gate: append `tests/run-all-411.sh` to `RELEASE_GATE_SUITES` in scripts/release-lib/suite-gate.sh line 35,
with a dated comment.

## 12. Bounds

| item | cap |
|---|---|
| meaning rows in `grounding.rows` | 5 |
| row text field | 400 chars |
| name, recipe_id | 128 chars |
| tier | 32 chars |
| choices | 2 to 3 |
| next_methods | 5 |
| did_you_mean | 3 |
| `grounding.meaning` JSON | about 1.6 KB worst case; test M10 caps 1,700 bytes |
| method claims | 1 method, 5 claims, 2,500 ms (unchanged) |
| new wire calls | 0 for a machine caller; at most 1 claims read on the person's path (same as a named row today) |

## 13. Part 8

- Nothing new leaves the machine. The meaning block is built from Theo's own answer.
- `meaningDirective` is local. It never goes on the wire (test S5, source check S0).
- The claims read carries only a name Theo returned.
- The guard does not change. The sprout stays the default ask. The general job sentence is the second form.
  The phrasing rule in 8.2 is the control for names, numbers and places, because the guard catches only
  room-recorded terms (RESEARCH 4).

## 14. Three surfaces

| surface | path | what the person gets |
|---|---|---|
| CLI and local Desktop Code tab | hook, shim, `ask()` | meaning block, sure-pick directive, auto method context, description rules, agent move 4 |
| Desktop chat | device bridge to the same shim, no hook | the same envelope and the same description rules; the generated skill carries move 4 |
| Desktop chat with no MindrianOS tools | theo-context tools | out of scope (no brain_ask) |

## 15. Requirements

| id | requirement | test |
|---|---|---|
| MEAN-01 | A framework meaning row is projected per 2.2, with no `match`. | P1, P3 |
| MEAN-02 | A recipe meaning row is projected per 2.3, never as a chunk row. | P2, P5 |
| MEAN-03 | A meaning row is never a named mention and never makes a tie. | D7 |
| MEAN-04 | An answer with no hybrid-only key and no meaning or recipe row is byte-identical to the base golden. | B1, B2, B4, B5, S1 |
| MEAN-05 | The 8 hybrid top-level keys are removed on both paths; raw `rows` stays. | B6 |
| MEAN-06 | `grounding.meaning` has only the keys of 3.2, built by 3.3 to 3.5, placed per 3.6. | M1 to M12 |
| MEAN-07 | The directive follows 4.2 on both paths; a named tie keeps the chain shape. | D1 to D10 |
| MEAN-08 | Only the shim sets `meaningDirective`; it never goes on the wire. | D3, S0, S5 |
| MEAN-09 | `MINDRIAN_MEANING_DIRECTIVE=0` turns off the directive change, the claims on a pick and the auto context change only. | D4 |
| MEAN-10 | Claims attach to the named row, else to the pick the directive took, else nowhere. | C1 to C4 |
| MEAN-11 | The canon release adds `did_you_mean` and never writes a lead. | R1 to R7 |
| MEAN-12 | A fallback output minus `grounding.meaning` equals the lexical output for every reason. | B3, S4 |
| MEAN-13 | Move 4 says "named or sure pick"; the agent body does not grow; both test-359 keys are re-based. | L1, test-3696-voice-first-budget, test-359-prose-budget |
| MEAN-14 | The brain_ask description holds the 8.2 text; both wire snapshots match. | S7, test-265, test-267 pair |
| MEAN-15 | The 8.3 text lines exist; the sprout sentence stays; act is mirrored by the build script. | L2, build-skill-mirrors --check, test-386-sprout-guidance |
| MEAN-16 | The phrasing in the description passes the guard; the recorded blocks still block. | test-411-part8-asks |
| MEAN-17 | The auto method context names the pick when the directive took it. | S6 |
| MEAN-18 | The live leg captures 3 contract fixtures, or the SUMMARY records why not. | test-411-contract, SUMMARY |
| MEAN-19 | run-all-411 passes with test-339 as the only known red, and it is in RELEASE_GATE_SUITES. | run-all-411, suite-gate.sh |
| MEAN-20 | No em dash or en dash in any changed file. | L3 |

## 16. Build order (for the planner)

1. Red commit: fixtures.cjs, capture-goldens.cjs and the goldens at base; tests of 9.2 failing.
2. Projection, top-level delete, meaning block (MEAN-01, 02, 04, 05, 06, 12).
3. Named mention, directive, opt-in, off switch, claims (MEAN-03, 07, 08, 09, 10).
4. Auto method context (MEAN-17). 5. Canon release (MEAN-11).
6. Larry text, both build scripts, sha re-base, wire snapshots (MEAN-13 to 16).
7. Live leg (MEAN-18). 8. run-all-411 and the suite-gate line (MEAN-19).
9. On the final commit, before the real-room receipt: `bash tests/run-all-366.sh`, `bash tests/run-all-395.sh`,
   `bash tests/run-all-408.sh`, `bash tests/run-all-411.sh`. Then the receipt for beta.111 (OR-411-3).

## 17. RISKS

| id | risk | handling |
|---|---|---|
| K-01 | The opt-in narrows the directive to the person's ask. A reviewer may judge this fails OR-411-1. | Stated choice; machine callers still get `grounding.meaning`. |
| K-02 | The confident rule precision is a guess. | MEAN-17 of revision 1 moves out of this cut: measure precision on the 58-06 gate questions (n at least 40) after the hosted flag goes on, owned with the Theo deploy. Not a gate of beta.111. |
| K-03 | A third-person job sentence may retrieve worse than Theo's first-person anchors. | Not measured. The sprout stays the default ask. |
| K-04 | The agent body has almost no byte headroom. | Move 4 shrinks by 9 bytes; rules live in the description. |
| K-05 | `neighbours[].of` has no kind. A framework and a recipe with one name would mix next methods. | Accepted; rare. |
| K-06 | The named-row auto method context names a chain method, as at base. | Not changed in this phase. |
| K-07 | Raw top-level `rows` with match numbers stays for in-process callers. | Accepted (section 6). |
| K-08 | The live leg depends on Aura, network and a dist that may not equal Theo HEAD. | Fixtures record the build stamp; a failed run is recorded, the contract test skips. |
| K-09 | The longer brain_ask description costs tokens on every tool list. | About 700 bytes; measured in test-267 snapshots. |
| K-10 | tests/test-367-catchup-mcp.cjs AC8 checks the wire snapshots against HEAD. | Green after the commit; run it after the commit, not before. |

## 18. Review resolution

The finding texts are mapped by the orchestrator's grouping (decisions 1 to 9 of the revision brief).

| id | outcome |
|---|---|
| R-01 | Fixed: confident rule 1 is "no named row"; margin and draft rules added (3.3). |
| F5 | Fixed: same as R-01 (3.3, 4.1). |
| F-03 | Fixed: named filter before the first-row pick and the tie check; test D7 (4.1). |
| F-04 | Fixed: a named tie keeps the chain shape; D8 inverted (4.2). |
| R-02 | Fixed: margin rule plus off switch `MINDRIAN_MEANING_DIRECTIVE=0`; precision moves to RISKS K-02. |
| R-03 | Fixed: move 4 says "named or sure pick" (8.1); L1 asserts it. |
| F8 | Fixed: same as R-03. |
| Z-08 | Fixed: same as R-03. |
| F6 | Fixed: choices absent when a named row exists (3.3, 3.4). |
| F15 | Fixed: `pick: null` only when no named row (3.3). |
| R-08 | Fixed: a confident recipe pick is offered once and read by recipe_id (8.2). |
| F7 | Fixed: same as R-08. |
| R-05 | Fixed: no method_context means call method_view depth full (8.2). |
| Z-04 | Fixed: confident is computed from raw rows; `match` is not projected (2.2, 3.3). |
| Z-05 | Fixed: `grounding.meaning` holds only search_mode, pick, choices, next_methods (3.2). |
| Z-06 | Fixed: releaseTerm adds only `did_you_mean`; interpret adds `leads` (7). |
| Z-01 | Fixed: every person-felt rule is in the brain_ask description (8.2). |
| F-06 | Fixed: meaning-leads.md dropped; detail in brain-query and query-patterns (8, 8.3). |
| F-07 | Fixed: one register, exact did-you-mean line; sprout-split-route.md line 7 added (8.3). |
| Z-02 | Fixed: the sprout stays the default; the job sentence is the second form (8.2, 8.3, 13). |
| F1 | Fixed: same as Z-02; brain-query.md line corrected to 60. |
| F2 | Fixed: both test-359 keys re-based (8.1). |
| F-02 | Fixed: same as F2. |
| F3 | Fixed: both wire snapshots updated (8.2). |
| F4 | Fixed: commands/act.md edited, then build-skill-mirrors (8.3). |
| F9 | Fixed: build-larry-skill --check, build-skill-mirrors --check, test-386-sprout-guidance, test-267 pair in run-all-411 (11). |
| F-09 | Fixed: same as F9. |
| F-01 | Fixed: run-all-411 in RELEASE_GATE_SUITES (11). |
| F13 | Fixed: step 9 runs run-all-366, 395, 408, 411 on the final commit before the receipt (16). |
| F14 | Fixed: golden seams specified exactly (9.1). |
| F17 | Fixed: duplicate tests merged (claims into directive, top-level into byte-identity); L2 render dropped (9.2). |
| Z-09 | Fixed: source check S0 for `meaningDirective` (9.2). |
| F-14 | Fixed: helpers reused (`_FW_ROW_STR`, `_plainObject`, `isObj`) (2, 7). |
| Z-03 | Fixed: live leg designed; feasibility checked (10, RESEARCH 7). |
| R-10 | Fixed: same as Z-03; fallback to fixtures only is defined. |
| R-07 | Fixed: `meaningDirective` threaded through composeOpts and JSDoc, never on the wire (4.3). |
| F10 | Fixed: same as R-07. |
| F-05 | Fixed: `grounding.meaning` placed after option_order, before stampWireFacts, both paths (3.6); test M12. |
| F12 | Fixed: byte-identity claim limited to answers with no hybrid-only key (1). |
| F-12 | Fixed: same as F12. |
| F16 | Fixed: RISKS section with ids (17). |
| F-11 | Fixed: size bound recomputed, 1.6 KB, cap 1,700 bytes (3.2). |
| F19 | Fixed: R7 gate_answer chain_result test (9.2). |
| F18 | Fixed: budget reason corrected: the body byte cap and the machinery cap, not prose length (8). |
| R-06 | Fixed: raw top-level rows accepted for in-process callers, stated (6, K-07). |
| R-04 | Fixed: catch path follows the same rules (4.2, D10, M12). |
| F-10 | Fixed: off switch scope stated (4.3, D4). |
| F-13 | Fixed: Theo line references re-pinned to 34a31dc3 in RESEARCH. |
