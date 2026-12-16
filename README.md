<div align="center">
  <img src="assets/theo-mos-wordmark.gif" alt="Theo's changing face beside the m:os wordmark" width="260" />

  # MindrianOS

  **Decide where your research could help and what to test next.**

  [Website](https://mindrian-os.com) &middot;
  [Marketplace](https://github.com/jsagir/mindrian-marketplace) &middot;
  [Changelog](CHANGELOG.md)
</div>

## The job

- If you do research, find who could use your discovery and what they need.
- If you work in tech transfer or manage a research portfolio, decide which disclosures to back and why.
- Talk it through with Larry in Claude. He helps you question your assumptions and choose what evidence to gather next.

## What it looks like

**You:** We built a cheaper water sensor. I think field crews will switch.

**Larry:** Lower cost is a reason to look. Switching is a decision to test. What would make a crew replace its current sensor?

- Theo's Decision audit recipe (PwS-approved).
- Step 1: Recompute the starting case (Assumption Challenging, general method).
- Watch for: The criterion first appears after the experiment. Avoid it: Specify the metric and thresholds before collecting results (a source states this, not reviewed, one source).

## What you get

- **Larry, your thinking partner.** He asks questions that help you see where your reasoning needs evidence.
  - Use `/mos:status --checks` to see which claims have been checked against a source.
- **Theo recipes.** Theo brings the Problems worth Solving (PwS) method. Larry offers a fitting recipe once per room and job.
  - The offer gives a first step, its source and a warning when one is available. Ask for the full recipe.
- **A room that remembers.** Keep your notes, decisions and files together on your computer.
  - Run `/mos:ignite` to start a room or resume it in a later session.
- **A room that tells helpers where to look.** Every room keeps two short guide files: AGENTS.md says where each kind of question is answered, and ONTOLOGY.md says what the room's words and record kinds mean.
  - Your own notes in those files are never changed. Larry proposes the room's biases, assumptions to revisit and terms; you confirm them on a card.

## New in 2.0.0-beta.111

- When you name a method, Larry brings Theo's checked claims about it, your own method notes first.
- Larry opens a room card from your first message and offers a filing card at natural pauses; only what you tick is filed.
- Choices come as cards. A named method runs with Theo in the same turn: its steps, their source and step 1 applied to your material.
- Ask for a method in your own words: when Theo finds it by meaning, Larry runs a sure match at once, shows close matches as one choice card, and says plainly when a name has no match.
- Theo now puts the methods that serve your job first, and Larry says why in plain words. The job key adds only fixed job codes, never your words.

## Install

### Claude Code terminal

Use Node.js 22.18.0 or newer and a Claude plan or Console account that can run Claude Code.

```bash
claude plugin marketplace add jsagir/mindrian-marketplace
claude plugin install mos@mindrian-marketplace
```

Restart Claude Code and run `/mos:ignite`. The one-command installer is `npx @mindrian_os/cli`. [Install guide](https://mindrian-os.com/docs/install)

### Claude Desktop

In **Customize > Plugins**, add `jsagir/mindrian-marketplace` and install the `mos-desktop` entry. If you have a plugin ZIP, upload it there.

Use Cowork or the Code tab for room work. The Desktop install path is still being tested. [Install guide](https://mindrian-os.com/docs/install#desktop-and-cowork)

### Theo connector

To try Theo on its own, open **Settings > Connectors > Add custom connector**. In Claude's Customize menu, look under **Connectors > Add**.

Enter `https://theo-context.onrender.com/mcp` and choose no sign-in. [Claude connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)

## Details

<details>
<summary>Commands and updates</summary>

- `/mos:discover` explores who needs your work and what they need it for.
- `/mos:beautiful-question` reframes the problem.
- `/mos:file-meeting` files a transcript you provide.
- `/mos:graph` asks a question about the links in your room.
- `/mos:grade` checks an idea against examples from real ventures.
- `/mos:structure-argument` turns one sentence into a one-page argument. It can start without a room or a search.
- `/mos:structure-argument opportunity` maps opportunities and labels each point's source. It files your selections as proposals after you approve.
- `/mos:commit` records a decision after you review objections from a fresh reader. If you skip the review, the room records that choice.
- `/mos:research` shows each search before it runs and asks before filing findings. A failed search is reported as a failure.
- Run `/mos:doctor` for help, or `mindrian-os doctor` from a terminal.

To update, run `/plugin marketplace update` inside Claude Code. Then run `claude plugin update mos@mindrian-marketplace` in your terminal.

</details>

<details>
<summary>Eureka</summary>

### Eureka

- `/mos:eureka` looks for links between ideas from different fields in your room. It needs no engine and files proposed opportunities after review.
- `/mos:eureka-portfolio` ranks linked ideas. Install its local measuring tool with `/mos:eureka enable` (about 380 MB).
- The plugin does not download or include the Eureka engine by default. It lists 24 Eureka tools, and 22 of them need the engine.
- Run `/mos:eureka enable engine --setup` to see what the setup contacts and downloads before you approve it. Use `/mos:eureka enable engine --path` to point to an engine you already have.
- Setup needs uv, Python 3.11 or newer and a model. Some tools also need Node.js 22 or newer.
- After setup, the plugin starts the engine offline. The engine never installs anything by itself.
- The engine sees only the items you select, and your room text stays on your machine.
- Use `/mos:doctor` to check setup. A live check of the engine itself is still open.

The installer can offer engine setup as an extra step. Its default answer is No. [Eureka engine guide](docs/integrations/mindrian-eureka-engine.md#set-up-the-engine)

</details>

<details>
<summary>Privacy and permissions</summary>

## Your room stays on your machine

- Under [Part 8](docs/MINDRIAN-CANON.md#part-8---the-graph-boundary-security-constitution), your notes, decisions and meetings stay out of the Brain.
- The Brain receives generic method requests, such as a framework name or problem type, and returns methods.
- A short, plain method question may go to the Brain. The plugin replaces pasted text with `[pasted text kept local]` and blocks passwords, keys and words from your room.
- MindrianOS makes the embeddings for room search on your machine without a network call.
- When you use `/mos:file-meeting --audio`, the audio file leaves your machine and goes to Modulate (Velma). It does not go to the Brain.
- The Brain uses a random 32-character identifier to recognize your installation. The plugin stores it locally and the identifier does not tell the Brain who you are. [Install identity](docs/THEO-INSTALL-ID.md)
- MindrianOS saves room content under `~/MindrianRooms/` by default and keeps session state in `./.mindrian/`.
- Claude Code can ask you to approve shell commands. Set which commands it can run in `~/.claude/settings.json`. [Permissions template](docs/settings-template.json)

</details>

<details>
<summary>How it works</summary>

- **Plugin.** This repository ships Larry, the commands and the skills that run in Claude.
- **Brain.** Larry asks Theo's remote service for a method, then applies it locally. If no method is available, Larry says so.
- **Room.** You own the files. You can approve, reject with a reason, or defer a proposed decision.
- The first method request registers the installation automatically. A manual Brain key takes priority. [Brain setup](docs/install/BRAIN-SETUP.md)
- You can connect your own Neo4j Aura instance for an optional room graph. [Architecture guide](docs/ARCHITECTURE-DEEP-DIVE.md#connector-awareness)
- Claude Code runs hooks and local scripts. In Claude Desktop, use Cowork or the Code tab for the local room. [Brain architecture](docs/THE-BRAIN.md)

</details>

<details>
<summary>License</summary>

MindrianOS is source-available under the Business Source License 1.1 (BSL 1.1).

See the [license](LICENSE) for the copyright notice, permitted uses and commercial license terms.

</details>
