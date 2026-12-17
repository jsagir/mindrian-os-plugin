---
phase: 416
kind: design-annex
revision: 5 (review rounds 2 and 3 applied by L4)
owner_lane: L4
---
# 416 Templates: the exact text of the room guide files (revision 2)

L4 writes these two files byte for byte, with `{{SLOT}}` markers filled by `lib/core/room-hub.cjs`. Rules of the
existing `fill()` (`room-hub.cjs:448-460`) hold: a line that is only a slot whose value is '' is dropped. No em or en
dash. `HUB_GENERATOR_VERSION` becomes 3.

Size, measured with this text on the scratch copies (render by hand from readHubInputs, fingerprint length kept):
beta113-test 2,386 bytes, motj-ecosystem 2,342 bytes (revision 3). Revision 4 (rendered by room-hub.cjs): see the L4 report. Cap 3,584 since review round 3 (was 3,072); lib/mcp/tools/context.cjs HUB_LEG_CAP_BYTES 4096 -> 4608 so the hub leg still holds the block.

## 1. templates/room-hub/AGENTS.md.tmpl

```
# {{ROOM_NAME}}: front door for agents
Read this first: where to look in this room and what you must never do here. It holds no findings.

## This room
{{ROOM_LINE}}
{{OWNER_ROLE_LINE}}
{{QUESTION_LINE}}
{{GOAL_LINE}}

## Where to look
| You need | With tools | Without tools |
|---|---|---|
| Room status | room_state_bound | STATE.md |
| The main conclusion | {{CONCLUSION_TOOL}} | {{CONCLUSION_FILE}} |
| The next move in a nest | suggest_next | {{NEXT_MOVE_FILE}} |
| A nest in plain words | room_artifact | {{FACE_FILES}} |
| Fact or assumption | claim_read | You cannot check one record. ONTOLOGY.md section 1 explains the kinds. |
| What is still unverified | whitespace_scan. Report each gap as unverified. If it finds none, say "the scan found no gaps", never "all is verified". | You cannot check. Say so; never say "nothing". |
| What contradicts a claim | contradiction_check | You cannot check. Say so. |
| An assumption that changed | claim_read to find the assumption, then graph_query on its id for INVALIDATES or CONTRADICTS links into it, then claim_read on each. It is open until a person settles it on a gate card. | ONTOLOGY.md section 1, row Assumption to change; true only as of the date in that file. |
| What a word means | ONTOLOGY.md, sections 2 and 3, then the owner's text below. Not there? Use room_search: if a note explains it, quote the note, name the file and call it unconfirmed. Else say "not defined here". Do not guess. | same, but search the notes yourself |
| Choices waiting for a person | gate_list | You cannot check. Say so. |
{{OWNER_ROW}}

## Find your job
{{JOB_SECTION}}

## How to file
- With tools: room_bind, then artifact_file for a note or claim_write for one claim.
- Without tools: write no file. Put your draft in your reply.
- Only a person confirms a record. With tools, show the card with gate_render, then pass on the person's own answer with gate_answer. Never answer a gate card yourself.

## Never
- Never touch room.db or the .mindrian folder.
- Never edit STATE.md, BRIEF.md or this block; they are rebuilt.
- Never call a record confirmed unless a person confirmed it.
- Never send room content to Theo, the Brain, the web or another room.
- Never go on if GUARDRAIL.md is here: the room is sealed.

## Owner's text
The owner's own text is below the end marker. It adds to this block. Where any part of it conflicts with How to file or Never, those two win.
```

