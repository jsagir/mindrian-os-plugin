#!/usr/bin/env node
'use strict';
/*
 * Phase 414 plan 03: the PostToolUse write dispatcher (M2 core, design 3.3).
 *
 *   P1   parity: the host view of the dispatcher stdout equals the merged view of the CHECKS
 *        scripts run one by one, in order, for every case of tests/fixtures/414/posttool-cases.json.
 *   P2   fast path: a dev-repo file prints {} and loads no check module and no userprompt-dispatch.cjs.
 *   P3   handlers: loading every CHECKS module adds no uncaughtException, exit or unhandledRejection listener.
 *   P4   throw: a throw in check 3 of 5 does not stop checks 4 and 5.
 *   P5   block-ignore: code 2 or a block decision becomes check_block_ignored <id>, exit 0, later checks run.
 *   P6   order: memory-completion-detector runs after post-write and sees the final last-cascade.json record.
 *   P7   hang: a post-write stand-in that sleeps 30 s is killed within 5.5 s plus 200 ms; an envelope goes out.
 *   P8   lock: with write.lock held on the room, the dispatcher ends within 12.6 s with an envelope.
 *   P9   classifier: planning and memory agree with isPlanningMarkdown and isMemoryMarkdown on 12 paths.
 *   P10  defaults: dispatch() with no new option gives the same result as before (UserPromptSubmit).
 *   X1   414-06: frontmatter-schema-validator, async-artifact-auto-commit and auto-explore-fingerprint export run()
 *        and requiring them adds no process listener.
 *   X2   414-06: CHECKS holds the 7 design 3.3 ids, in order, with the design 3.3 budgets.
 *   X3   414-06: each of the 3 scripts as a CLI gives the BASE_414 stdout and exit code (room-md, dev-file, room-binary).
 *   D1   414-07: hooks.json has exactly one PostToolUse dispatcher entry (Write|Edit|MultiEdit, timeout 15, no async key).
 *   D2   414-07: each of the 7 write scripts is in CHECKS once and no PostToolUse entry names one directly.
 *
 * Fixture rooms only (Canon Part 8): HOME and the rooms home are temp folders, the Brain URL is a
 * dead loopback port. Output "PASS <ID>: <text>" or "FAIL <ID>: <text> -- <why>"; exit 1 on any FAIL.
 * Hyphens only.
 */

const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');

const REPO = path.resolve(__dirname, '..');
const DISPATCHER = path.join(REPO, 'scripts', 'posttool-write-dispatch.cjs');
const CASES = JSON.parse(fs.readFileSync(path.join(REPO, 'tests', 'fixtures', '414', 'posttool-cases.json'), 'utf8'));
const SLUG = 'room-414-03';
const SID = 'sess-414-03';

let passed = 0;
let failed = 0;
async function leg(id, text, fn) {
  try {
    await fn();
    passed += 1;
    console.log('PASS ' + id + ': ' + text);
  } catch (e) {
    failed += 1;
    const msg = e && e.message ? e.message.split('\n')[0] : String(e);
    console.log('FAIL ' + id + ': ' + text + ' -- ' + msg);
  }
}

const roots = [];

