# Persona agent in Claude Code and MCP hosts: solution patterns for six problems

Date of research: 2026-11-28. Method: generic web searches (Tavily search and extract). No product name, user data, or room content was sent in a query.

## How to read this file

- Each source line gives: URL, author or organisation, date, the one idea.
- READ = the page text was extracted and read. EXCERPT = only the search excerpt was read; treat the claim as weaker.
- "Date not seen" = the page text did not show a date in the extract.
- WEAK = vendor blog, secondary source, or small sample. OLD = older than 18 months.
- "Apply" = how the pattern fits a local single-user plugin that runs in Claude Code with an MCP server.

## Facts that change the design (found during the research)

1. The `skills:` field of an agent is not preloaded when the agent runs as the main session. This is an open bug, reproduced on 2.1.319, and an earlier report on 2.1.170 was closed as stale. The same agent preloads its skills when it runs as a subagent. Source: https://github.com/anthropics/claude-code/issues/108130 (READ).
2. A plugin-shipped output style with `force-for-plugin: true` did not register on 2.1.246. The same file in the user output-styles folder works. Source: https://github.com/anthropics/claude-code/issues/89774 (READ).
3. The settings reference lists the `agent` key as current ("Run the main thread as a named subagent"), scope "Any file". The research found no deprecation notice for it. The claim "the plugin default main agent setting is deprecated" is UNVERIFIED. Source: https://code.claude.com/docs/en/settings-reference (READ).
4. An MCP host decides how it uses server `instructions`. Injection into the system prompt is not guaranteed. The MCP blog says to test each host. Source: https://blog.modelcontextprotocol.io/posts/2025-11-03-using-server-instructions (READ).
5. Hook context is injected as a system reminder at a defined position: SessionStart before the first prompt, UserPromptSubmit alongside the submitted prompt. Source: https://code.claude.com/docs/en/hooks (READ).

---

## P1. The persona does not reliably load on every surface

### Pattern 1.1: Compact bootstrap by SessionStart hook, long material on demand

- Idea: a hook prints a short "always do this" block into context at session start and again after compaction. The long rules stay in a skill or a file that the model loads when it needs them.
- Sources:
  - https://code.claude.com/docs/en/hooks | Anthropic docs | current, date not seen | READ | SessionStart `additionalContext` lands before the first prompt; an async hook is delivered again after compaction or `/clear`.
  - https://github.com/obra/superpowers/issues/1067 | community issue on a widely used plugin | date not seen | READ | The full bootstrap costs about 1,350 tokens per session; the load-bearing rule is one sentence; proposal is a 100 to 200 token trigger plus a deferred full text.
  - https://github.com/obra/superpowers/blob/main/README.md | Jesse Vincent | current | EXCERPT | The bootstrap is injected at startup and again after compaction; a host with no post-compaction hook loses the bootstrap in a long session.
  - https://lzw.me/docs/opencodedocs/obra/superpowers/appendix/architecture | third-party description | date not seen | EXCERPT, WEAK | The hook matcher is `startup|resume|clear|compact`.
- Trade-off: reliable in Claude Code (the harness runs the hook, not the model). It costs fixed tokens in each session. It does not exist in a chat host.
- Apply: ship one SessionStart hook with matcher `startup|resume|clear|compact` that prints a persona core of 150 to 300 tokens generated from the single source (see P2).

### Pattern 1.2: The same core text as MCP server `instructions`, tested per host

- Idea: the MCP `instructions` string is the only persona channel that a chat host gives. Keep it short, make it the same generated core, and verify per host that the model receives it.
- Sources:
  - https://blog.modelcontextprotocol.io/posts/2025-11-03-using-server-instructions | MCP project blog | 2025-11-03 | READ | Instructions are the "user manual" for a server; hosts differ; "no instructions are better than poorly written instructions"; evaluate each client before you rely on them.
  - https://modelcontextprotocol.io/specification/2025-11-25/server/prompts | MCP specification | 2025-11-25 | EXCERPT | Prompts are user-controlled (the user selects them, for example as slash commands). They are not an always-on channel.
