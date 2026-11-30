'use strict';

const { finding, nonEmptyString, isPlainObject } = require('./schema.cjs');
const { gapState } = require('./sequencer.cjs');
const { isValidEvidenceRecord } = require('./custody.cjs');

function list(value) { return Array.isArray(value) ? value : []; }
function object(value) { return isPlainObject(value) ? value : {}; }
function text(value) { return nonEmptyString(value); }

function hasEvidence(item) {
  if (!item || typeof item !== 'object') return false;
  return text(item.evidence_ref) || text(item.source_ref) || text(item.source)
    || text(item.url) || text(item.citation) || list(item.evidence_refs).length > 0;
}

function result(findings, needs) {
  return { findings: findings || [], needs: needs || [] };
}

function requireField(findings, value, code, path, message) {
  if (!text(value)) findings.push(finding(code, path, message));
}

function requireSemanticReview(findings, artifact, controlIds) {
  const review = object(artifact.semantic_review);
  if (!text(review.reviewer) || !/^\d{4}-\d{2}-\d{2}$/.test(String(review.date || ''))
    || !Array.isArray(review.control_results)) {
    findings.push(finding('SEMANTIC_REVIEW_REQUIRED', '$.semantic_review', 'A dated semantic review with a named reviewer and structured control results is required.'));
    return;
  }
  const seen = new Set();
  review.control_results.forEach(function (control) {
    if (!isPlainObject(control) || !text(control.control_id)
      || !['pass', 'fail'].includes(control.status) || !text(control.rationale)
      || seen.has(control.control_id)) {
      findings.push(finding('SEMANTIC_REVIEW_INVALID', '$.semantic_review.control_results', 'Semantic control results require unique IDs, pass or fail status, and a concrete rationale.'));
      return;
    }
    seen.add(control.control_id);
  });
  controlIds.forEach(function (controlId) {
    const control = review.control_results.find(function (item) { return item && item.control_id === controlId; });
    if (!control || control.status !== 'pass' || !text(control.rationale)) {
      findings.push(finding('SEMANTIC_CONTROL_NOT_PASSED', '$.semantic_review.control_results', 'The named semantic control requires status pass and a concrete rationale.'));
    }
  });
}

function bono(artifact) {
  const findings = [];
  const needs = [];
  const hypotheses = list(artifact.hypotheses).length > 0
    ? list(artifact.hypotheses)
    : (text(artifact.hypothesis) ? [artifact.hypothesis] : []);
  if (hypotheses.length !== 1) {
    findings.push(finding('ONE_HYPOTHESIS_REQUIRED', '$.hypothesis', 'PWS BONO tests exactly one scoped, falsifiable hypothesis.'));
  }
  const hats = object(artifact.hats);
  const names = ['white', 'red', 'black', 'yellow', 'green', 'blue'];
  names.forEach(function (name) {
    const entries = list(hats[name]);
    if (entries.length === 0 && !text(hats[name])) {
      findings.push(finding('HAT_REQUIRED', '$.hats.' + name, 'Each PWS BONO hat must be represented.'));
      return;
    }
    if (entries.length > 0) {
      entries.forEach(function (entry, index) {
        const traceable = entry && typeof entry === 'object'
          && (text(entry.claim_id) || text(entry.trace_ref) || text(entry.hypothesis_ref) || hasEvidence(entry));
        if (!traceable) findings.push(finding('HAT_TRACE_REQUIRED', '$.hats.' + name + '[' + index + ']', 'Every hat result must trace to the hypothesis, a claim, or evidence.'));
      });
    } else {
      findings.push(finding('HAT_TRACE_REQUIRED', '$.hats.' + name, 'String-only hat results are not traceable.'));
    }
  });
  list(hats.white).forEach(function (entry, index) {
    if (!(hasEvidence(entry) || (entry && entry.retracted === true))) {
      findings.push(finding('WHITE_SOURCE_OR_RETRACTION_REQUIRED', '$.hats.white[' + index + ']', 'White-hat facts require a source or an explicit retraction.'));
    }
  });
  const allowed = ['supported', 'rejected', 'refined', 'undecided'];
  if (!allowed.includes(artifact.verdict)) {
    findings.push(finding('VERDICT_INVALID', '$.verdict', 'PWS BONO verdict must be supported, rejected, refined, or undecided.'));
  }
  if (artifact.verdict === 'refined' && !text(artifact.refined_hypothesis)) {
    findings.push(finding('REFINED_HYPOTHESIS_REQUIRED', '$.refined_hypothesis', 'A refined verdict must return the sharper hypothesis.'));
  }
  if (artifact.verdict === 'undecided' && !text(artifact.named_unknown) && list(artifact.unknowns).length === 0) {
    findings.push(finding('NAMED_UNKNOWN_REQUIRED', '$.named_unknown', 'An undecided verdict must name the precise unknown.'));
  }
  if (list(artifact.claims).length < 3 || list(artifact.claims).length > 5) {
    findings.push(finding('CLAIM_COUNT_OUT_OF_RANGE', '$.claims', 'The final PWS BONO result must contain three to five claims.'));
  }
  if (!text(artifact.world_test_assumption)) {
    findings.push(finding('WORLD_TEST_ASSUMPTION_REQUIRED', '$.world_test_assumption', 'Name one assumption that can be tested in the world.'));
  }
  return result(findings, needs);
}

