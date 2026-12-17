'use strict';
const { z } = require('zod');
const navigation = require('../../core/navigation.cjs');
const { resolveEffectiveSessionId, readSessionBindingGeneration } = require('../../core/session-binding.cjs');
const { resolveMcpWriteRoom } = require('../session-room.cjs');
const operations = require('../startup-operations.cjs');
const roomApp = require('../room-app.cjs');
const { listBlueprintFamilies } = require('../../core/room-skeleton-scaffold.cjs');
// QA-02 Q-01: the blueprint enum is read from data/room-blueprints.json at
// registration, never a frozen literal here; venture alone if the file cannot load.
function blueprintEnum() {
  const names = listBlueprintFamilies().map(f => f.family);
  return names.length > 0 ? names : ['venture'];
}
// QA-02 Q-23: the room goal in the briefing: the job id, its plain label and the person's own words. A local
// file read only; null when no goal is stored or the read fails.
function goalForBriefing(roomDir) {
  try {
    const goal = require('../../hmi/jtbd-state.cjs').getGoal(roomDir);
    if (!goal || typeof goal.jtbd !== 'string' || goal.jtbd.length === 0) return null;
    const offer = require('../../core/section-registry.cjs').jobOffer(goal.jtbd);
    return {
      job_id: goal.jtbd,
      label: offer && typeof offer.label === 'string' ? offer.label : goal.jtbd,
      words: typeof goal.words === 'string' && goal.words.length > 0 ? goal.words : null,
      set_at: typeof goal.set_at === 'string' ? goal.set_at : null,
    };
  } catch (_e) {
    return null;
  }
}
const TERMS_OFFER = 'Some room terms wait for a yes or no. Ask for the term card to settle them.';
function response(data) { return { structuredContent: data, content: [{ type: 'text', text: JSON.stringify(data) }], ...(data.ok === false ? { isError: true } : {}) }; }
function register(server, ctx) {
  roomApp.registerRoomApp(server);
  server.registerTool('room_create', {
    title: 'Prepare a new local room',
    description: 'Prepare the first-room name, purpose, blueprint and local-folder preview. Returns an F.0 approval gate; no room folder is created until the navigator answers that gate with gate_answer. Approved creation uses the existing room birth operation. Reject/defer creates nothing. Use only for a user requesting a new room; open existing rooms through room_list and room_bind. The returned receipt distinguishes creation from effective binding. Ask which blueprint fits: venture (default, 11 sections); exploration or hypothesis suit research. The preview shows each blueprint and its sections. The blueprint is fixed at birth.',
    inputSchema: z.object({ name: z.string().trim().min(1).max(100), purpose: z.string().trim().min(1).max(2000),
      slug: z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/).optional(),
      blueprint: z.enum(blueprintEnum()).optional() }),
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false }, _meta: roomApp.TOOL_META,
  }, async (input, extra) => {
    try { return response(await operations.prepareRoomCreation(server, ctx, resolveEffectiveSessionId(undefined, extra), input)); }
    catch (_) { return response({ ok: false, reason: 'room_creation_preview_failed' }); }
  });
  server.registerTool('room_startup', {
    title: 'Start work in the bound room',
    description: 'After room_bind and context_assemble, build a returning navigator workday briefing from saved local room records: where work stopped, recorded changes, open questions and pending decisions. Records one local visit checkpoint per room binding: each room_bind starts a new visit, and a retry in the same binding keeps the original baseline. Missing prior history is explicit. Show the briefing before its returned F.1 next-move card; use gate_answer for the choice. No Theo call is made.',
    inputSchema: z.object({}), annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false }, _meta: roomApp.TOOL_META,
  }, async (_input, extra) => {
    const sessionId = resolveEffectiveSessionId(undefined, extra);
    if (!sessionId) return response({ ok: false, reason: 'no_session_id' });
    const room = resolveMcpWriteRoom({ sessionId, ctx });
    if (!room.ok) return response(room.refusal);
    let db;
    try {
      db = navigation.openRoomDbForCaller(room.dir);
      if (!db) return response({ ok: false, reason: 'no_room_db' });
      const navigatorId = navigation.resolveByUser(room.dir);
      // Quick 261019-ksf (371 review CR-02): the binding generation scopes the visit to this room_bind, not to the process.
      const bindingGen = readSessionBindingGeneration(sessionId);
      const briefing = navigation.withRoomTx(db, () => navigation.startRoomWorkday(db, room.dir, { roomId: room.slug, sessionId, navigatorId, bindingGen }));
      // Phase 416 L5 (7.2): proposed room terms are offered in words only; no term card is drawn here.
      let terms = null;
      try { const tb = navigation.buildTermBatchOptions(db); if (tb && Array.isArray(tb.approving) && tb.approving.length > 0) terms = TERMS_OFFER; } catch (_e) { terms = null; }
      navigation.closeRoomDbForCaller(db); db = null;
      const next_move = await operations.nextMoveForWorkday(server, ctx, sessionId, room.dir, room.slug, briefing);
      return response({ ok: true, room: room.slug, room_dir: room.dir, briefing: { ...briefing, goal: goalForBriefing(room.dir), ...(terms ? { terms } : {}), next_move } });
    } catch (_) { return response({ ok: false, reason: 'room_startup_failed' }); }
    finally { if (db) navigation.closeRoomDbForCaller(db); }
  });
}
const connectors = [
  { tool: 'room_create', surface: 'room_create', connector: 'mcp-tool', hitl_shape: 'F.0',
    hitl_why: 'The navigator approves, rejects or defers the local room preview before the existing birth operation writes anything.',
    layer: 'harness', layer_why: 'Adapts the shared gate ledger and room birth operation to the host startup flow.' },
  { tool: 'room_startup', surface: 'room_startup', connector: 'mcp-tool', hitl_shape: 'F.1',
    hitl_why: 'The navigator chooses the next move after reviewing saved room understanding and unfinished work.',
    layer: 'harness', layer_why: 'Composes existing memory readers, a durable visit checkpoint and a shared-ledger next-move card.' },
];
module.exports = { register, connectors };
