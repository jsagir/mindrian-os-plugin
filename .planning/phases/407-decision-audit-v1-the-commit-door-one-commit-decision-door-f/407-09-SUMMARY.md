---
phase: 407-decision-audit-v1-the-commit-door-one-commit-decision-door-f
plan: 09
subsystem: exports (render-pdf, Python) and the commit door licence
tags: [decision-audit, export-licence, r-e, pdf, part-8, part-9]
requires:
  - 407-03 (navigation.readCommitment, navigation.isLicensedCommitment; the predicate this plan mirrors)
  - 407-06 (the commit branch writes commit_status, audit_record_id or override at the transition)
  - 407-08 (the refusal sentence, the stamp prefix and the folder key rule, reused as constants)
provides:
  - scripts/render-pdf --commitment <cmt_id> (argparse append, repeatable)
  - COMMIT_ID_RE, refusal_line, licence_check (sqlite3 read-only URI), commitment_key in scripts/render-pdf
  - templates/_base.html licence footer (licence_kind, licence_stamp) in every PDF template
  - tests/test-407-export-licence-pdf.cjs legs P1 to P8
affects: [407-10, 407-11]
tech-stack:
  added: []
  patterns: [stamp line first on stdout as a version check, refusal before any stdout, read-only sqlite3 URI from Path.as_uri, PYTHONUSERBASE pinned before a temp HOME in tests]
key-files:
  created:
    - tests/test-407-export-licence-pdf.cjs
  modified:
    - scripts/render-pdf
    - templates/_base.html
decisions:
  - "407-09: render-pdf prints the stamp line before the room check; a flagged run checks the licence before any stdout and exits 3 with the design 4.7 line"
  - "407-09: the Python predicate mirrors isLicensedCommitment over a readCommitment view (commit_status committed and an audit:decision: id with a tail or override no_audit); it does not require a commit_id prop because the view fills it"
  - "407-09: the PDF licence footer is one element after the content block of _base.html, so it shows once per document on the last page"
metrics:
  duration: "about 30 minutes"
  completed: 2026-12-11
  tasks: 2
  files: 3
---

# Phase 407 Plan 09: Export commitment licence (render-pdf, Python half) Summary

render-pdf now says what it is on its first stdout line and in the PDF itself. Without `--commitment` a run is exploration: never refused, same exit code, same output path, and the last page ends with `exploration: no commitment behind this`. With `--commitment <cmt_id>` (repeatable) the script opens room.db through a sqlite3 read-only URI, applies the door predicate to each id, and either writes `<room>/exports/commitment/<key>/<doc_type>-<date>.pdf` with the footer `commitment: <ids>`, or exits 3 with the one design 4.7 line and writes nothing.

## Commits

| Task | Commit | Type | What |
|------|--------|------|------|
| 1 RED | b46465cab | test | legs P1 to P6; all 6 FAIL on the old script (no stamp, flag unknown) |
| 1 GREEN | 4396d0414 | feat | --commitment, licence_check (read-only), stamp line, commitment path, template variables |
| 2 RED | 2db881f4e | test | legs P7 and P8; P8 FAIL, P7 passes as a parity guard (see deviations) |
| 2 GREEN | d11f80211 | feat | the licence footer in templates/_base.html |

## What was built

- **scripts/render-pdf.** New constants COMMIT_ID_RE (`^cmt_[0-9a-f]{16}$`), STAMP_PREFIX, EXPLORATION_LABEL, REFUSAL_EXIT_CODE 3, DRAFT_PREFIX, AUDIT_PREFIX, OVERRIDE_REASON. `refusal_line(cid)` is the exact sentence of design 4.7 and of lib/core/commitment-licence.cjs. `licence_check(room, ids)`: unique ids in order; a malformed id refuses before any open; a missing room.db refuses the first id; `sqlite3.connect(<resolved path>.as_uri() + '?mode=ro', uri=True)`; one `SELECT properties FROM nodes WHERE id = ?` per id; a missing row, a JSON error or a failed predicate refuses that id; the connection closes in finally. `commitment_key(ids)`: unique, sorted, joined by `+`. main(): `--commitment` with `action="append"`; the refusal goes to stderr and exits 3 before any stdout; otherwise `commitment-licence: exploration` or `commitment-licence: <ids joined by ,>` is the first stdout line, before the room check; a licensed run ignores --output. Both template.render calls receive licence_stamp and licence_kind. No write statement exists in the script.
- **templates/_base.html.** One `.licence-footer` div with `data-mos-licence` after `{% block content %}`, shown when licence_kind is defined. Style: Inter 10 px, the template muted colour `var(--ds-muted)`, a 1 px `var(--ds-elevated)` top rule, 24 px top margin, break-inside avoid. No new font or image. All five PDF templates extend this file.
- **tests/test-407-export-licence-pdf.cjs.** Fixture rooms built with the node door core (A audited, B override, C proposed, D committed with no audit and no override) plus one filled section file. P1 to P8. ENV GAP: exit 77 with one SKIPPED line naming the missing Python module.

## Verification