function knownsUnknowns(artifact) {
  const findings = [];
  const variant = String(artifact.variant || '').trim().toLowerCase();
  if (variant.includes('johari')) {
    findings.push(finding('VARIANT_MISMATCH', '$.variant', 'Johari self/others axes are not the PWS four-knowledge-state matrix.'));
    return result(findings, []);
  }
  if (!['pws', 'pws-four-knowledge-states', 'knowns-and-unknowns'].includes(variant)) {
    findings.push(finding('VARIANT_REQUIRED', '$.variant', 'Declare the PWS four-knowledge-state variant explicitly.'));
  }
  const quadrants = object(artifact.quadrants);
  const names = ['known_knowns', 'known_unknowns', 'unknown_unknowns', 'unknown_knowns'];
  names.forEach(function (name) {
    if (list(quadrants[name]).length === 0) {
      findings.push(finding('QUADRANT_REQUIRED', '$.quadrants.' + name, 'Populate each knowledge state with at least one item.'));
    }
  });
  list(quadrants.known_knowns).forEach(function (item, index) {
    if (!hasEvidence(item)) findings.push(finding('KNOWN_REQUIRES_EVIDENCE', '$.quadrants.known_knowns[' + index + ']', 'A known known must be verified with evidence.'));
  });
  list(quadrants.unknown_knowns).forEach(function (item, index) {
    if (!item || typeof item !== 'object' || !(text(item.plausible_source) || text(item.source))) {
      findings.push(finding('UNKNOWN_KNOWN_SOURCE_REQUIRED', '$.quadrants.unknown_knowns[' + index + ']', 'An unknown known must name a plausible source of tacit or ignored knowledge.'));
    }
  });
  return result(findings, []);
}

function loopIsClosed(loop) {
  if (!loop || typeof loop !== 'object') return false;
  if (loop.closed === true) return true;
  const variables = list(loop.variables);
  return variables.length > 2 && variables[0] === variables[variables.length - 1];
}

