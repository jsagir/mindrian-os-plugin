'use strict';
// lib/core/opportunity-pyramid.cjs
//
// Phase 408 plan 03: the pure core of the opportunity mode of /mos:structure-argument.
// Design: docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md revision 4, sections 4
// (record schema, the 10 deterministic checks, identity, artifact) and 5 (cards, answer meaning).
//
// Canon Part 8: this module is pure. It reads no file, opens no room, makes no network call and
// calls neither the Brain nor Theo. The recipe was read once at authoring time (THEO_RECIPE).
// Canon Part 12: the record holds no answer. Rule 2 refuses answer phrases in every string, and
// the renderer adds no sentence that gives one.
//
// The only project require is navigation.cjs, for OPPORTUNITY_NODE_ID (rule 6 collision check).
// The script scripts/opportunity-pyramid-run.cjs (plans 408-06 and 408-07) is a thin CLI on top.

const crypto = require('crypto');
const navigation = require('./navigation.cjs');

// ------------------------------------------------------------------ constants

const SCHEMA = 'mos.opportunity-pyramid/1';
const NAME_MAX = 100; // CTO-29
const MAX_CYCLES = 3;
// Plan choice: a finite attempt range, so plan 408-07 can find the highest raised attempt by
// probing 1 to 99. CTO-15 sets no bound.
const ATTEMPT_MAX = 99;
const CARD_HEADER = 'Choose what to file from this opportunity pyramid';
// Decision 18 (.claude/includes/decisions.md row 18), verbatim.
const METHOD_LINE = 'These steps come from the MindrianOS method text, not from Theo this time.';
const OWNER_TEXT_SHA256 = 'de13e764d85ad52abdeda405505d1ce4c1f0f6b9264c20a2bfc2e894ad72d9de';
const THEO_RECIPE = 'minto-opportunity-pyramid@1 (authoring check)';
// Design 4.2 rule 2, in this order. The list is closed and matched case-insensitively.
const NO_ANSWER_LEXICON = Object.freeze([
  'we recommend', 'i recommend', 'you should', 'you must', 'the answer is', 'the best option',
  'the right choice', 'our recommendation', 'next steps', 'action plan', 'owner:', 'deadline',
]);

const OPTION_PYRAMID_ONLY = Object.freeze({ id: 'pyramid-only', label: 'File the pyramid' });
const OPTION_FILE_NOTHING = Object.freeze({ id: 'file-nothing', label: 'File nothing' });
const OPTION_SKIP_THESE = Object.freeze({ id: 'skip-these', label: 'Skip these' });

const ISOLATION_LINE_AGENT = 'The Complication and the categories were reasoned by a separate fresh-context reader of the same model.';
const ISOLATION_LINE_SAME = 'The Complication and the categories were reasoned in this conversation, not by a separate fresh reader.';
const HYPOTHESIS_LINE = 'Every line is a hypothesis. The pyramid shows possibilities; it chooses no action.';

// ------------------------------------------------------------------ skeletons
// Plan 408-10: the seven complication items and the eight mece items sit under the key `worksheet`.
// Each row is a written finding about the situation or the question, for the reader of the pyramid
// (the 408-09 live run was refused while the agent asked the model for its own reasoning in order).
// Leaf grammar: 'string', 'string[]', 'integer', 'string|null', 'date' (YYYY-MM-DD),
// 'const:<value>', 'enum:a|b|c'. An object is an exact key set. An array with one object
// element is a list of that object. Plan 408-08 compares these trees with the JSON skeletons
// in the reference and in the agent body. The validator below is driven by the same trees.

function deepFreeze(o) {
  if (o && typeof o === 'object') {
    for (const k of Object.keys(o)) deepFreeze(o[k]);
    Object.freeze(o);
  }
  return o;
}

const COMPLICATION_SKELETON = {
  job: 'const:complication',
  worksheet: {
    obvious: 'string', opposite: 'string', unquestioned_assumption: 'string',
    contrarian: 'string', hidden_tension: 'string', opportunity_signal: 'string', synthesis: 'string',
  },
  paradox_type: 'enum:change|gap|conflict|hidden|inverse',
  conventional_view: 'string',
  reframed_view: 'string',
  complication: 'string',
};

const MECE_SKELETON = {
  job: 'const:mece',
  input_question: 'string',
  framework_type: 'enum:time|structure|stakeholder|process|impact',
  framework_name: 'string',
  worksheet: {
    first_principles: 'string', framework_application: 'string', exhaustiveness: 'string',
    exclusivity: 'string', abstraction: 'string', refinement: 'string', alternative: 'string', final: 'string',
  },
  categories: [{ name: 'string', scope: 'string', rationale: 'string', key_questions: 'string[]' }],
  validation: {
    me: { verdict: 'enum:pass|fail', pairs: [{ a: 'string', b: 'string', distinct_because: 'string' }] },
    ce: { verdict: 'enum:pass|fail', coverage: [{ element: 'string', category: 'string' }], gaps: 'string[]' },
    level: { verdict: 'enum:pass|fail', levels: [{ category: 'string', level: 'enum:strategic|tactical|operational' }] },
  },
  alternatives: [{ framework: 'string', categories: 'string[]', rejected_because: 'string' }],
};