- Trade-off: works on every MCP host that honours instructions, but the size is small and the position in the prompt is host-defined. MCP prompts and resources need a user or host action, so they are a fallback and not a guarantee.
- Apply: generate the `instructions` string from the same core block as the hook text, and add a per-host probe test ("quote your marker line") to the release checklist.

### Pattern 1.3: Carry the rules in tool results (rules travel with each call)

- Idea: where a host gives the model only tool output, each tool result carries a short "how to answer now" line. The model reads tool results on every host.
- Sources:
  - https://www.anthropic.com/research/writing-tools-for-agents | Anthropic engineering | 2025-09 (month from memory, not seen in extract) | READ | Tool responses and tool descriptions are prompt surface; steer the agent with instructions inside responses.
  - https://www.philschmid.de/mcp-best-practices | Philipp Schmid | date not seen | EXCERPT | "Instructions are context": every text the server returns is part of the agent context.
  - https://sunpeak.ai/blogs/interactive-mcp-apps-useappstate | vendor blog | 2026-11 | EXCERPT, WEAK | MCP Apps `ui/update-model-context` replaces the app context for later turns; hosts can support only some content types; do not treat an unacknowledged update as done.
- Trade-off: it reaches the model on every surface, but only after a tool call, and it adds tokens to each result. MCP Apps model context is host-dependent and each update overwrites the last one.
- Apply: the first tool the instructions tell the model to call (a "start" tool) returns the persona core, and each later result ends with one generated reminder line.

### Pattern 1.4: Output style or CLAUDE.md as an optional strengthener, not as the base

- Idea: an output style changes the system prompt itself; CLAUDE.md is added as context after the system prompt. Both are stable for a user-level install but weak as a plugin delivery path today.
- Sources:
  - https://code.claude.com/docs/en/output-styles | Anthropic docs | current | READ | An output style sets role, tone and format for every response, but "does not guarantee that something always happens"; for something that must happen every time, use a hook.
  - https://github.com/anthropics/claude-code/issues/89774 | community bug report | 2.1.246, date not seen | READ | The plugin-shipped style is not registered; the user-folder copy works.
  - https://github.com/anthropics/claude-code/issues/108130 | community bug report | 2.1.319, date not seen | READ | Main-session agent `skills:` is not preloaded.
- Trade-off: strongest position in the prompt, but the plugin path has open bugs and a custom style removes the coding instructions unless `keep-coding-instructions` is set.
- Apply: offer an install step that copies a generated style into the user output-styles folder, and keep the hook as the path that must work.

---

## P2. The rules live in several files that drift apart

### Pattern 2.1: One source, generated copies, a `--check` mode that fails the build

- Idea: treat instruction files as build artifacts. Edit one source. A generator writes each surface copy. A check mode regenerates in memory and exits non-zero on a difference.
- Sources:
  - https://www.zaxovaiko.me/posts/one-source-of-truth-for-claude-codex-and-copilot | practitioner blog | date not seen | READ | `rulesync generate --check` fails if the committed output does not match the source; "agent config is code, so generate it".
  - https://developers.googleblog.com/building-scalable-ai-agents-with-modular-prompt-transpilation | Google Developers Blog | date not seen | READ | Prompts are built from fragments; CI regenerates the transpiled prompt (golden file) and fails on drift; validate imports and undefined variables at build time.
  - https://dosu.dev/articles/tools-to-keep-agents-md-updated | vendor article | date not seen | EXCERPT, WEAK | Sync tools exit non-zero in CI when a generated copy was edited by hand.
- Trade-off: needs a build step and a "generated, do not edit" header in each copy; a contributor who edits a copy gets a red check.
- Apply: one `persona-core` source module plus a generator that writes the hook text, the MCP `instructions` string, the agent file and the style file, with `--check` in the test run and the pre-commit hook.

### Pattern 2.2: Import instead of copy where the host supports it

