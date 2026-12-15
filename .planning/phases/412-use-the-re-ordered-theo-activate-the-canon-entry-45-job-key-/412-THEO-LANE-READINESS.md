# Phase 412 Theo readiness, 2026-12-15 UTC

**Hold the no-forwarding sign-off.** Two reads send the selected job to remote Neo4j Aura.
Even lexical brain_ask sends readable pieces of the question to Aura. Turning off anchor search does not fix either issue.
I found no deliberate application persistence of these inputs. Production retention remains unverified.

Paths below are relative to /home/jsagi/Theo. C = src/mcp/content, R = src/retrieval,
P = .planning/phases/58-hybrid-vector-retrieval-layer-meaning-search-on-job-and-pla.
I inspected source, installed dependencies, saved evidence and live Render metadata. I did not rerun the test suite.

## Nest flow

- C/nest-scope.ts:80-100,145-152,163-176 parses two slugs and a lowercase UUID v4. Any known section and listed job pass.
  C/nest-scope.ts:210-232 and C/nest-contract.ts:248-262 publish exactly three accepting reads.
- All three return the three values to the caller on scoped success and semantic mismatch, including unknown slugs.
  See C/nest-scope.ts:290-314 and src/mcp/to-tool-result.ts:115-133 for text and structured output.
  A mismatch returns before graph access. I found no downstream parameter carrying section_kind or request_id.
- recommend_chain passes job_id as jobId and its canon label as jobLabel to Aura before limiting steps.
  See C/recommend-chain.ts:1156-1176,1201-1227,1298,1335 and C/nest-contract.ts:164-168.
- commands_for_problem_type sends the same two parameters for ordering before the limit.
  See C/commands-for-problem-type.ts:219,360-384,388-402,429 and C/nest-contract.ts:177-180.
- find_frameworks_for_problem_type binds only problem_type. It reports job fit as not_derivable locally.
  See C/find-frameworks-for-problem-type.ts:225-250,268-277. This read already keeps nest values out of Aura.

## Question flow

- C/brain-ask.ts:1220-1246 separates question and curated operation modes. Blank or invalid searches stop at 1345-1360.
  Both ordinary and shape-assisted searches send validated Lucene text to Aura as luceneQuery at 1373-1390.
  Search syntax filtering leaves readable words and can leave an entire simple question intact.
- In parallel the framework lookup sends grams, deduplicated contiguous runs of normalized words, including single words.
  See C/brain-ask.ts:625-638,817-827,1389-1390. Removing only the full-text parameter would still expose text.
- C/brain-ask.ts:1399-1412,1422,1450-1541 selects extra searches and returns query_terms to the caller even on fallback.
  C/script-coverage.ts:267-274 sends fixed patterns for detected scripts, revealing script choice without the words.
- Anchor mode sends luceneQuery again and uses the question locally for ranking. See R/hybrid.ts:500-504,884-900.
  Hybrid mode also sends Lucene text, with folded and separate read paths at R/hybrid.ts:451-455,677-682,775-780.
  Separate expansion sends selected method identifiers at R/hybrid.ts:619-629. The fulltext_only evaluation arm skips embedding at 683-714.
- Hybrid normally embeds the question locally and sends its vector to Aura. See R/hybrid.ts:718,741-744,780.
  R/encoder.ts:114-143,186-216,234-264 keeps a loaded model, disables remote model access and filesystem caching,
  and can finish work after timeout. No question or vector result cache found. A vector still conveys information.

## Storage, logs and other destinations

- render.yaml:58-62 identifies remote Aura. src/connection/executor.ts:325-355,374-378 binds parameters in read
  transactions with tool name metadata and closes sessions. No graph mutation found in these queries.
  Aura query logs, parameter capture, diagnostics, caches, exports and retention are UNVERIFIED. Read access permits disclosure.
- In node_modules, neo4j-driver-bolt-connection/lib/bolt/request-message.js:284-310,342-345 shows RUN debug strings
  include parameters while TELEMETRY carries an API identifier. Debug logging is conditional at bolt/bolt-protocol-v1.js:469-470
  under that same lib directory. src/connection/driver.ts:45-106,184-188 supplies no logger.
  neo4j-driver-core/lib/internal/logger.js:66-74 defaults to a silent logger.
- src/http/serve.ts:199,250-270,421-424,468-489 handles stateless JSON POST bodies. No application access log or replay store found.
  src/http/rate-limit.ts:452-490 counts installs and addresses. These buckets do not use nest UUIDs or questions.
  Local sets, maps and promises hold working data during reads (C/brain-ask.ts:627-637,1400-1404, R/hybrid.ts:701-710).
  No cross-request input cache or file sink found. src/bootstrap/detect-capabilities.ts:489 writes startup capabilities.
- src/log.ts:66-67 writes stderr. R/hybrid.ts:596-615,867-882 logs tool, mode, reason, counts and timings.
  C/script-coverage.ts:277-303 logs codes or error class. No direct input logging found on normal paths.
- Error risk remains. src/http/serve.ts:224-225,305-320 suppresses parser messages but logs other messages and close errors.
  src/index.ts:106-114 logs uncaught stacks or rejection details. src/connection/executor.ts:370-374 and
  src/connection/errors.ts:348-354 preserve driver messages. C/brain-ask.ts:1558-1562 handles one parse failure and rethrows others.
  The SDK normally returns tool exceptions to the caller (node_modules/@modelcontextprotocol/sdk/dist/esm/server/mcp.js:125-158).
  An escaping error containing parameters could reach stderr. I found no observed leak through this route.
