'use strict';
/*
 * lib/core/room-hub.cjs
 *
 * Phase 415 design slice S2 (plan 415-05): the deterministic renderer of a room's AGENTS.md
 * and ONTOLOGY.md generated blocks, from the room's own records, and (plan 415-06) their writer.
 *
 * Owner rulings: 1 (AGENTS.md is a core room file), 2 (routing comes from the room's own
 * records), 6 (the kinds of knowledge are first class, presence only, no counts). Research
 * constraint: no model writes the generated block, so this file is a pure function of
 * local records.
 *
 * Exports:
 *   readHubInputs(roomDir)   local reads only; never throws; a missing or unreadable room.db
 *                            gives kinds 'unknown' and dbReadable false.
 *   renderAgentsMd(inputs)   pure: { block, body, fingerprint }.
 *   renderOntologyMd(inputs) pure: { block, body, fingerprint }.
 *   hubFingerprint(body)     sha256 hex of the generated body (every block line except the
 *                            sentinels and the meta line). The same value serves "skip when
 *                            unchanged" and the hand-edit check in plan 415-06.
 *   readHubTerms(db)         [{ id, name, aliases, status }] for concept nodes (no means).
 *   writeHubFiles(roomDir)   plan 415-06: the one writer of AGENTS.md and ONTOLOGY.md (see the writer section).
 *   writeRoomClaudeMd(roomDir)       plan 415-07: the per-room CLAUDE.md with its @AGENTS.md line (ruling 11).
 *   ensureRoomHub(roomDir, opts)     plan 415-07: the one fail-soft helper every room-open path calls.
 *   HUB_GENERATOR_VERSION    integer; bump it when template text changes.
 *   HUB_BLOCK_CAP_BYTES      3072, the cap of the generated AGENTS.md block.
 *
 * Layout: every generated line (title, purpose statement, headings, the "Owner's routing"
 * or "Owner notes" heading) sits inside the generated block; the meta line is the last
 * line inside it. Only the hand pair sits outside (the writer adds it).
 *
 * What never enters a block: claim text, artifact bodies, counts, personal names. The
 * governing question is the one owner sentence; it passes scrub (feyminto/brief.cjs) and
 * the name rule (any whole word that equals a person node's name, or a 3+ letter token of
 * it, hides the line). Presence queries are SELECT 1 ... LIMIT 1. No SQL here reads the
 * claim text or statement properties.
 *
 * Canon Part 8: local reads only. No network, no Brain or Theo call, no lib/mcp module, no
 * zod, and not the Part 8 room lexicon loader (it reads and writes the lexicon cache file). Canon Part 9: room.db is opened read-only through
 * navigation.openRoomDbReadOnlyForCaller and closed in finally. Core readers only: the MCP
 * sensors module is not used.
 *
 * No em or en dashes in this file (CLAUDE.md rule); hyphens only.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const sentinel = require('./sentinel-block.cjs');

// Plan 415-14 (R2-m5): 1 -> 2, the bias row gains the graph_query pointer when the room holds a bias.
const HUB_GENERATOR_VERSION = 2;
const HUB_BLOCK_CAP_BYTES = 3072;

const TEMPLATE_DIR = path.join(__dirname, '..', '..', 'templates', 'room-hub');

// Plan 415-14 (design 415 S5 "Bias" bullet 6, R2-m5): the neutral bias row of the AGENTS.md
// template, and the row that replaces it when the room holds a bias node (kinds.bias yes).
const BIAS_ROW_NEUTRAL = "| What may bias this room's reasoning? | ONTOLOGY.md kinds, Bias | same |";
const BIAS_ROW_POINTER = "| What may bias this room's reasoning? | graph_query on the bias nodes; ONTOLOGY.md kinds, Bias | ONTOLOGY.md kinds, Bias |";
const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);

const KIND_KEYS = Object.freeze(['claim', 'fact', 'assumption', 'bias', 'job', 'decision', 'assumption_to_change', 'room_term']);
const PRESENT = 'yes';
const ABSENT = 'none yet';
const UNKNOWN = 'unknown';

// Presence queries. Ids and types only; no property that holds owner prose is read.
const CLAIM_TYPES_SQL = "('claim','CausalClaim')";
const ASSUMPTION_NODE_SQL = "(n.type = 'assumption' OR (n.type IN " + CLAIM_TYPES_SQL
  + " AND json_extract(n.properties, '$.knowledge_type') = 'assumption'))";
const KIND_SQL = Object.freeze({
  claim: 'SELECT 1 AS x FROM nodes WHERE type IN ' + CLAIM_TYPES_SQL + ' LIMIT 1',
  fact: 'SELECT 1 AS x FROM nodes WHERE type IN ' + CLAIM_TYPES_SQL
    + " AND json_extract(properties, '$.knowledge_type') IN ('fact','causal') LIMIT 1",
  assumption: 'SELECT 1 AS x FROM nodes n WHERE ' + ASSUMPTION_NODE_SQL + ' LIMIT 1',
  bias: "SELECT 1 AS x FROM nodes WHERE type = 'bias' LIMIT 1",
  decision: "SELECT 1 AS x FROM nodes WHERE type = 'decision' LIMIT 1",
  room_term: "SELECT 1 AS x FROM nodes WHERE type = 'concept' LIMIT 1",
});

// ---- small pure helpers --------------------------------------------------------------------------------------------

function oneLine(s) {
  return String(s === undefined || s === null ? '' : s).replace(/\s+/g, ' ').trim();
}
function noDash(s) { return String(s).split(EM).join('-').split(EN).join('-'); }
function clean(s, max) {
  let t = noDash(oneLine(s));
  if (typeof max === 'number' && t.length > max) t = t.slice(0, max - 3) + '...';
  return t;
}
// A table cell: one line, no pipe, no dash.
function cell(s, max) { return clean(s, max).split('|').join('/'); }
function isNonEmptyString(v) { return typeof v === 'string' && v.length > 0; }
function byKey(a, b) { return a < b ? -1 : (a > b ? 1 : 0); }
function sha256Hex(text) { return crypto.createHash('sha256').update(String(text), 'utf8').digest('hex'); }

function hubFingerprint(bodyText) { return sha256Hex(bodyText); }

function frontmatter(text) {
  const m = String(text).match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const out = {};
  m[1].split(/\r?\n/).forEach((ln) => {
    const k = ln.match(/^([A-Za-z_][A-Za-z0-9_-]*):\s*(.*)$/);
    if (k) out[k[1]] = k[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  });
  return out;
}
function readFrontmatter(file) {
  try { return frontmatter(fs.readFileSync(file, 'utf8')); } catch (_e) { return null; }
}
function isUnsetWord(v) {
  return !isNonEmptyString(v) || /^(null|none|unknown|untitled|~)$/i.test(v.trim());
}

// Words of a text, lower case, letters and digits only.
function words(text) {
  return String(text || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}
// The name rule (R2-m2): a name matches when the whole name equals a whole-word run of the
// text, or any token of it with 3 or more letters equals a whole word of the text. Fail
// closed: a false match only hides a line.
function holdsPersonName(text, names) {
  const w = words(text);
  if (w.length === 0) return false;
  const set = new Set(w);
  const padded = ' ' + w.join(' ') + ' ';
  for (const name of names || []) {
    const toks = words(name);
    if (toks.length === 0) continue;
    if (padded.indexOf(' ' + toks.join(' ') + ' ') !== -1) return true;
    for (const t of toks) {
      if ((t.match(/\p{L}/gu) || []).length >= 3 && set.has(t)) return true;
    }
  }
  return false;
}

// ---- readers -------------------------------------------------------------------------------------------------------

function assumptionToChangePresence(db, navigation) {
  try {
    const open = navigation.findAssumptionsToChange(db)
      .some((r) => r.state === 'to_change' || r.state === 'replacement_pending');
    return open ? PRESENT : ABSENT;
  } catch (_e) {
    return UNKNOWN;
  }
}

function presence(db, sql) {
  try { return db.prepare(sql).get() ? PRESENT : ABSENT; } catch (_e) { return UNKNOWN; }
}

function personNames(db) {
  try {
    return db.prepare("SELECT json_extract(properties, '$.name') AS name FROM nodes WHERE type = 'person'").all()
      .map((r) => r.name).filter(isNonEmptyString);
  } catch (_e) {
    // Fail closed: names that cannot be read mean the question line is hidden.
    return null;
  }
}

function parseProps(raw) {
  try {
    const p = JSON.parse(raw || '{}');
    return p && typeof p === 'object' && !Array.isArray(p) ? p : {};
  } catch (_e) { return {}; }
}

function conceptRows(db) {
  return db.prepare("SELECT id, properties, review_status FROM nodes WHERE type = 'concept' ORDER BY id").all();
}
function supersedingNames(db, byId) {
  const out = {};
  const rows = db.prepare("SELECT source, target FROM edges WHERE type = 'SUPERSEDES' ORDER BY source, target").all();
  rows.forEach((r) => {
    if (!byId[r.target] || !byId[r.source]) return;
    (out[r.target] = out[r.target] || []).push(byId[r.source].name);
  });
  return out;
}

// readHubTerms(db) -> [{ id, name, aliases, status }] for concept nodes. status is superseded
// (review_status superseded, or an inbound SUPERSEDES from another concept), confirmed, or
// proposed. No means. Never throws; [] on any failure.
function readHubTerms(db) {
  try {
    const rows = conceptRows(db);
    const byId = {};
    const list = rows.map((r) => {
      const p = parseProps(r.properties);
      const t = {
        id: r.id,
        name: isNonEmptyString(p.name) ? p.name : r.id,
        aliases: Array.isArray(p.aliases) ? p.aliases.filter(isNonEmptyString) : [],
        status: r.review_status === 'confirmed' ? 'confirmed' : 'proposed',
        _review: r.review_status,
      };
      byId[r.id] = t;
      return t;
    });
    let sup = {};
    try { sup = supersedingNames(db, byId); } catch (_e) { sup = {}; }
    return list.map((t) => ({
      id: t.id,
      name: t.name,
      aliases: t.aliases,
      status: (t._review === 'superseded' || sup[t.id]) ? 'superseded' : t.status,
    }));
  } catch (_e) {
    return [];
  }
}

// The full concept rows for ONTOLOGY.md section 2.
function readConcepts(db, persons) {
  const rows = conceptRows(db);
  const byId = {};
  const list = rows.map((r) => {
    const p = parseProps(r.properties);
    const c = {
      id: r.id,
      name: isNonEmptyString(p.name) ? p.name : r.id,
      aliases: Array.isArray(p.aliases) ? p.aliases.filter(isNonEmptyString).slice().sort(byKey) : [],
      means: isNonEmptyString(p.means) ? p.means : null,
      kind: isNonEmptyString(p.kind) ? p.kind : null,
      from: isNonEmptyString(p.from) ? p.from : null,
      confirmed: r.review_status === 'confirmed',
      superseded: r.review_status === 'superseded',
      home: null,
      broader: null,
      supersededBy: null,
    };
    byId[r.id] = c;
    return c;
  });
  let sup = {};
  try { sup = supersedingNames(db, byId); } catch (_e) { sup = {}; }
  Object.keys(sup).forEach((id) => {
    byId[id].superseded = true;
    byId[id].supersededBy = sup[id].slice().sort(byKey)[0];
  });
  try {
    db.prepare("SELECT source, target FROM edges WHERE type = 'MAPS_TO_SECTION' ORDER BY source, target").all()
      .forEach((r) => {
        const c = byId[r.source];
        if (c && c.home === null && /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(String(r.target))) c.home = String(r.target);
      });
  } catch (_e) { /* home stays none */ }
  try {
    db.prepare("SELECT source, target FROM edges WHERE type = 'PART_OF' "
      + "AND json_extract(properties, '$.relation') = 'broader_term' ORDER BY source, target").all()
      .forEach((r) => {
        const c = byId[r.source];
        if (c && c.broader === null && byId[r.target]) c.broader = byId[r.target].name;
      });
  } catch (_e) { /* broader stays none */ }
  // Ruling: people are never in the term table. A term or alias that holds a person name
  // is left out (fail closed).
  return list.filter((c) => !holdsPersonName([c.name].concat(c.aliases).join(' '), persons || []))
    .sort((a, b) => byKey(a.name.toLowerCase(), b.name.toLowerCase()) || byKey(a.id, b.id));
}

