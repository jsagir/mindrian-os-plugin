#!/usr/bin/env node
'use strict';

/*
 * Phase 405 slice 0: build the kit parts for the owner session and pack the
 * probe extensions with the pinned pack tool (plan 405-00a Task 2 Step 4).
 *
 *   node .planning/spikes/405-desktop/build-kit.cjs stage
 *   node .planning/spikes/405-desktop/build-kit.cjs pack lite
 *   node .planning/spikes/405-desktop/build-kit.cjs pack full
 *   node .planning/spikes/405-desktop/build-kit.cjs check pin|stage|packed|rows|verdicts
 *   node .planning/spikes/405-desktop/build-kit.cjs persona        (plan 405-00c: writes persona-fixture.json)
 *   node .planning/spikes/405-desktop/build-kit.cjs check persona  (plan 405-00c)
 *   node .planning/spikes/405-desktop/build-kit.cjs check production-form [--server <path>]  (plan 405-00c)
 *
 * Folders outside the repo: <homedir>/.mindrian/spike-405/stage/lite,
 * stage/full and out/mos-spike-405. Temp folders are under the OS temp folder
 * and are removed at the end.
 *
 * Limits: no network call of its own (npm and the pack tool are not called
 * for a download here; the pack tool is installed by Task 2 Step 2). It opens
 * no Desktop config, no Claude config file, no plugin install and no room
 * database. Every tool output line that enters results.json has the home
 * folder replaced with <home> and the temp folder with <tmp>.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawn, spawnSync } = require('node:child_process');

const KIT = __dirname;
const REPO = path.resolve(KIT, '..', '..', '..');
const PACK_DIR = path.join(KIT, 'pack');
const PACK_PKG = '@anthropic-ai/mcpb';
const PACK_VERSION = '2.1.2';
const PACK_INTEGRITY = 'sha512-goRbBC8ySo7SWb7tRzr+tL6FxDc4JPTRCdgfD2omba7freofvjq5rom1lBnYHZHo6Mizs1jAHJeN53aZbDoy8A==';
const PACK_CLI = path.join(PACK_DIR, 'node_modules', '@anthropic-ai', 'mcpb', 'dist', 'cli', 'cli.js');

const HOME = os.homedir();
const TMP = fs.realpathSync(os.tmpdir());
const ROOT = path.join(HOME, '.mindrian', 'spike-405');
const STAGE_LITE = path.join(ROOT, 'stage', 'lite');
const STAGE_FULL = path.join(ROOT, 'stage', 'full');
const OUT = path.join(ROOT, 'out', 'mos-spike-405');
const RESULTS = path.join(KIT, 'results.json');
const LEGS = path.join(KIT, 'legs.json');
const SPIKES_MD = path.join(REPO, '.planning', 'phases', '405-claude-desktop-chat-and-code', '405-SPIKES.md');

const LITE_FILES = ['probe-lib.cjs', 'probe-server.cjs', 'stand-in-child.cjs', 'card.html', 'package.json',
  'gate.html', 'open.html', 'click-contract-cases.json', 'persona-fixture.json'];
const REPLY_FILES = ['reply-1.txt', 'reply-2.txt'];
const LEG_COUNT = 49;
const PLUGIN_SERVER_FILES = ['plugin-probe.cjs', 'probe-lib.cjs', 'stand-in-child.cjs'];
const ROOMS_TEST_WIN = 'C:\\mos-spike-405\\rooms-home-test';
const README_LINE = 'Test folder of the Phase 405 session. It holds no room.\n';
const OWNER_HEADER = [
  'Write each answer after its label.',
  'Do not paste the content of a config file.',
  'Do not paste room or venture text.',
];

const LITE_DESC = 'Phase 405 spike probe. Test only. Remove after the session.';
const ROOMS_HOME_CONFIG = {
  type: 'directory',
  title: 'Rooms folder',
  description: 'The folder that holds your MindrianOS rooms.',
  default: '${HOME}/MindrianRooms',
};

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function hash12(s) {
  return crypto.createHash('sha256').update(String(s).toLowerCase()).digest('hex').slice(0, 12);
}

function sha256File(f) {
  return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
}

// Replace the home folder with <home> and the temp folder with <tmp>.
function scrub(text) {
  let s = String(text == null ? '' : text);
  const tmps = Array.from(new Set([TMP, os.tmpdir()])).sort((a, b) => b.length - a.length);
  for (const t of tmps) s = s.split(t).join('<tmp>');
  s = s.split(HOME).join('<home>');
  // The pack tool prints a package emoji; keep the record plain ASCII.
  s = s.replace(/[^\x09\x0a\x0d\x20-\x7e]/g, '');
  return s;
}

function lines(text) {
  return scrub(text).split(/\r?\n/).map((l) => l.trimEnd()).filter((l) => l.length > 0);
}

function readJson(f) { return JSON.parse(fs.readFileSync(f, 'utf8')); }
function writeJson(f, v) { fs.writeFileSync(f, JSON.stringify(v, null, 2) + '\n'); }

function readResults() {
  try { return readJson(RESULTS); } catch (_e) { return { spike: '405-desktop' }; }
}

function mergeResults(patch) {
  const r = readResults();
  for (const [k, v] of Object.entries(patch)) {
    if (k === 'pack') r.pack = Object.assign({}, r.pack || {}, v);
    else r[k] = v;
  }
  writeJson(RESULTS, r);
}

// Refuse any remove outside the spike-405 folder or the OS temp folder.
function safeRm(p) {
  const abs = path.resolve(p);
  const okRoot = abs.startsWith(ROOT + path.sep);
  const okTmp = abs.startsWith(TMP + path.sep) && path.basename(abs).startsWith('mos405-');
  if (!okRoot && !okTmp) throw new Error('refused remove outside the spike folders');
  fs.rmSync(abs, { recursive: true, force: true });
}

function mkTemp(tag) {
  return fs.mkdtempSync(path.join(TMP, 'mos405-' + tag + '-'));
}

// Copy with no symlink: a symlink is resolved to its target content.
function copy(src, dst) {
  fs.cpSync(src, dst, { recursive: true, dereference: true, verbatimSymlinks: false });
}

function walk(root, cb) {
  const stack = [root];
  while (stack.length) {
    const d = stack.pop();
    let ents;
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (_e) { continue; }
    for (const e of ents) {
      const full = path.join(d, e.name);
      cb(full, e);
      if (e.isDirectory() && !e.isSymbolicLink()) stack.push(full);
    }
  }
}

function symlinksUnder(root) {
  const out = [];
  if (!fs.existsSync(root)) return out;
  walk(root, (full, e) => { if (e.isSymbolicLink()) out.push(path.relative(root, full)); });
  return out;
}

function fail(msg, code) {
  process.stderr.write('build-kit: ' + msg + '\n');
  process.exit(code === undefined ? 1 : code);
}

// ---------------------------------------------------------------------------
// The pack tool
// ---------------------------------------------------------------------------

function mcpb(args, cwd) {
  const r = spawnSync(process.execPath, [PACK_CLI].concat(args), {
    cwd: cwd || TMP,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 300000,
    env: Object.assign({}, process.env, { NO_COLOR: '1', FORCE_COLOR: '0' }),
  });
  return { code: r.status, signal: r.signal || null, out: r.stdout || '', err: r.stderr || '' };
}

function validate(manifestPath) {
  const r = mcpb(['validate', manifestPath]);
  const all = lines(r.out + '\n' + r.err);
  const errors = [];
  for (const l of all) {
    const m = /^\s*-\s+([^:]+):\s*(.*)$/.exec(l);
    if (!m) continue;
    // A zod root-level message ("Unrecognized key(s) in object: 'x'") names no field path.
    if (/^Unrecognized key/.test(m[1].trim())) errors.push({ field: '(root)', message: m[1].trim() + ': ' + m[2].trim() });
    else errors.push({ field: m[1].trim(), message: m[2].trim() });
  }
  return { passed: r.code === 0, exit: r.code, output: all, errors };
}

function packDir(dir, outFile) {
  try { fs.rmSync(outFile, { force: true }); } catch (_e) { /* ignore */ }
  const r = mcpb(['pack', dir, outFile]);
  const text = scrub(r.out + '\n' + r.err);
  const num = (re) => { const m = re.exec(text); return m ? Number(m[1]) : null; };
  const str = (re) => { const m = re.exec(text); return m ? m[1].trim() : null; };
  const exists = fs.existsSync(outFile);
  return {
    exit: r.code,
    ok: r.code === 0 && exists,
    printed_total_files: num(/total files:\s*(\d+)/),
    printed_ignored_files: num(/ignored \(\.mcpbignore\) files:\s*(\d+)/),
    printed_package_size: str(/package size:\s*([^\n]+)/),
    printed_unpacked_size: str(/unpacked size:\s*([^\n]+)/),
    printed_shasum: str(/shasum:\s*([0-9a-f]+)/),
    bytes: exists ? fs.statSync(outFile).size : 0,
    sha256: exists ? sha256File(outFile) : null,
    error_lines: r.code === 0 ? [] : lines(r.err).slice(0, 20),
  };
}

