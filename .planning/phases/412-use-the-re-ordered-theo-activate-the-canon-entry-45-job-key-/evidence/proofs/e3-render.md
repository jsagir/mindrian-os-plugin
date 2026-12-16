# E3 values (Render, theo-mcp)

Source: orchestrator read via Render MCP, 2026-12-16 (not an owner read).

- Service: theo-mcp, srv-dabhg8dcqm1c73dkp7c0; workspace tea-d25gpsnfte5s7385eolg (team).
- Service plan: starter; region oregon; 1 instance; autoDeployTrigger checksPass; branch main.
- Log retention: the oldest available log line on 2026-12-16 is 2026-12-02T15:02:26Z, about 14 days. This matches the Pro workspace row of https://render.com/docs/logging (Hobby 7 days, Pro 14 days, Scale and Enterprise 30 days).
- Request log fields: clientIP, Render requestID, method, path /mcp, status, responseTimeMS, responseBytes, userAgent. No request bodies.
- Log streams (external destinations): none. Orchestrator read via the Render REST API with the owner's approval in session, 2026-12-16: GET /v1/logs/streams/owner/tea-d25gpsnfte5s7385eolg returned {"message":"not found"} (no workspace-level log stream setting); GET /v1/logs/streams/resource?resourceId=srv-dabhg8dcqm1c73dkp7c0 returned [] (no service-level override).
- E1 marker search in the Render logs: run by the orchestrator through the Render MCP, with the request_id and job_id list from evidence/live-capture.json (e1_markers and all_scoped_requests). Result still open.