function sandbox() {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'pt414-')));
  roots.push(root);
  const home = path.join(root, 'home');
  const roomsHome = path.join(root, 'rooms');
  const room = path.join(roomsHome, SLUG);
  fs.mkdirSync(home, { recursive: true });
  fs.mkdirSync(path.join(room, 'problem-definition'), { recursive: true });
  fs.writeFileSync(path.join(room, '.room-root'), '');
  fs.writeFileSync(path.join(room, 'STATE.md'), '# State\nStage: Discovery\n');
  fs.writeFileSync(path.join(room, 'ROOM.md'), '# Room 414-03\n');
  fs.mkdirSync(path.join(roomsHome, '.rooms'), { recursive: true });
  fs.writeFileSync(path.join(roomsHome, '.rooms', 'registry.json'),
    JSON.stringify({ active: SLUG, rooms: { [SLUG]: { path: SLUG } } }, null, 2));
  const saved = Object.assign({}, process.env);
  try {
    process.env.HOME = home;
    process.env.MINDRIAN_ROOMS_HOME = roomsHome;
    const roomDb = require(path.join(REPO, 'lib', 'core', 'room-db.cjs'));
    const h = roomDb.openRoomDb(room);
    try { roomDb.closeRoomDb(h && h.db ? h : { db: h }); } catch (_e) { /* ignore */ }
  } finally {
    for (const k of Object.keys(process.env)) { if (!(k in saved)) delete process.env[k]; }
    Object.assign(process.env, saved);
  }
  fs.mkdirSync(path.join(root, 'project', 'notes'), { recursive: true });
  fs.writeFileSync(path.join(root, 'project', 'STATE.md'), '# State\n');
  fs.mkdirSync(path.join(root, 'repo', '.planning'), { recursive: true });
  fs.mkdirSync(path.join(root, 'elsewhere', 'rooms', 'other'), { recursive: true });
  fs.mkdirSync(path.join(root, 'src'), { recursive: true });
  return { root, home, roomsHome, room };
}

function fill(value, sb) {
  if (typeof value === 'string') {
    return value.split('{{ROOM_BS}}').join(sb.room.replace(/\//g, '\\'))
      .split('{{ROOM}}').join(sb.room).split('{{SANDBOX}}').join(sb.root);
  }
  if (Array.isArray(value)) return value.map((v) => fill(v, sb));
  if (value && typeof value === 'object') {
    const o = {};
    for (const k of Object.keys(value)) o[k] = fill(value[k], sb);
    return o;
  }
  return value;
}

function childEnv(sb, extra) {
  const env = Object.assign({}, process.env);
  for (const k of ['MINDRIAN_MCP_FIRST', 'CLAUDE_ROOM_DIR', 'CLAUDE_ACTIVE_ROOM', 'ROOM_DIR', 'MINDRIAN_ROOMS_ROOT',
    'TOOL_INPUT_PATH', 'MOS_414_POST_WRITE_CMD', 'MINDRIAN_BRAIN_KEY', 'TYPESAFE_API_KEY']) delete env[k];
  env.HOME = sb.home;
  env.USERPROFILE = sb.home;
  env.MINDRIAN_ROOMS_HOME = sb.roomsHome;
  env.CLAUDE_PLUGIN_ROOT = REPO;
  env.MINDRIAN_BRAIN_URL = 'http://127.0.0.1:1';
  env.MINDRIAN_DERIVE_SKIP = '1';
  env.NODE_ENV = 'test';
  return Object.assign(env, extra || {});
}

// prepare(c): a fresh sandbox, the written file on disk, the payload text, the cwd.
function prepare(c) {
  const sb = sandbox();
  const t = fill(c, sb);
  fs.mkdirSync(path.dirname(t.write), { recursive: true });
  fs.writeFileSync(t.write, /\.png$/.test(t.write) ? Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]) : '# Note\n\nA pilot note for case ' + c.id + '.\n');
  const payload = { session_id: SID, hook_event_name: 'PostToolUse', tool_name: t.tool_name, tool_input: t.tool_input,
    tool_response: t.tool_response, cwd: t.cwd };
  return { sb, text: JSON.stringify(payload), cwd: t.cwd, env: t.env || {} };
}

function runDispatcher(p, extraEnv) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [DISPATCHER], { cwd: p.cwd, env: childEnv(p.sb, Object.assign({}, p.env, extraEnv)),
    input: p.text, encoding: 'utf8', timeout: 30000 });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', ms: Date.now() - t0, error: r.error };
}

function viewOf(up, stdout) {
  const v = up.hostView({ code: 0, stdout, stderr: '' });
  return { context: v.context || null, systemMessage: v.systemMessage || null, stop: !!v.stop };
}

