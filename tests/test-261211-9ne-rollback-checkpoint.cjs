#!/usr/bin/env node
'use strict';

/**
 * tests/test-261211-9ne-rollback-checkpoint.cjs -- QUICK-261211-9ne Task 1.
 *
 * BSL 1.1. Copyright (c) Mindrian 2026.
 *
 * Hermetic temp-repo coverage for scripts/rollback-checkpoint (legs R1 to R14).
 * Every fixture is a disposable git repo built with fs.mkdtempSync. Each fixture
 * gets an empty global git config (GIT_CONFIG_GLOBAL) and no system config
 * (GIT_CONFIG_NOSYSTEM=1), so a developer config that signs commits or sets a
 * hooks path cannot change the result. The real MindrianOS-Plugin repo is never
 * written; R14 proves its HEAD and its rollback/* tags are unchanged.
 *
 * Run: node tests/test-261211-9ne-rollback-checkpoint.cjs
 * Exit 0 on pass, 1 on any failure.
 */

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..');
const SCRIPT = path.join(REPO_ROOT, 'scripts', 'rollback-checkpoint');

const LEDGER_HEADER =
  '# Rollback ledger\n' +
  '\n' +
  'One row per checkpoint. `scripts/rollback-checkpoint` writes the rows. Do not edit a row by hand. How it works: [README.md](README.md).\n' +
  '\n' +
  '| name | git tag | commit sha | date | phase | diffstat | rollback command |\n' +
  '|------|---------|------------|------|-------|----------|------------------|\n';

let passCount = 0;
let failCount = 0;
function record(name, fn) {
  try {
    fn();
    process.stdout.write('  ok  ' + name + '\n');
    passCount += 1;
  } catch (err) {
    process.stdout.write('  FAIL  ' + name + '\n');
    process.stdout.write('        ' + (err && err.stack ? err.stack : err) + '\n');
    failCount += 1;
  }
}

function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error((msg || 'assertion failed') + ' -- expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
  }
}

function assertTrue(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}

// ---------------------------------------------------------------------------
// Hermetic fixture helpers
// ---------------------------------------------------------------------------
const tempDirs = [];

function baseEnv(cfgFile) {
  const env = Object.assign({}, process.env);
  // A git hook or a parent git process can leak these; a fixture must not see them.
  for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_PREFIX', 'GIT_COMMON_DIR']) {
    delete env[k];
  }
  env.GIT_CONFIG_GLOBAL = cfgFile;
  env.GIT_CONFIG_NOSYSTEM = '1';
  env.GIT_TERMINAL_PROMPT = '0';
  return env;
}

function makeFixture(seedA) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-9ne-rollback-'));
  tempDirs.push(tmp);
  const cfgFile = path.join(tmp, 'empty-gitconfig');
  fs.writeFileSync(cfgFile, '');
  const dir = path.join(tmp, 'repo');
  fs.mkdirSync(dir);
  const fx = { dir, env: baseEnv(cfgFile) };
  git(fx, ['init', '-q', '-b', 'main']);
  git(fx, ['config', 'user.name', 'fixture']);
  git(fx, ['config', 'user.email', 'fixture@example.invalid']);
  fs.writeFileSync(path.join(dir, 'a.txt'), seedA);
  git(fx, ['add', 'a.txt']);
  git(fx, ['commit', '-q', '-m', 'seed']);
  return fx;
}

function git(fx, args) {
  const r = spawnSync('git', args, { cwd: fx.dir, env: fx.env, encoding: 'utf8' });
  if (r.status !== 0) {
    throw new Error('git ' + args.join(' ') + ' failed (' + r.status + '): ' + r.stderr);
  }
  return r.stdout.replace(/\n$/, '');
}

function gitOk(fx, args) {
  const r = spawnSync('git', args, { cwd: fx.dir, env: fx.env, encoding: 'utf8' });
  return r.status === 0;
}

function run(fx, args) {
  const r = spawnSync('bash', [SCRIPT].concat(args), { cwd: fx.dir, env: fx.env, encoding: 'utf8' });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}

