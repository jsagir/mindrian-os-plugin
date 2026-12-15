# Stage 8 Intermediate Zoom Out: 412-DESIGN.md r4

Verdict: REVISE. 0 Blockers, 3 Majors, 6 Nits. Simple core kept; minting in callTool made the design simpler.

- M1: theo-scope-log.cjs breaks the suggest_next "no write of any kind" fence (sensors.cjs:538) for events the doctor can read live (class-m-brain-smoke.cjs:250-256) or already catches (D-04 drift WARN).
- M2: the words leg is shown to the model while always off: every stated need gets a refused call and four refusal points.
- M3: L2 changed locked ruling OR-412-3 by CTO call; it must go to the owner.
- Nits: job_key_with_shape is a speculative switch; the channel bit is checked three times; nest_from_caller adds no assurance; retry re-check tiny window; exact schemas change unscoped behaviour now (needs an alias-output test); pseudocode is plan-level.

## Resolution (jsagi-04)
- M1: FIXED. Drop theo-scope-log.cjs, rule 9, the hitl_why change, JOBK-33, JOBK-34, L7. The doctor runs the destination check live through the class-m theo_health read. Fence 5 stays literally true.
- M2: FIXED. The shim schema field need_text and the SKILL.md rule ship only in the activation commit for words_leg. One refusal point (guard 0d) while off. Guard, ask() path and seam tests stay.
- M3: SENT TO OWNER. Owner answer 2026-12-15: "Fix Theo too". The Theo lane makes find_bottlenecks and find_whitespace use the question, and makes persona_card work without a person's name. These three stay in the words leg (off until counsel), and the plugin wires them through the same guard path.
- N1: FIXED. Drop job_key_with_shape; fixed rule "never both; drop the shape; record shape_dropped"; the bit comes with the counsel answer.
- N2, N3: FIXED. The picker only picks; the channel check lives in callTool and guard 1e; drop nest_from_caller and keep wire === true plus the callTool front check.
- N4: kept (cheap), noted.
- N5: FIXED. JOBK-35 gains a leg proving no plugin alias output is off-enum.
- N6: FIXED. The design keeps the list of checks and the one relaxation; the order goes to the plan.
