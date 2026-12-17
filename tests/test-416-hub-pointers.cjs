#!/usr/bin/env node
'use strict';
/*
 * Phase 416 lane L4 (416-DESIGN section 6, 416-TEMPLATES sections 1 to 3): every pointer of the room guide
 * files exists, the glossary is there, and every declared link type has a gloss.
 *
 *   P1  a room without MINTO.md and with only BRIEF.md faces: every .md token of the AGENTS.md block (the
 *       Never section left out, it names files to avoid, not places to look) exists; no CONTEXT.md, FEYNMAN.md,
 *       BRAIN.md or MINTO.md token; the conclusion says none yet (review round: one text for no real conclusion).
 *   P2  the AGENTS.md block holds no "none; say so".
 *   P3  every glossary line of ONTOLOGY.md section 2 (416-TEMPLATES section 2) is present.
 *   P4  a root MINTO.md with governing_thought TBD (and no other MINTO.md) gives the none-yet row.
 *   P5  the skeleton form, "*(empty" under "## Governing Thought", gives the same.
 *   P6  every member of edges.ALLOWED_EDGE_TYPES has a non-empty gloss; a declared type never renders
 *       "no gloss yet".
 *   P7  a filled root MINTO.md and one filled nest MINTO.md: tool "room_artifact MINTO.md", file
 *       "MINTO.md, then <nest>/MINTO.md in <nest>"; a born room's faces render "<nest>/CONTEXT.md, FEYNMAN.md, BRAIN.md".
 *   P8  the USER.md row is there only when USER.md holds a real profile (a /mos:profile-user stub counts as
 *       absent); HUB_GENERATOR_VERSION is 3.
 *   P9  (review F1) a placeholder MINTO.md is not a conclusion: the governing_thought_placeholder flag, the body
 *       line of scripts/vault-section-minto-generator.cjs, and the folder-memory-shared placeholder shape; only
 *       nests with a real one are listed.
 *   P10 (review F5) How to file says the agent never answers a gate card itself.
 *   P11 (review F7) ONTOLOGY.md carries "Generated <YYYY-MM-DD>." outside the fingerprint: a new day alone
 *       never rewrites the file.
 *
 * Every room is born in an isolated mkdtemp HOME (tests/fixtures/415/hub-fixtures.cjs). Synthetic text only.
 * No em or en dashes in this file.
 */

const fs = require('node:fs');
const path = require('node:path');

const F = require('./fixtures/415/hub-fixtures.cjs');
const ROOT = F.ROOT;

let passed = 0;
let failed = 0;
function leg(name, fn) {
  try { fn(); passed += 1; console.log('PASS: ' + name); } catch (e) {
    failed += 1;
    console.log('FAIL: ' + name + '\n    ' + String((e && e.stack) || e).split('\n').slice(0, 6).join('\n    '));
  }
}
function check(cond, msg) { if (!cond) throw new Error(msg); }

function hub() { return require(path.join(ROOT, 'lib', 'core', 'room-hub.cjs')); }
// The hub files are written first, so ONTOLOGY.md (named by the AGENTS.md block) exists as it does in a room.
function render(roomDir) {
  hub().writeHubFiles(roomDir);
  const inputs = hub().readHubInputs(roomDir);
  return { agents: hub().renderAgentsMd(inputs).block, ontology: hub().renderOntologyMd(inputs).block };
}
function nestsOf(roomDir) {
  return fs.readdirSync(roomDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => e.name);
}
function inAnyNest(roomDir, file, onlyNests) {
  return (onlyNests || nestsOf(roomDir)).some((n) => fs.existsSync(path.join(roomDir, n, file)));
}
function sectionLines(block, heading) {
  const lines = block.split('\n');
  const i = lines.findIndex((l) => l === '## ' + heading || l.startsWith('## ' + heading));
  if (i === -1) return [];
  const out = [];
  for (let k = i + 1; k < lines.length; k += 1) {
    if (lines[k].startsWith('## ') || lines[k].startsWith('<!-- mos:')) break;
    out.push(lines[k]);
  }
  return out;
}
function cells(line) { return line.split('|').slice(1, -1).map((c) => c.trim()); }
const MD_TOKEN = /(<nest>\/)?([A-Za-z0-9_][A-Za-z0-9_.\/-]*\.md)\b/g;

