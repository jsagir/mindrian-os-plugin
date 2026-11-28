# Design review and verification criteria

These are review findings and acceptance cases. Execution and publication results belong to the verifying run.

| Finding | Required behavior and evidence |
| --- | --- |
| A session can carry both an approved goal and a manually set or inferred current job. | Use conflicting IDs in a fixture. The approved goal wins and each fallback identifies its source. |
| A selector recommendation may come from a different room, session or goal. | Exercise each mismatch separately, stale timestamps, missing fields and legacy records. Only a fresh, matching version 2 selector record enables the scoped action. Other states use the generic route. |
| An action label may imply a command has already run. | Press the action and inspect the editable composer. Confirm the mod did not submit, execute a method, launch a reviewer or alter room state. |
| A passive pane can take keyboard focus; a focused pane can hide its return path. | Verify normal typing immediately after startup. Explicitly open details, navigate with the host controls, return to the overview and continue editing. |
| An enlarged avatar can push the user's goal or a necessary control offscreen. | Exercise wide, narrow, short and plain layouts. Check that expansion, return and linear text reachability survive. Confirm an asset failure falls back to words. |
| Opening Theo could imply a real call, certainty of delivery or completed optimization. | Count calls before and after disclosure. Inspect answered, uncertain, denied and missing-tool states. Preserve the words opt-out and show only recorded results. |
| Source can pass while the installed plugin still uses an older build. | Check the source hash, exercise the installed module, compare the packlist with the shipped manifest and verify ancestry on the actual next-cut candidate. |

The local beta.97 tag predates the work. Recording a descendant in Unreleased reserves its intended place in the workflow. The eventual tag, published package and installed version each require their own evidence.