function systems(artifact) {
  const findings = [];
  const needs = [];
  const type = String(artifact.problem_type || artifact.classification || '').toLowerCase();
  if (type === 'technical') {
    if (!text(artifact.technical_stop) && !text(artifact.diagnosis)) {
      findings.push(finding('TECHNICAL_STOP_REQUIRED', '$.technical_stop', 'A technical problem should stop with a bounded diagnosis rather than fabricate loops.'));
    }
    return result(findings, needs);
  }
  if (type !== 'system' && type !== 'systems') {
    findings.push(finding('PROBLEM_CLASSIFICATION_REQUIRED', '$.problem_type', 'Classify the issue as technical or systems before mapping loops.'));
  }
  if (!text(artifact.behavior_over_time) && list(artifact.behavior_over_time).length === 0) {
    findings.push(finding('BEHAVIOR_OVER_TIME_REQUIRED', '$.behavior_over_time', 'A systems problem requires recurring behavior over time.'));
  }
  const inspectedEvidence = list(artifact.evidence)
    .concat(list(object(artifact.custody).evidence))
    .filter(isValidEvidenceRecord);
  if (inspectedEvidence.length === 0) {
    needs.push({
      kind: 'research',
      slot_id: 'domain-research',
      code: 'NEEDS_EVIDENCE',
      path: '$.evidence',
      reason: 'The recurring behavior has no inspected evidence.',
    });
  }
  if (!isPlainObject(artifact.boundary) || !text(artifact.boundary.included) || !text(artifact.boundary.excluded)) {
    findings.push(finding('SYSTEM_BOUNDARY_REQUIRED', '$.boundary', 'Name what is included, excluded, and therefore being explained.'));
  }
  if (!text(artifact.causal_story)) {
    findings.push(finding('CAUSAL_STORY_REQUIRED', '$.causal_story', 'Write the causal story before treating a diagram as an explanation.'));
  }
  const loops = list(artifact.loops);
  const hasClosed = loops.some(loopIsClosed);
  const hasReinforcing = loops.some(function (loop) {
    return loop && String(loop.kind || loop.type).toUpperCase() === 'R';
  });
  const hasBalancing = loops.some(function (loop) {
    return loop && String(loop.kind || loop.type).toUpperCase() === 'B';
  });
  if (!(hasClosed && hasReinforcing && hasBalancing) && isPlainObject(artifact.loop_limitation)
    && text(artifact.loop_limitation.reason)
    && text(artifact.loop_limitation.evidence_gap)
    && text(artifact.loop_limitation.next_step)) {
    findings.push(finding(
      'SYSTEM_MAP_INCOMPLETE',
      '$.loop_limitation',
      'The structured limitation is honest, but the system map remains incomplete until the missing loop evidence is supplied.'
    ));
    return result(findings, needs);
  }
  if (!hasClosed) findings.push(finding('CLOSED_LOOP_REQUIRED', '$.loops', 'At least one causal chain must close into a feedback loop.'));
  if (!hasReinforcing) {
    findings.push(finding('REINFORCING_LOOP_REQUIRED', '$.loops', 'The map must include a reinforcing loop.'));
  }
  if (!hasBalancing) {
    findings.push(finding('BALANCING_LOOP_REQUIRED', '$.loops', 'The map must include a balancing loop.'));
  }
  return result(findings, needs);
}

function classifiedItems(value) {
  return list(value).every(function (item) {
    if (!item || typeof item !== 'object') return false;
    const state = String(item.status || item.source_status || '').toLowerCase();
    return state === 'heard' || state === 'assumed';
  });
}

function valueBuild(artifact) {
  const findings = [];
  const needs = [];
  const problemReady = artifact.problem_well_defined === true
    || (isPlainObject(artifact.problem) && artifact.problem.well_defined === true);
  if (!problemReady) {
    findings.push(finding('WELL_DEFINED_PROBLEM_REQUIRED', '$.problem_well_defined', 'The value proposition build begins only after the problem is well-defined.'));
  }
  const orderedMoves = [
    'select-first-segment',
    'map-job-pains-gains',
    'name-alternatives',
    'write-reason-to-buy',
    'test-with-buyers',
  ];
  const completedMoves = list(artifact.completed_moves).map(function (move) {
    return String(move).trim().toLowerCase().replace(/_/g, '-');
  });
  if (completedMoves.length !== orderedMoves.length
    || orderedMoves.some(function (move, index) { return completedMoves[index] !== move; })) {
    findings.push(finding('VALUE_BUILD_ORDER_VIOLATION', '$.completed_moves', 'Record the five value-build moves once and in contract order.'));
  }
  requireField(findings, artifact.segment, 'SEGMENT_REQUIRED', '$.segment', 'Name one buyer or user segment.');
  requireField(findings, artifact.job, 'JOB_REQUIRED', '$.job', 'Name the segment job before proposing value.');
  ['pains', 'gains'].forEach(function (field) {
    if (list(artifact[field]).length === 0) {
      findings.push(finding(field.toUpperCase() + '_REQUIRED', '$.' + field, 'At least one ' + field.slice(0, -1) + ' is required.'));
    } else if (!classifiedItems(artifact[field])) {
      findings.push(finding('HEARD_ASSUMED_REQUIRED', '$.' + field, 'Separate what buyers said from what the team assumes.'));
    }
  });
  const alternatives = list(artifact.alternatives).map(function (item) {
    return String(item && typeof item === 'object' ? item.name : item).trim().toLowerCase();
  });
  if (alternatives.length === 0) {
    needs.push({
      kind: 'search',
      slot_id: 'alternative-search',
      code: 'ALTERNATIVES_REQUIRED',
      path: '$.alternatives',
      reason: 'Current alternatives and workarounds are not established from supplied material.',
    });
  }
  if (alternatives.length > 0 && !alternatives.some(function (value) { return value === 'do nothing' || value === 'doing nothing' || value === 'status quo'; })
    && !text(artifact.do_nothing_impossible_reason)) {
    findings.push(finding('DO_NOTHING_ALTERNATIVE_REQUIRED', '$.alternatives', 'Doing nothing is an alternative and must be made explicit.'));
  }
  requireField(findings, artifact.one_breath_reason, 'ONE_BREATH_REASON_REQUIRED', '$.one_breath_reason', 'State the reason to choose this proposition in one breath.');
  const conversations = list(artifact.buyer_conversations).filter(function (conversation) {
    return conversation && conversation.relevant !== false
      && text(conversation.id)
      && (text(conversation.source_ref) || text(conversation.evidence_ref))
      && /^\d{4}-\d{2}-\d{2}$/.test(String(conversation.date || ''))
      && text(conversation.segment)
      && String(conversation.segment).trim().toLowerCase() === String(artifact.segment || '').trim().toLowerCase()
      && (text(conversation.results)
        || (isPlainObject(conversation.results) && Object.keys(conversation.results).length > 0));
  });
  const distinctConversationIds = new Set(conversations.map(function (conversation) {
    return conversation.id;
  }));
  if (distinctConversationIds.size < 2) {
    needs.push({
      kind: 'fieldwork',
      slot_id: 'buyer-fieldwork',
      code: 'BUYER_FIELDWORK_REQUIRED',
      path: '$.buyer_conversations',
      reason: 'A complete build requires two relevant buyer conversations in the selected segment.',
    });
  } else {
    const revision = object(artifact.revision);
    const changeNamed = text(revision.what_changed) || text(artifact.what_changed);
    const unchangedNamed = text(revision.unchanged_reason) || text(artifact.unchanged_reason);
    const changeEvidence = hasEvidence(revision)
      || text(artifact.change_evidence_ref)
      || conversations.some(function (conversation) { return hasEvidence(conversation); });
    if (!(changeEvidence && (changeNamed || unchangedNamed))) {
      findings.push(finding('LEARNING_NOT_DEMONSTRATED', '$.revision', 'State what buyer evidence changed, or give an evidence-backed reason the proposition stayed unchanged.'));
    }
  }
  return result(findings, needs);
}