function unpack(file, dest) {
  const r = mcpb(['unpack', file, dest]);
  return { exit: r.code, ok: r.code === 0 };
}

function toolFacts() {
  const v = mcpb(['--version']);
  let lockPackages = null;
  try {
    const lock = readJson(path.join(PACK_DIR, 'package-lock.json'));
    lockPackages = Object.keys(lock.packages || {}).filter((k) => k.startsWith('node_modules/')).length;
  } catch (_e) { lockPackages = null; }
  return {
    name: PACK_PKG,
    pin: PACK_VERSION,
    integrity: PACK_INTEGRITY,
    version_output: lines(v.out).join(' '),
    version_exit: v.code,
    lock_packages: lockPackages,
  };
}

function initManifestVersion() {
  const d = mkTemp('init');
  try {
    const r = mcpb(['init', '-y', d], d);
    let mv = null;
    try { mv = readJson(path.join(d, 'manifest.json')).manifest_version || null; } catch (_e) { mv = null; }
    return { exit: r.code, manifest_version: mv, output: lines(r.out + '\n' + r.err) };
  } finally {
    safeRm(d);
  }
}

// ---------------------------------------------------------------------------
// Manifests
// ---------------------------------------------------------------------------

function liteManifest(mv, opts) {
  const o = opts || {};
  const env = {
    MOS405_SERVER_NAME: o.serverName || 'mos-405-probe',
    MOS405_LAUNCHER: 'mcpb',
    MOS405_DUMMIES: '1',
  };
  if (!o.plain) env.MINDRIAN_ROOMS_HOME = '${user_config.rooms_home}';
  const m = {
    manifest_version: mv,
    name: o.name || 'mos-405-probe',
    display_name: o.displayName || 'MOS 405 probe',
    version: '0.0.1',
    description: LITE_DESC,
    author: { name: 'MindrianOS spike 405' },
    server: {
      type: 'node',
      entry_point: 'probe-server.cjs',
      mcp_config: {
        command: 'node',
        args: ['${__dirname}/probe-server.cjs'],
        env,
      },
    },
  };
  if (!o.plain) m.user_config = { rooms_home: Object.assign({}, ROOMS_HOME_CONFIG) };
  return m;
}

function secondServer() {
  return {
    type: 'node',
    entry_point: 'probe-server.cjs',
    mcp_config: {
      command: 'node',
      args: ['${__dirname}/probe-server.cjs'],
      env: { MOS405_SERVER_NAME: 'mos-405-probe-b', MOS405_LAUNCHER: 'mcpb', MOS405_DUMMIES: '1' },
    },
  };
}

// Exactly the fields of r4.1 3.7a "Manifest" and of r5.3 3.7 user_config.rooms_home.
function designCheckManifest(mv) {
  let version = '0.0.0';
  try { version = readJson(path.join(REPO, 'package.json')).version; } catch (_e) { /* keep */ }
  return {
    manifest_version: mv,
    name: 'mindrian-os',
    display_name: 'Larry | MindrianOS',
    version,
    server: {
      type: 'node',
      entry_point: 'scripts/mcpb-entry.cjs',
      mcp_config: {
        command: 'node',
        args: ['${__dirname}/scripts/mcpb-entry.cjs'],
        env: {
          MINDRIAN_MCP_FIRST: 'desktop',
          MINDRIAN_LAUNCHER: 'mcpb',
          MINDRIAN_ROOMS_HOME: '${user_config.rooms_home}',
        },
      },
    },
    compatibility: { runtimes: { node: '>=22.18.0' } },
    user_config: { rooms_home: Object.assign({}, ROOMS_HOME_CONFIG) },
  };
}

