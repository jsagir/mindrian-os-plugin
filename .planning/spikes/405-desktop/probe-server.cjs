#!/usr/bin/env node
'use strict';

/*
 * Phase 405 slice 0: the stdio probe server (design section 6).
 *
 * Built on the repo's pinned packages (@modelcontextprotocol/server 2.1.0,
 * @modelcontextprotocol/ext-apps 2.0.3, zod 4.6.5), installed in the kit
 * folder by npm ci from the kit lockfile. The design names
 * @modelcontextprotocol/sdk; the repo pins the v2 split packages instead
 * (reported as a design gap in 405-SPIKES.md).
 *
 * Tools: s1_where, s1_hold, s1_spawn, s1_status, s1_write, s1_card,
 * s1_click (app-only, visibility ["app"], design G-6), and zz_dummy_01 to
 * zz_dummy_40 when MOS405_DUMMIES=1. One prompt: s1_probe_prompt. Server
 * instructions hold the canary word (leg SP6d). The server declares the
 * io.modelcontextprotocol/ui extension capability (design G-2).
 *
 * stdout carries protocol lines only. No network module, no fetch, no
 * Brain, no Theo (Canon Part 8). No lib/core module, no room database of a
 * room (Part 9). Every reply follows the privacy rule of probe-lib.cjs.
 */

const path = require('node:path');
const lib = require('./probe-lib.cjs');

const SERVER_FILE = __filename;
const NAMED_TOOLS = ['s1_where', 's1_hold', 's1_spawn', 's1_status', 's1_write', 's1_card', 's1_click'];

function result(obj) {
  return { content: [{ type: 'text', text: JSON.stringify(obj) }], structuredContent: obj };
}

function scopedRequireOk() {
  try {
    const p = require.resolve('@modelcontextprotocol/server').replace(/\\/g, '/');
    return p.includes('node_modules/@modelcontextprotocol/');
  } catch (_e) { return false; }
}

async function loadExtApps() {
  try {
    return { mod: require('@modelcontextprotocol/ext-apps/server'), how: 'require' };
  } catch (_e) {
    // Older Node lines cannot require an ES module; import() works there.
    return { mod: await import('@modelcontextprotocol/ext-apps/server'), how: 'import' };
  }
}

