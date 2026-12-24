# MindrianOS ↔ Eureka local graph engine

MindrianOS owns the canonical room graph, authorization, source resolution, review, and persistence. Eureka engines receive only a MindrianOS-selected projection and return analysis; they do not open `room.db` or write accepted knowledge.

## System boundary

The local graph is part of MindrianOS. It is the authoritative, room-scoped knowledge substrate that the engines work against; it is not an Eureka-owned graph and is not a second graph that must be synchronized.

```text
MindrianOS local graph
  ├─ resolves room, node identity, evidence, permissions, and accepted state
  └─ creates a bounded, versioned projection
          ↓
Eureka engine(s)
  ├─ analyze the supplied snapshot using their specialized methods
  └─ return findings, uncertainty, and candidate relationships with lineage
          ↓
MindrianOS
  ├─ resolves cited references against the current graph
  ├─ applies its review and authorization rules
  └─ records only approved changes in the local graph
```

This keeps each engine useful without giving it independent authority over MindrianOS knowledge. A result is valid only for the projection's `scope_id` and `snapshot_id`; if MindrianOS cannot resolve its references or the underlying snapshot has changed, it must be rechecked before acceptance. The same contract applies whether an engine is called through MCP or run from the CLI: CLI output must retain the MindrianOS lineage envelope when it returns to the host.

| Responsibility | Owner |
| --- | --- |
| Canonical local graph, stable IDs, room isolation, and accepted knowledge | MindrianOS |
| Selecting and authorizing graph context | MindrianOS |
| Engine-specific analysis and candidate generation | Eureka engines |
| Evidence/reference resolution and human review | MindrianOS |
| Accepting and persisting graph changes | MindrianOS |

## Theo and Eureka interoperation

Theo and Mindrian Eureka are separate capability systems. They meet at MindrianOS's local graph and typed host contracts; neither is required to call the other, and there is no mandatory Theo-to-Eureka workflow. MindrianOS can invoke Theo methods or Eureka capabilities independently, or sequence them when a particular investigation benefits from it.

Theo provides methodological reasoning: it can help frame an investigation, distinguish Wicked, undefined, ill-defined, and well-defined problem types, select a method, and identify missing evidence or the next instrument. MindrianOS applies its own authorization rules when exposing method handles; room text, node IDs, and room names remain local.

Eureka engines provide specialized analysis. When an engine needs room knowledge, MindrianOS supplies a bounded authorized graph projection; Eureka returns candidate signals with capability identity, scope/snapshot lineage, limitations, and uncertainty. MindrianOS resolves references against the current graph and routes consequential changes through its human review gate. Theo and Eureka results retain their own provenance; a combined interpretation is optional and must not erase which system produced each result.

For a Wicked problem, Theo may help map the system, stakeholders, and competing frames; Eureka may independently examine bounded graph evidence for cross-domain leads or future-facing opportunity candidates. MindrianOS may combine these outputs if useful, but no fixed order is required. The outputs remain falsifiable candidates and possible research instruments, not claimed solutions.

Capability IDs and CLI command names remain stable protocol identifiers. Human-facing labels and JTBD descriptions should explain what each engine does and when it is useful, without implying that the engines must be run as one workflow or that an experimental engine validates discoveries or writes MindrianOS knowledge.

Engines may propose useful structure or relationships, but a proposal never becomes graph truth merely because an engine returned it. This is especially important for cross-domain or wicked-problem discovery: the engine can surface a connection outside the current focus, while MindrianOS remains responsible for checking access, provenance, contradictions, and review state.

## MCP operations

The planned `thesis.read_prior` catalog entry has an exact MindrianOS host path: `rs_thesis_read` reads one prior Reverse Salient thesis from the bound or operator-pinned local room using the read-only database boundary. The existing `/mos:rs-thesis <discovery_id>` remains the CLI route. This does not add an Eureka route or change the catalog readiness; the discovery remains local user data and never goes to Brain.

The blocked `experts.find_for_topic` catalog entry has a partial MindrianOS host path: `rs_experts_find` (MCP) and `/mos:rs-experts <topic>` search literal topic terms against paper titles and abstracts already stored in the selected room, then return linked author and institution references. Results disclose scan/output omissions and remain local. This does not search an external directory, establish current expertise, or authorize outreach; the Eureka capability remains blocked.

