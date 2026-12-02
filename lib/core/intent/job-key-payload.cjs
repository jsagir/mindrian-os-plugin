'use strict';

/*
 * The one builder of what the job matcher may hand to a Theo route (Canon Appendix D entry 45, counsel-approved
 * with conditions 2026-12-02, ACTIVATION PENDING: nothing sends this payload yet and MINDRIAN_INTENT_MATCH stays off).
 *
 * A payload carries only these fixed values and nothing else:
 *   job_id          exactly one of the 20 closed job ids
 *   problem_type    exactly one of Undefined, Ill-Defined, Well-Defined, Wicked (omitted when unknown)
 *   cynefin_domain  exactly one of clear, complicated, complex, chaotic, disorder (omitted when unknown;
 *                   disorder only on an explicit classification)
 * phase_id and framework_id belong to the same route but need the enumerated lists of its schema, which this
 * repository does not hold. They are never sent until those lists are added here (fail closed, not invented).
 *
 * Never in a payload: free text, a reason word, a sentence, room text, a name, a figure, an identifier of a room,
 * person or venture, an evidence rating, any extra field. The builder copies no key from its input; it writes the
 * three fixed keys from checked enum values only. No Brain call is made here.
 */

// The 20 closed job ids of entry 45. tests/test-job-key-payload.cjs pins this list to data/job-vocabulary.json.
const JOB_IDS = Object.freeze([
  'audit-room', 'build', 'compare-options', 'connect-domains', 'decide-pursue', 'design-solution', 'explore',
  'file-meeting', 'find-bottleneck', 'find-problem', 'model-business', 'model-finances', 'navigate',
  'plan-execution', 'prepare-pitch', 'protect-assets', 'surface-contradiction', 'temporal-correction',
  'understand-market', 'validate-idea',
]);
const PROBLEM_TYPES = Object.freeze(['Undefined', 'Ill-Defined', 'Well-Defined', 'Wicked']);
const CYNEFIN_DOMAINS = Object.freeze(['clear', 'complicated', 'complex', 'chaotic', 'disorder']);
const PAYLOAD_KEYS = Object.freeze(['job_id', 'problem_type', 'cynefin_domain']);
const NOT_SENT_UNTIL_SCHEMA = Object.freeze(['phase_id', 'framework_id']);

/**
 * buildJobKeyPayload({ job_id, problem_type, cynefin_domain, cynefin_explicit }) -> payload | null
 * null means: send no Brain call (fail closed). An unknown problem_type or cynefin_domain is omitted, never guessed.
 */
function buildJobKeyPayload(input) {
  if (!input || typeof input !== 'object') return null;
  if (typeof input.job_id !== 'string' || !JOB_IDS.includes(input.job_id)) return null;
  const payload = { job_id: input.job_id };
  if (typeof input.problem_type === 'string' && PROBLEM_TYPES.includes(input.problem_type)) {
    payload.problem_type = input.problem_type;
  }
  if (typeof input.cynefin_domain === 'string' && CYNEFIN_DOMAINS.includes(input.cynefin_domain)) {
    if (input.cynefin_domain !== 'disorder' || input.cynefin_explicit === true) payload.cynefin_domain = input.cynefin_domain;
  }
  return Object.freeze(payload);
}

/**
 * jobKeyFromMatch(match, known) -> payload | null. Takes the result of matchJobs() and uses only its first job id.
 * It never reads match.reason_tokens, so a reason word cannot reach a payload. known carries problem_type and
 * cynefin_domain from the navigator's own gate answers, never from room text.
 */
function jobKeyFromMatch(match, known) {
  const ids = match && Array.isArray(match.ids) ? match.ids : [];
  if (!ids.length) return null;
  const k = known && typeof known === 'object' ? known : {};
  return buildJobKeyPayload({
    job_id: ids[0],
    problem_type: k.problem_type,
    cynefin_domain: k.cynefin_domain,
    cynefin_explicit: k.cynefin_explicit === true,
  });
}

module.exports = {
  buildJobKeyPayload, jobKeyFromMatch,
  JOB_IDS, PROBLEM_TYPES, CYNEFIN_DOMAINS, PAYLOAD_KEYS, NOT_SENT_UNTIL_SCHEMA,
};