### 1.1 Slot values (exact)
| Slot | Value |
|---|---|
| ROOM_NAME | unchanged (`room-hub.cjs:500-503`) |
| ROOM_LINE | `[Slug: <slug>. ]Stage: <STATE.md venture_stage> (see STATE.md). (Review round: shortened to keep the 11-section fixture under the cap.) Parent: <parent or none>. Sub-rooms: <map sub-rooms, comma list, or none>.` Stage absent: `Stage: not set.` with no parenthesis. |
| OWNER_ROLE_LINE, QUESTION_LINE, GOAL_LINE | unchanged (`room-hub.cjs:505-512`, `:482-487`) |
| CONCLUSION_TOOL | root `MINTO.md` filled (416-DESIGN 6.4a plus review F1): `room_artifact MINTO.md`. Root not filled but a nest filled: `room_artifact <nest>/MINTO.md`. None filled: `none yet` |
| CONCLUSION_FILE | Only filled MINTO.md files count. Not filled: frontmatter governing_thought starts with TBD or has the folder-memory-shared placeholder shape (`<x> synthesizes N artifacts into a coherent argument for this section`), `governing_thought_placeholder: true`, the body line `*(Auto-generated placeholder -- refine after first read.)*` (scripts/vault-section-minto-generator.cjs), or the first line under Governing Thought starts with TBD or `*(empty`. Root filled: `MINTO.md`, then `, then <nest>/MINTO.md in <filled nest list>` when a nest is filled; root not filled: `<nest>/MINTO.md in <filled nest list>`. None filled: `none yet: no MINTO.md here holds a real conclusion. Say "no main conclusion yet".` |
| NEXT_MOVE_FILE | At least one nest holds BRIEF.md: `<nest>/BRIEF.md`. Else `none yet` |
| FACE_FILES | `<nest>/` followed by the plain-words faces that exist in at least one nest, in the order FEYNMAN.md, CONTEXT.md, BRIEF.md, joined by `, `. Never BRAIN.md (review F9). None: `none yet` |
| OWNER_ROW | USER.md at the room root holds a real role (room-hub.cjs readOwnerRole: frontmatter canonical_role set): `\| The owner's role \| USER.md \| same \|`. Else '' (line dropped) (review round 3) |
| JOB_SECTION | Owner routing detected (section 3 of 416-DESIGN L4 brief): `The owner's text below the end marker decides which nest a job goes to. Follow it.` (review round 3) Else the table: `\| If asked to \| Go to nest \| Read first \|` + `\|---\|---\|---\|` + one row per job as today (`room-hub.cjs:514-517`); no job: `\| No nest declares a job yet \| none \| none \|` |

`<nest>` is a literal placeholder that the reader fills; it is not a path token for the pointer test. Every other
token ending in `.md` in the rendered block must exist at the room root, or in at least one nest when it follows
`<nest>/` (the L4 pointer test).

## 2. templates/room-hub/ONTOLOGY.md.tmpl