- `eureka_graph_project` reads explicit node IDs from the bound room through MindrianOS navigation. It returns the snapshot, stable graph references, scope/snapshot IDs, and omission metadata. It does not call an engine.
- `eureka_graph_analyze` performs the composed local path for `graph.explore_local_relationships`: project the explicit node-ID set, invoke Eureka's stdio MCP workflow, and return proposals bound to the same room scope and snapshot. Results are proposed and unevidenced, and must go through MindrianOS evidence resolution and review before filing.
- `eureka_graph_propose_relationships` exposes Eureka's stable `graph.propose_relationships` alias over the same authorized snapshot path, preserving that capability identity in its result.
- `eureka_graph_map_neighbourhoods` performs the composed local path for SME structural mapping. It requires distinct base and target node IDs that are both included in the explicit projection; returned correspondences remain proposed and unevidenced.
- `eureka_graph_prepare_artifacts` projects explicit node IDs and invokes Eureka's `graph.prepare_artifact_bundle` method. Its versioned result carries source-linked text artifacts, hashes, `scope_id`, and `snapshot_id` for downstream RS/HSI and other artifact-based engines. It prepares input but does not start those downstream analyses.
- `eureka_graph_opportunity_scout` is the compatibility convenience call that screens an explicit local graph selection for candidate pair leads using Eureka's RS+HSI scout. It waits for the local job, honors host cancellation, and does not claim comprehensive opportunity discovery or write accepted graph/portfolio state. Eureka persists the local job/result and may write derived vectors to its local embedding cache. For non-blocking use, call `eureka_graph_prepare_artifacts`, then `eureka_capability_start` with `opportunity.synthesize_discovery_signals`, and continue with the job lifecycle tools below.
- `eureka_graph_genesis_plan` composes the explicit graph projection, artifact preparation, and Eureka's local Genesis planner. It returns a source-manifest-bound plan for Theo/MindrianOS review; it does not search, call a model, persist an ICM run, or write the graph.
- `eureka_hsi_interpret_whitespace` accepts zones and 2D coordinates from the upstream HSI stage, requires every referenced framework/artifact to be selected in `node_ids`, and derives `ADDRESSES_PROBLEM_TYPE` plus `FEEDS_INTO` inputs from those selected MindrianOS graph edges. It preserves Wicked as its own problem type and returns a scope/snapshot-bound interpretation; it does not infer type from text or write the graph.
- `eureka_graph_backtest` evaluates relationship methods against dated edges in an explicit node selection. It passes only allowlisted edge timestamps and returns an evaluation bound to the MindrianOS scope/snapshot; missing dates remain an explicit `insufficient_data` result.
- `eureka_graph_score_surprise` reads untruncated claim text from selected MindrianOS nodes and combines it with caller-supplied prior/posterior probability vectors. It returns scope/snapshot-bound review triage; it does not generate probabilities or determine claim truth.
- `eureka_graph_compare_topics` constructs two non-overlapping corpora from selected graph-node text and returns index-to-node mappings with the Eureka topic comparison.
- `eureka_graph_rank_paths` verifies every supplied ordered node/edge path against the same selected MindrianOS snapshot, then ranks those verified paths using bounded edge confidence/evidence metadata. It does not search for paths.
- `eureka_graph_package_relationships` packages caller-proposed relationships only after endpoints and evidence resolve to selected graph nodes, including explicit Evidence nodes. It returns pending proposals for MindrianOS review and never accepts or writes them.
- Five standalone graph-relation services each have their own tool over the bound room: `eureka_graph_find_shared_neighbor_gaps` (`graph.find_structural_gaps`: `min_common`, `hub_cap`, `top`), `eureka_graph_find_network_holes` (`graph.find_network_holes`: `rounds`, `seed`, `hub_cap`, `cycle_limit`, `top`, `include_persistence`; at most 1,200 nodes and 6,000 edges), `eureka_graph_find_community_bridge_pairs` (`graph.find_bridge_pairs`: `seed`, `top`, `per_node`, `min_betweenness`), `eureka_graph_assess_category_edge_patterns` (`graph.assess_edge_atypicality`: `category_attribute`, `shuffles`, `seed`, `use_label`), and `eureka_graph_find_similar_unlinked_items` (`graph.find_semantic_gaps`: `text_label`, `min_similarity`, `top`). Each takes explicit `node_ids`, projects them from the session-bound room, and sends `{snapshot, ...options}` to the local Eureka MCP; no room path or graph object is accepted. A result is returned only when the engine echoes the exact capability ID, room `scope_id` and `snapshot_id`; a missing, null, empty, or different value is refused as `engine_lineage_mismatch`. An engine `invalid_input`, `failed`, `blocked`, `cancelled`, or `expired` status returns a typed `engine_<status>` refusal with fixed text. Results carry top-level `partial` and `projection_omissions`, `review_required: true`, and `persistence: 'none'`; the candidates are algorithmic leads, not accepted knowledge. These tools do not call Theo and do not depend on it.
- `eureka_capability_run` is the catalog-driven entry point for the wider Eureka catalog. It checks the live readiness record and packaged schemas, then invokes the capability's advertised MCP route for entries marked `experimental` or `host_brokered`; planned/blocked entries and unknown MCP routes are refused. The caller supplies the request in the exact schema shape. This general entry point does not project room data: use the graph-scoped tools above for supported graph flows, or prepare and authorize structured input in MindrianOS before calling it. Async RS routes persist local Eureka job state even though the result is never accepted into MindrianOS knowledge.
- `eureka_capability_start` starts a catalogued asynchronous capability and retains the same Eureka MCP worker process in MindrianOS. Use `eureka_capability_job_status`, `eureka_capability_job_result`, and `eureka_capability_job_cancel` with its returned job ID. Eureka stores job metadata and results in `jobs.sqlite3` under `MINDRIAN_EUREKA_DATA_DIR`, or by default `~/.local/share/mindrian-eureka`; the data directory is mode 0700 and the job database is mode 0600 where supported. Job rows expire after 30 days, and the saved request is cleared on terminal completion. RS pair jobs may also write derived vectors, never raw text, to `embeddings.sqlite3` in that data directory; this LRU cache is size-capped at 1 GiB and can be cleared with Eureka's `scout_clear_embedding_cache` tool. A live job is held by the MindrianOS MCP process that started it. After a host restart a finished job can still be read through its saved record (see the next section), but a run does not resume. Unknown job IDs return `job_session_not_found`. A process retains at most eight jobs; each session expires after 30 minutes and requests cancellation.

