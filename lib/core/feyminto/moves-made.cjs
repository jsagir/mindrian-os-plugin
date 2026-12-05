'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * lib/core/feyminto/moves-made.cjs -- QA NOGA-02 Q-26. Which moves this room already made, and the main limiter on file.
 *
 * movesMadeInRoom(roomDir) -> { commands: [name], evidence: { name: relPath } }
 *   A command is a move already made when its data/command-registry.json `produces` folder holds a filed artifact in
 *   this room. Only a `produces` glob that ends in a named folder plus '/*' or '/**' counts. Section scaffold files (an
 *   all-capital name such as MINTO.md or BRIEF.md) and dot folders are never counted. The walk is bounded.
 *   A folder does not count when it cannot prove which command ran: a whole room section (bono files into
 *   solution-design, which holds every other note too) or a folder that two commands share (find-analogies and
 *   find-connections both file into analogies). The top-level exports and sub-rooms folders are skipped: an export
 *   is a copy, and a sub-room is another room. A vault-nested artifact (decision 16: `<folder>/<name>/<name>.md`, the
 *   folder is the artifact) counts as filed in `<folder>`; any other file in a sub-folder is an attachment and does not.
 *
 * mainLimiter(roomDir) -> { text, source } | null
 *   The newest reverse-salient finding filed in the room (the output of /mos:find-bottlenecks), flat or vault-nested:
 *   its frontmatter title,
 *   else its first heading, else its file name. Null when no finding is on file.
 *
 * Local reads only. Never writes, never throws, never calls the Brain.
 */
const fs = require('node:fs');
const path = require('node:path');

const PLUGIN_ROOT = path.resolve(__dirname, '..', '..', '..');
const MAX_DEPTH = 6;
const MAX_ENTRIES = 4000;
const MAX_HEAD_BYTES = 4096;
const SCAFFOLD = /^[A-Z][A-Z0-9_-]*\.md$/;
const LIMITER_DIR = 'reverse-salients';
// Top-level folders whose files are not this room's own moves: exports are copies, sub-rooms are other rooms.
const SKIP_TOP = new Set(['exports', 'sub-rooms']);

function sectionNames() {
  try { return new Set(require('../room-skeleton-scaffold.cjs').SECTION_NAMES); } catch (_e) { return new Set(); }
}

function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
function esc(s) { return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); }

let rulesCache = null;
// One rule per command: a regex over the room-relative path of a filed file.
function produceRules() {
  if (rulesCache) return rulesCache;
  const rules = [];
  try {
    const doc = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, 'data', 'command-registry.json'), 'utf8'));
    const cmds = (Array.isArray(doc && doc.commands) ? doc.commands : []).filter((c) => isObj(c) && typeof c.command === 'string' && typeof c.produces === 'string');
    const owners = {};
    cmds.forEach((c) => {
      const m = /^room\/(.+)\/(\*|\*\*)$/.exec(c.produces.trim());
      if (m) owners[m[1]] = (owners[m[1]] || 0) + 1;
    });
    const sections = sectionNames();
    cmds.forEach((c) => {
      const g = c.produces.trim();
      const m = /^room\/(.+)\/(\*|\*\*)$/.exec(g);
      if (!m) return;
      const dirGlob = m[1];
      if (owners[dirGlob] !== 1) return; // a folder two commands share does not say which one ran
      const segs = dirGlob.split('/');
      const last = segs[segs.length - 1];
      if (!last || last === '*' || last === '**') return; // the folder must be named
      if (segs.length === 1 && sections.has(last)) return; // a whole room section holds every kind of note
      const body = segs.map((s) => (s === '**' ? '(?:[^/]+/)*' : esc(s).replace(/\*/g, '[^/]*') + '/')).join('');
      const tail = m[2] === '**' ? '.+' : '[^/]+';
      rules.push({ name: c.command.replace(/^\/mos:/, ''), re: new RegExp('^' + body + tail + '$') });
    });
  } catch (_e) { /* no registry: no rules */ }
  rulesCache = rules;
  return rules;
}

