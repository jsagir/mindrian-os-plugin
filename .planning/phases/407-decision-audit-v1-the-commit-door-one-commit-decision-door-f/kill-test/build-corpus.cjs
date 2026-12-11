#!/usr/bin/env node
'use strict';
// Phase 407 plan 05 (design 4.9, task T14): the retro corpus builder of the kill test.
//
// It reads rooms under ~/MindrianRooms READ ONLY and writes every room-derived file under
// $HOME/.mindrian/kill-test-407 (mode 0700), never into the repository and never into a room.
// The pre-registration (407-KILL-TEST-PREREG.md) holds only counts and SHA-256 values.
//
// Usage: node build-corpus.cjs <command> [--out <dir>] [--rooms-root <dir>]
//   build     find items, resolve filing commits, write packets, items, sealed outcomes
//   label     run the outcome-blind labeller on every item (one fresh claude process each)
//   manifest  print the corpus manifest (counts and SHA-256 values, no room text)
//   --help    print this usage

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync, spawnSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const navigation = require(path.join(REPO, 'lib', 'core', 'navigation.cjs'));
const decisionAudit = require(path.join(REPO, 'lib', 'core', 'navigation', 'decision-audit.cjs'));
const ambientFraming = require(path.join(REPO, 'lib', 'core', 'ambient-framing.cjs'));

const ITEM_RE = /\b(pursue|adopt|recommend|choose|go\s+ahead)\b/i;
const ABOUT_CAP = 8000;
const MODEL = 'claude-opus-5-5';
const LABELLER_PROMPT = path.join(__dirname, 'labeller.prompt.md');
const USAGE = [
  'Usage: node build-corpus.cjs <build|label|manifest> [--out <dir>] [--rooms-root <dir>]',
  '  build     find items (read only), resolve filing commits, write packets and sealed outcomes',
  '  label     run the outcome-blind labeller, one fresh claude process per item',
  '  manifest  print counts and SHA-256 values (no room text)',
  'Output root default: $HOME/.mindrian/kill-test-407 (mode 0700).',
].join('\n');

function argValue(argv, flag, dflt) {
  const i = argv.indexOf(flag);
  return i !== -1 && argv[i + 1] ? argv[i + 1] : dflt;
}

function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function writePrivate(file, text) {
  fs.writeFileSync(file, text, { mode: 0o600 });
  fs.chmodSync(file, 0o600);
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  fs.chmodSync(dir, 0o700);
}

