# Research for the terminal face

## Repository findings

| Evidence | Observation and consequence |
| --- | --- |
| `lib/hmi/jtbd-state.cjs:287`, `lib/hmi/jtbd-state.cjs:308` | The approved goal selects work. A manual or inferred current-job label has a separate purpose. Reading both from the existing room state preserves their provenance. |
| `lib/statusline/next-move-cache.cjs:164`, `lib/statusline/next-move-cache.cjs:329` | The scoped producer writes a session record with a command, source, job and room. The older global cue cannot establish that a suggestion belongs to this job. |
| `lib/core/feyminto/next-move.cjs:34`, `lib/core/decision-advisor/shortlist.cjs:19` | The selector owns job ranking. The optional advisor can abstain. A panel can present the selector's decision without adding another scorer. |
| `tests/test-401-tool-grants.cjs:4`, `tests/test-402-session-start-cap.cjs:7`, `agents/chain-step-reviewer.md:9`, `data/framework-recipes.json:3`, `lib/core/framework-recipe/steps.cjs:87` | The release base carries optimization work, isolated reviewer instructions and the two pilot recipe rows. The recipe result records local or Theo provenance. Paint, expansion and prompt staging do not start any of these operations. |
| `ui/mos-face/hooks/theo-face.ts:3`, `ui/mos-face/hooks/face-events.ts:5`, `ui/mos-face/hooks/overview.ts:85` | Phase 380 pinned the canonical asset, linked expressions to observed events and folded pictures into words in small views. Preserve those contracts when enlarging Theo. |
| `ui/mos-face/README.md:39`, `ui/mos-face/README.md:57`, `ui/mos-face/tests/budget.test.ts:12` | The underlying Ask action can send a cleaned excerpt through the guarded route. Delivery states include an uncertain receipt. Render and prompt hooks have separate I/O budgets. |
| `scripts/build-mos-face.cjs:8`, `hooks/mos-face.json:1`, `package.json:25` | The installed plugin loads committed JavaScript from the root package. Editing only the walled source misses the installed path. |

The original beta.96 research worktree held 399 and 400 plus part of 401 and 402. The staged line added the isolated reviewer flag and the recipe module. Those files are present in the beta.97 release base used here. The historical roadmap's zero-plan entries are weaker evidence than the executable source.

## Terminal precedents

- Claude Code owns the composer and places native panes according to viewport and focus. Keep native buttons, a short AbovePrompt cue and an explicit focused detail entry. [Claude Code mod interface](https://code.claude.com/docs/en/plugins/mods/interface)
- Glow separates file discovery from reading and exposes familiar navigation help on demand. Apply that separation to overview and full details. [Glow TUI](https://github.com/charmbracelet/glow#the-tui)
- OpenCode exposes actions relevant to the current view and returns editor changes to the composer for submission. Let a person inspect and edit a selected command before sending it. [OpenCode TUI](https://opencode.ai/docs/cli/tui)

The supplied Awesome TUIs directory led to Lazygit. Its navigation keeps the selected task near the working surface and opens supporting detail on demand. Focus uses one primary action and an explicit detail control.

The Elm architecture guide separates model, view and update. Focus derives the visible words and eligible command together from room state. Activation checks that decision again before changing the draft. [Elm Architecture](https://guide.elm-lang.org/architecture/)

Charm's v2 release and upgrade guide describe declarative views and first-class inline rendering. Lip Gloss demonstrates grouping, alignment and padding. The focus view groups identity, goal and action, adding space where height permits and using text in short terminals. The native host still handles input and layout. [Charm v2](https://charm.land/blog/v2.md), [Bubble Tea upgrade guide](https://github.com/charmbracelet/bubbletea/blob/main/UPGRADE_GUIDE_V2.md), [Lip Gloss](https://github.com/charmbracelet/lipgloss)
