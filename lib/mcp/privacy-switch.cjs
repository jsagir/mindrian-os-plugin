'use strict';

/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Quick 261223-5bs (owner ruling 2026-12-23): the chat route of strict mode.
 * ==========================================================================
 * Desktop runs no hook and no /mos: command, so the person reaches the switch
 * through the existing room_content tool: command setup, context "privacy on",
 * "privacy off" or "privacy status".
 *
 * The tool call never writes. on and off draw 1 approval card through the one
 * shared minter (approval-gate.cjs), and setStrict() runs only in resolve(),
 * after gate_answer carries the person's yes. gate_answer records a yes in the
 * open room, so on and off need an open room; the state needs none.
 *
 * Every string that a person can see is plain English. No network reach. No
 * em-dashes. License: BSL 1.1.
 */

const fs = require('node:fs');
const path = require('node:path');

const setting = require('../core/part8-strict-setting.cjs');
const { mintApprovalGate } = require('./approval-gate.cjs');

const CHOICES = Object.freeze(['privacy on', 'privacy off', 'privacy status']);
const NO_ROOM = 'Open a room first, then ask again. In Claude Code you can also run /mos:setup privacy.';
const EXPLAIN = Object.freeze([
  'MindrianOS checks each question before it goes to Theo. With this off, it writes down what kind of thing it found and sends the question.',
  'With this on, a flagged question is not sent.',
  'Some harmless questions and web searches also stop, when the check is not sure or cannot run.',
  'A question that the check is only unsure about can still go out, with a note that says so.',
  'The check looks for patterns. It does not catch every private detail: a name or a grade can pass.',
  'It covers questions that go through MindrianOS, not a Theo connector that you added to Claude yourself.',
  'The choice counts for every session on this computer and stays after an update.',
]);

function view() {
  const now = setting.state();
  const out = { line: setting.plainLine(), strict: now.strict, source: now.source, saved: now.saved };
  if (now.source === 'env') out.note = setting.ENV_NOTE;
  return out;
}

// The asked state is active, and it stays active without any environment value.
function alreadySet(want) {
  const now = setting.state();
  return now.strict === want && (now.saved === want || (!want && now.source === 'default'));
}

/**
 * @param {{server: object, extra?: object, sessionId?: string, surface?: string,
 *   context: string, resolveWriteRoom: function(): object}} req
 *   resolveWriteRoom is called only for on and off. surface picks the way the
 *   card is drawn (the same ctx field that every other card passes).
 * @returns {Promise<object>} a plain object, returned to the caller as JSON
 */
async function handlePrivacy(req) {
  const word = String(req.context || '').trim().replace(/^privacy\b/i, '').trim().toLowerCase();
  if (word === '' || word === 'status') return Object.assign({ ok: true }, view());
  if (word !== 'on' && word !== 'off') {
    return { ok: false, reason: 'unknown_choice', message: 'Choose one: ' + CHOICES.join(', ') + '.', choices: CHOICES.slice() };
  }

  const want = word === 'on';
  if (alreadySet(want)) {
    return Object.assign({ ok: true, changed: false, message: 'This is already ' + word + '. Nothing was changed.' }, view());
  }

  const room = req.resolveWriteRoom();
  if (!room || room.ok !== true || !room.dir || !fs.existsSync(path.join(room.dir, '.mindrian', 'room.db'))) {
    return { ok: false, reason: 'no_open_room', message: NO_ROOM };
  }

  const yes = want ? 'turn_on' : 'turn_off';
  const gate = await mintApprovalGate(req.server, Object.assign({}, req.extra, { surface: req.surface }), req.sessionId, {
    card: { question: want ? 'Stop flagged questions before they go to Theo?' : 'Send flagged questions to Theo again, and only record what was found?' },
    options: [
      want
        ? { id: yes, label: 'Turn it on', description: 'A flagged question is not sent. Some harmless questions also stop. The check does not catch every private detail.' }
        : { id: yes, label: 'Turn it off', description: 'A flagged question is sent, and MindrianOS writes down what kind of thing it found.' },
      { id: 'keep', label: 'Keep it as it is', description: 'Nothing changes.' },
    ],
    approving: [yes],
    rejecting: ['keep'],
    refusedNote: 'Nothing was changed.',
    resolve: async function () {
      const out = setting.setStrict(want);
      const result = Object.assign({ ok: out.ok, executed: out.ok }, view());
      if (!out.ok) Object.assign(result, { reason: out.reason, message: 'The choice could not be saved.' });
      return result;
    },
  });
  return Object.assign({ ok: true, changed: false }, gate, {
    explanation: EXPLAIN.slice(),
    next: 'Show the explanation and the card. Then call gate_answer with this gate_id and the answer of the person. Then call room_content with command setup and context "privacy status" and show the line.',
  });
}

module.exports = { handlePrivacy };
