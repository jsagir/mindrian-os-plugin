---
spike: 011
design: "367-DESIGN.md r7 section 6, Spike S0"
plan: 367-02
verdict: fires
tool_use_id_field: tool_use_id
answers_path: tool_response.answers
other_shape: "tool_response.answers[<question text>] = <typed text, verbatim, untrimmed>"
cancelled_fires: false
cancelled_answers_empty: not_applicable
gate_header_verbatim: true
gate_labels_verbatim: false
session_id_equal: true
captured_at: 2026-11-27T08:41:53Z
host: "linux 6.18.33.2-microsoft-standard-WSL2; Claude Code 2.1.332"
---

# 367 S0 result: what Claude Code sends to PostToolUse for AskUserQuestion

The owner ran the kit of spike 011 in the scratch project on 2026-11-27. Five capture files exist in
`~/.mindrian/spike-367-s0/captures/`: 3 AskUserQuestion, 1 gate_render, 1 mcp-env file. The session
transcript shows a 4th AskUserQuestion use (the cancelled card) that made no capture file.

## Answers

| Q | Answer | Evidence (key path, example) |
|---|---|---|
| a | PROVEN: PostToolUse fires for an answered card and for an Other answer. It does NOT fire for a card cancelled with Esc. | 3 captures with `hook_event_name: "PostToolUse"`, `tool_name: "AskUserQuestion"`. The cancelled use `toolu_01Frjh...` has a tool_result with `is_error: true` ("The user doesn't want to proceed with this tool use") and no capture file. |
| b | PROVEN: top-level `tool_use_id`. | `tool_use_id: "toolu_01JGA2CG..."`; it equals the transcript tool_use id. |
| c | PROVEN: top-level `cwd`, equal to the project folder. | `cwd: "__HOME__/.mindrian/spike-367-s0/project"` and `process_cwd` of the hook is the same. |
| d | PROVEN: top-level `session_id`. | `session_id: "954c...cf"` (redacted). |
| e | PROVEN: `tool_response = {questions, answers, annotations}`; `tool_input` carries the same three keys. `answers` maps the full question text to the chosen label. For Other, the value is the typed text, not trimmed. `annotations` is `{}` when the owner adds no note. | Pick: `answers["Which option ...: Alpha or Beta?"] = "Alpha"`. Other: `answers[...] = "free text "` (trailing space kept). |
| f | Header PROVEN verbatim; labels PROVEN NOT verbatim. | gate_render `tool_input.header = "S0 three"` and card `questions[0].header = "S0 three"`: equal. Gate labels `["Epsilon","Zeta"]`; card labels `["Epsilon (Recommended)","Zeta"]`: the model added ` (Recommended)` to the recommended option. The card question text is model-written and does not come from the gate. |
| g | PROVEN equal. | hook stdin `session_id` = `env_session_id` of `mcp-env-4166048.json` (`954c...cf`). |

Other keys seen at the top level: `transcript_path`, `scratchpad_dir`, `prompt_id`,
`permission_mode`, `agent_type`, `effort`, `duration_ms`; the gate_render capture adds `mcp_server`
and its `tool_response` is a JSON string, not an object.

## Consequences for the build

1. Plan 367-04 (card hook): read `tool_use_id`, `cwd`, `session_id` and `tool_response.answers` at
   these exact paths. A missing capture is the cancel case: there is no record to skip, so the
   cancel/deny/error leg of design section 6 holds by construction on this host.
2. Plan 367-04: an answer value that matches no option label is a free-text (Other) answer. Keep it
   untrimmed in the record; classify it as `other`.
3. Plan 367-08 (gate skip): the header matches verbatim, so the header half of the skip rule holds.
   The labels do NOT match verbatim. Before label comparison, remove one trailing
   ` (Recommended)` from each card label. Never match on the question text. Add the fixture
   `tests/fixtures/367/posttooluse-askuserquestion-gate.json` as the test case.
4. session_id_equal is true, so the card hook can use the session binding of the MCP server.
5. Not observed: the owner's run left the scratch session unbound to a room (a later gate_answer
   answered `no_bound_room`). This does not change any S0 answer; the hook does not need a bound
   room to capture stdin.
6. One host only (WSL2 Linux, Claude Code 2.1.332). Desktop and Cowork have no hooks; spike S1
   covers those surfaces.

## Fixtures

`tests/fixtures/367/`: `posttooluse-askuserquestion-answered.json`, `-other.json`, `-gate.json`,
`posttooluse-gate-render.json`, and `-cancelled.json` (`{"fired": false}`). Home paths, the user
name, session ids, tool use ids, the gate id, the prompt id and the card text are replaced. Every
key and nesting level is kept.

The folder `~/.mindrian/spike-367-s0/` holds live card text. Nothing in it was deleted; the owner may
delete it.
