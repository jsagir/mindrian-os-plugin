'use strict';
// Phase 198-06 (SPEC-2, Task 2) -- artifact_file + view_compile.
//
// artifact_file: files a markdown artifact into the session's bound room
// through the shipped filing primitives -- reuses tool-router.cjs's
// SECTION_RE/safeResolveSection path-traversal guard (Canon Part 7, same
// reuse room.cjs/graph.cjs already established) and lib/core/artifact-id.cjs's
// computeArtifactId/injectArtifactId (the shipped stable-id + frontmatter
// injection pair, Phase-agnostic utility). The filing action itself is then
// recorded through lib/core/navigation.cjs's logMemoryEvent (the SAME door
// graph.cjs's memory_event tool writes through) -- this module never opens
// the graph store directly (T-198-04).
//
// view_compile: compiles a REGISTERED view for the bound room, read-mostly.
// The only view wired to real compilation today is 'wiki' -- it reuses
// lib/wiki/page-renderer.cjs's scanRoom/buildPageIndex/renderPage (the
// shipped, side-effect-free page-scan pipeline; NOT presentation-server.cjs,
// which opens an HTTP listener and is therefore unsuitable for an in-process
// MCP tool call). Any other view name degrades to an honest "not yet wired"
// note (never fabricated output) -- the VIEW_REGISTRY names every future view
// (dashboard/deck/insights/diagrams/graph) as a placeholder Wave-4+ can wire
// without touching this tool's schema again.
//
// D-07 (SUPERSEDED by Phase 234-05, D-05): artifact_file WRITES (it changes
// room state), so its REGISTRATION used to be flag-gated behind
// isMcpFirst(ctx.surface). That hid the tool entirely from any host where the
// flag defaults off, which is every foreign MCP host -- RESEARCH.md's Gap D.
// (Phase 248-01: per-session write-room resolution now goes through
// lib/mcp/session-room.cjs; isMcpFirst is no longer imported by this file.)
// Registration is now unconditional (DISCOVERY) and the handler evaluates
// isWritePathEnabled({surface, clientVersion}) as its FIRST statement
// (PERMISSION), because getClientVersion() is only populated after the
// initialize handshake and registration runs before any client connects.
// Same discipline as graph_write/memory_event. view_compile is read-only and,
// as before, always registered.
//
// Canon Part 8: zero Brain/network tokens. Canon Part 11: register(server,
// ctx) + connectors export, same disjoint-file module contract as room.cjs/
// graph.cjs/gate.cjs/sensors.cjs -- never requires those modules or
// lib/mcp/tool-router.cjs at module-load time (SECTION_RE/safeResolveSection
// are re-imported from tool-router.cjs's _test export, the SAME reuse
// room.cjs already does -- not a tools/tools require).
//
// 2026-08-19 amendment (quick task 260819-bql): the registration-vs-permission
// split above still holds; only WHO lands on the permitted side of the
// PERMISSION check changed. Claude Code is now permitted by default (see
// isWritePathEnabled's case 2 in lib/mcp/mcp-first-flag.cjs), so
// writePathRefusal below now serves an unidentified/pre-initialize client and
// the other tier1 hosts (Grok Build, OpenCode), not Claude Code.
//
// Phase 400.3 plan 01 (D-04): artifact_file now indexes the filed artifact
// through graph-ops.indexArtifact after the filing lands, and reports the
// result as graph_index {ok, reason} (partial true when a leg failed).

const fs = require('node:fs');
const path = require('node:path');
const { z } = require('zod');

const navigation = require('../../core/navigation.cjs');
const { computeArtifactId, injectArtifactId } = require('../../core/artifact-id.cjs');
// Quick 261211-j90: the Artifact node id indexArtifact mints; reused, never re-derived.
const { getArtifactId } = require('../../core/content-artifacts.cjs');
const { SECTION_RE, safeResolveSection } = require('../tool-router.cjs')._test;
const { resolveEffectiveSessionId } = require('../../core/session-binding.cjs');
const { isWritePathEnabled, writePathOffHint } = require('../mcp-first-flag.cjs');
const { readClientIdentity } = require('../surface-detect.cjs');
const { resolveSessionRoomDir, resolveMcpWriteRoom } = require('../session-room.cjs');
// Phase 354-05 (SYS-01, CTX-SYMLINK): the write boundary is enforced by
// realpath at the moment of the write, through the same helper
// safeResolveSection now inherits (assertRealpathContained) plus the
// atomic contained write that never follows a symlink leaf.
const { assertRealpathContained, writeFileContained } = require('../../core/room-path-containment.cjs');
// Quick task 260903-i2x: the closed epistemic_type enum, read-only, for the
// artifact_file zod schema below (not a room.db open -- node-insert.cjs's
// own R17-02 gate is what actually validates the value; this is only the
// wire-schema mirror of the same closed set).
const { ALLOWED_EPISTEMIC_TYPES } = require('../../core/node-insert.cjs');
// Phase 353 Plan 02 Task 7 (D-353-8): best-effort read of the room's
// current stated job (Phase 345's persisted goal/jtbd, NOT a Brain call --
// pure local JSON at .mindrian/jtbd-state.json). Used ONLY as the filing
// gate's `servesJtbd` signal; a missing or unreadable file degrades to
// `null` (no known job to compare, so the gate defaults to 'match' rather
// than manufacturing a disclosure out of missing data).
const jtbdState = require('../../hmi/jtbd-state.cjs');
// Phase 366-09 (D-10, D-11): the canon handle at birth. Same exact resolver the
// stamp uses (framework, methodology, title, ratified translation), local only.
const verificationStamp = require('../../core/verification-stamp.cjs');