const AGENT_SKELETONS = deepFreeze({
  complication: JSON.parse(JSON.stringify(COMPLICATION_SKELETON)),
  mece: JSON.parse(JSON.stringify(MECE_SKELETON)),
});

const RECORD_SKELETON = deepFreeze({
  schema: 'const:' + SCHEMA,
  topic: 'string',
  created: 'date',
  room_sources: [{ node_id: 'string', label: 'string' }],
  phase0: {
    explicit_request: 'string',
    implicit_need: 'string',
    success_state: 'string',
    domains: [{ name: 'string', role: 'enum:primary|adjacent|peripheral', confidence: 'enum:high|medium|low' }],
    complexity: 'enum:simple|moderate|complex',
    candidate_frameworks: [{ name: 'string', type: 'enum:time|structure|stakeholder|process|impact', why: 'string', weakness: 'string' }],
    constraints: [{ constraint: 'string', reframe: 'string' }],
  },
  phase1: {
    stated: {
      goals: 'string[]', constraints: 'string[]', history: 'string',
      stakeholders: 'string[]', prior_attempts: 'string[]', tone: 'string',
    },
    assumptions: [{ text: 'string', validity: 'enum:yes|no|partly', if_false: 'string' }],
    stakeholders: {
      direct: [{ name: 'string', interest: 'string' }],
      indirect: [{ name: 'string', interest: 'string' }],
      hidden: [{ name: 'string', interest: 'string' }],
    },
    baseline: { high: 'string[]', medium: 'string[]', low: 'string[]', gaps: 'string[]' },
    synthesis: { situation_inputs: 'string', complication_signals: 'string[]', question_direction: 'string' },
  },
  scqa: {
    situation: 'string',
    complication: JSON.parse(JSON.stringify(COMPLICATION_SKELETON)),
    question: 'string',
    rejected_questions: [{ text: 'string', why: 'string' }],
    question_confirmed: 'enum:kept|alternative|reworded',
  },
  mece: Object.assign(JSON.parse(JSON.stringify(MECE_SKELETON)), { cycles: 'integer', phase0_comparison: 'string' }),
  pyramid: {
    l1: { text: 'string', transforms_because: 'string' },
    l2: [{ category: 'string', insight: 'string', implication: 'string' }],
    l3: [{ category: 'string', points: [{ text: 'string', tag: 'string', suggests: 'string' }] }],
    validation: {
      vertical: 'enum:pass|fail', horizontal: 'enum:pass|fail', ordering: 'enum:pass|fail',
      scqa_alignment: 'enum:pass|fail', cycles: 'integer',
    },
  },
  errc: { eliminate: 'string', reduce: 'string', raise: 'string', create: 'string' },
  characterization: {
    type: 'enum:market gap|capability leverage|paradigm shift',
    value: 'enum:efficiency|differentiation|innovation',
    position: 'enum:first mover|fast follower|niche',
  },
  transparency: {
    isolation: 'enum:agent|same-context',
    isolation_reason: 'string|null',
    decisions: 'string[]',
    assumptions: 'string[]',
    limits: 'string[]',
  },
});

// ------------------------------------------------------------------ small helpers

function isPlainObject(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
function arr(v) {
  return Array.isArray(v) ? v : [];
}
function obj(v) {
  return isPlainObject(v) ? v : {};
}
function sha256Hex(s) {
  return crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
}
function joinPath(base, key) {
  if (typeof key === 'number') return base + '[' + key + ']';
  return base ? base + '.' + key : key;
}
function isValidDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, mo, d] = s.split('-').map(Number);
  if (mo < 1 || mo > 12 || d < 1) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

// Walk a value against a skeleton; push {path, reason} for every mismatch.
function checkShape(value, skel, p, out) {
  if (typeof skel === 'string') {
    if (skel === 'string') {
      if (typeof value !== 'string') out.push({ path: p, reason: 'expected a string' });
    } else if (skel === 'string[]') {
      if (!Array.isArray(value)) out.push({ path: p, reason: 'expected a list of strings' });
      else value.forEach((x, i) => { if (typeof x !== 'string') out.push({ path: joinPath(p, i), reason: 'expected a string' }); });
    } else if (skel === 'integer') {
      if (!Number.isInteger(value)) out.push({ path: p, reason: 'expected an integer' });
    } else if (skel === 'string|null') {
      if (value !== null && typeof value !== 'string') out.push({ path: p, reason: 'expected a string or null' });
    } else if (skel === 'date') {
      if (!isValidDate(value)) out.push({ path: p, reason: 'expected a real date YYYY-MM-DD' });
    } else if (skel.startsWith('const:')) {
      const want = skel.slice(6);
      if (value !== want) out.push({ path: p, reason: 'expected the value ' + want });
    } else if (skel.startsWith('enum:')) {
      const allowed = skel.slice(5).split('|');
      if (!allowed.includes(value)) out.push({ path: p, reason: 'expected one of ' + allowed.join(', ') });
    }
    return;
  }
  if (Array.isArray(skel)) {
    if (!Array.isArray(value)) {
      out.push({ path: p, reason: 'expected a list' });
      return;
    }
    value.forEach((x, i) => checkShape(x, skel[0], joinPath(p, i), out));
    return;
  }
  if (!isPlainObject(value)) {
    out.push({ path: p || '(record)', reason: 'expected an object' });
    return;
  }
  for (const k of Object.keys(skel)) {
    if (!Object.prototype.hasOwnProperty.call(value, k)) out.push({ path: joinPath(p, k), reason: 'missing key' });
    else checkShape(value[k], skel[k], joinPath(p, k), out);
  }
  for (const k of Object.keys(value)) {
    if (!Object.prototype.hasOwnProperty.call(skel, k)) out.push({ path: joinPath(p, k), reason: 'unknown key' });
  }
}