function dimensionVerdict(value) {
  if (typeof value === 'string') return value.toLowerCase();
  if (value && typeof value === 'object') return String(value.verdict || value.answer || '').toLowerCase();
  return '';
}

function valueScreen(artifact) {
  const findings = [];
  const needs = [];
  const problemReady = artifact.problem_well_defined === true
    || (isPlainObject(artifact.problem) && artifact.problem.well_defined === true);
  if (!problemReady || !(text(artifact.proposition) || isPlainObject(artifact.proposition))) {
    findings.push(finding('SCREEN_INPUT_REQUIRED', '$', 'Screening requires a well-defined problem and a proposition artifact.'));
  }
  const dimensions = object(artifact.dimensions);
  const verdicts = ['real', 'win', 'worth'].map(function (name) {
    const dimension = dimensions[name];
    const verdict = dimensionVerdict(dimension).replace(/\s+/g, '_').replace(/-/g, '_');
    if (!isPlainObject(dimension) || !Array.isArray(dimension.evidence) || !Array.isArray(dimension.assumptions)) {
      findings.push(finding('GATES_COLLAPSED', '$.dimensions.' + name, 'Each gate must separately carry its evidence and assumptions.'));
    }
    if (!['yes', 'no', 'unknown', 'not_yet', 'unresolved'].includes(verdict)) {
      findings.push(finding('DIMENSION_VERDICT_REQUIRED', '$.dimensions.' + name, 'Real, Win, and Worth each require yes, no, not-yet, or unresolved.'));
    }
    if (verdict === 'yes' && (!dimension || !Array.isArray(dimension.evidence)
      || !dimension.evidence.some(function (entry) {
        return text(entry) || (entry && typeof entry === 'object' && hasEvidence(entry));
      }))) {
      findings.push(finding(
        'DIMENSION_EVIDENCE_REQUIRED',
        '$.dimensions.' + name + '.evidence',
        'A yes on this gate requires explicit supporting evidence.'
      ));
    }
    if (['unknown', 'not_yet', 'unresolved'].includes(verdict)) {
      const capability = dimension && dimension.execution_mode === 'fieldwork' ? 'fieldwork' : 'research';
      needs.push({
        kind: capability,
        slot_id: capability === 'fieldwork' ? 'screen-fieldwork' : 'screen-research',
        code: 'INSUFFICIENT_EVIDENCE_HIDDEN',
        path: '$.dimensions.' + name,
        reason: 'The ' + name + ' gate is unresolved and needs explicit ' + capability + '.',
      });
    }
    return verdict;
  });
  const real = object(dimensions.real);
  if (dimensionVerdict(real) === 'yes' && list(real.evidence).length === 0) {
    findings.push(finding('INSUFFICIENT_EVIDENCE_HIDDEN', '$.dimensions.real.evidence', 'A yes on Real requires direct evidence from the selected segment.'));
  }
  const win = object(dimensions.win);
  ['required_resources', 'obtainable_resources', 'alternatives', 'risks', 'risk_responses'].forEach(function (field) {
    if (list(win[field]).length === 0) findings.push(finding('WIN_BASIS_REQUIRED', '$.dimensions.win.' + field, 'Win must make ' + field.replace(/_/g, ' ') + ' explicit.'));
  });
  const worth = object(dimensions.worth);
  ['expected_return', 'basis', 'costs', 'time', 'opportunity_cost'].forEach(function (field) {
    if (!(text(worth[field]) || typeof worth[field] === 'number' || list(worth[field]).length > 0)) {
      findings.push(finding('WORTH_BASIS_REQUIRED', '$.dimensions.worth.' + field, 'Worth must make ' + field.replace(/_/g, ' ') + ' explicit.'));
    }
  });
  const overall = String(artifact.verdict || '').toLowerCase().replace(/\s+/g, '_');
  if (!['go_ahead', 'rethink', 'drop'].includes(overall)) {
    findings.push(finding('VALUE_VERDICT_INVALID', '$.verdict', 'Verdict must be go ahead, rethink, or drop.'));
  }
  if (verdicts.includes('no') && overall === 'go_ahead') {
    findings.push(finding('DEFINITE_NO_CANNOT_BE_AVERAGED', '$.verdict', 'A definite no on Real, Win, or Worth cannot be averaged away.'));
  }
  if (String(artifact.aggregate_method || '').toLowerCase() === 'average') {
    findings.push(finding('DEFINITE_NO_CANNOT_BE_AVERAGED', '$.aggregate_method', 'Do not average away a definite no.'));
  }
  if (overall === 'go_ahead' && verdicts.some(function (verdict) { return verdict !== 'yes'; })) {
    findings.push(finding('INSUFFICIENT_EVIDENCE_HIDDEN', '$.verdict', 'Go ahead requires independent yes answers on Real, Win, and Worth.'));
  }
  requireField(findings, artifact.weakest_answer, 'WEAKEST_ANSWER_REQUIRED', '$.weakest_answer', 'Name the weakest Real, Win, or Worth answer.');
  if (text(artifact.weakest_answer)
    && !['real', 'win', 'worth'].includes(artifact.weakest_answer.trim().toLowerCase())) {
    findings.push(finding('WEAKEST_ANSWER_INVALID', '$.weakest_answer', 'The weakest answer must name Real, Win, or Worth.'));
  }
  if (overall === 'rethink') {
    const target = object(artifact.return_target);
    const gate = String(target.gate || target.dimension || '').toLowerCase();
    if (!['real', 'win', 'worth'].includes(gate) || !(text(target.artifact) || text(target.artifact_ref))) {
      findings.push(finding('RETURN_TARGET_MISSING', '$.return_target', 'Rethink must name the Real, Win, or Worth gate and the exact upstream artifact to revise.'));
    }
  }
  return result(findings, needs);
}

