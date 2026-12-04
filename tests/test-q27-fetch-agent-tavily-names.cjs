'use strict';
/*
 * tests/test-q27-fetch-agent-tavily-names.cjs
 *
 * QA NOGA-02 Q-27: agents/analogy-query-fetcher.md listed only
 * mcp__tavily__tavily-search. The plugin ships no Tavily server, so that name
 * exists only on a machine whose Tavily server key is exactly "tavily". On a
 * machine with the "tavily-mcp" server or the claude.ai Tavily connector the
 * host gave the agent WebSearch only, and the fetch went to the general web.
 *
 * The host grants an agent only the tool names in its `tools:` list, so a fetch
 * agent must list every Tavily search name the plugin itself recognizes (the
 * same three server keys the web credential guard in hooks/hooks.json
 * matches): tavily, tavily-mcp and claude_ai_Tavily. Its body must not tell it
 * to call one single name.
 */

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const AGENTS = path.join(ROOT, 'agents');

const TAVILY_SEARCH_NAMES = [
  'mcp__tavily__tavily-search',
  'mcp__tavily-mcp__tavily-search',
  'mcp__claude_ai_Tavily__tavily_search',
];
const FETCHERS = ['analogy-query-fetcher.md', 'competitor-watch-fetcher.md'];

let failures = 0;
function check(label, cond) {
  console.log((cond ? '  PASS ' : '  FAIL ') + label);
  if (!cond) failures += 1;
}

function toolsList(text) {
  const fm = text.split(/^---\s*$/m)[1] || '';
  const m = fm.match(/^tools:\s*\n((?:\s+-\s+.*\n)+)/m);
  if (!m) return [];
  return m[1].split('\n').map((l) => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
}

// The guard hook's own matcher proves which server keys the plugin treats as Tavily.
const hooks = fs.readFileSync(path.join(ROOT, 'hooks', 'hooks.json'), 'utf8');
check('q27.00 the web guard matcher names the three Tavily server keys',
  /tavily\|tavily-mcp\|claude_ai_Tavily/.test(hooks));

for (const f of FETCHERS) {
  const text = fs.readFileSync(path.join(AGENTS, f), 'utf8');
  const tools = toolsList(text);
  for (const name of TAVILY_SEARCH_NAMES) {
    check('q27.10 ' + f + ' tools lists ' + name, tools.includes(name));
  }
  check('q27.11 ' + f + ' keeps the WebSearch fallback and Read', tools.includes('WebSearch') && tools.includes('Read'));
  check('q27.12 ' + f + ' grants no extract, Write or Brain tool',
    !tools.some((t) => /extract|^Write$|brain|theo/i.test(t)));
  const body = text.split(/^---\s*$/m).slice(2).join('---');
  check('q27.13 ' + f + ' body does not pin one single Tavily name',
    !/(?:Fetch via|Run the search:)\s*`mcp__tavily__tavily-search`/.test(body));
}

// No agent may list only the bare "tavily" server key form.
for (const f of fs.readdirSync(AGENTS).filter((x) => x.endsWith('.md'))) {
  const tools = toolsList(fs.readFileSync(path.join(AGENTS, f), 'utf8'));
  if (tools.includes('mcp__tavily__tavily-search')) {
    check('q27.20 ' + f + ' also lists mcp__tavily-mcp__tavily-search', tools.includes('mcp__tavily-mcp__tavily-search'));
  }
}

console.log(failures === 0 ? 'q27: all checks passed' : ('q27: ' + failures + ' check(s) failed'));
process.exit(failures === 0 ? 0 : 1);
