#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 * Phase 408 plans 06 and 07 (SEED-174) -- opportunity-pyramid-run: the CLI of the
 * opportunity mode of /mos:structure-argument.
 * Design: docs/designs/2026-12-11-minto-opportunity-mode-DESIGN.md revision 4,
 * sections 2 (S0, S10 to S13), 4 (record, checks, identity, artifact) and 5 (filing).
 *
 * The model writes the record to a JSON file. This script checks it, prints the filing
 * card arguments and the show form, and (plan 408-07) files it after an answered gate.
 *
 * Usage (every input is a file path, never text):
 *   sources --room DIR --files F...
 *        S0 (CTO-18). For each room file, prints the Artifact node id (getArtifactId)
 *        when room.db holds that node, and names every left-out file with its reason
 *        (not_found, outside_room, no_node). Opens room.db read-only, reads no file
 *        content and writes nothing.
 *   check --record F
 *        S10. The deterministic checks of design 4.2, plus the identity of design 4.3.
 *   card --record F --card 1|2 --attempt N
 *        S12. The exact gate_render arguments of filing card 1 or 2 (design 5.1).
 *   render --record F
 *        S11. The pyramid in house style, without frontmatter (design 4.4).
 *   file --room DIR --record F --gate G1 [--gate G2]
 *        S13. Added by plan 408-07; until then the router answers it with usage.
 *
 * Exit codes: 0 ok, 1 usage, 2 refusal or failed check ({ok:false, reason, ...}).
 * stdout is JSON only, one value on one line. stderr carries a usage line only.
 * module.exports = { run }: run(argv, deps) is async and returns {code, json}; the
 * process exits only under require.main === module. deps is a test seam object.
 *
 * Canon Part 8 (CTO-1): this script requires no network module and makes no Brain or
 * Theo call. tests/test-408-part8.cjs proves it with a canary over every subcommand.
 * Canon Part 7: it reuses lib/core/opportunity-pyramid.cjs for every rule, and (plan
 * 408-07) writeCloseLoop, fileArtifact and indexFiledArtifact for the writes. It is not
 * a third writer: it calls no node or edge writer itself.
 * Canon Part 9: room.db is opened only through the navigation caller doors and closed
 * with navigation.closeRoomDbForCaller in a finally.
 * Hyphens only; no em or en dash.
 */

// Node prints an ExperimentalWarning to stderr when node:sqlite loads. stderr here is
// reserved for the usage line, so the default warning printer is removed before any
// module loads (scripts/research-planner.cjs pattern). Only when run as a command.
if (require.main === module) process.removeAllListeners('warning');

const fs = require('node:fs');
const path = require('node:path');

const op = require('../lib/core/opportunity-pyramid.cjs');

const USAGE = 'usage: opportunity-pyramid-run.cjs sources --room DIR --files F... | check --record F | card --record F --card 1|2 --attempt N | render --record F';

// Allowed flags per subcommand; every listed flag is required. --files takes one or more values.
const SUBCOMMANDS = {
  sources: ['--room', '--files'],
  check: ['--record'],
  card: ['--record', '--card', '--attempt'],
  render: ['--record'],
};
const MULTI_VALUE = ['--files'];

function out(code, json) {
  return { code, json };
}
function refuse(reason, extra) {
  return out(2, Object.assign({ ok: false, reason }, extra || {}));
}
function usage() {
  return out(1, { ok: false, reason: 'usage' });
}

function parseArgs(argv) {
  const list = Array.isArray(argv) ? argv.map(String) : [];
  const cmd = list[0];
  if (!Object.prototype.hasOwnProperty.call(SUBCOMMANDS, cmd)) return null;
  const allowed = SUBCOMMANDS[cmd];
  const flags = {};
  for (let i = 1; i < list.length; i += 1) {
    const a = list[i];
    if (allowed.indexOf(a) === -1 || Object.prototype.hasOwnProperty.call(flags, a)) return null;
    if (MULTI_VALUE.indexOf(a) !== -1) {
      const vals = [];
      while (i + 1 < list.length && !list[i + 1].startsWith('--')) {
        vals.push(list[i + 1]);
        i += 1;
      }
      if (vals.length === 0) return null;
      flags[a] = vals;
      continue;
    }
    if (i + 1 >= list.length || list[i + 1].startsWith('--')) return null;
    flags[a] = list[i + 1];
    i += 1;
  }
  for (const f of allowed) {
    if (!Object.prototype.hasOwnProperty.call(flags, f)) return null;
  }
  return { cmd, flags };
}

function readRecord(file) {
  let text;
  try {
    text = fs.readFileSync(path.resolve(file), 'utf8');
  } catch (_e) {
    return { ok: false, res: refuse('record_unreadable') };
  }
  try {
    return { ok: true, record: JSON.parse(text) };
  } catch (_e) {
    return { ok: false, res: refuse('record_not_json') };
  }
}

