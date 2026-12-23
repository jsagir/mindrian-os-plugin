# Quick 261223-5bs: Part 8 strict mode, a user opt-in switch that turns blocking back on

canon_parts: [8, 11]

## Owner decisions (locked, 2026-12-23)

- The owner approved an opt-in switch ("we can add a blocking if he wants as a switch"; "mindrianOS lets add the switch for the user"). It was promised to a user in a sent mail.
- Default stays log-only (owner ruling 2026-12-15, "do not block anything"). The switch is OFF unless the user turns it on.
- The setting must survive plugin updates, so it lives in the user's home folder, not in the plugin folder.
- Do not push. Do not release. Work on main (owner ruling: no work branches in this repo).

## Verified facts (installed beta.121 and dev main da6cf2425, read 2026-12-23)

- `lib/core/part8-disposition.cjs` line 46: `const RUNTIME_BLOCKS = false;`. `decide(refusal, meta)` is the one switch. With the constant false it writes one line to `~/.mindrian/telemetry/part8-egress-disclosure.log` and returns `{refuse:false, disclosure}`; class `write_blocked` is always refused. Module rule: Node built-ins only, loads when the guard chain is broken, `decide()` never throws.
- Tests pin the exact text `const RUNTIME_BLOCKS = false;` and replace it in memory: tests/test-412-guard-words.cjs (135-233, 439), tests/test-412-clinical-off.cjs (292-296), tests/test-412-canon-text.cjs (241-251), tests/test-413-one-route.cjs (228), tests/test-261215-q02-part8-log-only.cjs (157-170). KEEP THAT LINE BYTE-UNCHANGED.
- `scripts/part8-egress-guard-hook.cjs`: `block()` (about line 238) asks decide(); its catch falls back to `refuse = egress_class === 'write_blocked'`. Two exits bypass decide(): about line 710 (`return process.exit(0); // quick 261215-q02: log-only`) in the parent deadline path and about line 737 in `failureExit()`.
- `lib/core/brain-client.cjs` `_part8Disposition` (line 1929) routes every in-process belt through decide(), sites calltool, query, ask_gate, hat, validation, packet. This is the path Desktop uses (no hooks there).
- `scripts/web-credential-guard-hook.cjs` and `scripts/persona-reader-search-guard-hook.cjs` also require the disposition module for their deadline, outage and crash paths.
- `hooks/hooks.json`: the 3 guard entries have no `onFailure: "block"` since 261215-q02. A hook that the harness kills at its time limit therefore proceeds. This task does NOT change hooks.json (a static file cannot follow a user setting). Document it as a known limit: in strict mode the in-process belt of the plugin's own Theo route still refuses.
- Measured on beta.121 with a temp HOME and no room: a fake API key, an email and an SSN-like number get verdict block/content_set and proceed; a name plus a grade gets sprouts_required/edge_rule and proceeds; brain_write exits 2.
- Existing user-level files use `path.join(os.homedir(), '.mindrian', '<name>.json')` (persona-override.json, defaults.json, reference-now.json).
- Canon entry 49 (signed, active, docs/MINDRIAN-CANON.md) says the guard does not stop a request. Phase 413 plan 04 changes the same hook on the unmerged branch work/413-one-route (commit 25950e2c3, `log_only` disposition): expect a later merge conflict; keep this change small and local to make that merge easy.

## Design (decided by the CTO seat; implementation details are the planner's)

1. Setting file: `~/.mindrian/privacy.json`, key `part8_strict` (boolean). Env override `MINDRIAN_PART8_STRICT` = `1`/`true` (on) or `0`/`false` (off); env wins over the file.
2. In `part8-disposition.cjs` add `strictMode()` (read at call time, never cached at module scope, built-ins only, never throws) and export it. No file -> off. File present with `part8_strict: true` -> on. File present but unreadable or not valid JSON -> ON (a broken settings file must not silently remove a protection the user chose). File valid without the key or with false -> off.
3. `decide()`: when `RUNTIME_BLOCKS` is false and `strictMode()` is on, write the same 7-field line with disposition `refused` and return `{refuse:true, disclosure:null}`. Line format and field rules unchanged. Outage verdicts are refused too in strict mode.
4. Hook: the two log-only exits and block()'s catch must refuse (exit 2 with the existing typed message) when strict is on. Load the disposition module lazily as today. Same for the two other guard hooks' deadline, outage and crash paths if they call decide() already they inherit it; verify, do not rewrite them.
5. User control: reuse before build (Canon Part 7). Search commands/ for the best existing home (admin, doctor, setup) before adding a new command. The user must be able to: turn strict on, turn it off, see the state. It must also be reachable from Desktop chat through the existing MCP surface (find the existing admin/orchestration tool path; do not add a new MCP tool if an existing router fits, and respect the tool-budget and HITL shape gates of Part 11). Turning it on or off is a material change: it needs the person's explicit yes (gate card on surfaces that have one).
6. Visibility: `/mos:doctor` (or status) shows one plain line: "Theo privacy check: records only" or "Theo privacy check: blocks flagged questions (strict mode)".
7. Tests first, node:test, temp HOME, no network, no real Theo: default unchanged; strict on refuses content_set, ambiguous and outage at the hook and at the calltool site; corrupt file counts as on; env override both ways; write_blocked still refused in both modes; the log line format is unchanged and says `refused`; the constant text is still present once.
8. Docs: one plain-words CHANGELOG entry under the unreleased version. A DRAFT canon note at `.planning/canon-part8-strict-mode-DRAFT.md` for the owner to sign (do not edit signed canon text). User-facing words: plain English, no internal names.
9. Out of scope: hooks.json, Phase 413, the classifier (`part8-egress-guard.cjs`) and its detection rules, any release step.

## Gates before done

`node --test` on the new test file and on tests/test-261215-q02-part8-log-only.cjs, tests/test-412-guard-words.cjs, tests/test-412-clinical-off.cjs, tests/test-412-canon-text.cjs, tests/test-362-disposition.cjs; `node scripts/build-connector-registry.cjs --check`; `node scripts/check-render-coverage.cjs`; no em or en dashes in new text.
