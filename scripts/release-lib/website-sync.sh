#!/usr/bin/env bash
# scripts/release-lib/website-sync.sh
#
# WHAT: the Step 9.6b website bump for release.sh. `mos_website_sync` writes
# FALLBACK_VERSION = "v<new>" into src/lib/version.ts of the Mindrian website,
# commits it ON TOP OF origin/main, pushes it to origin main, and then proves
# the commit is on origin/main.
#
# WHY (quick 261215, found at the beta.111 cut on 2026-12-15): the old step
# ran sed + commit in the website checkout, whatever branch it was on, and
# then ran `git push origin main`. The checkout sat on branch book-site, so
# the bump commit landed on book-site, the push printed "Everything
# up-to-date", and the step reported success. Releases 105 to 111 never
# reached the website. Two fixes:
#   1. The commit is made in a temporary detached worktree of origin/main,
#      so the branch and the dirty files of the owner's checkout do not
#      matter and are never touched.
#   2. After the push, `mos_website_commit_on_origin_main` fetches origin and
#      checks the commit is an ancestor of origin/main. A push that prints
#      success but leaves origin/main without the commit is a FAILURE, with
#      a red line, never a silent success.
#
# WHAT THIS STEP DOES NOT DO (quick 261215-x0l, facts verified 2026-12-15):
# origin main of mindrian-website is a stale release line. The live domain
# mindrian-os.com is Vercel project mos-book-site (rootDirectory site), built
# from branch book-site and deployed by the Vercel CLI only; no git push
# deploys it. Its release lives in site/src/content/docs/release.ts
# (PLUGIN_TAG and friends) and site/src/content/claims.ts (RELEASE), whose
# claim needles a person re-checks at each tag. `mos_website_live_line_note`
# prints that fact and the manual path, so the release log never claims an
# auto-deploy that did not happen.
#
# RETURN CODES:
#   mos_website_sync <website_dir> <new_version> <dry_run>
#     0 = bump is on origin/main (or dry run printed its plan)
#     1 = failure (red line printed); the caller decides abort semantics
#   mos_website_commit_on_origin_main <repo_dir> <sha>
#     0 = sha is on origin/main after a fresh fetch; 1 = it is not
#
# RULES for this file: no `set -e`, no top-level side effects, safe to source
# more than once and under `set -u`. Colors fall back to empty strings.

#   mos_website_live_line_note <new_version>
#     always 0; prints the live-site fact and the manual book-site steps

mos_website_live_line_note() {
  local ver="${1:-<version>}" yel="${YELLOW:-}" nc="${NC:-}"
  echo -e "${yel}  ! This step does NOT deploy mindrian-os.com. It bumps only the origin main line of mindrian-website.${nc}"
  echo "    mindrian-os.com = Vercel project mos-book-site (rootDirectory site), branch book-site, deployed by CLI only."
  echo "    To show v$ver on mindrian-os.com (a person runs these; release.sh does not):"
  echo "      1. In a worktree of branch book-site, move PLUGIN_TAG, PLUGIN_VERSION, TAG_COMMIT, TAG_DATE and the npm"
  echo "         fields in site/src/content/docs/release.ts, and RELEASE in site/src/content/claims.ts, to v$ver."
  echo "         Re-check every claim needle at the new tag, then push HEAD:book-site (fast-forward)."
  echo "      2. From the root of that book-site checkout:"
  echo "         vercel link --yes --project mos-book-site"
  echo "         vercel deploy --prod --yes --archive=tgz"
  echo "         Delete the .env.local file that vercel link pulls."
  return 0
}

mos_website_commit_on_origin_main() {
  local repo="${1:-}" sha="${2:-}"
  [ -n "$repo" ] && [ -n "$sha" ] || return 1
  git -C "$repo" fetch --quiet origin main >/dev/null 2>&1 || return 1
  git -C "$repo" merge-base --is-ancestor "$sha" refs/remotes/origin/main >/dev/null 2>&1
}

