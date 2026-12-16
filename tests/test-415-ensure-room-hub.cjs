#!/usr/bin/env node
'use strict';
/**
 * tests/test-415-ensure-room-hub.cjs
 *
 * Phase 415 plan 07 (design slice S3): ensureRoomHub, the per-room CLAUDE.md line writer and the one seal rule.
 * Helper legs E1 to E9 (plan 415-08 appends call-site legs C).
 *
 *   E1  a born room: status written; AGENTS.md, ONTOLOGY.md and CLAUDE.md exist; CLAUDE.md equals the template.
 *   E2  a GUARDRAIL.md room: status sealed; none of the three files exists; writeRoomClaudeMd writes nothing.
 *   E3  a registry-sealed room (slug passed): status sealed; no file written.
 *   E4  a registry-archived room that is not sealed: status written.
 *   E5  a mindrianOS-shaped CLAUDE.md (3,898 bytes, no @AGENTS.md line) gains one first line; the rest is the
 *       original bytes; a second call leaves it unchanged. A CRLF file gets a CRLF line.
 *   E6  a CLAUDE.md with @AGENTS.md on its fifth line is not changed.
 *   E7  writeHubFiles stubbed to throw: status failed with a reason, no throw.
 *   E8  no slug passed: the directory basename is the registry key (sealed true gives sealed).
 *   E9  cross-room-aggregator isRoomSealed(path, slug) equals room-seal isRoomSealed(path, slug) for a
 *       GUARDRAIL room, a registry-sealed room and an open room; the eureka projection still refuses a
 *       GUARDRAIL room and a registry-archived room.
 *
 * Every room lives in an isolated mkdtemp HOME (tests/fixtures/415/hub-fixtures.cjs). All text is synthetic.
 * No em or en dashes in this file.
 */

const fs = require('node:fs');
const path = require('node:path');

const F = require('./fixtures/415/hub-fixtures.cjs');
const ROOT = F.ROOT;
const HUB_PATH = path.join(ROOT, 'lib', 'core', 'room-hub.cjs');
const TEMPLATE_PATH = path.join(ROOT, 'templates', 'room-hub', 'CLAUDE.md.tmpl');

let passed = 0;
let failed = 0;
const failedNames = [];
async function leg(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('PASS: ' + name);
  } catch (e) {
    failed += 1;
    failedNames.push(name);
    console.log('FAIL: ' + name + '\n    ' + String((e && e.stack) || e).split('\n').slice(0, 6).join('\n    '));
  }
}
function check(cond, msg) { if (!cond) throw new Error(msg); }
function eq(a, b, msg) {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x !== y) throw new Error(msg + ' (expected ' + y + ', got ' + x + ')');
}

function hub() { return require(HUB_PATH); }
function seal() { return require(path.join(ROOT, 'lib', 'core', 'room-seal.cjs')); }
function aggregator() { return require(path.join(ROOT, 'lib', 'core', 'cross-room-aggregator.cjs')); }
function hubPaths(roomDir) {
  return ['AGENTS.md', 'ONTOLOGY.md', 'CLAUDE.md'].map((n) => path.join(roomDir, n));
}
function regPath() { return path.join(process.env.MINDRIAN_ROOMS_HOME, '.rooms', 'registry.json'); }
function setRegistry(slug, patch) {
  const p = regPath();
  const reg = JSON.parse(fs.readFileSync(p, 'utf8'));
  check(reg.rooms && reg.rooms[slug], 'registry entry for ' + slug);
  Object.assign(reg.rooms[slug], patch);
  fs.writeFileSync(p, JSON.stringify(reg, null, 2) + '\n', 'utf8');
}
// A synthetic mindrianOS-shaped hand CLAUDE.md of exactly n bytes, without an @AGENTS.md line.
function handClaude(n, eol) {
  const e = eol || '\n';
  let s = '# Room instructions (hand written)' + e + e + 'Read ROOM.md first. Agents live in AGENTS.md (no import line).' + e + e;
  let k = 0;
  while (Buffer.byteLength(s, 'utf8') < n - 90) { k += 1; s += 'Rule ' + k + ': keep the synthetic notes short and file them in the right nest.' + e; }
  s += 'z'.repeat(n - Buffer.byteLength(s, 'utf8') - e.length) + e;
  return s;
}