function textResponse(payload, isError) {
  const result = { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
  if (isError) result.isError = true;
  return result;
}

/**
 * Phase 234-05: the live client identity, read PER CALL. Independent copy per
 * the disjoint-file tool-module contract (the same shape graph.cjs carries).
 * The MCP SDK populates getClientVersion() only after initialize completes, so
 * a missing accessor degrades to undefined and floors to unknown/tier0 rather
 * than throwing inside a tool call.
 */
function currentClientVersion(server, extra) {
  // quick 261026-s8c item 5: one shared reader (client identity from the
  // initialize handshake first, the request envelope second).
  return readClientIdentity(server, extra).clientVersion;
}

/**
 * Phase 234-05 (D-04, D-05): the per-call write gate. Returns null when the
 * call may proceed, or the honest refusal payload when it may not. Governance
 * stays server-side in the handler, so it holds on a host with no hook
 * channel. The refusal is informative rather than a silent catalog omission
 * (T-234-09).
 */
function writePathRefusal(server, ctx, extra) {
  const clientVersion = currentClientVersion(server, extra);
  if (isWritePathEnabled({ surface: ctx && ctx.surface, clientVersion: clientVersion })) return null;
  return textResponse({
    ok: false,
    reason: 'write_path_disabled',
    hint: writePathOffHint({ surface: ctx && ctx.surface, clientVersion: clientVersion }),
  }, true);
}


// A path-safe basename: strips any directory component and rejects an
// escape attempt outright (defense-in-depth alongside safeResolveSection,
// which already guards the SECTION component -- this guards the FILENAME
// component the section-guard does not cover).
function safeBasename(filename) {
  const base = path.basename(String(filename || ''));
  if (base === '' || base === '.' || base === '..') return null;
  return base;
}

// Quick 261211-m7q (D13): the meetings folder form <meeting_id>/<leaf>. Exactly one folder and one leaf, the
// folder matching MEETING_ID_RE (it starts with a letter or a digit, so never '.' or '..'), no backslash
// anywhere, and a leaf that safeBasename returns unchanged. Returns { folder, leaf } or null.
function meetingFolderForm(filename) {
  const s = String(filename || '');
  if (s.indexOf('\\') !== -1) return null;
  const parts = s.split('/');
  if (parts.length !== 2) return null;
  const folder = parts[0];
  const leaf = parts[1];
  if (!navigation.MEETING_ID_RE.test(folder)) return null;
  if (leaf.length === 0 || safeBasename(leaf) !== leaf) return null;
  return { folder: folder, leaf: leaf };
}

// Quick task 260903-i2x (T2 node-writing half) -- extraction, not invention.
// Mirrors the rule scripts/vault-section-minto-generator.cjs::firstBodyLine
// already uses to summarize a filed artifact (skip frontmatter, skip blank/
// heading/comment/blockquote lines, return the first real prose line). This
// is a SMALL LOCAL COPY, not an import of that script -- the generator is a
// CLI script, not a navigation-safe library this MCP tool should depend on.
// Truncated to 300 chars (Canon Part 8 bound); '' when no usable line exists
// -- never fabricated, an empty text is honest when the artifact has none.
// QA-02 Q-05 (2026-12-03): a note that opens with metadata lines
// ("Status: draft", "Date: ...", "**Owner:** ...") gave its FIRST metadata line
// as the claim text, because only blank, heading, comment and blockquote lines
// were skipped. Downstream readers (Eureka recall reads the node text as the
// note title) then had "Status: draft" as a search phrase. A line is metadata
// only when its key is one of these closed field names; "Key finding: ..." and
// other prose with a colon stay prose. With no prose line left, the first "# "
// heading is the text (the same heading extractTitle prefers), never a field.
const METADATA_LINE_KEYS = new Set([
  'status', 'state', 'date', 'updated', 'last updated', 'created', 'modified', 'author', 'authors',
  'owner', 'owners', 'version', 'tags', 'tag', 'type', 'kind', 'stage', 'priority', 'category',
  'source', 'sources', 'room', 'section', 'methodology', 'framework', 'prepared by', 'reviewer',
  'reviewed by', 'id', 'artifact id', 'artifact_id', 'title', 'confidence', 'epistemic type',
]);
const METADATA_LINE_RE = /^(?:[-*+]\s+)?(?:\*\*|__)?\s*([A-Za-z][A-Za-z _]{0,24}?)\s*(?::\s*(?:\*\*|__)|(?:\*\*|__)\s*:|:)(?:\s|$)/;
function isMetadataLine(trimmed) {
  const m = METADATA_LINE_RE.exec(trimmed);
  return !!m && METADATA_LINE_KEYS.has(m[1].trim().toLowerCase());
}
function firstArtifactBodyLine(content) {
  if (typeof content !== 'string' || content.length === 0) return '';
  let body = content;
  if (content.startsWith('---')) {
    const end = content.indexOf('\n---', 3);
    if (end !== -1) body = content.slice(end + 4);
  }
  const lines = body.split(/\r?\n/);
  let heading = '';
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith('#')) {
      if (!heading && /^# \S/.test(trimmed)) heading = trimmed.slice(2).trim();
      continue;
    }
    if (trimmed.startsWith('<!--')) continue;
    if (trimmed.startsWith('>')) continue;
    if (isMetadataLine(trimmed)) continue;
    return trimmed.length > 300 ? trimmed.slice(0, 300) : trimmed;
  }
  return heading.length > 300 ? heading.slice(0, 300) : heading;
}