function readEdgeTypes(db) {
  const edges = require('./navigation/edges.cjs');
  const gloss = require('./navigation/graph-export.cjs').EDGE_GLOSS || {};
  return db.prepare('SELECT DISTINCT type FROM edges ORDER BY type').all()
    .map((r) => String(r.type))
    .filter((t) => /^[A-Za-z0-9_]{1,64}$/.test(t))
    .map((t) => ({
      type: t,
      declared: edges.ALLOWED_EDGE_TYPES.has(t),
      gloss: Object.prototype.hasOwnProperty.call(gloss, t) && isNonEmptyString(gloss[t]) ? gloss[t] : null,
    }));
}

function readQuestion(db, roomDir, persons) {
  const frames = require('./frame-provenance.cjs');
  const scrub = require('./feyminto/brief.cjs').scrub;
  const q = frames.readGoverningQuestion(db, roomDir);
  if (!q || q.ok !== true) return { state: UNKNOWN, words: null };
  if (!q.current) return { state: 'not_set', words: null };
  if (!isNonEmptyString(q.current.text)) return { state: 'hidden', words: null };
  const text = clean(scrub(q.current.text));
  if (!text) return { state: 'hidden', words: null };
  if (persons === null || holdsPersonName(text, persons)) return { state: 'hidden', words: null };
  return { state: 'set', words: text };
}