### Set up the engine

The plugin does not download or include the engine on its own. The engine is private for now and not publicly available yet, so you use a `mindrian-eureka` folder that you already have (`--path`, below). The one-step `--setup` is closed until the engine is public. `/mos:eureka enable engine` finds it, keeps it as a saved setting, checks it and prepares it. `uv` must be available on `PATH`; synchronous calls start a local Eureka MCP process for each call, while asynchronous job lifecycle calls keep their worker-owning process open across status/result/cancel requests. The bridge does not accept a command or path from tool arguments.

The supported flow (each flag belongs to `/mos:eureka enable engine`):

- `--check` (the default) reports whether the engine is set up. `--check --deep` also runs the engine own health check, offline.
- `--path FOLDER` saves an engine folder that you already have (an absolute path).
- `--forget` removes the saved setting only. It deletes no data, cache or environment folder.
- `--data` lists what the engine writes and reads, with sizes. It deletes nothing.
- `--sync` prepares the Python packages after you approve a grant card (`--approved-via cli` or `gate`). `--extras LIST` picks the package groups: `modern-encoder`, `reference-encoder` and `hmm`. The group `mcp-server` is always included.
- `--setup` is the one-step setup (Phase 395 plan 11). It is not offered for now (owner ruling 2026-12-23). One constant decides: `ENGINE_DOWNLOAD_AVAILABLE` in `lib/core/eureka/eureka-engine-enable.cjs`. While it is false, `--setup` without `--approved-via` prints one sentence and runs nothing (exit 1), the check and the installer do not name the setup, and `--eureka` in the installer prints the same sentence. The rest of this item describes the setup when the constant is true. Without `--approved-via` it prints a card and runs nothing (exit 2). With `--approved-via cli` or `gate` it runs the engine's own setup script from github.com/jsagir/mindrian-eureka (Apache-2.0; the repository is private for now, owner 2026-12-23, so the download answers 404 until it opens and the setup says that the engine is not publicly available yet): `scripts/setup-mindrianos.sh` on macOS and Linux, `scripts/setup-mindrianos.ps1` on Windows. The script is pinned per MindrianOS release (owner ruling 34): the constant `EUREKA_SETUP_COMMIT` in `lib/core/eureka/eureka-engine-enable.cjs` holds the full commit, and both script addresses are built from it. The pin fixes the setup steps, not the engine code: the script itself clones or updates the engine at its newest `main`. The script installs uv when it is missing, clones or updates the engine at `~/.mindrian/eureka-engine`, runs `uv sync` with `mcp-server` and `modern-encoder`, downloads the model all-MiniLM-L6-v2 to the Hugging Face cache, sets `MINDRIAN_EUREKA_RS_MODEL_PATH` and runs the engine health check. On macOS and Linux it sets that variable in `~/.bashrc` and `~/.zshrc` when they exist: it deletes every line that holds the name, adds one line, and keeps the old file as `~/.bashrc.bak` or `~/.zshrc.bak`, which replaces a file with that name. So before the run the plugin copies an existing `.bak` file to `<name>.bak.mindrian-<UTC time>`, and the card names every one of these changes, also the uv cache, the uv-managed Python 3.12 and the changes that the uv installer makes to PATH. On Windows it sets the variable as a user setting. On macOS and Linux the plugin downloads the script to a temporary file, checks it, then runs it (no `curl | bash` pipe). Its last line is `EUREKA_SETUP: OK <folder>`, `EUREKA_SETUP: OK engine-only <folder>` or `EUREKA_SETUP: FAIL <step> <reason>`, where the step is tools, download or unavailable (both from the plugin runner), engine, packages, model, doctor or connect. The plugin reads that line from stdout only. At the timeout (30 minutes) the plugin stops the setup and every process that it started. On OK the plugin saves the folder as `--path` does and prints the check. The setup child gets an allowlisted environment with no `CLAUDE_` variable and no room data. The terminal installer `npx @mindrian_os/cli` offers the same step after the install. By the owner ruling of 2026-11-16 ("card first, then go"), `--eureka` prints the card and asks y/N in a terminal; with no terminal it prints the card and a line that names `--eureka --yes`, and runs nothing. `--eureka --yes` runs after the card without the question. `--no-eureka` skips the step and wins over `--eureka`. Before this step existed, an owner ruling of 2026-11-06 kept the engine out of the install because it had no licence; the engine now has the Apache-2.0 licence, and the owner asked for this fetch, with consent, at install. The repository itself is private for now, so the step stays closed until it opens.