/**
 * reviewContractRefusal -- Phase 370 plan 05 (REV370-09, owner answer O8
 * FRONTMATTER). The MCP filing door is the one enforcement point that holds on
 * Desktop, Cowork and foreign hosts, where hooks do not fire. A file is a
 * review artifact by its frontmatter (data/review-contract.json applies_to),
 * never by its path. The check runs PRE-WRITE: the caller returns the refusal
 * before any directory, file, memory_event or node exists. The result carries
 * rule, tier, class and line only, never body text (Canon Part 8, local only,
 * no Brain call). The module is required lazily here so MCP start loads no new
 * module. Limit (stated, tested): a review with no frontmatter is not
 * classified; the pre-file wrapper and the doctor template lint cover it.
 *
 * @returns {null | {ok: false, reason: string, violations?: object[], contract_version?: number}}
 */
function reviewContractRefusal(roomDir, content) {
  let rc;
  let contract;
  // Step A (classification): any throw here means "not a review".
  try {
    rc = require('../../core/review-contract.cjs');
    contract = rc.loadContract({});
    if (!contract || !contract.enforcement || contract.enforcement.door !== 'frontmatter') return null;
    if (!rc.isReviewArtifact(content, { contract })) return null;
  } catch (_e) {
    return null;
  }
  // Step B (check): a classified review is never filed unchecked.
  try {
    let sourceText = '';
    if (contract.soft_terms && contract.soft_terms.policy === 'exempt_if_in_source') {
      sourceText = rc.collectSourceText(roomDir);
    }
    const result = rc.checkReview(content, { contract, sourceText });
    if (result && result.ok) return null;
    return {
      ok: false,
      reason: 'review_contract_violation',
      violations: (result && result.violations) || [],
      contract_version: result && result.contract_version,
    };
  } catch (_e) {
    return { ok: false, reason: 'review_contract_unavailable' };
  }
}

// QA-02 Q-12 (2026-12-03): the receipt said which links were written
// (anchor_edge, canon_edge, reasoning_node.edges_written) but not WHERE they
// point. A navigator saw links to a generic job anchor and to a shared
// methodology node and could not tell whether anything left the room. Every
// endpoint this filing writes is a node in this room's own room.db: evidence
// ids are local room ids, jtbd:<job> is minted locally by jtbd-anchor.cjs, and
// framework:<slug> is minted locally by framework-node.cjs (both state zero
// network surface). No link of this filing reaches Theo, the Brain or another
// room, so leaves_room is false by construction; the block names each link and
// its target kind so the statement can be checked against the graph.
/**
 * withFilingAnchorNotice(anchorEdge, filingAnchor): QA-02 Q-22. Adds the anchor's job id and route when it
 * came from the room goal job, and the plain notice and the declare step when the section has no declared job.
 * Returns the same object shape with additive fields only; a null edge stays null.
 */
function withFilingAnchorNotice(anchorEdge, filingAnchor) {
  if (!anchorEdge || typeof anchorEdge !== 'object' || !filingAnchor) return anchorEdge;
  const out = Object.assign({}, anchorEdge);
  if (filingAnchor.via === 'room_goal_job' && out.ok === true) {
    out.via = 'room_goal_job';
    out.job_id = filingAnchor.job_id;
  }
  if (typeof filingAnchor.plain === 'string' && out.reason !== 'no_filed_node') {
    out.plain = filingAnchor.plain;
    out.declare = filingAnchor.declare;
  }
  return out;
}

function describeFilingLinks(reasoningNode, anchorEdge, canonEdge, nodeId, anchorTarget, anchorNotice) {
  const written = [];
  const rn = reasoningNode && reasoningNode.ok === true ? reasoningNode : null;
  const evidenceCount = rn && Number.isInteger(rn.edges_written) ? rn.edges_written - (rn.framework_edge ? 1 : 0) : 0;
  if (evidenceCount > 0) {
    written.push({ edge_type: 'SOURCED_FROM', target_kind: 'room_node', count: evidenceCount, stays_in_room: true });
  }
  // Quick 261211-j90: the claim node's link to its own filed Artifact node, a node of this room.
  if (rn && rn.provenance && rn.provenance.status === 'linked' && typeof rn.provenance.target_id === 'string') {
    written.push({ edge_type: 'SOURCED_FROM', target_kind: 'room_node', role: 'filed_artifact', target_id: rn.provenance.target_id, stays_in_room: true });
  }
  if (anchorEdge && anchorEdge.ok === true && anchorTarget) {
    written.push({ edge_type: 'SOURCED_FROM', target_kind: 'job_anchor', target_id: anchorTarget, stays_in_room: true, shared_name_only: true });
  }
  if (canonEdge && canonEdge.ok === true && typeof canonEdge.node_id === 'string') {
    written.push({ edge_type: 'USES_FRAMEWORK', target_kind: 'methodology_framework', target_id: canonEdge.node_id, stays_in_room: true, shared_name_only: true });
  }
  const shared = written.filter(l => l.shared_name_only).map(l => (l.target_kind === 'job_anchor' ? 'the job anchor' : 'the methodology node'));
  const plain = written.length === 0
    ? 'This filing wrote no links. Nothing was sent outside this room.'
    : 'Every link this filing wrote stays in this room\'s local graph.' +
      (shared.length > 0 ? ' ' + shared.join(' and ').replace(/^t/, 'T') + (shared.length > 1 ? ' are local nodes that carry' : ' is a local node that carries') + ' only a shared name.' : '') +
      ' Nothing was sent to Theo or to another room.';
  const notice = (typeof anchorNotice === 'string' && anchorNotice.length > 0 && rn) ? anchorNotice + ' ' : '';
  return { scope: 'room_local', leaves_room: false, source_id: rn ? nodeId : null, written, plain: notice + plain };
}