- Idea: where a file format supports an include, point to the source and keep no second copy.
- Sources:
  - https://gist.github.com/yurukusa/d36197848911f025add142abefcde685 | community gist | 2026 | EXCERPT | A `CLAUDE.md` with one `@file` import line gives one real instruction file; symlinks fail on some Windows setups.
  - https://www.bighatgroup.com/blog/claude-md-agents-md-cursorrules-configuration-strategy | consultancy blog | date not seen | EXCERPT, WEAK | "Read file X" written in words relies on the model; a generated copy with a CI check is the reliable form.
- Trade-off: zero drift, but only for surfaces with a real import mechanism. An MCP `instructions` string and a hook payload have no import.
- Apply: use imports for markdown files only; all other copies come from the generator.

### Pattern 2.3: Invariant tests that compare the copies

- Idea: a test asserts that a small set of must-have rules appears in each surface copy, and a snapshot test pins the rendered prompt.
- Sources:
  - https://medium.com/@bijit211987/the-complete-guide-to-claude-md-memory-rules-loading-and-cross-tool-compression-97cc12ed037b | practitioner article | date not seen | EXCERPT, WEAK | A CI script verifies that core rules appear in each tool file; copies can differ in wording but cannot omit a mandate.
  - https://www.agentskit.io/docs/reference/recipes/prompt-snapshots | tool docs | date not seen | EXCERPT, WEAK | Snapshot test for a built system prompt; exact mode for source-of-truth templates.
- Trade-off: cheap and catches omissions; it does not stop wording drift unless the copies are generated.
- Apply: add one test that loads each surface copy and asserts the marker rules (move marker table, honesty rule, boundary rule) are present and byte-equal to the source block.

---

## P3. Intent to action: map free text to the closest 3 methods

### Pattern 3.1: Example-utterance router with local embeddings

- Idea: each action has 5 to 20 example sentences. Embed the user sentence locally. Rank actions by similarity to the examples. Use a threshold and a fallback.
- Sources:
  - https://futureagi.com/blog/semantic-routing-llm | vendor engineering blog with a measured replay | 2026 | READ | Keyword rules are cheapest, a trained classifier wins when labels exist, semantic routing wins when phrasing varies; the threshold must be tuned on labelled data; 0.94 in-sample became 0.85 on held-out queries, so trust the held-out number.
  - https://arxiv.org/html/2404.15869v1 | academic paper | 2024-04 | EXCERPT, OLD | More example utterances per route raise accuracy and narrow the train and test gap; threshold tuning helps.
  - https://machinelearningmastery.com/building-semantic-search-with-transformers-js-and-sentence-embeddings | tutorial | date not seen | EXCERPT | A MiniLM sentence model runs locally in JavaScript through ONNX; the 8-bit model is about 23 MB and has 384 dimensions.
  - https://www.linkedin.com/posts/marie-stephen-leo_generativeai-llm-nlp-activity-7195226175709884416-NIq0 | practitioner post | 2024-05 | EXCERPT, WEAK, OLD | On a 35-class intent set with 10 examples per class, a pure example-similarity router was fastest to build but less accurate than a fine-tuned few-shot model (SetFit).
- Trade-off: no user text leaves the machine and latency is milliseconds, but accuracy depends on the example set and the threshold, and a model file must ship or download.
- Apply: store example sentences per method in the plugin, embed once at build time, and rank at run time inside the MCP server process.

### Pattern 3.2: Hybrid lexical plus embedding rank, fused by rank, with an optional reranker

- Idea: run BM25 and the embedding ranker over the same action cards. Fuse by reciprocal rank fusion. Rerank the top candidates only if the fixture set shows a gain.
- Sources:
  - https://www.anthropic.com/research/contextual-retrieval | Anthropic | 2024-09 (from memory) | EXCERPT, OLD | Embeddings plus BM25 beat embeddings alone; a rerank step adds a further gain; the gains stack.
  - https://www.anthropic.com/research/advanced-tool-use | Anthropic engineering | 2025-11 (from memory) | READ | Tool search by regex or BM25 over names and descriptions; clear descriptions improve discovery; internal accuracy rose from 49% to 74% and from 79.5% to 88.1% with search on a large tool library; custom embedding search is allowed.
  - https://arxiv.org/html/2604.01733v1 | academic benchmark | 2026-04 | EXCERPT | Hybrid fusion beats each single method on every subset; a cross-encoder reranker gives the largest single gain in Recall@5.
  - https://www.linkedin.com/pulse/hybrid-search-explained-bm25-rrfreciprocal-rank-fusion-yovo-manolov-cwp3f | practitioner article | date not seen | EXCERPT, WEAK | BM25 and cosine scores are not comparable; fuse by rank with k = 60; move to weighted fusion only with labelled queries.
