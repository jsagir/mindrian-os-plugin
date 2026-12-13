'use strict';
/*
 * Desktop copy: a command and a skill that share a name must not carry tool grants (claude.ai validator, 2026-12-13:
 * "Skill name 'skill' appears in both 'skills/skill' and 'commands' ... remove the grant declarations from both
 * copies"). stripDuplicateNameGrants removes allowed-tools / disallowed-tools from both copies of each shared name;
 * checkPayload refuses a shared name that still carries a grant. Commands without a skill twin keep their grants.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const B = require(path.join(__dirname, '..', 'scripts', 'release-lib', 'build-desktop-artifact.cjs'));

let pass = 0, fail = 0;
function t(name, fn) { try { fn(); pass++; console.log('ok   ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + e.message); } }

function fixture() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'desk-dup-'));
  fs.mkdirSync(path.join(d, 'commands'));
  fs.mkdirSync(path.join(d, 'skills', 'twin'), { recursive: true });
  fs.mkdirSync(path.join(d, 'skills', 'solo-skill'), { recursive: true });
  fs.mkdirSync(path.join(d, '.claude-plugin'));
  fs.writeFileSync(path.join(d, '.claude-plugin', 'plugin.json'), '{"name":"mos","version":"9.9.9"}');
  fs.writeFileSync(path.join(d, 'commands', 'twin.md'), '---\nname: twin\ndescription: d\nallowed-tools:\n  - Read\n  - Bash\nbody_shape: E\n---\nbody allowed-tools: stays\n');
  fs.writeFileSync(path.join(d, 'skills', 'twin', 'SKILL.md'), '---\nname: twin\ndisallowed-tools: Write\ndescription: d\n---\nskill body\n');
  fs.writeFileSync(path.join(d, 'commands', 'lonely.md'), '---\nname: lonely\nallowed-tools: Read\n---\nx\n');
  fs.writeFileSync(path.join(d, 'skills', 'solo-skill', 'SKILL.md'), '---\nname: solo-skill\nallowed-tools: Read\n---\ny\n');
  return d;
}
const codes = (d) => B.checkPayload(d, { version: '9.9.9' }).map((v) => v.code);

t('checkPayload refuses a shared name that carries a grant', () => {
  const d = fixture();
  assert.ok(codes(d).includes('duplicate-name-grant'));
});
t('stripDuplicateNameGrants removes grants from both copies and only those', () => {
  const d = fixture();
  const stripped = B.stripDuplicateNameGrants(d);
  assert.deepEqual(stripped, ['twin']);
  const cmd = fs.readFileSync(path.join(d, 'commands', 'twin.md'), 'utf8');
  const sk = fs.readFileSync(path.join(d, 'skills', 'twin', 'SKILL.md'), 'utf8');
  assert.equal(cmd, '---\nname: twin\ndescription: d\nbody_shape: E\n---\nbody allowed-tools: stays\n');
  assert.equal(sk, '---\nname: twin\ndescription: d\n---\nskill body\n');
  assert.match(fs.readFileSync(path.join(d, 'commands', 'lonely.md'), 'utf8'), /allowed-tools: Read/);
  assert.match(fs.readFileSync(path.join(d, 'skills', 'solo-skill', 'SKILL.md'), 'utf8'), /allowed-tools: Read/);
  assert.ok(!codes(d).includes('duplicate-name-grant'));
});
t('the real repo has shared names with grants (the source of the validator error)', () => {
  const root = path.join(__dirname, '..');
  assert.ok(B.sharedNameGrantList(root).length > 0);
});
console.log('test-desktop-duplicate-grants: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
