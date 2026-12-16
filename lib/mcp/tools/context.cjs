'use strict';
// Phase 270-09. This tool is a WIRE, not an implementation. getRoomContext
// (lib/core/navigation/room-context.cjs:244) is a 4-leg local fusion that
// has shipped for phases with zero MCP surface (RESEARCH.md 3.2). This
// module resolves the session room, opens the room.db through the Part 9
// chokepoint, calls navigation.getRoomContext, and returns. It adds no
// assembly logic of its own. Don't Hand-Roll row 6: do not build a second
// assembler.
//
// The wire caveat (room-context.cjs:14-18): that header says the output
// feeds Larry's IN-PROCESS reasoning and MUST NOT cross the wire. This tool
// DOES put it on the MCP wire, which is a local stdio or loopback transport
// to the user's own client, never the Brain. Recording that distinction
// explicitly so a future reader does not mistake an MCP response for a
// Part 8 egress: no Brain client is imported here and no network call is
// added.
//
// No em-dashes. CJS only.

const fs = require('node:fs');
const path = require('node:path');
const { z } = require('zod');

const navigation = require('../../core/navigation.cjs');
// 400.4 plan 03 (QA-F6): the cortex budget constants and the estimate transform live beside getRoomContext; this tool
// only wires them (no second assembler).
const { CORTEX_K_DEFAULT, CORTEX_K_MAX, toEstimateResult } = require('../../core/navigation/room-context.cjs');
const { resolveEffectiveSessionId } = require('../../core/session-binding.cjs');
const { resolveSessionRoomDir } = require('../session-room.cjs');
// 369.25 plan 20 (FBRIEF-02, FBRIEF-06): Desktop and Cowork have no SessionStart hook, so this assembler carries
// what the hook carries: the active nest's first three brief blocks (the SAME formatter function, so the two
// assemblers cannot disagree, RESEARCH Pitfall 18) and the room-not-ready line with the recovery card body.
const briefFormatter = require('../../memory/triple-context-formatter.cjs');
const roomReadiness = require('../../core/room-readiness.cjs');
const recoveryGate = require('../room-readiness-gate.cjs');
// Phase 415 plan 10 (ROOMHUB-16, design S4): the hub leg. A pure read of AGENTS.md, ONTOLOGY.md and the concept
// nodes; it never calls the hub writer, holds no claim text and no term meaning, and makes no Brain call (Part 8).
const crypto = require('node:crypto');
const sentinel = require('../../core/sentinel-block.cjs');
const roomHub = require('../../core/room-hub.cjs');
const hubLegState = require('../hub-leg-state.cjs');

// The byte cap of the hub field (design S4): over it the term list is cut from the end.
const HUB_LEG_CAP_BYTES = 4096;

// 400.4 plan 03 (QA-F6): add a _meta key while keeping omitted the LAST key (the Phase 372 shape).
function setMetaBeforeOmitted(meta, key, value) {
  if (!meta || typeof meta !== 'object') return;
  const omitted = meta.omitted;
  delete meta.omitted;
  meta[key] = value;
  if (omitted !== undefined) meta.omitted = omitted;
}