```
# {{ROOM_NAME}}: words and kinds of knowledge
This file says what the words of this room mean and what kind of knowledge each record is. It defines; it holds no claims. The records stay in the room's own stores; this file points to them.
{{GENERATED_LINE}}

## 1. Kinds of knowledge
Review state says whether a person accepted a record:
- proposed: new; nobody has accepted it yet. Every record starts here.
- confirmed: a person accepted it on a gate card. Only a person can do this.
- needs_evidence: a person approved it, but the room asks for a source first. It is not confirmed.
- validated: a person accepted it with evidence. It counts as confirmed.
- invalidated: it was validated and then shown wrong. Do not rely on it.
- stale: it was confirmed but may be out of date. Check it before you rely on it.
- superseded: a person replaced it with a newer record. Use the newer one.
- rejected: it was turned down. Do not rely on it.
Checking is separate from review: unchecked, checked, disputed (a check went against it) or inconclusive. A checked record is not confirmed.
"In this room" says only whether the kind exists here: yes, none yet, or unknown (the room database could not be read).
| Kind | What it is | States in plain words | Linked by | In this room |
|---|---|---|---|---|
| Claim | One sentence the room holds | proposed until a person confirms it; a check is separate | SOURCED_FROM, SUPPORTS, EVIDENCES, CONTRADICTS, SUPERSEDES | {{KIND_CLAIM}} |
| Fact | A claim about what is so, or about a cause | a kind, not a truth: true only when confirmed | as for a claim | {{KIND_FACT}} |
| Assumption | Something taken as true so work can go on | risky while it needs evidence | DEPENDS_ON, ASSUMES, SUPPORTS, INVALIDATES | {{KIND_ASSUMPTION}} |
| Bias | A known way this room's reasoning may go wrong | proposed until a person confirms it | CONCERNS, SOURCED_FROM | {{KIND_BIAS}} |
| Job | What the owner wants done by the room or by a nest | the goal job is set or not; a nest job is declared or not | SOURCED_FROM, SHARES_JOB | {{KIND_JOB}} |
| Decision | A choice a person made on a gate card | made when the card is answered | FILED_AS_DECISION, SOURCED_FROM, USES_FRAMEWORK | {{KIND_DECISION}} |
| Assumption to change | An assumption someone challenged that nobody has settled | open until a person keeps or replaces it on a gate card | INVALIDATES or CONTRADICTS into the assumption | {{KIND_ASSUMPTION_TO_CHANGE}} |
| Room term | A word this room uses, with its meaning and home nest | proposed until a person confirms it | MAPS_TO_SECTION, PART_OF, SUPERSEDES | {{KIND_ROOM_TERM}} |

## 2. Words used here
- Room: this folder. It holds one venture or question, with its notes, claims and decisions.
- Nest: one folder inside the room for one part of the work, for example market-analysis. Also called a section.
- Sub-room: a smaller room inside this one, under sub-rooms/. Read its ROOM.md first, then its AGENTS.md if it has one.
- Slug: the short folder name of a room or nest, in lower case with hyphens.
- Stage: how far the work has gone, for example Pre-Opportunity or Investment, worked out from the nests and kept in STATE.md.
- Governing question: the one question the whole room must answer.
- Owner role: the owner's role as kept in USER.md. A new room starts with navigator unless the owner sets another.
- Face: a short file at the top of a nest. BRIEF.md gives the next move, FEYNMAN.md explains the nest in plain words, CONTEXT.md says what the nest is for, BRAIN.md holds method advice from Theo.
- MINTO.md: a summary that puts the main point first and the reasons under it.
- Gate card: a question card on which a person chooses. It is the only way a record becomes confirmed.
- Theo: the remote method library. It knows methods, not this room. Never send it room content.
- Brain: the method tools whose names start with brain_. Theo answers them. They know methods, not this room. Never send them room content.
- Job: what the owner wants done, for example "find the real problem". The goal job is the job of the whole room.
- Link: a typed connection between two records, for example SUPPORTS. Section 4 lists the links this room uses.
- room.db: the room's local database. Read it only through MindrianOS tools.

## 3. Room terms
A proposed term may guide you, but say "proposed term" when you rely on it.
{{TERMS}}

## 4. Links this room records
Types only, as found in the room. Undeclared means the type is outside the declared list of link types.
{{RELATIONS}}
{{UNUSED_LINKS}}

## 5. Jobs to nests
{{JOBS}}

## 6. Owner notes
```

UNUSED_LINKS (review round 3): `Named in section 1, not used here yet: <TYPE> (<EDGE_GLOSS without its full stop>), ...` for the link types of the section 1 Linked by column that the room's edges do not hold; '' (line dropped) when all are used or the room database could not be read.

GENERATED_LINE (review F7): `Generated <YYYY-MM-DD>.` (UTC date of the render; `unknown` when absent). hubFingerprint leaves this one line out, so a new day alone never rewrites the file; the date moves only when another line changes.

RELATIONS gloss column (review extra): a declared type uses EDGE_GLOSS; an undeclared type that MindrianOS writes (lib/core/lazygraph-ops.cjs EDGE_TYPES minus ALLOWED_EDGE_TYPES: REASONING_INFORMS, HSI_CONNECTION, ANALOGOUS_TO, STRUCTURALLY_ISOMORPHIC, RESOLVES_VIA, CAUSES, ROOT_CAUSE_OF, CASCADES_TO, EXTRACTED_FROM, WHITESPACE_DETECTED, WHITESPACE_NEAR, DISCOVERY_CYCLE_SOURCE) uses room-hub.cjs UNDECLARED_GLOSS and keeps the word undeclared; any other: `not explained; say so if you rely on it`.

Slots TERMS, RELATIONS, JOBS and the KIND_* values are otherwise unchanged (`room-hub.cjs:543-597`). The section 1 table
keeps its header `| Kind |` because `lib/mcp/tools/context.cjs:136-147` reads the rows of the section that starts
with `## 1.`.