- Trade-off: BM25 alone has zero dependencies and catches method names and domain words but misses paraphrase; the hybrid covers both at the cost of a model file. A reranker adds latency.
- Apply: start with BM25 over generated action cards (name, job, example sentences), add the local embedding ranker and rank fusion when the fixture score shows paraphrase misses.

### Pattern 3.3: Rules build the combined key, retrieval ranks inside the key

- Idea: do not ask one ranker to learn "job x problem type x complexity". Derive the coarse key with cheap rules or stored state, filter or boost the candidates by the key, then rank by text.
- Sources:
  - https://platform.claude.com/docs/en/about-claude/use-case-guides/ticket-routing | Anthropic docs | current | READ | For many categories use a hierarchy of classifiers (top level first, then a sub-classifier per branch); it gives more nuance and costs latency.
  - https://www.bigyan.dev/blog/semantic-routing-ai-agent-tool-selection | practitioner blog | date not seen | EXCERPT, WEAK | Two-hop routing: broad intent first, fine-grained selection second, each with its own index; fall back to an LLM when confidence is low.
  - https://truto.one/blog/how-to-implement-semantic-routing-for-ai-agents-to-select-api-endpoints | vendor blog | date not seen | EXCERPT, WEAK | Cascade: hard rules for deterministic intents, embeddings for the long tail, an LLM only when confidence is low.
- Trade-off: transparent and testable per axis, but a wrong coarse key hides the right action; use the key as a boost and not as a hard filter when confidence is low.
- Apply: tag each method card with job, problem type and complexity band, compute the key from the room state plus keyword rules, and add a rank boost for matching cards.

### Pattern 3.4: The host model as the final classifier over a fixed short list, measured by a fixture set

- Idea: the local ranker returns the top 5 to 8 candidates as a closed label set. The host model, which already holds the user text, picks 3. No extra text leaves the machine. A fixture file of sentences with expected labels gives top-3 accuracy.
- Sources:
  - https://platform.claude.com/docs/en/about-claude/use-case-guides/ticket-routing | Anthropic docs | current | READ | Fixed category list, reasoning first then the label, few-shot examples; evaluate against labelled test cases with a stated accuracy threshold; retrieval of similar examples raised accuracy from 71% to 93% in the cited recipe.
  - https://www.anthropic.com/research/building-effective-agents | Anthropic engineering | 2024-12 (from memory) | READ | Routing "classifies an input and directs it to a specialized followup task"; classification can be an LLM or a traditional model.
  - https://hamel.dev/blog/posts/evals-faq | Hamel Husain and Shreya Shankar | 2026 | EXCERPT | Fixed-label tasks are graded by code against human labels; keep dev and test examples out of the prompt.
- Trade-off: best accuracy on vague sentences, and private because the host already has the text; it depends on the host model following the closed list, and it cannot be unit-tested without a model call.
- Apply: the suggestion tool returns a ranked closed list with ids; the instructions tell the host model to choose only from that list; a JSON fixture set (60 to 150 sentences, with a held-out third) reports top-1 and top-3 accuracy for the local ranker in the test run.

---

## P4. A visible move marker that must fit what the reply does

### Pattern 4.1: Choose the move first, then write

- Idea: the model commits to a move from a closed set before it writes the reply text. The reply is then conditioned on the move.
- Sources:
  - https://arxiv.org/html/2412.15242v1 | academic paper | 2024-12 | EXCERPT | Proactive prompting patterns share three steps on each turn: optional reasoning, decide the next act from a given set, then generate the response.
  - https://ai-tools-for-thought.github.io/workshop/documents/chi26/Favero_et_al_Maike_Educational_Chatbot_TfT_CHI26.pdf | CHI 2026 workshop paper | 2026 | EXCERPT | A separate strategy module maps the detected weakness to a tutoring move (clarify, ask for evidence, counter-argument, probe assumption) and passes it to the generator.
  - https://aclanthology.org/2026.acl-long.325.pdf | ACL 2026 paper | 2026 | EXCERPT | Plan first, then generate each tutoring turn against the active plan step.