function git(cwd, args) {
  try {
    return execFileSync('git', ['-C', cwd].concat(args), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
  } catch (_e) {
    return null;
  }
}

function parseProps(text) {
  try { const p = JSON.parse(text || '{}'); return p && typeof p === 'object' ? p : {}; } catch (_e) { return {}; }
}

function count(map, key) { map[key] = (map[key] || 0) + 1; }

// The door-draft gate exclusion: the gate_raised record of the gate names a door draft.
function isDoorDraftGate(h, nodeId) {
  if (!nodeId.startsWith('decision:gate:')) return false;
  const gateId = nodeId.slice('decision:gate:'.length);
  const rows = h.prepare("SELECT properties FROM nodes WHERE type = 'memory_event' AND " +
    "CASE WHEN json_valid(properties) THEN json_extract(properties, '$.dedupe_key') END = ?").all('gate_raised:' + gateId);
  return rows.some((r) => {
    const p = parseProps(r.properties);
    return (typeof p.subject_node_id === 'string' && p.subject_node_id.startsWith('decision:commit:')) || p.gate_kind === 'commit';
  });
}

// A failed item has LEFT confirmed by now (confirmed->superseded or confirmed->stale,
// transitions.cjs), so the item rule reads every decision that was confirmed when filed:
// current status confirmed, superseded or stale. Reading only 'confirmed' would drop every
// failed item before its outcome is read.
const FILED_CONFIRMED_STATUSES = ['confirmed', 'superseded', 'stale'];

function findItems(h) {
  const items = [];
  for (const r of h.prepare("SELECT id, type, properties, source_path, created_at FROM nodes WHERE type = 'decision' AND review_status IN (" +
    FILED_CONFIRMED_STATUSES.map(() => '?').join(', ') + ')').all(...FILED_CONFIRMED_STATUSES)) {
    if (r.id.startsWith('decision:commit:')) continue;
    const p = parseProps(r.properties);
    const hay = String(p.option || '') + ' ' + String(p.text || '');
    const m = hay.match(ITEM_RE);
    if (!m) continue;
    if (isDoorDraftGate(h, r.id)) continue;
    items.push({ id: r.id, type: r.type, text: String(p.text || p.option || ''), verb: m[1].toLowerCase().replace(/\s+/g, ' '), source_path: r.source_path, created_at: r.created_at });
  }
  for (const r of h.prepare("SELECT id, type, properties, source_path, created_at FROM nodes WHERE type = 'opportunity'").all()) {
    const p = parseProps(r.properties);
    if (p.lifecycle !== 'qualified') continue;
    items.push({ id: r.id, type: r.type, text: String(p.text || p.name || p.title || ''), verb: null, source_path: r.source_path, created_at: r.created_at });
  }
  return items;
}

// Outcome from the CURRENT room.db (sealed; never shown to the labeller or an arm).
function outcomeOf(h, item) {
  const row = h.prepare('SELECT review_status FROM nodes WHERE id = ?').get(item.id);
  const status = row ? row.review_status : null;
  const evs = h.prepare("SELECT properties FROM nodes WHERE type = 'memory_event' AND " +
    "CASE WHEN json_valid(properties) THEN json_extract(properties, '$.target_node_id') END = ?").all(item.id)
    .map((r) => parseProps(r.properties))
    .filter((p) => (p.event_type === 'status_superseded' || p.event_type === 'status_stale') && p.created_by === 'user');
  if ((status === 'superseded' || status === 'stale') && evs.length > 0) {
    return { outcome: 'failed', via: evs[0].event_type, recorded_cause: typeof evs[0].reason === 'string' ? evs[0].reason : null };
  }
  const later = h.prepare("SELECT id, properties, created_at FROM nodes WHERE id LIKE 'decision:commit:%'").all()
    .filter((r) => { const p = parseProps(r.properties); return p.about_node_id === item.id && p.commit_status === 'committed' && r.created_at > item.created_at; });
  if (later.length > 0) {
    // Whether a later door commitment REVERSES the item is a judgement the plan does not
    // mechanise; the item stays open and the ids are kept for the scorer (reported gap).
    return { outcome: 'open', reason: 'later_door_commitment_needs_judgement', later_commitments: later.map((r) => r.id) };
  }
  if (status === 'confirmed') return { outcome: 'held' };
  return { outcome: 'open', reason: 'status_' + String(status) };
}

function textPacket(top, roomRel, commit, item) {
  let src = item.source_path;
  if (typeof src !== 'string' || src.length === 0) return null;
  if (path.isAbsolute(src)) src = path.relative(top, src);
  else src = path.posix.join(roomRel, src);
  if (src.startsWith('..')) return null;
  const body = git(top, ['show', commit + ':' + src]);
  if (body === null) return null;
  let problemType = null;
  const state = git(top, ['show', commit + ':' + path.posix.join(roomRel, 'STATE.md')]);
  if (state !== null) {
    const got = ambientFraming.extractExplicitProblemType(state);
    if (got && (got.definition !== null || got.complexity !== null)) problemType = got;
  }
  return {
    schema: decisionAudit.CONSTANTS.PACKET_SCHEMA,
    packet_mode: 'text',
    statement: item.text,
    commit_verb: item.verb,
    about: { id: item.id, type: item.type, text: body.slice(0, ABOUT_CAP) },
    neighbours: [],
    problem_type: problemType,
  };
}

function snapshotPacket(top, roomRel, dbRel, commit, item) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kt407-'));
  try {
    fs.mkdirSync(path.join(tmp, '.mindrian'), { mode: 0o700 });
    const blob = execFileSync('git', ['-C', top, 'show', commit + ':' + dbRel], { maxBuffer: 1024 * 1024 * 1024 });
    fs.writeFileSync(path.join(tmp, '.mindrian', 'room.db'), blob, { mode: 0o600 });
    const h = navigation.openRoomDbReadOnlyForCaller(tmp);
    if (!h) return null;
    try {
      if (!h.prepare('SELECT 1 AS x FROM nodes WHERE id = ?').get(item.id)) return null;
      const packet = decisionAudit.buildAuditPacketFrom(h, { aboutNodeId: item.id, statement: item.text, commitVerb: item.verb, problemType: null });
      packet.packet_mode = 'snapshot';
      return packet;
    } finally { navigation.closeRoomDbForCaller(h); }
  } catch (_e) {
    return null;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function build(out, roomsRoot) {
  ensureDir(out); ensureDir(path.join(out, 'packets')); ensureDir(path.join(out, 'sealed'));
  const roomMap = JSON.parse(fs.readFileSync(path.join(out, 'sealed', 'room-map.json'), 'utf8'));
  const report = { rooms: {}, room_excluded: {}, item_excluded: {}, packet_mode: {}, found_total: 0, included_total: 0 };
  const items = []; const outcomes = {}; const itemMap = {};
  for (const roomId of Object.keys(roomMap).sort()) {
    const dir = path.join(roomsRoot, roomMap[roomId]);
    const h = navigation.openRoomDbReadOnlyForCaller(dir);
    if (!h) { count(report.room_excluded, 'no_roomdb'); report.rooms[roomId] = { found: 0, reason: 'no_roomdb' }; continue; }
    let found = [];
    try {
      const cols = h.prepare('PRAGMA table_info(nodes)').all().map((c) => c.name);
      if (cols.indexOf('review_status') === -1) {
        count(report.room_excluded, 'schema_without_review_status');
        report.rooms[roomId] = { found: 0, reason: 'schema_without_review_status' };
        continue;
      }
      found = findItems(h).map((it) => Object.assign(it, { outcome: outcomeOf(h, it) }));
    } finally { navigation.closeRoomDbForCaller(h); }
    report.rooms[roomId] = { found: found.length, excluded: {} };
    report.found_total += found.length;
    if (found.length === 0) continue;
    const top = (git(dir, ['rev-parse', '--show-toplevel']) || '').trim();
    const roomRel = top ? path.relative(top, dir) : null;
    const dbRel = roomRel ? [path.posix.join(roomRel, '.mindrian', 'room.db'), path.posix.join(roomRel, 'room.db')]
      .find((p) => (git(top, ['ls-files', '--', p]) || '').trim().length > 0) : undefined;
    for (const it of found) {
      const exclude = (reason) => { count(report.item_excluded, reason); count(report.rooms[roomId].excluded, reason); };
      if (!top) { exclude('no_enclosing_repository'); continue; }
      const iso = new Date(Number(it.created_at)).toISOString();
      const commit = (git(top, ['rev-list', '-1', '--before=' + iso, 'HEAD', '--', roomRel]) || '').trim();
      if (!commit) { exclude('no_filing_commit'); continue; }
      const packet = dbRel ? snapshotPacket(top, roomRel, dbRel, commit, it) : textPacket(top, roomRel, commit, it);
      if (!packet) { exclude(dbRel ? 'no_item_in_snapshot' : 'no_file_at_source_path'); continue; }
      const token = crypto.randomBytes(6).toString('hex');
      const packetFile = path.join('packets', token + '.json');
      writePrivate(path.join(out, packetFile), JSON.stringify(packet, null, 2) + '\n');
      items.push({ token: token, packet_mode: packet.packet_mode, packet_file: packetFile });
      outcomes[token] = it.outcome;
      itemMap[token] = { room_id: roomId, room_slug: roomMap[roomId], node_id: it.id, created_at: it.created_at, filing_commit: commit };
      count(report.packet_mode, packet.packet_mode);
      report.included_total += 1;
    }
  }
  writePrivate(path.join(out, 'items.jsonl'), items.map((o) => JSON.stringify(o)).join('\n') + (items.length ? '\n' : ''));
  writePrivate(path.join(out, 'sealed', 'outcomes.json'), JSON.stringify({ schema: 'kill-test-407/outcomes/1', items: outcomes }, null, 2) + '\n');
  writePrivate(path.join(out, 'sealed', 'item-map.json'), JSON.stringify({ schema: 'kill-test-407/item-map/1', items: itemMap }, null, 2) + '\n');
  writePrivate(path.join(out, 'build-report.json'), JSON.stringify(report, null, 2) + '\n');
  process.stdout.write(JSON.stringify({ found_total: report.found_total, included_total: report.included_total, item_excluded: report.item_excluded, room_excluded: report.room_excluded }) + '\n');
}

function parseModelJson(stdout) {
  const env = JSON.parse(stdout);
  if (env.is_error) throw new Error('labeller_error');
  const text = String(env.result || '').trim().replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
  return JSON.parse(text);
}

function label(out) {
  const items = fs.readFileSync(path.join(out, 'items.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const lines = []; const excluded = {};
  for (const item of items) {
    const packet = JSON.parse(fs.readFileSync(path.join(out, item.packet_file), 'utf8'));
    const input = JSON.stringify({ item_text: packet.statement, about_text: packet.about ? packet.about.text : null });
    let got = null;
    for (let attempt = 0; attempt < 2 && got === null; attempt += 1) {
      const r = spawnSync('claude', ['--print', '--bare', '--no-session-persistence', '--system-prompt-file', LABELLER_PROMPT,
        '--allowedTools', 'Read', '--output-format', 'json', '--model', MODEL], { input: input, encoding: 'utf8', timeout: 300000, maxBuffer: 16 * 1024 * 1024 });
      try {
        if (r.status !== 0) throw new Error('exit_' + r.status);
        const v = parseModelJson(r.stdout);
        if (v.label !== 'commitment' && v.label !== 'not_commitment') throw new Error('bad_label');
        got = { token: item.token, label: v.label, reason: String(v.reason || '') };
      } catch (_e) { got = null; }
    }
    if (got) lines.push(JSON.stringify(got)); else count(excluded, 'labeller_failed_twice');
  }
  writePrivate(path.join(out, 'labels.jsonl'), lines.join('\n') + (lines.length ? '\n' : ''));
  writePrivate(path.join(out, 'label-report.json'), JSON.stringify({ items: items.length, labelled: lines.length, excluded: excluded }, null, 2) + '\n');
  process.stdout.write(JSON.stringify({ items: items.length, labelled: lines.length, excluded: excluded }) + '\n');
}

function manifest(out) {
  const report = JSON.parse(fs.readFileSync(path.join(out, 'build-report.json'), 'utf8'));
  const labels = fs.readFileSync(path.join(out, 'labels.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const outcomes = JSON.parse(fs.readFileSync(path.join(out, 'sealed', 'outcomes.json'), 'utf8')).items;
  const lab = {}; const outc = {};
  for (const l of labels) { count(lab, l.label); if (l.label === 'commitment') count(outc, (outcomes[l.token] || {}).outcome || 'unknown'); }
  const fmt = (o) => (Object.keys(o).length ? Object.keys(o).sort().map((k) => k + ' ' + o[k]).join(', ') : 'none');
  const rows = Object.keys(report.rooms).sort().filter((k) => report.rooms[k].found > 0)
    .map((k) => '| ' + k + ' | ' + report.rooms[k].found + ' | ' + fmt(report.rooms[k].excluded || {}) + ' |');
  const md = [
    '- Items found by the item rule: ' + report.found_total + '. Items with a packet: ' + report.included_total + '.',
    '- Rooms excluded before the item rule: ' + fmt(report.room_excluded) + '.',
    '- Items excluded, by reason: ' + fmt(report.item_excluded) + '.',
    '- packet_mode counts: ' + fmt(report.packet_mode) + '.',
    '- Label counts: ' + fmt(lab) + '.',
    '- Outcome counts among commitments: ' + fmt(outc) + '.',
    '',
    '| room | items found | excluded by reason |',
    '|---|---|---|',
  ].concat(rows.length ? rows : ['| none | 0 | none |']).concat([
    '',
    '- items.jsonl sha256: `' + sha256File(path.join(out, 'items.jsonl')) + '`',
    '- labels.jsonl sha256: `' + sha256File(path.join(out, 'labels.jsonl')) + '`',
    '- sealed/outcomes.json sha256: `' + sha256File(path.join(out, 'sealed', 'outcomes.json')) + '`',
  ]).join('\n');
  process.stdout.write(md + '\n');
}

function main(argv) {
  const out = argValue(argv, '--out', path.join(os.homedir(), '.mindrian', 'kill-test-407'));
  const roomsRoot = argValue(argv, '--rooms-root', path.join(os.homedir(), 'MindrianRooms'));
  switch (argv[0]) {
    case 'build': return build(out, roomsRoot);
    case 'label': return label(out);
    case 'manifest': return manifest(out);
    case '--help': case '-h': case 'help': case undefined:
      process.stdout.write(USAGE + '\n');
      return undefined;
    default:
      process.stderr.write('unknown command\n' + USAGE + '\n');
      process.exitCode = 2;
      return undefined;
  }
}

main(process.argv.slice(2));
