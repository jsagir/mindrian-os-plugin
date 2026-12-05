#!/usr/bin/env node
'use strict';
/**
 * QA NOGA-02 Q-26 (Lane F1): the next move repeats moves already made and does
 * not know the main limiter.
 *
 * Field report: the engine kept suggesting /mos:find-bottlenecks after it ran,
 * and the scientific roadmap after it ran, and never named the main limiter.
 *
 * Rule: a command whose output is already on file in this room (its registry
 * `produces` folder holds a filed artifact) is a move already made. The one
 * selector (composeNextMove, used by decide(), suggest_next and the brief) skips
 * it. When a reverse-salient finding is on file, the next move names the main
 * limiter it found.
 *
 * Hermetic: HOME points at a mkdtemp dir before any repo module loads.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-qa-f-q26-home-'));
process.env.HOME = TMP_HOME;
process.env.USERPROFILE = TMP_HOME;
process.env.MINDRIAN_ROOMS_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-qa-f-q26-rooms-'));
delete process.env.CLAUDE_ACTIVE_ROOM;
delete process.env.MINDRIAN_INTENT_MATCH;
delete process.env.MINDRIAN_DECISION_ADVISOR;

const REPO = path.resolve(__dirname, '..');
const NM = require(path.join(REPO, 'lib', 'core', 'feyminto', 'next-move.cjs'));
let MM = null;
try { MM = require(path.join(REPO, 'lib', 'core', 'feyminto', 'moves-made.cjs')); } catch (_e) { MM = null; }

let PASS = 0;
let FAIL = 0;
function arm(name, fn) {
  try { fn(); PASS += 1; console.log('PASS: ' + name); } catch (e) { FAIL += 1; console.log('FAIL: ' + name + '\n  ' + (e && e.message ? e.message : e)); }
}
function must(c, m) { if (!c) throw new Error(m); }
function write(p, text) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
function room(name) { const d = path.join(process.env.MINDRIAN_ROOMS_HOME, name); fs.mkdirSync(d, { recursive: true }); return d; }
const runnable = () => ({ cli: 'runnable', mcp: 'runnable', label: 'runnable' });
const names = (nm) => [nm.primary && nm.primary.command].concat((nm.alternatives || []).map((a) => a.command)).filter(Boolean);

arm('composeNextMove skips a move already made in this room', () => {
  const nm = NM.composeNextMove({
    sources: { contract: { names: ['find-bottlenecks', 'root-cause'] }, navigator_table: { names: ['find-bottlenecks'] } },
    capabilityFor: runnable,
    surface: 'mcp',
    madeInRoom: ['find-bottlenecks'],
  });
  must(nm.primary && nm.primary.command === 'root-cause', 'primary was ' + JSON.stringify(nm.primary && nm.primary.command));
  must(names(nm).indexOf('find-bottlenecks') === -1, 'find-bottlenecks still offered: ' + names(nm).join(','));
});

arm('moves-made module loads', () => { must(MM && typeof MM.movesMadeInRoom === 'function' && typeof MM.mainLimiter === 'function', 'missing module or exports'); });

arm('a filed reverse-salient finding marks find-bottlenecks as made; scaffold files do not', () => {
  const d = room('rs-room');
  write(path.join(d, 'problem-definition', 'MINTO.md'), '# MINTO\n');
  write(path.join(d, 'research-plan', 'BRIEF.md'), '# Brief\n');
  write(path.join(d, 'competitive-analysis', 'reverse-salients', 'rs-2026-12-03.md'),
    '---\ntitle: "Membrane cleaning cost lags the sensor gains"\n---\n# Reverse salient\n');
  const made = MM.movesMadeInRoom(d);
  must(made.commands.indexOf('find-bottlenecks') !== -1, 'find-bottlenecks not seen: ' + JSON.stringify(made));
  must(made.commands.indexOf('scientific-roadmap') === -1, 'a scaffold BRIEF.md marked scientific-roadmap: ' + JSON.stringify(made));
  must(made.commands.indexOf('beautiful-question') === -1, 'unrelated command marked: ' + JSON.stringify(made));
});

arm('the main limiter is named from the newest reverse-salient finding', () => {
  const d = path.join(process.env.MINDRIAN_ROOMS_HOME, 'rs-room');
  const lim = MM.mainLimiter(d);
  must(lim && lim.text === 'Membrane cleaning cost lags the sensor gains', 'limiter: ' + JSON.stringify(lim));
  must(/reverse-salients\/rs-2026-12-03\.md$/.test(lim.source), 'source: ' + JSON.stringify(lim));
  must(MM.mainLimiter(room('no-rs-room')) === null, 'a room with no finding must give null');
});

arm('nextMoveForSection: after root-cause ran, it is not suggested again, and the limiter is named', () => {
  const d = room('pd-room');
  write(path.join(d, 'problem-definition', 'MINTO.md'), '# MINTO\n');
  write(path.join(d, 'problem-definition', 'root-cause', 'rc-1.md'), '# Root cause\n');
  write(path.join(d, 'competitive-analysis', 'reverse-salients', 'rs-1.md'), '# Brine outfall lags the plant\n');
  const nm = NM.nextMoveForSection({ roomDir: d, sectionDir: path.join(d, 'problem-definition'), surface: 'mcp' });
  must(nm.primary && nm.primary.command !== 'root-cause', 'root-cause suggested again: ' + JSON.stringify(nm.primary));
  must(names(nm).indexOf('root-cause') === -1, 'root-cause still in alternatives: ' + names(nm).join(','));
  must(Array.isArray(nm.made_in_room) && nm.made_in_room.indexOf('root-cause') !== -1, 'made_in_room missing: ' + JSON.stringify(nm.made_in_room));
  must(nm.main_limiter && nm.main_limiter.text === 'Brine outfall lags the plant', 'limiter missing: ' + JSON.stringify(nm.main_limiter));
});

arm('suggest_next carries made_in_room and main_limiter in its next_move', () => {
  const sensors = require(path.join(REPO, 'lib', 'mcp', 'tools', 'sensors.cjs'));
  const d = path.join(process.env.MINDRIAN_ROOMS_HOME, 'pd-room');
  const out = sensors._internal.resolveNextMove('sess-q26', d, 'problem-definition');
  must(out.next_move && out.next_move.primary && out.next_move.primary.command !== 'root-cause', 'suggest_next repeats root-cause: ' + JSON.stringify(out.next_move && out.next_move.primary));
  must(Array.isArray(out.next_move.made_in_room) && out.next_move.made_in_room.indexOf('root-cause') !== -1, 'made_in_room missing: ' + JSON.stringify(out.next_move));
  must(out.next_move.main_limiter && out.next_move.main_limiter.text === 'Brine outfall lags the plant', 'main_limiter missing: ' + JSON.stringify(out.next_move));
  must(/main limiter on file: Brine outfall lags the plant/.test(out.next_move.primary.why), 'why does not name the limiter: ' + out.next_move.primary.why);
});

arm('a file that does not prove the command ran does not mark it as made', () => {
  const d = room('false-made-room');
  // A whole room section is not one command's output folder.
  write(path.join(d, 'solution-design', 'data-stays-in-enclave.md'), '# A note\n');
  // A folder two commands share does not say which one ran.
  write(path.join(d, 'analogies', 'two-structures.md'), '# Analogies\n');
  // An export is a copy, and a sub-room is another room.
  write(path.join(d, 'exports', 'demo-2026', 'thesis', 'index.html'), '<p>x</p>\n');
  write(path.join(d, 'sub-rooms', 'child', 'research', 'deep-brief.md'), '# Brief\n');
  write(path.join(d, 'sub-rooms', 'child', 'competitive-analysis', 'reverse-salients', 'rs.md'), '# Child limiter\n');
  const made = MM.movesMadeInRoom(d);
  ['bono', 'find-analogies', 'find-connections', 'build-thesis', 'research', 'find-bottlenecks'].forEach((n) => {
    must(made.commands.indexOf(n) === -1, n + ' marked as made: ' + JSON.stringify(made.evidence));
  });
  must(MM.mainLimiter(d) === null, 'a sub-room finding named as this room limiter: ' + JSON.stringify(MM.mainLimiter(d)));
});

arm('a vault-nested artifact (section/<name>/<name>.md, decision 16) counts as a move made and names the limiter', () => {
  const d = room('vault-room');
  write(path.join(d, 'problem-definition', 'root-cause', 'rc-vault', 'rc-vault.md'), '# Root cause\n');
  write(path.join(d, 'competitive-analysis', 'reverse-salients', 'rs-vault', 'rs-vault.md'),
    '---\ntitle: "Pump seals wear before the sensors do"\n---\n# Reverse salient\n');
  write(path.join(d, 'competitive-analysis', 'reverse-salients', 'rs-vault', 'diagram.png'), 'x');
  const made = MM.movesMadeInRoom(d);
  must(made.commands.indexOf('root-cause') !== -1, 'vault-nested root-cause not seen: ' + JSON.stringify(made));
  must(made.commands.indexOf('find-bottlenecks') !== -1, 'vault-nested find-bottlenecks not seen: ' + JSON.stringify(made));
  must(made.evidence['root-cause'] === 'problem-definition/root-cause/rc-vault/rc-vault.md', 'evidence path: ' + JSON.stringify(made.evidence));
  const lim = MM.mainLimiter(d);
  must(lim && lim.text === 'Pump seals wear before the sensors do', 'vault-nested limiter: ' + JSON.stringify(lim));
  // A file in a sub-folder whose name is not the folder name is an attachment, not an artifact.
  const d2 = room('vault-attachment-room');
  write(path.join(d2, 'problem-definition', 'root-cause', 'rc-x', 'notes.md'), '# Notes\n');
  must(MM.movesMadeInRoom(d2).commands.indexOf('root-cause') === -1, 'a stray nested file marked root-cause as made');
});

arm('a room with nothing made keeps the old order', () => {
  const d = room('fresh-room');
  fs.mkdirSync(path.join(d, 'problem-definition'), { recursive: true });
  const nm = NM.nextMoveForSection({ roomDir: d, sectionDir: path.join(d, 'problem-definition'), surface: 'mcp' });
  must(nm.primary && nm.primary.command === 'root-cause', 'fresh primary changed: ' + JSON.stringify(nm.primary));
  must(nm.main_limiter === undefined && nm.made_in_room === undefined, 'a fresh room must carry neither key (byte-unchanged reply)');
});

console.log('--- test-qa-noga02-f-q26-moves-made ---');
console.log('PASS: ' + PASS + ' FAIL: ' + FAIL);
process.exit(FAIL === 0 ? 0 : 1);