Lookup order. The plugin looks for the engine in this order: the environment variable `MINDRIAN_EUREKA_ROOT` (an override, for example for a developer launch), then the saved setting file `~/.mindrian/eureka-engine.json`, then the folder `~/.mindrian/eureka-engine`. The saved setting is not exported to a shell. A folder without the engine `pyproject.toml` is refused. The saved setting is a file under the home folder, so a host that reads the same home folder finds it with no variable (the installed-layout test simulates a Desktop-shaped launch this way; a real Desktop launch and a real Cowork session were not run). Where the saved setting is not found, the engine tools answer that the engine is not set up.

Setup has three parts, and a package sync gives only the first:

1. The Python packages, from `--sync` (or from the one-step `--setup` when it is open).
2. A model folder. You place one yourself. When the one-step `--setup` is open, the approved run downloads one (all-MiniLM-L6-v2, to the Hugging Face cache). The engine never downloads a model by itself, and a package sync gives no model weights. Point `MINDRIAN_EUREKA_RS_MODEL_PATH` at the folder, or use a Hugging Face cache folder.
3. Node.js 22 or newer, for some workers.

The check runs `uv --version`, `uv python find --no-project`, `node --version` and a read of the installed package groups. It needs uv and a Python that meets the engine `requires-python` (the engine states 3.11 or newer at the time of this decision).

The grant card lists the hosts that `--sync` could reach: `pypi.org` and `files.pythonhosted.org`, plus `download.pytorch.org` when you choose an encoder group. The `hmm` group is built from source and needs a compiler. github.com is not contacted, because Python downloads are off (`--no-python-downloads`). The sync is the one step that uses the network.