/**
 * fileArtifact -- write `content` to `<roomDir>/<section>/<filename>`,
 * injecting a stable artifact_id when the content carries frontmatter
 * (idempotent, mirrors the shipped meeting-filing pipeline's own use of
 * injectArtifactId). Logs the filing through navigation.logMemoryEvent (the
 * ONLY door). Never opens the graph store directly.
 *
 * Quick task 260903-i2x (T2 node-writing half, ADDITIVE ONLY): after the
 * existing logMemoryEvent call, also writes a typed claim node (epistemic
 * type from params.epistemicType, default 'conclusion') plus SOURCED_FROM
 * provenance edges to params.evidenceNodeIds, through the SAME shared
 * writer gate_answer's approve branch uses. The logMemoryEvent row is
 * unchanged; this is new code alongside it, never a replacement.
 *
 * @param {object} db - a caller-owned graph-store handle
 * @param {string} roomDir
 * @param {{section: string, filename: string, content: string,
 *   epistemicType?: string, evidenceNodeIds?: string[]}} params
 */
// QA-02 Q-19 (QA-03 QA-20): a long text filed through a model can lose words. The receipt states the
// character count, byte count and sha256 of the body this call received, so the caller can compare them with
// its source (for example sha256sum on the source file). An expected sha256 that does not match is stated
// plainly; the filing is not refused. The artifact_id stamp added to frontmatter after this check is not counted.
function contentCheck(content, expectedSha256) {
  const body = typeof content === 'string' ? content : '';
  const sha256 = require('node:crypto').createHash('sha256').update(body, 'utf8').digest('hex');
  const characters = Array.from(body).length;
  const bytes = Buffer.byteLength(body, 'utf8');
  const out = { characters, bytes, sha256, expected: 'not_given' };
  const counts = 'Received ' + characters + ' characters (' + bytes + ' bytes), sha256 ' + sha256 + '.';
  if (typeof expectedSha256 === 'string' && expectedSha256.length > 0) {
    out.expected = expectedSha256.toLowerCase() === sha256 ? 'match' : 'mismatch';
    out.plain = out.expected === 'match'
      ? counts + ' It matches the expected sha256, so the filed body equals the source.'
      : counts + ' It does not match the expected sha256 ' + expectedSha256 + ': the filed body differs from the source. Compare the two texts and file again.';
  } else {
    out.plain = counts + ' Compare this sha256 with the source to confirm nothing was dropped.';
  }
  return out;
}

