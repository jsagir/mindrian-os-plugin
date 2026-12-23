# DRAFT pending Canon Custodian signature

Status: DRAFT, not signed and not in force. Quick 261223-5bs, 2026-12-23; updated the same day after the independent review and the second owner ruling. The text below is a proposal for Appendix D of docs/MINDRIAN-CANON.md, after entry 51. It amends entry 49. No signed canon text was changed.

## Proposed text

52. **Part 8 at runtime: a user can turn the refusals back on (owner ruling 2026-12-23, owner as Canon Custodian). Amends entry 49.**

    *Ruling.* On 2026-12-23 the owner ruled, in the owner's own words: "we can add a blocking if he wants as a switch" and "mindrianOS lets add the switch for the user". On the same day the owner ruled on a question that the check is only unsure about, with strict mode on: "Block them too". The default does not change: with no choice saved, the plugin records and sends, as entry 49 says.

    *Setting.* The choice is the key `part8_strict` (true or false) in `~/.mindrian/privacy.json`. The file is in the home folder of the user, so a plugin update does not remove it. The environment value `MINDRIAN_PART8_STRICT` wins over the file: 1, true, on or yes is on; 0, false, off or no is off; any other value counts as on, and the status says so. No file is off. A file that is there but cannot be read, is a broken link, is not a JSON object, or holds a value that is not true or false counts as on, because a broken file must not remove a protection that the user chose. An empty HOME counts as on too. The setting is read on each call.

    *Enforcement.* `strictMode()` in `lib/core/part8-strict-setting.cjs` holds the one rule. `decide()` in `lib/core/part8-disposition.cjs` asks it, and `lib/core/brain-client.cjs` and the 3 guard hooks ask it directly when that file cannot load. The shipped constant `RUNTIME_BLOCKS` stays false. With strict mode on, a flagged request, and a request that the check is only unsure about, is refused at the plugin hook and on the plugin's own Theo route, no request is sent, and the disclosure line says refused. A deadline, an outage or a crash of a guard is refused too, in the Brain hook, the web credential hook and the persona reader search hook. The verdicts of the guard and the format of the line do not change.

    *What strict mode refuses.* It restores the refusals that existed before 2026-12-15 and adds one: a plain ambiguous request on the plugin's own route. Before that date this request was sent with a disclosure. With strict mode off it still is, and nothing else changes.

    *Consent.* Turning strict mode on or off needs an explicit yes of the person: a card in `/mos:setup privacy`, or an approval card in chat that `gate_answer` answers. Each change of the saved choice adds 1 line (time, on or off, surface, no content) to `~/.mindrian/telemetry/privacy-changes.log`. `/mos:doctor` and the status show the active state and the last change.

    *Kept refusals.* A Brain write is refused in both modes, under the owner ruling of 2026-11-08 "the Brain stores nothing". The other kept refusals of entry 49 do not change.

    *Scope.* Part 8 text is unchanged by this entry; the LOCAL -> BRAIN: NO invariant still states what the plugin may send. The Part 8 PR gate does not change.

## Known limits, for the owner to read before signing

- (a) `hooks/hooks.json` has no `onFailure` block. If the host stops a hook at its time limit, the call goes on, also in strict mode. Then only the plugin's own Theo route refuses. A direct Theo connector has no second check.
- (b) Strict mode also stops harmless method lookups. The check is unsure about a method name in 6 Theo tools, also when the name is correct: `normalize_framework_name`, `discover_structure`, `orchestration_readiness`, `feeds_into_chains`, `taxonomy_ladder` and `framework_step` (measured 2026-12-23 with Reverse Salient and Jobs to Be Done).
- (c) The check finds patterns. It does not flag every private detail. Measured: `Falcon Merger Acme` is unsure in `normalize_framework_name`, so it is stopped there, but it gets the verdict allow in `brain_ask` and `brain_search`, so it is sent there. A short question with a name and a grade can get allow too.
- (d) If `lib/core/part8-disposition.cjs` cannot load, the refusal holds but no disclosure line is written. If `lib/core/part8-strict-setting.cjs` itself is missing from the install, the hooks cannot read the choice and let the call go on; `lib/core/brain-client.cjs` then does not load, so the plugin's own route sends nothing.
- (e) The switch in Desktop chat needs an open room, because `gate_answer` records the yes in the room. Reading the state needs no room.
- (f) A yes in chat can come from the model. `gate_answer` accepts an answer that the model relays (SEED-114), so 2 tool calls can turn strict mode off with no person. The gate is not changed here. The list of changes and the last change in the status and the doctor make it visible after the fact.
- (g) A process with shell access can edit the file or run the setting command without a card. The command adds a line to the list of changes. A direct edit does not; the status then says that the choice was changed in another way when the file and the list differ.
- (h) The setting is per home folder. A cloud session, another computer, or Windows and WSL on 1 computer each have their own.
- (i) A redirect from Theo to a job-scoped call is refused with no second attempt. The first call has then already reached Theo; it holds job codes, not question text.

## If the owner signs

Release entry 31's self-binding clause as entries 50 and 51 did, add the entry to docs/MINDRIAN-CANON.md, raise the canon version, add the row to docs/CANON-PHASE-MAP.md, and add a pointer from entry 49 to entry 52.
