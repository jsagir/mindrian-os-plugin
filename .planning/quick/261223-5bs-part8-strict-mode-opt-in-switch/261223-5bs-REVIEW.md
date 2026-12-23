---
phase: quick-261223-5bs
reviewed: 2026-12-23T02:35:39Z
depth: deep
diff: da6cf2425..23d184031
files_reviewed: 11
files_reviewed_list:
  - lib/core/part8-disposition.cjs
  - lib/core/part8-strict-setting.cjs
  - lib/core/doctor/theo-privacy-check-module.cjs
  - lib/mcp/privacy-switch.cjs
  - lib/mcp/tool-router.cjs
  - scripts/part8-egress-guard-hook.cjs
  - scripts/web-credential-guard-hook.cjs
  - commands/setup.md
  - commands/doctor.md
  - data/doctor-modules.json
  - tests/test-261223-5bs-part8-strict-mode.cjs
findings:
  critical: 0
  warning: 6
  info: 9
  total: 15
status: issues_found
---

# Quick 261223-5bs: Code Review Report

Classes: BLOCKER (frontmatter `critical`), MAJOR (`warning`), MINOR (`info`).

## Summary

Counts: BLOCKER 0, MAJOR 6, MINOR 9.

The main refusal path is correct. With strict mode on and all modules healthy, a `content_set` verdict and a guard outage give exit 2 at the hook, 0 requests in process, and 1 `refused` line. The default is unchanged on the paths that were compared.

The defects are at the edges of the promise. A flagged call can still leave when a module cannot load (MA-01, MA-02). It also leaves on the normal path for a plain ambiguous verdict, with no log line (MA-03). The user text promises more reach than the setting has (MA-04). No code proves that a person said yes (MA-05). 4 of the 6 in-process sites have no strict test (MA-06).

Method: `git archive` of both commits into a scratch folder (`base` = da6cf2425, `wt` = 23d184031), temp HOME, a local capture server, no network. `$S` is the scratch folder. "Load double" means a `--require` preload that makes `Module._load` throw for 1 module name, as the new test file does.

## Narrative Findings (AI reviewer)

No BLOCKER was found.

## MAJOR

### MA-01: Strict on, the switch module cannot load: the plugin's own route sends the flagged call

**File:** `lib/core/brain-client.cjs:1958-1968` (unchanged by the diff), `scripts/web-credential-guard-hook.cjs:88-98`, `scripts/persona-reader-search-guard-hook.cjs:75-86`

**Trigger:** `part8_strict: true`, and the lazy `require('./part8-disposition.cjs')` throws. Examples: a damaged install, or no free file handles in a long-lived MCP server. The catch returns `refuse: false`. Only the Part 8 hook got a fallback. Claude Desktop chat runs no hook, so there this belt is the only check.

**Reproduced:** `callTool('brain_ask', {question: 'Ask jane.doe@example.com about the pilot'})` with the load double. Result: 1 request captured, the email in it, `disposition: "proceeded"`, no log line. `ask()` gives the same result. The web hook with load doubles for the switch and for `web-path-gate`: exit 0.

**Note:** SUMMARY (F-4) and the canon draft (limit c) state this limit. No user text states it.

**Smallest fix:** give the 3 catch blocks the rule that `strictOn()` in the hook has. Put that reader in 1 small file with built-ins only, and require it when each module loads, not on the refusal path. Then a later load failure cannot remove it.

### MA-02: Strict on, the hook allows an ambiguous call to a direct Theo connector when brain-client.cjs cannot load

**File:** `scripts/part8-egress-guard-hook.cjs:394-403` (`brainAvailable`), `:655`, `:679-681`

**Trigger:** `part8_strict: true`, a direct connector tool (`mcp__theo__*`), an ambiguous verdict, and a throw from `require(brain-client.cjs)`. `brainAvailable()` returns false. The hook then takes the "Brain-less: no wire, nothing leaks" exit. That reason is false for a direct connector, which has its own wire. No second check follows, and no line is written.

