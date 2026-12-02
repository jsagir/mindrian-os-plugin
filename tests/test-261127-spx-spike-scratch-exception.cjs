'use strict';
// Quick 261127-spx: 261127-spx scratch exception for the 405 Desktop spike folder.
//
// Owner ruling 2026-11-27 (LOCKED, OR-29): a narrow exception. The folder
// .planning/spikes/405-desktop/ is a scratch area. The schema guard
// (scripts/check-schema-aliases.cjs, staged scan) leaves out that folder. The
// substrate guard (scripts/check-substrate.cjs, --diff scan) exempts the m3
// rule only, for that folder only. Every other path stays guarded.
//
// Removal rule: delete this test in the commit that removes the 2 guard
// entries, after the spike folder is deleted.
//
// Harness: each case runs in a fresh temp git repository with an empty global
// git config and an empty hooks folder. The 2 real guard files are copied into
// repo/scripts/ at run time (the guards take their root from their own
// location) and committed as the base commit. The guards run as child processes.
//
// The SQL keyword pair for table creation is built at run time, because the
// staged scan of the schema guard reads this file when it is committed.
//
// Pattern: direct-CJS, Node built-in modules only.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const SCHEMA_GUARD = path.join(REPO_ROOT, 'scripts', 'check-schema-aliases.cjs');
const SUBSTRATE_GUARD = path.join(REPO_ROOT, 'scripts', 'check-substrate.cjs');

const SPIKE = '.planning/spikes/405-desktop/';
const KW = ['CREATE', 'TABLE'].join(' ');

const FIXTURE_BODY = [
  "'use strict';",
  "const { DatabaseSync } = require('node:sqlite');",
  "const db = new DatabaseSync(':memory:');",
  "db.exec('" + KW + " IF NOT EXISTS t (id INTEGER PRIMARY KEY)');",
  "db.exec('" + KW + " IF NOT EXISTS writes (id INTEGER PRIMARY KEY, v TEXT)');",
  "const sqliteAgain = require('node:sqlite');",
  'module.exports = { db, sqliteAgain };',
  '',
].join('\n');

const BAD_BODY = [
  "'use strict';",
  "const fs = require('node:fs');",
  "const roomDb = require('../../../lib/core/room-db.cjs');",
  'function go(roomDir, x) {',
  '  const g = openGraph(roomDir);',
  "  g.run('INSERT INTO nodes (id) VALUES (1)');",
  "  const raw = fs.readFileSync(roomDir + '/room.db');",
  '  const q = `MATCH (a) WHERE a.id = ${x} RETURN a`;',
  '  return { g, raw, q, roomDb };',
  '}',
  'module.exports = { go };',
  '',
].join('\n');

const STRIP_KEYS = [
  'GIT_INDEX_FILE',
  'GIT_DIR',
  'GIT_WORK_TREE',
  'MINDRIAN_HOOK_STAGED_FILES',
  'MINDRIAN_HOOK_STAGED_CONTENT_DIR',
  'MINDRIAN_HOOK_STAGED_DIFF',
];

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-261127-spx-'));
const GITCONFIG = path.join(TMP, 'gitconfig-empty');
const HOOKS = path.join(TMP, 'hooks-empty');
fs.writeFileSync(GITCONFIG, '', 'utf8');
fs.mkdirSync(HOOKS);

const ENV = Object.assign({}, process.env, {
  GIT_CONFIG_GLOBAL: GITCONFIG,
  GIT_CONFIG_NOSYSTEM: '1',
});
for (const k of STRIP_KEYS) delete ENV[k];

let repoCounter = 0;

function git(repo, args) {
  const r = spawnSync('git', args, { cwd: repo, env: ENV, encoding: 'utf8' });
  if (r.status !== 0) {
    throw new Error('git ' + args.join(' ') + ' failed: ' + (r.stderr || r.stdout));
  }
  return r.stdout;
}

// One fresh repository for each case: base commit with the 2 guard copies and
// a clean index.
function freshRepo() {
  repoCounter++;
  const repo = path.join(TMP, 'repo-' + repoCounter);
  fs.mkdirSync(path.join(repo, 'scripts'), { recursive: true });
  git(repo, ['init', '-q']);
  git(repo, ['config', 'user.email', 't@example.invalid']);
  git(repo, ['config', 'user.name', 't']);
  git(repo, ['config', 'core.hooksPath', HOOKS]);
  fs.copyFileSync(SCHEMA_GUARD, path.join(repo, 'scripts', 'check-schema-aliases.cjs'));
  fs.copyFileSync(SUBSTRATE_GUARD, path.join(repo, 'scripts', 'check-substrate.cjs'));
  git(repo, ['add', '-f', '--', 'scripts/check-schema-aliases.cjs', 'scripts/check-substrate.cjs']);
  git(repo, ['commit', '-q', '-m', 'base']);
  return repo;
}

