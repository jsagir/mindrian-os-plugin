# Phase 412 Theo lane build, 2026-12-15

**Hold activation.** I chose the stricter rule. Forwarding either nest values or question text fails the gate. All seven nest cases passed. Twelve question cases failed. This build reports `nest_no_forwarding.attested: false`.

## Local delivery

The sandbox grants write access only to the plugin workspace and temporary storage. Both /home/jsagi/Theo and its .git are read-only here, so Git cannot create .git/index.lock there. The original checkout remains at 7e28c4ad with its existing edits. I split the earlier local work into task commits in /tmp/theo-412-main on phase412-attestation. The clean branch ends at dd8a5221442adac95f27b3a9a721ee8e5689fb1f.

[412-THEO-LANE-BUILD.bundle](412-THEO-LANE-BUILD.bundle) contains all eight commits and passed git bundle verify against the original checkout. It supersedes the earlier bundle. Use a clean checkout at 7e28c4ad to avoid duplicating existing edits. No generated source was staged. No push, deployment or Render change.

## Tasks and evidence

- Task 2 done locally (f06b07e6, 3da466c5). Both ranked reads fetch job-independent facts, rank locally before limits and preserve unscoped output. See src/mcp/content/recommend-chain.ts:1181-1198,1274-1277 and commands-for-problem-type.ts:378-398. Live Aura parity and response size remain unverified.
- Task 4 partly done (8c9b4098, aba52e7e, 137d523d). Fixed error codes replace free-form messages. tests/unit/storage-audit.test.ts:990-1107 runs MCP through the real executor and a recording driver capturing transaction configuration, Cypher and parameters for all three scoped reads and brain_ask. It checks logs, errors, file writes and selected state.
- The searchable marker quartzcanary reached the driver on success, timeout, driver failure and close failure in lexical, anchor and hybrid modes. See src/mcp/content/brain-ask.ts:817-824,1373-1411 and src/retrieval/hybrid.ts:718-743,884-894. Hybrid also sends a vector. Search behavior is unchanged. A strict pass requires local text, name and vector matching. A bounded local rerank is feasible with job-independent candidates, subject to recall and latency tests.
- E10 wired locally (fd7483e1). .github/workflows/ci.yml:26-56 runs a separate audit job on every push. No hosted green run exists for these commits.
- Health (cc7e3c9e, dd8a5221). npm postbuild reruns the audit, clears stale proof and writes only dist/mcp/audit-proof.js after a complete pass on a clean known build. src/mcp/health.ts:561-567 checks SHA and build time and returns attested, test and build_sha. CI exits 1 on failure. A failed audit allows an unattested build, keeping the plugin gate closed. This is a build self-report. Alternatives include deploying the exact CI-tested artifact or verifying a signed CI receipt bound to its digest. A deploy hook alone cannot prove the test ran.

## Verification and deployment

Typecheck, compilation, proof validator and diff checks passed. Postbuild left proof null. Full unit run across 197 files had 4,884 passes, 12 failures and 10 skips. Only the question audit failed. The run used a temporary HOME and file-backed subprocess output for sandbox restrictions. Earlier integration results were 38 passed, 20 failed and 387 skipped, including blocked network and fixture failures. I did not repeat live integration or verify a hosted release.

Render does not wait for CI. Read-only service metadata showed autoDeploy=yes, autoDeployTrigger=commit on main. Disable automatic deploys and call a secret [deploy hook](https://render.com/docs/deploy-hooks) only from a successful main push job depending on both CI jobs. Pin ref to github.sha and reject superseded runs. Alternatively select [After CI Checks Pass](https://render.com/docs/deploys).

E3 and E4 remain open. Render request logs include method, status, host, path, IP, request ID, user agent, timing and response size. Application stderr includes retrieval counts and timings. Exact retention, external streams and Aura parameter logging are unverified. Earlier hosted anchor_fulltext evidence applies to 3fa9e4ff only.
