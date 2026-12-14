'use strict';

/**
 * Phase 411 (Theo meaning search): shared invented fixtures for the golden capture
 * (tests/fixtures/411/capture-goldens.cjs) and every tests/test-411-*.cjs file.
 *
 * Every method name, enum value, text and score here is invented. No room text, no real names.
 * Every export that gives an object gives a fresh deep copy (constants are getters), so a test
 * cannot change a shared value.
 *
 * Wire shapes follow 411-RESEARCH.md section 1.1 (Theo Phase 58, brain_ask question mode):
 * hybrid key order, the meaning row, SourceMatch and the fallback answer.
 *
 * Node built-ins only. No em-dashes.
 */

// structuredClone keeps NaN and Infinity (test M3 passes a NaN score).
const copy = (v) => (v === undefined ? undefined : structuredClone(v));

const QUESTION = 'what is a method for an assumption';

const CHUNK_A = { chapterId: 'ch-fx-01', section: 'METHOD', score: 2.5, snippet: 'an invented passage about testing an assumption' };
const CHUNK_B = { chapterId: 'ch-fx-02', section: 'METHOD', score: 1.75, snippet: 'an invented passage about a chain of methods' };

const CHAIN_2 = {
  tool: 'recommend_chain',
  grounded: true,
  problem_type: 'IllDefined',
  chain: [
    { step: 1, framework: 'Fixture Lens Alpha', rank: 1, degree: 9 },
    { step: 2, framework: 'Fixture Lens Beta', rank: 2, degree: 7 },
  ],
};

const COMMAND_RECORDS = [
  { framework: 'Fixture Lens Alpha', commands: ['/mos:fixture-alpha'] },
  { framework: 'Fixture Lens Beta', commands: [] },
];

const NAME_ROW_EXACT = {
  kind: 'framework',
  name: 'Fixture Method Named',
  tier: 'corpus',
  matched_via: 'exact',
  definition: 'An invented definition.',
  definition_from: 'definition',
  job: 'An invented job.',
  read_next: { framework: 'Fixture Method Named', tools: ['method_claims'] },
};
const NAME_ROW_ALIAS = { kind: 'framework', name: 'Fixture Method Alias', tier: 'corpus', matched_via: 'alias' };

const SHAPE_FIXTURE = {
  schema_version: 1,
  problem_type: 'IllDefined',
  stage: 'Phase1',
  role: 'founder',
  domain_tag: 'engineering',
  constraint_categories: ['capital'],
};

const INCUMBENT_REPLY = {
  directive: { guided: { questions: [], framework: 'Fixture Lens Alpha', stage: 'IllDefined' } },
  next_gate: { sub_shape: 'F.1', options: [] },
};

// The closed set of Theo's vector_unavailable reasons (RESEARCH 1.1, Theo src/retrieval/hybrid.ts).
const REASONS = [
  'encoder_loading',
  'encoder_failed',
  'encoder_files_missing',
  'encoder_timeout',
  'vector_index_missing',
  'vector_query_failed',
];

// ---- composer deps ------------------------------------------------------------

function depsChain2() {
  return {
    recommendChain: async () => copy(CHAIN_2),
    query: async () => ({ records: copy(COMMAND_RECORDS) }),
  };
}

// The outer catch of _composeTheoAsk: a chain step whose degree getter throws after chain_status is ok
// (the pattern of tests/test-396-compose-envelope.cjs, "The outer catch"). Plan 411-01 ambiguity A1.
function depsCatch() {
  return {
    recommendChain: async () => ({
      chain: [
        new Proxy({ step: 1, rank: 1, framework: 'Fixture Lens Alpha' }, {
          get(target, prop) {
            if (prop === 'degree') throw new Error('fixture degree-accessor failure');
            return target[prop];
          },
        }),
      ],
    }),
    query: async () => ({ records: [] }),
  };
}

// recommend_chain throws: caught inside the try, chain_status 'unreachable' on the success path.
function depsUnreachable() {
  return {
    recommendChain: async () => { throw new Error('fixture recommend_chain failure'); },
    query: async () => ({ records: [] }),
  };
}

// ---- lexical payloads ---------------------------------------------------------

function lexical(rows) {
  return { answer_mode: 'structured_rows', rows, search_mode: 'lexical', query_terms: 'q', effective_top_k: 8 };
}
function chunkPayload() { return lexical([copy(CHUNK_A), copy(CHUNK_B)]); }
function namedPayload() { return lexical([copy(NAME_ROW_EXACT), copy(CHUNK_A)]); }
function aliasPayload() { return lexical([copy(NAME_ROW_ALIAS), copy(CHUNK_A)]); }
function shapedPayload() { return Object.assign(chunkPayload(), { grounding_order: 'shape_boosted' }); }

