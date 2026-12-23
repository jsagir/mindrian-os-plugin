# Environment Variable Tuning for MindrianOS

These Claude Code environment variables optimize MindrianOS session behavior. Set them in your shell profile or per-session.

## AUTOCOMPACT_PCT_OVERRIDE

**What:** Controls when autocompact triggers (percentage of context window used).
**Default:** ~93% (187K of 200K tokens)
**MindrianOS recommendation:** 85% for rooms with large STATE.md, 90% for typical rooms.
**Why:** Lower threshold gives PreCompact hook more time to save room context before compression. Rooms with 8 populated sections and meeting archives have larger session-start context.

```bash
export AUTOCOMPACT_PCT_OVERRIDE=85
```

## MAX_THINKING_TOKENS

**What:** Maximum thinking budget per response.
**Default:** Model-dependent
**MindrianOS recommendation:** Increase for /mos:grade and /mos:act sessions.
**Why:** Grading against 100+ real projects requires nuanced reasoning. Methodology sessions (especially JTBD, Six Hats, Scenario Planning) benefit from deeper thinking to push past surface-level answers.

```bash
export MAX_THINKING_TOKENS=32768
```

## CLAUDE_CODE_MAX_CONTEXT_TOKENS

**What:** Override context window size.
**Default:** 200K (or 1M with [1m] suffix)
**MindrianOS recommendation:** Use 1M for deep multi-hour methodology sessions. Standard 200K for routine work.
**Why:** Deep methodology chains (thesis pipeline, discovery pipeline) accumulate significant context across 5+ stages. 1M context prevents mid-pipeline compression.

Note: 1M context is available for Opus 4.6 and Sonnet 4.6 via the [1m] model suffix. It uses beta header context-1m-2025-08-07.

## Eureka Embedding Spine (local, no Python, no Brain)

The eureka tri-modal index embeds room text LOCALLY with transformers.js. The
only network touch is the one-time model-weight download (by model id only; no
room bytes egress, Canon Part 8). These tune the model, its output dimension,
and where weights cache.

### MINDRIAN_EMBED_MODEL