function commitFile(fx, rel, content, msg) {
  const p = path.join(fx.dir, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
  git(fx, ['add', rel]);
  git(fx, ['commit', '-q', '-m', msg]);
  return git(fx, ['rev-parse', 'HEAD']);
}

function head(fx) { return git(fx, ['rev-parse', 'HEAD']); }
function short12(fx, ref) { return git(fx, ['rev-parse', '--short=12', ref]); }
function tagsList(fx) { return git(fx, ['tag', '-l', 'rollback/*']); }
function changedPaths(fx, sha) {
  const out = git(fx, ['diff-tree', '--no-commit-id', '--name-only', '-r', sha]);
  return out ? out.split('\n') : [];
}
function readFile(fx, rel) { return fs.readFileSync(path.join(fx.dir, rel), 'utf8'); }
function exists(fx, rel) { return fs.existsSync(path.join(fx.dir, rel)); }
function snapshot(fx) {
  return {
    head: head(fx),
    status: git(fx, ['status', '--porcelain']),
    refs: git(fx, ['for-each-ref']),
    a: readFile(fx, 'a.txt'),
  };
}

// Real repo state for R14.
function realRepoState() {
  const opts = { cwd: REPO_ROOT, encoding: 'utf8' };
  const h = spawnSync('git', ['rev-parse', 'HEAD'], opts).stdout.trim();
  const t = spawnSync('git', ['tag', '-l', 'rollback/*'], opts).stdout.trim();
  return h + '\n' + t;
}
const REAL_BEFORE = realRepoState();

const SEED_A = 'line one\nline two\n';

try {
  // -------------------------------------------------------------------------
  // Main fixture: R1 to R10
  // -------------------------------------------------------------------------
  const fx = makeFixture(SEED_A);
  const seed = head(fx);
  const ctx = {};

  record('R1 mark creates the start tag and one ledger commit', () => {
    const r = run(fx, ['mark', 'demo', 'phase one']);
    assertEqual(r.status, 0, 'mark exit (stderr: ' + r.stderr + ')');
    assertEqual(git(fx, ['cat-file', '-t', 'rollback/demo-start']), 'tag', 'start tag is annotated');
    assertEqual(git(fx, ['rev-parse', 'rollback/demo-start^{commit}']), seed, 'start tag points at seed');
    const ledger = readFile(fx, 'docs/rollback/LEDGER.md');
    assertTrue(ledger.startsWith(LEDGER_HEADER), 'ledger starts with the exact header');
    const rows = ledger.split('\n').filter((l) => l.startsWith('| demo |'));
    assertEqual(rows.length, 1, 'one demo row');
    assertTrue(rows[0].includes('| open |'), 'row is open: ' + rows[0]);
    assertTrue(rows[0].includes('| phase one |'), 'row holds phase: ' + rows[0]);
    assertTrue(rows[0].includes(short12(fx, seed)), 'row holds start12');
    assertEqual(git(fx, ['rev-parse', 'HEAD~1']), seed, 'HEAD moved by one commit');
    assertEqual(changedPaths(fx, 'HEAD').join(','), 'docs/rollback/LEDGER.md', 'mark commit touches only the ledger');
    const body = git(fx, ['tag', '-l', '--format=%(contents)', 'rollback/demo-start']);
    assertTrue(body.includes('rollback checkpoint demo start'), 'tag subject');
    assertTrue(body.includes('phase: phase one'), 'tag phase line');
    ctx.markCommit = head(fx);
  });

  record('R2 mark refusals change nothing', () => {
    const h0 = head(fx);
    const t0 = tagsList(fx);
    let r = run(fx, ['mark', 'demo']);
    assertEqual(r.status, 1, 'duplicate mark exit');
    assertTrue(/exists/.test(r.stderr), 'duplicate mark says exists: ' + r.stderr);
    assertTrue(/^refused: /m.test(r.stderr), 'refusal line starts with refused: ');
    r = run(fx, ['mark', 'Bad Name']);
    assertTrue(r.status === 1 || r.status === 2, 'bad name exit 1 or 2, got ' + r.status);
    r = run(fx, ['mark', 'demo2', 'a|b']);
    assertEqual(r.status, 1, 'phase with a pipe exit');
    r = run(fx, ['mark', 'demo3', 'ok', '--note', 'line\nbreak']);
    assertEqual(r.status, 1, 'note with a newline exit');
    r = run(fx, ['close', 'nope']);
    assertEqual(r.status, 1, 'close of a missing checkpoint exit');
    assertTrue(/not found/.test(r.stderr), 'missing checkpoint says not found: ' + r.stderr);
    r = run(fx, []);
    assertEqual(r.status, 2, 'no arguments is a usage error');
    r = run(fx, ['frobnicate']);
    assertEqual(r.status, 2, 'unknown subcommand is a usage error');
    r = run(fx, ['mark']);
    assertEqual(r.status, 2, 'missing name is a usage error');
    assertEqual(head(fx), h0, 'HEAD unchanged');
    assertEqual(tagsList(fx), t0, 'tags unchanged');
  });

  record('R3 work commits (a.txt edit, b.txt add, .planning only)', () => {
    ctx.aCommit = commitFile(fx, 'a.txt', 'line one changed\nline two\n', 'work: edit a');
    ctx.bCommit = commitFile(fx, 'b.txt', 'bee\n', 'work: add b');
    ctx.pCommit = commitFile(fx, '.planning/notes.md', 'notes\n', 'plan: notes');
    assertEqual(head(fx), ctx.pCommit, 'HEAD at the .planning commit');
  });

  record('R4 close tags the end, writes the patch and rewrites the row', () => {
    const preClose = head(fx);
    const r = run(fx, ['close', 'demo']);
    assertEqual(r.status, 0, 'close exit (stderr: ' + r.stderr + ')');
    assertEqual(git(fx, ['cat-file', '-t', 'rollback/demo-end']), 'tag', 'end tag is annotated');
    assertEqual(git(fx, ['rev-parse', 'rollback/demo-end^{commit}']), preClose, 'end tag at the pre-close HEAD');
    assertTrue(exists(fx, 'docs/rollback/patches/demo.patch'), 'patch exists');
    const patch = readFile(fx, 'docs/rollback/patches/demo.patch');
    assertTrue(patch.includes('a.txt') && patch.includes('b.txt'), 'patch names a.txt and b.txt');
    assertTrue(!patch.includes('LEDGER.md') && !patch.includes('.planning'), 'patch leaves out the ledger and .planning');
    const start12 = short12(fx, 'rollback/demo-start^{commit}');
    const end12 = short12(fx, 'rollback/demo-end^{commit}');
    const stat = git(fx, ['diff', '--shortstat', 'rollback/demo-start', 'rollback/demo-end', '--', '.', ':(exclude)docs/rollback', ':(exclude).planning']).trim();
    const ledger = readFile(fx, 'docs/rollback/LEDGER.md');
    const rows = ledger.split('\n').filter((l) => l.startsWith('| demo |'));
    assertEqual(rows.length, 1, 'still one demo row');
    assertTrue(rows[0].includes(start12 + '..' + end12), 'row holds start12..end12: ' + rows[0]);
    assertTrue(rows[0].includes('`rollback/demo-start`..`rollback/demo-end`'), 'row holds the tag range');
    assertTrue(rows[0].includes('| ' + stat + ' |'), 'row holds the shortstat ' + stat + ': ' + rows[0]);
    assertTrue(rows[0].includes('| phase one |'), 'row keeps the phase');
    const paths = changedPaths(fx, 'HEAD');
    assertTrue(paths.length > 0 && paths.every((p) => p.startsWith('docs/rollback/')), 'close commit touches only docs/rollback: ' + paths);
    ctx.closeCommit = head(fx);
  });

  record('R5 list shows demo closed with start12 and end12', () => {
    const r = run(fx, ['list']);
    assertEqual(r.status, 0, 'list exit');
    const start12 = short12(fx, 'rollback/demo-start^{commit}');
    const end12 = short12(fx, 'rollback/demo-end^{commit}');
    const re = new RegExp('^demo\\s+closed\\s+' + start12 + '\\s+' + end12 + '\\s', 'm');
    assertTrue(re.test(r.stdout), 'list line: ' + r.stdout);
    assertTrue(/^name\s+state\s+start\s+end\s+date\s+phase/m.test(r.stdout), 'list header');
  });

  record('R6 diff prints the range and the stat', () => {
    const r = run(fx, ['diff', 'demo']);
    assertEqual(r.status, 0, 'diff exit');
    assertEqual(r.stdout.split('\n')[0], 'range: rollback/demo-start..rollback/demo-end', 'first line');
    assertTrue(r.stdout.includes('a.txt') && r.stdout.includes('b.txt'), 'diff names a.txt and b.txt');
    assertTrue(!r.stdout.includes('LEDGER.md'), 'diff leaves out the ledger');
  });

  record('R7 rollback dry run lists the plan and changes nothing', () => {
    const before = snapshot(fx);
    const r = run(fx, ['rollback', 'demo']);
    assertEqual(r.status, 0, 'dry run exit (stderr: ' + r.stderr + ')');
    const out = r.stdout;
    const lines = out.replace(/\n$/, '').split('\n');
    assertTrue(lines.includes('checkpoint: demo (closed)'), 'checkpoint line');
    const wi = lines.indexOf('would revert (newest first):');
    const si = lines.indexOf('skipped (record only):');
    assertTrue(wi >= 0 && si > wi, 'sections present: ' + out);
    const would = lines.slice(wi + 1, si);
    const b12 = short12(fx, ctx.bCommit);
    const a12 = short12(fx, ctx.aCommit);
    assertEqual(would.length, 2, 'two commits to revert: ' + would);
    assertTrue(would[0].startsWith('  ' + b12), 'b commit first (newest)');
    assertTrue(would[1].startsWith('  ' + a12), 'a commit second');
    const skipped = lines.slice(si + 1).filter((l) => l.startsWith('  '));
    const sk = skipped.join('\n');
    assertTrue(sk.includes(short12(fx, ctx.markCommit)), 'mark commit skipped');
    assertTrue(sk.includes(short12(fx, ctx.pCommit)), '.planning commit skipped');
    assertTrue(out.includes('command: git revert --no-edit ' + b12 + ' ' + a12), 'command line');
    assertTrue(lines[lines.length - 1].startsWith('dry run: nothing changed'), 'last line: ' + lines[lines.length - 1]);
    const after = snapshot(fx);
    assertEqual(JSON.stringify(after), JSON.stringify(before), 'nothing changed');
  });

  record('R8 apply refuses a dirty tree, a detached HEAD and an operation in progress', () => {
    const h0 = head(fx);
    fs.writeFileSync(path.join(fx.dir, 'a.txt'), 'dirty\n');
    let r = run(fx, ['rollback', 'demo', '--apply']);
    assertEqual(r.status, 1, 'dirty exit');
    assertTrue(/dirty/.test(r.stderr), 'says dirty: ' + r.stderr);
    assertEqual(head(fx), h0, 'HEAD unchanged');
    git(fx, ['checkout', '--', 'a.txt']);
    git(fx, ['checkout', '-q', '--detach', 'HEAD']);
    r = run(fx, ['rollback', 'demo', '--apply']);
    assertEqual(r.status, 1, 'detached exit');
    assertTrue(/detached/.test(r.stderr), 'says detached: ' + r.stderr);
    git(fx, ['checkout', '-q', 'main']);
    const mergeHead = path.join(fx.dir, '.git', 'MERGE_HEAD');
    fs.writeFileSync(mergeHead, h0 + '\n');
    r = run(fx, ['rollback', 'demo', '--apply']);
    fs.unlinkSync(mergeHead);
    assertEqual(r.status, 1, 'operation in progress exit');
    assertTrue(/in progress/.test(r.stderr), 'says in progress: ' + r.stderr);
    assertEqual(head(fx), h0, 'HEAD unchanged after all refusals');
    assertEqual(git(fx, ['status', '--porcelain']), '', 'tree clean');
  });

  record('R9 apply reverts the work commits and keeps the record', () => {
    const pre = head(fx);
    const r = run(fx, ['rollback', 'demo', '--apply']);
    assertEqual(r.status, 0, 'apply exit (stderr: ' + r.stderr + ')');
    assertEqual(readFile(fx, 'a.txt'), SEED_A, 'a.txt back to seed');
    assertTrue(!exists(fx, 'b.txt'), 'b.txt removed');
    assertTrue(exists(fx, '.planning/notes.md'), '.planning/notes.md kept');
    assertTrue(readFile(fx, 'docs/rollback/LEDGER.md').includes('| demo |'), 'ledger row kept');
    assertTrue(gitOk(fx, ['merge-base', '--is-ancestor', ctx.aCommit, 'HEAD']), 'a commit still in history');
    assertTrue(gitOk(fx, ['merge-base', '--is-ancestor', ctx.bCommit, 'HEAD']), 'b commit still in history');
    const newCommits = git(fx, ['rev-list', pre + '..HEAD']).split('\n').filter(Boolean);
    assertEqual(newCommits.length, 2, 'two new commits');
    for (const c of newCommits) {
      const subj = git(fx, ['log', '-1', '--format=%s', c]);
      assertTrue(subj.startsWith('Revert'), 'subject starts with Revert: ' + subj);
      assertTrue(changedPaths(fx, c).every((p) => !p.startsWith('docs/rollback/')), 'no docs/rollback path in a revert');
    }
    assertEqual(git(fx, ['cat-file', '-t', 'rollback/demo-reverted']), 'tag', 'reverted tag exists');
    assertEqual(git(fx, ['symbolic-ref', '--short', 'HEAD']), 'main', 'still on main');
    assertEqual(git(fx, ['status', '--porcelain']), '', 'tree clean');
    assertTrue(/reverted 2 commits on main; HEAD is now [0-9a-f]{12}; tag rollback\/demo-reverted created; nothing was pushed\./.test(r.stdout), 'apply ok line: ' + r.stdout);
    const list = run(fx, ['list']);
    assertTrue(/^demo\s+reverted\s/m.test(list.stdout), 'list shows reverted');
  });

  record('R10 a second rollback is refused with already', () => {
    const h0 = head(fx);
    let r = run(fx, ['rollback', 'demo']);
    assertEqual(r.status, 1, 'second dry run exit');
    assertTrue(/already/.test(r.stderr), 'says already: ' + r.stderr);
    r = run(fx, ['rollback', 'demo', '--apply']);
    assertEqual(r.status, 1, 'second apply exit');
    assertTrue(/already/.test(r.stderr), 'says already: ' + r.stderr);
    assertEqual(head(fx), h0, 'HEAD unchanged');
  });

  // -------------------------------------------------------------------------
  // R11 conflict
  // -------------------------------------------------------------------------
  record('R11 a conflict aborts the whole rollback and leaves HEAD unchanged', () => {
    const f = makeFixture('one\n');
    assertEqual(run(f, ['mark', 'c1']).status, 0, 'mark c1');
    commitFile(f, 'a.txt', 'two\n', 'work: two');
    commitFile(f, 'z.txt', 'zed\n', 'work: z');
    assertEqual(run(f, ['close', 'c1']).status, 0, 'close c1');
    commitFile(f, 'a.txt', 'three\n', 'work: three');
    const pre = head(f);
    const r = run(f, ['rollback', 'c1', '--apply']);
    assertEqual(r.status, 1, 'conflict exit');
    assertTrue(/conflict/.test(r.stderr), 'says conflict: ' + r.stderr);
    assertTrue(/aborted/.test(r.stderr), 'says aborted');
    assertTrue(/HEAD unchanged/.test(r.stderr), 'says HEAD unchanged');
    assertEqual(head(f), pre, 'HEAD equals the pre-apply HEAD');
    assertEqual(git(f, ['status', '--porcelain']), '', 'tree clean');
    assertTrue(!exists(f, '.git/REVERT_HEAD'), 'no REVERT_HEAD');
    assertTrue(!exists(f, '.git/sequencer'), 'no sequencer folder');
    assertTrue(exists(f, 'z.txt'), 'z.txt still present (the first revert in the sequence was undone too)');
    assertTrue(!gitOk(f, ['rev-parse', '-q', '--verify', 'refs/tags/rollback/c1-reverted']), 'no reverted tag');
  });

  // -------------------------------------------------------------------------
  // R12 open checkpoint
  // -------------------------------------------------------------------------
  record('R12 an open checkpoint diffs and rolls back against HEAD', () => {
    const f = makeFixture('one\n');
    assertEqual(run(f, ['mark', 'o1', 'open phase', '--note', 'a note']).status, 0, 'mark o1');
    const xCommit = commitFile(f, 'x.txt', 'ex\n', 'work: x');
    let r = run(f, ['diff', 'o1']);
    assertEqual(r.status, 0, 'diff exit');
    assertEqual(r.stdout.split('\n')[0], 'range: rollback/o1-start..HEAD', 'open range line');
    r = run(f, ['list']);
    const start12 = short12(f, 'rollback/o1-start^{commit}');
    assertTrue(new RegExp('^o1\\s+open\\s+' + start12 + '\\s+-\\s', 'm').test(r.stdout), 'list open line: ' + r.stdout);
    assertTrue(/^  note: a note$/m.test(r.stdout), 'note line');
    r = run(f, ['rollback', 'o1']);
    assertEqual(r.status, 0, 'dry run exit');
    assertTrue(r.stdout.includes('checkpoint: o1 (open)'), 'open checkpoint line');
    assertTrue(r.stdout.includes('range: ' + start12 + '..HEAD'), 'range to HEAD');
    assertTrue(r.stdout.includes('  ' + short12(f, xCommit) + ' work: x'), 'x commit listed');
    r = run(f, ['rollback', 'o1', '--apply']);
    assertEqual(r.status, 0, 'apply exit (stderr: ' + r.stderr + ')');
    assertTrue(!exists(f, 'x.txt'), 'x.txt removed');
  });

  // -------------------------------------------------------------------------
  // R13 merge commit in range
  // -------------------------------------------------------------------------
  record('R13 a merge commit in the range is refused', () => {
    const f = makeFixture('one\n');
    assertEqual(run(f, ['mark', 'm1']).status, 0, 'mark m1');
    git(f, ['checkout', '-q', '-b', 'side']);
    commitFile(f, 's.txt', 'side\n', 'side work');
    git(f, ['checkout', '-q', 'main']);
    commitFile(f, 'm.txt', 'main\n', 'main work');
    git(f, ['merge', '-q', '--no-ff', '-m', 'merge side', 'side']);
    const pre = head(f);
    let r = run(f, ['rollback', 'm1']);
    assertEqual(r.status, 1, 'dry run merge exit');
    assertTrue(/merge/.test(r.stderr), 'says merge: ' + r.stderr);
    r = run(f, ['rollback', 'm1', '--apply']);
    assertEqual(r.status, 1, 'apply merge exit');
    assertEqual(head(f), pre, 'HEAD unchanged');
  });

  // -------------------------------------------------------------------------
  // R14 static guards and real repo untouched
  // -------------------------------------------------------------------------
  record('R14 bash -n, no push, no hard reset, real repo untouched', () => {
    const n = spawnSync('bash', ['-n', SCRIPT], { encoding: 'utf8' });
    assertEqual(n.status, 0, 'bash -n: ' + n.stderr);
    const src = fs.readFileSync(SCRIPT, 'utf8').split('\n').filter((l) => !/^\s*#/.test(l));
    for (const l of src) {
      assertTrue(!/git\s+push/.test(l), 'no git push: ' + l);
      assertTrue(!/reset\s+--hard/.test(l), 'no reset --hard: ' + l);
    }
    assertEqual(realRepoState(), REAL_BEFORE, 'real repo HEAD and rollback tags unchanged');
  });
} finally {
  for (const d of tempDirs) {
    try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) { /* best effort */ }
  }
}

process.stdout.write('PASSED=' + passCount + ' FAILED=' + failCount + '\n');
process.exit(failCount === 0 ? 0 : 1);
