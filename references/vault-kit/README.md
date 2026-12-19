# Obsidian vault kit

When you export a Data Room with `/mos:vault`, you want it to open in Obsidian already looking like MindrianOS: the De Stijl theme on, the graph coloured by section, and note templates ready. This folder is that kit.

It is a set of static files. `/mos:vault` copies them as they are into the exported vault's `.obsidian/` folder (`scripts/vault-export-orchestrator.cjs` uses rsync, or a plain copy when rsync is missing). Nothing here is generated or filled in at copy time, so what you see in this folder is exactly what lands in the vault.

## Contents

| Source | Lands in the vault at | What it does |
|---|---|---|
| `snippets/mindrian-destijl.css` | `.obsidian/snippets/mindrian-destijl.css` | The De Stijl dark theme (297 lines) |
| `appearance.json` | `.obsidian/appearance.json` | Turns the snippet on, sets dark mode and fonts |
| `app.json` | `.obsidian/app.json` | Sensible defaults: live preview, shortest links |
| `graph.json` | `.obsidian/graph.json` | 12 section colour groups, unresolved links hidden, arrows shown, and a tuned force layout (link distance 180, centre strength 0.4, repel strength 12) |
| `templates/new-artifact.md` | `.obsidian/templates/new-artifact.md` | A content note |
| `templates/new-meeting-note.md` | `.obsidian/templates/new-meeting-note.md` | A meeting note |
| `templates/new-team-profile.md` | `.obsidian/templates/new-team-profile.md` | A team profile |
| `templates/new-xref.md` | `.obsidian/templates/new-xref.md` | A cross-reference note |

The four templates use the same frontmatter fields as the notes MindrianOS files, so a note you start in Obsidian fits the room.

## Change the kit

- Edit the file here, never in an exported vault. The next `/mos:vault` export carries the change.
- Keep every file static. If a value must depend on the room, it belongs in the export script, not in this folder.
- After a change, export a test room with `/mos:vault` and open it in Obsidian to see the result.
