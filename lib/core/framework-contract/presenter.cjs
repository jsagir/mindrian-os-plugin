'use strict';

const ARTIFACT_LABELS = Object.freeze({
  'alternative.set': 'current alternatives and workarounds',
  'argument.draft': 'draft argument',
  'argument.logic_findings': 'argument logic findings',
  'argument.parent_claim': 'governing claim',
  'argument.partition.findings': 'partition review findings',
  'argument.partition.mece': 'reviewed supporting reasons',
  'argument.pyramid': 'structured argument',
  'argument.scqa': 'situation, complication, question, and answer',
  'argument.sibling_set': 'sibling reasons',
  'assumption.set': 'explicit assumptions',
  'behavior.observation_set': 'observed behavior over time',
  'blind_spot_set': 'possible blind spots',
  'business_case.evidence': 'business case evidence',
  'buyer.evidence': 'buyer evidence',
  'buyer.test_plan': 'buyer test plan',
  'capability.evidence': 'capability evidence',
  'customer.segment': 'defined customer segment',
  'decision.context': 'decision context',
  'decision.return_target': 'named return target',
  'decision.verdict': 'decision verdict',
  'domain.brief': 'domain brief',
  'domain.representation': 'representation of the domain',
  'evidence.bundle': 'inspected evidence bundle',
  'evidence.gap_set': 'open evidence gaps',
  'framework.catalog': 'method catalog',
  'framework.handoff': 'method handoff',
  'hypothesis.refined': 'refined hypothesis',
  'hypothesis.ruling': 'hypothesis ruling',
  'hypothesis.what_if': 'testable hypothesis',
  'knowledge.claim_set': 'knowledge claims',
  'knowledge.matrix.pws': 'four-state knowledge matrix',
  'orchestration.trace': 'method sequence record',
  'performance.baseline': 'performance baseline',
  'performance.gap': 'measured performance gap',
  'problem.well_defined': 'well-defined problem',
  'research.question_set': 'research questions',
  'system.boundary': 'system boundary',
  'system.causal_loop_map': 'map of feedback loops',
  'system.problem_type_verdict': 'problem type decision',
  'system.story': 'causal system story',
  'tacit_knowledge_set': 'tacit knowledge to investigate',
  'test.assumption': 'assumption to test in the world',
  'use_case': 'originating use case',
  'value_proposition.draft': 'draft value proposition',
  'value_proposition.screen': 'value proposition screen',
  causal_map: 'causal map',
  claim_evidence_tree: 'claim and evidence tree',
  decision_review: 'decision review',
  evidence_review: 'evidence review',
  framework_contract: 'method contract',
  inspected_evidence: 'inspected evidence',
  knowns_unknowns_matrix: 'knowns and unknowns matrix',
  mece_partition: 'complete, non-overlapping partition',
  pyramid: 'structured argument',
  research_plan: 'research plan',
  system_map: 'system map',
  value_proposition: 'value proposition',
  value_proposition_build: 'draft value proposition',
  value_proposition_screen: 'value proposition screen',
});