function textResponse(payload, isError) {
  const result = { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
  if (isError) result.isError = true;
  return result;
}

// Is this room ready to be read? readinessFor(roomDir, 'status') never refuses (plan 13: status always answers and
// shows the state). Returns null for a ready room and for a folder that is not a room (no .room-root: a plain folder
// keeps the legacy behavior, the heal net draws the same line). Otherwise the plain-words line and the typed reason.
//
// The recovery card BODY (header, notice, options, gate id) is carried only when the room's record cannot be read at
// all (room.db missing or damaged): there this call answers with the refusal anyway, exactly as a refused governed
// write does, and mintRecoveryGate returns the one live card for this session and room (a second call returns the
// first). When the record is merely incomplete (a legacy room: the real context is returned beside the gap) the card
// is NOT minted by a read: the card id is session-keyed, so minting it here would make two sessions' reads of the
// same room differ, which tests/test-347-context-focus.cjs Test 5 pins as byte-identical (measured: it failed with
// exactly that gate id difference). Showing an already-minted card there needs a read-only lookup in
// lib/mcp/room-readiness-gate.cjs, which this plan does not own (recorded in the 369.25-20 SUMMARY).
// Nothing is written to the room.
function readinessFacts(roomDir, sessionId) {
  try {
    if (!roomDir || !fs.existsSync(path.join(roomDir, '.room-root'))) return null;
    const r = roomReadiness.readinessFor(roomDir, 'status');
    if (!r || r.state !== 'not_ready') return null;
    const facts = {
      not_ready_reason: r.reason,
      requirement: r.requirement,
      remediation: r.remediation,
      line: null,
      card: null,
      gate_id: null,
      db_unusable: r.reason === 'room_db_missing' || r.reason === 'room_db_unreadable',
    };
    if (facts.db_unusable && r.remediation === 'recover_room_record') {
      const minted = recoveryGate.mintRecoveryGate({ roomDir: roomDir, sessionId: sessionId, readiness: r });
      if (minted && minted.ok === true) { facts.card = minted.card; facts.gate_id = minted.gate_id; }
    }
    facts.line = briefFormatter.readinessLine(r.requirement, { withCard: facts.card !== null });
    return facts;
  } catch (_e) {
    return null;
  }
}

function readinessFields(facts) {
  if (!facts) return {};
  const out = { feyminto_readiness: facts.line, not_ready_reason: facts.not_ready_reason, requirement: facts.requirement, remediation: facts.remediation };
  if (facts.card) { out.recovery_card = facts.card; out.recovery_gate_id = facts.gate_id; }
  return out;
}

// ---- hub leg (plan 415-10) -----------------------------------------------------------------------------------------
//
// hub = {fingerprint, agents, ontology_sections, kinds, terms, proposed_term_ids}
//   agents            the AGENTS.md generated body without its meta line
//   ontology_sections the lines that start with "## " inside the ONTOLOGY.md generated block
//   kinds             [{kind, present}] from the section 1 table of that block (first cell, last cell)
//   terms             [{term, aliases, status}] from readHubTerms (never means)
//   proposed_term_ids the local ids of the proposed terms in terms, oldest first
// fingerprint = sha256 hex of the AGENTS.md meta fp, the ONTOLOGY.md meta fp and the JSON of every term with its
// status, so a term confirm changes it and the next auto call sends the full body.

function hubSha(text) { return crypto.createHash('sha256').update(String(text), 'utf8').digest('hex'); }

// {body, fp} of one generated block, or null when the file, the block or its text is missing.
function readGeneratedBlock(file, pair) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch (_e) { return null; }
  let block;
  try { block = sentinel.readBlock(text, pair); } catch (_e) { return null; }
  if (typeof block !== 'string') return null;
  const meta = sentinel.readMeta(block);
  const body = block.split('\n').filter((l) => !/^<!-- mos:hub:meta /.test(l.replace(/\r$/, ''))).join('\n');
  return { body, fp: meta && meta.fp ? meta.fp : hubSha(body) };
}

function tableCells(line) {
  return line.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim());
}

