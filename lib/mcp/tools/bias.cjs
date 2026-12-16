'use strict';
// Phase 415 plan 13 (ROOMHUB-19; owner ruling 7; design 415 slice S5 "Bias",
// rows Z-M2, R-M6, D-m5) - the bias_propose MCP tool, the one new MCP tool of
// phase 415.
//
// The model proposes one bias of the bound room: a way the room's reasoning may
// go wrong, linked to the claims or decisions it may distort. The tool writes it
// through navigation.writeBiasNode (lib/core/navigation/typed-bias.cjs), which
// uses the two write chokepoints only. Modeled on lib/mcp/tools/claim.cjs.
//
// Canon Part 9: the bias lands review_status 'proposed'. The input has no
//   review_status and no resolved field, so this tool can never confirm a bias.
//   Only a human confirms it, on a gate_render card whose subject_node_id is the
//   bias id (plan 415-14), through navigation.confirmNode.
// Canon Part 8: zero Brain or network tokens in this module. The bias name and
//   text stay in the local room graph; the Part 8 lexicon records them (415-12).
// Canon Part 11 (born wired): register(server, ctx) plus the connectors export,
//   one declared HITL shape ('none': the tool proposes and renders no fork).
//   Auto-discovered by lib/mcp/register-core-tools.cjs; listed in GOVERNED of
//   lib/mcp/graph-catchup-spawn.cjs. Never requires a sibling tools/*.cjs.
//
// Hyphens only, no em dash.

const { z } = require('zod');

const navigation = require('../../core/navigation.cjs');
const { resolveEffectiveSessionId } = require('../../core/session-binding.cjs');
const { WriteUnitBusyError } = require('../../core/navigation/write-unit.cjs');
const { isWritePathEnabled, writePathOffHint } = require('../mcp-first-flag.cjs');
const { readClientIdentity } = require('../surface-detect.cjs');
const { resolveMcpWriteRoom, claimSessionRefusal } = require('../session-room.cjs');

// The context_assemble focus_node_id shape: a local node id only.
const LOCAL_NODE_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_.:/-]*$/;
const LOCAL_NODE_ID_MSG = 'must be a local node id (letters, digits, hyphen, underscore, colon, dot, slash)';

function textResponse(payload, isError) {
  const result = { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
  if (isError) result.isError = true;
  return result;
}

// The per-call write gate (claim.cjs pattern, independently re-declared).
function writePathRefusal(server, ctx, extra) {
  const clientVersion = readClientIdentity(server, extra).clientVersion;
  if (isWritePathEnabled({ surface: ctx && ctx.surface, clientVersion: clientVersion })) return null;
  return textResponse({
    ok: false,
    reason: 'write_path_disabled',
    hint: writePathOffHint({ surface: ctx && ctx.surface, clientVersion: clientVersion }),
  }, true);
}

// The claim session refusal, with the words for a bias.
function biasSessionRefusal() {
  return Object.assign({}, claimSessionRefusal(), {
    message: 'This connection has no session identity, so the bias was not filed: a write needs a session that '
      + 'bound a room. Use a connection that carries a session (a stdio server mints one per window).',
  });
}

function localNodeId() {
  return z.string().min(1).max(200).regex(LOCAL_NODE_ID_RE, LOCAL_NODE_ID_MSG);
}

function register(server, ctx) {
  server.registerTool(
    'bias_propose',
    {
      title: 'Bias Propose',
      description: "Proposes one bias of this room: a way the room's reasoning may go wrong, linked to the claims or decisions it may distort. Writes a proposed bias node and CONCERNS edges in the local room graph; nothing leaves the machine. The bias stays proposed until the owner confirms it on a gate_render card whose subject_node_id is the bias id.",
      inputSchema: z.object({
        name: z.string().min(1).max(120).describe('Short name of the bias.'),
        text: z.string().min(1).max(300).describe('One sentence: how the bias may distort the reasoning.'),
        warning_sign: z.string().max(200).optional().describe('Optional sign that the bias is at work.'),
        source: z.enum(Array.from(navigation.BIAS_SOURCES)).describe('Who saw the bias.'),
        concerns: z.array(localNodeId()).min(1).max(10)
          .describe('Local ids of the claim, CausalClaim or decision nodes the bias may distort.'),
        sourced_from: localNodeId().optional().describe('Optional local node id the bias came from.'),
      }),
    },
    async ({ name, text, warning_sign, source, concerns, sourced_from }, extra) => {
      const refused = writePathRefusal(server, ctx, extra);
      if (refused) return refused;
      const sessionId = resolveEffectiveSessionId(undefined, extra);
      if (!sessionId) return textResponse(biasSessionRefusal(), true);
      const writeRoom = resolveMcpWriteRoom({ sessionId: sessionId, ctx: ctx });
      if (!writeRoom.ok) return textResponse(writeRoom.refusal, true);
      const roomDir = writeRoom.dir;
      const db = navigation.openRoomDbForCaller(roomDir);
      if (!db) return textResponse({ ok: false, reason: 'no_room_db', room_dir: roomDir }, true);
      try {
        // The reply is built from the writer's own return value.
        const r = navigation.writeBiasNode(db, {
          name: name,
          text: text,
          warning_sign: warning_sign,
          source: source,
          concerns: concerns,
          sourced_from: sourced_from,
        });
        if (!r || r.ok !== true) {
          return textResponse({
            ok: false,
            reason: (r && r.reason) || 'bias_write_failed',
            detail: (r && r.detail) || null,
            room_dir: roomDir,
          }, true);
        }
        const reply = {
          ok: true,
          node_id: r.node_id,
          review_status: 'proposed',
          concerns: Array.from(new Set(concerns)),
          edges_written: r.edges_written,
          confirm_with: 'gate_render subject_node_id',
          room_dir: roomDir,
        };
        if (typeof r.sourced_from_written === 'boolean') reply.sourced_from_written = r.sourced_from_written;
        return textResponse(reply, false);
      } catch (e) {
        if (e instanceof WriteUnitBusyError || (e && e.name === 'WriteUnitBusyError')) {
          return textResponse({ ok: false, reason: 'room_db_busy', retryable: true, room_dir: roomDir }, true);
        }
        throw e;
      } finally {
        navigation.closeRoomDbForCaller(db);
      }
    }
  );
}

// Born-wired SOURCE of truth (Part 11 R1/R16). scripts/build-connector-registry.cjs
// reads this export and regenerates data/mcp-tool-connectors.json and
// data/connector-registry.json; never hand-edit either file.
const connectors = [
  {
    tool: 'bias_propose',
    surface: 'bias_propose',
    connector: 'mcp-tool',
    hitl_shape: 'none',
    hitl_why: 'proposes only; confirmation is a gate card',
    layer: 'harness',
    layer_why: 'Writes a proposed bias node and its CONCERNS edges through the navigation write chokepoints, a local graph infrastructure write.',
  },
];

module.exports = {
  register: register,
  connectors: connectors,
  _internal: { writePathRefusal: writePathRefusal, biasSessionRefusal: biasSessionRefusal },
};