function countBound(list, min, max, p, out) {
  if (!Array.isArray(list)) return;
  if (list.length < min || list.length > max) {
    out.push({ path: p, reason: 'expected ' + (min === max ? String(min) : min + ' to ' + max) + ' items, got ' + list.length });
  }
}

// Every string value under v, with its path (keys are not checked).
function eachString(v, p, fn) {
  if (typeof v === 'string') fn(v, p);
  else if (Array.isArray(v)) v.forEach((x, i) => eachString(x, joinPath(p, i), fn));
  else if (isPlainObject(v)) for (const k of Object.keys(v)) eachString(v[k], joinPath(p, k), fn);
}

function paragraphCount(s) {
  return String(s).split(/\n[ \t]*\n/).filter((x) => x.trim().length > 0).length;
}

// ------------------------------------------------------------------ agent JSON (T5)

// The checks of an agent job beyond its key tree: counts and paragraph limits.
function agentExtras(job, value, prefix, out) {
  const v = obj(value);
  if (job === 'complication') {
    if (typeof v.complication === 'string') {
      if (v.complication.trim().length === 0) out.push({ path: joinPath(prefix, 'complication'), reason: 'empty complication' });
      else if (paragraphCount(v.complication) > 2) out.push({ path: joinPath(prefix, 'complication'), reason: 'more than 2 paragraphs' });
    }
    return;
  }
  countBound(v.categories, 2, 5, joinPath(prefix, 'categories'), out);
  arr(v.categories).forEach((c, i) => {
    const kq = obj(c).key_questions;
    if (Array.isArray(kq) && kq.length === 0) {
      out.push({ path: joinPath(joinPath(prefix, 'categories'), i) + '.key_questions', reason: 'expected at least 1 question' });
    }
  });
}

function validateAgentRecord(job, value) {
  const failures = [];
  if (job !== 'complication' && job !== 'mece') {
    return { ok: false, failures: [{ path: 'job', reason: 'unknown agent job ' + String(job) }] };
  }
  checkShape(value, AGENT_SKELETONS[job], '', failures);
  agentExtras(job, value, '', failures);
  return { ok: failures.length === 0, failures };
}

// ------------------------------------------------------------------ identity helpers

function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    const s = JSON.stringify(value);
    return s === undefined ? 'null' : s;
  }
  if (Array.isArray(value)) {
    return '[' + value.map((x) => (x === undefined || typeof x === 'function' ? 'null' : canonicalJson(x))).join(',') + ']';
  }
  const keys = Object.keys(value).sort();
  const parts = [];
  for (const k of keys) {
    const v = value[k];
    if (v === undefined || typeof v === 'function') continue;
    parts.push(JSON.stringify(k) + ':' + canonicalJson(v));
  }
  return '{' + parts.join(',') + '}';
}

function recordSha256(record) {
  return sha256Hex(canonicalJson(record));
}

function sessionIdFor(sha) {
  return 'pyramid-' + sha.slice(0, 16);
}

function slugStem(topic) {
  let s = String(topic == null ? '' : topic).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  s = s.replace(/^-+|-+$/g, '');
  s = s.slice(0, 40).replace(/^-+|-+$/g, '');
  return s.length === 0 ? 'pyramid' : s;
}

function identity(record) {
  const sha = recordSha256(record);
  const record12 = sha.slice(0, 12);
  const slug = slugStem(obj(record).topic) + '-' + record12;
  return {
    record_sha256: sha,
    record12,
    slug,
    section: 'opportunity-bank/' + slug,
    filename: slug + '.md',
    rel_path: 'opportunity-bank/' + slug + '/' + slug + '.md',
    h1: '# Opportunity pyramid: ' + obj(record).topic,
    session_id: sessionIdFor(sha),
  };
}

function optionId(n, name) {
  return 'cand-' + n + '-' + sha256Hex(name).slice(0, 8);
}

function candidateName(l2item) {
  const s = obj(l2item).implication;
  return typeof s === 'string' ? s.trim() : '';
}

function candidates(record) {
  return arr(obj(obj(record).pyramid).l2).map((item, i) => {
    const name = candidateName(item);
    return { n: i + 1, name, option_id: optionId(i + 1, name), category: obj(item).category };
  });
}

function gateId(record12, card, attempt) {
  return 'opp-pyramid-' + record12 + '-c' + card + '-a' + attempt;
}

const GATE_ID_RE = /^opp-pyramid-([0-9a-f]{12})-c([12])-a([1-9][0-9]?)$/;
function parseGateId(id) {
  if (typeof id !== 'string') return null;
  const mt = GATE_ID_RE.exec(id);
  if (!mt) return null;
  const attempt = Number(mt[3]);
  if (attempt < 1 || attempt > ATTEMPT_MAX) return null;
  return { record12: mt[1], card: Number(mt[2]), attempt };
}