**Reproduced:** `{"tool_name":"mcp__theo__normalize_framework_name","tool_input":{"raw":"Falcon Merger Acme"}}`. With healthy modules: exit 2 and 1 `refused` line. With a load double for `brain-client`: exit 0, empty stderr, no log line.

**Note:** neither SUMMARY nor the canon draft states this. Draft limit (b) says that the hook refuses this request.

**Smallest fix:** at line 655 use `if (brainAvailable() || (!shimBacked && strictOn()))`. The `block()` call then refuses and writes the line.

### MA-03: Strict on, a plain ambiguous call on the plugin's own route is sent and leaves no log line

**File:** `lib/core/brain-client.cjs:1042-1048`, `scripts/part8-egress-guard-hook.cjs:651-653`, `lib/core/part8-strict-setting.cjs:32`

**Trigger:** strict on, healthy modules, any short free text that gets `ambiguous` and has no edge or body shape.

**Reproduced:** `callTool('normalize_framework_name', {raw: 'Falcon Merger Acme'})`. Result: 1 request sent with that text, `egress_disclosure.verdict: "ambiguous"`, and an empty disclosure log. The same input on a direct connector gives exit 2.

**Why it matters:** the status line says "blocks flagged questions (strict mode)", but this call is flagged and sent. A user who reads the log to check the switch sees nothing. Point 7 of the locked design asks for ambiguous to be refused at the calltool site. PD-4 of the plan narrowed that to `sprouts_required`. The setup text and the chat text do disclose the gap. The status line, the doctor line and the CHANGELOG do not.

**Smallest fix:** this needs an owner choice (F-3). If it stays: write 1 `proceeded` line for this case, and change the status line to "blocks questions with private details (strict mode)". If it changes: route the ambiguous case through `_part8Disposition`.

### MA-04: The user text promises a reach that the setting does not have

**Files:** `commands/setup.md:154` (and the mirror `skills/setup/SKILL.md`), `lib/mcp/privacy-switch.cjs:35-36`, `CHANGELOG.md` (beta.122 entry)

1. **"The choice counts for every session on this computer."** The file is in the home folder of the process. `docs/CLAUDE-SURFACE-MODEL.md` says that Cowork-type and cloud sessions run hooks in a cloud VM, which has another home folder. WSL and native Windows on 1 computer also have 2 home folders. In such a session no file means off, with no notice. Not reproduced: this follows from the repo document and from `os.homedir()`.
2. **The CLI text leaves out the connector limit.** Only the chat text says that a Theo connector the person added is not covered. A person who turns the switch on in Claude Code, and then uses such a connector in Desktop chat, has no protection and was not told.
3. **The chat text is wrong in Claude Code.** It says that an added connector is not covered. The hook does refuse it there (H1 and H2 use `mcp__theo__*`).
4. **No user text says that a check the host stops at its time limit lets the call go on.** Only the canon draft says so (limit a).

**Smallest fix:** use 1 text in both places: "The choice counts for sessions that use this home folder. A cloud session has its own setting. In Claude Code it also covers a Theo connector that you added. In Claude Desktop chat it does not. If Claude stops the check because it takes too long, the question can still go out." Add the connector sentence to the CHANGELOG entry.

### MA-05: The model can turn strict mode off with no person, on every surface

**Files:** `lib/mcp/privacy-switch.cjs:88-94`, `lib/mcp/tools/gate.cjs:2192-2199` (existing), `lib/core/part8-strict-setting.cjs:105-113`

**Trigger:** the model, or text that steers it, makes 2 tool calls: `room_content {command: "setup", context: "privacy off"}`, then `gate_answer {chosen: ["turn_off"], verdict: "approve"}`.

**Reproduced:** surface `desktop`, a server with no elicitation, a file with `true`. The 2 calls gave `ratified: true, answered_via: "mcp_relayed"`, and the file then held `part8_strict: false`. No person took part. Leg U5 shows the same path.