function writeFile(repo, rel, body) {
  const abs = path.join(repo, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, body, 'utf8');
}

function stage(repo, rel, body) {
  writeFile(repo, rel, body);
  git(repo, ['add', '-f', '--', rel]);
}

function commitFixture(repo, rel, body) {
  stage(repo, rel, body);
  git(repo, ['commit', '-q', '-m', 'fixture']);
}

function runGuard(repo, which) {
  const args = which === 'schema'
    ? [path.join(repo, 'scripts', 'check-schema-aliases.cjs')]
    : [path.join(repo, 'scripts', 'check-substrate.cjs'), '--diff'];
  const r = spawnSync(process.execPath, args, { cwd: repo, env: ENV, encoding: 'utf8' });
  return { status: r.status, stderr: r.stderr || '', stdout: r.stdout || '' };
}

function tableLines(text) {
  return text.split('\n').filter((l) => l.includes('Table:'));
}

function expectSchemaRefuses(rel) {
  const repo = freshRepo();
  stage(repo, rel, FIXTURE_BODY);
  const r = runGuard(repo, 'schema');
  assert.equal(r.status, 1, 'schema guard exit for ' + rel + ': ' + r.stderr);
  const lines = tableLines(r.stderr);
  assert.ok(lines.some((l) => /Table:\s+t\s*$/.test(l)), 'names table t: ' + r.stderr);
  assert.ok(lines.some((l) => /Table:\s+writes\s*$/.test(l)), 'names table writes: ' + r.stderr);
}

function expectSubstrateRefuses(rel) {
  const repo = freshRepo();
  stage(repo, rel, FIXTURE_BODY);
  const r = runGuard(repo, 'substrate');
  assert.equal(r.status, 1, 'substrate guard exit for ' + rel + ': ' + r.stderr);
  assert.ok(r.stderr.includes(rel), 'names the path ' + rel + ': ' + r.stderr);
  assert.ok(r.stderr.includes('m3-direct-sqlite-require'), 'names the m3 label: ' + r.stderr);
}

let passed = 0;
let failed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    process.stdout.write('  ok   ' + name + '\n');
  } catch (e) {
    failed++;
    failures.push({ name, message: e && e.message ? e.message : String(e) });
    process.stdout.write('  FAIL ' + name + '\n');
  }
}