function valueProposition(artifact) {
  const looksLikeScreen = isPlainObject(artifact.dimensions)
    || artifact.real !== undefined || artifact.win !== undefined || artifact.worth !== undefined;
  return looksLikeScreen ? valueScreen(artifact) : valueBuild(artifact);
}

function pyramid(artifact) {
  const findings = [];
  requireSemanticReview(findings, artifact, ['scqa-fit', 'vertical-support', 'mece-custody']);
  requireField(findings, artifact.question, 'QUESTION_REQUIRED', '$.question', 'A pyramid needs a governing question.');
  requireField(findings, artifact.governing_answer, 'GOVERNING_ANSWER_REQUIRED', '$.governing_answer', 'A pyramid needs a governing answer.');
  const reasons = list(artifact.reasons);
  if (reasons.length === 0) findings.push(finding('REASONS_REQUIRED', '$.reasons', 'The governing answer needs supporting reasons.'));
  reasons.forEach(function (reason, index) {
    if (!reason || typeof reason !== 'object' || !text(reason.claim)) {
      findings.push(finding('REASON_CLAIM_REQUIRED', '$.reasons[' + index + ']', 'Each reason must state a claim.'));
      return;
    }
    if (!hasEvidence(reason) && !text(reason.evidence_limitation)) {
      findings.push(finding('REASON_SUPPORT_OR_LIMITATION_REQUIRED', '$.reasons[' + index + ']', 'Each reason needs evidence or an explicit evidence limitation.'));
    }
  });
  return result(findings, []);
}