// Reads the record and runs the checks; returns {record} or {res} with the refusal.
function checkedRecord(subcommand, file) {
  const read = readRecord(file);
  if (!read.ok) return { res: read.res };
  const result = op.checkRecord(read.record);
  if (!result.ok) return { res: refuse('check_failed', { subcommand, failures: result.failures }) };
  return { record: read.record };
}

function intArg(s) {
  return /^[0-9]+$/.test(String(s)) ? Number(s) : NaN;
}

function doCheck(flags) {
  const c = checkedRecord('check', flags['--record']);
  if (c.res) return c.res;
  const id = op.identity(c.record);
  const count = op.candidates(c.record).length;
  return out(0, {
    ok: true,
    subcommand: 'check',
    record_sha256: id.record_sha256,
    record12: id.record12,
    slug: id.slug,
    rel_path: id.rel_path,
    candidate_count: count,
    cards_needed: count >= 3 ? 2 : 1,
  });
}

function doCard(flags) {
  const c = checkedRecord('card', flags['--record']);
  if (c.res) return c.res;
  const card = intArg(flags['--card']);
  const attempt = intArg(flags['--attempt']);
  const built = op.buildCard(c.record, card, attempt);
  if (!built.ok) return refuse(built.reason, { subcommand: 'card' });
  return out(0, { ok: true, subcommand: 'card', card, attempt, gate_render: built.args });
}

function doRender(flags) {
  const c = checkedRecord('render', flags['--record']);
  if (c.res) return c.res;
  return out(0, { ok: true, subcommand: 'render', markdown: op.renderArtifact(c.record, { frontmatter: false }) });
}

function isInside(child, parent) {
  const rel = path.relative(parent, child);
  return rel === '' ? false : !rel.startsWith('..') && !path.isAbsolute(rel);
}

// S0 (CTO-18). Reads only the existence of files and of node rows; never file content.
function doSources(flags) {
  let room;
  try {
    room = fs.realpathSync(path.resolve(flags['--room']));
    if (!fs.statSync(room).isDirectory()) return refuse('room_not_found', { subcommand: 'sources' });
  } catch (_e) {
    return refuse('room_not_found', { subcommand: 'sources' });
  }
  const navigation = require('../lib/core/navigation.cjs');
  const { getArtifactId } = require('../lib/core/content-artifacts.cjs');
  let db = null;
  try {
    db = navigation.openRoomDbReadOnlyForCaller(room);
  } catch (_e) {
    db = null;
  }
  if (!db) return refuse('room_db_open_failed', { subcommand: 'sources' });
  const givenRoom = path.resolve(flags['--room']);
  const roomSources = [];
  const leftOut = [];
  const seen = new Set();
  try {
    const stmt = db.prepare('SELECT id FROM nodes WHERE id = ?');
    for (const file of flags['--files']) {
      const abs = path.isAbsolute(file) ? path.resolve(file) : path.resolve(room, file);
      if (!isInside(abs, room) && !isInside(abs, givenRoom)) {
        leftOut.push({ file, reason: 'outside_room' });
        continue;
      }
      let real;
      try {
        real = fs.realpathSync(abs);
        if (!fs.statSync(real).isFile()) throw new Error('not a file');
      } catch (_e) {
        leftOut.push({ file, reason: 'not_found' });
        continue;
      }
      if (!isInside(real, room)) {
        leftOut.push({ file, reason: 'outside_room' });
        continue;
      }
      const nodeId = getArtifactId(real, room);
      if (!stmt.get(nodeId)) {
        leftOut.push({ file, reason: 'no_node' });
        continue;
      }
      if (seen.has(nodeId)) continue; // one entry per node; the first named file wins
      seen.add(nodeId);
      roomSources.push({ node_id: nodeId, label: path.relative(room, real).replace(/\\/g, '/') });
    }
  } finally {
    navigation.closeRoomDbForCaller(db);
  }
  return out(0, { ok: true, subcommand: 'sources', room_sources: roomSources, left_out: leftOut });
}

async function run(argv, deps) {
  void deps; // plan 408-06 uses no key of the seam object
  const parsed = parseArgs(argv);
  if (!parsed) return usage();
  const { cmd, flags } = parsed;
  try {
    switch (cmd) {
      case 'sources':
        return doSources(flags);
      case 'check':
        return doCheck(flags);
      case 'card':
        return doCard(flags);
      case 'render':
        return doRender(flags);
      default:
        return usage();
    }
  } catch (_e) {
    return refuse('run_failed', { subcommand: cmd });
  }
}

function finish(res) {
  if (res.code === 1) {
    process.stderr.write(USAGE + '\n', () => process.exit(1));
    return;
  }
  process.stdout.write(JSON.stringify(res.json) + '\n', () => process.exit(res.code));
}

if (require.main === module) {
  run(process.argv.slice(2)).then(finish, () => finish(refuse('run_failed')));
}

module.exports = { run, USAGE };
