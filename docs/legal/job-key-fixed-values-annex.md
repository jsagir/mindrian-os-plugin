# Fixed-Values Annex (Canon Appendix D, entry 45: the job-key route)

Status: DRAFT for counsel signature. The route is not in force. The local job matcher (`MINDRIAN_INTENT_MATCH`) is off by default and sends nothing today.

This annex lists every value that may be sent on the route. Any change to this list needs a code change, a test change and a new legal signature.

## Scope: three fields now, two pending

The route is approved for five fixed fields. This annex lists the values of the three fields whose lists are settled. The other two stay out of every payload until their lists are approved and added to this annex by amendment:

- `phase_id`: not sent. List not yet approved.
- `framework_id`: not sent. List not yet approved.

## 1. Permitted `job_id` values (20 exact values)

audit-room, build, compare-options, connect-domains, decide-pursue, explore, file-meeting, find-bottleneck, find-problem, navigate, plan-execution, prepare-pitch, surface-contradiction, temporal-correction, understand-market, validate-idea, design-solution, model-business, model-finances, protect-assets

## 2. Permitted `problem_type` values (4 canonical values; omitted when unknown)

Undefined, Ill-Defined, Well-Defined, Wicked

## 3. Permitted `cynefin_domain` values (5 values; omitted when unknown; `disorder` only on an explicit classification)

clear, complicated, complex, chaotic, disorder

## Never sent

Free text, reason words, sentences, room text, summaries, names, figures, document titles, identifiers of a room, person or venture, evidence ratings, numeric Cynefin ratings, and any field not listed above.

## Where this is enforced

- Builder: `lib/core/intent/job-key-payload.cjs`. It copies no input key and sends nothing when the job id is not on the list.
- Tests: `tests/test-job-key-payload.cjs` pins the builder to this annex (arm K9 compares this file with the code).

Counsel: ______________________   Date: ____________   Signature: ______________________