Safety flags. Every engine start (the graph workflows, the generic capability call, the async job start and the opportunity scout) passes `--no-sync`, `--offline`, `--locked` and `--no-python-downloads` in the uv arguments, and the child environment holds `UV_OFFLINE`, `HF_HUB_OFFLINE` and `TRANSFORMERS_OFFLINE` set to `1`. A partial setup becomes a typed answer and never an install. The host setting `MINDRIAN_EUREKA_ALLOW_NETWORK=1` lifts `--no-sync`, `--offline`, `--no-python-downloads` and the three variables, and keeps `--locked`. The variable is never passed to the child.

What gets written. The sync writes the `.venv` inside the engine folder. At run time, according to the engine audits (not measured by the plugin), the engine writes `jobs.sqlite3` under `~/.local/share/mindrian-eureka` (`MINDRIAN_EUREKA_DATA_DIR`) and `embeddings.sqlite3` under `~/.cache/mindrian-eureka` (`MINDRIAN_EUREKA_CACHE_DIR`), even for a graph-only call. `--data` lists them. `--forget` removes only the saved setting.

Answers. Every refusal carries `engine_state`, `cause`, `fix` and a `message`. The engine states are absent, present and broken.

| Situation | reason | engine_state | cause |
| --- | --- | --- | --- |
| Nothing saved, no variable | `engine_not_configured` | absent | none |
| Folder or setting unusable | `engine_checkout_unavailable` | broken | `checkout_missing`, `pyproject_missing`, `pointer_unreadable` (the check and `--path` also report `project_name_mismatch`) |
| Engine cannot start | `engine_unavailable` | broken | `uv_missing`, `python_missing`, `env_not_synced`, `lock_stale`, `engine_start_failed` |
| Engine present, one route needs a package group | `engine_extra_missing` | present | `extra_missing` (route_state `needs_extra`; the fix names the `--sync --extras` line) |
| Engine present, one route needs a model | `engine_model_missing` | present | `model_missing` (route_state `needs_model`) |
| Engine present, one route needs Node.js | `engine_node_missing` | present | `node_missing` or `node_too_old` (route_state `needs_node`) |

One refusal has no engine state. When the engine reports that it could not read a request, the answer has reason `engine_request_unreadable` and the message "The request could not be read. Nothing was started." For the invalid-request code the message is only "The request was not accepted.": the engine can refuse a request that it did read, and that code alone does not show that nothing was started. An approved pair-screen start that ends with the invalid-request code stays `start_unknown`. It has no `engine_state`, no `cause` and no `fix`, because the engine runs and there is nothing to repair. MindrianOS does not send the request again. An approved pair-screen start that fails in any other way stays `start_unknown`.

`engine_start_failed` can add `engine_start_line`, the cleaned first line of the engine start-up error. The engine gate skips `eureka_graph_project` and the four job lifecycle tools (status, result, cancel and forget). The job tools act only on jobs that the engine started. `eureka_graph_project` needs no engine. `eureka_critic` needs none either and is registered by the router.

The variable `MINDRIAN_EUREKA_ROOT` stays as an advanced override. The development launch example below uses it.

### Calls, timeouts and results

Synchronous graph-engine calls use `MINDRIAN_EUREKA_WORKFLOW_TIMEOUT_MS` (default 2 minutes, capped at 30 minutes) and pass host cancellation through to the MCP request. The legacy composed RS+HSI call uses `MINDRIAN_EUREKA_SCOUT_TIMEOUT_MS` (default 15 minutes, capped at 30 minutes). The RS+HSI scout selects Eureka's configured encoder extra through `uv` (`modern-encoder` by default, or `reference-encoder` when configured). Every engine run is offline and does not sync, so prepare the engine folder once with `/mos:eureka enable engine --sync` (add `--extras modern-encoder` for the scout and pair tools, `hmm` for the decision tools) and place a model folder yourself (`MINDRIAN_EUREKA_RS_MODEL_PATH` or a Hugging Face cache folder); the engine never downloads one during a run. `MINDRIAN_EUREKA_ALLOW_NETWORK=1` lifts the rule and is never passed to the child. Missing runtime dependencies are returned as an explicit engine-unavailable outcome. The generic bridge adds the optional `hmm` extra for decision-sequence capabilities and the selected encoder extra for RS pair jobs. Eureka bridge processes receive a fixed allowlist of model paths, cache/data directories, logging controls, and Hugging Face cache/offline settings; model tokens and unrelated provider credentials are excluded. `eureka_capability_run` remains a synchronous convenience call for async routes and uses `MINDRIAN_EUREKA_WORKFLOW_TIMEOUT_MS` (default 15 minutes for jobs, capped at 30 minutes); use the lifecycle tools to return immediately and poll instead.

