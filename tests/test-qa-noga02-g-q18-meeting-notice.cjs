'use strict';
// QA NOGA-02 Q-18: the meeting tool says plainly that it files one claim, not a transcript, and a transcript
// section with no declared job says how to declare one. Synthetic temp rooms only. No em-dashes.
process.env.MINDRIAN_MCP_FIRST = 'all';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q18-home-'));
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q18-rooms-'));
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_BRAIN_KEY;

const REPO = path.resolve(__dirname, '..');
const { registerRouterTools } = require(path.join(REPO, 'lib', 'mcp', 'tool-router.cjs'));
const { registerCoreTools } = require(path.join(REPO, 'lib', 'mcp', 'register-core-tools.cjs'));
const { openRoomDb, closeRoomDb } = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));

let passed = 0;
let failed = 0;
async function check(label, fn) {
  try { await fn(); passed += 1; process.stdout.write('ok - ' + label + '\n'); }
  catch (e) { failed += 1; process.stdout.write('FAIL - ' + label + '\n  ' + (e && e.message) + '\n'); }
}
function makeRoom() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-q18-room-'));
  closeRoomDb(openRoomDb(dir));
  return dir;
}
function register(roomDir) {
  const captured = new Map();
  const server = {
    tool: (name, description, schema, handler) => captured.set(name, { description, handler }),
    registerTool: (name, cfg, handler) => captured.set(name, { description: (cfg || {}).description, handler }),
  };
  registerRouterTools(server, roomDir, REPO, { full: '' }, 'cli');
  registerCoreTools(server, { fallbackRoomDir: roomDir, pluginRoot: REPO, surface: 'cli' });
  return captured;
}
function textOf(raw) { return (raw && raw.content && raw.content[0] && raw.content[0].text) || ''; }

(async () => {
  const roomDir = makeRoom();
  const tools = register(roomDir);
  const meeting = tools.get('meeting');

  await check('the description says it files one claim per call, never a whole transcript', async () => {
    assert.match(meeting.description, /never files a whole transcript/);
    assert.match(meeting.description, /at most one claim/);
    assert.match(meeting.description, /artifact_file/);
  });

  await check('the reference-only answer says it files one claim, not a transcript', async () => {
    const t = textOf(await meeting.handler({ command: 'file-meeting', context: 'A: hello. B: hi.' }, { sessionId: 's-q18' }));
    assert.match(t, /files one claim per call, never a whole transcript/);
  });

  await check('an undeclared meetings section gets the plain step to declare its job', async () => {
    const t = textOf(await meeting.handler({ command: 'file-meeting', context: 'A: hello.' }, { sessionId: 's-q18' }));
    assert.match(t, /No job is declared for the section "meetings"/);
    assert.match(t, /add sections\.meetings with job_id, ratified_by and ratified_at to \.mindrian\/section-jobs\.json/);
  });

  await check('a declared meetings section gets no declare step', async () => {
    const dir = makeRoom();
    fs.writeFileSync(path.join(dir, '.mindrian', 'section-jobs.json'), JSON.stringify({
      schema: 'mos.room-section-jobs/1',
      sections: { meetings: { job_id: 'find-problem', ratified_by: 'navigator', ratified_at: '2026-12-05' } },
    }));
    const t = textOf(await register(dir).get('meeting').handler({ command: 'file-meeting', context: 'A: hello.' }, { sessionId: 's-q18b' }));
    assert.match(t, /files one claim per call/);
    assert.doesNotMatch(t, /No job is declared for the section "meetings"/);
  });

  await check('a written claim says the transcript itself was not filed', async () => {
    const t = textOf(await meeting.handler({ command: 'file-meeting', knowledge_type: 'fact',
      claim_text: 'Visits were missed more often late in the study.' }, { sessionId: 's-q18c' }));
    assert.match(t, /gate_id/);
    assert.match(t, /One claim was written\. The transcript itself was not filed/);
  });

  process.stdout.write('\n' + passed + ' passed, ' + failed + ' failed\n');
  process.exit(failed === 0 ? 0 : 1);
})();