- No LLM, external embedding API, separate metrics exporter or error reporter found on these call paths.
  See package.json:20-29 and the branches above. The analytics fetch at src/analytics/compute-graph-metric.ts:452
  belongs to a separate tool. Caller retention of returned text, nest echoes and errors is outside Theo.
- tests/unit/storage-audit.test.ts:444-530,638-686,748-790,854-890,951-987 checks writes and logs with test inputs.
  It does not establish production retention or prevent read parameters leaving Theo. Add scoped framework coverage.

## Render and hosted flag

- render.yaml:84-106 specifies a Starter web instance running Node. It sets no log lifetime or body logging policy.
  .planning/phases/08.4-remote-hosting-mcp-server/08.4-RESEARCH.md:535 identifies the hosted log stream.
  P/58-DEPLOY-RECORD.md:153-179 records deployment and flag-off checks without proving log settings.
- Live Render logs for theo-mcp (srv-dabhg8dcqm1c73dkp7c0) confirm public POST /mcp request logging.
  At 08:47:54Z record 578bb9cd-d23a-4638-9eb1-904912daedf1 had method, status, host and path labels.
  A request record from Dec 1 at 07:22:31Z (1f80dbac-2939-4fab-918a-eeb7713f0e08) was still retrievable Dec 15.
  Its message contained client IP, Render request ID, timing, response size and user agent. No body appeared in that sample.
- [Render logging documentation](https://render.com/docs/logging) lists public request logs for Pro and above,
  with retention of 7 days for Hobby, 14 for Pro and 30 for Scale or Enterprise. Starter identifies instance size.
  Exact workspace plan, configured retention, body capture elsewhere, log streams and downstream lifetimes are UNVERIFIED.
- **THEO_ANCHOR_SEARCH was on in production.** Render app log b7129569-37c9-43f0-b271-d5ae781df6e3 at
  08:47:54Z reported brain_ask, anchor_fulltext, reason none. R/flag.ts:24-42 requires exactly 1 and gives hybrid precedence.
  render.yaml:262-286 leaves the value to the dashboard. P/58-DEPLOY-RECORD.md:161-179 is the earlier off state.
- P/58-HOSTED-flagon.json:3-10,226-243,258,277 is an untracked hosted capture at 08:45:26Z on 3fa9e4ff.
  It shows 53 tools, anchor_fulltext, no fallback or encoder, TTA in top five and zero errors.
  My keyless retries at 08:46:24Z and 08:47:38Z returned fetch failed. Live log evidence corroborates the saved result.
  Recheck with node .planning/phases/58-*/58-hosted-check.cjs --out /dev/stdout --expect-sha 3fa9e4ff
  against that build. Inspect the mode explicitly per P/58-07-PLAN.md:226-228. Exit zero alone permits other modes
  (P/58-hosted-check.cjs:229-247,278-299).

## Smallest Theo task list

1. Reuse the three existing reads. No new route or schema required. Extra keys fail at src/mcp/register-content-tool.ts:151-159.
   brain_ask accepts question or op plus its options (C/brain-ask.ts:1135-1216), method_claims takes method and filters
   (C/method-claims.ts:408-421), method_biases takes framework (C/method-biases.ts:286-288), and method_recipe
   takes recipe_id or framework (C/method-recipe.ts:319-322). All four reject nest today. Each could add NEST_INPUT,
   local checks, mismatch and scoped echoes, contract registration and tests. Define fit and op behavior first. Defer all four.
2. For strict no forwarding, fetch job-independent candidates and job facts, rank locally before limits on both ranked reads,
   and test ties, caps, missing jobs and unscoped parity. Keep the framework read unchanged. Do not send a substitute job label.
3. Keep need text separately off pending counsel and Appendix D (MindrianOS 412-CONTEXT.md:25-28).
   To meet the same rule, search a local corpus and name index with local ranking. Keep terms, grams and vectors out of Aura.
   Any allowance for remote processing requires an explicit change to the sign-off claim.
4. Replace free-form error logs with safe codes. Test synthetic markers on success, mismatch, malformed input, timeout and driver failure.
   Inspect outbound parameters, logs, files and caches. Record Render and Aura settings and repeat against the deployed SHA
   with synthetic data before asking the Canon Custodian to sign.

## Concurrent work

Git status on Dec 15 showed main one ahead of origin/main at 26f0886a. Modified src/generated/build-stamp.ts and
src/generated/sync-drift.ts, untracked P/58-HOSTED-flagon.json and .theo-graph/backups/p261214-cmdsync-110-dry-run-20261214T170744Z.json.
Since Dec 14, Phase 49 changed pair validation and ranking (4fc02b26, 29fd86c3, da637210), Phase 50.1 closed (6d2b4e56),
and Phase 58 changed retrieval and timing (8def411b, d642115a), then deployment and evidence (dbf21196, fc61f171, 3fa9e4ff, 26f0886a).
Preserve these files and coordinate any push with Phase 58. Its comparison pins 3fa9e4ff (P/58-DEPLOY-RECORD.md:211).