Every composed graph response now includes `partial`, `projection_complete`, and `projection_omissions` at top level as well as the detailed projection metadata. An incomplete projection can still be analyzed, but the caller must treat the result as partial and resolve the listed omissions before drawing completeness-sensitive conclusions. Edge truncation is therefore visible to the caller; the adapter does not silently label such an analysis complete.

`review_required: true` is a uniform result contract: any engine output that is used to change accepted knowledge must pass the MindrianOS review gate. It does not mean the MCP invocation itself needs interactive approval. `accepted_knowledge_persistence: "none"` states that these tools do not write accepted MindrianOS knowledge. `engine_state_persistence` separately reports whether a durable local Eureka job store is used, and `derived_cache_persistence` discloses when the local embedding cache may be written. A job ID with no session owner reports `unknown` rather than claiming that its store or cache is empty. The legacy `persistence` field remains for compatibility; on graph adapters, `"none"` means no accepted MindrianOS knowledge is persisted.

The MCP tools declare behavior annotations and a shared output schema. Pure graph/catalog analysis uses read-only annotations; calls that start or synchronously run durable Eureka jobs use non-read-only annotations even though they cannot accept MindrianOS knowledge. Job status reads state; cancellation and terminal result retrieval can change or close job/session state. Full results are returned in `structuredContent`; the text block is a short summary with lineage, review state, collection counts, persistence, and omissions rather than a duplicate payload. A job result above 256 KiB comes back as a summary plus one page (see the next section). Keep requests bounded because structured output can still be large.

Example local development launch:

```sh
MINDRIAN_EUREKA_ROOT=/absolute/path/to/mindrian-eureka node scripts/mindrian-mcp-server.cjs
```

For Windows PowerShell, set `$env:MINDRIAN_EUREKA_ROOT` before starting the MCP server.

### The pair screen, saved job records and limits

The pair screen asks the engine to look at the pairs inside the nodes a person selected and to list candidate pairs that may be worth a closer look. It runs on the person's machine. The answer is a candidate list, not a verified finding, and it stays proposed until a person reviews the source evidence.

- How a run goes. Larry calls `eureka_capability_start` with the capability `opportunity.run_pair_screen`. MindrianOS builds the input from the selected nodes, asks the engine for a plan, and shows a review card (counts and fixed sentences, no room text). The first call only plans and starts nothing. The run starts only after the person answers yes on that card. The result is checked for matching lineage before Larry sees it. `/mos:eureka screen` is the command for this flow. `eureka_capability_run` refuses the pair screen (`capability_requires_approval`) and points to the start tool.
- The 30 day record. The engine keeps the job and its result for 30 days in its data folder. MindrianOS also keeps one small pointer file per job under `~/.mindrian/eureka-jobs/`, in a folder for the room. It holds ids, hashes, counts and the last known status. It holds no room text, no titles and no result. The files are owner-only and expire with the job.
- Forget a run. Ask Larry to forget it. Larry calls `eureka_capability_job_forget` with the job id and `confirm` set to true. This deletes the engine job and its result, the pointer file and any cached result pages, and it cannot be undone. A run that has not finished must be cancelled first (`job_not_finished`).
- After a host restart. A finished job can be read again: MindrianOS reads the pointer file, checks the room, opens one short engine process, asks the engine, and closes it. The limit: a job that was still running when the host stopped is not resumed, and it may read as failed with `server_restarted`. Cancel does not work after a restart (`cancel_unavailable_after_restart`). The recovery path has not been proven against the real engine. That proof is owner-run (`tests/test-374-live-restart.cjs`).
- The busy guard. Every new engine process marks running job rows failed when it opens the job store. So while this MindrianOS process holds a job that is not finished, any Eureka call that would open a second engine process is refused with `engine_busy`, and nothing starts. Read the job status, retrieve the result or cancel the job, then repeat the call. The guard covers one MindrianOS host process only. A second host process on the same data folder is not covered until the engine adds an owner lock (EXT-01).
- Paging. A job result above 256 KiB comes back as the checked summary plus page 1 of the pairs. Pass `page` 2, 3 and on to read the rest. Pages stay in memory for 30 minutes; after that the answer is `job_result_page_expired`. A page past the end gives `page_out_of_range`. The source text stays inside MindrianOS.
- The caps. `top_k` (the number of pairs asked for) goes up to 200, the most the engine accepts. The node cap stays at 2,500 nodes (and 2,500 artifacts), because the engine itself refuses more than 2,500 in `graph.prepare_artifact_bundle`. Raising only the MindrianOS side would change nothing, and 3,000 nodes would also need more memory in the engine.