- Trade-off: the marker and the text agree by construction, but a model can still write text that leaves the chosen move; a check is still needed.
- Apply: the per-turn tool or hook returns the move for this turn (or a closed list of 2), and the instructions say "state the move marker first, then write that move".

### Pattern 4.2: Structured output with the closed label after the reasoning

- Idea: where a structured call exists, use an enum for the move and place a short reasoning field before it. Field order is logic, not format.
- Sources:
  - https://dylancastillo.co/posts/llm-pydantic-order-matters.html | Dylan Castillo | 2024-11-09 | READ | Reasoning-first order scored 46.67% and answer-first 33.33% on the same task; an answer before the reasoning makes the reasoning a byproduct.
  - https://www.dsdev.in/order-of-fields-in-structured-output-can-hurt-llms-output | practitioner blog | date not seen | EXCERPT, WEAK | Same finding on 3 reasoning tasks.
  - https://collinwilkins.com/articles/structured-output | practitioner article | 2026 | EXCERPT | Put reasoning fields before answer fields; keep enum lists small; required properties are emitted first.
- Trade-off: exact labels and no invented markers, but a chat host reply is free text, so this fits only a tool call or a side classifier.
- Apply: if the move is recorded through a tool call, define the tool input as `evidence`, then `move` (enum of 5), then `summary`.

### Pattern 4.3: Classify after generation and compare (rules first, judge second)

- Idea: a cheap rule check confirms that a marker exists and is in the closed set. A separate binary judge, aligned with human labels, checks "does the reply do the move the marker says".
- Sources:
  - https://hamel.dev/blog/posts/llm-judge/index.html | Hamel Husain | 2024-10-29, updated 2026-09-01 | READ | Treat the judge as a binary classifier; a domain expert labels pass or fail with a critique; split train, dev and test; measure agreement with the expert before you trust the judge.
  - https://code.claude.com/docs/en/hooks | Anthropic docs | current | READ | A Stop hook runs at the end of the turn and can send feedback so the conversation continues.
  - https://blakecrosley.com/blog/claude-code-hooks-explained | practitioner blog | date not seen | EXCERPT, WEAK | A blocking Stop hook needs a stop condition; there is a default cap of 8 consecutive blocks.
- Trade-off: a rule check is free and deterministic but checks form only; a judge checks fit but costs a model call and needs labelled examples; a blocking hook can loop without a retry cap.
- Apply: a Stop hook does the regex form check with one bounded retry in Claude Code; the fit check runs offline in the eval suite on a labelled fixture set, not live on each turn.

---

## P5. Capability honesty: "runnable" that only returns text, and steps recorded as done when nothing ran

### Pattern 5.1: Done is decided by an execution record, not by a sentence

- Idea: the party that does the work does not certify the work. A step becomes "done" only when the executor writes a record with a real result.
- Sources:
  - https://martinfowler.com/articles/durable-execution-agents.html | martinfowler.com article | date not seen | READ | The runtime keeps a record of the result of each step that touched the outside world; replay skips only recorded steps; "durable is not the same as correct".
  - https://www.anthropic.com/research/building-effective-agents | Anthropic engineering | 2024-12 (from memory) | READ | The agent must gain "ground truth" from the environment at each step (tool results, code execution) to assess progress.
  - https://paelladoc.com/blog/false-success-claims | vendor blog | date not seen | READ, WEAK | A success sentence is the most probable continuation, not an observation; the harness must run the check and decide completion.
- Trade-off: needs a receipt per step and a rule that the log accepts only receipts; a step with no real executor can never be marked done, which is correct but exposes gaps.
- Apply: the chain runner writes a step as `executed` only with an executor receipt (artifact id or node id plus hash); a call that returned reference text writes `reference_returned` and never `done`.