**Other routes:**
- Claude Code, `gate_answer`: `card-before-answer-hook.cjs` checks the transcript for a card, but it fails open. Read, not run.
- Claude Code, shell: `node part8-strict-setting.cjs off` has no check. The canon draft states this (limit f).
- Claude Code, a direct Write to `~/.mindrian/privacy.json`: `write-scope-check.cjs` gave exit 0.

**On against off:** both directions have the same gate, so off is not weaker than on. But off removes a protection. The relay weakness is known (SEED-114) and older than this task. The draft and the CHANGELOG still say that a yes of the person is needed, and the draft does not name the chat relay as a limit.

**Smallest fix:** make a silent change visible. In `setStrict()`, append 1 line to the disclosure log folder with the time, the old value, the new value and the route. Show the last change in the status and in the doctor. Add the relay to the known limits of the draft. A real block needs SEED-114.

### MA-06: The query, hat, validation and packet sites have no strict test

**File:** `tests/test-261223-5bs-part8-strict-mode.cjs:432-509`

**Reproduced:** in a scratch copy, `.refuse` was replaced with a missing field at 5 sites in `brain-client.cjs`: `query` (2), `hat`, `validation`, `packet`. The result was 41 pass, 0 fail. So a flagged call could go out at these 4 sites and the new suite stays green. `query()` was checked by hand and does refuse today (0 requests, `query brain_query block content_set none refused`).

**Smallest fix:** add 4 legs. Each uses strict on and an email in the raw field, and asserts 0 captured requests and the `refused` line with its site name.

## MINOR

### MI-01: A broken symlink at the setting path counts as off
**File:** `lib/core/part8-disposition.cjs:96`, `scripts/part8-egress-guard-hook.cjs:251`, `lib/core/part8-strict-setting.cjs:42`
**Trigger:** `privacy.json` is a link to a file on a drive that is not mounted. **Reproduced:** exit 0, `content_set none proceeded`. The rule says that a file that is there but cannot be read is on.
**Fix:** on ENOENT, call `fs.lstatSync(file)`. If it succeeds, return true.

### MI-02: A mistyped environment value is ignored with no notice
**File:** `lib/core/part8-disposition.cjs:83-85`, `lib/core/part8-strict-setting.cjs:55-57`
**Trigger:** `MINDRIAN_PART8_STRICT=on`. **Reproduced:** status prints "records only" and nothing else. An administrator can believe that strict mode is on. A value of `0` also wins over the choice of the person; whether a project settings file can set it for the hook is not reproduced.
**Fix:** when the value is set but not one of the 4 words, print 1 line in the status and give a doctor warning.

### MI-03: A redirect in strict mode logs `refused` 3 times while 3 requests go to Theo
**File:** `lib/core/brain-client.cjs:1379-1390`
**Trigger:** strict on, a scoped `recommend_chain` call, Theo answers 307. **Reproduced** with the `test-412-destination.cjs` harness: 3 requests with the nest to Theo, 0 to the redirect target, 3 `scoped_redirect none refused` lines, result `null`. The caller sees a transport failure, not a refusal. The nest holds job ids, not flagged text.
**Fix:** in the refuse branch, return a typed `egress_blocked` result with class `scoped_redirect`. Do not retry.

### MI-04: An empty HOME makes the setting path relative to the working folder
**File:** `lib/core/part8-disposition.cjs:73-75`
**Trigger:** `HOME=` (set, empty). **Reproduced:** the path is `.mindrian/privacy.json`, so a file in the current project decides. With HOME unset, Node uses the account record.
**Fix:** if `os.homedir()` is not an absolute path, use `os.userInfo().homedir`.

### MI-05: The writer loses other keys, replaces a link and can leave a temp file
**File:** `lib/core/part8-strict-setting.cjs:75-95`
**Reproduced:** (a) a file with mode 000 and `{"keep":1,...}` becomes `{"part8_strict": false}`; (b) a symlink becomes a regular file and its target keeps the old value; (c) a write that fails part way (ENOSPC double) leaves `privacy.json.tmp.<pid>.<random>`, because `tmp` is set only after the write. Two writers at the same time can lose a key: not reproduced.
**Correct:** the rename is atomic, the mode is 0600, a failed write keeps the old choice, and other keys of a readable file stay.
**Fix:** set `tmp = name` before the write. Resolve the link with `fs.realpathSync` before the rename. On EACCES, return `write_failed` in place of a repair.