// ------------------------------------------------------------------ the 10 checks (T4)

const ROOM_TAG_RE = /^room:(.+)$/;
const DIGIT_RE = /[0-9]/;
const STYLE_RE = /[\u2013\u2014\u2500-\u257F]|\p{Extended_Pictographic}/u;
const CONTROL_RE = /[\u0000-\u001F\u007F]/;

function checkRecord(record) {
  const failures = [];
  const add = (rule, p, reason) => failures.push({ rule, path: p, reason });

  // Rule 1: schema shape, types, enums and bounds (design 4.1).
  if (!isPlainObject(record)) {
    add(1, '(record)', 'expected an object');
    return { ok: false, failures };
  }
  const shape = [];
  checkShape(record, RECORD_SKELETON, '', shape);
  for (const f of shape) add(1, f.path, f.reason);
  const r = record;
  if (typeof r.topic === 'string' && (r.topic.length < 3 || r.topic.length > 120)) {
    add(1, 'topic', 'expected 3 to 120 characters, got ' + r.topic.length);
  }
  const b1 = [];
  countBound(r.room_sources, 0, 20, 'room_sources', b1);
  countBound(obj(r.phase0).candidate_frameworks, 2, 3, 'phase0.candidate_frameworks', b1);
  countBound(obj(r.scqa).rejected_questions, 2, 2, 'scqa.rejected_questions', b1);
  for (const f of b1) add(1, f.path, f.reason);
  arr(r.room_sources).forEach((s, i) => {
    if (typeof obj(s).node_id === 'string' && obj(s).node_id.trim().length === 0) add(1, 'room_sources[' + i + '].node_id', 'empty node id');
  });
  // The agent parts: their key trees are in RECORD_SKELETON; the extras are checked here.
  const extras = [];
  agentExtras('complication', obj(r.scqa).complication, 'scqa.complication', extras);
  agentExtras('mece', r.mece, 'mece', extras);
  for (const f of extras) add(1, f.path, f.reason);
  if (Number.isInteger(obj(r.mece).cycles) && (r.mece.cycles < 1 || r.mece.cycles > MAX_CYCLES)) {
    add(1, 'mece.cycles', 'expected 1 to ' + MAX_CYCLES);
  }
  const pv = obj(obj(r.pyramid).validation);
  if (Number.isInteger(pv.cycles) && (pv.cycles < 1 || pv.cycles > MAX_CYCLES)) {
    add(1, 'pyramid.validation.cycles', 'expected 1 to ' + MAX_CYCLES);
  }
  const tr = obj(r.transparency);
  if (tr.isolation === 'same-context' && !(typeof tr.isolation_reason === 'string' && tr.isolation_reason.trim().length > 0)) {
    add(1, 'transparency.isolation_reason', 'a reason is required when isolation is same-context');
  }
  if (tr.isolation === 'agent' && tr.isolation_reason !== null) {
    add(1, 'transparency.isolation_reason', 'expected null when isolation is agent');
  }

  // Rule 2: the closed no-answer lexicon over every string value.
  eachString(r, '', (s, p) => {
    const low = s.toLowerCase();
    for (const phrase of NO_ANSWER_LEXICON) {
      if (low.includes(phrase)) add(2, p, 'holds the phrase "' + phrase + '"');
    }
  });

  // Rule 3 and rule 4 walk the L3 points.
  const sourceIds = new Set(arr(r.room_sources).map((s) => obj(s).node_id).filter((x) => typeof x === 'string'));
  const l3 = arr(obj(r.pyramid).l3);
  l3.forEach((g, gi) => {
    arr(obj(g).points).forEach((pt, pi) => {
      const p = 'pyramid.l3[' + gi + '].points[' + pi + ']';
      const tag = obj(pt).tag;
      let isReasoning = false;
      if (tag === 'reasoning') {
        isReasoning = true;
      } else if (typeof tag === 'string' && ROOM_TAG_RE.test(tag)) {
        const id = ROOM_TAG_RE.exec(tag)[1];
        if (!sourceIds.has(id)) add(3, p + '.tag', 'room source ' + id + ' is not in room_sources');
      } else {
        add(3, p + '.tag', 'expected reasoning or room:<node_id>');
      }
      // Rule 4: no digit on a reasoning line.
      if (isReasoning) {
        for (const k of ['text', 'suggests']) {
          if (typeof obj(pt)[k] === 'string' && DIGIT_RE.test(pt[k])) add(4, p + '.' + k, 'a reasoning line holds a digit');
        }
      }
    });
  });
  // Rule 4: no digit in any l2 or l1 string.
  eachString(obj(r.pyramid).l1, 'pyramid.l1', (s, p) => { if (DIGIT_RE.test(s)) add(4, p, 'an L1 string holds a digit'); });
  eachString(obj(r.pyramid).l2, 'pyramid.l2', (s, p) => { if (DIGIT_RE.test(s)) add(4, p, 'an L2 string holds a digit'); });

  // Rule 5: counts.
  const cats = arr(obj(r.mece).categories);
  const l2 = arr(obj(r.pyramid).l2);
  if (cats.length < 2 || cats.length > 5) add(5, 'mece.categories', 'expected 2 to 5 categories, got ' + cats.length);
  if (l2.length !== cats.length) add(5, 'pyramid.l2', 'expected ' + cats.length + ' items (one per category), got ' + l2.length);
  if (l3.length !== cats.length) add(5, 'pyramid.l3', 'expected ' + cats.length + ' groups (one per category), got ' + l3.length);
  l3.forEach((g, gi) => {
    const n = arr(obj(g).points).length;
    if (n < 2 || n > 4) add(5, 'pyramid.l3[' + gi + '].points', 'expected 2 to 4 points, got ' + n);
  });

  // Rule 6: candidate names (the trimmed L2 implication): distinct, 1 to NAME_MAX characters,
  // and no two names with one OPPORTUNITY_NODE_ID for the record's sessionId.
  const sid = sessionIdFor(recordSha256(r));
  const seenName = new Map();
  const seenNode = new Map();
  l2.forEach((item, i) => {
    const p = 'pyramid.l2[' + i + '].implication';
    if (typeof obj(item).implication !== 'string') return; // reported by rule 1
    const name = candidateName(item);
    if (name.length < 1 || name.length > NAME_MAX) {
      add(6, p, 'expected 1 to ' + NAME_MAX + ' characters after trim, got ' + name.length);
      return;
    }
    if (seenName.has(name)) {
      add(6, p, 'the same candidate name as pyramid.l2[' + seenName.get(name) + ']');
      return;
    }
    seenName.set(name, i);
    const nodeId = navigation.OPPORTUNITY_NODE_ID(sid, name);
    if (seenNode.has(nodeId)) {
      add(6, p, 'the same OPPORTUNITY_NODE_ID as pyramid.l2[' + seenNode.get(nodeId) + '] (' + nodeId + ')');
      return;
    }
    seenNode.set(nodeId, i);
  });

  // Rule 7: cycles 1 to 3; a fail verdict at cycle 3 needs at least one limits line.
  const mece = obj(r.mece);
  const mv = obj(mece.validation);
  const limits = arr(tr.limits).filter((x) => typeof x === 'string' && x.trim().length > 0);
  for (const [p, c] of [['mece.cycles', mece.cycles], ['pyramid.validation.cycles', pv.cycles]]) {
    if (!(Number.isInteger(c) && c >= 1 && c <= MAX_CYCLES)) add(7, p, 'expected a cycle count of 1 to ' + MAX_CYCLES);
  }
  const meceFail = ['me', 'ce', 'level'].some((k) => obj(mv[k]).verdict === 'fail');
  if (mece.cycles === MAX_CYCLES && meceFail && limits.length === 0) {
    add(7, 'transparency.limits', 'a MECE fail verdict at cycle 3 needs at least one limits line');
  }
  const pyrFail = ['vertical', 'horizontal', 'ordering', 'scqa_alignment'].some((k) => pv[k] === 'fail');
  if (pv.cycles === MAX_CYCLES && pyrFail && limits.length === 0) {
    add(7, 'transparency.limits', 'a pyramid fail verdict at cycle 3 needs at least one limits line');
  }

  // Rule 8: style. No em dash, en dash, box-drawing character or emoji in any string.
  eachString(r, '', (s, p) => {
    if (STYLE_RE.test(s)) add(8, p, 'holds an em dash, an en dash, a box-drawing character or an emoji');
  });

  // Rule 9: the MECE step got the confirmed question.
  if (mece.input_question !== obj(r.scqa).question) add(9, 'mece.input_question', 'differs from scqa.question');

  // Rule 10: the topic is one line.
  if (typeof r.topic === 'string' && CONTROL_RE.test(r.topic)) add(10, 'topic', 'holds a control character');

  return { ok: failures.length === 0, failures };
}