### Pattern 5.2: Typed result states in the tool contract

- Idea: every tool result carries a machine-readable state from a closed set, so the model and the UI cannot confuse "text about a method" with "the method ran".
- Sources:
  - https://modelcontextprotocol.io/specification/2025-11-25/server/tools | MCP specification | 2025-11-25 | READ | Tool execution errors go in the result with `isError: true`; structured results go in `structuredContent`; if an `outputSchema` exists, the server MUST conform and the client SHOULD validate.
  - https://www.anthropic.com/research/writing-tools-for-agents | Anthropic engineering | 2025-09 (from memory) | READ | Error and truncation responses must say clearly what happened and what to do next; tool annotations disclose which tools make changes.
  - https://agentd.dev/docs/workflows | tool docs | date not seen | EXCERPT, WEAK | Step states are explicit and distinct (`Pending`, `Running`, `Skipped`); a skipped step is recorded as skipped.
- Trade-off: small schema work per tool; old callers that read only the text must be updated; the gain is that tests can assert the state.
- Apply: add `structuredContent.execution` with one of `executed`, `reference_only`, `needs_host_action`, `unavailable` plus `outputSchema`, and put the same word in the first line of the text result.

### Pattern 5.3: Derive "runnable" from a probe, and test the claim

- Idea: a capability flag is computed from what is registered and reachable on this surface, not written by hand in a table. A contract test asserts that each "runnable" method changes state when called.
- Sources:
  - https://www.anthropic.com/research/advanced-tool-use | Anthropic engineering | 2025-11 (from memory) | READ | Describe what is available so the model knows what it can call; discovery matches names and descriptions, so the description must be accurate.
  - https://agent-config.com/configs/obra-verification-before-completion | community skill listing | date not seen | EXCERPT, WEAK | "No completion claims without fresh verification evidence": identify the proving command, run it, read the output, then claim.
- Trade-off: a probe costs a little start-up time and can mark a method "reference only" on a weak host, which lowers the visible feature count but stops false promises.
- Apply: build the capability table at server start from the executor registry and the host capabilities, and add a test that fails when a method is listed `runnable` but its call writes no receipt.

---

## P6. Per-turn steering from the user's words, not only from stored state

### Pattern 6.1: The model reads the turn into a small command set; a deterministic manager executes

- Idea: on each turn, a classifier turns the user message plus context into commands from a closed set (start a flow, continue, correct, cancel, ask for clarification, small talk). A state machine then decides the next step.
- Sources:
  - https://rasa.com/docs/learn/concepts/calm | Rasa documentation | current, date not seen | READ | With each message, dialogue understanding produces internal commands that say how the user wants to progress; the dialogue manager executes them against predefined flows; the LLM does not guess the business logic.
  - https://learning.rasa.com/rasa-pro/dialogue-understanding | Rasa learning centre | date not seen | EXCERPT | Commands are generated from the whole conversation and the business logic, not from one message in isolation; a non-LLM adapter can replace the LLM to cut cost if a solid intent classifier exists.
  - https://www.anthropic.com/research/building-effective-agents | Anthropic engineering | 2024-12 (from memory) | READ | Routing separates concerns: classify the input, then send it to a specialised follow-up.
- Trade-off: predictable and auditable, and topic changes are handled as first-class commands; it needs a designed command set and a classifier per turn.
- Apply: define 6 to 8 turn commands (continue, switch topic, challenge me, decide, hand over, explain, stop) and let the suggestion tool take the command as an input that overrides the stored next move.

### Pattern 6.2: Inject the per-turn signal with a UserPromptSubmit hook

- Idea: the harness runs a hook on each prompt. The hook computes a hint from the user's words and adds it as context next to the prompt. A forced, explicit evaluation step works better than a passive hint.
- Sources:
  - https://code.claude.com/docs/en/hooks | Anthropic docs | current | READ | UserPromptSubmit runs before the model processes the prompt and can add context alongside the submitted prompt.
  - https://scottspence.com/posts/how-to-make-claude-code-skills-activate-reliably | Scott Spence | date not seen | READ | In 200+ tests a passive instruction hook gave about 20% to 50% activation; a "forced eval" hook that makes the model state yes or no per option before it proceeds gave 84%; an LLM pre-classifier hook gave 80% but can fail badly on some prompt types.