function cleanup() {
  for (const r of roots) {
    try { execFileSync('pkill', ['-9', '-f', r], { stdio: 'ignore' }); } catch (_e) { /* none left */ }
  }
  for (const r of roots) { try { fs.rmSync(r, { recursive: true, force: true }); } catch (_e) { /* best effort */ } }
}

function childJson(sb, cwd, code, extraEnv) {
  const r = spawnSync(process.execPath, ['-e', code], { cwd, env: childEnv(sb, extraEnv), encoding: 'utf8', timeout: 30000 });
  const line = String(r.stdout || '').trim().split('\n').pop() || '';
  try { return JSON.parse(line); } catch (_e) { throw new Error('child gave no JSON: ' + line.slice(0, 200) + ' ' + String(r.stderr || '').slice(-300)); }
}

function fakeChecks(spec) {
  return spec.map((kind, i) => {
    const id = 'fake' + (i + 1);
    const run = async () => {
      if (kind === 'throw') throw new Error('boom ' + id);
      if (kind === 'code2') return { code: 2, stdout: '', stderr: 'blocked by ' + id };
      if (kind === 'blockjson') return { code: 0, stdout: JSON.stringify({ decision: 'block', reason: 'no' }), stderr: '' };
      return { code: 0, stdout: JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: 'ctx ' + id } }), stderr: '' };
    };
    return { id, file: 'fake', argv: [], budgetMs: 2000, load: () => ({ run }) };
  });
}

