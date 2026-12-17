'use strict';
// Phase 416 lane L9 (design section 11, ruling R1): the one shared place that labels a chat reply read from the
// registry fallback room.
//
// installUnboundReadNote(s, {ctx}) wraps s.registerTool the way graph-catchup-spawn.cjs installCatchupWrapper does:
// every config is forwarded untouched, so the wire (tool names, titles, descriptions, schemas) does not change.
// After a handler resolves, the session room is resolved again. When this session has no binding and the reply was
// read from the machine-wide registry active room (source reg.active, not an operator pin), one content item
// carries fallbackNote(<slug>) from lib/core/session-room-truth.cjs.
//
// No note when: the session is bound (the reply stays byte identical), the tool is a room or status tool that
// already says it, the reply is an error, or any content text already says "No room is bound to this session"
// (no period: the write refusal "No room is bound to this session, so nothing was written." matches) or carries
// the reason no_bound_room. A refused write never gets the note.
//
// Canon Part 8: local files only, no network. Never throws: on any failure the handler result is returned as is.
// No em or en dashes.

const path = require('node:path');

const { resolveEffectiveSessionId } = require('../core/session-binding.cjs');
const { fallbackNote } = require('../core/session-room-truth.cjs');
const { resolveMcpSessionRoom } = require('./session-room.cjs');

// The second and third rows read no room, so "Showing <room>" would be false there. A card reply is one JSON body.
const SKIP_TOOLS = new Set(['room_list', 'room_bind', 'room_create', 'room_state_bound', 'status_read',
  'gate_render', 'gate_answer', 'contract_version', 'chain_resolve', 'detect_dual_path', 'extract_shallow',
  'identity_write', 'eureka_critic']);
const SAYS_NO_ROOM = 'No room is bound to this session';
const NO_BOUND_ROOM = 'no_bound_room';

const _installed = new WeakSet();

// Same rule as session-room.cjs isOperatorPinnedRoom (not exported there): a CLAUDE_ACTIVE_ROOM pin is a room the
// operator chose for this process, not the shared registry pointer.
function isPinned(hit) {
  try {
    const pin = String(process.env.CLAUDE_ACTIVE_ROOM || '').trim();
    if (pin.length === 0 || !hit || typeof hit.dir !== 'string') return false;
    return path.resolve(pin) === path.resolve(hit.dir);
  } catch (_e) {
    return false;
  }
}

function alreadySaysNoRoom(content) {
  for (const item of content) {
    const t = item && typeof item.text === 'string' ? item.text : '';
    if (t.indexOf(SAYS_NO_ROOM) !== -1 || t.indexOf(NO_BOUND_ROOM) !== -1) return true;
  }
  return false;
}

function withNote(name, result, extra, ctx) {
  try {
    if (SKIP_TOOLS.has(name)) return result;
    if (!result || typeof result !== 'object' || result.isError === true || !Array.isArray(result.content)) return result;
    if (alreadySaysNoRoom(result.content)) return result;
    const hit = resolveMcpSessionRoom({ sessionId: resolveEffectiveSessionId(undefined, extra), ctx: ctx });
    if (!hit || hit.source !== 'reg.active' || isPinned(hit)) return result;
    const slug = hit.slug || (typeof hit.dir === 'string' ? path.basename(hit.dir) : null);
    if (!slug) return result;
    return Object.assign({}, result, { content: result.content.concat([{ type: 'text', text: fallbackNote(slug) }]) });
  } catch (_e) {
    return result;
  }
}

/**
 * installUnboundReadNote(s, opts) -- replace s.registerTool on this server instance so every handler reply read
 * from the registry fallback room carries the shared note. A second install on the same server is a no-op.
 *
 * @param {object} s an McpServer (or any object with registerTool)
 * @param {{ctx?: {fallbackRoomDir?: string, surface?: string}}} [opts]
 * @returns {boolean} true when the wrapper was installed now
 */
function installUnboundReadNote(s, opts) {
  if (!s || typeof s.registerTool !== 'function') return false;
  if (_installed.has(s)) return false;
  const o = (opts && typeof opts === 'object') ? opts : {};
  const ctx = (o.ctx && typeof o.ctx === 'object') ? o.ctx : {};
  const original = s.registerTool.bind(s);
  s.registerTool = function registerToolWithUnboundNote(name, config, handler) {
    if (typeof handler !== 'function') return original(name, config, handler);
    const wrapped = function (...a) {
      return Promise.resolve()
        .then(() => handler.apply(this, a))
        .then((result) => withNote(name, result, a[a.length - 1], ctx));
    };
    return original(name, config, wrapped);
  };
  _installed.add(s);
  return true;
}

module.exports = { installUnboundReadNote, _test: { withNote, SKIP_TOOLS } };