function fullManifest(mv) {
  return {
    manifest_version: mv,
    name: 'mos-405-probe-full',
    display_name: 'MOS 405 probe full',
    version: '0.0.1',
    description: LITE_DESC,
    author: { name: 'MindrianOS spike 405' },
    server: {
      type: 'node',
      entry_point: 'spike-405-probe/probe-server.cjs',
      mcp_config: {
        command: 'node',
        args: ['${__dirname}/spike-405-probe/probe-server.cjs'],
        env: { MOS405_SERVER_NAME: 'mos-405-probe-full', MOS405_LAUNCHER: 'mcpb-full' },
      },
    },
  };
}

// Validate a manifest that lives alone in a temp folder.
function validateAlone(manifest) {
  const d = mkTemp('val');
  try {
    const f = path.join(d, 'manifest.json');
    writeJson(f, manifest);
    return validate(f);
  } finally {
    safeRm(d);
  }
}

// ---------------------------------------------------------------------------
// The unpacked local leg
// ---------------------------------------------------------------------------

function unpackedLocalLeg(mcpbFile, tag) {
  const d = mkTemp('unpack-' + tag);
  try {
    const u = unpack(mcpbFile, d);
    if (!u.ok) return { status: 'fail', reason: 'unpack_failed', unpack_exit: u.exit };
    const server = path.join(d, 'probe-server.cjs');
    if (!fs.existsSync(server)) return { status: 'fail', reason: 'no_server_in_unpacked_tree' };
    const r = spawnSync(process.execPath, [path.join(KIT, 'local-leg.cjs'), '--server', server], {
      cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 300000,
    });
    let doc = null;
    try { doc = JSON.parse(r.stdout); } catch (_e) { doc = null; }
    const evs = (doc && Array.isArray(doc.events)) ? doc.events : [];
    const failed = evs.filter((e) => e.status !== 'pass').map((e) => e.label);
    const productionForm = productionFormSync(server);
    return {
      production_form: productionForm,
      status: r.status === 0 && evs.length > 0 && failed.length === 0 ? 'pass' : 'fail',
      exit: r.status,
      events: evs.length,
      passed: evs.length - failed.length,
      failed,
      labels: evs.map((e) => e.label),
      unpacked_files: countFiles(d),
      ran_at: new Date().toISOString(),
    };
  } finally {
    safeRm(d);
  }
}

function countFiles(root) {
  let n = 0;
  walk(root, (_f, e) => { if (e.isFile()) n += 1; });
  return n;
}

// ---------------------------------------------------------------------------
// Mode: stage
// ---------------------------------------------------------------------------

function stage() {
  fs.mkdirSync(ROOT, { recursive: true });

  // stage/lite: the probe extension tree (manifest.json comes from pack lite).
  safeRm(STAGE_LITE);
  fs.mkdirSync(STAGE_LITE, { recursive: true });
  for (const f of LITE_FILES) copy(path.join(KIT, f), path.join(STAGE_LITE, f));
  copy(path.join(KIT, 'node_modules'), path.join(STAGE_LITE, 'node_modules'));

  // out/mos-spike-405: the folder for C:\mos-spike-405\ on the Windows host.
  fs.mkdirSync(OUT, { recursive: true });
  const probe = path.join(OUT, 'probe');
  safeRm(probe);
  fs.mkdirSync(probe, { recursive: true });
  for (const f of LITE_FILES) copy(path.join(KIT, f), path.join(probe, f));
  copy(path.join(KIT, 'node_modules'), path.join(probe, 'node_modules'));
  copy(path.join(KIT, 'plugin', 'hooks', 'mark.cjs'), path.join(probe, 'mark.cjs'));

  const proj = path.join(OUT, 'code-tab-project');
  safeRm(proj);
  fs.mkdirSync(path.join(proj, '.claude'), { recursive: true });
  writeJson(path.join(proj, '.mcp.json'), {
    mcpServers: {
      'mos-405-probe-code': {
        command: 'node',
        args: ['C:/mos-spike-405/probe/probe-server.cjs'],
        env: { MOS405_SERVER_NAME: 'mos-405-probe-code', MOS405_LAUNCHER: 'code-project', MOS405_DUMMIES: '1' },
      },
    },
  });
  const hook = (ev) => [{ hooks: [{ type: 'command', command: 'node "C:/mos-spike-405/probe/mark.cjs" ' + ev + ' project', timeout: 5 }] }];
  writeJson(path.join(proj, '.claude', 'settings.json'), {
    hooks: { SessionStart: hook('SessionStart'), UserPromptSubmit: hook('UserPromptSubmit') },
  });

  for (const sub of ['rooms-home-test', 'backup']) {
    const d = path.join(OUT, sub);
    safeRm(d);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'README.txt'), README_LINE);
  }

  // The plugin zip: plugin/ plus server/, with .claude-plugin at the top.
  const zipFile = path.join(OUT, 'mos-405-probe-plugin.zip');
  const zt = mkTemp('plugin');
  try {
    const pd = path.join(zt, 'mos-405-probe');
    copy(path.join(KIT, 'plugin'), pd);
    fs.mkdirSync(path.join(pd, 'server'), { recursive: true });
    for (const f of PLUGIN_SERVER_FILES) copy(path.join(KIT, f), path.join(pd, 'server', f));
    try { fs.rmSync(zipFile, { force: true }); } catch (_e) { /* ignore */ }
    const top = fs.readdirSync(pd).sort();
    const z = spawnSync('python3', ['-I', '-m', 'zipfile', '-c', zipFile].concat(top), {
      cwd: pd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000,
    });
    if (z.status !== 0) fail('zip failed: ' + lines(z.stderr).slice(0, 3).join(' | '));
  } finally {
    safeRm(zt);
  }

  // Plan 405-00c: the two empty reply files of leg SP6p (the owner pastes into them).
  for (const f of REPLY_FILES) fs.writeFileSync(path.join(OUT, f), '');

  // OWNER-LINES.txt from legs.json line_order.
  const legs = readJson(LEGS);
  const body = OWNER_HEADER.concat(legs.line_order.map((l) => l + ':')).join('\n') + '\n';
  fs.writeFileSync(path.join(OUT, 'OWNER-LINES.txt'), body);

  // The hashes s1_where shows when the owner picks the test rooms folder.
  const bs = ROOMS_TEST_WIN;
  const fw = bs.replace(/\\/g, '/');
  const expected = {
    source: bs,
    recipe: 'sha256 of the lowercase string, first 12 hex characters',
    backslash: hash12(bs),
    backslash_trailing: hash12(bs + '\\'),
    slash: hash12(fw),
    slash_trailing: hash12(fw + '/'),
  };
  mergeResults({ rooms_home_expected_hashes: expected });

  const summary = {
    mode: 'stage',
    stage_lite_files: countFiles(STAGE_LITE),
    out_probe_files: countFiles(probe),
    plugin_zip_bytes: fs.statSync(zipFile).size,
    owner_lines: legs.line_order.length,
    rooms_home_expected_hashes: expected,
  };
  process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
}