// Room-relative paths of filed files, bounded by depth and entry count.
function filedFiles(roomDir) {
  const out = [];
  let seen = 0;
  (function walk(dir, rel, depth) {
    if (depth > MAX_DEPTH || seen >= MAX_ENTRIES) return;
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (_e) { return; }
    entries.sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const e of entries) {
      if (seen >= MAX_ENTRIES) return;
      seen += 1;
      if (e.name.startsWith('.') || e.name === 'node_modules') continue;
      if (depth === 0 && SKIP_TOP.has(e.name)) continue;
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), r, depth + 1);
      else if (e.isFile() && !SCAFFOLD.test(e.name)) out.push(r);
    }
  })(roomDir, '', 0);
  return out;
}

// The path a filed file stands for. A vault-nested artifact `a/b/<name>/<name>.<ext>` stands for `a/b/<name>.<ext>`
// (decision 16: the folder is the artifact). Any other path stands for itself.
function artifactPath(rel) {
  const segs = rel.split('/');
  if (segs.length < 3) return rel;
  const leaf = segs[segs.length - 1];
  const stem = leaf.replace(/\.[^.]+$/, '');
  if (!stem || stem !== segs[segs.length - 2]) return rel;
  return segs.slice(0, -2).concat(leaf).join('/');
}

function movesMadeInRoom(roomDir) {
  const res = { commands: [], evidence: {} };
  try {
    if (typeof roomDir !== 'string' || !roomDir) return res;
    const files = filedFiles(roomDir).filter((f) => f.indexOf('/') !== -1);
    if (files.length === 0) return res;
    produceRules().forEach((rule) => {
      if (res.evidence[rule.name]) return;
      const hit = files.find((f) => rule.re.test(f) || rule.re.test(artifactPath(f)));
      if (hit) { res.commands.push(rule.name); res.evidence[rule.name] = hit; }
    });
  } catch (_e) { /* a read fault: nothing made */ }
  return res;
}

function readHead(file) {
  let fd = null;
  try {
    fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(MAX_HEAD_BYTES);
    const n = fs.readSync(fd, buf, 0, MAX_HEAD_BYTES, 0);
    return buf.slice(0, n).toString('utf8');
  } catch (_e) { return ''; } finally { if (fd !== null) { try { fs.closeSync(fd); } catch (_e) { /* closed */ } } }
}

function titleOf(text, fileName) {
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (fm) {
    const t = /^title:\s*(.+)$/m.exec(fm[1]);
    if (t) {
      const v = t[1].trim().replace(/^["']|["']$/g, '').trim();
      if (v) return v;
    }
  }
  const body = fm ? text.slice(fm[0].length) : text;
  const h = /^#\s+(.+)$/m.exec(body);
  if (h && h[1].trim()) return h[1].trim();
  return fileName.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ');
}

function mainLimiter(roomDir) {
  try {
    if (typeof roomDir !== 'string' || !roomDir) return null;
    let best = null;
    filedFiles(roomDir).forEach((rel) => {
      const segs = artifactPath(rel).split('/');
      if (segs.length < 2 || segs[segs.length - 2] !== LIMITER_DIR) return;
      if (!/\.md$/i.test(rel)) return;
      let mtime = 0;
      try { mtime = fs.statSync(path.join(roomDir, rel)).mtimeMs; } catch (_e) { return; }
      if (!best || mtime > best.mtime || (mtime === best.mtime && rel > best.rel)) best = { rel, mtime };
    });
    if (!best) return null;
    const text = titleOf(readHead(path.join(roomDir, best.rel)), path.basename(best.rel));
    return text ? { text: text.slice(0, 200), source: best.rel } : null;
  } catch (_e) {
    return null;
  }
}

module.exports = { movesMadeInRoom, mainLimiter, _artifactPath: artifactPath };