function readIdentity(roomDir) {
  try {
    return require('./navigation/room-identity.cjs').readRoomIdentity(roomDir, { door: 'in_place', checkRegistry: false });
  } catch (_e) {
    return null;
  }
}

function readSubRooms(roomDir, identity) {
  try {
    const ready = identity && identity.state === 'ready' ? identity : null;
    const map = require('./room-map.cjs').buildRoomMap(roomDir, { identity: ready });
    const names = (map.nodes || []).filter((n) => n.kind === 'sub-room').map((n) => clean(n.room, 80)).filter(Boolean);
    return Array.from(new Set(names)).sort(byKey);
  } catch (_e) {
    return [];
  }
}

function readOwnerRole(roomDir) {
  const fm = readFrontmatter(path.join(roomDir, 'USER.md'));
  if (!fm) return null;
  const role = fm.canonical_role;
  if (isUnsetWord(role)) return null;
  const r = role.trim();
  return /^[A-Za-z][A-Za-z0-9 _-]{0,39}$/.test(r) ? r : null;
}

function faceOf(nestDir) {
  for (const f of ['BRIEF.md', 'FEYNMAN.md', 'CONTEXT.md']) {
    try { if (fs.statSync(path.join(nestDir, f)).isFile()) return f; } catch (_e) { /* next face */ }
  }
  return null;
}

function readJobs(roomDir) {
  const registry = require('./section-registry.cjs');
  const slugs = new Set();
  try { (registry.discoverSections(roomDir).all || []).forEach((s) => slugs.add(s)); } catch (_e) { /* none */ }
  try {
    const declared = registry.readRoomSectionJobs(roomDir).declarations || {};
    Object.keys(declared).forEach((s) => {
      try { if (fs.statSync(path.join(roomDir, s)).isDirectory()) slugs.add(s); } catch (_e) { /* no nest folder */ }
    });
  } catch (_e) { /* no declarations */ }
  const byJob = {};
  Array.from(slugs).sort(byKey).forEach((slug) => {
    let jobId = null;
    try { jobId = registry.getSectionJob(slug, roomDir).job_id; } catch (_e) { jobId = null; }
    if (!isNonEmptyString(jobId)) return;
    (byJob[jobId] = byJob[jobId] || []).push({ section: slug, readFirst: faceOf(path.join(roomDir, slug)) });
  });
  return Object.keys(byJob).sort(byKey).map((id) => {
    const offer = registry.jobOffer(id);
    return {
      id,
      label: offer && isNonEmptyString(offer.label) ? offer.label : id,
      sentence: offer && isNonEmptyString(offer.sentence) ? offer.sentence : null,
      nests: byJob[id],
    };
  });
}