// The dead pointers of an AGENTS.md block: [{token, line}]. Rule of 416-TEMPLATES 1.1.
function deadPointers(roomDir, block) {
  const dead = [];
  const never = new Set(sectionLines(block, 'Never'));
  const jobs = new Set(sectionLines(block, 'Find your job'));
  for (const line of block.split('\n')) {
    if (never.has(line) || line.startsWith('<!-- mos:')) continue;
    if (jobs.has(line) && line.startsWith('|') && !/^\|[\s:|-]+\|$/.test(line)) {
      const c = cells(line);
      if (c[0] === 'If asked to' || c[1] === 'none') continue;
      const nests = c[1].split(',').map((s) => s.trim());
      for (const m of c[2].matchAll(MD_TOKEN)) {
        if (!inAnyNest(roomDir, m[2], nests)) dead.push({ token: m[0], line });
      }
      continue;
    }
    const faceRow = line.startsWith('| A nest in plain words |');
    // A "none yet: ..." cell names a file to say it is absent or empty; it is not a pointer (416-TEMPLATES 1.1).
    for (const m of line.replace(/none yet: [^|]*/g, '').matchAll(MD_TOKEN)) {
      const ok = (m[1] || faceRow) ? inAnyNest(roomDir, m[2]) : fs.existsSync(path.join(roomDir, m[2]));
      if (!ok) dead.push({ token: m[0], line });
    }
  }
  return dead;
}
function rowOf(block, start) { return block.split('\n').find((l) => l.startsWith('| ' + start + ' |')) || ''; }
function stripFaces(roomDir, keep) {
  for (const f of ['MINTO.md', 'FEYNMAN.md', 'CONTEXT.md', 'BRAIN.md', 'BRIEF.md']) {
    if (keep && keep.includes(f)) continue;
    try { fs.unlinkSync(path.join(roomDir, f)); } catch (_e) { /* absent */ }
    for (const n of nestsOf(roomDir)) { try { fs.unlinkSync(path.join(roomDir, n, f)); } catch (_e) { /* absent */ } }
  }
}
const FILLED_MINTO = '---\ngoverning_thought: The pilot pays back in one season.\n---\n\n# Governing Thought\n\nThe pilot pays back in one season.\n';

leg('P1 no MINTO.md and only BRIEF.md faces: every pointer exists; no absent face is named', () => {
  const r = F.bornRoom('416p1');
  stripFaces(r.roomDir);
  F.writeBrief(r.roomDir, 'market-analysis');
  const { agents } = render(r.roomDir);
  const dead = deadPointers(r.roomDir, agents);
  check(dead.length === 0, 'dead pointers: ' + JSON.stringify(dead));
  const notNever = agents.split('\n').filter((l) => !sectionLines(agents, 'Never').includes(l)).join('\n')
    .replace(/none yet: [^|]*/g, '');
  for (const f of ['CONTEXT.md', 'FEYNMAN.md', 'BRAIN.md', 'MINTO.md']) {
    check(!notNever.includes(f), f + ' is named in the block: ' + agents);
  }
  check(rowOf(agents, 'The main conclusion') === '| The main conclusion | none yet | none yet: no MINTO.md here holds a real conclusion. Say "no main conclusion yet". |',
    'conclusion row: ' + rowOf(agents, 'The main conclusion'));
  check(rowOf(agents, 'The next move in a nest') === '| The next move in a nest | suggest_next | <nest>/BRIEF.md |',
    'next move row: ' + rowOf(agents, 'The next move in a nest'));
  check(rowOf(agents, 'A nest in plain words') === '| A nest in plain words | room_artifact | <nest>/BRIEF.md |',
    'face row: ' + rowOf(agents, 'A nest in plain words'));
});

leg('P2 no "none; say so" in the AGENTS.md block; the honest no-tool line is there', () => {
  const r = F.bornRoom('416p2');
  const { agents } = render(r.roomDir);
  check(!agents.includes('none; say so'), 'old wording present');
  check(agents.includes('| What is still unverified | whitespace_scan. Report each gap as unverified. If it finds none, say "the scan found no gaps", never "all is verified". | You cannot check. Say so; never say "nothing". |'),
    'unverified row missing');
});

