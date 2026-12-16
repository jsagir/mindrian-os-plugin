# E1 Render log search (orchestrator read via Render MCP, 2026-12-16)

Service: theo-mcp (srv-dabhg8dcqm1c73dkp7c0). Window: 2026-12-16T15:00:00Z to query time (about 16:59Z), covering the capture.

| Query (text filter, wildcard) | Hits |
|---|---|
| request_ids 3cf8c602, eddfb5d1, 42a2e44a, eb127a7e, 0b5ae27b; job_ids understand-market, validate-idea, find-problem, design-solution | 0 |
| section kinds solution-design, market-analysis, problem-definition; key names job_id, section_kind | 0 |

Positive control: an unfiltered query on 2026-12-16T16:30Z to 17:30Z returns request log lines in the capture window
(POST /mcp, status 200, e.g. 16:58:23Z, 16:59:02Z). So logs for the window exist and are searchable; the markers are absent.
Request log lines carry clientIP, Render requestID, method, path, status, responseTimeMS, responseBytes, userAgent; no bodies.