- Trade-off: reliable timing in Claude Code and zero model cost for a local ranker; the hook does not exist in a chat host, and a forced evaluation makes replies longer.
- Apply: a UserPromptSubmit hook runs the local ranker from P3 on the prompt text and injects "user intent now: X; top 3 moves: A, B, C; state your choice before you write".

### Pattern 6.3: The words are an explicit input of the next-step function

- Idea: the next step is a function of (state, user text). Routing code reads both. State is the prior; the text can override it.
- Sources:
  - https://docs.langchain.com/oss/python/langgraph/graph-api | LangChain docs | 2026 | EXCERPT | A conditional edge calls a router function that reads the current state and returns the next node; `Command` updates state and routes in one step.
  - https://rasa.com/docs/learn/concepts/calm | Rasa documentation | current | READ | Built-in conversation patterns handle topic changes, corrections and clarifications.
- Trade-off: simple to build and to test with table cases; quality depends on the text classifier from P3.
- Apply: change the suggestion tool so that the user text argument is used in ranking (a missing text is reported in the result as `steered_by: state_only`), and add table tests of "state S plus sentence T gives move M".

---

## Most promising per problem

| Problem | Pick | Reason |
|---|---|---|
| P1 | Pattern 1.1 plus 1.2 together: one generated core block (150 to 300 tokens) delivered by a SessionStart hook (`startup|resume|clear|compact`) in Claude Code and as MCP `instructions` in chat hosts, with a marker-line probe test per host. | It is the only pair that does not depend on a path with an open bug (main-agent `skills:` preload, plugin-shipped forced output style). The harness delivers the hook text; the model does not choose to load it. |
| P2 | Pattern 2.1: single source module, generator, `--check` in tests and pre-commit, "generated" header in each copy. | Two independent sources (a practitioner tool and the Google Developers Blog) describe the same golden-file drift check. It removes the drift class instead of detecting part of it. |
| P3 | Pattern 3.2 as the ranker with 3.4 as the final choice: local BM25 first, add local embeddings and rank fusion when the fixture set shows paraphrase misses; the host model picks 3 from the closed list; top-3 accuracy on a held-out fixture set is the release gate. | User text stays on the machine. BM25 has no dependency and is testable now. The measured replay shows that tuned in-sample numbers overstate quality, so the held-out fixture set is required. |
| P4 | Pattern 4.1 with the form check of 4.3: the turn tool or hook gives the move first, the model writes that move, a Stop hook checks the marker form with one retry, and a binary judge aligned with human labels checks fit offline. | Choosing first makes marker and text agree by construction. A live judge on each turn costs too much for a local plugin; an offline judge still catches regressions. |
| P5 | Pattern 5.1 plus 5.2: a closed `execution` state in `structuredContent` with `outputSchema`, and a step log that accepts only executor receipts. | The MCP specification already gives the fields. The rule "no receipt, no done" stops the false record at the write point, where a prompt rule cannot. |
| P6 | Pattern 6.1 implemented through 6.2 in Claude Code and through a required text argument (6.3) on other hosts: a small turn-command set, computed from the user's words on each turn, overrides the stored next move. | The CALM split (model reads the turn, deterministic manager acts) is a production pattern with documentation. The hook gives reliable timing where hooks exist; the argument path keeps the behaviour on hosts without hooks. |

## Limits of this research

- Dates marked "from memory" were not visible in the extracted text.
- Sources marked EXCERPT were not read in full. Do not quote numbers from them without a full read.
- No source was found for a combined key of job x problem type x complexity (for example Cynefin) used in agent routing. Pattern 3.3 is an adaptation of hierarchical classification, ASSUMED to transfer.
- The claim that a plugin default main agent setting is deprecated is UNVERIFIED. The settings reference shows the `agent` key as current.
- Claude Code behaviour changes between versions. Re-test facts 1 and 2 on the installed version before a design depends on them.
