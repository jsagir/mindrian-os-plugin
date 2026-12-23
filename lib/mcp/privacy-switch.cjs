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
// commands/setup.md holds the same text; leg MA4 of the 261223-5bs test compares them.
const EXPLAIN = Object.freeze([
  'MindrianOS checks each question before it goes to Theo. With this off, it writes down what kind of thing it found and sends the question.',
  'With this on, a flagged question is not sent. A question that the check is unsure about is also stopped, so looking up a method by its name can stop too, even when the name is typed correctly.',
  'Questions and web searches also stop when the check cannot run.',
  'The check looks for patterns. It does not catch every private detail: a name or a grade can pass.',
  'In Claude Code the check also sees a Theo connector that you added. In Claude Desktop chat it covers only questions that go through MindrianOS.',
  'If Claude Code cuts the check off at its time limit, the question can still go out.',
  'The choice is saved in the home folder of this computer account and stays after an update. Another computer or a cloud session does not see it.',
]);

function view() {
  const now = setting.state();
  const out = { line: setting.plainLine(), strict: now.strict, source: now.source, saved: now.saved };
  const note = setting.notice();
  if (note) out.note = note;
  const last = setting.lastChangeLine();
  if (last) out.last_change = last;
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
        ? { id: yes, label: 'Turn it on', description: 'A flagged question is not sent, and a question that the check is unsure about also stops. The check does not catch every private detail.' }
        : { id: yes, label: 'Turn it off', description: 'A flagged question is sent, and MindrianOS writes down what kind of thing it found.' },
      { id: 'keep', label: 'Keep it as it is', description: 'Nothing changes.' },
    ],
    approving: [yes],
    rejecting: ['keep'],
    refusedNote: 'Nothing was changed.',
    resolve: async function () {
      const out = setting.setStrict(want, req.surface);
      const result = Object.assign({ ok: out.ok, executed: out.ok }, view());
      if (!out.ok) Object.assign(result, { reason: out.reason, message: 'The choice could not be saved.' });
      else if (!out.logged) result.message = 'The choice is saved, but it could not be added to the list of changes.';
      return result;
    },
  });
  return Object.assign({ ok: true, changed: false }, gate, {
    explanation: EXPLAIN.slice(),
    next: 'Show the explanation and the card. Then call gate_answer with this gate_id and the answer of the person. Then call room_content with command setup and context "privacy status" and show the line and the last change.',
  });
}

module.exports = { handlePrivacy, EXPLAIN };