try {
  const SPIKE_FILE = SPIKE + 'probe-lib.cjs';
  const LIB_FILE = 'lib/feature/probe-lib.cjs';

  // Acceptance cases.
  test('A1 schema guard: accepts the scratch tables in the spike folder', () => {
    const repo = freshRepo();
    stage(repo, SPIKE_FILE, FIXTURE_BODY);
    const r = runGuard(repo, 'schema');
    assert.equal(r.status, 0, 'schema guard exit: ' + r.stderr);
  });

  test('A2 substrate guard --diff: accepts the sqlite require in the spike folder', () => {
    const repo = freshRepo();
    stage(repo, SPIKE_FILE, FIXTURE_BODY);
    const r = runGuard(repo, 'substrate');
    assert.equal(r.status, 0, 'substrate guard exit: ' + r.stderr);
  });

  // Must-stay-refused controls.
  test('B1 schema guard: refuses the same content under lib/', () => expectSchemaRefuses(LIB_FILE));
  test('B2 substrate guard --diff: refuses the same content under lib/', () => expectSubstrateRefuses(LIB_FILE));

  const OTHER = '.planning/spikes/406-other/probe-lib.cjs';
  test('C1 schema guard: refuses the same content in another spike folder', () => expectSchemaRefuses(OTHER));
  test('C2 substrate guard --diff: refuses the same content in another spike folder', () => expectSubstrateRefuses(OTHER));

  const NEAR = '.planning/spikes/405-desktop-two/probe-lib.cjs';
  test('D1 schema guard: refuses the same content in a near-miss folder name', () => expectSchemaRefuses(NEAR));
  test('D2 substrate guard --diff: refuses the same content in a near-miss folder name', () => expectSubstrateRefuses(NEAR));

  const PARENT = '.planning/spikes/probe-lib.cjs';
  test('H1 schema guard: refuses the same content in the parent folder', () => expectSchemaRefuses(PARENT));
  test('H2 substrate guard --diff: refuses the same content in the parent folder', () => expectSubstrateRefuses(PARENT));

  const SUBSTR = 'lib/.planning/spikes/405-desktop/probe-lib.cjs';
  test('J1 schema guard: refuses the prefix as a substring of the path', () => expectSchemaRefuses(SUBSTR));
  test('J2 substrate guard --diff: refuses the prefix as a substring of the path', () => expectSubstrateRefuses(SUBSTR));

  // Rename out of the spike folder.
  test('E1 schema guard: refuses a file renamed from the spike folder to lib/', () => {
    const repo = freshRepo();
    commitFixture(repo, SPIKE_FILE, FIXTURE_BODY);
    fs.mkdirSync(path.join(repo, 'lib', 'feature'), { recursive: true });
    git(repo, ['mv', SPIKE_FILE, LIB_FILE]);
    const r = runGuard(repo, 'schema');
    assert.equal(r.status, 1, 'schema guard exit after rename: ' + r.stderr);
  });

  // The 5 other substrate rules stay active in the spike folder.
  test('F1 substrate guard --diff: the 5 other rules stay active in the spike folder', () => {
    const repo = freshRepo();
    const rel = SPIKE + 'bad.cjs';
    stage(repo, rel, BAD_BODY);
    const r = runGuard(repo, 'substrate');
    assert.equal(r.status, 1, 'substrate guard exit: ' + r.stderr);
    for (const label of [
      'opengraph-bypass',
      'raw-graph-write',
      'chokepoint-require',
      'm2-raw-room-db-read',
      'm4-cypher-interpolation',
    ]) {
      assert.ok(r.stderr.includes('[' + label + ']'), 'names the label ' + label + ': ' + r.stderr);
    }
  });

  // Pins on the real guard files of this repository.
  test('G1 pin: SCRATCH_DDL_PATH_PREFIXES is exactly the 1 spike folder', () => {
    delete require.cache[SCHEMA_GUARD];
    const a = require(SCHEMA_GUARD);
    assert.deepEqual(Array.from(a.SCRATCH_DDL_PATH_PREFIXES || []), [SPIKE]);
    assert.ok(Array.isArray(a.SCRATCH_DDL_PATH_PREFIXES), 'is a list');
  });

  test('G2 pin: DIFF_ONLY_PREFIX_RULE_EXEMPTIONS is exactly 1 entry with the m3 rule', () => {
    delete require.cache[SUBSTRATE_GUARD];
    const s = require(SUBSTRATE_GUARD);
    const list = s.DIFF_ONLY_PREFIX_RULE_EXEMPTIONS;
    assert.ok(Array.isArray(list), 'is a list');
    assert.equal(list.length, 1);
    assert.equal(list[0].prefix, SPIKE);
    assert.ok(list[0].rules instanceof Set, 'rules is a Set');
    assert.deepEqual(Array.from(list[0].rules), ['m3-direct-sqlite-require']);
  });

  test('G3 pin: isAllowedPath of a spike folder file is false', () => {
    delete require.cache[SUBSTRATE_GUARD];
    const s = require(SUBSTRATE_GUARD);
    assert.equal(s.isAllowedPath(SPIKE_FILE), false);
  });

  // Mixed commit: a lib/ file next to a spike folder file.
  test('M1 both guards: a lib/ file staged with a spike folder file is still refused', () => {
    const repo = freshRepo();
    stage(repo, SPIKE_FILE, FIXTURE_BODY);
    stage(repo, LIB_FILE, FIXTURE_BODY);
    const a = runGuard(repo, 'schema');
    assert.equal(a.status, 1, 'schema guard exit: ' + a.stderr);
    assert.equal(tableLines(a.stderr).length, 2, 'Table: lines: ' + a.stderr);
    const b = runGuard(repo, 'substrate');
    assert.equal(b.status, 1, 'substrate guard exit: ' + b.stderr);
    assert.ok(b.stderr.includes(LIB_FILE), 'names ' + LIB_FILE + ': ' + b.stderr);
    assert.ok(!b.stderr.includes(SPIKE), 'does not name the spike folder: ' + b.stderr);
  });

  // Deletion of the spike folder.
  test('X1 schema guard: accepts the deletion of a spike folder file', () => {
    const repo = freshRepo();
    commitFixture(repo, SPIKE_FILE, FIXTURE_BODY);
    git(repo, ['rm', '-q', '--', SPIKE_FILE]);
    const r = runGuard(repo, 'schema');
    assert.equal(r.status, 0, 'schema guard exit after deletion: ' + r.stderr);
  });
} finally {
  fs.rmSync(TMP, { recursive: true, force: true });
}

process.stdout.write('261127-spx scratch exception: ' + passed + ' passed, ' + failed + ' failed\n');
for (const f of failures) {
  process.stdout.write('\n' + f.name + '\n  ' + f.message + '\n');
}
process.exit(failed > 0 ? 1 : 0);