function readGoalJob(roomDir) {
  try {
    const sel = require('../hmi/jtbd-state.cjs').resolveSelectionJob(roomDir, null);
    if (!sel || sel.origin !== 'goal' || !isNonEmptyString(sel.id) || sel.id === 'explore') return null;
    const offer = require('./section-registry.cjs').jobOffer(sel.id);
    if (!offer) return null;
    return { id: sel.id, label: offer.label };
  } catch (_e) {
    return null;
  }
}

function emptyInputs(roomDir) {
  const kinds = {};
  KIND_KEYS.forEach((k) => { kinds[k] = UNKNOWN; });
  const base = isNonEmptyString(roomDir) ? path.basename(path.resolve(roomDir)) : 'room';
  return {
    identity: { name: base, slug: base, parent: 'none' },
    stage: null,
    subRooms: [],
    ownerRole: null,
    governingQuestion: { state: UNKNOWN, words: null },
    goalJob: null,
    jobs: [],
    kinds,
    edgeTypes: [],
    concepts: [],
    dbReadable: false,
  };
}

// readHubInputs(roomDir) -> the plain object both renderers read. Never throws.
function readHubInputs(roomDir, callerDb = null) {
  const out = emptyInputs(roomDir);
  if (!isNonEmptyString(roomDir)) return out;
  try {
    const dir = path.resolve(roomDir);
    const identity = readIdentity(dir);
    const ready = !!(identity && identity.state === 'ready');
    const state = readFrontmatter(path.join(dir, 'STATE.md')) || {};
    const roomMd = readFrontmatter(path.join(dir, 'ROOM.md')) || {};
    const slug = ready && isNonEmptyString(identity.slug) ? identity.slug : path.basename(dir);
    const name = !isUnsetWord(state.venture_name) ? state.venture_name
      : (!isUnsetWord(roomMd.venture_name) ? roomMd.venture_name : slug);
    const parent = ready && !isUnsetWord(identity.parent) ? identity.parent : 'none';
    out.identity = { name: clean(name, 80), slug: clean(slug, 80), parent: clean(parent, 80) };
    out.stage = isUnsetWord(state.venture_stage) ? null : clean(state.venture_stage, 40);
    out.subRooms = readSubRooms(dir, ready ? identity : null);
    out.ownerRole = readOwnerRole(dir);
    out.goalJob = readGoalJob(dir);
    out.jobs = readJobs(dir);
    out.kinds.job = (out.jobs.length > 0 || out.goalJob) ? PRESENT : ABSENT;

    const navigation = require('./navigation.cjs');
    let db = null;
    try {
      db = callerDb || navigation.openRoomDbReadOnlyForCaller(dir);
      if (db) {
        out.dbReadable = true;
        KIND_KEYS.forEach((k) => { if (k !== 'job' && k !== 'assumption_to_change') out.kinds[k] = presence(db, KIND_SQL[k]); });
        // Plan 415-15: an assumption to change is present when the derived state of any marked
        // assumption is to_change or replacement_pending (navigation.findAssumptionsToChange).
        out.kinds.assumption_to_change = assumptionToChangePresence(db, navigation);
        const persons = personNames(db);
        try { out.governingQuestion = readQuestion(db, dir, persons); } catch (_e) { out.governingQuestion = { state: UNKNOWN, words: null }; }
        try { out.edgeTypes = readEdgeTypes(db); } catch (_e) { out.edgeTypes = []; }
        try { out.concepts = readConcepts(db, persons === null ? [] : persons); } catch (_e) { out.concepts = []; }
        if (persons === null) out.concepts = [];
      }
    } finally {
      if (db && !callerDb) { try { navigation.closeRoomDbForCaller(db); } catch (_e) { /* best effort */ } }
    }
  } catch (_e) {
    return out;
  }
  return out;
}

// ---- templates and renderers ---------------------------------------------------------------------------------------

const _templates = {};
function template(name) {
  if (!Object.prototype.hasOwnProperty.call(_templates, name)) {
    _templates[name] = fs.readFileSync(path.join(TEMPLATE_DIR, name), 'utf8').replace(/\r\n/g, '\n');
  }
  return _templates[name];
}

// Fill {{SLOT}} markers. A line that is only a slot whose value is '' is dropped.
function fill(text, slots) {
  const lines = text.split('\n');
  const out = [];
  for (const line of lines) {
    const only = line.match(/^\{\{([A-Z0-9_]+)\}\}$/);
    if (only && Object.prototype.hasOwnProperty.call(slots, only[1]) && slots[only[1]] === '') continue;
    out.push(line.replace(/\{\{([A-Z0-9_]+)\}\}/g, (m, k) => {
      if (!Object.prototype.hasOwnProperty.call(slots, k)) throw new Error('room-hub: no value for template slot ' + k);
      return String(slots[k]);
    }));
  }
  return out.join('\n');
}

function finish(body, pair) {
  const text = noDash(body).replace(/\s+$/, '');
  const fingerprint = hubFingerprint(text);
  const block = [pair.start, text, sentinel.metaLine(HUB_GENERATOR_VERSION, fingerprint), pair.end].join('\n');
  return { block, body: text, fingerprint };
}

function inputsOrEmpty(inputs) {
  return inputs && typeof inputs === 'object' ? inputs : emptyInputs(null);
}

