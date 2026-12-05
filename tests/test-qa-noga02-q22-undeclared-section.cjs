#!/usr/bin/env node
'use strict';
/*
 * QA NOGA-02 Q-22: a filing into a section with no declared job wrote 0 links and said only section_job_unresolved.
 *
 * Contract after the fix:
 *   C1  artifact_file into an undeclared section (analysis), no goal job: no link, and the receipt states plainly
 *       that no job is declared and gives the one step to declare it (the room file and the entry shape).
 *   C2  the same section declared in the room file .mindrian/section-jobs.json: the filing links to that job.
 *       (Root cause: the filing gate read only the shipped canon, never the room declaration.)
 *   C3  an undeclared section (references) in a room with a ratified goal job: the filing links to the goal job,
 *       the nearest declared job, and the receipt says so.
 *   C4  claim_write with focus on an undeclared section in that room: the same goal job link.
 *
 * Harness: the tests/test-36925-an01.cjs fake-server seam, isolated HOME, fixture room only. Node built-ins only.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const H = require('./helpers/isolated-home-36925.cjs');

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + detail : '')); }
}
function makeFakeServer() {
  const tools = {};
  return {
    tools,
    tool(name, _d, _s, handler) { tools[name] = handler; },
    registerTool(name, _config, handler) { tools[name] = handler; },
    server: { getClientVersion() { return { name: 'claude-code', version: '2.1.0' }; }, getClientCapabilities() { return {}; } },
  };
}
function parse(res) {
  const text = res && res.content && res.content[0] && res.content[0].text;
  if (!text) return null;
  const marker = text.indexOf('\n\n## Suggested Next');
  try { return JSON.parse(marker === -1 ? text : text.slice(0, marker)); } catch (_e) { return null; }
}

const iso = H.mkIsolatedHome('qa22');
for (const k of ['MINDRIAN_MCP_FIRST', 'CLAUDE_ACTIVE_ROOM', 'CLAUDE_CODE_SESSION_ID', 'MINDRIAN_ACTIVE_SESSION_ID']) delete process.env[k];

async function main() {
  const SLUG = 'qa22-room';
  const SESSION = 'sess-qa22';
  const room = H.birthFixtureRoom({ iso, slug: SLUG, sessionId: 'qa22-birth' });
  check('fixture room born under the isolated rooms home', room && room.ok !== false && fs.existsSync(room.roomDir));
  delete process.env.MINDRIAN_MCP_FIRST;
  delete process.env.CLAUDE_ACTIVE_ROOM;

  const toolRouter = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
  const views = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'views.cjs'));
  const claim = require(path.join(ROOT, 'lib', 'mcp', 'tools', 'claim.cjs'));
  const navigation = require(path.join(ROOT, 'lib', 'core', 'navigation.cjs'));
  const jtbdState = require(path.join(ROOT, 'lib', 'hmi', 'jtbd-state.cjs'));
  const { insertNode } = require(path.join(ROOT, 'lib', 'core', 'node-insert.cjs'));

  const server = makeFakeServer();
  const ctx = { fallbackRoomDir: null, surface: 'cli' };
  toolRouter.registerRouterTools(server, path.join(iso.home, 'boot-fallback'), ROOT, { compact: '' }, 'cli');
  views.register(server, ctx);
  claim.register(server, ctx);
  const bound = parse(await server.tools.room_bind({ room: SLUG }, { sessionId: SESSION }));
  check('room_bind binds the session', !!bound && bound.ok === true && bound.effective === true, JSON.stringify(bound));
  const extra = { sessionId: SESSION };
  const call = async (name, args) => parse(await server.tools[name](args, extra));

  // ---- C1 --------------------------------------------------------------------------------------------------------
  const c1 = await call('artifact_file', { section: 'analysis', filename: 'c1-note', content: '---\ntitle: c1\n---\n\nAn analysis note.\n' });
  const a1 = c1 && c1.anchor_edge;
  check('C1 filing lands', !!c1 && c1.ok === true, JSON.stringify(c1));
  check('C1 no link, typed reason kept', !!a1 && a1.ok === false && a1.reason === 'section_job_unresolved' && a1.gate_reason === 'section_job_undeclared', JSON.stringify(a1));
  check('C1 the receipt states plainly that no job is declared for the section',
    !!a1 && typeof a1.plain === 'string' && /no job is declared/i.test(a1.plain) && a1.plain.indexOf('analysis') !== -1, JSON.stringify(a1));
  check('C1 the receipt gives the one step to declare it',
    !!a1 && !!a1.declare && a1.declare.file === '.mindrian/section-jobs.json' && !!a1.declare.entry && !!a1.declare.entry.sections && !!a1.declare.entry.sections.analysis,
    JSON.stringify(a1 && a1.declare));
  check('C1 links.plain carries the same statement', !!c1 && !!c1.links && /no job is declared/i.test(c1.links.plain), JSON.stringify(c1 && c1.links));

  // ---- C2 --------------------------------------------------------------------------------------------------------
  fs.mkdirSync(path.join(room.roomDir, '.mindrian'), { recursive: true });
  fs.writeFileSync(path.join(room.roomDir, '.mindrian', 'section-jobs.json'), JSON.stringify({
    schema: 'mos.room-section-jobs/1',
    sections: { analysis: { job_id: 'find-bottleneck', ratified_by: 'navigator', ratified_at: '2026-12-04' } },
  }));
  const c2 = await call('artifact_file', { section: 'analysis', filename: 'c2-note', content: '---\ntitle: c2\n---\n\nA declared analysis note.\n' });
  const a2 = c2 && c2.anchor_edge;
  check('C2 a room-declared section job links the filing', !!a2 && a2.ok === true, JSON.stringify(a2));
  const db = navigation.openRoomDbForCaller(room.roomDir);
  try {
    const n2 = navigation.REASONING_NODE_ID('claim:artifact', c2 && c2.artifact_id);
    const e2 = db.prepare("SELECT target FROM edges WHERE source = ? AND type = 'SOURCED_FROM' AND target LIKE 'jtbd:%'").get(n2);
    check('C2 room.db carries SOURCED_FROM to jtbd:find-bottleneck', !!e2 && e2.target === 'jtbd:find-bottleneck', JSON.stringify(e2));

    // ---- C3 ------------------------------------------------------------------------------------------------------
    const g = jtbdState.setGoal(room.roomDir, { jtbd: 'validate-idea', set_by: 'test' });
    check('C3 fixture goal job set', !!g && g.jtbd === 'validate-idea');
    const c3 = await call('artifact_file', { section: 'references', filename: 'c3-note', content: '---\ntitle: c3\n---\n\nA reference note.\n' });
    const a3 = c3 && c3.anchor_edge;
    check('C3 an undeclared section links to the room goal job', !!a3 && a3.ok === true && a3.via === 'room_goal_job' && a3.job_id === 'validate-idea', JSON.stringify(a3));
    check('C3 the receipt says the section has no job of its own and names the goal job',
      !!a3 && typeof a3.plain === 'string' && /no job is declared/i.test(a3.plain) && /goal job/i.test(a3.plain), JSON.stringify(a3));
    const n3 = navigation.REASONING_NODE_ID('claim:artifact', c3 && c3.artifact_id);
    const e3 = db.prepare("SELECT target FROM edges WHERE source = ? AND type = 'SOURCED_FROM' AND target LIKE 'jtbd:%'").get(n3);
    check('C3 room.db carries SOURCED_FROM to jtbd:validate-idea', !!e3 && e3.target === 'jtbd:validate-idea', JSON.stringify(e3));
    check('C3 links.written names the job anchor', !!c3 && !!c3.links && c3.links.written.some((l) => l.target_kind === 'job_anchor'), JSON.stringify(c3 && c3.links));

    // ---- C4 ------------------------------------------------------------------------------------------------------
    insertNode(db, 'claim:qa22-focus', 'claim', JSON.stringify({ section: 'references' }), {
      source_path: 'test:qa22', created_by: 'user', epistemic_type: 'observation', review_status: 'proposed',
    });
    navigation.setFocus(db, SESSION, 'claim:qa22-focus', 'user');
    const c4 = await call('claim_write', { knowledge_type: 'fact', text: 'A claim under an undeclared section.', source_segment: 'seg-qa22' });
    const a4 = c4 && c4.anchor_edge;
    check('C4 claim_write links to the room goal job', !!a4 && a4.ok === true && a4.via === 'room_goal_job' && a4.job_id === 'validate-idea', JSON.stringify(a4));
  } finally {
    navigation.closeRoomDbForCaller(db);
  }

  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed === 0 ? 0 : 1);
}
main().catch((e) => { console.log('FAIL: threw ' + ((e && e.stack) || e)); process.exit(1); });
