#!/usr/bin/env node
'use strict';

/*
 * tests/test-release-website-sync-branch.cjs -- quick 261215-w5s.
 *
 * Pins the Step 9.6b fix (scripts/release-lib/website-sync.sh). At the beta.111
 * cut the website checkout sat on branch book-site: the bump commit landed on
 * book-site, `git push origin main` printed "Everything up-to-date", and the
 * step reported success. Releases 105 to 111 never reached origin/main.
 *
 * Arms (each on a scratch repo pair under os.tmpdir(): a bare "origin" and a
 * clone with a website/ subfolder, like ~/dev/mindrian-website):
 *   1. The verifier rejects a commit that is only on book-site (the old bug).
 *   2. mos_website_sync from a book-site checkout with dirty files puts the
 *      bump on origin/main and leaves the checkout (branch, files) untouched.
 *   3. A second run at the same version is a no-op and still passes.
 *   4. Dry run changes nothing on origin.
 *   5. A push that cannot land (origin rejects updates to main) returns 1
 *      with a red line, never a silent success.
 *   6. release.sh sources the library and calls it in Step 9.6b; the old
 *      in-checkout `git push origin main` call is gone.
 *   7. (quick 261215-x0l) mos_website_live_line_note says the step does not
 *      deploy mindrian-os.com and prints the manual book-site path and commands.
 *   8. (quick 261215-x0l) release.sh never prints "auto-deploy triggered", has no
 *      live-poll loop in Step 9.6b, and calls the note on the real and dry paths.
 *
 * No network. House rule: hyphens only, no em-dashes.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const LIB = path.join(REPO_ROOT, 'scripts', 'release-lib', 'website-sync.sh');
const RELEASE = path.join(REPO_ROOT, 'scripts', 'release.sh');

let PASS = 0;
let FAIL = 0;
function check(name, cond, detail) {
  if (cond) { PASS++; console.log('  PASS: ' + name); }
  else { FAIL++; console.log('  FAIL: ' + name + (detail ? ' -- ' + detail : '')); }
}

const GIT_ENV = Object.assign({}, process.env, {
  GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid',
  GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid',
  GIT_CONFIG_NOSYSTEM: '1', GIT_TERMINAL_PROMPT: '0',
});
function git(cwd, args) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV });
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ' failed: ' + r.stderr);
  return r.stdout.trim();
}
function lib(fn, args) {
  const script = '. "$1"; shift; ' + fn + ' "$@"';
  return spawnSync('bash', ['-c', script, 'x', LIB].concat(args), { encoding: 'utf8', env: GIT_ENV });
}
function versionAt(bare, ref) {
  return git(bare, ['show', ref + ':website/src/lib/version.ts']);
}

function makePair() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mos-ws-sync-'));
  const bare = path.join(root, 'origin.git');
  const work = path.join(root, 'site');
  git(root, ['init', '--quiet', '--bare', '-b', 'main', bare]);
  git(root, ['clone', '--quiet', bare, work]);
  git(work, ['checkout', '--quiet', '-B', 'main']);
  fs.mkdirSync(path.join(work, 'website', 'src', 'lib'), { recursive: true });
  fs.writeFileSync(path.join(work, 'website', 'src', 'lib', 'version.ts'),
    '// header\nexport const FALLBACK_VERSION = "v2.0.0-beta.104";\n');
  git(work, ['add', '.']);
  git(work, ['commit', '--quiet', '-m', 'init']);
  git(work, ['push', '--quiet', 'origin', 'main']);
  // The beta.111 state: the checkout is on book-site, with its own commit and dirty files.
  git(work, ['checkout', '--quiet', '-b', 'book-site']);
  fs.writeFileSync(path.join(work, 'book.md'), 'book\n');
  git(work, ['add', 'book.md']);
  git(work, ['commit', '--quiet', '-m', 'book work']);
  fs.writeFileSync(path.join(work, 'dirty.txt'), 'owner work in progress\n');
  return { root, bare, work, websiteDir: path.join(work, 'website') };
}

try {
  // Arm 1: the old failure mode is caught by the verifier.
  {
    const p = makePair();
    const vt = path.join(p.websiteDir, 'src', 'lib', 'version.ts');
    fs.writeFileSync(vt, '// header\nexport const FALLBACK_VERSION = "v2.0.0-beta.111";\n');
    git(p.work, ['add', 'website/src/lib/version.ts']);
    git(p.work, ['commit', '--quiet', '-m', 'old-style bump on book-site']);
    const push = spawnSync('git', ['push', 'origin', 'main'], { cwd: p.work, encoding: 'utf8', env: GIT_ENV });
    const sha = git(p.work, ['rev-parse', 'HEAD']);
    check('arm 1: old-style push from book-site exits 0 (the silent success)', push.status === 0, push.stderr);
    const r = lib('mos_website_commit_on_origin_main', [p.work, sha]);
    check('arm 1: verifier rejects a commit that is only on book-site', r.status === 1, 'status ' + r.status);
    fs.rmSync(p.root, { recursive: true, force: true });
  }

  // Arms 2-4: the fixed sync from a book-site checkout.
  {
    const p = makePair();
    const headBefore = git(p.work, ['rev-parse', 'HEAD']);

    const dry = lib('mos_website_sync', [p.websiteDir, '2.0.0-beta.112', '1']);
    check('arm 4: dry run exits 0', dry.status === 0, dry.stdout + dry.stderr);
    check('arm 4: dry run leaves origin/main unchanged',
      /beta\.104/.test(versionAt(p.bare, 'main')));
    check('arm 4: dry run warns that the checkout is not on main', /book-site/.test(dry.stdout));

    const r = lib('mos_website_sync', [p.websiteDir, '2.0.0-beta.112', '0']);
    check('arm 2: sync exits 0', r.status === 0, r.stdout + r.stderr);
    check('arm 2: origin/main carries FALLBACK_VERSION v2.0.0-beta.112',
      /FALLBACK_VERSION = "v2\.0\.0-beta\.112"/.test(versionAt(p.bare, 'main')));
    check('arm 2: output reports the commit verified on origin/main', /verified: .* is on origin\/main/.test(r.stdout), r.stdout);
    check('arm 2: checkout stays on book-site', git(p.work, ['rev-parse', '--abbrev-ref', 'HEAD']) === 'book-site');
    check('arm 2: checkout HEAD did not move', git(p.work, ['rev-parse', 'HEAD']) === headBefore);
    check('arm 2: owner dirty file untouched',
      fs.readFileSync(path.join(p.work, 'dirty.txt'), 'utf8') === 'owner work in progress\n');
    check('arm 2: book-site file did not reach origin/main',
      spawnSync('git', ['cat-file', '-e', 'main:book.md'], { cwd: p.bare, env: GIT_ENV }).status !== 0);
    check('arm 2: no temporary worktree left registered',
      git(p.work, ['worktree', 'list']).split('\n').length === 1);

    const mainBefore = git(p.bare, ['rev-parse', 'main']);
    const again = lib('mos_website_sync', [p.websiteDir, '2.0.0-beta.112', '0']);
    check('arm 3: second run at the same version exits 0', again.status === 0, again.stdout + again.stderr);
    check('arm 3: second run adds no commit', git(p.bare, ['rev-parse', 'main']) === mainBefore);
    fs.rmSync(p.root, { recursive: true, force: true });
  }

  // Arm 5: origin refuses the update; the step must fail loud.
  {
    const p = makePair();
    const hook = path.join(p.bare, 'hooks', 'pre-receive');
    fs.writeFileSync(hook, '#!/bin/sh\necho "rejected by test" >&2\nexit 1\n');
    fs.chmodSync(hook, 0o755);
    const r = lib('mos_website_sync', [p.websiteDir, '2.0.0-beta.112', '0']);
    check('arm 5: rejected push returns 1', r.status === 1, 'status ' + r.status);
    check('arm 5: rejected push prints a failure line', /x website git push/.test(r.stdout), r.stdout);
    check('arm 5: origin/main unchanged', /beta\.104/.test(versionAt(p.bare, 'main')));
    fs.rmSync(p.root, { recursive: true, force: true });
  }

  // Arm 6: release.sh wiring.
  {
    const src = fs.readFileSync(RELEASE, 'utf8');
    const i = src.indexOf('# --- Step 9.6b');
    const j = src.indexOf('# --- Step 9.6c');
    const block = src.slice(i, j);
    check('arm 6: release.sh sources website-sync.sh', /\. "\$RELEASE_LIB_DIR\/website-sync\.sh"/.test(src));
    check('arm 6: Step 9.6b calls mos_website_sync for real and dry runs',
      /mos_website_sync "\$WEBSITE_DIR" "\$NEW_VERSION" 0/.test(block) && /mos_website_sync "\$WEBSITE_DIR" "\$NEW_VERSION" 1/.test(block));
    const liveLines = block.split('\n').filter((l) => !/^\s*#/.test(l) && !/^\s*echo/.test(l));
    check('arm 6: Step 9.6b has no in-checkout git push origin main',
      !liveLines.some((l) => /git push origin main/.test(l)), liveLines.filter((l) => /git push/.test(l)).join(' | '));
  }

  // Arms 7-8 (quick 261215-x0l): the live site is NOT what this step bumps. mindrian-os.com is
  // Vercel project mos-book-site (rootDirectory site), built from branch book-site and deployed
  // by CLI only. The step must say so and print the manual path, never "auto-deploy triggered".
  {
    const r = lib('mos_website_live_line_note', ['2.0.0-beta.112']);
    const out = r.stdout;
    check('arm 7: live line note exits 0', r.status === 0, r.stdout + r.stderr);
    check('arm 7: note says the step does not deploy mindrian-os.com', /does NOT deploy mindrian-os\.com/.test(out), out);
    check('arm 7: note names project mos-book-site and branch book-site',
      /mos-book-site/.test(out) && /branch book-site/.test(out), out);
    check('arm 7: note names the live release files',
      out.includes('site/src/content/docs/release.ts') && out.includes('site/src/content/claims.ts'), out);
    check('arm 7: note prints the exact deploy commands',
      out.includes('vercel link --yes --project mos-book-site') && out.includes('vercel deploy --prod --yes --archive=tgz'), out);
    check('arm 7: note names the version', out.includes('v2.0.0-beta.112'), out);
    check('arm 7: note never claims an auto-deploy', !/auto-deploy/i.test(out), out);
  }
  {
    const src = fs.readFileSync(RELEASE, 'utf8');
    const i = src.indexOf('# --- Step 9.6b');
    const j = src.indexOf('# --- Step 9.6c');
    const block = src.slice(i, j);
    const code = block.split('\n').filter((l) => !/^\s*#/.test(l)).join('\n');
    check('arm 8: release.sh never prints "auto-deploy triggered"', !/auto-deploy triggered/.test(src));
    check('arm 8: Step 9.6b prints the live line note on the real and the dry path',
      (code.match(/mos_website_live_line_note "\$NEW_VERSION"/g) || []).length >= 2, code);
    check('arm 8: Step 9.6b has no live-poll loop waiting for a build it did not start', !/while true/.test(code));
    check('arm 8: Step 9.6b failure line does not equate origin/main with mindrian-os.com',
      !/mindrian-os\.com FALLBACK_VERSION is NOT on origin\/main/.test(code));
    const listing = src.split('\n').filter((l) => /^\s*echo "  Step 9\.6b :/.test(l)).join('\n');
    check('arm 8: dry-run listing for Step 9.6b does not claim a git-push deploy',
      listing.length > 0 && !/git-push deploy/.test(listing), listing);
  }
} catch (e) {
  FAIL++;
  console.log('  FAIL: unexpected error -- ' + (e && e.stack || e));
}

console.log('\n' + PASS + ' passed, ' + FAIL + ' failed');
process.exit(FAIL ? 1 : 0);
