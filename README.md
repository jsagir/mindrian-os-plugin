<div align="center">
  <img src="assets/theo-mos-wordmark.gif" alt="Theo's changing face beside the m:os wordmark" width="260" />

  # MindrianOS

  **Decide where your research could help and what to test next.**

  `v2.0.0-beta.117` &middot; `114 commands` &middot; `BSL 1.1`

  [Website](https://mindrian-os.com) &middot;
  [Marketplace](https://github.com/jsagir/mindrian-marketplace) &middot;
  [Changelog](CHANGELOG.md)
</div>

## The job

When you have a result and no clear idea who needs it, MindrianOS helps you find the person with the problem, name the one assumption that could sink the idea, and pick the cheapest test of it.

- **If you do research:** find who could use your discovery and what progress they are trying to make.
- **If you work in tech transfer or manage a portfolio:** decide which disclosures to back, and keep the reasons on record.
- **If you run a program:** see which projects have evidence and which have only hope.

You talk it through with Larry in Claude. Larry is a thinking partner. He does not cheer. He asks the next question that your evidence cannot answer yet.

## Why this is hard

Most people who build something ask, "Who would want this?" That question gets you polite answers. People describe the product they already know.

The better question is, "What is this person trying to get done, and where do they get stuck?" A stated preference tells you about today's product. A job tells you about the progress someone is chasing, whether or not any product does it well yet. The gap between the two is where your research can help.

Think of it like a doctor. A patient who says "I want a stronger painkiller" has named a solution. A good doctor asks where it hurts.

## What a session looks like

**You:** We built a cheaper water sensor. I think field crews will switch.

**Larry:** Lower cost is a reason to look. Switching is a decision to test. What would make a crew replace the sensor it already trusts?

**You:** Probably if ours is accurate enough.

**Larry:** Then "accurate enough" is the claim everything rests on. Who decides what enough means, the crew or the person who signs off on their readings?

Then Larry offers a method from Theo, in plain words:

- Theo's Decision audit recipe.
- Step 1: write down the starting case before you collect any data.
- Watch for: a success rule that appears only after the results are in. Set the threshold first.

You leave with one named assumption, one test, and a note in your room that says why you chose it.

```mermaid
flowchart LR
  A[A result you care about] --> B[Who has the problem?]
  B --> C[Which assumption could sink it?]
  C --> D[Cheapest test]
  D --> E[Decision kept in your room]
```

## What you get

- **Larry, your thinking partner.** He finds the claim your argument leans on and asks about it.
  - `/mos:status --checks` shows which claims were checked against a source, and what each was checked against.
- **Theo, the method library.** Theo holds the Problems worth Solving (PwS) methods. Larry asks Theo which method fits your job, then applies its first step to your material in the same turn.
  - A method offer names its first step, its source, and a warning when one is known.
- **A room that remembers.** Your notes, decisions and files live together in a Data Room on your computer.
  - `/mos:ignite` starts a room, or picks it up again in a later session.
- **A room that tells helpers where to look.** Each room keeps two short guide files. AGENTS.md says where each kind of question is answered. ONTOLOGY.md says what the room's words mean.
  - Your own notes in those files are never changed. Larry proposes biases, assumptions to revisit and terms. You confirm each one on a card.

## New in 2.0.0-beta.117

- **Larry starts from your evidence.** He reads what your room already holds before he asks for more.
- **Safe to pick up after a break.** After an interruption Larry checks the current question, the evidence and the last confirmed result. If an action may already have happened, he checks its receipt before he tries again.
- **A correction does not wipe your work.** Observations that still hold stay. Only the claims that depended on the corrected point open again.
- **One good question for each need.** For a funding deadline, a saved lead, a feasibility limit or a six-perspective review, Larry asks the one question that would change your next decision, and says where to stop.
- **An optional outcome check.** `/mos:analyze-needs` and `/mos:qualify-opportunity` can score one unmet outcome from real survey counts: how important it is against how satisfied people are today. It runs on your machine. If a count is missing, the outcome stays unscored and Larry names the missing check.
- **Approval stays with the room you reviewed.** When you approve a Eureka pair screen, the approval is tied to that session and that room before anything is written or started.

Earlier, in 2.0.0-beta.115: every screen shows the same room, your room stays after `/clear`, and the room guide files use plain words. See the [changelog](CHANGELOG.md).

## Install

### Claude Code terminal

Use Node.js 22.18.0 or newer and a Claude plan or Console account that can run Claude Code.

```bash
npx @mindrian_os/cli
```

Or install from the marketplace:

```bash
claude plugin marketplace add jsagir/mindrian-marketplace
claude plugin install mos@mindrian-marketplace
```

Restart Claude Code and run `/mos:ignite`. [Install guide](https://mindrian-os.com/docs/install)

### Claude Desktop

In **Customize > Plugins**, add `jsagir/mindrian-marketplace` and install the `mos-desktop` entry. If you have a plugin ZIP, upload it there.

Use Cowork or the Code tab for room work. The Desktop install path is still being tested. [Install guide](https://mindrian-os.com/docs/install#desktop-and-cowork)

### Theo on its own

To try Theo without MindrianOS, open **Settings > Connectors > Add custom connector**. In Claude's Customize menu, look under **Connectors > Add**.

Enter `https://theo-context.onrender.com/mcp` and choose no sign-in. [Claude connector guide](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)

## Where to go next

Start with the job you have today:

| When you want to | Run |
|---|---|
| Find who needs your work and what for | `/mos:discover` |
| Turn a vague problem into a sharper question | `/mos:beautiful-question` |
| Test the assumption your idea rests on | `/mos:challenge-assumptions` |
| Keep what was said in a meeting | `/mos:file-meeting` |
| Turn one sentence into a one-page argument | `/mos:structure-argument` |
| Ask how the things in your room connect | `/mos:graph` |
| Check an idea against examples from real ventures | `/mos:grade` |
| Record a decision after a fresh reader objects to it | `/mos:commit` |
| Search outside sources, with each search shown first | `/mos:research` |
| Know what to do next in this room | `/mos:suggest-next` |
| Fix a setup problem | `/mos:doctor` |

<details>
<summary>More about the commands</summary>

- `/mos:structure-argument` can start without a room or a search. `/mos:structure-argument opportunity` maps opportunities and labels the source of each point. It files your picks as proposals after you approve.
- `/mos:commit` records a decision after you review objections from a fresh reader. If you skip the review, the room records that choice.
- `/mos:research` asks before it files findings. A failed search is reported as a failure.
- From a terminal, `mindrian-os doctor` runs the same checks as `/mos:doctor`.

To update, run `/plugin marketplace update` inside Claude Code. Then run `claude plugin update mos@mindrian-marketplace` in your terminal.

</details>

<details>
<summary>Eureka: links between fields</summary>

### Eureka

- `/mos:eureka` looks for links between ideas from different fields in your room. It needs no engine, and it files proposed opportunities only after your review.
- `/mos:eureka-portfolio` ranks linked ideas. Install its local measuring tool with `/mos:eureka enable`.
- The plugin does not download or include the Eureka engine by default. It lists 25 Eureka tools: 19 of them run the engine, 4 more manage the jobs that the engine starts, and 2 work without it.
- `/mos:eureka enable engine --setup` shows what the setup contacts and downloads before you approve it. `/mos:eureka enable engine --path` points to an engine you already have.
- Setup needs uv, Python 3.11 or newer and a model. Some tools also need Node.js 22 or newer.
- After setup the engine runs offline. It never installs anything by itself. It sees only the items you select, and your room text stays on your machine.
- `/mos:doctor` checks the setup. A live check of the engine itself is still open.

The installer can offer engine setup as an extra step. Its default answer is No. [Eureka engine guide](docs/integrations/mindrian-eureka-engine.md#set-up-the-engine)

</details>

<details>
<summary>Privacy and permissions</summary>

## Your room stays on your machine

- Your notes, decisions and meetings stay on your machine. Theo receives generic method requests, such as a method name or a problem type, and returns methods.
- A short, plain method question may go to Theo. The plugin replaces pasted text with `[pasted text kept local]`, logs what each call carried, and still blocks a real password or key.
- Room search builds its index on your machine, with no network call.
- When you use `/mos:file-meeting --audio`, the audio file leaves your machine and goes to Modulate (Velma) for transcription. It does not go to the Brain, the service behind Theo.
- Theo recognizes your installation by a random 32-character identifier. The plugin stores it locally, and it does not tell Theo who you are. [Install identity](docs/THEO-INSTALL-ID.md)
- Rooms are saved under `~/MindrianRooms/` by default. Session state is kept in `./.mindrian/`.
- Claude Code can ask you to approve shell commands. Set which commands it may run in `~/.claude/settings.json`. [Permissions template](docs/settings-template.json)

</details>

<details>
<summary>How it works</summary>

- **Plugin.** This repository ships Larry, the commands and the skills that run in Claude.
- **Theo.** Larry asks Theo's remote service for a method, then applies it on your machine. If no method fits, Larry says so.
- **Room.** You own the files. You approve, reject with a reason, or defer each proposed decision.
- The first method request registers the installation automatically. A manual key takes priority. [Theo setup](docs/install/BRAIN-SETUP.md)
- You can connect your own Neo4j Aura instance for an optional room graph. [Architecture guide](docs/ARCHITECTURE-DEEP-DIVE.md#connector-awareness)
- Claude Code runs hooks and local scripts. In Claude Desktop, use Cowork or the Code tab for the local room. [Theo architecture](docs/THE-BRAIN.md)

</details>

<details>
<summary>License</summary>

MindrianOS is source-available under the Business Source License 1.1 (BSL 1.1). See the [license](LICENSE) for the copyright notice, permitted uses and commercial license terms.

</details>