// ------------------------------------------------------------------ cards (5.1)

function buildCard(record, card, attempt) {
  if (card !== 1 && card !== 2) return { ok: false, reason: 'invalid_card' };
  if (!Number.isInteger(attempt) || attempt < 1 || attempt > ATTEMPT_MAX) return { ok: false, reason: 'invalid_attempt' };
  const cands = candidates(record);
  const record12 = recordSha256(record).slice(0, 12);
  let options;
  let approving;
  if (card === 1) {
    const mine = cands.slice(0, 2);
    options = mine.map((c) => ({ id: c.option_id, label: c.name }))
      .concat([Object.assign({}, OPTION_PYRAMID_ONLY), Object.assign({}, OPTION_FILE_NOTHING)]);
    approving = mine.map((c) => c.option_id).concat([OPTION_PYRAMID_ONLY.id]);
  } else {
    if (cands.length < 3 || cands.length > 5) return { ok: false, reason: 'card_not_needed' };
    const mine = cands.slice(2, 5);
    options = mine.map((c) => ({ id: c.option_id, label: c.name })).concat([Object.assign({}, OPTION_SKIP_THESE)]);
    approving = mine.map((c) => c.option_id);
  }
  return {
    ok: true,
    args: {
      gate_id: gateId(record12, card, attempt),
      header: CARD_HEADER,
      kind: 'general',
      select_mode: 'multi',
      options,
      approving,
    },
  };
}

// ------------------------------------------------------------------ answer meaning (5.2)
// The gate (R14.3) already requires: approve names at least one approving id; reject and
// defer name none. An answer that breaks that rule does not match the card (gate_mismatch).