async function main() {
  const up = require(path.join(REPO, 'scripts', 'userprompt-dispatch.cjs'));
  let disp = null;
  try { disp = require(DISPATCHER); } catch (_e) { disp = null; }
  const need = () => { if (!disp) throw new Error('scripts/posttool-write-dispatch.cjs is missing'); return disp; };

  await leg('P1', 'every case: the dispatcher host view equals the merged view of the CHECKS scripts run one by one', () => {
    const d = need();
    assert.equal(CASES.length, 9, 'the fixture holds 9 cases');
    for (const c of CASES) {
      const a = prepare(c);
      const views = d.CHECKS.map((chk) => {
        const isNode = /\.cjs$/.test(chk.file);
        const r = spawnSync(isNode ? process.execPath : 'bash', [path.join(REPO, chk.file)].concat(chk.argv || []),
          { cwd: a.cwd, env: childEnv(a.sb, a.env), input: a.text, encoding: 'utf8', timeout: 30000 });
        assert.equal(r.status, 0, c.id + ': ' + chk.id + ' alone exit ' + r.status);
        return Object.assign({ id: chk.id }, up.hostView({ code: r.status, stdout: r.stdout || '', stderr: r.stderr || '' }));
      });
      const merged = up.mergeViews(views, { hookEventName: 'PostToolUse' });
      const b = prepare(c);
      const got = runDispatcher(b);
      assert.equal(got.status, 0, c.id + ': dispatcher exit ' + got.status + ' ' + got.stderr.slice(-300));
      assert.deepStrictEqual(viewOf(up, got.stdout), viewOf(up, merged.stdout), c.id + ': host view differs');
      // 414-06: stop the detached auto-explore and auto-commit children now, so they do not load the timing legs.
      for (const r of [a.sb.root, b.sb.root]) { try { execFileSync('pkill', ['-9', '-f', r], { stdio: 'ignore' }); } catch (_e) { /* none left */ } }
    }
  });

  await leg('P2', 'fast path: a dev-repo file prints {} and loads no check module and no userprompt-dispatch.cjs', () => {
    need();
    const p = prepare(CASES.find((c) => c.id === 'dev-file'));
    const got = runDispatcher(p);
    assert.equal(got.status, 0, 'exit ' + got.status);
    assert.equal(got.stdout.trim(), '{}', 'stdout ' + got.stdout.slice(0, 200));
    const code = "const d=require(" + JSON.stringify(DISPATCHER) + ");d.handle(" + JSON.stringify(p.text) + ",{processStartMs:Date.now()}).then((r)=>{" +
      "const names=d.CHECKS.map((c)=>c.file).filter((f)=>/\\.cjs$/.test(f)).concat(['scripts/userprompt-dispatch.cjs']);" +
      "const loaded=names.filter((f)=>Object.keys(require.cache).some((k)=>k.replace(/\\\\/g,'/').endsWith(f)));" +
      "console.log(JSON.stringify({stdout:r.stdout,loaded}))})";
    const out = childJson(p.sb, p.cwd, code);
    assert.equal(String(out.stdout).trim(), '{}', 'in-process stdout ' + out.stdout);
    assert.deepStrictEqual(out.loaded, [], 'loaded: ' + out.loaded.join(', '));
  });

  await leg('P3', 'loading every CHECKS module adds no uncaughtException, exit or unhandledRejection listener', () => {
    need();
    const sb = sandbox();
    const code = "const ev=['uncaughtException','exit','unhandledRejection'];const n=()=>ev.map((e)=>process.listeners(e).length);" +
      "const before=n();const d=require(" + JSON.stringify(DISPATCHER) + ");for(const c of d.CHECKS){c.load()}" +
      "console.log(JSON.stringify({before,after:n(),count:d.CHECKS.length}))";
    const out = childJson(sb, sb.room, code);
    assert.ok(out.count >= 4, 'CHECKS holds ' + out.count);
    assert.deepStrictEqual(out.after, out.before, 'listeners ' + JSON.stringify(out));
  });

  await leg('P4', 'a throw in check 3 of 5 does not stop checks 4 and 5', async () => {
    const d = need();
    const r = await d.runChecks('{}', fakeChecks(['ok', 'ok', 'throw', 'ok', 'ok']), { processStartMs: Date.now() });
    assert.equal(r.code, 0);
    const ctx = r.envelope && r.envelope.hookSpecificOutput && r.envelope.hookSpecificOutput.additionalContext;
    assert.ok(/ctx fake4/.test(ctx) && /ctx fake5/.test(ctx), 'context ' + ctx);
    assert.equal(r.envelope.hookSpecificOutput.hookEventName, 'PostToolUse');
    assert.ok(/check_threw fake3/.test(r.stderr), 'stderr ' + r.stderr);
  });

  await leg('P5', 'code 2 and a block decision become check_block_ignored, exit 0, later checks run', async () => {
    const d = need();
    const r = await d.runChecks('{}', fakeChecks(['ok', 'code2', 'blockjson', 'ok']), { processStartMs: Date.now() });
    assert.equal(r.code, 0, 'code ' + r.code);
    assert.ok(/check_block_ignored fake2/.test(r.stderr) && /check_block_ignored fake3/.test(r.stderr), 'stderr ' + r.stderr);
    assert.ok(/ctx fake4/.test(r.stdout), 'stdout ' + r.stdout);
  });

  await leg('P6', 'memory-completion-detector runs after post-write and sees the final record of the same write', () => {
    need();
    const p = prepare(CASES.find((c) => c.id === 'room-md'));
    const detector = path.join(REPO, 'scripts', 'memory-completion-detector.cjs');
    const lc = path.join(p.sb.room, '.mindrian', 'last-cascade.json');
    const code = "const fs=require('fs');let seen=null;" +
      "require.cache[" + JSON.stringify(detector) + "]={id:" + JSON.stringify(detector) + ",filename:" + JSON.stringify(detector) + ",loaded:true," +
      "exports:{run:async()=>{try{seen=JSON.parse(fs.readFileSync(" + JSON.stringify(lc) + ",'utf8'))}catch(e){seen='missing'}return{code:0,stdout:'',stderr:''}}}};" +
      "const d=require(" + JSON.stringify(DISPATCHER) + ");d.handle(" + JSON.stringify(p.text) + ",{processStartMs:Date.now()}).then((r)=>console.log(JSON.stringify({seen,notes:r.notes})))";
    const out = childJson(p.sb, p.cwd, code);
    assert.ok(out.seen && typeof out.seen === 'object', 'detector saw ' + JSON.stringify(out.seen));
    assert.notEqual(out.seen.cascade_status, 'pending', 'detector saw the pending record');
    assert.ok(String(out.seen.file_path || '').endsWith('pilot-note.md'), 'record file ' + out.seen.file_path);
  });

  await leg('P7', 'a post-write that sleeps 30 s is killed within 5.5 s plus 200 ms and an envelope goes out', () => {
    need();
    const p = prepare(CASES.find((c) => c.id === 'room-md'));
    const standIn = path.join(p.sb.root, 'hang-post-write.sh');
    fs.writeFileSync(standIn, '#!/usr/bin/env bash\nexec sleep 30\n');
    const got = runDispatcher(p, { MOS_414_POST_WRITE_CMD: standIn });
    assert.equal(got.status, 0, 'exit ' + got.status);
    const m = /post_write_killed (\d+)/.exec(got.stderr);
    assert.ok(m, 'no post_write_killed note: ' + got.stderr.slice(-300));
    assert.ok(Number(m[1]) <= 5700, 'killed after ' + m[1] + ' ms');
    assert.ok(got.ms < 12000, 'dispatcher took ' + got.ms + ' ms');
    assert.doesNotThrow(() => JSON.parse(got.stdout.trim()), 'stdout is not JSON: ' + got.stdout.slice(0, 200));
  });

  await leg('P8', 'with write.lock held on the room the dispatcher ends within 12.6 s with an envelope', () => {
    need();
    const p = prepare(CASES.find((c) => c.id === 'room-md'));
    fs.mkdirSync(path.join(p.sb.room, '.mindrian'), { recursive: true });
    fs.writeFileSync(path.join(p.sb.room, '.mindrian', 'write.lock'), JSON.stringify({ pid: process.pid, timestamp: Date.now() }));
    const got = runDispatcher(p);
    assert.equal(got.status, 0, 'exit ' + got.status);
    assert.ok(got.ms < 12600, 'dispatcher took ' + got.ms + ' ms');
    const o = JSON.parse(got.stdout.trim());
    assert.ok(o && typeof o === 'object', 'no envelope');
  });

  await leg('P9', 'the classifier agrees with isPlanningMarkdown and isMemoryMarkdown on 12 paths', () => {
    const d = need();
    const gsd = require(path.join(REPO, 'scripts', 'gsd-artifact-graph-hook.cjs'));
    const mem = require(path.join(REPO, 'scripts', 'memory-artifact-graph-hook.cjs'));
    const table = ['/a/.planning/x.md', '/a/.planning/sub/y.md', '/a/planning/x.md', '/a/.planning/x.txt',
      'C:\\a\\.planning\\x.md', '.planning/x.md', '/r/sec/MINTO.md', '/r/sec/minto.md', 'C:\\r\\sec\\STATE.md',
      '/r/ROOM.md', '/r/USER.md.bak', 'D:\\r\\BRAIN.md'];
    assert.equal(table.length, 12);
    for (const p of table) {
      const k = d.classify(p);
      assert.equal(k.planning, gsd.isPlanningMarkdown(p), 'planning differs on ' + p);
      assert.equal(k.memory, mem.isMemoryMarkdown(p), 'memory differs on ' + p);
    }
  });

  await leg('P10', 'dispatch() with no new option keeps UserPromptSubmit; event, deadlineMs and runOpts take effect', async () => {
    const seen = [];
    const checks = fakeChecks(['ok', 'ok']).map((c) => Object.assign({}, c, { load: () => ({ run: async (t, o) => { seen.push(o); return c.load().run(); } }) }));
    const t0 = Date.now();
    const a = await up.dispatch('{}', { checks, processStartMs: t0 });
    const b = await up.dispatch('{}', { checks, processStartMs: t0, event: 'UserPromptSubmit', deadlineMs: up.DEADLINE_MS });
    assert.equal(a.stdout, b.stdout, 'defaults differ');
    assert.equal(a.envelope.hookSpecificOutput.hookEventName, 'UserPromptSubmit');
    const c = await up.dispatch('{}', { checks, processStartMs: t0, event: 'PostToolUse', runOpts: { mark: 7 } });
    assert.equal(c.envelope.hookSpecificOutput.hookEventName, 'PostToolUse');
    assert.equal(seen[seen.length - 1].mark, 7, 'runOpts did not reach run()');
    assert.ok(Array.isArray(seen[seen.length - 1].argv), 'argv kept');
    const late = await up.dispatch('{}', { checks, processStartMs: Date.now() - 5000, deadlineMs: 12000 });
    assert.ok(!/skipped_deadline/.test(late.stderr), 'deadlineMs not used: ' + late.stderr);
  });

  await legs414x06(disp);
  await legs414x07(disp);
}