These asks to the Eureka team are open. MindrianOS does not edit the Eureka repository; until each one lands, the plugin uses the stop-gap in the last column.

| ID | Ask | What MindrianOS does until it lands |
| --- | --- | --- |
| EXT-01 | An owner lock in the job store and a terminal-state guard, so a second engine process cannot fail a running job | The `engine_busy` guard (one host process) |
| EXT-02 | A status read path that does not run the start-up recovery, so a status-only process cannot fail a running job | The answer states the limit; the forget answer after a restart carries a note |
| EXT-03 | Workers that read the cancel flag (today only the request writes it) | After a restart, cancel is refused (`cancel_unavailable_after_restart`) |
| EXT-04 | Lift the 2,500 artifact cap of `graph.prepare_artifact_bundle`, with a memory guard | The node cap stays 2,500 |
| EXT-05 | Say which engine branch holds the owner lock and a distinct budget status, if one exists | The gate stays open |

Not yet checked: Windows file permissions and behaviour, two MindrianOS host processes on one data folder, and the real engine plan and result shapes (the tests use a copy of them in a fake engine).

## CLI handoff

The catalog CLI is the direct surface for caller-supplied requests. Use the compact catalog to browse job names, JTBDs, readiness, and route names; `--search` and `--status` narrow the list. Inspect the selected contract and schemas before writing a request. Bare `eureka capabilities` retains the full JSON catalog for machine consumers:

```sh
uv run --project "$MINDRIAN_EUREKA_ROOT" eureka capabilities --summary
uv run --project "$MINDRIAN_EUREKA_ROOT" eureka capabilities --summary --search wicked
uv run --project "$MINDRIAN_EUREKA_ROOT" eureka capability research.analyze_rs_domain_projection
uv run --project "$MINDRIAN_EUREKA_ROOT" eureka schema research.analyze_rs_domain_projection --direction input
uv run --project "$MINDRIAN_EUREKA_ROOT" eureka-workflow research.analyze_rs_domain_projection request.json --output result.json
```

Use the executable listed in each capability's `routes.cli` for the four dedicated routes (`eureka-rs`, `eureka-sme`, `eureka-omm`, `eureka-scout`). Preserve caller-provided `scope_id` and `snapshot_id` in the input and result handoff; the CLI does not discover or authorize MindrianOS room context itself.

For a CLI-only graph run, call `eureka_graph_project`, save only its `snapshot` object as JSON, then run:

```sh
uv run --project /absolute/path/to/mindrian-eureka eureka-graph --snapshot projection.json
```

For the RS+HSI opportunity scout, call `eureka_graph_prepare_artifacts`, save its complete `bundle` object as JSON, and run:

```sh
uv run --project /absolute/path/to/mindrian-eureka eureka-scout artifact-bundle.json --output scout-result.json
```

Keep the returned `scope_id` and `snapshot_id` with every CLI result and preserve the artifact IDs/source refs when returning it to MindrianOS. Engine output is a discovery signal, not validated evidence or an accepted graph relation.

## Readiness