| Check | BEFORE | AFTER |
|-------|--------|-------|
| `node tests/test-407-export-licence-pdf.cjs` | 0 passed, 6 failed (task 1 RED); 7 passed, 1 failed (task 2 RED) | 8 passed, 0 failed, exit 0 |
| `node tests/test-274-script-invocation-anchoring.cjs` | 20 passed, 0 failed | 20 passed, 0 failed |
| `python3 -c "import ast; ast.parse(open('scripts/render-pdf').read())"` | ok | ok |
| `grep -c 'action="append"' scripts/render-pdf` | 0 | 1 |
| `grep -c "mode=ro" scripts/render-pdf` | 0 | 1 |
| `grep -c licence_kind templates/_base.html` | 0 | 2 |
| INSERT, UPDATE, DELETE, executescript, commit() in scripts/render-pdf | none | none |
| tests/test-407-*.cjs (all 6 files) | n/a | all exit 0 |
| build-connector-registry --check, check-render-coverage | n/a | exit 0, exit 0 |
| em and en dash grep on the 3 files | n/a | 0 |

**Visual check (Rule 5, PROVEN by inspected images).** Exploration PDFs of a scratch room were rendered for summary, thesis, report, profile and meeting-report. The last page of each was rasterised with fitz at 80 dpi, and the summary, profile and meeting-report images were inspected. The footer text `exploration: no commitment behind this` shows once, below a thin dark rule, in muted grey on the dark page ground, left aligned with the content column. It does not overlap the content, the running header or the page counter. fitz text extraction found the footer text on the last page of all 5 types. The commitment footer text was checked by P8 through text extraction only; no image of a commitment PDF was inspected.

Known pre-existing reds were not run and not touched.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] the Python modules are not importable under the temp HOME**
- **Found during:** Task 1 RED
- **Issue:** weasyprint, markdown2 and the other modules live in the user site (`~/.local`), which Python finds through HOME. The test sets HOME to a temp folder, so every child run failed with ModuleNotFoundError, while the probe (run before the HOME change) passed.
- **Fix:** the test pins PYTHONUSERBASE from the real HOME before it changes HOME, and the ENV GAP probe now runs with the same environment as the legs.
- **Files modified:** tests/test-407-export-licence-pdf.cjs
- **Commit:** b46465cab

**2. [Rule 1 - Robustness] the read-only URI comes from Path.as_uri()**
- **Found during:** Task 1
- **Issue:** the plan text builds `'file:' + str(path) + '?mode=ro'`. A room path with `?`, `#` or `%` would break that URI, and a relative path is not a valid file URI on every platform.
- **Fix:** `db_path.resolve().as_uri() + "?mode=ro"` (percent-encoded, absolute, Windows-safe). The read-only mode is unchanged; the grep count of `mode=ro` is 1.
- **Files modified:** scripts/render-pdf
- **Commit:** 4396d0414

### Notes on the plan

- **P7 passed in the task 2 RED run.** The plan places the predicate in task 1, so the parity leg tests code that already exists. It is a guard against drift (T-407-39), not new behaviour. P8 was the failing leg of the task 2 RED commit.
- **The predicate has no commit_id check.** isLicensedCommitment requires a non-empty commit_id prop, but readCommitment fills commit_id from the id when the prop is absent. Parity is defined against `isLicensedCommitment(readCommitment(handle, id))` (plan P7), so the Python predicate omits that check. P7 agrees on all 5 cases.
- **Extra P4 cases.** P4 also covers a path-like id (`../../etc`) and a licensed id beside a proposed one (the run refuses the proposed id and writes nothing).

## Notes for the next plans

- **407-10 (/mos:export):** call `python3 scripts/render-pdf <type> --room <room> --no-open [--commitment <id> ...]`. Treat a first stdout line that does not start with `commitment-licence: ` as exploration (an old copy). A Python run prints no `(node:` warning lines; exit 3 means refused, and stderr holds the one design 4.7 line.
- **Usage error, not a refusal:** `--commitment` with no value is an argparse usage error (exit 2), not exit 3. The node scripts of 407-08 treat a missing value as the id '' and exit 3. The design does not rule this case. No PDF is written in either case.
- **Pre-existing (deferred-items.md):** `render-pdf meeting-report` exits 1 with KeyError 'sections' after it writes the PDF, at fc2192ec1 too. The exit code is unchanged by this plan.
- **Tri-Polar:** render-pdf runs in the CLI and in a local Desktop Code-tab session. In the Desktop chat no script runs; the command text in 407-10 carries the rule as advice there.

## Known Stubs

None.

## Threat Flags

None. The new surface is the --commitment flag and the read-only room.db read named in the plan threat register (T-407-37 to T-407-40). Mitigations: P4 (malformed and non-door ids), the read-only URI with no write statement (T-407-38), P7 (parity), P1 and P5 (unflagged runs never refused).

## TDD Gate Compliance

RED then GREEN for both tasks: b46465cab (test) then 4396d0414 (feat); 2db881f4e (test) then d11f80211 (feat). No refactor commit.

## Self-Check: PASSED

- FOUND: scripts/render-pdf, templates/_base.html, tests/test-407-export-licence-pdf.cjs
- FOUND commits: b46465cab, 4396d0414, 2db881f4e, d11f80211
