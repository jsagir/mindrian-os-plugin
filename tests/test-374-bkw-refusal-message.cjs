#!/usr/bin/env node
'use strict';

/**
 * Quick 261224-bkw, part D: a refusal from the Eureka engine shows its own sentence, not a block of JSON.
 *
 * Why: a refusal can carry { status: 'refused', message } as structured content, and its text part holds the JSON
 * of the same object. The plugin showed the text part.
 *
 * Each arm runs through both decoders: decodeResponse, and callEurekaWorkflow with an in-process fake client. No
 * engine, no network. One line each at column 1: "ok - R<n> ..." or "FAIL - R<n> ...".
 *   R1  isError with a text only, or with no content: as before
 *   R2  isError with a structured refusal: the sentence of the refusal, exactly
 *   R3  a known typed need still wins, from the text and from the structured message
 *   R4  a long message is cut at whole characters to 500 at most; control characters become spaces
 *   R5  a structured part that is not a usable refusal: the text, as before
 *   R6  status refused without isError is not touched
 *
 * CJS. Hyphens only.
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const ENGINE = fs.mkdtempSync(path.join(os.tmpdir(), 't374-bkw-refusal-'));
fs.writeFileSync(path.join(ENGINE, 'pyproject.toml'), '[project]\nname = "mindrian-eureka"\n\n[project.scripts]\neureka-mcp = "fixture:main"\n');

const run = require(path.join(REPO, 'lib', 'mcp', 'tools', 'eureka-capability-run.cjs'));
const analyze = require(path.join(REPO, 'lib', 'mcp', 'tools', 'eureka-graph-analyze.cjs'));

const EMOJI = '\u{1F600}';
const FALLBACK = 'Eureka MCP rejected the graph analysis request.';
const REJECTED = 'engine_rejected_request';
const NEED = "Install the optional extra: pip install 'mindrian-eureka[modern-encoder]'";
const textPart = (text) => [{ type: 'text', text }];
const refused = (message) => ({ status: 'refused', code: 'run_failed', message, details: {} });
const errorReply = (structuredContent, text) => ({ isError: true, structuredContent,
  content: textPart(text === undefined ? JSON.stringify(structuredContent) : text) });

class FakeTransport { constructor() { this.stderr = null; } }
const DECODERS = [
  ['decodeResponse', async (reply) => run.decodeResponse(reply, FALLBACK)],
  ['callEurekaWorkflow', (reply) => analyze.callEurekaWorkflow('graph.explore_local_relationships', {}, { MINDRIAN_EUREKA_ROOT: ENGINE }, undefined, {
    StdioClientTransport: FakeTransport,
    Client: class { async connect() { /* nothing */ } async close() { /* nothing */ } async callTool() { return reply; } },
  })],
];

let failed = 0;
async function chk(id, label, fn) {
  try {
    for (const [name, decode] of DECODERS) await fn(decode, name);
    process.stdout.write('ok - ' + id + ' ' + label + '\n');
  } catch (err) {
    failed += 1;
    process.stdout.write('FAIL - ' + id + ' ' + label + ' :: ' + String((err && err.message) || err).split('\n')[0] + '\n');
  }
}

async function main() {
  await chk('R1', 'a text refusal and an empty refusal answer as before', async (decode, name) => {
    assert.deepEqual(await decode({ isError: true, content: textPart('The text of the engine.') }),
      { ok: false, reason: REJECTED, message: 'The text of the engine.' }, name);
    assert.deepEqual(await decode({ isError: true, content: [{ type: 'text', text: 'one' }, { type: 'image' }, { type: 'text', text: 'two' }] }),
      { ok: false, reason: REJECTED, message: 'one\ntwo' }, name);
    for (const reply of [{ isError: true }, { isError: true, content: [] }]) {
      assert.deepEqual(await decode(reply), { ok: false, reason: REJECTED, message: FALLBACK }, name);
    }
  });

  await chk('R2', 'a structured refusal shows its sentence', async (decode, name) => {
    const out = await decode(errorReply(refused('The requested operation failed.')));
    assert.equal(out.message, 'The requested operation failed.', name + ' message ' + out.message);
    assert.deepEqual(out, { ok: false, reason: REJECTED, message: 'The requested operation failed.' }, name);
  });

  await chk('R3', 'a known typed need still wins', async (decode, name) => {
    const fromText = await decode(errorReply(refused('The requested operation failed.'), NEED));
    const fromMessage = await decode({ isError: true, structuredContent: refused(NEED), content: [] });
    for (const out of [fromText, fromMessage]) {
      assert.equal(out.cause, 'extra_missing', name + ' cause ' + out.cause);
      assert.equal(out.route_state, 'needs_extra', name);
      assert.deepEqual(out.needs, ['modern-encoder'], name);
      assert.equal(typeof out.fix, 'string', name);
    }
    assert.deepEqual(fromMessage, fromText, name);
  });

  await chk('R4', 'a long message is cut at whole characters and holds no control character', async (decode, name) => {
    const cut = await decode(errorReply(refused('m'.repeat(499) + EMOJI + ' and a tail')));
    assert.equal(cut.message, 'm'.repeat(499), name + ' length ' + cut.message.length);
    assert.equal(cut.message.isWellFormed(), true, name);
    const long = await decode(errorReply(refused('m'.repeat(900))));
    assert.equal(long.message, 'm'.repeat(500), name);
    const control = await decode(errorReply(refused(' one\u0000two\nthree\u001b[31m\u007f ')));
    assert.equal(control.message, 'one two three [31m', name);
  });

  await chk('R5', 'a structured part that is not a usable refusal gives the text', async (decode, name) => {
    const bodies = [{ ...refused('Not shown.'), status: 'failed' }, refused(''), refused('   '), refused('\u0000\u0001'), refused(42), refused(undefined),
      [refused('Not shown.')], null, undefined, 'refused'];
    for (const body of bodies) {
      assert.deepEqual(await decode(errorReply(body, 'The text of the engine.')),
        { ok: false, reason: REJECTED, message: 'The text of the engine.' }, name + ' ' + JSON.stringify(body));
    }
  });

  await chk('R6', 'status refused without isError is a normal result', async (decode, name) => {
    const body = { status: 'refused', reason: 'plan_unknown', message: 'No plan matches.' };
    assert.deepEqual(await decode({ structuredContent: body, content: textPart(JSON.stringify(body)) }), { ok: true, result: body }, name);
  });

  fs.rmSync(ENGINE, { recursive: true, force: true });
  process.stdout.write(failed ? '\n' + failed + ' arm(s) failed\n' : '\nall arms passed\n');
  process.exit(failed ? 1 : 0);
}
main().catch((error) => { console.error(error); process.exit(1); });