function fileArtifact(db, roomDir, params) {
  const p = params || {};
  // 369.25 AN-01 (amendment 9): the room id the write resolution read from room.db; the anchor edge carries it.
  const roomIdForAnchor = (typeof p.roomId === 'string' && p.roomId.length > 0) ? p.roomId : null;
  // Phase 354-05 (SYS-01, CTX-SYMLINK): safeResolveSection now also asserts
  // realpath containment (lib/mcp/tool-router.cjs), so an existing symlinked
  // section (lexically inside roomDir, realpath outside it) is refused HERE,
  // before any byte, memory_event or node is written -- never falls through
  // to the fs.mkdirSync/write below.
  let scopeDir;
  try {
    scopeDir = safeResolveSection(roomDir, p.section || null);
  } catch (e) {
    if (e && e.code === 'ROOM_PATH_ESCAPE') {
      return { ok: false, reason: 'path_escape', section: p.section || null };
    }
    return { ok: false, reason: 'section_traversal', section: p.section || null };
  }
  // Quick 261211-m7q (D13, PD-3): one meeting has one file and one node on both surfaces. In section meetings
  // a filename with a folder is accepted only as <meeting_id>/<leaf> (meetingFolderForm), the CLI archive layout
  // meetings/<id>/transcript.md; any other folder form refuses before any byte, event or node. Every other
  // section keeps the safeBasename rule exactly.
  let base;
  let artifactIdSection = p.section || '_root';
  let meetingForm = null;
  if (p.section === 'meetings' && /[\\/]/.test(String(p.filename || ''))) {
    const form = meetingFolderForm(p.filename);
    meetingForm = form;
    if (!form) {
      return { ok: false, reason: 'invalid_filename' };
    }
    scopeDir = path.join(scopeDir, form.folder);
    base = form.leaf;
    // The injectArtifactId rule (lib/core/artifact-id.cjs): the folder that holds the file names the section.
    artifactIdSection = form.folder;
  } else {
    base = safeBasename(p.filename);
  }
  if (!base) {
    return { ok: false, reason: 'invalid_filename' };
  }

  // Phase 370 (REV370-09): the review contract, pre-write. Nothing below this
  // line has run yet, so a refusal leaves no byte, event or node behind.
  const reviewRefusal = reviewContractRefusal(roomDir, typeof p.content === 'string' ? p.content : '');
  if (reviewRefusal) return reviewRefusal;

  // Phase 353 Plan 02 Task 7 (D-353-8): the filing gate. Runs AFTER the
  // section is known (p.section, already validated at the MCP schema
  // boundary by SECTION_RE) and BEFORE any byte is written. Mode resolution
  // order (section-gate.cjs header): an explicit mode on the call if one
  // existed (none does yet), else the room's own setting (none exists yet),
  // else 'flag' -- the shipped default.
  let servesJtbd = null;
  try {
    const current = jtbdState.getCurrent(roomDir);
    servesJtbd = (current && typeof current.jtbd === 'string') ? current.jtbd : null;
  } catch (_e) {
    servesJtbd = null;
  }
  const gateMode = 'flag';
  const gateResult = navigation.evaluateFilingGate({ section: p.section || null, servesJtbd: servesJtbd, mode: gateMode, roomDir: roomDir });
  // QA-02 Q-22: the job this filing anchors to (the section job, else the room goal job), and the plain notice
  // with the one step to declare the section's own job when none is declared.
  const filingAnchor = navigation.resolveFilingAnchor({ section: p.section || null, roomDir: roomDir, gateResult: gateResult });
  if (gateResult.verdict === 'mismatch' && gateMode === 'strict') {
    return {
      ok: false,
      reason: 'job_mismatch',
      section_job: gateResult.section_job,
      declared_job: gateResult.declared_job,
    };
  }

  const filename = base.endsWith('.md') ? base : base + '.md';
  fs.mkdirSync(scopeDir, { recursive: true });
  // TOCTOU re-assert (T-354-10): mkdirSync can itself traverse a symlink
  // created between the check above and this line. Re-assert before the
  // write ever touches disk.
  assertRealpathContained(roomDir, scopeDir, 'section ' + (p.section || null));
  const filePath = path.join(scopeDir, filename);
  // Quick 261211-n4v (N3): a meeting transcript (meetings/<meeting_id>/transcript) is dated before the write by the
  // one shared stamp (the CLI gate rule). Root cause: this line wrote p.content as received, so a transcript with no
  // date frontmatter gave an undated meeting node. The received body still feeds every check below.
  let writeContent = typeof p.content === 'string' ? p.content : '';
  let meetingDateDetail = null;
  if (meetingForm && (meetingForm.leaf === 'transcript' || meetingForm.leaf === 'transcript.md')) {
    let stamp;
    try {
      stamp = require('../../core/meeting-filing.cjs').stampMeetingTranscriptDate(writeContent, meetingForm.folder, {
        artifactId: computeArtifactId(roomDir, artifactIdSection, base, new Date().toISOString().slice(0, 10)),
      });
    } catch (_e) {
      stamp = { content: writeContent, stamped: false, meeting_date: null, source: 'none', reason: 'stamp_failed' };
    }
    writeContent = stamp.content;
    meetingDateDetail = { meeting_date: stamp.meeting_date || 'none', source: stamp.source, stamped: stamp.stamped };
    if (stamp.reason) meetingDateDetail.reason = stamp.reason;
    if (stamp.time_zone) { meetingDateDetail.time_zone = stamp.time_zone; meetingDateDetail.time_zone_note = stamp.time_zone_note; }
  }
  writeFileContained(roomDir, filePath, writeContent);

  let artifactId = null;
  try {
    const injected = injectArtifactId(filePath, roomDir);
    artifactId = injected && injected.artifact_id ? injected.artifact_id : null;
  } catch (_e) {
    artifactId = null; // no frontmatter, or already carries an id -- not a failure
  }
  if (!artifactId) {
    // No frontmatter to inject into (or already stamped) -- compute the
    // stable id anyway so the caller always gets one back, without mutating
    // a file that carries no frontmatter block.
    try {
      artifactId = computeArtifactId(roomDir, artifactIdSection, base, new Date().toISOString().slice(0, 10));
    } catch (_e) {
      artifactId = null;
    }
  }

  // Phase 353 Plan 02 Task 7 (D-353-8, R-353-K): a job mismatch under
  // 'flag' rides this SAME EXISTING mcp_client_event_logged call (never a
  // second event) with four added properties. No new EVENT_TYPES member.
  const eventProps = {
    label: 'artifact_file',
    section: p.section || null,
    filename: filename,
    artifact_id: artifactId,
  };
  if (gateResult.verdict === 'mismatch') {
    eventProps.job_mismatch = true;
    eventProps.declared_job = gateResult.declared_job;
    eventProps.section_job = gateResult.section_job;
    eventProps.reason = gateResult.reason;
  }
  const logResult = navigation.logMemoryEvent(db, 'mcp_client_event_logged', eventProps);

  // Quick task 260903-i2x (T2 node-writing half) -- ADDITIVE ONLY, after the
  // logMemoryEvent row above. Skip entirely when artifactId is falsy: never
  // mint a node under a fabricated id (in practice computeArtifactId never
  // throws, so this guard is the structural floor rather than a commonly
  // exercised branch -- see the SUMMARY for the honest accounting).
  let reasoningNode = null;
  // Phase 353 Plan 02 Task 7 (D-353-8, R-353-I/J): mint-then-edge anchor,
  // added alongside the existing reasoning-node write, never replacing it.
  let anchorEdge = null;
  // Phase 366-09: canon handle (resolved from the artifact's own frontmatter by
  // the exact rule) and the USES_FRAMEWORK write outcome. null = no hit.
  let canonHandle = null;
  let canonVia = null;
  let canonEdge = null;
  let filedNodeId = null;
  let anchorTarget = null;
  if (artifactId) {
    try {
      const nodeId = navigation.REASONING_NODE_ID('claim:artifact', artifactId);
      filedNodeId = nodeId || null;
      if (nodeId) {
        const text = firstArtifactBodyLine(typeof p.content === 'string' ? p.content : '');
        const epistemicType = (typeof p.epistemicType === 'string' && p.epistemicType.length > 0)
          ? p.epistemicType
          : 'conclusion';
        // framework: null on the reasoning node is deliberate -- artifact_file
        // has no chain/step context to thread (unlike gate_answer's DC-2).
        // The canon framework is NOT guessed: Phase 366-09 resolves it by the
        // exact rule from the artifact's own frontmatter, in the canon block
        // below, and links it with a USES_FRAMEWORK edge on a hit only.
        // No confirmNode promotion on this path -- artifact_file is not
        // gate-gated, so the node stays 'proposed' (DC-4).
        // Quick 261211-j90: the claim node links SOURCED_FROM to its own Artifact node (the id the index
        // writes below, in indexFiledArtifact), in the same write unit as the claim node.
        const artifactNodeId = getArtifactId(filePath, roomDir);
        reasoningNode = navigation.writeReasoningNode(db, {
          nodeId: nodeId,
          nodeType: 'claim',
          epistemicType: epistemicType,
          text: text,
          section: p.section || null,
          sourcePath: 'artifact:' + artifactId,
          evidenceNodeIds: p.evidenceNodeIds,
          framework: null,
          origin: 'artifact_file',
          provenanceNodeId: (typeof artifactNodeId === 'string' && artifactNodeId.length > 0 && artifactNodeId.length <= 300) ? artifactNodeId : undefined,
        });
        // Canon Part 9 floor: bookkeeping never blocks a write. A failed
        // mint or edge never touches reasoningNode.ok; the write already
        // succeeded. gateResult.section_job is the anchor target (the
        // SECTION's own declared job, independent of match/mismatch): every
        // successful write into a resolved section anchors, regardless of
        // whether the write's own declared_job happened to match it.
        if (reasoningNode && reasoningNode.ok === true && filingAnchor.job_id) {
          try {
            const mintResult = navigation.mintJtbdAnchor(db, filingAnchor.job_id);
            if (mintResult && mintResult.ok === true) {
              anchorTarget = navigation.JTBD_ANCHOR_ID(filingAnchor.job_id);
              anchorEdge = navigation.writeEdge(db, {
                source_id: nodeId,
                target_id: anchorTarget,
                edge_type: 'SOURCED_FROM',
                properties: roomIdForAnchor
                  ? { relation: 'sourced_from', origin: 'artifact_file', room_id: roomIdForAnchor }
                  : { relation: 'sourced_from', origin: 'artifact_file' },
              });
            } else {
              anchorEdge = { ok: false, reason: 'anchor_mint_failed' };
            }
          } catch (e) {
            anchorEdge = { ok: false, reason: 'anchor_edge_threw', detail: String((e && e.message) || e).slice(0, 80) };
          }
        }

        // Phase 366-09 (D-10, D-11, Pitfall 11): canon handle block, disjoint
        // from the anchor block above. Bookkeeping never blocks a filing: a
        // resolver or writer failure is reported in canon_edge, never thrown.
        // A miss writes nothing and leaves canon_handle null (T-366-34).
        try {
          const carriedText = typeof p.content === 'string' ? p.content : '';
          const h1 = carriedText.match(/^# (.+)$/m);
          const carried = verificationStamp.extractCarried(carriedText, h1 ? h1[1].trim() : path.basename(filename, '.md'));
          const resolved = verificationStamp.resolveEndpoint(carried, verificationStamp.resolverCtxFor(roomDir));
          if (resolved && resolved.name) {
            canonHandle = resolved.name;
            canonVia = resolved.via || null;
            if (reasoningNode && reasoningNode.ok === true) {
              const linked = navigation.linkThingToFramework(db, nodeId, resolved.name, 'artifact_file');
              canonEdge = linked && linked.ok === true
                ? { ok: true, node_id: linked.node_id }
                : { ok: false, reason: (linked && linked.reason) || 'write_failed' };
            } else {
              canonEdge = { ok: false, reason: 'no_filed_node' };
            }
          }
        } catch (e) {
          canonEdge = { ok: false, reason: 'canon_handle_threw', detail: String((e && e.message) || e).slice(0, 80) };
        }
      }
    } catch (e) {
      reasoningNode = { ok: false, reason: 'reasoning_write_threw', detail: String((e && e.message) || e).slice(0, 80) };
    }
  }

  // AN-01 (369.25-04, amendment 9) and the brief's minimum rule: a missing or failed check stays visible. A filing
  // that did not anchor says why, typed, never a bare null. no_filed_node first (nothing was written to anchor).
  if (anchorEdge === null) {
    if (!reasoningNode || reasoningNode.ok !== true) {
      anchorEdge = { ok: false, reason: 'no_filed_node' };
    } else if (!filingAnchor.job_id) {
      anchorEdge = { ok: false, reason: 'section_job_unresolved', gate_reason: gateResult.reason || null };
    }
  }
  anchorEdge = withFilingAnchorNotice(anchorEdge, filingAnchor);

  // Quick task 260903-i2x: artifact_file has ZERO deterministic callers
  // (grepped repo-wide by the T2 design pass, docs/2026-09-03-DESIGN-t2-
  // write-back-minimal.md) -- it is invoked only at Larry's runtime
  // discretion, so evidence_node_ids will be empty in practice until the
  // skill-prompt convention shipped in quick 260903-h58 is actually
  // exercised at runtime. That empty default is the design's own "never
  // fabricate" floor, NOT a bug to chase.
  const filed = {
    ok: true,
    file_path: path.relative(roomDir, filePath),
    artifact_id: artifactId,
    memory_event: logResult,
    reasoning_node: reasoningNode,
    anchor_edge: anchorEdge,
    canon_handle: canonHandle,
    canon_via: canonVia,
    canon_edge: canonEdge,
    links: describeFilingLinks(reasoningNode, anchorEdge, canonEdge, filedNodeId, anchorTarget, filingAnchor.plain),
    content_check: contentCheck(p.content, p.expectedSha256),
  };
  // N3: only the meetings transcript form carries the date keys; afterIndex reads the node date back.
  if (meetingDateDetail) {
    filed.meeting_date = meetingDateDetail.meeting_date;
    delete meetingDateDetail.meeting_date;
    filed.meeting_date_detail = meetingDateDetail;
  }
  return filed;
}

// -----------------------------------------------------------------------
// view_compile -- the shipped view registry. Only 'wiki' compiles for real
// today (lib/wiki/page-renderer.cjs, side-effect-free); every other name
// degrades honestly rather than fabricating output (Canon Part 7: reuse, do
// not reinvent presentation-server.cjs's HTTP-serving pipeline inside a bare
// MCP tool call).
// -----------------------------------------------------------------------
const VIEW_REGISTRY = Object.freeze(['wiki', 'dashboard', 'deck', 'insights', 'diagrams', 'graph']);

function compileWikiView(roomDir, pageId) {
  const pageRenderer = require('../../wiki/page-renderer.cjs');
  const { pages, sections } = pageRenderer.scanRoom(roomDir);
  const pageIndex = pageRenderer.buildPageIndex(pages);
  const summary = {
    page_count: pages.size,
    section_count: sections.size,
    sections: Array.from(sections.keys()),
  };
  if (typeof pageId === 'string' && pageId.length > 0 && pages.has(pageId)) {
    const rendered = pageRenderer.renderPage(pages.get(pageId), pageIndex, []);
    return Object.assign({ compiled_page: pageId, rendered: rendered }, summary);
  }
  return Object.assign({ compiled_page: null }, summary);
}

function compileView(view, roomDir, params) {
  if (VIEW_REGISTRY.indexOf(view) === -1) {
    return { ok: false, reason: 'unknown_view', known_views: VIEW_REGISTRY.slice() };
  }
  if (view === 'wiki') {
    try {
      return Object.assign({ ok: true, view: 'wiki' }, compileWikiView(roomDir, params && params.pageId));
    } catch (e) {
      return { ok: false, reason: 'compile_failed', detail: String((e && e.message) || e) };
    }
  }
  // Registered but not yet wired to a real compiler -- honest degrade, not
  // fabricated output (Canon "degrade, do not fabricate" discipline).
  return { ok: true, view: view, note: 'View registered but not yet wired to a compiler in this build.' };
}

// Phase 400.3 plan 01 (D-04, D-05, D-10, D-12): index a landed filing in the
// room graph. The index runs after the caller handle is closed. graph-ops is
// the existing write chokepoint (Canon Part 9); this module adds no new
// DatabaseSync site and requires no store module directly. The index is local
// and makes no network call (Canon Part 8). mustExist means a missing room.db
// is refused, never created (D-10); lockWaitMs is the bounded write.lock wait
// of about 750 ms (D-05 tightened); the default SQLite busy timeout of the
// opener is kept, because this tool has no 5 s hook budget. Since plan
// 400.3-06a the index takes the write lock first (BEGIN IMMEDIATE), so the
// default busy wait of 5000 ms applies to the index (the figure that plan 01
// accepted in T-400.3-03). artifact_file is the only Desktop
// and Cowork index door this round (D-12). Never throws.
async function indexFiledArtifact(roomDir, absFilePath) {
  let graphOps = null;
  try {
    graphOps = require('../../core/graph-ops.cjs');
    const result = await graphOps.indexArtifact(roomDir, absFilePath, {
      mustExist: true,
      lockWaitMs: graphOps.INDEX_LOCK_WAIT_MS,
    });
    return { ok: true, reason: 'indexed', node_id: result && result.id };
  } catch (e) {
    let reason = 'index_failed';
    try { if (graphOps) reason = graphOps.classifyIndexError(e); } catch (_e) { reason = 'index_failed'; }
    return { ok: false, reason: reason, detail: String((e && e.message) || e).slice(0, 120) };
  }
}

function register(server, ctx) {
  // view_compile -- read-mostly, registered unconditionally.
  server.registerTool(
    'view_compile',
    {
      title: 'View Compile',
      description: "Compile a registered view (wiki/dashboard/deck/insights/diagrams/graph) for this session's bound room. Only 'wiki' compiles for real today (lib/wiki/page-renderer.cjs, side-effect-free); every other registered name degrades to an honest 'not yet wired' note rather than fabricated output.",
      inputSchema: z.object({
        view: z.enum(VIEW_REGISTRY).describe('Which registered view to compile.'),
        page_id: z.string().min(1).optional()
          .describe("Optional page id (wiki view only) to render in full; absent -> a room-wide summary only."),
      }),
    },
    async ({ view, page_id }, extra) => {
      const sessionId = resolveEffectiveSessionId(undefined, extra);
      const roomDir = resolveSessionRoomDir(sessionId, ctx);
      const result = compileView(view, roomDir, { pageId: page_id });
      return textResponse(Object.assign({ room_dir: roomDir }, result), result.ok === false);
    }
  );

  // artifact_file -- WRITE. Phase 234-05 (D-05, Gap D): ALWAYS registered now.
  // The write gate moved from REGISTRATION time (visibility) to CALL time
  // (permission), mirroring graph_write/memory_event. See the header.
  server.registerTool(
    'artifact_file',
    {
      title: 'Artifact File',
      description: "File a markdown artifact into this session's bound room. Resolves the section via the shipped SECTION_RE/safeResolveSection path-traversal guard, now also enforcing realpath containment so an existing symlinked section, destination or parent whose realpath leaves the room is refused and the final write never follows a symlink leaf (atomic replace-in-place instead); injects a stable artifact_id (lib/core/artifact-id.cjs), and logs the filing through navigation.cjs's logMemoryEvent (the ONLY door) -- never opens the graph store directly. Also writes a typed claim node (epistemic_type defaults to 'conclusion') plus SOURCED_FROM provenance edges to evidence_node_ids, through the SAME shared writer gate_answer's approve branch uses.",
      inputSchema: z.object({
        section: z.string().regex(SECTION_RE, 'section must match [a-z0-9-]+')
          .describe('Room section slug to file into.'),
        filename: z.string().min(1).max(200)
          .describe('Basename for the filed artifact (a .md extension is appended if absent).'),
        content: z.string().max(200000)
          .describe('Full markdown content (including frontmatter, if any) to write.'),
        epistemic_type: z.enum(Array.from(ALLOWED_EPISTEMIC_TYPES)).optional()
          .describe("Epistemic classification of the filed claim; defaults to 'conclusion' when absent. 'decision' is reserved for gate-produced nodes (gate_answer's approve branch) and should not be passed here."),
        evidence_node_ids: z.array(z.string().min(1)).max(64).optional()
          .describe('Opaque LOCAL room-graph node ids, provenance only. Canon Part 8 forbids Brain identifiers or room content.'),
        expected_sha256: z.string().regex(/^[a-fA-F0-9]{64}$/).optional()
          .describe('Optional sha256 of the source text; the receipt says if the filed body differs.'),
      }),
    },
    async ({ section, filename, content, epistemic_type, evidence_node_ids, expected_sha256 }, extra) => {
      const refused = writePathRefusal(server, ctx, extra);
      if (refused) return refused;
      const sessionId = resolveEffectiveSessionId(undefined, extra);
      // RCA desktop-session-binding-fallback: an unbound session never files
      // into the registry's active room; refuse with no_bound_room.
      const writeRoom = resolveMcpWriteRoom({ sessionId: sessionId, ctx: ctx });
      if (!writeRoom.ok) return textResponse(writeRoom.refusal, true);
      const roomDir = writeRoom.dir;
      // Plan 400.3-03 (OR-6, V4): the door names a busy or broken room.db. probeWrite is needed because after
      // plan 400.3-06b a ready room opens without the write lock, so a held lock would show only at the first
      // write; the probe refuses before the file is written. The default busy wait is kept (no hook budget).
      // Wave 2 Goldfish W2-CD-08 / W2-D-06: the probe takes the write lock and gives it back (BEGIN IMMEDIATE,
      // ROLLBACK) at the open; it does not hold the lock until fileArtifact writes. A writer that starts in that
      // window makes the first write of fileArtifact wait the busy timeout (5000 ms) as at BASE. This window is a
      // logged follow-up (400.3-CONTEXT.md). openRoomDbForCaller names a reason on every null return, so the
      // 'no_room_db' below is a guard only and is not reached.
      const reasonSink = [];
      const db = navigation.openRoomDbForCaller(roomDir, { probeWrite: true, reasonSink });
      if (!db) {
        return textResponse({ ok: false, reason: reasonSink[0] || 'no_room_db', room_dir: roomDir }, true);
      }
      let result;
      try {
        result = fileArtifact(db, roomDir, {
          section, filename, content,
          epistemicType: epistemic_type,
          evidenceNodeIds: evidence_node_ids,
          roomId: writeRoom.room_id,
          expectedSha256: expected_sha256,
        });
      } finally {
        navigation.closeRoomDbForCaller(db);
      }
      // Phase 400.3 plan 01 (D-04): index only a landed filing. A refusal
      // carries no graph_index and no partial key. An index failure never
      // removes or rewrites the filed file; top-level ok stays true.
      if (result && result.ok === true) {
        result.graph_index = await indexFiledArtifact(roomDir, path.join(roomDir, result.file_path));
        // Quick 261211-n4v (N4, N3): re-check the receipt against the graph after the index, read-only.
        require('../artifact-file-after-index.cjs').afterIndex(roomDir, result);
        const reasoningFailed = !!result.reasoning_node && typeof result.reasoning_node === 'object' && result.reasoning_node.ok === false;
        if (result.graph_index.ok !== true || reasoningFailed) result.partial = true;
      }
      return textResponse(Object.assign({ room_dir: roomDir, room_id: writeRoom.room_id, room_identity: writeRoom.room_identity }, result), !result.ok);
    }
  );
}

// Born-wired SOURCE of truth (Part 11 R1/R16). view_compile is a pure read
// (hitl_shape 'none'). artifact_file mints a filed artifact + a memory_event
// node -- a material graph write, the same F.1 shape graph_write/memory_event
// carry. scripts/build-connector-registry.cjs discovers this export and
// regenerates data/mcp-tool-connectors.json + data/connector-registry.json
// from it; never hand-edit either generated file.
const connectors = [
  {
    tool: 'view_compile',
    surface: 'view_compile',
    connector: 'mcp-tool',
    hitl_shape: 'none',
    hitl_why: 'Pure read: compiles a registered view (wiki today; others degrade honestly) for the bound room, no fork.',
    layer: 'none',
    layer_why: 'Compiles a registered view (wiki) for the bound room; a render/export of existing content, engineering no new rung, mirroring commands/vault.md\'s own none.',
  },
  {
    tool: 'artifact_file',
    surface: 'artifact_file',
    connector: 'mcp-tool',
    hitl_shape: 'F.1',
    hitl_why: 'Files a markdown artifact and mints a memory_event node through navigation.cjs, plus a typed claim node with SOURCED_FROM provenance edges -- a material room-content write, not a pure read.',
    layer: 'harness',
    layer_why: 'Files a markdown artifact and mints a memory_event plus a provenance-linked claim node; a room-content/graph-infrastructure write, the rubric\'s own step 3 signal.',
  },
];

module.exports = {
  register,
  connectors,
  VIEW_REGISTRY,
  // Phase 408 plan 07 (CTO-17): the opportunity pyramid file step reuses these two writers by name.
  fileArtifact,
  indexFiledArtifact,
  _internal: { resolveSessionRoomDir, fileArtifact, firstArtifactBodyLine, compileView, safeBasename, indexFiledArtifact },
};
