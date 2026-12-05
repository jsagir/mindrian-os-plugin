'use strict';
/*
 * lib/core/eureka/structure-reading.cjs -- how to read a Eureka graph result.
 *
 * QA NOGA-02 Q-24 (NOGA-03 QA-55, QA-61): the graph and structure tools
 * returned z values with no stated null, on a small graph whose links were all
 * made by filing in one session. A z value with no stated comparison cannot be
 * read, and on such a graph link-based discovery mostly rediscovers the filing.
 *
 * structureReading(capabilityId, snapshot, options) returns, for one
 * successful result:
 *   graph_size        { nodes, links } of the projected selection
 *   null_model        one plain sentence: what each score is compared against
 *   same_session      { warning, dated_links, undated_links, span_hours, text }
 *
 * The null sentences follow the engine's own methods (mindrian-eureka
 * graph_relations: hypergeometric shared-neighbour z, degree-preserving swap
 * nulls for holes and category atypicality, no null for bridges or wording).
 * Defaults mirror the engine defaults when the caller does not pass a value.
 *
 * Pure: no IO, no network, no graph handle. Never throws.
 */

// Links whose dates all fall inside this window count as one sitting.
const ONE_SITTING_HOURS = 12;

const ENGINE_DEFAULTS = Object.freeze({ rounds: 4, shuffles: 20, null_rounds: 8 });

function pick(options, key) {
  const v = options && options[key];
  return Number.isInteger(v) ? v : ENGINE_DEFAULTS[key];
}

function nullModelSentence(capabilityId, options) {
  switch (capabilityId) {
    case 'graph.find_structural_gaps':
      return 'null_z compares the shared-neighbour count of each pair with random placement: the two nodes keep their '
        + 'number of links, spread at random over the nodes of this selection (hypergeometric). Jaccard and Adamic-Adar '
        + 'scores have no null. Nothing is compared with any graph outside this selection.';
    case 'graph.find_network_holes':
      return 'z compares the count of four-cycles with a missing diagonal against ' + pick(options, 'rounds')
        + ' degree-preserving rewired copies of this selection (each node keeps its number of links; the links are '
        + 'shuffled). A high z says this selection has more such holes than its own shuffles, not more than other graphs.';
    case 'graph.assess_edge_atypicality':
      return 'Each z compares how often a category pair is linked against ' + pick(options, 'shuffles')
        + ' degree-preserving rewired copies of this selection (each node keeps its number of links; the links are '
        + 'shuffled). It describes existing links only.';
    case 'graph.find_bridge_pairs':
      return 'No null model: communities and betweenness are computed on this selection only. Scores are ranks '
        + 'inside this selection, not z values against a random graph.';
    case 'graph.find_semantic_gaps':
      return 'No null model: scores are word similarity between node texts in this selection, not a comparison '
        + 'with a random graph.';
    case 'graph.explore_local_relationships':
    case 'graph.propose_relationships':
      return 'Hole z values compare against ' + pick(options, 'null_rounds') + ' degree-preserving rewired copies '
        + 'of this selection (each node keeps its number of links; the links are shuffled). Shared-neighbour z values '
        + 'compare against random placement of each node\'s links over this selection (hypergeometric). Other scores '
        + 'have no null model.';
    default:
      return 'No null model is declared for this capability; read its scores as ranks inside this selection only.';
  }
}

function sameSession(edges) {
  const times = [];
  let undated = 0;
  for (const e of (Array.isArray(edges) ? edges : [])) {
    const raw = e && e.attrs && e.attrs.created_at;
    const t = typeof raw === 'string' ? Date.parse(raw) : NaN;
    if (Number.isFinite(t)) times.push(t); else undated += 1;
  }
  const dated = times.length;
  if (dated === 0) {
    return { warning: false, dated_links: 0, undated_links: undated, span_hours: null,
      text: undated > 0
        ? 'The links in this selection carry no date, so the tool cannot tell whether they were all made by filing in one session.'
        : 'This selection has no links, so there is no link structure to read.' };
  }
  const span = (Math.max.apply(null, times) - Math.min.apply(null, times)) / 3600000;
  const spanHours = Math.round(span * 10) / 10;
  if (dated >= 2 && span <= ONE_SITTING_HOURS) {
    return { warning: true, dated_links: dated, undated_links: undated, span_hours: spanHours,
      text: 'All ' + dated + ' dated links in this selection were made within ' + spanHours + ' hours, in one sitting '
        + '(likely one session of filing). Link structure made that way mostly reflects how notes were filed, so these '
        + 'tools mostly rediscover the filing. Treat every lead as weak until links from other sources or other days exist.' };
  }
  return { warning: false, dated_links: dated, undated_links: undated, span_hours: spanHours,
    text: dated < 2
      ? 'Only one link in this selection carries a date, so the tool cannot tell whether the links come from one session.'
      : 'The dated links in this selection span ' + spanHours + ' hours, more than one sitting.' };
}

function structureReading(capabilityId, snapshot, options) {
  try {
    const nodes = snapshot && Array.isArray(snapshot.nodes) ? snapshot.nodes.length : 0;
    const edges = snapshot && Array.isArray(snapshot.edges) ? snapshot.edges : [];
    return {
      graph_size: { nodes: nodes, links: edges.length },
      structure_reading: {
        null_model: nullModelSentence(capabilityId, options || {}),
        same_session: sameSession(edges),
      },
    };
  } catch (_e) {
    return { graph_size: { nodes: 0, links: 0 },
      structure_reading: { null_model: nullModelSentence('', {}), same_session: { warning: false, dated_links: 0, undated_links: 0, span_hours: null, text: 'The link dates could not be read.' } } };
  }
}

module.exports = { structureReading, nullModelSentence, sameSession, ONE_SITTING_HOURS, ENGINE_DEFAULTS };