function answerMeaning(card, verdict, chosenIds, cardArgs) {
  const args = obj(cardArgs);
  const parsed = parseGateId(args.gate_id);
  if (!parsed || parsed.card !== card) return { ok: false, reason: 'gate_mismatch' };
  const optionIds = arr(args.options).map((o) => obj(o).id);
  const approving = new Set(arr(args.approving));
  const chosen = arr(chosenIds);
  if (chosen.length === 0 || chosen.some((id) => !optionIds.includes(id))) return { ok: false, reason: 'gate_mismatch' };
  if (verdict !== 'approve' && verdict !== 'reject' && verdict !== 'defer') return { ok: false, reason: 'gate_mismatch' };
  const chosenApproving = chosen.filter((id) => approving.has(id));
  const chosenOther = chosen.filter((id) => !approving.has(id));
  const candidateIds = optionIds.filter((id) => typeof id === 'string' && id.startsWith('cand-') && chosen.includes(id));

  if (verdict === 'approve') {
    if (chosenApproving.length === 0) return { ok: false, reason: 'gate_mismatch' };
    if (chosenOther.length > 0) return { ok: false, reason: 'gate_mixed_answer' };
    if (card === 1) return { ok: true, files_pyramid: true, candidate_ids: candidateIds };
    return { ok: true, files_pyramid: false, candidate_ids: candidateIds };
  }
  // reject or defer
  if (chosenApproving.length > 0) return { ok: false, reason: 'gate_mismatch' };
  if (card === 1) return { ok: false, reason: 'gate_not_approved' };
  return { ok: true, files_pyramid: false, candidate_ids: [] };
}

// ------------------------------------------------------------------ renderer (4.4, 8.2)
// The script calls renderArtifact only on a record that passed checkRecord; the renderer does
// not check again. Plain markdown in house style; the only fixed sentences are the ones below.

// A frontmatter value with a colon, a parenthesis or an at sign is quoted with double quotes.
function fmValue(v) {
  const s = String(v);
  return /[:()@]/.test(s) ? '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"' : s;
}

// One line of text for a list item: internal line breaks become spaces.
function oneLine(v) {
  return String(v == null ? '' : v).replace(/\s*\n\s*/g, ' ').trim();
}

function bullets(list, indent) {
  const pad = indent || '';
  const items = arr(list);
  if (items.length === 0) return [pad + '- none recorded'];
  return items.map((x) => pad + '- ' + oneLine(x));
}

function evidenceBasis(record) {
  const anyRoom = arr(obj(obj(record).pyramid).l3).some((g) => arr(obj(g).points).some((pt) => typeof obj(pt).tag === 'string' && pt.tag.startsWith('room:')));
  return anyRoom ? 'reasoning+room' : 'reasoning';
}

function renderFrontmatter(record) {
  const r = obj(record);
  const rows = [
    ['type', 'opportunity-pyramid'],
    ['methodology', 'structure-argument'],
    ['mode', 'opportunity'],
    ['status', 'hypothesis'],
    ['created', r.created],
    ['record_sha256', recordSha256(record)],
    ['isolation', obj(r.transparency).isolation],
    ['mece_cycles', obj(r.mece).cycles],
    ['pyramid_cycles', obj(obj(r.pyramid).validation).cycles],
    ['evidence_basis', evidenceBasis(record)],
    ['method_source', 'method-text'],
    ['theo_recipe', THEO_RECIPE],
    ['owner_text_sha256', OWNER_TEXT_SHA256],
  ];
  return '---\n' + rows.map(([k, v]) => k + ': ' + fmValue(v)).join('\n') + '\n---\n';
}