mos_website_sync() {
  local dir="${1:-}" ver="${2:-}" dry="${3:-0}"
  local red="${RED:-}" yel="${YELLOW:-}" nc="${NC:-}"
  if [ -z "$dir" ] || [ -z "$ver" ]; then
    echo -e "${red}  x mos_website_sync: missing website dir or version${nc}"
    return 1
  fi
  local top prefix branch
  top="$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null)" || top=""
  if [ -z "$top" ]; then
    echo -e "${red}  x $dir is not inside a git checkout${nc}"
    return 1
  fi
  prefix="$(git -C "$dir" rev-parse --show-prefix 2>/dev/null)"
  branch="$(git -C "$dir" rev-parse --abbrev-ref HEAD 2>/dev/null)"
  if ! git -C "$top" remote get-url origin >/dev/null 2>&1; then
    echo -e "${red}  x $top has no 'origin' remote configured.${nc}"
    echo "    Recovery: cd $top && git remote add origin https://github.com/jsagir/mindrian-website.git"
    return 1
  fi
  if [ "$branch" != "main" ]; then
    echo -e "${yel}  ! website checkout is on branch '$branch', not main; the bump goes to origin/main through a temporary worktree (the checkout is not touched)${nc}"
  fi

  if [ "$dry" = "1" ]; then
    echo "  [DRY RUN] would fetch origin main, add a temporary detached worktree of origin/main,"
    echo "            set FALLBACK_VERSION to \"v$ver\" in ${prefix}src/lib/version.ts, commit, push HEAD:main,"
    echo "            then fetch again and require the commit on origin/main (red line + failure otherwise)"
    return 0
  fi

  if ! git -C "$top" fetch --quiet origin main 2>&1; then
    echo -e "${red}  x website: git fetch origin main failed${nc}"
    return 1
  fi
  local wt
  wt="$(mktemp -d "${TMPDIR:-/tmp}/mos-website-sync.XXXXXX")" || return 1
  if ! git -C "$top" worktree add --quiet --detach "$wt" refs/remotes/origin/main >/dev/null 2>&1; then
    echo -e "${red}  x website: could not add a temporary worktree of origin/main at $wt${nc}"
    rm -rf "$wt"
    return 1
  fi

  local rc=0 file="$wt/${prefix}src/lib/version.ts" sha=""
  if [ ! -f "$file" ]; then
    echo -e "${red}  x origin/main has no ${prefix}src/lib/version.ts (the FALLBACK_VERSION host)${nc}"
    rc=1
  else
    sed -i -E "s@export const FALLBACK_VERSION = \"v[0-9]+\.[0-9]+\.[0-9]+(-(alpha|beta|rc|next)\.[0-9]+)?\";@export const FALLBACK_VERSION = \"v$ver\";@g" "$file"
    if ! grep -qE "^export const FALLBACK_VERSION = \"v$ver\";" "$file"; then
      echo -e "${red}  x website FALLBACK_VERSION bump verification failed (v$ver not present after sed)${nc}"
      rc=1
    fi
  fi

  if [ "$rc" = "0" ]; then
    git -C "$wt" add "${prefix}src/lib/version.ts"
    if git -C "$wt" diff --cached --quiet; then
      echo "  -> origin/main already has FALLBACK_VERSION v$ver (no commit needed)"
    elif ! git -C "$wt" commit --quiet --no-verify -m "chore: sync website FALLBACK_VERSION to v$ver" >/dev/null 2>&1; then
      echo -e "${red}  x website commit failed${nc}"
      rc=1
    else
      echo "  -> website committed on top of origin/main: $(git -C "$wt" log -1 --pretty=format:'%h %s')"
      if ! git -C "$wt" push --quiet origin HEAD:refs/heads/main 2>&1; then
        echo -e "${red}  x website git push origin HEAD:main failed (origin/main moved, or no access)${nc}"
        echo "    Recover: cd $top && git fetch origin && re-run the bump on top of origin/main"
        rc=1
      fi
    fi
    sha="$(git -C "$wt" rev-parse HEAD 2>/dev/null)"
  fi

  if [ "$rc" = "0" ]; then
    if mos_website_commit_on_origin_main "$top" "$sha"; then
      echo "  -> verified: ${sha:0:9} is on origin/main"
    else
      echo -e "${red}  x WEBSITE NOT UPDATED: ${sha:0:9} is not on origin/main after the push; mindrian-os.com will not show v$ver${nc}"
      rc=1
    fi
  fi

  git -C "$top" worktree remove --force "$wt" >/dev/null 2>&1 || rm -rf "$wt"
  git -C "$top" worktree prune >/dev/null 2>&1 || true
  return "$rc"
}