// The job table label: the jobOffer label up to its first " - ", without a parenthesis and
// the closing full stop ("Find the problem worth solving (not the symptom, the root)." ->
// "Find the problem worth solving"). Derived only from the label, so the row stays stable.
function shortLabel(label) {
  let t = String(label || '').split(' - ')[0];
  t = t.replace(/\s*\([^)]*\)/g, '').replace(/\.\s*$/, '');
  return oneLine(t);
}

function questionLine(q) {
  const state = q && q.state;
  if (state === 'set' && isNonEmptyString(q.words)) return 'Governing question: "' + clean(q.words) + '"';
  if (state === 'set' || state === 'hidden') return 'Governing question: set; see question_read';
  if (state === 'not_set') return 'Governing question: not set';
  return 'Governing question: unknown';
}

function readFirstCell(nests) {
  const faces = nests.map((n) => n.readFirst || 'no face yet');
  if (new Set(faces).size === 1) return faces[0];
  return nests.map((n, i) => n.section + ': ' + faces[i]).join(', ');
}

function renderAgentsMd(inputs) {
  const i = inputsOrEmpty(inputs);
  const id = i.identity || {};
  const subs = Array.isArray(i.subRooms) && i.subRooms.length > 0 ? i.subRooms.map((s) => clean(s, 80)).join(', ') : 'none';
  const slug = clean(id.slug || 'room', 80);
  const name = clean(id.name || slug, 80);
  // The slug is named only when the title shows a venture name (the title already holds it otherwise).
  const roomLine = (name !== slug ? 'Slug: ' + slug + '. ' : '') + 'Stage: ' + (i.stage ? clean(i.stage, 40) : 'not set')
    + '. Parent: ' + clean(id.parent || 'none', 80) + '. Sub-rooms: ' + subs + '.';
  const jobs = Array.isArray(i.jobs) ? i.jobs : [];
  const jobRows = jobs.length === 0
    ? '| No nest declares a job yet | none | none |'
    : jobs.map((j) => '| ' + cell(shortLabel(j.label), 80) + ' | '
      + cell(j.nests.map((n) => n.section).join(', ')) + ' | ' + cell(readFirstCell(j.nests)) + ' |').join('\n');
  const filled = fill(template('AGENTS.md.tmpl'), {
    ROOM_NAME: name,
    ROOM_LINE: roomLine,
    OWNER_ROLE_LINE: isNonEmptyString(i.ownerRole) ? 'Owner role: ' + clean(i.ownerRole, 40) : '',
    QUESTION_LINE: questionLine(i.governingQuestion),
    GOAL_LINE: i.goalJob && isNonEmptyString(i.goalJob.id)
      ? 'Goal job: ' + clean(i.goalJob.id, 40) + ' (' + clean(i.goalJob.label, 120) + ')'
      : 'Goal job: not set',
    JOB_ROWS: jobRows,
  });
  const body = (i.kinds && i.kinds.bias === PRESENT) ? filled.split(BIAS_ROW_NEUTRAL).join(BIAS_ROW_POINTER) : filled;
  return finish(body, sentinel.HUB_GENERATED);
}

function kindValue(kinds, key) {
  const v = kinds && kinds[key];
  return v === PRESENT || v === ABSENT ? v : UNKNOWN;
}

function termTable(rows) {
  if (rows.length === 0) return 'None yet.';
  const head = '| Term | Aliases | Means | Home | Broader | Kind | From |\n|---|---|---|---|---|---|---|';
  return head + '\n' + rows.map((c) => '| ' + [
    cell(c.name, 80),
    c.aliases.length > 0 ? cell(c.aliases.join(', '), 160) : 'none',
    c.superseded ? (c.supersededBy ? 'superseded; use instead ' + cell(c.supersededBy, 80) : 'superseded') : (c.means ? cell(c.means, 240) : 'not defined yet'),
    c.home ? cell(c.home, 80) : 'none',
    c.broader ? cell(c.broader, 80) : 'none',
    c.kind ? cell(c.kind, 20) : 'other',
    c.from ? cell(c.from, 20) : 'unknown',
  ].join(' | ') + ' |').join('\n');
}