function renderBody(record) {
  const r = obj(record);
  const p0 = obj(r.phase0);
  const p1 = obj(r.phase1);
  const st = obj(p1.stated);
  const sq = obj(r.scqa);
  const comp = obj(sq.complication);
  const th = obj(comp.worksheet);
  const mece = obj(r.mece);
  const mt = obj(mece.worksheet);
  const mv = obj(mece.validation);
  const py = obj(r.pyramid);
  const l1 = obj(py.l1);
  const pv = obj(py.validation);
  const errc = obj(r.errc);
  const ch = obj(r.characterization);
  const tr = obj(r.transparency);
  const L = [];

  L.push(identity(record).h1, '');

  L.push('## Summary', '');
  L.push(oneLine(l1.text), '');
  L.push('Why it transforms the problem: ' + oneLine(l1.transforms_because), '');
  L.push('Confirmed question: ' + oneLine(sq.question), '');
  L.push(HYPOTHESIS_LINE, '');

  L.push('## Phase 0: Pre-analysis', '');
  L.push('- Explicit request: ' + oneLine(p0.explicit_request));
  L.push('- Implicit need: ' + oneLine(p0.implicit_need));
  L.push('- Success state: ' + oneLine(p0.success_state));
  L.push('- Complexity: ' + oneLine(p0.complexity), '');
  L.push('### Domains', '');
  L.push(...(arr(p0.domains).length === 0 ? ['- none recorded']
    : arr(p0.domains).map((d) => '- ' + oneLine(obj(d).name) + ' (role ' + oneLine(obj(d).role) + ', confidence ' + oneLine(obj(d).confidence) + ')')), '');
  L.push('### Candidate frameworks', '');
  L.push(...arr(p0.candidate_frameworks).map((f) => '- ' + oneLine(obj(f).name) + ' (' + oneLine(obj(f).type) + '): '
    + oneLine(obj(f).why) + '. Weakness: ' + oneLine(obj(f).weakness)), '');
  L.push('### Constraints', '');
  L.push(...(arr(p0.constraints).length === 0 ? ['- none recorded']
    : arr(p0.constraints).map((c) => '- ' + oneLine(obj(c).constraint) + '. Reframe: ' + oneLine(obj(c).reframe))), '');

  L.push('## Phase 1: Context discovery', '');
  L.push('### Stated context', '');
  L.push('- Goals:', ...bullets(st.goals, '  '));
  L.push('- Constraints:', ...bullets(st.constraints, '  '));
  L.push('- History: ' + oneLine(st.history));
  L.push('- Stakeholders:', ...bullets(st.stakeholders, '  '));
  L.push('- Prior attempts:', ...bullets(st.prior_attempts, '  '));
  L.push('- Tone: ' + oneLine(st.tone), '');
  L.push('### Assumptions', '');
  L.push(...(arr(p1.assumptions).length === 0 ? ['- none recorded']
    : arr(p1.assumptions).map((a) => '- ' + oneLine(obj(a).text) + ' (valid: ' + oneLine(obj(a).validity) + '). If false: ' + oneLine(obj(a).if_false))), '');
  L.push('### Stakeholders', '');
  for (const k of ['direct', 'indirect', 'hidden']) {
    const list = arr(obj(p1.stakeholders)[k]);
    L.push('- ' + k.charAt(0).toUpperCase() + k.slice(1) + ':');
    L.push(...(list.length === 0 ? ['  - none recorded'] : list.map((s) => '  - ' + oneLine(obj(s).name) + ': ' + oneLine(obj(s).interest))));
  }
  L.push('');
  L.push('### Knowledge baseline', '');
  for (const k of ['high', 'medium', 'low']) {
    L.push('- ' + k.charAt(0).toUpperCase() + k.slice(1) + ' confidence:', ...bullets(obj(p1.baseline)[k], '  '));
  }
  L.push('- Gaps:', ...bullets(obj(p1.baseline).gaps, '  '), '');
  L.push('### Synthesis', '');
  L.push('- Situation inputs: ' + oneLine(obj(p1.synthesis).situation_inputs));
  L.push('- Complication signals:', ...bullets(obj(p1.synthesis).complication_signals, '  '));
  L.push('- Question direction: ' + oneLine(obj(p1.synthesis).question_direction), '');

  L.push('## Phase 2: SCQA', '');
  L.push('### Situation', '', oneLine(sq.situation), '');
  L.push('### Complication', '');
  L.push(...String(comp.complication == null ? '' : comp.complication).split(/\n[ \t]*\n/).map(oneLine).filter((x) => x.length > 0)
    .reduce((acc, para) => acc.concat([para, '']), []));
  L.push('- Paradox type: ' + oneLine(comp.paradox_type));
  L.push('- Conventional view: ' + oneLine(comp.conventional_view));
  L.push('- Reframed view: ' + oneLine(comp.reframed_view), '');
  L.push('Complication worksheet:', '');
  for (const [k, label] of [['obvious', 'Obvious reading'], ['opposite', 'Opposite'], ['unquestioned_assumption', 'Unquestioned assumption'],
    ['contrarian', 'Contrarian view'], ['hidden_tension', 'Hidden tension'], ['opportunity_signal', 'Opportunity signal'], ['synthesis', 'Synthesis']]) {
    L.push('- ' + label + ': ' + oneLine(th[k]));
  }
  L.push('');
  L.push('### Question', '', oneLine(sq.question), '');
  L.push('Question status: ' + oneLine(sq.question_confirmed), '');
  L.push('### Rejected questions', '');
  L.push(...arr(sq.rejected_questions).map((q) => '- ' + oneLine(obj(q).text) + ' Why not: ' + oneLine(obj(q).why)), '');

  L.push('## Phase 3: MECE categories', '');
  L.push('- Framework: ' + oneLine(mece.framework_name) + ' (' + oneLine(mece.framework_type) + ')');
  L.push('- Cycles: ' + oneLine(mece.cycles), '');
  L.push('### Categories', '');
  arr(mece.categories).forEach((c, i) => {
    const cc = obj(c);
    L.push('- ' + (i + 1) + '. ' + oneLine(cc.name) + ': ' + oneLine(cc.scope));
    L.push('  - Rationale: ' + oneLine(cc.rationale));
    L.push('  - Key questions:', ...bullets(cc.key_questions, '    '));
  });
  L.push('');
  L.push('### Validation', '');
  L.push('- Mutually exclusive: ' + oneLine(obj(mv.me).verdict));
  L.push(...arr(obj(mv.me).pairs).map((p) => '  - ' + oneLine(obj(p).a) + ' and ' + oneLine(obj(p).b) + ': ' + oneLine(obj(p).distinct_because)));
  L.push('- Collectively exhaustive: ' + oneLine(obj(mv.ce).verdict));
  L.push(...arr(obj(mv.ce).coverage).map((c) => '  - ' + oneLine(obj(c).element) + ' in ' + oneLine(obj(c).category)));
  L.push('  - Gaps:', ...bullets(obj(mv.ce).gaps, '    '));
  L.push('- Same level: ' + oneLine(obj(mv.level).verdict));
  L.push(...arr(obj(mv.level).levels).map((x) => '  - ' + oneLine(obj(x).category) + ': ' + oneLine(obj(x).level)), '');
  L.push('### Structure worksheet', '');
  for (const [k, label] of [['first_principles', 'First principles'], ['framework_application', 'Framework application'],
    ['exhaustiveness', 'Exhaustiveness'], ['exclusivity', 'Exclusivity'], ['abstraction', 'Abstraction'],
    ['refinement', 'Refinement'], ['alternative', 'Alternative'], ['final', 'Final']]) {
    L.push('- ' + label + ': ' + oneLine(mt[k]));
  }
  L.push('');
  L.push('### Comparison with Phase 0', '', oneLine(mece.phase0_comparison), '');
  L.push('### Alternatives considered', '');
  L.push(...(arr(mece.alternatives).length === 0 ? ['- none recorded']
    : arr(mece.alternatives).map((a) => '- ' + oneLine(obj(a).framework) + ' (' + arr(obj(a).categories).map(oneLine).join(', ')
      + '). Set aside because: ' + oneLine(obj(a).rejected_because))), '');

  L.push('## Phase 4: The pyramid', '');
  L.push('- L1: ' + oneLine(l1.text));
  L.push('  Transforms because: ' + oneLine(l1.transforms_because));
  const groups = arr(py.l3);
  arr(py.l2).forEach((x, i) => {
    const xx = obj(x);
    L.push('  - L2 ' + oneLine(xx.category) + ': ' + oneLine(xx.insight));
    L.push('    Implication: ' + oneLine(xx.implication));
    for (const pt of arr(obj(groups[i]).points)) {
      L.push('    - [' + oneLine(obj(pt).tag) + '] ' + oneLine(obj(pt).text));
      L.push('      Suggests: ' + oneLine(obj(pt).suggests));
    }
  });
  L.push('');

  L.push('## Opportunity framing', '');
  L.push('- Eliminate: ' + oneLine(errc.eliminate));
  L.push('- Reduce: ' + oneLine(errc.reduce));
  L.push('- Raise: ' + oneLine(errc.raise));
  L.push('- Create: ' + oneLine(errc.create), '');
  L.push('- Type: ' + oneLine(ch.type));
  L.push('- Value: ' + oneLine(ch.value));
  L.push('- Position: ' + oneLine(ch.position), '');

  L.push('## Reasoning transparency', '');
  if (tr.isolation === 'same-context') {
    L.push(ISOLATION_LINE_SAME, '', 'Reason: ' + oneLine(tr.isolation_reason), '');
  } else {
    L.push(ISOLATION_LINE_AGENT, '');
  }
  L.push('### Key reasoning decisions', '', ...bullets(tr.decisions), '');
  L.push('### Assumptions made', '', ...bullets(tr.assumptions), '');
  L.push('### Limits', '', ...bullets(tr.limits), '');

  L.push('## Quality checklist', '');
  L.push('Deterministic checks (all passed before filing):', '');
  for (const name of ['schema shape, types and enums', 'no-answer phrase list', 'evidence tags', 'no digit on a reasoning line',
    'category and point counts', 'distinct candidate names', 'cycle counts', 'house style', 'the MECE step got the confirmed question',
    'one-line topic']) {
    L.push('- passed: ' + name);
  }
  L.push('');
  L.push('Model verdicts, as recorded:', '');
  L.push('- MECE: mutually exclusive: ' + oneLine(obj(mv.me).verdict) + '; collectively exhaustive: ' + oneLine(obj(mv.ce).verdict)
    + '; same level: ' + oneLine(obj(mv.level).verdict) + '; cycles: ' + oneLine(mece.cycles));
  L.push('- Pyramid: vertical: ' + oneLine(pv.vertical) + '; horizontal: ' + oneLine(pv.horizontal) + '; ordering: ' + oneLine(pv.ordering)
    + '; SCQA alignment: ' + oneLine(pv.scqa_alignment) + '; cycles: ' + oneLine(pv.cycles), '');

  L.push('## Method', '');
  L.push(METHOD_LINE, '');
  L.push('- Method text sha256: ' + OWNER_TEXT_SHA256);
  L.push('- Theo recipe: ' + THEO_RECIPE + ', read at authoring time; no Theo call at run time.');
  return L.join('\n') + '\n';
}

function renderArtifact(record, opts) {
  const withFm = !(opts && opts.frontmatter === false);
  const body = renderBody(record);
  return withFm ? renderFrontmatter(record) + '\n' + body : body;
}

module.exports = {
  SCHEMA,
  NAME_MAX,
  MAX_CYCLES,
  ATTEMPT_MAX,
  CARD_HEADER,
  METHOD_LINE,
  OWNER_TEXT_SHA256,
  THEO_RECIPE,
  NO_ANSWER_LEXICON,
  RECORD_SKELETON,
  AGENT_SKELETONS,
  checkRecord,
  validateAgentRecord,
  canonicalJson,
  recordSha256,
  identity,
  candidates,
  optionId,
  gateId,
  parseGateId,
  buildCard,
  answerMeaning,
  renderArtifact,
};