async function legs414x06(d) {
  const CONVERTED = ['frontmatter-schema-validator', 'async-artifact-auto-commit', 'auto-explore-fingerprint'];

  await leg('X1', 'the 3 converted scripts export run() and requiring them adds no process listener', () => {
    const sb = sandbox();
    const files = CONVERTED.map((n) => path.join(REPO, 'scripts', n + '.cjs'));
    const code = "const ev=['uncaughtException','exit','unhandledRejection'];const n=()=>ev.map((e)=>process.listeners(e).length);" +
      "const before=n();const types=" + JSON.stringify(files) + ".map((f)=>typeof require(f).run);" +
      "console.log(JSON.stringify({before,after:n(),types}))";
    const out = childJson(sb, sb.room, code);
    assert.deepStrictEqual(out.types, ['function', 'function', 'function'], 'run types ' + JSON.stringify(out.types));
    assert.deepStrictEqual(out.after, out.before, 'listeners ' + JSON.stringify(out));
  });

  await leg('X2', 'CHECKS holds the 7 design 3.3 ids in order with the design 3.3 budgets', () => {
    if (!d) throw new Error('scripts/posttool-write-dispatch.cjs is missing');
    const want = [['post-write', 6000], ['frontmatter-schema-validator', 1000], ['async-artifact-auto-commit', 1500],
      ['memory-completion-detector', 800], ['auto-explore-fingerprint', 800], ['gsd-artifact-graph-hook', 1500],
      ['memory-artifact-graph-hook', 1500]];
    assert.deepStrictEqual(d.CHECKS.map((c) => [c.id, c.budgetMs]), want);
  });

  await leg('X3', 'each converted script as a CLI gives the BASE_414 stdout and exit code (room-md, dev-file, room-binary)', () => {
    const base = JSON.parse(fs.readFileSync(path.join(REPO, 'tests', 'fixtures', '414', 'weight-before.json'), 'utf8')).base_commit;
    const tree = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'pt414-base-')));
    roots.push(tree);
    fs.mkdirSync(path.join(tree, 'scripts'));
    for (const top of ['lib', 'node_modules', 'data']) {
      if (fs.existsSync(path.join(REPO, top))) fs.symlinkSync(path.join(REPO, top), path.join(tree, top));
    }
    for (const f of fs.readdirSync(path.join(REPO, 'scripts'))) fs.symlinkSync(path.join(REPO, 'scripts', f), path.join(tree, 'scripts', f));
    for (const n of CONVERTED) {
      const dst = path.join(tree, 'scripts', n + '.cjs');
      fs.unlinkSync(dst);
      fs.writeFileSync(dst, execFileSync('git', ['-C', REPO, 'show', base + ':scripts/' + n + '.cjs'], { encoding: 'utf8' }));
    }
    // room-md twice: once as written by prepare(), once with malformed YAML (the validator advisory path).
    let emitted = 0;
    for (const [id, body] of [['room-md', null], ['room-md', '---\nfoo: [unclosed\n---\n# x\n'], ['dev-file', null], ['room-binary', null]]) {
      for (const n of CONVERTED) {
        const results = [tree, REPO].map((rootDir) => {
          const p = prepare(CASES.find((c) => c.id === id));
          if (body) fs.writeFileSync(JSON.parse(p.text).tool_input.file_path, body);
          spawnSync('git', ['-C', p.sb.room, 'init', '-q'], { stdio: 'ignore' });
          const r = spawnSync(process.execPath, [path.join(rootDir, 'scripts', n + '.cjs')],
            { cwd: p.cwd, env: childEnv(p.sb, p.env), input: p.text, encoding: 'utf8', timeout: 30000 });
          return { status: r.status, stdout: r.stdout || '' };
        });
        assert.deepStrictEqual(results[1], results[0], id + ' ' + n + ': CLI differs from BASE_414');
        if (/hookSpecificOutput/.test(results[0].stdout)) emitted += 1;
      }
    }
    assert.ok(emitted >= 3, 'only ' + emitted + ' runs printed an advisory');
  });
}

