'use strict';
// 2026-12-14: the named Framework row carries its method claims, owner claims first, bounded.
const assert = require('assert');
const bc = require('../lib/core/brain-client.cjs');
const { _attachFrameworkClaims, _projectFrameworkClaims } = bc._test || bc;

const claim = (text, owner, extra) => Object.assign({
  reviewStatus: 'proposed', basis: owner ? 'owner-directed' : 'source-quote',
  provenance_tier: owner ? 'owner' : 'classic',
  anatomy: Object.assign({ claim_text: text, knowledge_type: 'heuristic' }, extra || {}),
}, {});
const served = (claims) => async () => ({ status: 'served', data: { claims }, cached: false });
const env = () => ({ grounding: { rows: [{ kind: 'framework', name: 'Trending to the Absurd' }, { chapterId: 'c1', snippet: 's' }] } });

(async () => {
  let pass = 0;
  // 1. owner claims first, cap 5, step kept, text capped
  const list = [claim('s1', false), claim('s2', false), claim('o1', true, { step_ref: 'Carry it' }), claim('s3', false),
    claim('o2', true), claim('s4', false), claim('x'.repeat(301), false), { anatomy: {} }, null];
  const p = _projectFrameworkClaims({ claims: list });
  assert.strictEqual(p.length, 5);
  assert.deepStrictEqual(p.slice(0, 2).map((c) => c.text), ['o1', 'o2']);
  assert.strictEqual(p[0].from, 'owner'); assert.strictEqual(p[0].step, 'Carry it');
  assert.strictEqual(p[2].from, 'source');
  assert.ok(p.every((c) => c.text.length <= 300)); pass++;

  // 2. attaches to the framework row only; the read gets only the framework name
  let asked = null;
  const e = await _attachFrameworkClaims(env(), { methodClaims: async (name) => { asked = name; return served([claim('o1', true)])(); } });
  assert.strictEqual(asked, 'Trending to the Absurd');
  // Phase 412 plan 02 (412-DESIGN.md r7 5.2, OR-412-7, JOBK-17): each claim also carries its evidence fields.
  assert.deepStrictEqual(e.grounding.rows[0].claims, [{ text: 'o1', from: 'owner', kind: 'heuristic', status: 'proposed',
    source_kinds: [], held_by: null, contested_by: null }]);
  assert.ok(!('claims' in e.grounding.rows[1])); pass++;

  // 3. no framework row: envelope untouched, no read
  let called = false;
  const plain = { grounding: { rows: [{ chapterId: 'c1' }] } };
  const before = JSON.stringify(plain);
  await _attachFrameworkClaims(plain, { methodClaims: async () => { called = true; return served([])(); } });
  assert.strictEqual(called, false); assert.strictEqual(JSON.stringify(plain), before); pass++;

  // 4. not served, empty, throw, or slow: row unchanged
  for (const read of [async () => ({ status: 'not_served', data: null }), served([]), async () => { throw new Error('x'); }]) {
    const x = await _attachFrameworkClaims(env(), { methodClaims: read });
    assert.ok(!('claims' in x.grounding.rows[0]));
  }
  pass++;
  const t0 = performance.now();
  const slow = await _attachFrameworkClaims(env(), { methodClaims: () => new Promise(() => {}) });
  assert.ok(!('claims' in slow.grounding.rows[0])); assert.ok(performance.now() - t0 < 4000); pass++;

  console.log(`test-fw-claims: ${pass}/5 passed`);
})().catch((e) => { console.error('test-fw-claims FAIL', e); process.exit(1); });
