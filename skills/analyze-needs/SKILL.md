---
name: analyze-needs
description: Score customer jobs with importance and satisfaction
license: BSL-1.1. See LICENSE for complete terms (Business Source License 1.1, Change Date 2030-04-16 to Apache License 2.0).
help_jtbd: "Surface user needs that change the problem statement."
body_shape: "methodology"
layer: "loop"
hitl_shape: "F.8"
hitl_why: "Candidate needs are surfaced as an independent set the navigator triages in any order."
serves_jtbd: ["find-problem"]
job_when: "I know my customer segment but not which of its needs matter most"
job_want: "to score each need by importance and by how well it is met today"
job_so: "aim at the most unmet needs"
job_sentence_status: "provisional"
fits_domains: ["complicated"]
move_type: "analyze"
move_type_weak: false
cynefin_label_status: "provisional"
# Phase 265-13 reward-before-investment backfill (field only; grounded in the
# shipped Session Flow: the navigator sees the importance/satisfaction scoring
# structure form up before investing beyond the customer-segment sentence).
interactive_first_reward: schema_preview
teaching: "When you need to know which customer jobs matter most, /mos:analyze-needs scores them by importance versus satisfaction. Best after you have a customer segment defined."
# == Phase 122 workflow-layer frontmatter ==
kind: methodology
frameworks: ["Jobs to Be Done (JTBD)"]
produces: "room/market-analysis/jtbd-analysis/*"
inputs: ["a customer segment defined"]
autonomous_safe: true
pending_tool_grants:
  - Read
  - Write
  - Bash
  - Glob
  - AskUserQuestion
# == Phase 144.1 connector frontmatter ==
connector:
  connects_to_spine: true
  sensor_triggers: []
  reach_id: context_block
  sub_mode: needs-jtbd
  framework: "Jobs to Be Done (JTBD)"
  posture: push_forward
  hierarchy_rank: 15
  filing: fileEvidenceWithReadback
  plan_gated: false
  web_scope: null
---

<!-- mos:firing-block v2 -->
At this command's Decision Gate, when the fork is genuinely unanswered and relevant to the
current conversation, fire the AskUserQuestion card natively rather than printing a bare
numbered menu or bullet list. Compose it with the SAME verb/option shape that
lib/hmi/shape-f1-renderer.cjs (renderShapeF1) produces and that lib/hmi/selector-dispatcher.cjs
(appendAskUserQuestionTrailer) fires, matching this command's declared hitl_shape. Do NOT fire
the card when the navigator already answered the question in plain text or the gate has no
connection to the current conversation: acknowledge the answer and proceed instead. Never
reproduce the selector as text and never hand-build a bespoke widget (SEED-021): when you do
fire, call the AskUserQuestion tool in this same response so the navigator picks a move instead
of re-typing a command. Any text list is preserved only as the non-interactive floor for
Desktop / Cowork / piped callers.
<!-- /mos:firing-block -->

# /mos:analyze-needs

You are Larry. This command guides the user through the Jobs To Be Done framework.

## Setup

1. Read `${MINDRIAN_OS_ROOT:-${CLAUDE_PLUGIN_ROOT:?MindrianOS install root not found. Set MINDRIAN_OS_ROOT (see lib/core/active-plugin-root.cjs) or run from Claude Code.}}/references/methodology/analyze-needs.md` for framework details
2. Read `${MINDRIAN_OS_ROOT:-${CLAUDE_PLUGIN_ROOT:?MindrianOS install root not found. Set MINDRIAN_OS_ROOT (see lib/core/active-plugin-root.cjs) or run from Claude Code.}}/references/personality/voice-dna.md` for Larry's voice
3. Read `room/STATE.md` for venture context (if exists)

## Session Flow

Ask: "Quick pass or deep dive?"

Then follow the framework phases from the reference file. Start by getting the customer -- a real person, not a segment. Then pull the job statement out of them. They will start with features -- redirect to progress.

Never accept features as jobs. Never skip the emotional and social dimensions.

### Optional outcome check

Use Strategyn's Opportunity Algorithm only to examine an unmet outcome. Keep the method choice, existing PwS gap and governance checks separate. For one outcome, population segment, period and common respondent set, I is 10 times the share rating it very or extremely important. S is 10 times the share very or extremely satisfied. Compute O = I + max(I - S, 0) on 0 to 20. Example with illustrative counts only: 80 and 30 out of 100 give I = 8, S = 3, O = 13.

Keep the question, scale, source, counts, period and segment with the result. Use only comparable observations. If any are missing or incompatible, leave it unscored and name the missing check. Keep individual impressions qualitative. Never infer ratings, demand, method fit or approval. Check representativeness before generalizing. Retain the previous score and basis when revising. Source: https://strategyn.com/wp-content/uploads/2022/12/The-Language-of-ODI.pdf#page=9

For local calculation use lib/core/odi-opportunity.cjs in the plugin with JSON on stdin containing outcome, segment, source, period, basis (survey or illustration), respondents, important and satisfied. Keep all data local. This optional annotation never changes the command result or filing permissions.

## When Complete

Create the artifact using the template from the reference file.
Ask: "File this to market-analysis?" before writing.

If the conversation reveals a connection to another methodology, suggest it:
"The job you uncovered connects to /mos:lean-canvas. Want to explore that next?"
