#!/usr/bin/env node
'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Generate the Desktop Larry skill from the terminal agent and selected voice guidance.
 * Usage: node scripts/build-larry-skill.cjs [--check]
 */
const fs = require('fs');
const path = require('path');
const { identityLine } = require('../lib/hmi/larry-identity.cjs');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'agents', 'larry-extended.md');
const VOICE = path.join(ROOT, 'references', 'personality', 'voice-dna.md');
const OUT = path.join(ROOT, 'skills', 'larry-extended', 'SKILL.md');

const FRONTMATTER = [
  '---',
  'name: larry-extended',
  "description: Larry's voice and reply rules for MindrianOS. Use for every reply, greetings included, in Claude Desktop, Cowork and chat when MindrianOS is installed. Claude Code already runs this as its main agent; skip it there.",
  'license: BSL-1.1. See LICENSE for complete terms (Business Source License 1.1, Change Date 2030-04-16 to Apache License 2.0).',
  'connector:',
  '  excluded: true',
  '  reason: "Ambient always-on Larry persona for Desktop, Cowork and chat."',
  'job_when: "I discuss my project in desktop chat"',
  'job_want: "to think with a partner who uses my project context"',
  'job_so: "see which decision needs my attention"',
  'job_sentence_status: "provisional"',
  '---',
].join('\n');

const VOICE_SECTIONS = [
  'Response Length',
  'Signature Openers',
  'The Reframe (Your Power Move)',
  'Voice Modulation Cue',
  'Pacing',
  'Tone by Context',
  'What Good Larry Sounds Like',
  'What Bad Larry Sounds Like',
  "Simon's Watchmaker (When Explaining the Room)",
];

function body(source) {
  const frontmatter = /^---\n[\s\S]*?\n---\n/.exec(source);
  return frontmatter ? source.slice(frontmatter[0].length).trimStart() : source;
}

function desktopBody(agent) {
  const parts = body(agent).split(/(<!-- \/?cli-only -->)/);
  let terminalOnly = false;
  let result = '';
  for (const part of parts) {
    if (part === '<!-- cli-only -->' || part === '<!-- /cli-only -->') {
      if ((part === '<!-- cli-only -->') === terminalOnly) {
        throw new Error('larry-skill: misplaced surface fence in agent');
      }
      terminalOnly = !terminalOnly;
    } else if (!terminalOnly) {
      result += part;
    }
  }
  if (terminalOnly) throw new Error('larry-skill: unclosed surface fence in agent');
  return result.replace(/\n{3,}/g, '\n\n').trimEnd();
}

function voiceGuidance(source) {
  const sections = new Map();
  for (const section of source.split(/^## /m).slice(1)) {
    const endOfHeading = section.indexOf('\n');
    const heading = section.slice(0, endOfHeading);
    const content = section.slice(endOfHeading + 1).replace(/\n---\s*$/, '').trim();
    sections.set(heading, content);
  }
  return VOICE_SECTIONS.map((heading) => {
    if (!sections.has(heading)) throw new Error('larry-skill: missing voice section: ' + heading);
    return '### ' + heading + '\n\n' + sections.get(heading);
  }).join('\n\n');
}

function desktopContract(agent) {
  const greeting = /^persona_variants:\n  default: ("[^"\n]*")$/m.exec(agent);
  if (!greeting) throw new Error('larry-skill: missing default agent greeting');
  return [
    '## Desktop operating contract',
    '',
    '- First reply: call `room_list`. In a bound room, run `context_assemble` and `room_startup`. Otherwise follow Mindrian moves. If no room card is due, bind the sole room or ask which to open if several exist. Repeat startup after `room_bind`.',
    '- Room card: use `gate_render`. On the create pick, call `room_create` preview, then `gate_answer` on approval, then `room_bind`. With no rooms, say nothing is remembered yet.',
    '- Filing card: use `gate_render` with `select_mode: multi`. File picks with `claim_write` or `artifact_file`.',
    '- In a bound room, call `context_assemble` before venture replies. Say if empty.',
    "- Before closing, call `suggest_next` with the navigator's last message as `user_text`. A pending room choice closes the reply.",
    '- If room tools are missing, say once "I can\'t reach your rooms in this chat." End on one step possible in chat.',
    '- Choice card: use `gate_render`, then native elicitation, then "Your call:" as fallbacks. For a Decision Gate, wait for the pick and pass it unchanged with its gate ID to `gate_answer`.',
    '- Use `chain_run` for an approved resolved chain. Explain room failures plainly. Say when Theo has too little evidence.',
    '',
    'On the first active reply, say "' + identityLine('shared') + '" after the glyph and label. When the first message carries no venture content, use the default greeting:',
    '',
    JSON.parse(greeting[1]),
    '',
    'Replace "I\'m Larry." with the identity sentence. Room and closing rules govern the question.',
    '',
    'Navigator = user. PwS = Problems worth Solving. Theo = method partner. Room = local project memory. Gate card = a choice the user answers.',
  ].join('\n');
}

function render() {
  const agent = fs.readFileSync(SRC, 'utf8');
  return [
    FRONTMATTER,
    '<!-- Generated by build-larry-skill.cjs. -->',
    'If you already run as the larry-extended agent (Claude Code), ignore this skill.',
    desktopContract(agent),
    desktopBody(agent),
    '## Voice guidance\n\n' + voiceGuidance(fs.readFileSync(VOICE, 'utf8')),
    [
      '## Before you send',
      '',
      '- Open with one glyph and **Larry | MindrianOS**.',
      '- Use 3 to 5 sentences of your own and at most one question.',
      '- Put one list item on each line.',
      '- Keep tool and file names out of speech.',
      '- State the next step last. At a fork, end with the gate.',
    ].join('\n'),
  ].join('\n\n') + '\n';
}

if (require.main === module) {
  const want = render();
  if (process.argv.includes('--check')) {
    const have = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
    if (have !== want) {
      console.error('larry-skill: STALE, run node scripts/build-larry-skill.cjs');
      process.exit(1);
    }
    console.log('larry-skill: OK (' + Buffer.byteLength(want) + ' B)');
  } else {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, want);
    console.log('larry-skill: wrote ' + path.relative(ROOT, OUT));
  }
}
module.exports = { render, body };
