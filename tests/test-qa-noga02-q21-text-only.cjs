#!/usr/bin/env node
'use strict';
/*
 * QA NOGA-02 Q-21: the 13 named intelligence commands return method text and the room map, and compute nothing.
 * Each answer must say so in its first line. No answer may claim a filed output file that does not exist.
 *
 * The 13 commands (QA run NOGA-03): root-cause, find-bottlenecks, causal-extract, causal-trace, causal-predict,
 * dominant-designs, macro-trends (analysis); find-connections, grade, deep-grade, compare-ventures, build-thesis
 * (intelligence); explore-domains (methodology).
 *
 * Fixture rooms only under mkdtemp roots. Node built-ins only. No network.
 */
delete process.env.CLAUDE_CODE_SESSION_ID;
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const W = fs.mkdtempSync(path.join(os.tmpdir(), 'qa21-'));
process.env.HOME = path.join(W, 'home');
fs.mkdirSync(process.env.HOME, { recursive: true });
process.env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:9';
process.on('exit', () => { try { fs.rmSync(W, { recursive: true, force: true }); } catch (_e) { /* best effort */ } });

const router = require(path.join(ROOT, 'lib', 'mcp', 'tool-router.cjs'));
const pipelineState = require(path.join(ROOT, 'lib', 'mcp', 'pipeline-state.cjs'));

let passed = 0;
let failed = 0;
function check(label, cond, detail) {
  if (cond) { passed += 1; console.log('PASS: ' + label); }
  else { failed += 1; console.log('FAIL: ' + label + (detail !== undefined ? ' :: ' + detail : '')); }
}

const NAMED = [
  ['analysis', 'root-cause'], ['analysis', 'find-bottlenecks'], ['analysis', 'causal-extract'],
  ['analysis', 'causal-trace'], ['analysis', 'causal-predict'], ['analysis', 'dominant-designs'],
  ['analysis', 'macro-trends'],
  ['intelligence', 'find-connections'], ['intelligence', 'grade'], ['intelligence', 'deep-grade'],
  ['intelligence', 'compare-ventures'], ['intelligence', 'build-thesis'],
  ['methodology', 'explore-domains'],
];

function makeFakeServer() {
  const tools = {};
  return { tools, tool(name, _d, _s, h) { tools[name] = h; }, registerTool(name, _c, h) { tools[name] = h; } };
}

async function main() {
  const room = path.join(W, 'room');
  fs.mkdirSync(room, { recursive: true });
  fs.writeFileSync(path.join(room, 'STATE.md'), '# State\n\nfixture\n');
  const server = makeFakeServer();
  router.registerRouterTools(server, room, ROOT, { full: '' }, 'cli');

  check('the constant TEXT_ONLY_LINE is exported', typeof router.TEXT_ONLY_LINE === 'string' && router.TEXT_ONLY_LINE.length > 0);

  for (const [tool, command] of NAMED) {
    const res = await server.tools[tool]({ command, context: 'fixture focus' }, {});
    const text = String((res && res.content && res.content[0] && res.content[0].text) || '');
    const first = text.split('\n')[0];
    check(command + ': the first line says method text only and nothing computed',
      /method text only/i.test(first) && /nothing (was )?computed/i.test(first), first);
    const claims = text.match(/\*\*Output filed:\*\* `([^`]+)`/g) || [];
    const falseClaims = claims.filter((m) => !fs.existsSync(path.join(room, m.replace(/^.*`([^`]+)`$/, '$1'))));
    check(command + ': no claim of a filed output that does not exist', falseClaims.length === 0, falseClaims.join(' | '));
    check(command + ': the answer says that no output file was written', /not filed|no file was written/i.test(text), text.slice(-400));
  }

  // Q-21 follow-up: the suggested-next line never says work was done.
  const DONE_CLAIM = /(analysis complete|operation complete|grade done|grade complete|scenarios mapped|root causes identified|factors extracted|chains traced|predictions generated)/i;
  for (const [tool, command] of NAMED) {
    const res = await server.tools[tool]({ command, context: 'fixture focus' }, {});
    const text = String((res && res.content && res.content[0] && res.content[0].text) || '');
    const hit = text.match(DONE_CLAIM);
    check(command + ': the next-step line claims no finished work', !hit, hit ? hit[0] : '');
  }
  // scientific-roadmap computes a read-only entry check, so its first line says which part ran.
  {
    const res = await server.tools.methodology({ command: 'scientific-roadmap', context: 'fixture focus' }, {});
    const first = String((res && res.content && res.content[0] && res.content[0].text) || '').split('\n')[0];
    check('scientific-roadmap: the first line names the method part and the read-only check',
      /method text/i.test(first) && /read-only entry check/i.test(first) && !/^Method text only/.test(first), first);
  }

  // When the output file exists, the context says it is filed.
  fs.mkdirSync(path.join(room, 'analysis'), { recursive: true });
  fs.writeFileSync(path.join(room, 'analysis', 'root-cause-output.md'), '# root cause\n');
  const ctx = pipelineState.formatPipelineContext(room, 'root-cause', 'analysis/root-cause-output.md');
  check('an existing output file reads as filed', /\*\*Output filed:\*\* `analysis\/root-cause-output.md`/.test(ctx), ctx);

  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed === 0 ? 0 : 1);
}
main().catch((e) => { console.log('FAIL: threw ' + ((e && e.stack) || e)); process.exit(1); });
