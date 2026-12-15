# Counsel brief: Phase 412 (Appendix D entry 45 Amendment 1, entry 48)

Status: DRAFT for counsel. Neither entry is in force.

DRAFT pending Canon Custodian signature (plan 412-20)

The owner, as Canon Custodian, reads and signs this brief with the canon text at the Phase 412 sign-off before it goes to counsel. The canon text it describes is Appendix D entry 45 Amendment 1 and entry 48 of docs/MINDRIAN-CANON.md (canon v1.31).

**History.** On 2026-12-02 you approved, with conditions, a channel (entry 45) to send fixed job codes to Theo, our method server. It is not in force yet. This brief asks you to confirm how we meet your conditions, and asks two new questions. The two channels are separate decisions: the job channel can go live without the words channel.

**How a request travels, in full.** The plugin on the person's computer sends one HTTPS request to Theo, hosted by Render. The request carries: the address `theo-mcp.onrender.com/mcp`; a random install number (32 hex characters, made from nothing about the person or the machine, the same for every request from one install); the runtime's standard software name; and the body, which names one Theo tool and its arguments. Render logs, for each request, the method, status, host, path, the sender's IP address, a Render request number, the software name, timing and size; we saw no body in its logs. Theo then reads its method database, hosted by Neo4j Aura. Render and Aura are Theo's subprocessors.

**What we ask.**
1. Confirm that the job-key route may go live as amended (Theo reads that already exist, three fixed values).
2. May the job code travel together with the shape packet you already allowed?
3. Rule on a new channel (entry 48) that would send the person's own need sentence to Theo to find a method.

**The job key, in one picture.** A librarian can pick the right shelf first if you say what job you are doing. We say the job as a code from a fixed list of 20 (for example `prepare-pitch`), a section code from a fixed list of 12 that follows from the job code alone (so it says nothing about where the person is working), and a random ticket number that changes for every request (Theo's form requires it, and Theo hands it back). No names, no text, no file. The plugin builds these three values itself at the moment it sends, and does not send such values when another part of the plugin supplies them. If the AI model writes such values into a request itself, the plugin records it in one disclosure line and the request goes on (owner ruling 2026-12-15).

**What changed since your approval.**
- The route is Theo reads that already exist, not a new one.
- Two of those reads used to pass the job code on to the Aura database. After this phase Theo uses the job code in its working memory for that one request. Theo's audit records everything Theo hands to its database software, and the job code is not there. The audit does not see inside Aura or Render; their log settings are written down for you in the evidence pack.
- Every new Theo version runs that audit. Only a version that passed carries a pass mark. Once the go-live step is done, Render deploys a Theo version only after its checks pass; before that step, Render deploys every change at once.
- Before each request with a job code, the plugin checks that it is talking to the hosted Theo, a version built from committed code, and a version with the pass mark. It reuses that check for at most 60 seconds. Theo also checks its own pass mark on each request and refuses the job code without it.
- One gap remains, and the owner accepts it in writing at sign-off: if Render rolls back to a Theo version older than these changes within 60 seconds of a passed check, that old version has no per-request check and passes the job code on to its database.
- A room in the medicine domain, a room the plugin cannot read, and a session with no room never send a job code.

**The combination question.** The shape packet you allowed on 2026-11-08 holds fixed-list values only (stage, role, domain, constraint categories). Under this design a request carries the job code or the shape packet, never both. Question: is the job code plus the shape packet, plus the install number above, still not linkable to a person? Our reading is that fixed lists with no free text are not linkable, but entry 45 asks you to decide combinations.

**The evidence you will see before go-live.** Section 8 of the design, each item tied to the exact Theo version that goes live.

**The words channel.** A person types "I need to show investors the market is real". Since the owner ruling of 2026-12-15 the plugin does not stop such a sentence: when the AI model puts it in a request, the plugin records it in one disclosure line and sends it. The new channel would send the person's first-person sentence to four Theo tools: the method search, the bottleneck finder, the whitespace finder and the persona card (the card is made without any person's name).
- What Theo does with the words: on the method search it turns them into search terms and word groups and sends them to the Aura database; in meaning mode it also sends a number list (a vector) made from the words. The audit records this on purpose, and the pass mark does not cover it. On the bottleneck and whitespace finders, Theo ranks by the words in its own memory, and the audit shows the words do not reach the database software. You must rule on this.
- Alternative A (not built): Theo searches a copy of its method index inside its own process, so the words never leave Theo.
- Alternative B (not built; a Theo-side item outside this phase; we ask you to rule on it first): Theo fetches a candidate set from its database using only the problem type, a fixed value already allowed, then compares the sentence with those candidates in its own memory using its local meaning model. No term, word group, vector or job code leaves Theo.
- Controls in every form: shipped off and invisible to the AI model while off, turned on only by a plugin release, only the plugin's own tools can use it, a length cap, and separate checks for a bound room whose folder can be read, place names, emails, identifiers, keys, protected words such as "confidential", unknown proper names and the person's own room words, and no files attached. Since the owner ruling of 2026-12-15 the checks run in a fixed order, the first failed check is recorded in one disclosure line, and no check stops a request.
- We ask you to rule on: which form may go live, under which retention, and whether the clinical and regulated personas (HIPAA, FDA Part 11, IRB, attorney-client) must keep it off.

**What stays the same.** Part 8 text does not change. Neither channel in this brief attaches room content, meetings, files or decisions to a Theo request. When the plugin guard finds such text in a method request, it does not stop the request (owner ruling 2026-12-15); it records the request in one disclosure line.

## Appendix A: fixed values on the job route

The job route sends one object `nest` with exactly three values. No other key is sent.

**`job_id`.** One of the 20 job ids in docs/legal/job-key-fixed-values-annex.md section 1. The list is pinned from Theo `nest_contract`.

**`section_kind`.** One of these 12 section kinds, in Theo order (pinned from Theo `nest_contract`):

1. `problem-definition`
2. `market-analysis`
3. `solution-design`
4. `business-model`
5. `competitive-analysis`
6. `team-execution`
7. `legal-ip`
8. `financial-model`
9. `opportunity-bank`
10. `funding`
11. `strategy`
12. `personas`

The plugin derives `section_kind` from `job_id` alone, by one fixed rule: the first section kind in the list above whose main job is that job id, and `strategy` for a job id that is the main job of no section kind. It never reads the section the person works in. So each job id always gives the same section kind:

| `job_id` | `section_kind` sent |
|---|---|
| `audit-room` | `strategy` |
| `build` | `strategy` |
| `compare-options` | `strategy` |
| `connect-domains` | `strategy` |
| `decide-pursue` | `strategy` |
| `design-solution` | `solution-design` |
| `explore` | `opportunity-bank` |
| `file-meeting` | `strategy` |
| `find-bottleneck` | `strategy` |
| `find-problem` | `problem-definition` |
| `model-business` | `business-model` |
| `model-finances` | `financial-model` |
| `navigate` | `strategy` |
| `plan-execution` | `team-execution` |
| `prepare-pitch` | `strategy` |
| `protect-assets` | `legal-ip` |
| `surface-contradiction` | `strategy` |
| `temporal-correction` | `strategy` |
| `understand-market` | `market-analysis` |
| `validate-idea` | `strategy` |

Three section kinds (`competitive-analysis`, `funding`, `personas`) are on the closed list but no job id gives them today.

**`request_id`.** A lowercase UUID version 4, minted by the plugin for each request and never stored. It must match this pattern:

`^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`

The annex docs/legal/job-key-fixed-values-annex.md predates the nest route; it is revised after counsel answers this brief.

Counsel: ______________________   Date: ____________   Signature: ______________________