// ---------------------------------------------------------------------------
// Mode: pack lite
// ---------------------------------------------------------------------------

function packLite() {
  if (!fs.existsSync(path.join(PACK_DIR, 'node_modules'))) {
    process.stdout.write('pack tool not installed: run Task 2 Step 2\n');
    process.exit(3);
  }
  if (!fs.existsSync(path.join(STAGE_LITE, 'probe-server.cjs'))) fail('stage/lite is missing: run stage first');
  fs.mkdirSync(OUT, { recursive: true });

  const tool = toolFacts();
  const init = initManifestVersion();
  if (!init.manifest_version) fail('mcpb init -y wrote no manifest_version');
  tool.manifest_version = init.manifest_version;
  tool.init_exit = init.exit;

  const manifestPath = path.join(STAGE_LITE, 'manifest.json');
  const first = liteManifest(init.manifest_version);
  const plainM = liteManifest(init.manifest_version, { plain: true });

  // lite
  writeJson(manifestPath, first);
  const liteVal = validate(manifestPath);
  const liteFile = path.join(OUT, 'mos-405-probe.mcpb');
  let lite;
  if (liteVal.passed) {
    lite = Object.assign({ status: 'packed', file: 'mos-405-probe.mcpb', validate: liteVal }, packDir(STAGE_LITE, liteFile));
    if (!lite.ok) lite.status = 'pack_failed';
  } else {
    try { fs.rmSync(liteFile, { force: true }); } catch (_e) { /* ignore */ }
    lite = { status: 'refused_by_validate', file: null, validate: liteVal };
  }

  // plain (no user_config, no MINDRIAN_ROOMS_HOME)
  writeJson(manifestPath, plainM);
  const plainVal = validate(manifestPath);
  const plainFile = path.join(OUT, 'mos-405-probe-plain.mcpb');
  let plain;
  if (plainVal.passed) {
    plain = Object.assign({ status: 'packed', file: 'mos-405-probe-plain.mcpb', validate: plainVal }, packDir(STAGE_LITE, plainFile));
    if (!plain.ok) plain.status = 'pack_failed';
  } else {
    plain = { status: 'refused_by_validate', file: null, validate: plainVal };
  }

  // two servers: candidate 1 (server as a list), candidate 2 (a second key servers)
  const c1 = liteManifest(init.manifest_version, { name: 'mos-405-probe-two', displayName: 'MOS 405 probe two' });
  c1.server = [c1.server, secondServer()];
  const c2 = liteManifest(init.manifest_version, { name: 'mos-405-probe-two', displayName: 'MOS 405 probe two' });
  c2.servers = { 'mos-405-probe-b': secondServer() };
  const v1 = validateAlone(c1);
  const v2 = validateAlone(c2);
  const twoServer = {
    candidate_server_list: { form: 'server is a list of 2 server objects', validate: v1 },
    candidate_servers_key: { form: 'server object plus a second key servers', validate: v2 },
    packed: null,
  };
  const twoFile = path.join(OUT, 'mos-405-probe-two.mcpb');
  try { fs.rmSync(twoFile, { force: true }); } catch (_e) { /* ignore */ }
  const pick = v1.passed ? { id: 'candidate_server_list', m: c1 } : (v2.passed ? { id: 'candidate_servers_key', m: c2 } : null);
  if (pick) {
    writeJson(manifestPath, pick.m);
    twoServer.packed = Object.assign({ candidate: pick.id, file: 'mos-405-probe-two.mcpb' }, packDir(STAGE_LITE, twoFile));
    twoServer.note = 'A passed validate shows the schema accepts the form; it does not show that a host starts the second server.';
  }

  // Write the first manifest back.
  writeJson(manifestPath, first);

  // The unpacked local leg on the packed probe (the plain file when lite is refused).
  const moveForm = (x) => { if (x.unpacked_local_leg) { x.production_form = x.unpacked_local_leg.production_form; delete x.unpacked_local_leg.production_form; } };
  if (lite.status === 'packed') { lite.unpacked_local_leg = unpackedLocalLeg(liteFile, 'lite'); moveForm(lite); }
  else if (plain.status === 'packed') { plain.unpacked_local_leg = unpackedLocalLeg(plainFile, 'plain'); moveForm(plain); }

  // The design-check manifest (r4.1 3.7a Manifest plus r5.3 3.7 rooms_home).
  const dv = validateAlone(designCheckManifest(init.manifest_version));
  const designCheck = {
    fields: 'exactly r4.1 3.7a Manifest and r5.3 3.7 user_config.rooms_home',
    validate: dv,
    error_fields: dv.errors.map((e) => e.field),
  };

  const summary = {
    tool,
    init: { exit: init.exit, manifest_version: init.manifest_version },
    lite,
    plain,
    design_check: designCheck,
    two_server: twoServer,
    packed_at: new Date().toISOString(),
  };
  mergeResults({ pack: summary });
  process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
}

// ---------------------------------------------------------------------------
// Mode: pack full (Task 3)
// ---------------------------------------------------------------------------