The source catalog currently contains 67 capabilities: 59 are marked `experimental` or `host_brokered`, and 8 are `planned` or `blocked`. Each runnable entry publishes CLI and MCP routes and input/output contracts. Fifty-four use the shared `eureka-workflow` / `scout_run_workflow` routes. Five capability entries use dedicated MCP routes; four descriptive CLI executables cover them, with decision inference and fitting sharing `eureka-decision-sequences`. MindrianOS exposes catalog routes through `eureka_capability_run` or asynchronous job tools when a route starts a long-running job. The live audit checks that all 59 catalog MCP routes are advertised, retrieves all 59 input/output contracts, and verifies that all 54 shared-workflow IDs are accepted by the CLI. The 8 unavailable capabilities remain unrouted by Eureka. Their optional `host_handoff` records identify separately owned MindrianOS paths and related runnable stages, while preserving the gap between those stages and the planned or blocked end-to-end capability. A handoff never changes readiness or makes the unavailable capability runnable. The live test derives these counts and the CLI route histogram from the source catalog and compares the shared-workflow IDs with the installed CLI, so the figures here are a dated reading (2026-10-28), not a frozen contract.

The live graph bridge was exercised against a temporary SQLite room graph and a real Eureka stdio MCP process. It now includes a real bound-session case using MindrianOS room birth, session-binding storage, the production resolver, and the live graph engine; Eureka returned the bound room and snapshot lineage, and the room database hash was unchanged. Separate checks refuse both an unbound session and a registry-fallback room. The live catalog audit verifies all 59 runnable MCP routes are advertised and all 59 input/output contracts are retrievable; direct live execution covers the generic workflow, structure mapping, decision comparison/fitting, the RS+HSI scout, and the graph composition path. Live adapter checks use the configured local Eureka checkout; a clean MindrianOS installation must resolve an Eureka revision that contains this 67-entry catalog. The live adapter checks need the engine folder prepared with `--sync` (and a model folder for the scout) or `MINDRIAN_EUREKA_ALLOW_NETWORK=1`, because engine runs are offline and do not sync. Dedicated graph adapters enforce MindrianOS room projection and lineage for graph-backed capabilities; the generic entry does not read the local graph or provide host graph authorization for arbitrary calls. Theo and Eureka remain independently callable; no mandatory combined workflow is claimed, and wider `/mos:eureka` orchestration remains unverified.

## Known limits

The five standalone graph services (`eureka_graph_find_shared_neighbor_gaps`, `eureka_graph_find_network_holes`, `eureka_graph_find_community_bridge_pairs`, `eureka_graph_assess_category_edge_patterns`, `eureka_graph_find_similar_unlinked_items`) are experimental. Every result carries `readiness: experimental`. Results are leads, not findings.

- Not validated. A 2026-10-19 backtest placed 0 of 30 held-out edges in the top 200 for every graph method and baseline.
- No numeric parity with upstream reference outputs has been shown. There is no claim of equal numbers.
- Authorship and reuse rights of the five services are unresolved. Treat them as local-only. This guide describes no export, publish, or release path for them.
- Each call starts a local process and persists nothing in MindrianOS. Results stay proposed until a person reviews the source evidence.
- A sealed room, a room whose identity state is not ready, and a selection above the engine size limits are refused before any engine starts. The limits are 1,200 nodes and 6,000 edges for network holes, and 2,500 nodes and 12,000 edges for bridge pairs. The edge pattern service needs a `category_attribute` that the projection carries.
- The graph workflow child process runs offline: the host sets `UV_OFFLINE`, `HF_HUB_OFFLINE` and `TRANSFORMERS_OFFLINE` to `1`. The engine environment must already be synced. Only the host setting `MINDRIAN_EUREKA_ALLOW_NETWORK=1` lifts this, and the variable is not passed to the child. The rule covers all engine runs (the graph workflows, the generic capability call, the async job start and the opportunity scout), and the uv arguments of each start carry `--no-sync`, `--offline`, `--locked` and `--no-python-downloads`, so a partial setup becomes a typed answer and never an install.
- Failure text is fixed. The host does not forward raw engine messages to the caller. One exception: `engine_start_line` carries the cleaned first line of the engine start-up error (paths replaced, cut to 160 characters, dropped when it holds a token-like string). It is read from the start phase only, before it receives any request.

## Leak test

The plugin side of the room-text boundary is checked with a fake engine on every run: the engine receives the selected snapshot only, a clean environment and the engine folder as working folder, and every start passes the offline arguments. The check against the real engine is the owner-run test `tests/test-387-eureka-live-leak.cjs` (see its runbook in the Phase 387 folder). It has not been run by the plugin team, and this guide makes no claim about the real engine network behavior beyond what its own code states.