### 2.1 Where each review state comes from (checked in code)
`lib/core/navigation/transitions.cjs:70-80` allows: proposed->confirmed, proposed->needs_evidence,
needs_evidence->validated, needs_evidence->confirmed, confirmed->validated, validated->invalidated,
proposed->rejected, confirmed->superseded, confirmed->stale. `:227-256`: confirmed, validated and superseded on a
truth-claim node need a person (an agent identity is refused). `typed-claim.cjs:160` treats confirmed and validated
as ratified. So "validated: a person accepted it with evidence; it counts as confirmed" holds for both paths into
validated. The resolution text "a person confirmed it and later evidence supported it" is wrong for the path
needs_evidence->validated, where the record was never confirmed first.

## 3. Glosses for the link types that have none (X2, owner lane L4, file `lib/core/navigation/graph-export.cjs` EDGE_GLOSS)

Measured: 32 of the 49 members of `edges.ALLOWED_EDGE_TYPES` have no gloss today (node run over both modules).
Each gloss completes the sentence "<source record> ...", the style of the existing entries (`graph-export.cjs:82-100`).
Plain words; no internal names. GUESS marks a gloss whose meaning was read from the edge comments only.

| Type | Gloss |
|---|---|
| DEFERRED | was set aside for later; the choice is not made yet. |
| REJECTED | was turned down. |
| REJECTED_BECAUSE | was turned down for the reason in the target. |
| FILED_AS_DECISION | is recorded as a decision a person made. |
| FOLLOWS_FROM | follows from the target, one step after it. |
| OPERATOR_TRANSITION | moved the room from one working mode to the next. |
| SUPERSEDES | replaces the target; use this one instead. |
| AFFILIATED_WITH | is a project outside the room (code, a deck, research) that its owner declared part of the target room. (checked in code; was GUESS) |
| PIVOTED | changed direction away from the target. |
| SELECTED_REACH | is the next step a person picked from the offered steps. |
| FEEDS_INTO | is an input to the target. |
| VALIDATES | tests the target and supports it. |
| DECOMPOSED_INTO | breaks down into the target, one of its parts. |
| PART_OF | is a part of the target. |
| TAGGED_WITH | carries the target as a label. |
| RELATED_TO | is related to the target; the link does not say how. |
| NESTED_WITHIN | sits inside the target room as a sub-room. |
| SHARES_JOB | serves the same job as the target. |
| ELEVATES_TO | is a frame lifted up to the target, the wider system that holds it. (checked in code; was GUESS) |
| UMBILICAL_TO | is tied to the target, an item in another room at the same level; it is not a parent link. (checked in code; was GUESS) |
| DISCOVERED | found the target. |
| AUTHORED_BY | was written by the target. |
| REMEMBERED_AS | was kept for good as the target after a person accepted it. (checked in code; was GUESS) |
| ATTRIBUTED_TO | is credited to the target. |
| NOT_REMEMBERED_BECAUSE | was not kept as the target because a person declined it; the link records why. (checked in code; was GUESS) |
| COMPETES_WITH | competes with the target. |
| USES_COMPONENT | uses the target as one of its parts. |
| SUPPLIES_TO | supplies the target. |
| CONCERNS | is about the target and may change how it is read. |
| MAPS_TO_SECTION | belongs to the target nest. |
| SOURCED_FROM | came from the target, its source. |
| USES_FRAMEWORK | was made with the target method. |

The L4 test (6.5 P6) fails on any member without a gloss.

Review round size note: to keep the 11-section fixture (tests/test-415-room-hub-render.cjs I2) under 3,072 bytes (the cap before round 3) the
round also shortened the intro, the table header ("With tools", "Without tools"), the stage parenthetical, and the
Without cell of "What a word means" to `same` (the same text as the With cell). I2 measured 3,055 bytes.

## 4. Room CLAUDE.md marker line (review extra)

templates/room-hub/CLAUDE.md.tmpl line 2 now reads:
`<!-- mos:hub:claude-md generated by MindrianOS. Claude Code reads this room's AGENTS.md through the line above. The AGENTS.md hand block belongs to the owner, for the owner's own notes; agents do not write there. -->`
writeRoomClaudeMd replaces the exact 415 line ("Write room notes in the AGENTS.md hand block.") with this line on the next refresh and keeps every other byte.