function renderOntologyMd(inputs) {
  const i = inputsOrEmpty(inputs);
  const id = i.identity || {};
  const kinds = i.kinds || {};
  const concepts = Array.isArray(i.concepts) ? i.concepts : [];
  let terms;
  let relations;
  if (i.dbReadable !== true) {
    terms = 'Unknown: the room database could not be read.';
    relations = 'Unknown: the room database could not be read.';
  } else {
    terms = '### Confirmed terms\n' + termTable(concepts.filter((c) => c.confirmed))
      + '\n\n### Proposed terms\n' + termTable(concepts.filter((c) => !c.confirmed));
    const types = Array.isArray(i.edgeTypes) ? i.edgeTypes.slice().sort((a, b) => byKey(a.type, b.type)) : [];
    relations = types.length === 0 ? 'None recorded yet.'
      : '| Relation | Declared | Gloss |\n|---|---|---|\n' + types.map((e) => '| ' + cell(e.type, 64) + ' | '
        + (e.declared ? 'declared' : 'undeclared') + ' | ' + (e.gloss ? cell(e.gloss, 200) : 'no gloss yet') + ' |').join('\n');
  }
  const jobs = (Array.isArray(i.jobs) ? i.jobs : []).map((j) => ({ id: j.id, label: j.label, sentence: j.sentence, nests: j.nests.map((n) => n.section) }));
  if (i.goalJob && isNonEmptyString(i.goalJob.id) && !jobs.some((j) => j.id === i.goalJob.id)) {
    let sentence = null;
    try { const o = require('./section-registry.cjs').jobOffer(i.goalJob.id); sentence = o ? o.sentence : null; } catch (_e) { sentence = null; }
    jobs.push({ id: i.goalJob.id, label: i.goalJob.label, sentence, nests: [] });
  }
  jobs.sort((a, b) => byKey(a.id, b.id));
  const goalId = i.goalJob && i.goalJob.id;
  const jobTable = jobs.length === 0 ? 'No job declared yet.'
    : '| Job | Label | Job sentence | Nests |\n|---|---|---|---|\n' + jobs.map((j) => '| ' + cell(j.id, 40)
      + (j.id === goalId ? ' (goal)' : '') + ' | ' + cell(j.label, 160) + ' | '
      + (j.sentence ? cell(j.sentence, 400) : 'no sentence yet') + ' | '
      + (j.nests.length > 0 ? cell(j.nests.join(', ')) : 'none declared') + ' |').join('\n');
  const body = fill(template('ONTOLOGY.md.tmpl'), {
    ROOM_NAME: clean(id.name || id.slug || 'room', 80),
    KIND_CLAIM: kindValue(kinds, 'claim'),
    KIND_FACT: kindValue(kinds, 'fact'),
    KIND_ASSUMPTION: kindValue(kinds, 'assumption'),
    KIND_BIAS: kindValue(kinds, 'bias'),
    KIND_JOB: kindValue(kinds, 'job'),
    KIND_DECISION: kindValue(kinds, 'decision'),
    KIND_ASSUMPTION_TO_CHANGE: kindValue(kinds, 'assumption_to_change'),
    KIND_ROOM_TERM: kindValue(kinds, 'room_term'),
    TERMS: terms,
    RELATIONS: relations,
    JOBS: jobTable,
  });
  return finish(body, sentinel.ONTOLOGY_GENERATED);
}

// ---- writer (plan 415-06) ------------------------------------------------------------------------------------------
//
// writeHubFiles(roomDir) is the one writer of AGENTS.md and ONTOLOGY.md. Owner rulings 3 (the hand block is never
// touched), 5 (a hand file without sentinels is adopted byte for byte into a new hand block) and 12 (a sealed room is
// never written). Design rows D-m4 and Z-m2: a hand edit inside the generated block leaves one previous copy at
// .mindrian/hub-previous/<file>. It never writes CLAUDE.md (plan 415-07 owns writeRoomClaudeMd) and never throws.
//
// Result: { ok, status, reason?, files: { agents, ontology } }
//   status: 'sealed' (nothing read for write, nothing written), 'written' (at least one file written),
//           'unchanged' (no file written, none failed) or 'failed' (both files failed, or the inputs failed).
//   ok: false when any file failed; reason then names the first failure.
//   file entry: { changed, adopted, hand_edit, previous_copy, reason, block_bytes, over_cap }
//     over_cap: the AGENTS.md generated block is over HUB_BLOCK_CAP_BYTES. The block is written whole (never cut)
//     and the flag reports it, so a caller (ensureRoomHub, doctor) can show it.

const HUB_FILES = Object.freeze([
  { key: 'agents', name: 'AGENTS.md', gen: sentinel.HUB_GENERATED, hand: sentinel.HUB_HAND, render: renderAgentsMd, cap: HUB_BLOCK_CAP_BYTES },
  { key: 'ontology', name: 'ONTOLOGY.md', gen: sentinel.ONTOLOGY_GENERATED, hand: sentinel.ONTOLOGY_HAND, render: renderOntologyMd, cap: null },
]);

// tmp + rename in the same directory (the room-map.cjs atomicWriteFile idiom; not exported there).
function atomicWrite(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true, mode: 0o755 });
  const tmpPath = filePath + '.tmp.' + process.pid + '.' + Math.random().toString(36).slice(2, 10);
  try {
    fs.writeFileSync(tmpPath, content, 'utf8');
    fs.renameSync(tmpPath, filePath);
  } catch (e) {
    try { fs.unlinkSync(tmpPath); } catch (_e) { /* nothing to remove */ }
    throw e;
  }
}

// The offset just after the whole end line of pair (CR before LF allowed), or -1.
function afterEndLine(text, pair) {
  let pos = 0;
  while (pos < text.length) {
    const lf = text.indexOf('\n', pos);
    const next = lf === -1 ? text.length : lf + 1;
    let line = text.slice(pos, lf === -1 ? text.length : lf);
    if (line.endsWith('\r')) line = line.slice(0, -1);
    if (line === pair.end) return next;
    pos = next;
  }
  return -1;
}

// The on-disk generated block split into its body and meta: the meta is the last line when it is a meta line.
function splitGenerated(blockText) {
  const lines = blockText.split('\n');
  const last = lines.length > 0 ? lines[lines.length - 1].replace(/\r$/, '') : '';
  const meta = sentinel.readMeta(last);
  if (meta) return { body: lines.slice(0, -1).join('\n'), meta };
  return { body: blockText, meta: null };
}

function emptyHandPair(pair) { return pair.start + '\n' + pair.end + '\n'; }