function mece(artifact) {
  const findings = [];
  requireSemanticReview(findings, artifact, ['single-basis', 'material-exclusivity', 'material-coverage']);
  const sets = list(artifact.sibling_sets).length > 0 ? list(artifact.sibling_sets) : [artifact];
  sets.forEach(function (set, index) {
    const base = list(artifact.sibling_sets).length > 0 ? '$.sibling_sets[' + index + ']' : '$';
    if (set.same_kind !== true) findings.push(finding('SIBLING_KIND_MISMATCH', base + '.same_kind', 'Sibling points must be the same kind.'));
    if (set.material_overlap === true || list(set.overlaps).length > 0) findings.push(finding('MATERIAL_OVERLAP', base + '.overlaps', 'Sibling points materially overlap.'));
    if (set.material_gap === true || list(set.gaps).length > 0) findings.push(finding('MATERIAL_GAP', base + '.gaps', 'Sibling points leave a material gap.'));
    if (!text(set.order)) findings.push(finding('ORDER_REQUIRED', base + '.order', 'Declare a defensible order for siblings.'));
  });
  return result(findings, []);
}

function combiningTools(artifact) {
  const findings = [];
  requireSemanticReview(findings, artifact, ['io-fit-not-name-adjacency', 'return-required']);
  const representation = artifact.representation;
  if (!(text(representation) || (representation && typeof representation === 'object' && text(representation.artifact_type || representation.type)))) {
    findings.push(finding('REPRESENTATION_REQUIRED', '$.representation', 'Represent the domain, system, lifecycle, or capability before choosing another tool.'));
  }
  const gap = gapState(artifact.measured_gap);
  if (!gap.valid) findings.push(finding(gap.code, '$.measured_gap', gap.message));
  const hire = artifact.hire;
  if (!hire || typeof hire !== 'object' || (!text(hire.contract_ref) && !text(hire.capability_request_id))) {
    findings.push(finding('HIRE_REQUIRED', '$.hire', 'Hire one next method or capability because its output addresses the measured gap.'));
  }
  const returnTarget = artifact.return_to_use_case;
  if (!(text(returnTarget) || (returnTarget && typeof returnTarget === 'object'
      && (text(returnTarget.question) || text(returnTarget.decision)
        || ['what', 'who', 'why', 'would_pay'].every(function (key) { return text(returnTarget[key]); }))))) {
    findings.push(finding('RETURN_TARGET_REQUIRED', '$.return_to_use_case', 'Declare the use case or decision the hired method must return to.'));
  }
  return result(findings, []);
}

const VALIDATORS = Object.freeze({
  'pws-bono': bono,
  'pws-bono-validation': bono,
  'pws-knowns-unknowns': knownsUnknowns,
  'pws-knowns-and-unknowns': knownsUnknowns,
  'pws-systems-map': systems,
  'pws-systems': systems,
  'pws-value-proposition-build': valueBuild,
  'pws-value-proposition-screen': valueScreen,
  'pws-value-proposition': valueProposition,
  pyramid: pyramid,
  'minto-pyramid': pyramid,
  'pws-pyramid-principle': pyramid,
  mece: mece,
  'pws-mece': mece,
  'pws-mece-partition': mece,
  'pws-combining-tools': combiningTools,
});

function validateProfile(profile, artifact, options) {
  const opts = options || {};
  const key = String(profile || '').trim().toLowerCase();
  const fn = VALIDATORS[key];
  if (!fn) {
    return result([finding('PROFILE_VALIDATOR_MISSING', '$.profile', 'No deterministic validator is registered for profile "' + key + '".')], []);
  }
  const primary = fn(artifact || {}, opts);
  if (key !== 'mece' && opts.mece === true) {
    const extra = mece(artifact || {});
    primary.findings.push.apply(primary.findings, extra.findings);
    primary.needs.push.apply(primary.needs, extra.needs);
  }
  return primary;
}

module.exports = {
  VALIDATORS: VALIDATORS,
  validateProfile: validateProfile,
};