function packFull() {
  if (!fs.existsSync(path.join(STAGE_FULL, 'payload-root.marker'))) {
    process.stdout.write('full payload not staged: run Task 3\n');
    process.exit(3);
  }
  if (!fs.existsSync(path.join(PACK_DIR, 'node_modules'))) {
    process.stdout.write('pack tool not installed: run Task 2 Step 2\n');
    process.exit(3);
  }
  fs.mkdirSync(OUT, { recursive: true });
  const init = initManifestVersion();
  if (!init.manifest_version) fail('mcpb init -y wrote no manifest_version');
  const manifestPath = path.join(STAGE_FULL, 'manifest.json');
  writeJson(manifestPath, fullManifest(init.manifest_version));
  const val = validate(manifestPath);
  const file = path.join(OUT, 'mos-405-probe-full.mcpb');
  let full;
  if (!val.passed) {
    full = { status: 'refused_by_validate', validate: val };
  } else {
    full = Object.assign({ status: 'packed', file: 'mos-405-probe-full.mcpb', validate: val }, packDir(STAGE_FULL, file));
    if (!full.ok) full.status = 'pack_failed';
    if (full.ok) {
      const d = mkTemp('unpack-full');
      try {
        const u = unpack(file, d);
        full.unpack_ok = u.ok;
        const lib = require(path.join(KIT, 'probe-lib.cjs'));
        const m = lib.measureTree(d);
        full.unpacked_files = m.files;
        full.unpacked_bytes = m.bytes;
        full.unpacked_symlinks = m.symlinks;
        const rel = (root) => {
          const set = new Set();
          walk(root, (f, e) => {
            if (!e.isFile()) return;
            const r = path.relative(root, f).split(path.sep).join('/');
            if (r.split('/').includes('node_modules')) return;
            set.add(r);
          });
          return set;
        };
        const staged = rel(STAGE_FULL);
        const unpacked = rel(d);
        full.dropped_outside_node_modules = Array.from(staged).filter((r) => !unpacked.has(r)).sort();
      } finally {
        safeRm(d);
      }
    }
  }
  full.packed_at = new Date().toISOString();
  mergeResults({ pack: { full } });
  process.stdout.write(JSON.stringify(full, null, 2) + '\n');
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

function checkPin() {
  const problems = [];
  try {
    const pkg = readJson(path.join(PACK_DIR, 'package.json'));
    const dep = pkg.dependencies && pkg.dependencies[PACK_PKG];
    if (dep !== PACK_VERSION) problems.push('package.json pin is not exactly ' + PACK_VERSION);
    const others = Object.keys(pkg.dependencies || {}).filter((k) => k !== PACK_PKG);
    if (others.length) problems.push('package.json holds other dependencies');
    if (pkg.devDependencies && Object.keys(pkg.devDependencies).length) problems.push('package.json holds devDependencies');
    if (pkg.scripts && Object.keys(pkg.scripts).length) problems.push('package.json holds scripts');
  } catch (_e) { problems.push('pack/package.json unreadable'); }
  try {
    const lock = readJson(path.join(PACK_DIR, 'package-lock.json'));
    const e = (lock.packages || {})['node_modules/' + PACK_PKG];
    if (!e) problems.push('lock entry missing');
    else {
      if (e.version !== PACK_VERSION) problems.push('lock version differs');
      if (e.integrity !== PACK_INTEGRITY) problems.push('lock integrity differs');
    }
  } catch (_e) { problems.push('pack/package-lock.json unreadable'); }
  try {
    const inst = readJson(path.join(PACK_DIR, 'node_modules', '@anthropic-ai', 'mcpb', 'package.json'));
    if (inst.version !== PACK_VERSION) problems.push('installed version differs');
  } catch (_e) { problems.push('installed package.json unreadable'); }
  report('check pin', problems);
}

function zipNames(zipFile) {
  const r = spawnSync('python3', ['-I', '-c', 'import sys,zipfile\nfor n in zipfile.ZipFile(sys.argv[1]).namelist(): print(n)', zipFile], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000,
  });
  if (r.status !== 0) return null;
  return r.stdout.split(/\r?\n/).filter(Boolean);
}

function checkStage() {
  const problems = [];
  const need = [];
  for (const f of LITE_FILES.concat(['node_modules'])) need.push(path.join(STAGE_LITE, f));
  for (const f of LITE_FILES.concat(['node_modules', 'mark.cjs'])) need.push(path.join(OUT, 'probe', f));
  need.push(path.join(OUT, 'code-tab-project', '.mcp.json'));
  need.push(path.join(OUT, 'code-tab-project', '.claude', 'settings.json'));
  need.push(path.join(OUT, 'rooms-home-test', 'README.txt'));
  need.push(path.join(OUT, 'backup', 'README.txt'));
  need.push(path.join(OUT, 'mos-405-probe-plugin.zip'));
  need.push(path.join(OUT, 'OWNER-LINES.txt'));
  for (const f of REPLY_FILES) need.push(path.join(OUT, f));
  for (const p of need) if (!fs.existsSync(p)) problems.push('missing: ' + scrub(p));

  const zip = path.join(OUT, 'mos-405-probe-plugin.zip');
  if (fs.existsSync(zip)) {
    const names = zipNames(zip);
    if (!names) problems.push('zip unreadable');
    else {
      if (!names.includes('.claude-plugin/plugin.json')) problems.push('zip: .claude-plugin/plugin.json is not at the top');
      for (const n of ['.mcp.json', 'hooks/hooks.json', 'hooks/mark.cjs', 'skills/probe-where/SKILL.md', 'skills/probe-where/where.sh', 'skills/probe-persona/SKILL.md', 'server/plugin-probe.cjs', 'server/probe-lib.cjs', 'server/stand-in-child.cjs']) {
        if (!names.includes(n)) problems.push('zip: missing ' + n);
      }
      if (names.some((n) => n === 'bin/' || n.startsWith('bin/'))) problems.push('zip: top-level bin folder');
    }
  }

  let legs = null;
  try { legs = readJson(LEGS); } catch (_e) { problems.push('legs.json unreadable'); }
  if (legs) {
    if (!Array.isArray(legs.legs) || legs.legs.length !== LEG_COUNT) problems.push('legs.json does not hold ' + LEG_COUNT + ' legs');
    const labels = [].concat(...(legs.legs || []).map((l) => l.lines || []), legs.session_lines || []);
    const order = legs.line_order || [];
    const count = new Map();
    for (const l of order) count.set(l, (count.get(l) || 0) + 1);
    for (const l of labels) if (count.get(l) !== 1) problems.push('line_order: label ' + l + ' count ' + (count.get(l) || 0));
    for (const l of order) if (!labels.includes(l)) problems.push('line_order: other label ' + l);
    if (new Set(labels).size !== labels.length) problems.push('legs.json: a label is in two places');
    const ol = path.join(OUT, 'OWNER-LINES.txt');
    if (fs.existsSync(ol)) {
      const got = fs.readFileSync(ol, 'utf8').split(/\r?\n/).filter((l) => /^[A-Za-z0-9-]+:$/.test(l)).map((l) => l.slice(0, -1));
      if (JSON.stringify(got) !== JSON.stringify(order)) problems.push('OWNER-LINES.txt labels differ from line_order');
    }
  }

  for (const root of [OUT, STAGE_LITE]) {
    const s = symlinksUnder(root);
    if (s.length) problems.push('symlinks under ' + scrub(root) + ': ' + s.length);
  }
  report('check stage', problems);
}