// The kind rows of the ONTOLOGY.md section 1 table: [{kind, present}].
function readKinds(ontologyBody) {
  const out = [];
  let inSection = false;
  for (const raw of ontologyBody.split('\n')) {
    const line = raw.replace(/\r$/, '');
    if (/^## /.test(line)) { inSection = /^## 1\./.test(line); continue; }
    if (!inSection || !/^\|/.test(line) || /^\|\s*-/.test(line) || /^\|\s*Kind\s*\|/.test(line)) continue;
    const cells = tableCells(line);
    if (cells.length >= 2) out.push({ kind: cells[0], present: cells[cells.length - 1] });
  }
  return out;
}

// Concept ids in age order (oldest first); [] on any failure.
function conceptIdsByAge(db) {
  try {
    return db.prepare("SELECT id FROM nodes WHERE type = 'concept' ORDER BY created_at, id").all().map((r) => r.id);
  } catch (_e) { return []; }
}

// The full hub of this room, or null when AGENTS.md or ONTOLOGY.md (or its generated block) is missing.
function readHub(roomDir, db) {
  if (!roomDir) return null;
  const agents = readGeneratedBlock(path.join(roomDir, 'AGENTS.md'), sentinel.HUB_GENERATED);
  const ontology = readGeneratedBlock(path.join(roomDir, 'ONTOLOGY.md'), sentinel.ONTOLOGY_GENERATED);
  if (!agents || !ontology) return null;
  const raw = roomHub.readHubTerms(db);
  const fingerprint = hubSha([agents.fp, ontology.fp, JSON.stringify(raw.map((t) => [t.id, t.name, t.aliases, t.status]))].join('\n'));
  const terms = raw.map((t) => ({ id: t.id, term: t.name, aliases: t.aliases, status: t.status }));
  const age = conceptIdsByAge(db);
  const rank = new Map(age.map((id, i) => [id, i]));
  return {
    fingerprint,
    agents: agents.body,
    ontology_sections: ontology.body.split('\n').map((l) => l.replace(/\r$/, '')).filter((l) => /^## /.test(l)),
    kinds: readKinds(ontology.body),
    terms,
    rank,
  };
}

// The wire shape of a hub with the first `keep` terms: ids leave the term rows; proposed_term_ids follows them.
function hubBody(hub, keep) {
  const kept = hub.terms.slice(0, keep);
  const proposed = kept.filter((t) => t.status === 'proposed').map((t) => t.id)
    .sort((a, b) => {
      const ra = hub.rank.has(a) ? hub.rank.get(a) : Number.MAX_SAFE_INTEGER;
      const rb = hub.rank.has(b) ? hub.rank.get(b) : Number.MAX_SAFE_INTEGER;
      return ra !== rb ? ra - rb : (a < b ? -1 : (a > b ? 1 : 0));
    });
  return {
    fingerprint: hub.fingerprint,
    agents: hub.agents,
    ontology_sections: hub.ontology_sections,
    kinds: hub.kinds,
    terms: kept.map((t) => ({ term: t.term, aliases: t.aliases, status: t.status })),
    proposed_term_ids: proposed,
  };
}

// The capped wire body and the number of terms cut (0 when it fits).
function cappedHubBody(hub) {
  let keep = hub.terms.length;
  let body = hubBody(hub, keep);
  while (keep > 0 && Buffer.byteLength(JSON.stringify(body), 'utf8') > HUB_LEG_CAP_BYTES) {
    keep -= 1;
    body = hubBody(hub, keep);
  }
  return { body, cut: hub.terms.length - keep };
}

// {hub, omitted[], fingerprintToSet} for one call. mode is 'auto' or 'full'. The session map is set by the caller
// only on a real (not estimate) reply.
function hubFields(roomDir, db, sessionId, mode) {
  let hub = null;
  try { hub = readHub(roomDir, db); } catch (_e) { hub = null; }
  if (!hub) return { hub: null, omitted: [{ leg: 'hub', reason: 'leg_failed', count: null, detail: 'missing' }], fingerprintToSet: null };
  if (mode !== 'full' && hubLegState.getHubFingerprint(sessionId, roomDir) === hub.fingerprint) {
    return { hub: { fingerprint: hub.fingerprint, unchanged: true }, omitted: [], fingerprintToSet: null };
  }
  const capped = cappedHubBody(hub);
  const omitted = capped.cut > 0 ? [{ leg: 'hub', reason: 'char_cap', count: capped.cut, detail: 'terms' }] : [];
  return { hub: capped.body, omitted, fingerprintToSet: hub.fingerprint };
}

// Estimate mode: the body fields are nulled, the fingerprint stays.
function hubEstimate(hub) {
  if (!hub || hub.unchanged === true) return hub;
  return { fingerprint: hub.fingerprint, agents: null, ontology_sections: null, kinds: null, terms: null, proposed_term_ids: null };
}

function appendOmitted(meta, entries) {
  if (!meta || typeof meta !== 'object' || !Array.isArray(entries) || entries.length === 0) return;
  const omitted = Array.isArray(meta.omitted) ? meta.omitted : [];
  for (const e of entries) {
    if (!omitted.some((o) => o && o.leg === e.leg && o.reason === e.reason)) omitted.push(e);
  }
  delete meta.omitted;
  meta.omitted = omitted;
}

function register(server, ctx) {
  server.registerTool(
    'context_assemble',
    {
      title: 'Context Assemble',
      description: 'Assembles this session\'s room context from five local legs: the room state summary, recent session fragments, a ranked graph neighborhood around the conversation, projected cortex nodes, and the room hub. The hub leg carries the AGENTS.md generated block, the ONTOLOGY.md outline and the room terms: full once per session, then only a fingerprint until it changes; pass hub full for the body every time. Every leg reads locally through the navigation.cjs chokepoint, with zero Brain calls. The four numeric parameters are your budget dial. Beside the budget dial, focus_node_id centers the graph-neighborhood leg on a specific node instead of the one derived from the conversation, so a node can be given its own scoped context. Set estimate_only to see the projected cost per leg WITHOUT the bodies, so you can price a context pull before paying for it. Every successful result also carries _meta.omitted, a list of what was left out and why: each entry names the leg, a reason and a count, and the count is null when it is not known. Read _meta.reply_bytes_estimate for the size of the full reply before you pay for it; cortex_k caps the cortex leg (default 40). Never returns raw file contents beyond the generated hub text.',
      inputSchema: z.object({
        fragment_window: z.number().int().min(1).max(50).optional()
          .describe('How many of the most recent session fragments to include (default 6).'),
        fragment_char_cap: z.number().int().min(50).max(4000).optional()
          .describe('Per-fragment character cap before truncation (default 400).'),
        top_k: z.number().int().min(1).max(100).optional()
          .describe('Max ranked graph-neighborhood results to return (default 10).'),
        max_depth: z.number().int().min(1).max(5).optional()
          .describe('Max graph traversal depth for the neighborhood leg (default 2).'),
        // IN-01 (347 code review): narrowed from a bare z.string().min(1) to
        // the actual local-id/slug shape the docstring below promises --
        // letters, digits, hyphen, underscore, colon, dot, slash, starting
        // with an alphanumeric. Wide enough for every real node id shape in
        // this codebase (section:market-analysis, claim:wire-focus,
        // chain:run:<ts>:<hex>:<n>:<kind>, room:<roomId>), narrow enough to
        // refuse whitespace/newlines/quotes -- garbage that was already
        // functionally harmless (room-context.cjs binds it as a parameterized
        // SQL parameter and checks node existence first) but which the
        // schema previously accepted despite the docstring's own claim.
        focus_node_id: z.string().min(1).max(200)
          .regex(/^[A-Za-z0-9][A-Za-z0-9_.:/-]*$/, 'must be a local node id or section slug (letters, digits, hyphen, underscore, colon, dot, slash)')
          .optional()
          .describe('The node id to center the graph-neighborhood leg on, instead of the node derived from the conversation\'s last ~2 fragments. A local node id or section slug only; omit to keep today\'s conversation-derived focus.'),
        cortex_k: z.number().int().min(1).max(CORTEX_K_MAX).optional()
          .describe('Max cortex nodes in the cortex leg, most recent first (default ' + CORTEX_K_DEFAULT + '). _meta.cortexTotal says how many exist.'),
        estimate_only: z.boolean().optional()
          .describe('When true, returns the projected per-leg cost with all leg bodies nulled, so you can see the price before paying it (default false).'),
        hub: z.enum(['auto', 'full']).optional()
          .describe('auto (default) sends the room hub once per session, then only its fingerprint until it changes; full always sends it.'),
      }),
    },
    async ({ fragment_window, fragment_char_cap, top_k, max_depth, focus_node_id, cortex_k, estimate_only, hub }, extra) => {
      const sessionId = resolveEffectiveSessionId(undefined, extra);
      const roomDir = resolveSessionRoomDir(sessionId, ctx);
      const readiness = readinessFacts(roomDir, sessionId);
      if (readiness && readiness.db_unusable) {
        // a room whose room.db is missing or cannot be opened has no context to assemble: the same refusal reason as
        // before, now typed and with the recovery offered instead of a bare "no room db"
        return textResponse(Object.assign({ ok: false, reason: 'no_room_db', room_dir: roomDir }, readinessFields(readiness)));
      }
      const db = navigation.openRoomDbForCaller(roomDir);
      if (!db) {
        return textResponse(Object.assign({ ok: false, reason: 'no_room_db', room_dir: roomDir }, readinessFields(readiness)));
      }
      try {
        // The existing convention every getRoomContext caller uses
        // (scripts/intent-classifier.cjs): the room id is the room
        // directory's own basename, never a second identity scheme.
        const roomId = path.basename(roomDir || '.') || 'room';
        // QA-F6: always assemble the real result (estimateOnly false) so the size is measured on the real reply; the
        // estimate transform runs after the measurement.
        const result = await navigation.getRoomContext(db, roomId, {
          fragmentWindow: fragment_window,
          fragmentCharCap: fragment_char_cap,
          topK: top_k,
          maxDepth: max_depth,
          focusNodeId: focus_node_id,
          cortexK: Number.isInteger(cortex_k) ? cortex_k : CORTEX_K_DEFAULT,
          estimateOnly: false,
        });
        // the active nest's brief head, prepended: the same text the session-start hook prints
        let briefFields = {};
        try {
          const asm = briefFormatter.assembleBriefHead({ roomDir: roomDir, sessionId: sessionId, db: db });
          if (asm && typeof asm.text === 'string') {
            briefFields = {
              feyminto_brief: asm.text,
              feyminto_brief_meta: { section: asm.section, source: asm.source, state: asm.state, tokens: asm.tokens, budget_tokens: briefFormatter.BRIEF_HEAD_BUDGET.total },
            };
          }
        } catch (_e) { briefFields = {}; }
        // Plan 415-10: the hub leg, after the brief. A pure read; the session map is set only on a real reply.
        let hubLeg;
        try { hubLeg = hubFields(roomDir, db, sessionId, hub === 'full' ? 'full' : 'auto'); }
        catch (_eHub) { hubLeg = { hub: null, omitted: [{ leg: 'hub', reason: 'leg_failed', count: null, detail: 'missing' }], fingerprintToSet: null }; }
        appendOmitted(result._meta, hubLeg.omitted);
        let payload = Object.assign({ ok: true, room_dir: roomDir }, readinessFields(readiness), briefFields, { hub: hubLeg.hub }, result);
        // QA-F6: one measurement of the full reply, in the same serialisation textResponse uses.
        const replyBytes = Buffer.byteLength(JSON.stringify(payload, null, 2), 'utf8');
        if (estimate_only === true) {
          // Object.assign copied the top-level bodies, so the payload is rebuilt from the transformed result and the
          // brief text is nulled (the brief meta stays).
          toEstimateResult(result);
          if (briefFields.feyminto_brief !== undefined) briefFields = Object.assign({}, briefFields, { feyminto_brief: null });
          const hubEst = hubEstimate(hubLeg.hub);
          if (hubEst && hubEst.unchanged !== true) appendOmitted(result._meta, [{ leg: 'hub', reason: 'estimate_only', count: null, detail: 'body' }]);
          payload = Object.assign({ ok: true, room_dir: roomDir }, readinessFields(readiness), briefFields, { hub: hubEst }, result);
          setMetaBeforeOmitted(result._meta, 'reply_bytes_estimate', replyBytes);
        } else {
          if (hubLeg.fingerprintToSet) hubLegState.setHubFingerprint(sessionId, roomDir, hubLeg.fingerprintToSet);
          setMetaBeforeOmitted(result._meta, 'reply_bytes', replyBytes);
        }
        return textResponse(payload);
      } catch (e) {
        return textResponse({ ok: false, reason: (e && e.message) || 'context_assemble_failed', room_dir: roomDir }, true);
      } finally {
        navigation.closeRoomDbForCaller(db);
      }
    }
  );
}

// Born-wired SOURCE of truth (Part 11 R1/R16). scripts/build-connector-
// registry.cjs discovers this export and regenerates data/mcp-tool-
// connectors.json + data/connector-registry.json from it; never hand-edit
// either generated file.
const connectors = [
  {
    tool: 'context_assemble',
    surface: 'context_assemble',
    connector: 'mcp-tool',
    hitl_shape: 'none',
    hitl_why: 'A pure read across five local legs (room state, session fragments, graph neighborhood, projected cortex, the room hub files) through the navigation.cjs chokepoint -- no graph mutation, no node minted, no fork. Contrast with memory_event\'s F.1: this tool never writes, the read/write line RESEARCH.md 2.5 names as the load-bearing distinction this phase preserves.',
    layer: 'context',
    layer_why: 'Assembles room state, session fragments, graph neighborhood and projected cortex into one turn\'s context; changing what the model can see this turn, the rubric\'s own step 4 signal verbatim.',
  },
];

module.exports = { register, connectors };