async function main() {
  await leg('E1 a born room: status written; three files; CLAUDE.md equals the template bytes', () => {
    const r = F.bornRoom('e1');
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room' });
    eq([res.status, res.trigger], ['written', 'open_room'], 'result');
    for (const p of hubPaths(r.roomDir)) check(fs.existsSync(p), 'missing ' + path.basename(p));
    check(fs.readFileSync(path.join(r.roomDir, 'CLAUDE.md')).equals(fs.readFileSync(TEMPLATE_PATH)), 'CLAUDE.md is not the template');
    eq(res.claude_md && res.claude_md.created, true, 'claude_md.created');
    check(res.files && res.files.agents && res.files.ontology, 'files entries');
    eq(typeof res.over_cap, 'boolean', 'over_cap reported at the top level');
    const again = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room' });
    eq(again.status, 'unchanged', 'second call');
  });

  await leg('E2 a GUARDRAIL.md room: sealed, no file created, writeRoomClaudeMd writes nothing', () => {
    const r = F.bornRoom('e2');
    fs.writeFileSync(path.join(r.roomDir, 'GUARDRAIL.md'), '# Sealed\n', 'utf8');
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'room_bind' });
    eq([res.status, res.trigger], ['sealed', 'room_bind'], 'result');
    for (const p of hubPaths(r.roomDir)) check(!fs.existsSync(p), path.basename(p) + ' written in a sealed room');
    const c = hub().writeRoomClaudeMd(r.roomDir);
    eq(c.changed, false, 'writeRoomClaudeMd changed a sealed room');
    check(!fs.existsSync(path.join(r.roomDir, 'CLAUDE.md')), 'CLAUDE.md created in a sealed room');
  });

  await leg('E3 a registry-sealed room (slug passed): sealed, no file written', () => {
    const r = F.bornRoom('e3');
    setRegistry(r.slug, { sealed: true });
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'session_start', slug: r.slug });
    eq(res.status, 'sealed', 'status');
    for (const p of hubPaths(r.roomDir)) check(!fs.existsSync(p), path.basename(p) + ' written in a sealed room');
  });

  await leg('E4 a registry-archived room that is not sealed gets its hub', () => {
    const r = F.bornRoom('e4');
    setRegistry(r.slug, { status: 'archived' });
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room', slug: r.slug });
    eq(res.status, 'written', 'status');
    for (const p of hubPaths(r.roomDir)) check(fs.existsSync(p), 'missing ' + path.basename(p));
  });

  await leg('E5 a hand CLAUDE.md gains one @AGENTS.md first line, every other byte kept; second call no change', () => {
    const r = F.bornRoom('e5');
    const cp = path.join(r.roomDir, 'CLAUDE.md');
    const orig = handClaude(3898);
    eq(Buffer.byteLength(orig, 'utf8'), 3898, 'synthetic size');
    fs.writeFileSync(cp, orig, 'utf8');
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room' });
    eq(res.status, 'written', 'status');
    eq(res.claude_md && res.claude_md.inserted_line, true, 'inserted_line');
    const after = fs.readFileSync(cp);
    const first = Buffer.from('@AGENTS.md\n', 'utf8');
    check(after.subarray(0, first.length).equals(first), 'first line is not @AGENTS.md');
    check(after.subarray(first.length).equals(Buffer.from(orig, 'utf8')), 'bytes after the first line differ from the original');
    const mtime = fs.statSync(cp).mtimeMs;
    const res2 = hub().ensureRoomHub(r.roomDir, { trigger: 'open_room' });
    eq(res2.claude_md && res2.claude_md.changed, false, 'second call changed CLAUDE.md');
    check(fs.readFileSync(cp).equals(after), 'second call bytes');
    eq(fs.statSync(cp).mtimeMs, mtime, 'second call mtime');
    // A CRLF file gets a CRLF line.
    const r2 = F.bornRoom('e5crlf');
    const cp2 = path.join(r2.roomDir, 'CLAUDE.md');
    const crlf = handClaude(1200, '\r\n');
    fs.writeFileSync(cp2, crlf, 'utf8');
    hub().writeRoomClaudeMd(r2.roomDir);
    check(fs.readFileSync(cp2).equals(Buffer.from('@AGENTS.md\r\n' + crlf, 'utf8')), 'CRLF insert');
  });

  await leg('E6 a CLAUDE.md with @AGENTS.md on its fifth line is not changed', () => {
    const r = F.bornRoom('e6');
    const cp = path.join(r.roomDir, 'CLAUDE.md');
    const text = '# Notes\n\nline three\nline four\n  @AGENTS.md  \r\nline six\n';
    fs.writeFileSync(cp, text, 'utf8');
    const mtime = fs.statSync(cp).mtimeMs;
    const res = hub().writeRoomClaudeMd(r.roomDir);
    eq(res.changed, false, 'changed');
    eq(fs.readFileSync(cp, 'utf8'), text, 'bytes');
    eq(fs.statSync(cp).mtimeMs, mtime, 'mtime');
  });

  await leg('E7 writeHubFiles stubbed to throw: status failed with a reason, no throw', () => {
    const r = F.bornRoom('e7');
    const h = hub();
    const orig = h.writeHubFiles;
    let res;
    try {
      h.writeHubFiles = () => { throw new Error('synthetic writer failure'); };
      res = h.ensureRoomHub(r.roomDir, { trigger: 'birth' });
    } finally {
      h.writeHubFiles = orig;
    }
    eq([res.status, res.trigger], ['failed', 'birth'], 'result');
    check(typeof res.reason === 'string' && res.reason.length > 0, 'reason: ' + JSON.stringify(res));
  });

  await leg('E8 no slug passed: the directory basename is the registry key', () => {
    const r = F.bornRoom('e8');
    eq(path.basename(r.roomDir), r.slug, 'fixture basename equals slug');
    setRegistry(r.slug, { sealed: true });
    const res = hub().ensureRoomHub(r.roomDir, { trigger: 'doctor_fix' });
    eq(res.status, 'sealed', 'status');
    for (const p of hubPaths(r.roomDir)) check(!fs.existsSync(p), path.basename(p) + ' written in a sealed room');
  });

  await leg('E9 one seal rule: aggregator equals room-seal; eureka projection still refuses GUARDRAIL and archived', () => {
    const r = F.bornRoom('e9');
    const home = process.env.MINDRIAN_ROOMS_HOME;
    const dirs = {};
    for (const s of ['e9-guard', 'e9-sealed', 'e9-open']) {
      dirs[s] = path.join(home, s);
      fs.mkdirSync(dirs[s], { recursive: true });
    }
    fs.writeFileSync(path.join(dirs['e9-guard'], 'GUARDRAIL.md'), '# Sealed\n', 'utf8');
    const reg = JSON.parse(fs.readFileSync(regPath(), 'utf8'));
    reg.rooms['e9-sealed'] = { abs_path: dirs['e9-sealed'], sealed: true };
    reg.rooms['e9-open'] = { abs_path: dirs['e9-open'], status: 'parked' };
    fs.writeFileSync(regPath(), JSON.stringify(reg, null, 2) + '\n', 'utf8');
    const got = {};
    for (const s of Object.keys(dirs)) {
      got[s] = [aggregator().isRoomSealed(dirs[s], s), seal().isRoomSealed(dirs[s], s)];
    }
    eq(got, { 'e9-guard': [true, true], 'e9-sealed': [true, true], 'e9-open': [false, false] }, 'aggregator vs room-seal');

    // Eureka projection (the 373-02 setup): a bound, ready room with one claim.
    const nav = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
    const sessionId = 'e9-415-session';
    const db = nav.openRoomDbForCaller(r.roomDir);
    let nodeId;
    try {
      const claim = nav.writeClaimNode(db, { knowledge_type: 'fact', text: 'Synthetic sensors detect a synthetic signal.', sessionId, sourceSegment: 'e9-415' });
      check(claim.ok === true, JSON.stringify(claim));
      nodeId = claim.node_id;
    } finally { nav.closeRoomDbForCaller(db); }
    require(path.join(ROOT, 'lib', 'core', 'session-binding.cjs')).writeSessionBinding(sessionId, { bound: [r.slug], primary: r.slug, sticky: true }, { home });
    delete process.env.CLAUDE_ACTIVE_ROOM;
    const { project } = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'eureka-graph-projection.cjs'));
    eq(project({ node_ids: [nodeId] }, {}, { sessionId }).ok, true, 'control: an open room projects');
    const guard = path.join(r.roomDir, 'GUARDRAIL.md');
    fs.writeFileSync(guard, '# Sealed\n', 'utf8');
    eq(project({ node_ids: [nodeId] }, {}, { sessionId }).reason, 'room_sealed', 'GUARDRAIL room refused');
    fs.rmSync(guard);
    setRegistry(r.slug, { status: 'archived' });
    eq(project({ node_ids: [nodeId] }, {}, { sessionId }).reason, 'room_sealed', 'archived room refused');
  });

  console.log('\ntest-415-ensure-room-hub: ' + passed + ' passed, ' + failed + ' failed');
  if (failed > 0) {
    console.log('failed: ' + failedNames.join(' | '));
    process.exit(1);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
