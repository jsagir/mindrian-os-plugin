---
phase: 367
plan: 02
status: complete
completed: 2026-11-27
---

# 367-02 summary: spike S0 (PostToolUse stdin for AskUserQuestion)

STATUS: complete. Verdict `fires`.

CHANGED: 367-S0-RESULT.md (verdict and the seven S0 answers with key paths); five sanitized
fixtures under tests/fixtures/367/; spike 011 README status closed; spike 011 results.json.

VERIFIED: the plan verify command passes (verdict line, every fixture parses, no home path, no user
name). The cancelled card was checked against the session transcript (tool_result is_error, no
capture).

FINDINGS FOR LATER PLANS: 367-04 reads tool_use_id, cwd, session_id and tool_response.answers; a
value that matches no label is Other. 367-08 must remove a trailing " (Recommended)" from card
labels before the label comparison; the header matches verbatim. session_id_equal is true.

UNVERIFIED: other hosts (Desktop and Cowork have no hooks; spike S1 covers them).

RISKS: ~/.mindrian/spike-367-s0/ holds live card text; the owner may delete it.

NEXT: spike S1 (plan 367-07) owner legs, then plan 367-04.