function checkPacked() {
  const problems = [];
  const r = readResults();
  const p = r.pack || {};
  const fileOk = (name) => { const f = path.join(OUT, name); return fs.existsSync(f) && fs.statSync(f).size > 0; };
  const valOk = (x) => !!(x && x.validate && x.validate.passed);
  if (!(fileOk('mos-405-probe-plain.mcpb') && valOk(p.plain))) problems.push('plain extension missing or not validated');
  const liteOk = fileOk('mos-405-probe.mcpb') && valOk(p.lite);
  if (!liteOk && !(p.lite && p.lite.status === 'refused_by_validate')) problems.push('lite extension missing and no refusal recorded');
  const leg = (p.lite && p.lite.unpacked_local_leg) || (p.plain && p.plain.unpacked_local_leg);
  if (!(leg && leg.status === 'pass')) problems.push('no passed unpacked local leg');
  const fullOk = fileOk('mos-405-probe-full.mcpb') && p.full && p.full.status === 'packed';
  if (!fullOk && !(p.full && p.full.status === 'not_staged')) problems.push('full extension missing and not_staged not recorded');
  report('check packed', problems);
}

// Split one Markdown table row on pipes that are not escaped.
function cells(row) {
  const t = row.trim().replace(/^\|/, '').replace(/\|$/, '');
  return t.split(/(?<!\\)\|/).map((c) => c.trim());
}