### MI-06: A refused person is not told why, or how to change it
**File:** `scripts/part8-egress-guard-hook.cjs:661-673`
**Reproduced:** the ambiguous refusal prints raw card JSON to stderr (`{"zones":{"header":"-- part 8 -- this may leak unknown ...`). No refusal text names the switch or `/mos:setup privacy`. The locked design kept the old messages, but the default hid them and strict mode shows them.
**Fix:** when strict mode caused the refusal, add 1 sentence: "You chose to stop flagged questions. Change this with /mos:setup privacy."

### MI-07: The chat status hides a broken file, and the context match is too wide
**File:** `lib/mcp/privacy-switch.cjs:39-44`, `lib/mcp/tool-router.cjs:1191`
**Reproduced:** with a broken file, chat gives the strict line and `source: "broken_file"`, but not the sentence that the CLI and the doctor show. The context `privacy-policy generator for my venture` returns `unknown_choice`; before this change it reached the setup text.
**Fix:** add the sentence in `view()`. Match `/^\s*privacy(\s+(on|off|status))?\s*$/i`.

### MI-08: The rule for the setting exists 3 times
**File:** `lib/core/part8-disposition.cjs:81-102`, `scripts/part8-egress-guard-hook.cjs:240-258`, `lib/core/part8-strict-setting.cjs:37-53`
**Trigger:** a later change to 1 copy. H7 checks 6 states of the hook copy, not a folder, a link or a byte order mark.
**Fix:** use the 1 small reader file of MA-01 in all places.

### MI-09: Default mode writes 1 extra line on the web hook crash exit
**File:** `scripts/web-credential-guard-hook.cjs:263`
**Reproduced** with a load double and 1 throwing `process.exit`: da6cf2425 writes 1 `proceeded` line, 23d184031 writes 2. SUMMARY states this. Only a test double reaches this exit.
**Fix:** ask `strictMode()` there, not `decide()`.

## Answers to the 6 review questions

1. **Refusal paths.** Correct with healthy modules: the hook main path, the `block()` catch, the deadline parent, `failureExit`, the hook fallback and the web exit at line 263. Gaps: MA-01, MA-02, MA-03. `refused` while a request went out: MI-03 only. No case was found where the log says `proceeded` and the call was stopped.
2. **Setting read.** On, as designed: bad JSON, an empty file, a folder, `"false"`, `0`, `null`, mode 000, a link loop. Off, against the rule: a broken link (MI-01). No throw path out of `strictMode()` or `decide()` was found.
3. **Setting write.** See MI-05 and MA-05. Off has the same gate as on.
4. **Default.** 5 payloads through 2 hooks gave the same exit code, stdout, stderr and log fields at both commits. The only difference found is MI-09. `const RUNTIME_BLOCKS = false;` is byte-identical.
5. **Tests.** The strict legs assert the exit code, the request count and the line. With `strictMode()` removed from `decide()`, 16 legs fail: S6, H1 to H6, W1 to W4, C1 to C5. H7 and H9 still pass: H7 tests the fallback, and H9 tests a write that is refused in both modes. H5, H6 and W3 do not assert the log line. No leg covers mode 000, a link, MA-02, or the plain ambiguous call of MA-03. MA-06 is the main gap.
6. **Canon and text.** No em dash and no en dash in the added lines. No internal name was found in the new user text; the environment name in the override note is needed there. Tri-surface honesty: MA-04. Part 11: no new tool was added, and the card uses the existing gate.

## Limits of this review

No live run on Claude Desktop, Cowork or Windows. The hook as Claude Code starts it was not run; the script was started directly. No product file and no test in the repo was changed.

---

_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
