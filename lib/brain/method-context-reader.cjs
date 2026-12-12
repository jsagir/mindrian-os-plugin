'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 409 (409-DESIGN.md r5, Section 7): the method_context reader.
 * layer: graph
 *
 * P4 SKELETON. Both exports resolve to null, so every caller attaches no method_context key and every reply
 * stays byte-identical. P5 (brain_ask) and P6b (suggest_next) fill them in: the pin, the selection of
 * lib/core/theo-method-context.cjs and the four readers of lib/core/brain-client.cjs.
 *
 * Rules that hold now and after P5 and P6b:
 *   - This file calls no availability guard (tests/test-252-guard-census.cjs census.1); the brain-client readers
 *     handle availability.
 *   - Callers outside lib/brain reach it through the lazy re-exports of lib/brain/chain-recommender.cjs (the
 *     classified ROUTE seam) or, from scripts/, by a direct require.
 *
 * methodContextForPull({ roomDir, goalJob, chainOffer, deps }) -> Promise<MethodContext|null>
 * methodContextForAsk({ envelope, roomDir, methodView, deps }) -> Promise<MethodContext|null>
 */

function methodContextForPull(_args) {
  return Promise.resolve(null);
}

function methodContextForAsk(_args) {
  return Promise.resolve(null);
}

module.exports = {
  methodContextForPull,
  methodContextForAsk,
};