function humanize(value) {
  if (typeof value !== 'string' || value.trim().length === 0) return null;
  return value.trim().replace(/^.*\//, '').replace(/@\d+(?:\.\d+){2}$/, '')
    .replace(/[-_.]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

function artifactLabel(value) {
  const key = typeof value === 'string' ? value.trim() : '';
  return ARTIFACT_LABELS[key] || humanize(key) || 'work product';
}

function useCaseLabel(value) {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (!value || typeof value !== 'object') return 'the originating decision';
  return value.decision || value.question || value.what || 'the originating decision';
}

function inputTypes(result, options) {
  const recommendation = result && result.recommendation;
  if (recommendation && Array.isArray(recommendation.matched_inputs)) {
    return recommendation.matched_inputs.map(artifactLabel);
  }
  const input = options && options.input;
  const artifacts = input && Array.isArray(input.available_artifacts) ? input.available_artifacts : [];
  return artifacts.map(function (item) {
    return artifactLabel(typeof item === 'string' ? item : item && (item.artifact_type || item.type));
  }).filter(Boolean);
}

function nextMove(result) {
  const status = result && result.status;
  if (status === 'complete') return 'Return the existing work to the decision it was meant to inform.';
  if (status === 'present_unreviewed') return 'Review and validate the existing work before returning it to the decision.';
  if (status === 'needs_decision') return 'Choose one of the equally fitting methods.';
  if (status === 'unresolved') return 'Search for a method contract that can produce the missing work product.';
  if (status === 'review_only') return 'Review the proposed method in a labeled pilot.';
  if (status === 'proposed_review_only') return 'Review the proposed method in a labeled pilot.';
  if (status === 'reviewed') return 'Review the audit result before approving any material run.';
  if (status === 'needs_capability') return 'Resolve the declared evidence, search, or fieldwork need.';
  if (status === 'recommendation') return 'Review the proposed next method before approving a run.';
  if (result && result.stage === 'representation') return 'Describe the system or domain before selecting another method.';
  if (result && result.stage === 'gap') return 'Define and evidence the performance gap.';
  if (result && result.stage === 'return') return 'Name the decision or use case this work must return to.';
  return 'Repair the blocked input before selecting a method.';
}

function whyNow(result, outputLabel) {
  if (!result) return 'The workflow has not established a valid next move.';
  if (result.status === 'complete') return 'The required ' + outputLabel + ' already exists.';
  if (result.status === 'present_unreviewed') return 'The required ' + outputLabel + ' is present, but its validation provenance is incomplete.';
  if (result.status === 'needs_decision') return 'Several methods have the same declared input and output fit.';
  if (result.status === 'unresolved') return 'No approved local method can produce the missing ' + outputLabel + ' from the available work.';
  if (result.status === 'review_only') return 'The fitting method is still proposed and has not been ratified for production.';
  if (result.status === 'proposed_review_only') return 'The named method is still proposed and has not been ratified for production.';
  if (result.status === 'reviewed') return 'The named method has been audited against the supplied work.';
  if (result.status === 'needs_capability') return 'The method cannot be completed honestly with the evidence or observations currently available.';
  if (result.status === 'recommendation') return 'One approved method has the strongest declared fit for the missing ' + outputLabel + '.';
  return 'A prerequisite for method selection is not yet established.';
}

function limitation(result) {
  if (!result) return 'No machine result was supplied.';
  if (result.status === 'review_only' || result.status === 'proposed_review_only') return 'A proposed contract can be inspected in a fixture or pilot, but it cannot execute.';
  if (result.status === 'reviewed') return 'This is a read-only audit; a separately bound approval is required before execution.';
  if (result.status === 'needs_decision' && result.decision_gate && result.decision_gate.omitted_count > 0) {
    return String(result.decision_gate.omitted_count) + ' additional equal-fit option(s) remain in the machine audit.';
  }
  if (result.status === 'unresolved') return 'Method search is optional and never starts automatically.';
  if (result.status === 'present_unreviewed') return 'Presence alone does not establish that the artifact passed its producing contract.';
  if (result.status === 'needs_capability') return 'The capability request requires explicit approval and cannot claim fieldwork that was not supplied.';
  return 'Approval is required before any material method run.';
}

function gateFor(result) {
  if (!result || typeof result !== 'object') return null;
  if (result.status === 'needs_decision' && result.decision_gate) {
    return Object.freeze({
      kind: 'choice',
      question: result.decision_gate.question,
      choices: Object.freeze((result.decision_gate.options || []).slice(0, 3).map(function (option) {
        return Object.freeze({
          label: option.title || humanize(option.framework) || 'Method',
          uses: (option.matched_inputs || []).map(artifactLabel).join(', ') || 'the available work',
          returns: artifactLabel(option.produces),
        });
      })),
      omitted_count: Math.max(0, Number(result.decision_gate.omitted_count) || 0),
    });
  }
  if (['recommendation', 'review_only', 'reviewed', 'proposed_review_only'].includes(result.status)) {
    const reviewOnly = result.status === 'review_only' || result.status === 'proposed_review_only';
    return Object.freeze({
      kind: reviewOnly ? 'review' : 'approval',
      question: reviewOnly
        ? 'Review this proposed method in a labeled pilot?'
        : 'Approve this method for the bound input and expected return?',
      method: result.recommendation && result.recommendation.title || 'Selected method',
      execution_allowed: !reviewOnly,
    });
  }
  if (result.status === 'needs_capability' || result.status === 'unresolved') {
    const kinds = Array.from(new Set((result.capability_requests || []).map(function (request) {
      return humanize(request.kind);
    }).filter(Boolean)));
    return Object.freeze({
      kind: 'capability',
      question: 'Approve the required capability before continuing?',
      capabilities: Object.freeze(kinds),
      auto_run: false,
    });
  }
  if (result.status === 'present_unreviewed') {
    return Object.freeze({
      kind: 'review',
      question: 'Review the existing artifact against its exact producing contract?',
      execution_allowed: false,
    });
  }
  return null;
}

function presentResult(result, options) {
  const input = options && options.input || {};
  const recommendation = result && result.recommendation || {};
  const expected = recommendation.expected_return;
  const outputType = recommendation.produces
    || input.missing_artifact
    || (Array.isArray(expected) && expected[0])
    || (typeof expected === 'string' && expected)
    || 'work_product';
  const outputLabel = artifactLabel(outputType);
  const uses = inputTypes(result, options);
  const navigator = Object.freeze({
    job: useCaseLabel(recommendation.return_to_use_case || input.return_to_use_case),
    gap: input.measured_gap && input.measured_gap.statement || 'The performance gap has not been supplied.',
    next_move: nextMove(result),
    why_now: whyNow(result, outputLabel),
    uses: uses.length > 0 ? uses.join(', ') : 'the available work',
    returns: outputLabel,
    limitation: limitation(result),
  });
  return Object.freeze({
    state: result && result.status || 'blocked',
    machine: result || null,
    navigator: navigator,
    gate: gateFor(result),
    artifact: Object.freeze({ type: outputType, label: outputLabel }),
  });
}

module.exports = {
  ARTIFACT_LABELS: ARTIFACT_LABELS,
  artifactLabel: artifactLabel,
  presentResult: presentResult,
};
