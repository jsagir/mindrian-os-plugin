'use strict';
// Phase 414 test helper (not shipped). Loaded through NODE_OPTIONS --require: when
// MOS_414_EXEC_LOG is an absolute path, append "<pid> <ppid> <script basename>" for each node process start.
try {
  const p = process.env.MOS_414_EXEC_LOG;
  const path = require('node:path');
  if (p && path.isAbsolute(p) && require('node:worker_threads').isMainThread) {
    require('node:fs').appendFileSync(p, process.pid + ' ' + process.ppid + ' ' + path.basename(process.argv[1] || '-') + '\n');
  }
} catch (_) { /* never disturb the process under test */ }