**What:** The transformers.js feature-extraction model id used for local embeddings.
**Default:** `MongoDB/mdbr-leaf-ir` (the quick(260706-13z) D3 spike winner: Apache 2.0, 23M params, #1 on MTEB BEIR/RTEB <=100M params, measured 384-dim in transformers.js v4).
**Alternatives:** `Xenova/bge-small-en-v1.5` (384-dim, the diligence's named fallback), `Xenova/all-MiniLM-L6-v2` (384-dim, the pre-13z default, kept for rollback).
**Why:** A model swap is a config change plus a re-embed, never a schema edit. Set this, then reindex; the vec table rebuilds at the new model's dim automatically.

```bash
export MINDRIAN_EMBED_MODEL=Xenova/bge-small-en-v1.5
```

### MINDRIAN_EMBED_DIM

**What:** Override the embedding output dimension (positive integer).
**Default:** Resolved automatically: the model's known dim (from the built-in map) else the default model's dim. Not normally set.
**Why:** Only needed when running an env-selected model whose dim is not in the built-in map. embedTexts always stamps the TRUE dim from the vector length, so a wrong hint is caught at index time rather than silently corrupting the store.

```bash
export MINDRIAN_EMBED_DIM=768
```

### MINDRIAN_MODEL_CACHE

**What:** Directory where transformers.js caches downloaded model weights.
**Default (Phase 272, D-07):** `$HOME/.mindrian/model-cache`, created automatically if missing. Previously defaulted to transformers.js's own package-relative `env.cacheDir` (under `node_modules/@huggingface/transformers/.cache/` in a dev checkout, or the versioned plugin install directory in a marketplace install) -- `lib/core/cache-prune.cjs` deletes that directory on every version update, turning the "one-time" model download into a re-download-on-every-update bug (RESEARCH.md Finding F-10). The new default follows the same `$HOME/.mindrian/` home-dir resolution idiom already used by `lib/core/mva-state.cjs` and `lib/core/install-state.cjs`.
**Why:** Point weight storage at a caller-chosen path (a shared cache, a larger disk), or rely on the new stable default so a plugin update never forces a re-download. Set before the first embedding call; the one-time download honors it.

```bash
export MINDRIAN_MODEL_CACHE=/opt/mindrian/model-cache
```

### MINDRIAN_RS_BACKEND

**What:** Selects which backend `lib/core/rs-backend-dispatch.cjs::resolveBackend()` reports for reverse-salient / HSI computations (Phase 272, D-04).
**Values:** `cjs` (default -- the new in-process CJS port) or `python` (the retained fallback, `rs-engine.py` / `compute-hsi.py`). Any unset or unrecognized value resolves to `cjs`.
**Why:** An env flag is the only real rollback mechanism for a marketplace-distributed plugin -- a fix is not live until released and picked up, and a running session never hot-reloads, so reverting a hard cutover would otherwise mean cutting an entirely new release. `rs-backend-dispatch.cjs` is the ONE chokepoint that reads this flag; no other module decides CJS-vs-Python directly.

```bash
export MINDRIAN_RS_BACKEND=python
```

### MINDRIAN_RS_ROOM

**What:** Absolute path to the room whose signal cache the RS external and hybrid modes
(`lib/core/rs_cache.py`) read and write (Phase 296, the per-room sidecar at
`<room>/research/<topic-slug>/.rs-signal-cache/`).
**Default:** unset. Every in-repo caller now passes the room explicitly, so this variable is
normally never needed. It exists as the fallback the `lib/core/rs-pinecone-bridge.cjs` child
process uses to thread room scope into a spawned Python subprocess, and as an operator override.
**Precedence:** an explicit `room_dir` argument wins first, then `MINDRIAN_RS_ROOM`, then
`MINDRIAN_ROOM`, then no scope at all.
**Why:** with neither this nor `MINDRIAN_ROOM` set, a read function degrades to an empty result
with one stderr line, and `upsert_corpus` raises `ValueError` rather than writing a cache into a
guessed room -- writing into a guess is worse than failing loudly.

```bash
export MINDRIAN_RS_ROOM=/path/to/MindrianRooms/my-room
```

### MINDRIAN_RS_BRIDGE

**What:** Absolute path to the CJS vector bridge script `lib/core/rs_cache.py` spawns for
text-to-vector embedding, a test and debugging seam.
**Default:** `<repo>/scripts/rs-vector-bridge.cjs`.
**Why this is a SCRIPT path, not the native-extension path:** this variable names the CJS entry
point Python spawns over JSON stdio; it never touches how that script itself locates the native
`sqlite-vec` extension. The native-extension path stays locked to
`require('sqlite-vec').getLoadablePath()` per the `T-211-03` mitigation and is not
operator-configurable through this or any other environment variable.

```bash
export MINDRIAN_RS_BRIDGE=/path/to/alternate/rs-vector-bridge.cjs
```

### MINDRIAN_NODE

**What:** The node binary `lib/core/rs_cache.py` invokes when spawning the vector bridge.
**Default:** `node`.
**Why:** the mirror of the existing `MINDRIAN_PYTHON` seam in `lib/core/rs-pinecone-bridge.cjs`
(which selects the `python3` binary a CJS caller spawns) -- this is the Python-side equivalent,
selecting the `node` binary a Python caller spawns.

```bash
export MINDRIAN_NODE=/usr/local/bin/node
```

**Correction on `RS_EMBEDDING_MODEL=minilm` (Phase 296):** this value no longer opts a caller out
of a remote path on the RS external and hybrid modes, because there is no remote path left to opt
out of after `lib/core/rs_cache.py`'s Pinecone retirement -- every embed on this path already runs
through the same local encoder regardless of this value. It retains no meaning on the
external/hybrid signal-cache path; it is not documented here as a live tunable so this correction
is not deleted silently, only its former opt-out effect is.

### MINDRIAN_EUREKA_SMOKE_TIMEOUT_MS

**What:** Per-layer timebox (ms) for the `doctor --eureka-smoke` model probe (L3).
**Default:** 20000 (20s).
**Why:** L3 only embeds a real string when the model is already cached. The timebox is the safety net that turns a would-be silent hang into a reported FAIL, so the probe stays bounded inside a release gate.

```bash
export MINDRIAN_EUREKA_SMOKE_TIMEOUT_MS=30000
```

### MINDRIAN_EUREKA_SMOKE_ALLOW_DOWNLOAD

**What:** Let `doctor --eureka-smoke` L3 trigger the real model download on a cache miss.
**Default:** unset (a cache miss is a graceful PASS; the probe NEVER downloads).
**Why:** By default the smoke probe refuses to fetch weights (safe on airgapped CI and release gates). Set to `1` only when you deliberately want to warm the cache and confirm a live download.

```bash
export MINDRIAN_EUREKA_SMOKE_ALLOW_DOWNLOAD=1
```

### MINDRIAN_WHATWHY_MARGIN

**What:** The confidence-margin threshold for the tier-2a local embedding WHAT-vs-WHY classifier (`lib/core/semantic-index/embedding-classifier.cjs`). Each candidate is scored by nearest-neighbor cosine similarity against a curated WHAT set and a curated WHY set; the absolute gap between the two is the margin. A candidate whose margin is at or above this threshold is resolved locally for free; a candidate below it escalates to the tier-2b LLM classifier for that name only.
**Default:** `0.10` (a positive float). This value is measurement-calibrated in quick-task 260714-k44 against the real local encoder (`MongoDB/mdbr-leaf-ir`). That encoder is a retrieval model, not a classifier, so its WHAT-vs-WHY separation on venture vocabulary is weak and it leans WHY; at 0.10 every calibration holdout is confident-and-correct while every misclassification-prone term escalates, so a confident local verdict is trustworthy.
**When to change it:** Raise it (for example `0.15`) to escalate more candidates to the LLM tier when you want higher precision and are willing to spend more API calls. Lower it (for example `0.05`) to resolve more candidates locally for free, accepting that real companies may be confidently mislabeled WHY and suppressed. Any malformed value (`0`, a negative, or non-numeric) falls back to the calibrated default, so an operator env can never zero out or invert routing.

```bash
export MINDRIAN_WHATWHY_MARGIN=0.15
```

## Reach Hedge Ranker (Phase 222, room-local, zero egress)

When more than one reach candidate fires on a turn, `suggest_next`,
`reach_candidates`, and the per-turn auto-fire decision all resolve to one shared
scored pick, and a hand-rolled multiplicative-weights (Hedge) layer adjusts that
score from the room's own Phase 159 outcome log. Both tunables below are read
defensively with a numeric fallback in `lib/workflow/reach-hedge-ranker.cjs`, so a
malformed value can never zero out or invert ranking. Both are room-local ranking
tunables with zero egress (Canon Part 8): weight state never leaves room.db and
never enters a Brain Context Packet.

### MINDRIAN_HEDGE_UPDATE_N

**What:** The Hedge weight-update debounce window, in qualifying
`f_selector_decision` outcome events. The weights refit at most once per N events,
never per-event.
**Default:** `50` (a positive integer). This is SEED-009's own precedent number,
matching Phase 158's existing debounce discipline, not a freshly-invented one.
**Why:** Per-event updates thrash the weights (a single noisy outcome swinging them,
then correcting, then swinging again) with no accuracy benefit at this data scale.
The bound is TUNABLE-LATER from telemetry once the outcome-edge corpus grows. Any
non-integer or non-positive value falls back to the default.

```bash
export MINDRIAN_HEDGE_UPDATE_N=50
```

### MINDRIAN_HEDGE_ETA

**What:** The Hedge / multiplicative-weights (MWU) learning rate. It bounds how far
a single fold can swing the expert weights.
**Default:** `0.3` (a positive float). At 0.3 a single fold's multiplicative swing is
bounded to about exp(0.3) ~ 1.35, conservative for a two-expert Hedge (Arora-Hazan-Kale
2012).
**Why:** The horizon-optimal learning rate is T-dependent and is deliberately NOT
computed at this data scale (it would overfit at under 100 outcome edges). A fixed,
conservative rate is the honest choice until the corpus is large enough to calibrate;
TUNABLE-LATER. Any non-finite or non-positive value falls back to the default.

```bash
export MINDRIAN_HEDGE_ETA=0.3
```

## Semantic Trigger Tier (Phase 244, room-local, zero egress)

Phase 244 gives `trigger_tier` a fourth member, `content`: lexical relevance to
the room's own curated material (bm25 over the `eureka_fts` FTS5 index),
sitting between `context` and `keyword` in the frozen R3 precedence. Fusing
that signal against the D4 command-registry ranking and keeping near-duplicate
candidates from crowding out a genuinely different one needed two small,
already-shipped primitives wired together, not new ones: Reciprocal Rank
Fusion (`hybrid-retrieve.cjs::rrfFuse`) and Maximal Marginal Relevance
diversity (`lexical-overlap.cjs::lexicalOverlap` as the similarity term). Both
tunables below live in `lib/workflow/f-selector-ranker.cjs`, resolved once at
module load with a numeric fallback, so a malformed operator env can never
zero out or invert ranking. All four numeric variables are room-local ranking
tunables with zero egress (Canon Part 8): the fused/diversified lists never
leave the local process, and the similarity projection reads only LOCAL
command handles (`command`, `jtbd_label`, `framework`), never prose.

### TRIG_RRF_K

**What:** The rank-fusion `k` in `1/(k+rank)` for the cross-family fusion pass
(`_applyTierFusion`) that merges the D4 command-registry ranking against
caller-supplied tier-tagged candidate lists before the `MAX_K=3` cut.
**Default:** `25` (a positive finite number). Invalid values (non-numeric,
zero, negative) clamp back to `25`.
**Why not the textbook 60:** this repo's own 2026-07-04 small-corpus
validation (`hybrid-retrieve.cjs:8-13`) prescribed `k` in 20-30, not the
Cormack/Clarke/Buttcher SIGIR 2009 textbook default of 60: small corpora want
LESS top-rank dampening. With `MAX_K=3`, the dial's candidate list is only 3
to 6 items, which is exactly the small-corpus case that validation covers.
**Honest limitation:** at `k=25` the rank-1-versus-rank-2 RRF gap is about 3.8
percent, small relative to the frozen 0.15 `BEHAVIORAL_CHANNEL_MARGIN` detent
threshold, so RRF ordering alone rarely flips that detent on its own. The
diversity term (`TRIG_MMR_LAMBDA` below) is what actually changes outcomes;
this fusion pass earns its keep mainly when a cross-family candidate is
buried multiple ranks deep by the D4 score. `TRIG_RRF_K` is a DEDICATED
variable, never overloading the eureka subsystem's own room-scale fusion-k
dial: the two consumers have different corpus sizes, so sharing one dial
would couple two unrelated tuning knobs.

```bash
export TRIG_RRF_K=25
```

### TRIG_MMR_LAMBDA

**What:** `MMR_LAMBDA_RELEVANCE`, the relevance-vs-diversity weight for the
greedy Maximal Marginal Relevance pass (`_applyMmrDiversity`) that runs after
fusion and before the `MAX_K=3` slice, so three near-duplicate same-family
candidates cannot occupy every top slot when a genuinely different candidate
is available.
**Default:** `0.7`, clamped to the closed interval `[0, 1]`. Any non-finite or
out-of-range value falls back to `0.7`.
**Orientation, stated in the user's terms:** this is the RELEVANCE weight, not
a diversity weight. `1.0` means pure relevance (the diversity term is zeroed
out, output equals plain relevance order); `0.0` means pure diversity (the
relevance term is zeroed out, the greedy loop picks purely to minimize
similarity to what is already selected). At the shipped default of `0.7`,
relevance dominates but a sufficiently similar top candidate can still be
displaced by a more diverse runner-up.
**The ROADMAP inversion, named so it is not repeated as a bug report:**
ROADMAP SC3 states the MMR formula as
`(1-lambda)*relevance - lambda*max_similarity_to_selected`. That form is
algebraically equivalent to the canonical Carbonell and Goldstein (SIGIR
1998) orientation under `lambda' = 1 - lambda`, but the SEMANTICS OF THE KNOB
ARE FLIPPED: writing `lambda=0.7` under the ROADMAP's form intending "mostly
relevance" would actually produce "mostly diversity". This implementation
follows the CANONICAL orientation (`lambda * Rel - (1-lambda) * maxSim`), and
the constant is named `MMR_LAMBDA_RELEVANCE` so the name itself carries the
correct semantics. SC3's one-line formula needs a navigator amendment to
match; see `.planning/phases/244-semantic-trigger-tier/244-RESIDUALS.md`
Section 2 for the exact wording change.

```bash
export TRIG_MMR_LAMBDA=0.7
```

### TRIG_CONTENT_MIN_HITS

**What:** The floor on `hit_count`, the plain number of `eureka_fts` bm25
matches, below which the `content` trigger tier's sensor (`SENS-16`,
`sensor-content-relevance.cjs`) does not fire.
**Default:** `2` (a non-negative number, read from source at doc time). Any
non-numeric or negative value falls back to `2`.
**Why it moves what the user sees:** raising it (for example `3`) makes the
content tier fire only on turns with stronger corpus-relative evidence,
reducing false positives on a thin match; lowering it (for example `1`) makes
the tier fire more readily, at the cost of surfacing weaker single-word
coincidences.

```bash
export TRIG_CONTENT_MIN_HITS=2
```

### TRIG_CONTENT_MIN_COVERAGE

**What:** The floor on `coverage`, the fraction of sanitized query tokens
present in the top hit's indexed text, below which the `content` trigger
tier's sensor does not fire.
**Default:** `0.34` (a float in `[0, 1]`, read from source at doc time). Any
non-numeric or out-of-range value falls back to `0.34`.
**Why coverage, not an absolute bm25 threshold:** bm25 is NOT comparable
across queries, because it varies with query term count and corpus
statistics, so a fixed bm25 cutoff would mean different things on different
turns. Coverage is comparable across turns. The measured separation on the
live `rethinking-mindrianos` room (244-RESEARCH.md Pitfall 3) supports the
default: relevant turns landed at 40 and 100 percent coverage, one weak
spurious match landed at 17 percent. **Research assumption A5, carried as
STILL OPEN in the residual register:** this was measured on ONE room only; a
second room should validate the floor before it is treated as settled.
**Why it moves what the user sees:** raising it (for example `0.5`) requires
a tighter lexical match before the content tier fires, reducing spurious
single-token coincidences; lowering it (for example `0.2`) makes the tier
more permissive, closer to the 17 percent spurious-match floor the research
measured.

```bash
export TRIG_CONTENT_MIN_COVERAGE=0.34
```

### MOS_NO_DETACHED_FTS_BUILD

**What:** A TEST SEAM, not a user knob (matching how this file treats other
seams, for example `MINDRIAN_EUREKA_SMOKE_ALLOW_DOWNLOAD` above). Setting it
to `1` suppresses the detached `scripts/fts-index-drain.cjs` spawn that
`spawnFtsBuildDrain` would otherwise fire when the content tier's sensor
enqueues a lazy index build on first miss, so a test can own the timing of
that build itself instead of racing a background process.
**Default:** unset (the detached spawn fires normally).
**Why:** without this seam, a hermetic test that forces an absent or stale
`eureka_fts` index would non-deterministically race a real detached child
process. This is not something a user should ever need to set in normal
operation; it exists for `tests/test-244-fts-index-lifecycle.cjs` and its
siblings.

```bash
export MOS_NO_DETACHED_FTS_BUILD=1
```

## Graph Derivation Floors (Phase 224, room-local, zero egress)

When a room artifact is written, Phase 224 scores it against the room's other
artifacts with the LOCAL encoder and proposes typed CASCADE edges for the pairs
that clear a similarity floor. The score is a topical cosine (symmetric), so the
score-only layer claims CONVERGES and INFORMS ONLY (D-01): a high band maps to
CONVERGES, a moderate band maps to INFORMS with the direction older-artifact
-INFORMS-newer. Stance edges (CONTRADICTS / INVALIDATES / REFINES / ROOT_CAUSES)
are structurally excluded here because a false stance edge is the noisiest
possible proposal to a navigator; those are reserved for a future
LLM-critiqued pass, never this score-only layer.

Both floors are read at CALL time by `lib/core/graph-derive-classifier.cjs` with
a guarded fallback: a non-numeric value, `0`, a negative value, or a value above
`1` falls back to the calibrated default for that floor, and a pair where
`DERIVE_CONVERGES_FLOOR` sits below `DERIVE_INFORMS_FLOOR` (band inversion)
falls back to BOTH calibrated defaults. So a malformed operator env can never
zero out or invert derivation. Both are room-local ranking tunables with zero egress (Canon Part
8): scoring runs on LOCAL bytes and the derived edges never enter a Brain
Context Packet.

The defaults are FIXTURE-CALIBRATED, not intuition constants. Measured
2026-07-15 with the real local encoder (MongoDB/mdbr-leaf-ir, q8, 384-dim) over
the b2-journey fixture (`tests/helpers/fixture-room-224.cjs`), via the
`--calibrate` leg of `tests/test-224-classifier.cjs`: the one RELATED pair
scored 0.6095 while the highest observed NON-related (noise) pair scored 0.3683
(noise mean ~0.10 across 190 pairs). The floors sit above that noise ceiling
with a clear margin, biased UPWARD (precision over recall). The evidence table
lives in the `graph-derive-classifier.cjs` module header; the entries below
document THOSE numbers, never re-derived ones.

### DERIVE_CONVERGES_FLOOR

**What:** The semantic-similarity floor (a 0..1 float) at or above which a scored
artifact pair is proposed as a CONVERGES edge (the high band).
**Default:** `0.55`. Calibrated below the 0.6095 related pair (so it fires
CONVERGES on real related prose) and ~0.18 above the 0.3683 noise ceiling (so
cross-domain noise never fires).
**Why:** Raising it (for example `0.6`) silences the graph -- fewer proposals,
higher precision. Lowering it risks the false-proposal flood CONTEXT.md was
designed against: a navigator drowning in wrong CONVERGES proposals stops
trusting all of them. Precision over recall, always: these edges land as
proposals a human ratifies, so a wrong one costs trust, a missed one costs only
a later re-derive.

```bash
export DERIVE_CONVERGES_FLOOR=0.55
```

### DERIVE_INFORMS_FLOOR

**What:** The semantic-similarity floor (a 0..1 float) at or above which a scored
artifact pair is proposed as an INFORMS edge (the moderate band, directed
older-artifact-INFORMS-newer). A pair at or above DERIVE_CONVERGES_FLOOR becomes
CONVERGES instead; a pair below DERIVE_INFORMS_FLOOR derives nothing.
**Default:** `0.45`. A moderate band strictly between the 0.3683 noise ceiling
and the 0.55 CONVERGES floor (~0.08 margin above noise).
**Why:** The same precision-over-recall bias as the CONVERGES floor. Lowering it
toward the noise ceiling starts proposing INFORMS edges on topic coincidence;
raising it collapses the moderate band toward CONVERGES-only.

```bash
export DERIVE_INFORMS_FLOOR=0.45
```

**D-04 (no floor makes the system guess).** Neither floor is a fallback path:
when the local encoder is unavailable, the derivation layer scores nothing,
writes a single scalar-only `derivation_skipped` disclosure marker, and moves
on. There is NO lexical-only degrade -- a symmetric keyword score cannot
honestly type an edge, so unavailability is a DISCLOSED skip, never a silent
lexical guess. The floors only ever gate a real encoder score. Quick 260917-o1e:
a pass that finishes WITH the encoder available now writes the matching
`derivation_completed` disclosure, so the skip marker is no longer the only
memory the derive layer keeps and a stale skip cannot outlive live evidence.

### MOS_NO_DETACHED_DERIVE

**What:** A test seam and an operator escape hatch, not a user knob (matching
how this file treats other seams, for example `MOS_NO_DETACHED_FTS_BUILD`
above). Setting it to `1` suppresses the detached `--worker` re-spawn
`scripts/gsd-graph-derive-drain.cjs` otherwise fires on its bare SessionStart
entry point, so the drain runs in-process and the caller owns the timing.
**Default:** unset (the detached spawn fires normally).
**Why:** the SessionStart hook budget cannot cover a cold encoder load plus a
room-scoped scoring pass, so the hook entry point detaches. A human or a test
that needs to SEE the drain run must suppress that detach, and the script
never reads stdin, so there is no piping alternative -- the manual,
in-process run is:

```bash
MOS_NO_DETACHED_DERIVE=1 node scripts/gsd-graph-derive-drain.cjs --room <dir> [--dry-run]
```

## Background Workers Bound (Phase 379.1, room-local, zero egress)

On 2026-10-21 one room of 2,163 artifacts held 2,338,203 artifact pairs. The graph-derive drain tried to embed and score all of them, and the scout cadence runner ran a full singular value decomposition (Jacobi) on its matrix for 2 to 4 hours per run. Phase 379.1 puts a bound on every part of that path: one embed per content hash, a top-k pruner, a pair cursor, a time budget, a low priority, a PID-checked lock, an artifact cap on the scout, a step timeout, and a declared scope that keeps generated engine-input folders out of both walkers. Every tunable below is read at CALL time, falls back to its default on a junk value (not a positive integer, zero, a negative number), and is room-local with zero egress (Canon Part 8): nothing here reaches the Brain.

### MINDRIAN_EMBED_THREADS

**What:** The ONNX intra-op thread count of the local encoder, passed to the one `pipeline()` call in `lib/core/semantic-index/embedding-spine.cjs`.
**Default:** `2`. The value is capped at the host's logical cores minus 1 (never below 1).
**Read:** at call time, each time the encoder session options are built.
**Why:** Before the cap, one embed used 22 threads and 10 cores. After it: 12 threads and 2 cores (measured, Plan 02). Raise it only on a machine you do not work on while the drain runs.

```bash
export MINDRIAN_EMBED_THREADS=2
```

### MINDRIAN_EMBED_ALLOW_SPINNING

**What:** The ONNX `session.intra_op.allow_spinning` config value, passed through `session_options.extra`. This extra block shipped: the Wave 0 probe showed that the Node binding honours it on onnxruntime-node 1.30.0.
**Default:** `0` (spinning off). Only the string `1` turns it on; any other value reads as `0`.
**Read:** at call time.
**Why:** A spinning worker thread burns CPU while it waits. The probe measured no idle-CPU drop from the flag, so the thread cap above is the real control; the flag stays off as a second guard.

```bash
export MINDRIAN_EMBED_ALLOW_SPINNING=0
```

### MINDRIAN_EMBED_BATCH

**What:** How many texts the local encoder takes in one forward pass. It is the large-N out-of-memory guard in `lib/core/semantic-index/embedding-spine.cjs`, and the drain embed phase takes its batch from the same function.
**Default:** `8`. A value that is not a positive integer (zero, a negative number, text, empty) reads as the default.
**Read:** at call time.
**Why:** Phase 379.1 gap closure (plan 09, decision recorded 2026-10-22 in `tests/fixtures/379.1/rss-decision.json`): on the 2,105-artifact large-room fixture the drain worker peaked at 1813.7 MB at batch 32 and at 795.3 MB at batch 8 (`tests/fixtures/379.1/probe-drain-rss.json`, measured on this machine; the release leg limit is 1,024 MB). The default was 32 before. The median drain clock was 58.7 s at batch 8 and 48.8 s at batch 32. The change reaches every encoder user on CLI, Desktop and Cowork. Windows reports peak working set where Linux reports peak RSS; the numbers were not measured on Windows.

```bash
export MINDRIAN_EMBED_BATCH=8
```

### MINDRIAN_DERIVE_PRUNE_K

**What:** How many nearest neighbours per artifact the drain keeps as candidate pairs. The drain scores about N x k pairs, not N x (N - 1) / 2.
**Default:** `20`. The value is the `chosen_k` of the measured probe (`tests/fixtures/379.1/probe-k.json`): at k = 20 the pruner kept every CONVERGES edge and 99.25 percent of INFORMS edges on a 300-artifact sample of the incident room; at k = 10 it lost 14.6 percent of INFORMS edges.
**Read:** at call time, by `lib/core/graph-derive-classifier.cjs`.
**Why:** A lower k is faster and loses more edges. A higher k is slower and loses fewer. The `pairs_pruned` number in the `derivation_completed` event counts the pairs not scored; it does not count edges lost.

```bash
export MINDRIAN_DERIVE_PRUNE_K=20
```

### MINDRIAN_DERIVE_MAX_PAIRS_PER_DRAIN

**What:** The most pairs one drain run may score before it saves its cursor and exits.
**Default:** `5000`.
**Read:** at call time, by `scripts/gsd-graph-derive-drain.cjs`.
**Why:** A room-scope entry is a cursor over a bounded candidate list. Each drain scores one slice, so a large room finishes over several drains and never in one runaway pass. The release leg in smoke mode sets it to 50.

```bash
export MINDRIAN_DERIVE_MAX_PAIRS_PER_DRAIN=5000
```

### MINDRIAN_DERIVE_MAX_PAIRS_PER_ENTRY

**What:** The most candidate pairs one queue entry may hold in total. An entry above the ceiling is skipped with a disclosed `derivation_skipped` event (reason `pair_cap_exceeded`), never silently.
**Default:** `50000`. The incident room needs at most 43,260 pairs (2,163 x 20), so it runs through the cursor; a room above about 2,500 artifacts hits the ceiling.
**Read:** at call time, by `lib/core/graph-derive-classifier.cjs` and the drain.
**Why:** The ceiling is the last stop behind the pruner. A future SimHash or LSH pruner is the planned way to go above it (seed on file).

```bash
export MINDRIAN_DERIVE_MAX_PAIRS_PER_ENTRY=50000
```

### MINDRIAN_DERIVE_BUDGET_MS

**What:** The wall-clock budget of one drain run in milliseconds. Every loop that can run long checks the deadline from the inside. A backstop timer ends a stalled worker at the budget plus 60 seconds.
**Default:** `240000` (4 minutes).
**Read:** at call time.
**Why:** A drain always makes at least one embed batch and scores at least one pair, so a tiny budget still makes progress. The release leg derives the drain budget from its clock limit.

```bash
export MINDRIAN_DERIVE_BUDGET_MS=240000
```

### MINDRIAN_DERIVE_SKIP

**What:** An operator switch. `1` ends the drain (the hook entry and the worker) before any work, with no output. It is the sibling of `SCOUT_CADENCE_SKIP`.
**Default:** unset (the drain runs).
**Read:** at call time, first thing in `main`.
**Why:** A person who needs the machine quiet can stop the background drain without editing hooks.

```bash
export MINDRIAN_DERIVE_SKIP=1
```

### MINDRIAN_NPM_RECONCILE_SKIP

**What:** An operator switch. `1` makes the SessionStart dependency check (`scripts/sessionstart-npm-reconcile.cjs`) print its normal `{"continue":true}` and exit 0 before it reads the plugin folder, loads the install code, or starts npm. It is the sibling of `MINDRIAN_DERIVE_SKIP`.
**Default:** unset (the check runs, and it installs missing dependencies under the plugin folder).
**Read:** at call time, first thing after the hook arms its error handler.
**Why:** An isolated session (for example the voice and operation eval of Phase 369.6) must not write under the plugin folder. With the switch on, nothing installs, so a session with missing dependencies stays without them until a session starts with the switch off. Any value other than `1` keeps the check on.

```bash
export MINDRIAN_NPM_RECONCILE_SKIP=1
```

### MINDRIAN_RS_MAX_ARTIFACTS

**What:** The artifact cap of the scout. Above the cap, `runModeInternal` returns a degraded result (`artifact_cap_exceeded`) before it builds the LSA matrix; the HSI tier-1 engine returns the same error. Both say how many artifacts the scope removed.
**Default:** `400`. The value is `rs_max_artifacts_default` of `tests/fixtures/379.1/probe-svd-parity.json`, where a Jacobi solve at 400 artifacts took 50,663 ms. The default did not rise when the randomized solver shipped; raising it is a filed seed.
**Read:** at call time, by `lib/core/rs-engine.cjs`.
**Why:** The LSA matrix grows with the artifact count, and the Jacobi solver grows faster. The cap keeps the scout inside its step timeout whatever the room size.

```bash
export MINDRIAN_RS_MAX_ARTIFACTS=400
```

### MINDRIAN_SCOUT_STEP_TIMEOUT_MS

**What:** The hard time limit for each step the scout cadence runner starts. The runner kills a step that runs past it (SIGKILL) and records the step as degraded.
**Default:** `300000` (5 minutes).
**Read:** at call time, by `scripts/scout-cadence-runner.cjs`.
**Why:** A parent-side kill is the only limit that works on a synchronous loop that no timer inside the child can interrupt. The runner also arms its throttle stamp at the start of a run, so a killed run still counts as the interval's run.

```bash
export MINDRIAN_SCOUT_STEP_TIMEOUT_MS=300000
```

### MINDRIAN_SVD_SOLVER and MINDRIAN_SVD_RANDOMIZED_MIN_SIDE

**What:** `MINDRIAN_SVD_SOLVER` forces the solver of `lib/core/numeric/svd.cjs`: `jacobi` or `randomized` (any other value means auto). `MINDRIAN_SVD_RANDOMIZED_MIN_SIDE` is the auto-rule threshold.
**Default:** auto. The randomized solver runs when the smaller side of the matrix is above `MINDRIAN_SVD_RANDOMIZED_MIN_SIDE` (default `300`) and k + 10 fits inside that side; otherwise the Jacobi path runs exactly as before. The randomized solver has a code-constant seed, so the same input gives the same output. It shipped because the Plan 03 gate passed: Spearman 0.9965 against Jacobi, and a 2,105 x 2,000 solve took 304 ms.
**Read:** at call time.
**Why:** Force `jacobi` to compare results or to rule the new solver out when you debug. The envelope names the path that ran as `solver`.

```bash
export MINDRIAN_SVD_SOLVER=jacobi
export MINDRIAN_SVD_RANDOMIZED_MIN_SIDE=300
```

### MINDRIAN_VOICE_REMINDER

**What:** The per-turn voice and operation line (Phase 369.6 plan 12, owner ruling R-06). On each Claude Code CLI turn the UserPromptSubmit hook `scripts/intent-classifier.cjs` writes one static line from `lib/hmi/larry-identity.cjs` (`REMINDER_LINE`). It restates the voice core (the move glyph and label, 2 to 8 sentences, at most one question, no framework list unless asked, claim only what ran) and one clause of the operation contract (run the room and Theo silently, speak as the navigator's own knowledge, end on the suggested step).
**Default:** on. The line is static: the same bytes every turn, inside a declared byte ceiling (`REMINDER_BUDGET_BYTES`, 300 bytes). It holds no room content and no user text, and it makes no Brain call (Canon Part 8). It is skipped for a slash command and for an empty prompt. It sits outside the NAVIGATION DECISION block, so the unchanged marker cannot remove it.
**Read:** at call time, on every prompt. Set `MINDRIAN_VOICE_REMINDER=0` to turn the line off. Any other value keeps it on.
**Why:** The identity reached the model once, at SessionStart. A per-turn line keeps the voice and the invisible-operation rule present on every turn at a fixed, small cost (one line, inside 300 bytes). Its effect on the model is measured, never assumed. CLI only: Desktop and Cowork have no hooks and the MCP wire budget is full, so they carry the compact rules through voice-dna instead.

```bash
export MINDRIAN_VOICE_REMINDER=0   # turn the per-turn line off
```

### MINDRIAN_SCOPE_OVERBROAD_DIR_SHARE

**What:** The directory share above which a declared artifact scope is ignored as overbroad. It is a decimal in the range above 0 and up to 1.
**Default:** `0.5`. When the patterns of the declaration prune more than half of the directories, or prune every artifact, `lib/core/artifact-scope.cjs` empties the patterns (the marker files still apply) and reports `overbroad`.
**Read:** at call time, when the scope loads.
**Why:** A directory share, not an artifact share, on purpose: the legitimate declaration of the incident prunes one directory that holds 98 percent of the files. A declaration of `*` or `**` is rejected before the walk and would trip the guard at 100 percent.

```bash
export MINDRIAN_SCOPE_OVERBROAD_DIR_SHARE=0.5
```

### The artifact scope file and the two marker files

A room keeps generated engine-input folders out of the derive and scout walks in two ways. Both walkers (the drain classifier and the scout engine) read the same scope module.

- **Marker files (authoritative).** A directory that holds `.mos-generated` or `engine-input-manifest.json` is excluded. The overbroad guards never apply to markers. On the incident room the markers exclude 2,119 of 2,163 artifacts, and that is correct.
- **Declared patterns.** `<room>/.mindrian/artifact-scope.json`, version 1, with an `exclude` array of relative POSIX glob patterns (`*` inside one segment, `**` for zero or more whole segments). A file that does not parse excludes nothing and is reported. A bad pattern is dropped and counted. A wildcard-only pattern is rejected. The two overbroad guards above empty a declaration that would hide too much.

`node scripts/doctor.cjs` names an invalid or overbroad declaration, and every `derivation_completed` and `derivation_skipped` event carries `scope_excluded_dirs`, `scope_excluded_artifacts` and `scope_overbroad`, so a reader sees what the scope removed.

### MINDRIAN_LARGE_ROOM_CLOCK_MS, MINDRIAN_LARGE_ROOM_CPU_MS and MINDRIAN_LARGE_ROOM_RSS_MB

**What:** The limits of the large room leg of the real-room release run (`scripts/release-lib/large-room-leg.cjs`). Each child (the drain worker and the scout) must stay under all three: wall-clock milliseconds, CPU milliseconds and peak resident memory in megabytes.
**Default:** `300000` ms, `600000` ms and `1024` MB.
**Read:** at call time, when the leg runs. A value that is not a positive integer falls back to the default.
**Why:** RULE 10 (`docs/RELEASE-CEREMONY-RULING-SYSTEM.md`) refuses a cut whose receipt has no large room leg, a smoke leg, or a leg that breached a limit. Raise a limit only with a written reason; a limit raised to pass is a hidden regression.

```bash
export MINDRIAN_LARGE_ROOM_CLOCK_MS=300000
export MINDRIAN_LARGE_ROOM_CPU_MS=600000
export MINDRIAN_LARGE_ROOM_RSS_MB=1024
```

`MOS_NO_DETACHED_DERIVE=1`, documented above, is also what the leg sets on its drain child so the drain runs in-process and the leg owns the timing.

## Zero-Score No-Match Gate Floor (Phase 225, room-local, zero egress)

When a user message fingerprint-matches NO known room (every room scores zero)
AND the session has a real bound primary, the intent-classifier tripwire fires a
distinct F.8 "no room matched" Decision Gate (continue-in-primary / new-project /
no-room) instead of silently landing the write in the old bound primary
(SEED-039 proving_case_2, the line-509 gap closed this phase). This floor is the
anti-overfire guard that keeps trivial acknowledgements silent while a
substantive conversational reframe still clears it. The value is read defensively
in `scripts/intent-classifier.cjs` with a numeric fallback, so a malformed
operator env can never zero out or invert the gate. The gate carries room slugs
only, never prompt content, to the LOCAL renderer (Canon Part 8: zero Brain egress).

### MINDRIAN_ZERO_SCORE_GATE_MIN_TOKENS

**What:** The minimum count of DISTINCT surviving message tokens (post-stopword,
each of length >= 2, deduplicated) a zero-score message must carry before it can
fire the no-match F.8 gate. Distinct, not raw: a repetitive message ("ok ok ok ok
ok ok ok ok") carries many raw tokens but few distinct ones and must not clear
the floor. A message with fewer surviving distinct tokens preserves the legacy
silence.
**Default:** `8` (a positive integer). Paired with PD-1's once-per-session-per-room
trace suppression so the gate fires at most once per room per session even under
sticky.
**Why (PD-3, anti-overfire):** This is the explicit guard against the Phase-210
over-enforcement mistake. A trivial acknowledgement ("ok", "thanks", "sounds
good") must NOT fire the gate and must preserve the legacy zero-score silence,
while a substantive conversational reframe (SEED-039 proving_case_2, the Gaurav
student-reframe incident) clears the floor and gets the gate. Raise it (for
example `12`) if the gate fires on routine short prompts; lower it (for example
`5`) only if a genuine reframe was missed. Any non-integer or non-positive value
falls back to the calibrated default.

```bash
export MINDRIAN_ZERO_SCORE_GATE_MIN_TOKENS=8
```

## Eureka Reasoning-Mode Pair Cap (Phase 226, room-local, zero egress)

When the local embedding encoder is unavailable (a cold machine, no cached model)
or a room's typed-edge graph is too thin, `/mos:eureka` degrades to the
encoder-free REASONING-mode fallback (SEED-058): it reads raw room markdown,
pre-filters candidate pairs with the free Jaccard lexical anchor, and runs the SAME
Grounding Guard two-pass rubric at full rigor. The paid rubric pass is the cost, so
the fan-out into it must be bounded by a cap, never by room size. This floor is that
cap. It carries no user content anywhere; the whole path is LOCAL raw-markdown +
in-session judge, zero Brain egress (Canon Part 8).

### MINDRIAN_EUREKA_REASONING_MAX_PAIRS

**What:** The maximum number of candidate pairs the free Jaccard pre-filter selects
and sends to the (paid) reasoning rubric per run. A room with 200 entries has on the
order of 20,000 raw cross-section pairs; the pre-filter keeps only the cap-many
lowest-lexical-overlap pairs (the eureka band: shared meaning the vocabulary hides),
so the rubric cost is bounded by the cap, never by room size. The value is read at
call time in `lib/core/eureka/reasoning-mode.cjs` (`reasoningMaxPairs()`), so an
override in a child process env is honored immediately.
**Default:** `25` (a positive integer). Chosen to match the embedded path's own
`--top 25` ranked-list length, so the reasoning fallback surfaces a working
diagnosis of the same shape and size the full embedded run would. Byte-matches the
`reasoning-mode.cjs` source constant (`envInt('MINDRIAN_EUREKA_REASONING_MAX_PAIRS', 25)`).
**Why (D8 bounded fan-out):** The reasoning path deliberately runs no AHP composite
(a blended quality score would fuse trust-in-evidence with pair plausibility, the
explicit Bad case), so this cap is the ONLY cost control on the fallback and there is
no new AHP floor to tune alongside it. Raise it (for example `40`) only if a large
room's genuine cross-domain pairs are being pre-filtered out before the rubric sees
them; lower it (for example `10`) to keep a self-judging session short. Any
non-integer or non-positive value falls back to the calibrated default.

```bash
export MINDRIAN_EUREKA_REASONING_MAX_PAIRS=25
```

## Verb/Reach Affinity Margin (Phase 245, build-time only, zero egress)

Requirement 1's Brain-verb fusion term needs the INVERSE of
`reachIdToSkillFamily`: given a canonical verb, which of the frozen six reaches
does it key onto. That inverse is not a bijection (`'Run Methodology'` inverts to
BOTH `context_block` and `brain_consult`, and 5 of the 10 frozen
`CANONICAL_VERBS` have no reach preimage at all), so the affinity is derived
semantically at BUILD time by `scripts/derive-verb-reach-affinity.cjs` using the
already-shipped local encoder, then committed as the frozen
`VERB_REACH_AFFINITY` table in `lib/core/verb-reach-affinity.cjs`. The runtime
lookup is a plain frozen-object read: zero cost, zero I/O, zero network. The
variable below tunes the DERIVATION, not the runtime.

### MINDRIAN_AFFINITY_MARGIN

**What:** The top1-minus-top2 cosine margin that decides, per canonical verb,
whether one reach wins outright or several are tied. A verb whose margin is at or
above this value maps to `{ winner: 1 }`. A verb whose margin falls below it maps
to an even split across every reach within the margin of the top score (this is
what gives `'Run Methodology'`'s genuine two-way ambiguity a principled
resolution instead of an arbitrary pick). A verb whose best similarity is below
this value in ABSOLUTE terms maps to `null`, the documented no-op for a verb with
no reach preimage. Resolved at module load in
`lib/core/verb-reach-affinity.cjs` (`resolveAffinityMargin()`) and read by
`scripts/derive-verb-reach-affinity.cjs`.
**Default:** `0.05`, accepted range `(0, 1)` exclusive. Any non-numeric,
non-finite, non-positive, or out-of-range value silently falls back to `0.05`
(the same garbage-falls-back-never-warns discipline as `BRAIN_STALE_AGE_DAYS`).
**Why 0.05 and why TUNABLE-LATER:** it is a low-data starting point carried over
from the sibling `embedding-classifier.cjs` margin discipline, not a value
calibrated against a verb/reach outcome corpus, because no such corpus exists
yet. Raise it (for example `0.10`) to make the derivation more conservative,
producing more ties and more `null`s rather than confident single winners; lower
it (for example `0.02`) to force more outright winners. Revisit once the 245-07
fusion term has produced enough outcome edges to measure whether the split verbs
actually behave as ties in practice.
**Scope note:** changing this variable changes nothing at runtime on its own. It
only affects a fresh `node scripts/derive-verb-reach-affinity.cjs` run, and that
script gates NO build and NO release by design (an encoder failure must never
block a cut).

```bash
export MINDRIAN_AFFINITY_MARGIN=0.05
```

### MINDRIAN_AFFINITY_FLOOR

**What:** The ABSOLUTE cosine below which a verb is recorded as having no reach
affinity at all (`null`). This is a different question from
`MINDRIAN_AFFINITY_MARGIN` above, which is a RELATIVE top1-minus-top2 spread, and
the two need numbers on completely different scales.
**Default:** `0.70`, accepted range `(0, 1)` exclusive, same
garbage-falls-back-never-warns parse as the margin.
**Why a separate constant exists:** a sentence encoder's cosine is not a
zero-based scale. The shipped default model (`MongoDB/mdbr-leaf-ir`) returns
roughly `0.40` to `0.55` for two ARBITRARY UNRELATED English phrases, so a
margin-sized `0.05` absolute floor is structurally unreachable: the `null` branch
becomes dead code and every verb gets force-fitted onto some reach. The first
live derivation run demonstrated exactly that, emitting a 5-way `0.2` split for
`'Synthesize'` and a 3-way split for `'Bank Opportunity'`.
**Calibration, stated honestly rather than presented as derived:** `0.70` sits
inside a `0.069`-wide empty band in that first live cosine matrix, separating
every forward-map-confirmed verb (top1 in `0.7615` .. `0.8626`) from every verb
with no reach preimage (top1 in `0.5229` .. `0.6929`). It also coincides with the
already-frozen Canon Part 3 `RECOMMEND_FLOOR` of `0.70`, the value this codebase
already treats as "confident enough to recommend". It is TUNABLE-LATER and is NOT
calibrated against an outcome corpus, because none exists yet. Raise it to record
more verbs as `null`; lower it to let weaker semantic affinities through.
**Scope note:** like the margin, this changes nothing at runtime on its own. It
affects only a fresh `node scripts/derive-verb-reach-affinity.cjs` run, and that
script gates no build and no release by design.

```bash
export MINDRIAN_AFFINITY_FLOOR=0.70
```

## Reach Signal Fusion (Phase 245, room-local, zero egress)

`buildSignalNudges` in `lib/workflow/reach-hedge-ranker.cjs` blends three inputs
into a `reach_id`-keyed score map that 245-08 merges at the dial render callsite:
the TOP-ranked fired sensor reach, every OTHER distinct fired reach, and Brain's
suggested canonical verb routed through `verbReachAffinity`. Everything it reads
is a `reach_id` enum, a `CANONICAL_VERBS` enum member, or a number. No prose, no
db, no fs, no network, no Brain call.

The one thing to understand before touching either variable: these are FRACTIONS
OF HEADROOM, never additive scores. The fusion computes
`base + fraction * (FUSION_CEILING - base)` with `FUSION_CEILING = 0.69`, which
sits deliberately below the frozen Canon Part 3 `RECOMMEND_FLOOR` of `0.70`. That
shape is what makes the bound STRUCTURAL: because the summed fraction is capped
at `NUDGE_FRACTION_CAP = 0.95`, strictly below 1, the fused score is strictly
below `0.69` for every base, no matter how the two variables below are set. The
fusion changes WHICH reach ranks first; it can never promote a reach to
RECOMMENDED. Setting either variable to a hostile value cannot break that
invariant, which is why both accept a plain fallback rather than a warning.

### MINDRIAN_SENSOR_TOP_FRACTION

**What:** The share of the remaining distance to `FUSION_CEILING` granted to the
`reach_id` of the TOP-ranked fired sensor reach, i.e. index 0 of the array
`rankFiredCandidates` returned, with the Phase 245-07 `SENS_PRIORITY` tie-break
already applied.
**Default:** `0.60`, accepted range `(0, 1]`. Anything unset, empty,
non-numeric, non-finite, zero, negative, or greater than 1 silently falls back.
**Why:** at the default, a fired reach with no supplied base score fuses to
`0.5 + 0.60 * (0.69 - 0.5) = 0.614`, which strictly exceeds the orchestrator's
`0.5` registry default for `cross_room`. That headroom is what makes a reorder
achievable at all: a smaller fraction leaves a fired reach unable to out-rank an
unfired registry-only one, and Requirement 1's "the dial's top item changes when
the signal changes" acceptance criterion quietly stops being satisfiable. Raise
it to make a fired sensor dominate the ranking harder; lower it to make the
supplied base scores matter more. TUNABLE-LATER from dial-outcome telemetry.
**Scope note:** room-local and per-turn. It affects ranking ORDER only, never
marker state, and never leaves the machine.

```bash
export MINDRIAN_SENSOR_TOP_FRACTION=0.60
```

### MINDRIAN_BRAIN_VERB_FRACTION

**What:** The share of the remaining headroom granted to the `reach_id`s that
`verbReachAffinity(brainVerb)` names, multiplied by that entry's per-reach
weight.
**Default:** `0.35`, accepted range `(0, 1]`, same silent-fallback parse.
**Why:** it sits below the sensor top fraction on purpose, because a fired sensor
is a this-turn observation while the Brain verb is a session-derived suggestion.
The per-reach multiply is load-bearing rather than decorative: `'Run Methodology'`
is by far the most common verb in the vocabulary and returns a TWO-entry
`0.5 / 0.5` split across `context_block` and `brain_consult`, so an ambiguous verb
SPLITS its fraction instead of landing at full strength on both reaches. Note
also that 5 of the 10 canonical verbs have no reach preimage and return `null`,
which means "contribute no verb term this turn", not "contribute zero to every
reach", so on those turns this variable has no effect at all.
**Scope note:** applies ONLY in `mode_a`. Canon Part 3 makes `mode_b` local-only
and `tier_0` the Brain-absent fallback, so a Brain-derived nudge has no standing
in either and this variable is inert there. The sensor terms are unaffected by
tier.

```bash
export MINDRIAN_BRAIN_VERB_FRACTION=0.35
```

## MINDRIAN_MCP_FIRST (MCP daemon lifecycle, no longer a room-resolution gate)

**Not documented here before Phase 248** -- this entry closes that gap, and states the flag's
CURRENT meaning explicitly so a silent semantic drift never goes unrecorded again (research
Open Question 2 / D-07 amendment: "a flag whose documented meaning silently changed is this
repo's known bug class").

**What it used to gate (pre-Phase 248, now REPEALED):** every one of the nine MCP room
resolvers only consulted a session's `room_bind` write inside `if (isMcpFirst(surface))`, and
`MINDRIAN_MCP_FIRST` is unset on every install by default (D-07) -- so a bound session's write
was, in practice, never read. Phase 248 collapsed all nine copies into
`lib/mcp/session-room.cjs`, whose read path calls the core session-aware resolver
UNCONDITIONALLY. **Room RESOLUTION no longer consults this flag at all**, for any surface, in
any state.

**Its remaining LIVE consumers** (re-grepped at execution time via
`grep -rn "isMcpFirst(" lib/ bin/ --include=*.cjs`; comments excluded, executable call sites
only):

| File | What it gates now |
|------|--------------------|
| `lib/mcp/mcp-first-flag.cjs` (the definition itself, plus `isWritePathEnabled`'s internal call) | The WRITE-PATH PERMISSION gate for foreign MCP hosts (`graph_write`/`memory_event`/`artifact_file`), a Phase 234-05 concern entirely orthogonal to room resolution -- "may this call write", never "which room does this call read". 2026-08-19: since quick task 260819-bql, the default-on population also includes Claude Code itself; the flag's remaining override value is for an unidentified client or the tier1 hosts (Grok Build, OpenCode) that keep their own hook channel. |
| `bin/mindrian-mcp-server.cjs` (`isMcpFirst(surface.surface)`, the daemon's HTTP branch) | DAEMON LIFECYCLE: whether the Streamable HTTP transport wires a per-session transport map (`sessionIdGenerator: randomUUID`, real per-connection `extra.sessionId`, the pidfile/port-discovery/SSE-event-bus machinery) or the byte-identical-legacy single shared stateless transport (`sessionIdGenerator: undefined`, no per-connection session id at all). |

**Why the daemon-lifecycle consumer still matters even though resolution is unconditional:**
on the Streamable HTTP transport, `extra.sessionId` is populated PER CONNECTION only when the
per-session transport map is active. With the flag unset, every HTTP connection shares ONE
stateless transport and gets no per-connection session id, so `session.primary` binding
(now honored unconditionally on the read side) has no per-connection identity to attach to in
the first place. This is why `tests/test-248-surface-probes.cjs`'s Cowork-equivalent leg sets
`MINDRIAN_MCP_FIRST=cowork` in its own child spawn -- a daemon-lifecycle prerequisite for
observing the isolation proof, not a room-resolution dependency.

```bash
export MINDRIAN_MCP_FIRST=cowork   # or 'all', or a comma-separated surface list
```

## Brain Cold-Start Cover (Quick 260911-ddd, DDD-02)

The Tier 3 race in `lib/mcp/brain-router.cjs` and the content-free pre-warm in
`lib/core/brain-prewarm.cjs` exist for the same reason: a Render instance
waking from spin-down was measured at 2.034 s on the FIRST Theo call alone,
and `brainClient.ask()` makes THREE sequential Theo calls since quick
260910-hni (brain_ask, then recommend_chain, then brain_query). Both
variables below are read defensively with a numeric fallback, so a malformed
operator env can never zero out or invert either bound.

### MINDRIAN_BRAIN_ROUTE_TIMEOUT_MS

**What:** The Tier 3 race bound (ms) in `lib/mcp/brain-router.cjs`'s
`Promise.race` between `brainRoute()` (the live Theo call) and a timeout.
Single source of truth: `lib/mcp/brain-route-bound.cjs`, read by both
`brain-router.cjs` and `brain-composition-census.cjs`'s `bound_ms` entry, so
neither can drift out of sync with the other.
**Default:** `6000` (a positive integer). Any non-numeric, non-integer, or
non-positive value falls back to `6000`.
**Why:** the old `2000` bound could not cover even a WARM three-call
composition on a slow link, let alone a cold one -- every cold window
silently degraded `/mos:act` to the local Tier 2 heuristic with no
disclosure of why. `6000` is the measured `2.034` s cold wake plus two warm
follow-on calls (roughly `1` s) with roughly 2x headroom. The accepted cost:
when Theo is genuinely down, the race now rejects at `6` s instead of `2` s
-- but `localRec` is already computed BEFORE the race starts, so the Tier 2
answer is instant once the race loses and `/mos:act` still resolves either
way.

```bash
export MINDRIAN_BRAIN_ROUTE_TIMEOUT_MS=9000
```

### MINDRIAN_BRAIN_PREWARM_TIMEOUT_MS

**What:** How long `lib/core/brain-prewarm.cjs`'s `prewarm()` holds the
marker write open waiting for its content-free `theo_health` probe to
settle, fired once at MCP shim startup (`bin/mindrian-brain-mcp-client.cjs`,
never awaited, never blocking a tool handler) and again as a CLI-only extra
from `scripts/session-start`.
**Default:** `15000` (a positive integer). Any non-numeric, non-integer, or
non-positive value falls back to `15000`.
**Why 15000 is generous without costing anyone anything:** this timeout does
NOT bound the wake itself -- the request reaching Render is what wakes the
instance, and aborting our own wait does not cancel that in-flight wake on
Render's side. The timeout only bounds how long this process holds the
marker write open; even a wait that gives up still leaves Render's wake
running, so the NEXT real call benefits from it regardless.

```bash
export MINDRIAN_BRAIN_PREWARM_TIMEOUT_MS=20000
```

## Per-turn Offer and the One Selector (Phase 395, room-local, zero egress)

On each Claude Code CLI turn the UserPromptSubmit hook `scripts/intent-classifier.cjs` asks the navigation engine for at most 1 offer. Since Phase 395-06 that offer is the primary of the one selector (`lib/core/feyminto/next-move.cjs` `nextMoveForSection`), the same move that the brief of the nest and `suggest_next` name. Nothing here reaches the network or the Brain (Canon Part 8).

### MINDRIAN_NAV_NO_PRIMARY_PIN

**What:** A quiet switch for the 2 rules of Phase 395-06. Rule 1: when the one selector has a runnable primary for the section in focus, the per-turn offer is that primary. Rule 2: a framework chain proposal for another command does not fill an empty offer; the chain fact stays in the `Why:` line, marked as held.
**Default:** not set. The 2 rules are on.
**Read:** at call time, on every turn, in 1 place: `selectorIds` in `lib/core/navigation-engine-offer.cjs`. Set `MINDRIAN_NAV_NO_PRIMARY_PIN=1` to turn the 2 rules off. Any other value keeps them on.
**Why:** With the value `1` the offer is the first row of the fused ranker list and a chain proposal fills an empty offer, as before Phase 395-06. Use it to compare the 2 behaviours or to go back without a code change. It does not change whether an offer is made by the ranker: every rule that makes no offer runs in the same way with and without the switch. CLI only: Desktop and Cowork do not run the hook.

```bash
export MINDRIAN_NAV_NO_PRIMARY_PIN=1   # the offer is the first fused row again
```

## Room Summary Renderers (Phase 381, room-local, zero egress)

The room summary scripts read every profile and every section file of a room and write a short summary. `scripts/compute-team` writes `team/TEAM-STATE.md` and the Contributions part of each `PROFILE.md`. Before Phase 381 it started about 957 small processes (sed, head, grep, date) per run. Now the same bash entry point hands the work to one node process (`lib/core/room-render.cjs`), which reads the room files itself, inside that one process, and writes the same bytes. After plans 381-06 and 381-07, `scripts/analyze-room` and `scripts/compute-state` follow the same path, and after plan 381-09 the node renderer is the only path. Nothing here reaches the network or the Brain (Canon Part 8).

### MINDRIAN_LEGACY_COMPUTE (retired)

**What:** Retired. This variable no longer has any effect. Plan 381-09 removed the old bash bodies of `scripts/compute-team`, `scripts/analyze-room` and `scripts/compute-state` after the recorded zero-diff run (old and new output byte for byte the same on every gate room and on a copy of a real room). Each script is now a short bash entry point that starts the node renderer.
**Default:** none. Setting it changes nothing.
**What you need instead:** Node.js 22.18.0 or later on the PATH. Without `node` on the PATH, each script prints one clear line on stderr (for example `compute-state: node is not on PATH; this step needs Node.js 22.18.0 or later`) and exits 1. An older node prints `<mode>: needs Node.js 22.18.0 or later (found v<version>)` and exits 1. The old code stays in git history.

## Usage in settings.json

These can be documented in settings.json for team awareness:

```json
{
  "env_recommendations": {
    "AUTOCOMPACT_PCT_OVERRIDE": {
      "value": "85",
      "rationale": "Room-aware threshold - gives PreCompact hook time to save context"
    },
    "MAX_THINKING_TOKENS": {
      "value": "32768",
      "rationale": "Deeper reasoning for grading and methodology sessions"
    },
    "CLAUDE_CODE_MAX_CONTEXT_TOKENS": {
      "value": "1000000",
      "rationale": "1M context for deep pipeline sessions"
    }
  }
}
```

## Phase 355 disclosed floors

Every reverse-salient, HSI, whitespace and eureka engine floor, band, weight and
rubric literal is disclosed this phase, not calibrated (HIPS-02, D-19..D-22).
"Disclosed" means the literal is recorded in `data/floor-ledger.json` with a
plain-language sentence naming what it gates; "calibrated" would mean a
fixture-measured gold set with a real hit rate behind it, like
`DERIVE_CONVERGES_FLOOR` and `DERIVE_INFORMS_FLOOR` above. None of the entries
below are calibrated: calibrating on the Phase 355 fixture rooms would tune
the floors on the same rooms the hit rate is measured against, a circular
first calibration point (D-19). `lib/core/floor-disclosure.cjs` turns the
ledger into the one honest line every producer prints:
`unverified: the cut-offs behind these findings are defaults, not calibrated
yet (data/floor-ledger.json)`. Run `node scripts/check-floor-ledger.cjs
--check` to validate the ledger offline (shape, anchor resolution, the
calibration gate); run `node tests/test-355-floor-sweep.cjs` to sweep the
engine families for any new literal the ledger does not yet cover.

### EUREKA_DIFF_FLOOR

**What:** The env-tunable differential floor `lib/core/rs-differential-scorer.cjs`'s
`resolveEurekaDiffFloor()` reads for eureka call sites, in place of the fixed
module-load `DIFF_FLOOR`.
**Default:** `0.3` (reuses `DIFF_FLOOR`'s value; see `data/floor-ledger.json` row
`rs-differential-scorer.EUREKA_DIFF_FLOOR`).
**Read:** call time -- every call re-reads the env var, so a test or a
consumer can flip it between calls.
**Why:** An operator override, not a provenance value. Setting it changes what
counts as a measured divergence for eureka's differential leg; it does not
turn the floor into a calibrated one, and it carries no `gold`/`n` evidence.

```bash
export EUREKA_DIFF_FLOOR=0.3
```

### Eureka critic Stage A gates

**What:** Four env-tunable Stage A gates `lib/core/eureka-critic.cjs` reads at
call time: `EUREKA_SWAP_INVARIANCE_FLOOR` (swap-invariance floor, default
`0.05`), `EUREKA_SWAP_K` (swap K, default `3`), `EUREKA_NN_DELTA_FLOOR`
(nearest-neighbor delta floor, default `0.10`), `EUREKA_ENTITY_MIN` (minimum
entity count, default `2`). Ledger row `eureka-critic.stage-a-gates`.
**Read:** call time (each gate function re-reads its env var on every
invocation).
**Why:** All four are disclosed defaults per D-19, not gold-set calibrated;
overriding one is an operator seam for a specific room's noise profile, never
a claim that the new value was measured.

```bash
export EUREKA_SWAP_INVARIANCE_FLOOR=0.05
export EUREKA_SWAP_K=3
export EUREKA_NN_DELTA_FLOOR=0.10
export EUREKA_ENTITY_MIN=2
```

### Analogy-fitness env names

**What:** Three env-tunable gates `lib/core/semantic-index/analogy-fitness.cjs` reads
at call time via `resolveFloat()`: `MINDRIAN_ANALOGY_LAYER_THRESHOLD` (default
`0.5`), `MINDRIAN_ANALOGY_TEXT_WEIGHT` (default `0.5`), and
`MINDRIAN_ANALOGY_RESTATEMENT_FLOOR` (default `0.8`). Ledger row
`analogy-fitness.thresholds`.
**Read:** call time.
**Why:** Same disclosed-not-calibrated discipline: an override tunes how the
analogy-fitness bands (`none`/`surface`/`behavioral`/`structural`/`deep`,
ledger row `analogy-fitness.bands`) classify a pair for this room, without
ever becoming provenance for the default.

```bash
export MINDRIAN_ANALOGY_LAYER_THRESHOLD=0.5
export MINDRIAN_ANALOGY_TEXT_WEIGHT=0.5
export MINDRIAN_ANALOGY_RESTATEMENT_FLOOR=0.8
```

## MINDRIAN_PART8_STRICT

**What:** Turns strict mode on or off for one session or one shell. With strict mode on, MindrianOS does not send a flagged question to Theo, and it also stops a question that its check is unsure about. With it off, MindrianOS records what the check found and sends the question. `1`, `true`, `on` or `yes` is on; `0`, `false`, `off` or `no` is off. Any other value counts as on, and the status says so.
**Default:** Not set. The saved choice in `~/.mindrian/privacy.json` (key `part8_strict`) decides, and with no saved choice strict mode is off. A saved file that cannot be read counts as on.
**Read:** call time. The value wins over the saved choice in both directions.
**Why:** For an administrator or a test that must fix the state without the saved choice. A person changes the choice with `/mos:setup privacy`, and `/mos:doctor` shows the active state.

```bash
export MINDRIAN_PART8_STRICT=1
```

## Source

Identified via ccleaks.com Claude Code capability audit (2026-03-31). See docs/research/RESEARCH_11_POWERHOUSE_SESSION.md for full analysis.