function legRows() {
  if (!fs.existsSync(SPIKES_MD)) return null;
  const text = fs.readFileSync(SPIKES_MD, 'utf8').split(/\r?\n/);
  const start = text.findIndex((l) => /^## Legs\s*$/.test(l));
  if (start < 0) return null;
  let header = null;
  const rows = [];
  for (let i = start + 1; i < text.length; i += 1) {
    const l = text[i];
    if (/^## /.test(l)) break;
    if (!l.trim().startsWith('|')) continue;
    const c = cells(l);
    if (!header) { header = c; continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    rows.push(c);
  }
  return { header: header || [], rows };
}

function checkRows(withVerdicts) {
  const problems = [];
  let legs = null;
  try { legs = readJson(LEGS); } catch (_e) { problems.push('legs.json unreadable'); }
  const t = legRows();
  if (!t) problems.push('405-SPIKES.md or its ## Legs table is missing');
  if (legs && t) {
    const vi = t.header.findIndex((h) => /^verdict$/i.test(h));
    if (vi < 0) problems.push('no Verdict column');
    const ids = t.rows.map((r) => r[0]);
    const want = legs.legs.map((l) => l.id);
    if (JSON.stringify(ids) !== JSON.stringify(want)) problems.push('row ids differ from legs.json (count ' + ids.length + ', want ' + want.length + ')');
    if (vi >= 0) {
      // Plan 405-00c: an observational leg holds the fixed word OBSERVATIONAL
      // (P13); SP7j and SP6q may start with C; SP6i may hold A-late.
      const obs = new Set(legs.legs.filter((l) => l.observational === true).map((l) => l.id));
      for (const r of t.rows) {
        const v = (r[vi] || '').trim();
        if (obs.has(r[0])) {
          if (withVerdicts ? !/\bOBSERVATIONAL\b/.test(v) : v !== 'OBSERVATIONAL') problems.push('observational cell not valid: ' + r[0]);
          continue;
        }
        if (!withVerdicts) {
          if (v !== '') problems.push('verdict cell not empty: ' + r[0]);
        } else {
          let re = /^(A|B|RECORDED|NOT RUN|OPEN)\b/;
          if (r[0] === 'SP7j' || r[0] === 'SP6q') re = /^(A|B|C|RECORDED|NOT RUN|OPEN)\b/;
          if (r[0] === 'SP6i') re = /^(A-late|A|B|RECORDED|NOT RUN|OPEN)\b/;
          if (!re.test(v)) problems.push('verdict cell not valid: ' + r[0]);
        }
      }
    }
  }
  report(withVerdicts ? 'check verdicts' : 'check rows', problems);
}

// ---------------------------------------------------------------------------
// Plan 405-00c: mode persona and check persona. The persona text of the probe
// is this fixture only. Each block comes from the constant of
// lib/hmi/larry-identity.cjs when the module exports it, else from the place
// of the column "Source today" of the plan (finding F6). A byte count that
// differs, or a block that is not found, stops the mode with exit 1. No text
// is typed by hand here.
// ---------------------------------------------------------------------------

const PERSONA_FIXTURE = path.join(KIT, 'persona-fixture.json');
const PERSONA_DESIGN = path.join(REPO, '.planning', 'phases', '405-claude-desktop-chat-and-code', '405-PERSONA-DESIGN.md');
const PERSONA_BYTES = { voice_core: 367, who: 49, signature: 339, mark: 81, opening_identity: 49, greeting: 39, question: 23, no_repeat: 105, description_voice_line: 106 };
const VOICE_CORE_DESIGN_SHA12 = 'aaa53d2cbc68';

function exactSha12(t) {
  return crypto.createHash('sha256').update(Buffer.from(String(t), 'utf8')).digest('hex').slice(0, 12);
}

function designSection(md, heading) {
  const at = md.indexOf(heading);
  if (at < 0) return null;
  const rest = md.slice(at + heading.length);
  const next = rest.search(/\n#{2,3} /);
  return next < 0 ? rest : rest.slice(0, next);
}

function quotedAfter(md, lead) {
  const at = md.indexOf(lead);
  if (at < 0) return null;
  const m = /^"([^"\n]+)"/.exec(md.slice(at + lead.length));
  return m ? m[1] : null;
}

function renderPersona() {
  const idPath = path.join(REPO, 'lib', 'hmi', 'larry-identity.cjs');
  const riPath = path.join(REPO, 'lib', 'mcp', 'runtime-instructions.cjs');
  const idm = require(idPath);
  const ri = require(riPath).RUNTIME_INSTRUCTIONS;
  const riLines = String(ri).split('\n');
  const md = fs.readFileSync(PERSONA_DESIGN, 'utf8');
  const designName = '405-PERSONA-DESIGN.md';
  const sec33a = designSection(md, '### 3.3a') || '';
  const blocks = {};
  const put = (k, text, source) => { blocks[k] = { text, source }; };
  const opening = idm.OPENING && typeof idm.OPENING === 'object' ? idm.OPENING : null;

  if (idm.VOICE_CORE) {
    const vc = idm.VOICE_CORE;
    const joined = Array.isArray(vc) ? vc.map((x) => x.short).join(' ')
      : (typeof vc === 'string' ? vc : Object.values(vc).map((x) => x && x.short).join(' '));
    put('voice_core', joined, 'constant:lib/hmi/larry-identity.cjs VOICE_CORE');
  } else {
    const sec = designSection(md, '### 2.2 The voice core (r2)');
    const m = sec ? /```[^\n]*\n([\s\S]*?)\n```/.exec(sec) : null;
    put('voice_core', m ? m[1] : null, 'design_text:' + designName + ' section 2.2 (the first fenced block)');
  }
  if (typeof idm.WHO_LINE === 'string') put('who', idm.WHO_LINE, 'constant:lib/hmi/larry-identity.cjs WHO_LINE');
  else {
    const l0 = riLines[0] || '';
    const dot = l0.indexOf('.');
    put('who', dot >= 0 ? l0.slice(0, dot + 1) : null, 'design_text:lib/mcp/runtime-instructions.cjs RUNTIME_INSTRUCTIONS line 0, first sentence');
  }
  if (typeof idm.SIGNATURE_LINE === 'string') put('signature', idm.SIGNATURE_LINE, 'constant:lib/hmi/larry-identity.cjs SIGNATURE_LINE');
  else put('signature', riLines[1] || null, 'design_text:lib/mcp/runtime-instructions.cjs RUNTIME_INSTRUCTIONS line 1');
  if (typeof idm.PERSONA_MARK === 'string') put('mark', idm.PERSONA_MARK, 'constant:lib/hmi/larry-identity.cjs PERSONA_MARK');
  else put('mark', quotedAfter(md, 'The mark of rung 4 (`PERSONA_MARK`, 81 bytes): '), 'design_text:' + designName + ' section 3.3a (PERSONA_MARK)');
  if (opening && typeof opening.identity === 'string') put('opening_identity', opening.identity, 'constant:lib/hmi/larry-identity.cjs OPENING.identity');
  else put('opening_identity', typeof idm.identityLine === 'function' ? idm.identityLine('mcp') : null, "constant:lib/hmi/larry-identity.cjs identityLine('mcp')");
  for (const k of ['greeting', 'question', 'no_repeat']) {
    if (opening && typeof opening[k] === 'string') put(k, opening[k], 'constant:lib/hmi/larry-identity.cjs OPENING.' + k);
    else put(k, quotedAfter(sec33a, '`' + k + '` is '), 'design_text:' + designName + ' section 3.3a, Design item 1');
  }
  if (typeof idm.DESCRIPTION_VOICE_LINE === 'string') put('description_voice_line', idm.DESCRIPTION_VOICE_LINE, 'constant:lib/hmi/larry-identity.cjs DESCRIPTION_VOICE_LINE');
  else put('description_voice_line', quotedAfter(md, 'The voice line of rung 5 (`DESCRIPTION_VOICE_LINE`): '), 'design_text:' + designName + ' section 3.3a (DESCRIPTION_VOICE_LINE)');

  const problems = [];
  const out = {};
  for (const [k, want] of Object.entries(PERSONA_BYTES)) {
    const b = blocks[k];
    if (!b || typeof b.text !== 'string') { problems.push(k + ': not found'); continue; }
    const n = Buffer.byteLength(b.text, 'utf8');
    if (n !== want) { problems.push(k + ': ' + n + ' bytes, want ' + want); continue; }
    out[k] = { text: b.text, bytes: n, sha12: exactSha12(b.text), source: b.source };
  }
  if (out.voice_core && /^design_text:/.test(out.voice_core.source) && out.voice_core.sha12 !== VOICE_CORE_DESIGN_SHA12) {
    problems.push('voice_core: sha12 ' + out.voice_core.sha12 + ', want ' + VOICE_CORE_DESIGN_SHA12);
  }
  return { blocks: out, problems };
}

function personaMode() {
  const r = renderPersona();
  if (r.problems.length) report('persona', r.problems);
  const doc = { version: 1, generated_at: new Date().toISOString(), blocks: r.blocks };
  fs.writeFileSync(PERSONA_FIXTURE, JSON.stringify(doc, null, 2) + '\n');
  const sources = Object.fromEntries(Object.entries(r.blocks).map(([k, b]) => [k, b.source]));
  process.stdout.write(JSON.stringify({ mode: 'persona', status: 'pass', blocks: Object.keys(r.blocks).length, sources }, null, 2) + '\n');
}

function checkPersona() {
  const problems = [];
  let tracked = null;
  try { tracked = readJson(PERSONA_FIXTURE); } catch (_e) { problems.push('persona-fixture.json unreadable'); }
  const r = renderPersona();
  for (const p of r.problems) problems.push(p);
  if (tracked) {
    const tb = tracked.blocks || {};
    const keys = Object.keys(PERSONA_BYTES);
    if (Object.keys(tb).length !== keys.length) problems.push('fixture holds ' + Object.keys(tb).length + ' blocks, want ' + keys.length);
    for (const k of keys) {
      if (JSON.stringify(tb[k]) !== JSON.stringify(r.blocks[k])) problems.push('block differs: ' + k);
    }
  }
  report('check persona', problems);
}

// ---------------------------------------------------------------------------
// Plan 405-00c: check production-form [--server <path>] (leg SP6m). It starts
// the probe over stdio with a temp HOME, reads tools/list from the wire, and
// fails unless s1_gate_click is app only, s1_gate_render and s1_open are model
// and app, each holds the gate or open URI and none holds the legacy key
// ui/resourceUri (registerAppTool of ext-apps 2.0.3 adds that key; the plain
// registerTool form of lib/mcp/tools/gate.cjs does not), and the source text
// registers the three with s.registerTool(.
// ---------------------------------------------------------------------------

const GATE_URI_PF = 'ui://mos-405-probe/gate/1.html';
const OPEN_URI_PF = 'ui://mos-405-probe/open/1.html';

function productionFormFacts(serverFile) {
  return new Promise((resolve) => {
    const problems = [];
    if (!fs.existsSync(serverFile)) { resolve({ problems: ['server file missing'] }); return; }
    const home = mkTemp('pf-home');
    const env = Object.assign({}, process.env, { HOME: home, USERPROFILE: home, MOS405_SCRATCH: path.join(home, 'scratch') });
    for (const k of Object.keys(env)) if (k.startsWith('MOS405_') && k !== 'MOS405_SCRATCH') delete env[k];
    const p = spawn(process.execPath, [serverFile], { env, cwd: home, stdio: ['pipe', 'pipe', 'pipe'] });
    let buf = '';
    const waiting = new Map();
    const finish = (out) => { try { p.kill('SIGKILL'); } catch (_e) { /* ignore */ } safeRm(home); resolve(out); };
    const timer = setTimeout(() => finish({ problems: ['timeout'] }), 30000);
    p.stdout.setEncoding('utf8');
    p.stdout.on('data', (d) => {
      buf += d;
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl);
        buf = buf.slice(nl + 1);
        let m;
        try { m = JSON.parse(line); } catch (_e) { continue; }
        if (m && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); w(m); }
      }
    });
    p.on('error', () => { clearTimeout(timer); finish({ problems: ['spawn failed'] }); });
    const req = (id, method, params) => new Promise((r) => {
      waiting.set(id, r);
      p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
    (async () => {
      const init = await req(1, 'initialize', { protocolVersion: '2025-11-25', capabilities: { extensions: { 'io.modelcontextprotocol/ui': {} } }, clientInfo: { name: 'mos-405-production-form', version: '0.0.1' } });
      p.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');
      const list = await req(2, 'tools/list', {});
      clearTimeout(timer);
      const tools = (list && list.result && list.result.tools) || [];
      const meta = (name) => { const t = tools.find((x) => x.name === name); return t ? (t._meta || {}) : null; };
      const want = [['s1_gate_click', GATE_URI_PF, ['app']], ['s1_gate_render', GATE_URI_PF, ['model', 'app']], ['s1_open', OPEN_URI_PF, ['model', 'app']]];
      const facts = {};
      for (const [name, uri, vis] of want) {
        const m = meta(name);
        if (!m) { problems.push(name + ': not listed'); continue; }
        const ui = m.ui || {};
        facts[name] = { visibility: ui.visibility || null, resource_uri_ok: ui.resourceUri === uri, legacy_key: Object.prototype.hasOwnProperty.call(m, 'ui/resourceUri') };
        if (JSON.stringify(ui.visibility) !== JSON.stringify(vis)) problems.push(name + ': visibility is not ' + JSON.stringify(vis));
        if (ui.resourceUri !== uri) problems.push(name + ': resourceUri differs');
        if (facts[name].legacy_key) problems.push(name + ': holds the legacy key ui/resourceUri');
      }
      const src = fs.readFileSync(serverFile, 'utf8');
      for (const [name] of want) {
        if (!new RegExp("s\\.registerTool\\(\\s*'" + name + "'").test(src)) problems.push(name + ': not registered with s.registerTool( in the source');
      }
      if (!init || !init.result) problems.push('initialize failed');
      finish({ problems, facts, tools: tools.length });
    })().catch(() => { clearTimeout(timer); finish({ problems: ['client error'] }); });
  });
}

async function checkProductionForm(serverArg) {
  const server = serverArg ? path.resolve(serverArg) : path.join(KIT, 'probe-server.cjs');
  const r = await productionFormFacts(server);
  const doc = { check: 'check production-form', server: serverArg ? 'other' : 'kit', status: r.problems.length ? 'fail' : 'pass', problems: r.problems, facts: r.facts || null, tools: r.tools || null };
  process.stdout.write(JSON.stringify(doc, null, 2) + '\n');
  process.exit(r.problems.length ? 1 : 0);
}

// The same check through a child process, for the sync pack modes.
function productionFormSync(serverFile) {
  const r = spawnSync(process.execPath, [path.join(KIT, 'build-kit.cjs'), 'check', 'production-form', '--server', serverFile], {
    cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000,
  });
  let doc = null;
  try { doc = JSON.parse(r.stdout); } catch (_e) { doc = null; }
  return { status: r.status === 0 && doc && doc.status === 'pass' ? 'pass' : 'fail', exit: r.status, problems: doc ? doc.problems : ['no output'], facts: doc ? doc.facts : null };
}

function report(name, problems) {
  const doc = { check: name, status: problems.length ? 'fail' : 'pass', problems };
  process.stdout.write(JSON.stringify(doc, null, 2) + '\n');
  process.exit(problems.length ? 1 : 0);
}

// ---------------------------------------------------------------------------
// Router (switch-case, repo convention)
// ---------------------------------------------------------------------------

function usage() {
  process.stderr.write('usage: build-kit.cjs stage | persona | pack lite|full | check pin|stage|packed|rows|verdicts|persona|production-form [--server <path>]\n');
  process.exit(2);
}

const [mode, sub] = process.argv.slice(2);
switch (mode) {
  case 'stage':
    stage();
    break;
  case 'persona':
    personaMode();
    break;
  case 'pack':
    switch (sub) {
      case 'lite': packLite(); break;
      case 'full': packFull(); break;
      default: usage();
    }
    break;
  case 'check':
    switch (sub) {
      case 'pin': checkPin(); break;
      case 'stage': checkStage(); break;
      case 'packed': checkPacked(); break;
      case 'rows': checkRows(false); break;
      case 'verdicts': checkRows(true); break;
      case 'persona': checkPersona(); break;
      case 'production-form': {
        const at = process.argv.indexOf('--server');
        checkProductionForm(at > 0 ? process.argv[at + 1] : null);
        break;
      }
      default: usage();
    }
    break;
  default:
    usage();
}
