# DRAFT pending Canon Custodian signature

Status: DRAFT, not signed and not in force. Quick 261223-5bs, 2026-12-23. The text below is a proposal for Appendix D of docs/MINDRIAN-CANON.md, after entry 51. It amends entry 49. No signed canon text was changed.

## Proposed text

52. **Part 8 at runtime: a user can turn the refusals back on (owner ruling 2026-12-23, owner as Canon Custodian). Amends entry 49.**

    *Ruling.* On 2026-12-23 the owner ruled, in the owner's own words: "we can add a blocking if he wants as a switch" and "mindrianOS lets add the switch for the user". The default does not change: with no choice saved, the plugin records and sends, as entry 49 says.

    *Setting.* The choice is the key `part8_strict` (true or false) in `~/.mindrian/privacy.json`. The file is in the home folder of the user, so a plugin update does not remove it. The environment value `MINDRIAN_PART8_STRICT` (1, true, 0 or false) wins over the file; any other value is ignored. No file is off. A file that is there but cannot be read, is not a JSON object, or holds a value that is not true or false counts as on, because a broken file must not remove a protection that the user chose. The setting is read on each call.

    *Enforcement.* `strictMode()` in `lib/core/part8-disposition.cjs` holds the rule, and `decide()` in the same file asks it. The shipped constant `RUNTIME_BLOCKS` stays false. With strict mode on, a flagged request is refused at the plugin hook and on the plugin's own Theo route, no request is sent, and the disclosure line says refused. A deadline, an outage or a crash of a guard is refused too, in the Brain hook, the web credential hook and the persona reader search hook. The verdicts of the guard and the format of the line do not change.

    *What strict mode restores.* It restores the refusals that existed before 2026-12-15 and adds no new one. Before that date the plugin's own route already sent a plain ambiguous request with a disclosure. It still does so in strict mode.

    *Consent.* Turning strict mode on or off needs an explicit yes of the person: a card in `/mos:setup privacy`, or an approval card in chat that `gate_answer` answers. `/mos:doctor` shows the active state.

    *Kept refusals.* A Brain write is refused in both modes, under the owner ruling of 2026-11-08 "the Brain stores nothing". The other kept refusals of entry 49 do not change.

    *Scope.* Part 8 text is unchanged by this entry; the LOCAL -> BRAIN: NO invariant still states what the plugin may send. The Part 8 PR gate does not change.

## Known limits, for the owner to read before signing

- (a) `hooks/hooks.json` has no `onFailure` block. If the host stops a hook at its time limit, the call goes on, also in strict mode. Then only the plugin's own Theo route refuses. A direct Theo connector has no second check.
- (b) A plain ambiguous request on the plugin's own route still goes out with a disclosure, for example a method name such as Reverse Salient. The hook refuses the same request on a direct Theo connector.
- (c) If `lib/core/part8-disposition.cjs` cannot load, only the Brain hook has a small fallback that reads the setting itself. `lib/core/brain-client.cjs`, the web credential hook and the persona reader search hook then still let the call go on. A Brain write stays refused.
- (d) The check finds patterns. It does not flag every private detail: a short `brain_ask` question with a name and a grade can get the verdict allow, and then strict mode does not stop it.
- (e) The switch in Desktop chat needs an open room, because `gate_answer` records the yes in the room. Reading the state needs no room.
- (f) A process with shell access can edit the file or run the setting command without a card. The doctor line shows the result.

## If the owner signs

Release entry 31's self-binding clause as entries 50 and 51 did, add the entry to docs/MINDRIAN-CANON.md, raise the canon version, add the row to docs/CANON-PHASE-MAP.md, and add a pointer from entry 49 to entry 52.