// 414-07: the PostToolUse write path is one hooks.json entry for the dispatcher (M2 wiring, design 3.3).
async function legs414x07(d) {
  const WRITE_SCRIPTS = ['post-write', 'frontmatter-schema-validator', 'async-artifact-auto-commit', 'memory-completion-detector',
    'auto-explore-fingerprint', 'gsd-artifact-graph-hook', 'memory-artifact-graph-hook'];
  const post = () => JSON.parse(fs.readFileSync(path.join(REPO, 'hooks', 'hooks.json'), 'utf8')).hooks.PostToolUse || [];
  const cmds = (e) => (e.hooks || []).map((h) => String(h.command || ''));

  await leg('D1', 'hooks.json has exactly one PostToolUse dispatcher entry: Write|Edit|MultiEdit, timeout 15, no async key', () => {
    const hits = post().filter((e) => cmds(e).some((c) => c.indexOf('posttool-write-dispatch.cjs') !== -1));
    assert.equal(hits.length, 1, 'dispatcher entries: ' + hits.length);
    assert.equal(hits[0].matcher, 'Write|Edit|MultiEdit');
    assert.equal(hits[0].hooks.length, 1);
    const h = hits[0].hooks[0];
    assert.equal(h.command, 'node "${CLAUDE_PLUGIN_ROOT}/scripts/posttool-write-dispatch.cjs"');
    assert.equal(h.timeout, 15);
    assert.ok(!Object.prototype.hasOwnProperty.call(h, 'async'), 'the dispatcher entry has an async key');
  });

  await leg('D2', 'each of the 7 write scripts is in CHECKS once and no PostToolUse entry names one directly', () => {
    if (!d) throw new Error('scripts/posttool-write-dispatch.cjs is missing');
    for (const n of WRITE_SCRIPTS) {
      assert.equal(d.CHECKS.filter((c) => c.id === n).length, 1, n + ' in CHECKS');
      const direct = post().filter((e) => cmds(e).some((c) => c.indexOf('scripts/' + n + '.cjs') !== -1 || /run-hook\.cmd"?\s+/.test(c) && c.split(/\s+/).pop() === n));
      assert.equal(direct.length, 0, n + ' is still named by a PostToolUse entry');
    }
  });
}

main().then(() => {
  cleanup();
  console.log('test-414-posttool-dispatch: ' + passed + ' passed, ' + failed + ' failed');
  process.exit(failed ? 1 : 0);
}, (e) => {
  cleanup();
  console.log('FAIL harness: ' + (e && e.stack ? e.stack : e));
  process.exit(1);
});