const GLOSSARY = [
  '- Room: this folder. It holds one venture or question, with its notes, claims and decisions.',
  '- Nest: one folder inside the room for one part of the work, for example market-analysis. Also called a section.',
  '- Sub-room: a smaller room inside this one, under sub-rooms/. Read its ROOM.md first, then its AGENTS.md if it has one.',
  '- Stage: how far the work has gone, for example Pre-Opportunity or Investment, worked out from the nests and kept in STATE.md.',
  '- Governing question: the one question the whole room must answer.',
  '- Owner role: the owner\'s role as kept in USER.md. A new room starts with navigator unless the owner sets another.',
  '- Brain: the method tools whose names start with brain_. Theo answers them. They know methods, not this room. Never send them room content.',
  '- Slug: the short folder name of a room or nest, in lower case with hyphens.',
  '- Face: a short file at the top of a nest. BRIEF.md gives the next move, FEYNMAN.md explains the nest in plain words, CONTEXT.md says what the nest is for, BRAIN.md holds method advice from Theo.',
  '- MINTO.md: a summary that puts the main point first and the reasons under it.',
  '- Gate card: a question card on which a person chooses. It is the only way a record becomes confirmed.',
  '- Theo: the remote method library. It knows methods, not this room. Never send it room content.',
  '- Job: what the owner wants done, for example "find the real problem". The goal job is the job of the whole room.',
  '- Link: a typed connection between two records, for example SUPPORTS. Section 4 lists the links this room uses.',
  '- room.db: the room\'s local database. Read it only through MindrianOS tools.',
];

leg('P3 every glossary line of ONTOLOGY.md section 2 is present, and the eight review states', () => {
  const r = F.bornRoom('416p3');
  const { ontology } = render(r.roomDir);
  const sec = sectionLines(ontology, '2. Words used here');
  for (const g of GLOSSARY) check(sec.includes(g), 'glossary line missing: ' + g);
  for (const s of ['proposed', 'confirmed', 'needs_evidence', 'validated', 'invalidated', 'stale', 'superseded', 'rejected']) {
    check(ontology.split('\n').some((l) => l.startsWith('- ' + s + ': ')), 'review state missing: ' + s);
  }
});

leg('P4 governing_thought TBD: the conclusion says MINTO.md is not filled in', () => {
  const r = F.bornRoom('416p4');
  stripFaces(r.roomDir, ['BRAIN.md', 'CONTEXT.md', 'FEYNMAN.md']);
  fs.writeFileSync(path.join(r.roomDir, 'MINTO.md'),
    '---\ntype: section-minto\ngoverning_thought: TBD -- fill in the one-sentence governing thought.\n---\n\n# Governing Thought\n\nTBD\n', 'utf8');
  const { agents } = render(r.roomDir);
  check(rowOf(agents, 'The main conclusion') === '| The main conclusion | none yet | none yet: no MINTO.md here holds a real conclusion. Say "no main conclusion yet". |',
    'conclusion row: ' + rowOf(agents, 'The main conclusion'));
});

leg('P5 the skeleton form "*(empty" gives the same', () => {
  const r = F.bornRoom('416p5');
  stripFaces(r.roomDir, ['BRAIN.md', 'CONTEXT.md', 'FEYNMAN.md']);
  fs.copyFileSync(path.join(ROOT, 'templates', 'room-skeleton', 'MINTO.md.tmpl'), path.join(r.roomDir, 'MINTO.md'));
  fs.copyFileSync(path.join(ROOT, 'templates', 'room-skeleton', 'MINTO.md.tmpl'), path.join(r.roomDir, 'strategy', 'MINTO.md'));
  const { agents } = render(r.roomDir);
  check(rowOf(agents, 'The main conclusion') === '| The main conclusion | none yet | none yet: no MINTO.md here holds a real conclusion. Say "no main conclusion yet". |',
    'conclusion row: ' + rowOf(agents, 'The main conclusion'));
});

