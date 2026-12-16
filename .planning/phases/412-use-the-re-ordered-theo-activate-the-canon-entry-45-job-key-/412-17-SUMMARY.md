---
phase: 412
plan: 17
status: complete
date: 2026-12-16
---
# 412-17 Summary: Theo go-live after CI

STATUS: DONE
CHANGED: Theo main 7e28c4ad -> 43fff39d (19 reviewed commits) -> b365daea (quick 261216-g4y); Render theo-mcp auto-deploy trigger "checksPass" (owner set, read back); 412-SYNC.md entries for steps 2 and 3.
VERIFIED: CI runs 49763522493 (43fff39d) and the run for b365daea green; hosted theo_health attested true, dirty false, destinationVerdict ok; vocabulary_sha256 d16d17c0...; nest_contract answers; brain_ask anchor_fulltext.
UNVERIFIED: hosted latency (owner exception, Theo todo 2026-12-15-p58-hosted-anchor-latency).
RISKS: first deploy of 43fff39d served unattested for about 18 minutes (scoped reads refused, as designed: fail closed).
NEXT: send jsagi-e5 the line "DEPLOYED b365daea5fc9bf94624a37a76eb8b61156d45225 vocabulary_sha256 d16d17c08530fe7486d36d1541fb27df7d4b2eff89d652a334e7a63ca34b7ac5"; then plan 18.
