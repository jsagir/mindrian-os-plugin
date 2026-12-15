'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 11: shared helpers for the scoped dispatch legs (the job key
 * channel on in the test seam only). Used by test-412-calltool-scoped,
 * test-412-destination, test-412-clinical-off and test-412-byte-identity.
 *
 * The channel bit is set through a temp activations file and the guard seam
 * (guard-fixtures useSeams); it is never written to data/. Generic
 * methodology handles only. No room text. No em-dashes.
 */

const fs = require('node:fs');
const path = require('node:path');
const { PIN_FIXTURE, writeActivations, useSeams } = require('./guard-fixtures.cjs');

// A shape packet that validates (design 4.2, the shaped form).
const SHAPE = Object.freeze({
  schema_version: 1,
  problem_type: 'IllDefined',
  stage: 'Phase1',
  role: 'founder',
  domain_tag: 'unknown',
  constraint_categories: Object.freeze([]),
});

// The guard's request_id rule (lowercase UUID v4).
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// The keys of the onScope provenance, in the design 5.2 order.
const PROV_KEYS = Object.freeze(['tool', 'job_id', 'job_source', 'section_kind', 'shape_dropped', 'scoped_any_attempt', 'scoped_final', 'reason']);

// One SSE tools/call reply that carries obj as its text content.
function sse(obj) {
  return 'data: ' + JSON.stringify({ jsonrpc: '2.0', id: 2, result: { content: [{ type: 'text', text: JSON.stringify(obj) }] } }) + '\n';
}

// Turn the job key channel bit on (or off) and point the pin reader at the
// pin fixture. dir is a temp folder of the test. Returns the activations path.
function channel(guard, dir, on) {
  const file = writeActivations(fs.mkdtempSync(path.join(dir, 'act-')), { job_key_channel: on === true });
  useSeams(guard, { activationsPath: file, pinPath: PIN_FIXTURE });
  return file;
}

// Restore both guard readers to their default files.
function channelReset(guard) {
  useSeams(guard, {});
}

// The tools/call body strings for one tool name.
function bodiesFor(bodies, name) {
  return bodies.filter((b) => {
    try { return JSON.parse(b).params.name === name; } catch (_e) { return false; }
  });
}

// The parsed arguments of one body string.
function argsOf(body) {
  return JSON.parse(body).params.arguments;
}

module.exports = { SHAPE, UUID_V4, PROV_KEYS, sse, channel, channelReset, bodiesFor, argsOf };