function buildServer(deps) {
  const { McpServer, z, ext, extHow } = deps;
  const { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } = ext;
  const s = new McpServer(
    { name: lib.PROC.serverName, version: '0.0.1' },
    {
      instructions: lib.INSTRUCTIONS,
      capabilities: { extensions: { 'io.modelcontextprotocol/ui': {} } },
    }
  );
  const inner = s.server;
  const empty = z.object({});

  function clientFacts(ctx) {
    let caps = null;
    let info = null;
    let pv = null;
    try { caps = inner.getClientCapabilities() || null; } catch (_e) { caps = null; }
    try { info = inner.getClientVersion() || null; } catch (_e) { info = null; }
    try { pv = inner.getNegotiatedProtocolVersion() || null; } catch (_e) { pv = null; }
    // A modern-era request carries the client facts in the request _meta.
    const meta = ctx && ctx.mcpReq && ctx.mcpReq._meta;
    if (meta && typeof meta === 'object') {
      for (const [k, v] of Object.entries(meta)) {
        if (!caps && /clientCapabilities$/.test(k) && v && typeof v === 'object') caps = v;
        if (!info && /clientInfo$/.test(k) && v && typeof v === 'object') info = v;
        if (!pv && /protocolVersion$/.test(k) && typeof v === 'string') pv = v;
      }
    }
    return { caps, info, pv };
  }

  function wrap(tool, fn) {
    return async (args, ctx) => {
      lib.log('tool_call', tool, null);
      return fn(args || {}, ctx);
    };
  }

  s.registerTool('s1_where', {
    title: 'MOS 405 probe: where',
    description: 'Phase 405 spike probe. Returns the process, runtime and client facts of this probe server (hashes, counts and labels only).',
    inputSchema: empty,
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, wrap('s1_where', async (_args, ctx) => {
    const f = clientFacts(ctx);
    return result(lib.where({
      clientInfo: f.info,
      protocolVersion: f.pv,
      clientCapabilities: f.caps,
      scopedRequireOk: scopedRequireOk(),
      serverFile: SERVER_FILE,
      extra: { ext_apps_load: extHow },
    }));
  }));

  s.registerTool('s1_hold', {
    title: 'MOS 405 probe: hold',
    description: 'Phase 405 spike probe. Waits the given seconds (1 to 30, default 20), then returns held_ms.',
    inputSchema: z.object({ seconds: z.number().int().min(1).max(30).optional() }),
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, wrap('s1_hold', async (args) => result(await lib.hold(args.seconds, 's1_hold'))));

  s.registerTool('s1_spawn', {
    title: 'MOS 405 probe: spawn',
    description: 'Phase 405 spike probe. Spawns a detached stand-in child with the spike 012 spawn rule and returns at once.',
    inputSchema: empty,
    annotations: { readOnlyHint: false, openWorldHint: false },
  }, wrap('s1_spawn', async () => result(lib.spawnStandIn())));

  s.registerTool('s1_status', {
    title: 'MOS 405 probe: status',
    description: 'Phase 405 spike probe. Returns the spawn state, the last probe write, the card event counts and the hold counts.',
    inputSchema: empty,
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, wrap('s1_status', async () => result(lib.status())));

  s.registerTool('s1_write', {
    title: 'MOS 405 probe: write',
    description: 'Phase 405 spike probe. Writes one scratch text file and one scratch SQLite row, then reads both back. Seams: none, read_only, sleep_after_write, exit_between. resume completes a pending write.',
    inputSchema: z.object({
      seam: z.enum(['none', 'read_only', 'sleep_after_write', 'exit_between']).optional(),
      resume: z.boolean().optional(),
    }),
    annotations: { readOnlyHint: false, openWorldHint: false },
  }, wrap('s1_write', async (args) => result(await lib.write(args))));

  registerAppTool(s, 's1_card', {
    title: 'MOS 405 probe: card',
    description: 'Phase 405 spike probe. Shows the probe card (a ui resource with two buttons).',
    inputSchema: empty,
    annotations: { readOnlyHint: true, openWorldHint: false },
    _meta: { ui: { resourceUri: lib.CARD_URI } },
  }, wrap('s1_card', async () => {
    lib.log('card_called', 's1_card', null);
    return {
      content: [{ type: 'text', text: 'MOS 405 probe card. If no card appears, write: no card.' }],
      structuredContent: { card: 'mos-405-probe', resource_uri: lib.CARD_URI },
    };
  }));

  registerAppResource(s, 'mos-405-probe-card', lib.CARD_URI, { mimeType: RESOURCE_MIME_TYPE }, async () => ({
    contents: [{
      uri: lib.CARD_URI,
      mimeType: RESOURCE_MIME_TYPE,
      text: lib.buildCardHtml(__dirname),
      _meta: { ui: { prefersBorder: true, csp: { resourceDomains: [], connectDomains: [] } } },
    }],
  }));

  registerAppTool(s, 's1_click', {
    title: 'MOS 405 probe: click',
    description: 'Phase 405 spike probe. Called by the probe card only. Records one card event.',
    inputSchema: z.object({ event: z.string().max(64) }),
    annotations: { readOnlyHint: false, openWorldHint: false },
    _meta: { ui: { visibility: ['app'] } },
  }, wrap('s1_click', async (args) => {
    const ev = lib.sanitizeEvent(args.event);
    lib.log('s1_click', 's1_click', { event: ev });
    return {
      content: [{ type: 'text', text: 'click: received (' + ev + ')' }],
      structuredContent: { click: 'received', event: ev },
    };
  }));

  if (process.env.MOS405_DUMMIES === '1') {
    for (let i = 1; i <= 40; i += 1) {
      const name = 'zz_dummy_' + String(i).padStart(2, '0');
      const cfg = {
        title: 'MOS 405 probe dummy ' + String(i).padStart(2, '0'),
        description: 'Phase 405 deferral probe dummy tool. Test only. Returns its name and the call time.',
        inputSchema: empty,
        annotations: { readOnlyHint: true, openWorldHint: false },
      };
      if (i <= 20) cfg._meta = { 'anthropic/alwaysLoad': true };
      s.registerTool(name, cfg, wrap(name, async () => result({ tool: name, called_at: new Date().toISOString() })));
    }
  }

  s.registerPrompt('s1_probe_prompt', {
    title: 'MOS 405 probe prompt',
    description: 'Phase 405 spike probe prompt. Asks for the s1_where reply.',
  }, async () => {
    lib.log('prompt_get', 's1_probe_prompt', null);
    return {
      messages: [{ role: 'user', content: { type: 'text', text: 'Call the MOS 405 probe tool s1_where and show its reply as it is.' } }],
    };
  });

  return s;
}

async function main() {
  const { McpServer } = require('@modelcontextprotocol/server');
  const { serveStdio } = require('@modelcontextprotocol/server/stdio');
  const { z } = require('zod');
  const { mod: ext, how: extHow } = await loadExtApps();
  lib.log('server_started', null, { node_version: process.version, dummies: process.env.MOS405_DUMMIES === '1', ext_apps_load: extHow });
  serveStdio(() => buildServer({ McpServer, z, ext, extHow }));
  process.stdin.on('end', () => { lib.log('stdin_end', null, null); process.exit(0); });
}

main().catch((e) => {
  lib.log('server_failed', null, { code: lib.label(e && e.code) || 'error' });
  process.stderr.write('mos-405-probe: start failed: ' + (lib.label(e && e.code) || 'error') + '\n');
  process.exit(1);
});

module.exports = { NAMED_TOOLS, SERVER_DIR: path.dirname(SERVER_FILE) };