leg('P6 every declared link type has a gloss', () => {
  const edges = require(path.join(ROOT, 'lib', 'core', 'navigation', 'edges.cjs'));
  const gloss = require(path.join(ROOT, 'lib', 'core', 'navigation', 'graph-export.cjs')).EDGE_GLOSS;
  const missing = Array.from(edges.ALLOWED_EDGE_TYPES).filter((t) => typeof gloss[t] !== 'string' || gloss[t].trim() === '');
  check(missing.length === 0, missing.length + ' declared types without a gloss: ' + missing.join(' '));
});

leg('P7 filled root and nest MINTO.md route to both; born faces render in their order', () => {
  const r = F.bornRoom('416p7');
  fs.writeFileSync(path.join(r.roomDir, 'MINTO.md'), FILLED_MINTO, 'utf8');
  fs.writeFileSync(path.join(r.roomDir, 'strategy', 'MINTO.md'), FILLED_MINTO, 'utf8');
  const { agents } = render(r.roomDir);
  check(rowOf(agents, 'The main conclusion') === '| The main conclusion | room_artifact MINTO.md | MINTO.md, then <nest>/MINTO.md in strategy |',
    'conclusion row: ' + rowOf(agents, 'The main conclusion'));
  check(rowOf(agents, 'A nest in plain words') === '| A nest in plain words | room_artifact | <nest>/FEYNMAN.md, CONTEXT.md |',
    'face row: ' + rowOf(agents, 'A nest in plain words'));
  check(rowOf(agents, 'The next move in a nest') === '| The next move in a nest | suggest_next | none yet |',
    'next move row: ' + rowOf(agents, 'The next move in a nest'));
  const dead = deadPointers(r.roomDir, agents);
  check(dead.length === 0, 'dead pointers: ' + JSON.stringify(dead));
});

leg('P8 the USER.md row follows USER.md; generator version 3', () => {
  const r = F.bornRoom('416p8');
  check(fs.existsSync(path.join(r.roomDir, 'USER.md')), 'born room has USER.md');
  check(render(r.roomDir).agents.includes("| The owner's role | USER.md | same |"), 'USER.md row missing');
  fs.writeFileSync(path.join(r.roomDir, 'USER.md'), '---\ncanonical_role: null\njourney_stage: null\n---\n\n# User Profile\n\nRun /mos:profile-user to populate.\n', 'utf8');
  check(!render(r.roomDir).agents.includes("| The owner's role |"), 'a profile-user stub counts as a profile');
  fs.unlinkSync(path.join(r.roomDir, 'USER.md'));
  check(!render(r.roomDir).agents.includes('USER.md'), 'USER.md named without the file');
  check(hub().HUB_GENERATOR_VERSION === 3, 'HUB_GENERATOR_VERSION ' + hub().HUB_GENERATOR_VERSION);
});

const VAULT_MINTO = (gt, flag) => '---\ntype: section-minto\ngoverning_thought: "' + gt + '"\n' + (flag ? 'governing_thought_placeholder: true\n' : '')
  + '---\n\n# Strategy -- Minto Reasoning\n\n> [!abstract] Governing Thought\n> ' + gt + '\n> *(Auto-generated placeholder -- refine after first read.)*\n';

leg('P9 a placeholder MINTO.md is not a conclusion; only nests with a real one are listed', () => {
  const r = F.bornRoom('416p9');
  stripFaces(r.roomDir, ['BRAIN.md', 'CONTEXT.md', 'FEYNMAN.md']);
  fs.writeFileSync(path.join(r.roomDir, 'strategy', 'MINTO.md'), VAULT_MINTO('Strategy synthesizes 4 artifacts into a coherent argument for this section.', true), 'utf8');
  fs.writeFileSync(path.join(r.roomDir, 'team-execution', 'MINTO.md'), VAULT_MINTO('Status only. No amounts.', false), 'utf8');
  fs.writeFileSync(path.join(r.roomDir, 'legal-ip', 'MINTO.md'),
    '---\ngoverning_thought: Legal IP synthesizes 2 artifacts into a coherent argument for this section of the venture.\n---\n\n# Governing Thought\n\nx\n', 'utf8');
  let row = rowOf(render(r.roomDir).agents, 'The main conclusion');
  check(row === '| The main conclusion | none yet | none yet: no MINTO.md here holds a real conclusion. Say "no main conclusion yet". |', 'all placeholders: ' + row);
  fs.writeFileSync(path.join(r.roomDir, 'market-analysis', 'MINTO.md'), FILLED_MINTO, 'utf8');
  row = rowOf(render(r.roomDir).agents, 'The main conclusion');
  check(row === '| The main conclusion | room_artifact <nest>/MINTO.md | <nest>/MINTO.md in market-analysis |', 'one real nest: ' + row);
});