// Plan the new text of one hub file. Returns { text|null, entry }; text null means do not write.
function planHubFile(spec, current, rendered) {
  const entry = { changed: false, adopted: false, hand_edit: false, previous_copy: null, reason: null };
  const genInner = rendered.block.split('\n').slice(1, -1).join('\n'); // body + meta line
  if (current === null || current === '') {
    return { text: rendered.block + '\n\n' + emptyHandPair(spec.hand), entry };
  }
  let disk;
  let hand;
  try {
    disk = sentinel.readBlock(current, spec.gen);
    hand = sentinel.readBlock(current, spec.hand);
  } catch (e) {
    entry.reason = e && e.code === 'sentinel_unbalanced' ? 'sentinel_unbalanced' : 'read_failed';
    return { text: null, entry };
  }
  if (disk === null && hand === null) {
    // Ruling 5: the whole file goes byte for byte into a new hand block (readBlock gives it back exactly).
    entry.adopted = true;
    return { text: rendered.block + '\n\n' + spec.hand.start + '\n' + current + '\n' + spec.hand.end + '\n', entry };
  }
  let text;
  if (disk === null) {
    text = rendered.block + '\n\n' + current;
  } else {
    const { body, meta } = splitGenerated(disk);
    if (!meta || hubFingerprint(body) !== meta.fp) entry.hand_edit = true;
    if (!entry.hand_edit && hand !== null && meta.fp === rendered.fingerprint && meta.v === String(HUB_GENERATOR_VERSION)) {
      return { text: current, entry }; // unchanged: no write
    }
    text = sentinel.spliceBlock(current, spec.gen, genInner);
  }
  if (hand === null) {
    const at = afterEndLine(text, spec.gen);
    text = text.slice(0, at) + '\n' + emptyHandPair(spec.hand) + text.slice(at);
  }
  return { text, entry };
}

function writeOneHubFile(roomDir, spec, rendered) {
  const filePath = path.join(roomDir, spec.name);
  const blockBytes = Buffer.byteLength(rendered.block, 'utf8');
  const sized = (entry) => Object.assign(entry, {
    block_bytes: blockBytes,
    over_cap: typeof spec.cap === 'number' ? blockBytes > spec.cap : false,
  });
  let current = null;
  try {
    current = fs.readFileSync(filePath, 'utf8');
  } catch (e) {
    if (!e || e.code !== 'ENOENT') {
      return sized({ changed: false, adopted: false, hand_edit: false, previous_copy: null, reason: 'read_failed' });
    }
  }
  let planned;
  try {
    planned = planHubFile(spec, current, rendered);
  } catch (e) {
    return sized({ changed: false, adopted: false, hand_edit: false, previous_copy: null,
      reason: e && e.code === 'sentinel_unbalanced' ? 'sentinel_unbalanced' : 'plan_failed' });
  }
  const entry = sized(planned.entry);
  if (planned.text === null || planned.text === current) return entry;
  if (entry.hand_edit) {
    const rel = '.mindrian/hub-previous/' + spec.name;
    try {
      atomicWrite(path.join(roomDir, '.mindrian', 'hub-previous', spec.name), current);
    } catch (_e) {
      entry.reason = 'previous_copy_failed'; // fail closed: do not overwrite a hand edit without its copy
      return entry;
    }
    entry.previous_copy = rel;
  }
  try {
    atomicWrite(filePath, planned.text);
  } catch (_e) {
    entry.reason = 'write_failed';
    return entry;
  }
  entry.changed = true;
  return entry;
}

// Only refresh an existing managed pair. Birth, adoption, and hand edits stay
// with the existing lifecycle. A post-commit refresh must never undo a decision.
function refreshExistingHub(roomDir) {
  if (!HUB_FILES.every(spec => {
    const file = path.join(roomDir, spec.name);
    if (!fs.existsSync(file)) return false;
    const generated = sentinel.readBlock(fs.readFileSync(file, 'utf8'), spec.gen);
    return typeof generated === 'string' && sentinel.readMeta(generated);
  })) return null;
  return module.exports.writeHubFiles(roomDir);
}

function writeHubFiles(roomDir) {
  let roomSeal;
  try { roomSeal = require('./room-seal.cjs'); } catch (_e) { roomSeal = null; }
  // Ruling 12, fail closed: no seal module, or a sealed room, means no read for write and no write.
  if (!roomSeal || typeof roomDir !== 'string' || !roomDir || roomSeal.isRoomSealed(roomDir)) {
    if (!roomSeal || typeof roomDir !== 'string' || !roomDir) {
      return { ok: false, status: 'failed', reason: roomSeal ? 'no_room_dir' : 'seal_check_unavailable', files: { agents: null, ontology: null } };
    }
    return { ok: true, status: 'sealed', files: { agents: null, ontology: null } };
  }
  let inputs;
  try {
    inputs = readHubInputs(roomDir);
  } catch (_e) {
    return { ok: false, status: 'failed', reason: 'inputs_failed', files: { agents: null, ontology: null } };
  }
  const files = {};
  for (const spec of HUB_FILES) {
    let rendered = null;
    try { rendered = spec.render(inputs); } catch (_e) { rendered = null; }
    files[spec.key] = rendered
      ? writeOneHubFile(roomDir, spec, rendered)
      : { changed: false, adopted: false, hand_edit: false, previous_copy: null, reason: 'render_failed', block_bytes: null, over_cap: false };
  }
  const entries = HUB_FILES.map((s) => files[s.key]);
  const failedEntries = entries.filter((e) => e.reason);
  let status;
  if (failedEntries.length === entries.length) status = 'failed';
  else if (entries.some((e) => e.changed)) status = 'written';
  else status = 'unchanged';
  const out = { ok: failedEntries.length === 0, status, files };
  if (failedEntries.length > 0) out.reason = failedEntries[0].reason;
  return out;
}

