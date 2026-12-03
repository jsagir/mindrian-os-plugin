#!/usr/bin/env node
'use strict';
/**
 * QA NOGA-02 Q-14 (Lane C): the per-turn NAVIGATION DECISION block.
 *
 * Field report: the router injected long blocks that repeated the room purpose
 * in each option, showed percentages (57, 20, 10), and re-offered the 380 MB
 * Eureka download after the user declined.
 *
 * Arms:
 *   1. the injected dial rows carry no percent column (Canon Part 12: no scores
 *      pulled onto Larry); other renderDial callers keep the column by default;
 *   2. the topic (the room purpose when it is the top node) appears in at most one
 *      option row, and no two option rows carry the same label;
 *   3. the topic slot is clipped to a short phrase;
 *   4. room_list attaches the Eureka opt-in card once per version: a second
 *      room_list call in the same version does not re-offer it, whether or not
 *      the card was rendered or answered (a plain-text "no" leaves no gate answer).
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');
const orchestrator = require(path.join(REPO, 'lib', 'hmi', 'dial-reach-orchestrator.cjs'));
const presenter = require(path.join(REPO, 'lib', 'hmi', 'dial-presenter.cjs'));

let PASS = 0;
let FAIL = 0;
function arm(name, fn) {
  return Promise.resolve().then(fn).then(
    () => { PASS += 1; console.log('PASS: ' + name); },
    (e) => { FAIL += 1; console.log('FAIL: ' + name + '\n  ' + (e && e.message ? e.message : e)); }
  );
}
function must(c, m) { if (!c) throw new Error(m); }

const PURPOSE = 'Our room purpose is to find out why clinicians in rural clinics lose two hours a day to intake forms and what to do about it';
function scoredList() {
  return orchestrator.buildReachList({
    tierMode: 'mode_b',
    reachScores: { context_block: 0.57, hats: 0.2, cross_room: 0.1, deep_research: 0.09, contradiction: 0.05, brain_consult: 0.04 },
    suppressedReachIds: [],
  });
}
function optionRows(text) {
  return text.split('\n').filter((l) => /^[▶▷] /.test(l));
}

(async () => {
  await arm('injected rows carry no percent column; the default render keeps it for other callers', () => {
    const plain = presenter.renderDial(scoredList(), { slotContext: { header_room: 'r', topic: 'intake forms' } });
    must(optionRows(plain.text).some((l) => /\d+%\s*$/.test(l)), 'default render lost its percent column: ' + plain.text);
    const nav = presenter.renderDial(scoredList(), { slotContext: { header_room: 'r', topic: 'intake forms' }, hideConfidence: true, dedupe: true });
    const rows = optionRows(nav.text);
    must(rows.length > 0, 'no rows: ' + nav.text);
    must(rows.every((l) => !/\d+%/.test(l) && !/ \.{2,} /.test(l)), 'percent or dot leader in rows: ' + rows.join(' | '));
  });

  await arm('the topic appears in at most one row and no two rows share a label', () => {
    const nav = presenter.renderDial(scoredList(), { slotContext: { header_room: 'r', topic: PURPOSE }, hideConfidence: true, dedupe: true });
    const rows = optionRows(nav.text);
    const withTopic = rows.filter((l) => l.indexOf(PURPOSE.slice(0, 30)) !== -1);
    must(withTopic.length <= 1, 'topic repeated in ' + withTopic.length + ' rows: ' + rows.join(' | '));
    const labels = nav.rows.map((r) => r.label);
    must(new Set(labels).size === labels.length, 'duplicate labels: ' + labels.join(' | '));
  });

  await arm('the classifier passes hideConfidence + dedupe and clips the topic slot', () => {
    const calls = [];
    const orig = presenter.renderDial;
    presenter.renderDial = function (rl, opts) { calls.push(opts); return orig.call(this, rl, opts); };
    try {
      const cls = require(path.join(REPO, 'scripts', 'intent-classifier.cjs'));
      const block = cls.renderEngineDecisionWithDial(
        { fire_skill: 'context_block', suppress_skills: [], offer_next_step: null,
          decision_trace: { brain_md_tier_mode: 'mode_b', chosen_rationale: 'test' } },
        { source: 'engine', activated_skills: ['context_block'] }, null,
        { cortexNodes: [{ id: 'n1', type: 'note', properties: { text: PURPOSE } }],
          roomContext: { relevantNodes: [{ id: 'n1', properties: { text: PURPOSE } }] },
          roomDir: path.join(os.tmpdir(), 'qa-noga02-c-room') });
      must(calls.length > 0, 'renderDial not called');
      const o = calls[calls.length - 1];
      must(o.hideConfidence === true && o.dedupe === true, 'opts=' + JSON.stringify(Object.keys(o)));
      must(typeof o.slotContext.topic === 'string' && o.slotContext.topic.length <= 60, 'topic not clipped: ' + o.slotContext.topic);
      must(optionRows(String(block)).every((l) => !/\d+%/.test(l)), 'percent in injected block: ' + block);
    } finally {
      presenter.renderDial = orig;
    }
  });

  await arm('room_list offers the Eureka card once per version, even with no gate answer', async () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-noga02-c-optin-'));
    const deps = path.join(home, 'eureka-deps');
    fs.mkdirSync(deps, { recursive: true });
    process.env.HOME = home;
    process.env.USERPROFILE = home;
    process.env.MOS_SESSION_VERIFY_HOME = home;
    process.env.MINDRIAN_ROOMS_HOME = path.join(home, 'rooms');
    process.env.MINDRIAN_EUREKA_DEPS_ROOT = deps;
    const vs = require(path.join(REPO, 'lib', 'core', 'session-verify-state.cjs'));
    vs.writeVerifyState({ last_seen_version: '2.0.0-beta.99', local: { ok: true } });
    const { captureToolServer } = require(path.join(REPO, 'tests', 'helpers', 'fixture-room-354.cjs'));
    const { server, handlers } = captureToolServer();
    server.registerResource = server.registerResource || function () {};
    require(path.join(REPO, 'lib', 'mcp', 'tools', 'room.cjs')).register(server, {});
    const first = JSON.parse((await handlers.get('room_list')({})).content[0].text);
    must(first.eureka_optin && first.eureka_optin.card, 'first room_list did not offer the card');
    must(/in words/i.test(first.eureka_optin.instruction), 'instruction does not cover a plain-text answer: ' + first.eureka_optin.instruction);
    const second = JSON.parse((await handlers.get('room_list')({})).content[0].text);
    must(!second.eureka_optin, 'second room_list re-offered the card in the same version');
  });

  console.log('\nqa-noga02-c nav-block: PASS=' + PASS + ' FAIL=' + FAIL);
  process.exit(FAIL === 0 ? 0 : 1);
})();