leg('P10 How to file: only a person answers a gate card', () => {
  const r = F.bornRoom('416p10');
  const { agents } = render(r.roomDir);
  check(agents.includes('- Only a person confirms a record. With tools, show the card with gate_render, then pass on the person\'s own answer with gate_answer. Never answer a gate card yourself.'),
    'F5 line missing');
  check(!agents.includes('on a gate card (gate_render, then gate_answer)'), 'old line present');
});

leg('P11 the ONTOLOGY.md date line is outside the fingerprint; a new day alone never rewrites the file', () => {
  const r = F.bornRoom('416p11');
  hub().writeHubFiles(r.roomDir);
  const inputs = hub().readHubInputs(r.roomDir);
  const today = hub().renderOntologyMd(inputs);
  check(/^Generated \d{4}-\d{2}-\d{2}\.$/m.test(today.block), 'no date line: ' + today.block.slice(0, 400));
  const other = hub().renderOntologyMd(Object.assign({}, inputs, { generatedOn: '2001-01-01' }));
  check(other.block.includes('Generated 2001-01-01.'), 'generatedOn not used');
  check(other.fingerprint === today.fingerprint, 'the date changes the fingerprint');
  const file = path.join(r.roomDir, 'ONTOLOGY.md');
  const aged = fs.readFileSync(file, 'utf8').replace(/^Generated \d{4}-\d{2}-\d{2}\.$/m, 'Generated 2001-01-01.');
  fs.writeFileSync(file, aged, 'utf8');
  const res = hub().writeHubFiles(r.roomDir);
  check(res.files.ontology.changed === false && res.files.ontology.hand_edit === false, 'rewritten: ' + JSON.stringify(res.files.ontology));
  check(fs.readFileSync(file, 'utf8') === aged, 'ONTOLOGY.md bytes changed');
});

leg('P12 undeclared types the product writes get a plain gloss; an unknown one says not explained', () => {
  const r = F.bornRoom('416p12');
  F.seedClaim(r.roomDir, 'claim:p12-a', 'fact');
  F.seedClaim(r.roomDir, 'claim:p12-b', 'fact');
  F.seedUndeclaredEdge(r.roomDir, 'claim:p12-a', 'claim:p12-b', 'HSI_CONNECTION');
  const lines = render(r.roomDir).ontology.split('\n');
  const hsi = lines.find((l) => l.startsWith('| HSI_CONNECTION |')) || '';
  // No writer accepts an unknown type (upsertEdge refuses it), so the unknown row is rendered from inputs.
  const inputs = hub().readHubInputs(r.roomDir);
  inputs.edgeTypes = inputs.edgeTypes.concat([{ type: 'ZZ_UNKNOWN_KIND', declared: false, gloss: null }]);
  const unk = hub().renderOntologyMd(inputs).block.split('\n').find((l) => l.startsWith('| ZZ_UNKNOWN_KIND |')) || '';
  check(/^\| HSI_CONNECTION \| undeclared \| [a-z].+\|$/.test(hsi) && !hsi.includes('no gloss yet'), 'HSI row: ' + hsi);
  check(unk === '| ZZ_UNKNOWN_KIND | undeclared | not explained; say so if you rely on it |', 'unknown row: ' + unk);
});