// ---- hybrid rows --------------------------------------------------------------

// SourceMatch (Theo src/retrieval/fusion.ts): {rank, score, anchor_kind, anchor_status, contribution}; null when the
// source did not find the method.
function sourceMatch(rank, score, status) {
  if (rank === null || rank === undefined) return null;
  return { rank, score, anchor_kind: 'job', anchor_status: status || 'ruled', contribution: 0.5 };
}

function matchOf(m) {
  const x = m || {};
  return {
    vector: sourceMatch(x.vRank, x.vScore, x.vStatus),
    fulltext: sourceMatch(x.fRank, x.fScore, x.fStatus),
    rrf_score: 0.03,
  };
}

// A framework meaning row in Theo's key order (RESEARCH 1.1, brain-ask.ts meaning row).
function meaningRow(name, m) {
  return {
    kind: 'framework',
    name,
    tier: 'corpus',
    matched_via: 'meaning',
    match: matchOf(m),
    definition: 'An invented meaning definition.',
    definition_from: 'definition',
    core_principle: 'An invented core principle.',
    job: 'An invented meaning job.',
    why: ['an invented reason one', 'an invented reason two'],
    how: ['an invented step one', 'an invented step two'],
    deliverables: ['an invented deliverable'],
    source_chunks: 3,
    sources: 2,
    read_next: { framework: name, tools: ['method_claims', 'framework_step'] },
  };
}

// A recipe meaning row in Theo's key order (tier always null for a recipe).
function recipeRow(name, recipeId, m) {
  return {
    kind: 'recipe',
    name,
    tier: null,
    matched_via: 'meaning',
    match: matchOf(m),
    definition: 'An invented recipe purpose.',
    definition_from: 'purpose',
    job: 'An invented recipe job.',
    read_next: { recipe_id: recipeId, tools: ['method_recipe'] },
  };
}

function neighbour(of, via, direction, kind, names) {
  return { of, via, direction, kind, names: copy(names) };
}

// A hybrid answer in Theo's key order (RESEARCH 1.1, brain-ask.ts hybrid toToolResult).
function hybridPayload(rows, opts) {
  const o = opts || {};
  const list = copy(rows) || [];
  const out = {
    answer_mode: 'structured_rows',
    rows: list,
    search_mode: 'hybrid',
    encoder: { model: 'fixture-encoder', revision: 'r0', dtype: 'q8' },
    fusion: { method: 'rrf', k: 60 },
    candidates: list.filter((r) => r && r.matched_via === 'meaning').length,
    neighbours: copy(o.neighbours) || [],
  };
  if (o.neighboursUnavailable) out.neighbours_status = 'unavailable';
  out.query_truncated = false;
  out.query_terms = 'q';
  out.effective_top_k = 8;
  if (o.englishOnly) {
    out.script_coverage = 'english_only';
    out.encoder_coverage = 'english_only';
  }
  return out;
}

// The fallback answer: today's lexical keys plus encoder and vector_unavailable; search_mode stays 'lexical'.
function fallbackPayload(base, reason) {
  return Object.assign(copy(base), {
    encoder: { model: 'fixture-encoder', revision: 'r0', dtype: 'q8' },
    vector_unavailable: { reason },
  });
}

// Three meaning rows that satisfy the confident rule of design 3.3 (M0 rank 1 in both sources, strict margin, ruled).
function confidentRows() {
  return [
    meaningRow('Fixture Meaning One', { vRank: 1, vScore: 0.91, fRank: 1, fScore: 12.5 }),
    meaningRow('Fixture Meaning Two', { vRank: 2, vScore: 0.80, fRank: 3, fScore: 9.0 }),
    meaningRow('Fixture Meaning Three', { vRank: null, fRank: 2, fScore: 10.0 }),
  ];
}

const CONSTANTS = {
  QUESTION,
  CHUNK_A,
  CHUNK_B,
  CHAIN_2,
  COMMAND_RECORDS,
  NAME_ROW_EXACT,
  NAME_ROW_ALIAS,
  SHAPE_FIXTURE,
  INCUMBENT_REPLY,
  REASONS,
};

const api = {
  depsChain2,
  depsCatch,
  depsUnreachable,
  chunkPayload,
  namedPayload,
  aliasPayload,
  shapedPayload,
  sourceMatch,
  meaningRow,
  recipeRow,
  neighbour,
  hybridPayload,
  fallbackPayload,
  confidentRows,
};
for (const k of Object.keys(CONSTANTS)) {
  Object.defineProperty(api, k, { enumerable: true, get: () => copy(CONSTANTS[k]) });
}

module.exports = api;