// ---- per-room CLAUDE.md and ensureRoomHub (plan 415-07) -------------------------------------------------------------
//
// Claude Code reads AGENTS.md through a per-room CLAUDE.md that holds the line @AGENTS.md (415 CONTEXT constraint).
// Owner rulings 4 (backfill on the next open), 11 (a hand CLAUDE.md gets one @AGENTS.md line at the top, every other
// byte kept) and 12 (a sealed room is never written, fail closed).

const CLAUDE_IMPORT_LINE = '@AGENTS.md';
const CLAUDE_TEMPLATE_PATH = path.join(TEMPLATE_DIR, 'CLAUDE.md.tmpl');

function loadSeal() {
  try { return require('./room-seal.cjs'); } catch (_e) { return null; }
}

// Seal check that fails closed: no module or a bad roomDir counts as sealed.
function sealedFor(roomDir, slug) {
  const roomSeal = loadSeal();
  if (!roomSeal || typeof roomDir !== 'string' || !roomDir) return true;
  return roomSeal.isRoomSealed(roomDir, slug) === true;
}

// True when any line, with a trailing CR removed and trimmed, equals @AGENTS.md.
function hasImportLine(text) {
  return text.split('\n').some((line) => line.replace(/\r$/, '').trim() === CLAUDE_IMPORT_LINE);
}

// writeRoomClaudeMd(roomDir, opts?) -> { ok, changed, created?, inserted_line?, sealed?, reason? }. Never throws.
// Absent file: the template bytes. Present without the import line: '@AGENTS.md' plus the file's own line ending,
// then the original bytes unchanged (Buffer level, so no byte is re-encoded). Present with the line: no change.
function writeRoomClaudeMd(roomDir, opts) {
  const slug = opts && typeof opts.slug === 'string' ? opts.slug : undefined;
  try {
    if (sealedFor(roomDir, slug)) return { ok: true, changed: false, sealed: true };
    const filePath = path.join(roomDir, 'CLAUDE.md');
    let current = null;
    try {
      current = fs.readFileSync(filePath);
    } catch (e) {
      if (!e || e.code !== 'ENOENT') return { ok: false, changed: false, reason: 'read_failed' };
    }
    if (current === null) {
      atomicWrite(filePath, fs.readFileSync(CLAUDE_TEMPLATE_PATH));
      return { ok: true, changed: true, created: true };
    }
    if (hasImportLine(current.toString('utf8'))) return { ok: true, changed: false };
    const lf = current.indexOf(0x0a);
    const eol = lf > 0 && current[lf - 1] === 0x0d ? '\r\n' : '\n';
    atomicWrite(filePath, Buffer.concat([Buffer.from(CLAUDE_IMPORT_LINE + eol, 'utf8'), current]));
    return { ok: true, changed: true, inserted_line: true };
  } catch (_e) {
    return { ok: false, changed: false, reason: 'claude_md_failed' };
  }
}

// ensureRoomHub(roomDir, opts) -> { status, trigger, files?, claude_md?, over_cap?, ok?, reason? }. Never throws and
// never changes a caller's ok. opts.trigger: birth, room_bind, open_room, session_start or doctor_fix. opts.slug: the
// registry key when the caller knows it (else room-seal uses the basename of roomDir).
//   status 'sealed'    the room is sealed; nothing written.
//   status 'written'   at least one of the three files changed (ok false still reports a failure of another file).
//   status 'unchanged' nothing changed and nothing failed.
//   status 'failed'    nothing changed and something failed; reason names it.
// over_cap is true when the AGENTS.md generated block is over HUB_BLOCK_CAP_BYTES (written whole, never cut).
function ensureRoomHub(roomDir, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const trigger = typeof o.trigger === 'string' ? o.trigger : null;
  const slug = typeof o.slug === 'string' && o.slug ? o.slug : undefined;
  try {
    if (sealedFor(roomDir, slug)) return { status: 'sealed', trigger };
    const files = module.exports.writeHubFiles(roomDir);
    if (files && files.status === 'sealed') return { status: 'sealed', trigger };
    const claudeMd = module.exports.writeRoomClaudeMd(roomDir, { slug });
    const fileEntries = files && files.files ? [files.files.agents, files.files.ontology].filter(Boolean) : [];
    const changed = fileEntries.some((e) => e.changed) || Boolean(claudeMd && claudeMd.changed);
    let reason = null;
    if (!files || files.ok !== true) reason = (files && files.reason) || 'hub_files_failed';
    else if (!claudeMd || claudeMd.ok !== true) reason = (claudeMd && claudeMd.reason) || 'claude_md_failed';
    const overCap = Boolean(files && files.files && files.files.agents && files.files.agents.over_cap);
    const out = {
      status: changed ? 'written' : (reason ? 'failed' : 'unchanged'),
      trigger,
      ok: reason === null,
      files: files ? files.files : null,
      claude_md: claudeMd || null,
      over_cap: overCap,
    };
    if (reason) out.reason = reason;
    return out;
  } catch (e) {
    return { status: 'failed', trigger, ok: false, reason: 'ensure_failed: ' + String((e && e.message) || e).slice(0, 200) };
  }
}

module.exports = {
  readHubInputs,
  renderAgentsMd,
  renderOntologyMd,
  hubFingerprint,
  readHubTerms,
  writeHubFiles,
  refreshExistingHub,
  writeRoomClaudeMd,
  ensureRoomHub,
  HUB_GENERATOR_VERSION,
  HUB_BLOCK_CAP_BYTES,
};