leg('P13 the room CLAUDE.md line says the hand block is the owner\'s; an old line is replaced on refresh', () => {
  const r = F.bornRoom('416p13');
  const OLD = '<!-- mos:hub:claude-md generated by MindrianOS. Claude Code reads this room\'s AGENTS.md through the line above. Write room notes in the AGENTS.md hand block. -->';
  const tmpl = fs.readFileSync(path.join(ROOT, 'templates', 'room-hub', 'CLAUDE.md.tmpl'), 'utf8');
  check(!tmpl.includes('Write room notes'), 'template still invites agents to write');
  check(tmpl.includes('hand block belongs to the owner'), 'template line: ' + tmpl);
  const file = path.join(r.roomDir, 'CLAUDE.md');
  fs.writeFileSync(file, '@AGENTS.md\n' + OLD + '\n\nOwner text kept.\n', 'utf8');
  hub().ensureRoomHub(r.roomDir, { trigger: 'open_room' });
  const after = fs.readFileSync(file, 'utf8');
  check(!after.includes('Write room notes') && after.endsWith('\n\nOwner text kept.\n'), 'after: ' + after);
  check(after === tmpl.replace(/\n$/, '') + '\n\nOwner text kept.\n', 'bytes: ' + JSON.stringify(after));
});

leg('P14 (round 3) the AGENTS.md block ends with the Owner\'s text heading and its rule; no Owner\'s routing heading', () => {
  const r = F.bornRoom('416p14');
  const { agents } = render(r.roomDir);
  const lines = agents.split('\n');
  const i = lines.indexOf("## Owner's text");
  check(i !== -1, 'heading missing');
  check(lines[i + 1] === "The owner's own text is below the end marker. It adds to this block. Where any part of it conflicts with How to file or Never, those two win.", 'rule line: ' + lines[i + 1]);
  check(lines[i + 2].startsWith('<!-- mos:hub:meta '), 'the rule is not the last body line');
  check(!agents.includes("## Owner's routing"), 'old heading present');
});

leg('P15 (round 3) What a word means routes to the owner text and room_search, and says not defined here', () => {
  const r = F.bornRoom('416p15');
  check(rowOf(render(r.roomDir).agents, 'What a word means') === '| What a word means | ONTOLOGY.md, sections 2 and 3, then the owner\'s text below. Not there? Use room_search: if a note explains it, quote the note, name the file and call it unconfirmed. Else say "not defined here". Do not guess. | same, but search the notes yourself |',
    'row: ' + rowOf(render(r.roomDir).agents, 'What a word means'));
});

leg('P16 (round 3) ONTOLOGY.md section 4 names the section 1 link types this room does not use yet, with glosses', () => {
  const r = F.bornRoom('416p16');
  F.seedClaim(r.roomDir, 'claim:p16-a', 'fact');
  F.seedClaim(r.roomDir, 'claim:p16-b', 'fact');
  F.seedEdge(r.roomDir, 'claim:p16-a', 'claim:p16-b', 'EVIDENCES', { relation: 'fixture' });
  const gloss = require(path.join(ROOT, 'lib', 'core', 'navigation', 'graph-export.cjs')).EDGE_GLOSS;
  const onto = render(r.roomDir).ontology;
  const sec = sectionLines(onto, '4.');
  const line = sec.find((l) => l.startsWith('Named in section 1, not used here yet: ')) || '';
  check(line.length > 0, 'line missing: ' + JSON.stringify(sec));
  check(line.includes('SUPPORTS (' + gloss.SUPPORTS.replace(/\.$/, '') + ')'), 'SUPPORTS gloss: ' + line);
  check(!/\bEVIDENCES \(/.test(line), 'a used type is listed: ' + line);
  const sec1 = sectionLines(onto, '1.').filter((l) => l.startsWith('| ') && !l.startsWith('| Kind'));
  const named = new Set();
  sec1.forEach((l) => { const c = l.split('|')[4] || ''; (c.match(/\b[A-Z][A-Z_]{2,}\b/g) || []).forEach((t) => named.add(t)); });
  named.forEach((t) => { if (t !== 'EVIDENCES' && !(onto.split('\n').some((l) => l.startsWith('| ' + t + ' |')))) check(line.includes(t + ' ('), t + ' missing from: ' + line); });
  const inputs = hub().readHubInputs(r.roomDir);
  inputs.edgeTypes = Array.from(named).map((t) => ({ type: t, declared: true, gloss: gloss[t] || null }));
  check(!hub().renderOntologyMd(inputs).block.includes('Named in section 1, not used here yet'), 'line kept when all are used');
});

console.log('test-416-hub-pointers: ' + passed + ' passed, ' + failed + ' failed');
process.exit(failed === 0 ? 0 : 1);
