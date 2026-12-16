// E8 supplemental: one claim line with an identified source kind. Read-only method_claims reads with
// framework names only (generic methodology handles); no room, no nest, no activation seam.
const path = require('node:path');
const REPO = process.argv[2];
const bc = require(path.join(REPO, 'lib', 'core', 'brain-client.cjs'));
const mcx = require(path.join(REPO, 'lib', 'core', 'theo-method-context.cjs'));
const keys = require(path.join(REPO, 'lib', 'core', 'theo-additive-keys.cjs'));
const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
const NAMES = ['Jobs to Be Done (JTBD)', 'Changing Terms of Competition', 'Innovation of Meaning',
  'Four Actions Framework / Blue Ocean Strategy', 'Four Lenses of Innovation', 'Cross-Disciplinary Thinking',
  'Mullins Model', 'Reverse Salient', 'Minto Pyramid', 'Scenario Planning'];
(async () => {
  const out = { captured_at: new Date().toISOString(), tries: [], claim_line: null };
  for (const name of NAMES) {
    const res = await bc.methodClaims(name);
    const claims = isObj(res) && isObj(res.data) && Array.isArray(res.data.claims) ? res.data.claims : [];
    const labels = {};
    for (const c of claims) for (const a of (Array.isArray(c.anchors) ? c.anchors : [])) if (isObj(a) && a.anchorLabel) labels[a.anchorLabel] = (labels[a.anchorLabel] || 0) + 1;
    const t = { framework: name, status: isObj(res) ? res.status : null, claims: claims.length, anchor_labels: labels };
    out.tries.push(t);
    if (out.claim_line || !isObj(res) || res.status !== 'served' || !claims.length) continue;
    const mc = mcx.buildMethodContext({ view: 'full', status: 'served', kind: 'framework', target: { kind: 'framework', framework: name }, claim: res.data, claimsName: name });
    const lines = Array.isArray(mc.say) ? mc.say : [];
    const pr = mcx.pickClaim(res.data); const picked = pr && (pr.pick || pr);
    const line = picked && picked.text ? lines.find((l) => typeof l === 'string' && l.indexOf(picked.text) === 0 && l.indexOf('; source: ') !== -1) : null;
    const words = line ? ((line.match(/; source: ([^;)]*)/) || [])[1] || null) : null;
    t.picked_line = line; t.source_kind_words = words;
    if (line && words && words !== keys.SOURCE_KIND_WORDS.unknown) {
      out.claim_line = { framework: name, line, source_kinds: (picked.claim.anchors || []).map((a) => a && a.anchorLabel).filter(Boolean), source_kind_words: words };
    }
  }
  out.known_source_kinds = Object.keys(keys.SOURCE_KIND_WORDS);
  console.log(JSON.stringify(out, null, 2));
})().catch((e) => { console.error('ERR', e && e.message); process.exit(1); });
