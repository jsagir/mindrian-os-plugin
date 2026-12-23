#!/usr/bin/env node
'use strict';
/*
 * Quick 261223-c3x: the Eureka engine setup is not offered while the engine is private (owner ruling 2026-12-23).
 *
 * One constant, ENGINE_DOWNLOAD_AVAILABLE in lib/core/eureka/eureka-engine-enable.cjs, opens or hides every offer.
 * Arms (each prints ok - or FAIL - with its label):
 *   O1   the constant stands once, is exported and is false; no variable, flag or file can change it
 *   O2   --check with no engine: the sentence, a Fix line with --path only, no --setup (text and JSON)
 *   O3   --setup with no approval: only the sentence, exit 1; no card, no question text, nothing run or written
 *   O4   --help does not list --setup and still lists --path
 *   O5   --path <folder> still saves the folder and reports; the report does not name --setup
 *   O6   --setup --approved-via cli still runs, and a closed download still gives the 65n message
 *   O7   installer, no flag or --no-eureka, terminal or not: no Eureka text, no question, no run, install finishes
 *   O8   installer --eureka and --eureka --yes: the sentence once, no card, no question, no run, install finishes
 *   O9   the installer usage text does not name the Eureka flags
 *   O10  with the constant true (in memory), every text of the module equals 4458d70a3 byte for byte
 *   O11  with the constant true (in memory), every installer run equals 4458d70a3
 *   O12  the documents: README, setup command and engine guide make no open offer; both commands ask the module first
 *   O13  doctor and the engine state texts name no --setup
 *
 * Every setup command and curl is a fake; no network. Exit: 0 pass; 1 any FAIL; 77 on win32 (shell fakes).
 */
if (process.platform === 'win32') {
  process.stdout.write('SKIPPED (ENV GAP): the fake claude and curl are shell scripts; win32 is not covered\n');
  process.exit(77);
}

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const h = require('./helpers/engine-offer-switch-c3x.cjs');

const REPO = h.REPO;
const MODULE = path.join(REPO, 'lib', 'core', 'eureka', 'eureka-engine-enable.cjs');
const mod = require(MODULE);
const GOLDEN = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', '261223-c3x-engine-offer-base.json'), 'utf8'));
const SENTENCE = 'The Eureka engine is not publicly available yet, MindrianOS works without it, and if you already have an engine folder you can connect it with /mos:eureka enable engine --path <folder>.';
const read = (rel) => fs.readFileSync(path.join(REPO, rel), 'utf8');

let passed = 0;
let failed = 0;
async function arm(label, fn) {
  try { await fn(); passed += 1; process.stdout.write('ok - ' + label + '\n'); }
  catch (e) { failed += 1; process.stdout.write('FAIL - ' + label + '\n    ' + String(e && e.message || e).split('\n').slice(0, 8).join('\n    ') + '\n'); }
}

function runModule(argv, extra) {
  const home = h.tempHome('t');
  const fake = h.fakeSpawnSync();
  const started = [];
  const deps = Object.assign({ env: h.cleanEnv(home), spawnSync: fake.spawnSync, spawn: (c) => { started.push(c); throw new Error('no spawn allowed'); }, platform: 'linux' }, extra || {});
  return { home, fake, started, r: mod.run(argv, deps), deps };
}
const none = (text, label) => assert.ok(!/--setup/.test(text), label + ' names --setup: ' + text);
const FINISHED = 'Start:   open a fresh Claude Code session, then  /mos:onboard';
const QUESTION = 'Set up the Eureka engine now?';
const CARD = 'It reaches these websites';

// The cursor codes of the question come from the readline library of Node.js, not from the product.
const noCursor = (x) => JSON.parse(JSON.stringify(x).replace(/\\u001b\[\d*[A-Z]/g, ''));

(async function main() {
  await arm('O1 one constant, exported, false; nothing outside the source can change it', () => {
    const src = fs.readFileSync(MODULE, 'utf8');
    assert.equal(src.split('const ENGINE_DOWNLOAD_AVAILABLE = false;').length - 1, 1, 'the constant must stand exactly once');
    assert.equal(mod.ENGINE_DOWNLOAD_AVAILABLE, false);
    assert.ok(!/ENGINE_DOWNLOAD_AVAILABLE\s*=[^=;]*(env|argv|deps)/.test(src), 'the constant reads an input');
    assert.ok(!/ENGINE_DOWNLOAD_AVAILABLE\s*=[^=]/.test(read('bin/cli.js')), 'the installer has its own switch');
    assert.ok(/ENGINE_DOWNLOAD_AVAILABLE/.test(read('bin/cli.js')), 'the installer does not read the constant');
  });

  await arm('O2 --check with no engine: the sentence, Fix with --path only', () => {
    const text = runModule(['--check']);
    assert.equal(text.r.exitCode, 0);
    assert.ok(text.r.stdout.includes(SENTENCE), text.r.stdout);
    none(text.r.stdout, 'the check');
    const fix = text.r.stdout.split('\n').filter((l) => /^ {2}Fix: /.test(l));
    assert.deepEqual(fix, ['  Fix: /mos:eureka enable engine --path <folder> for an engine folder you already have']);
    const json = runModule(['--check', '--json']);
    none(json.r.stdout, 'the check JSON');
    assert.equal(JSON.parse(json.r.stdout).state, 'absent');
    assert.equal(text.fake.calls.length + text.started.length, 0, 'the check spawned something');
  });

  await arm('O3 --setup with no approval: the sentence only, exit 1, nothing run or written', () => {
    for (const platform of ['linux', 'darwin', 'win32']) {
      const x = runModule(['--setup'], { platform });
      assert.equal(x.r.exitCode, 1, platform);
      assert.equal(x.r.stdout, SENTENCE + '\n');
      assert.equal(x.r.stderr, '');
      const j = runModule(['--setup', '--json'], { platform });
      assert.equal(j.r.exitCode, 1);
      assert.deepEqual(JSON.parse(j.r.stdout), { kind: 'engine_setup_unavailable', available: false, message: SENTENCE });
      assert.equal(x.started.length + j.started.length + x.fake.calls.length, 0, 'something was started');
      assert.deepEqual(fs.readdirSync(x.home), [], 'something was written');
    }
  });

  await arm('O4 --help does not list --setup and still lists --path', () => {
    const { r } = runModule(['--help']);
    assert.equal(r.exitCode, 0);
    none(r.stdout, 'the help');
    assert.ok(/^ {2}--path DIR/m.test(r.stdout));
    assert.ok(/^ {2}--sync /m.test(r.stdout));
  });

  await arm('O5 --path <folder> still saves and reports; the report does not name --setup', () => {
    const home = h.tempHome('path');
    const engine = h.makeEngine(home);
    const { r } = runModule(['--path', engine], { env: h.cleanEnv(home) });
    assert.equal(r.exitCode, 0, r.stdout + r.stderr);
    assert.equal(JSON.parse(fs.readFileSync(path.join(home, '.mindrian', 'eureka-engine.json'), 'utf8')).root, engine);
    assert.ok(r.stdout.startsWith('Saved the Eureka engine folder: ' + engine + '\nEngine: set up and ready'), r.stdout);
    none(r.stdout, 'the --path report');
    assert.ok(r.stdout.includes('2 Model folder (you place it; the engine never downloads one by itself): '), r.stdout);
    assert.ok(!r.stdout.includes('not publicly available'), 'a person with an engine folder gets the closed sentence');
  });

  await arm('O6 --setup --approved-via cli still runs; a closed download gives the 65n message', async () => {
    const home = h.tempHome('run');
    const screen = [];
    const r = await mod.run(['--setup', '--approved-via', 'cli'], {
      env: h.cleanEnv(home), platform: 'linux', stream: { write: (s) => { screen.push(String(s)); return true; } },
      setupCommand: { command: 'bash', args: ['-c', 'echo "EUREKA_SETUP: FAIL unavailable HTTP 404"; exit 1'] },
    });
    assert.equal(r.exitCode, 1);
    assert.ok(screen.join('').includes('FAIL unavailable'), 'the setup command did not run');
    assert.ok(r.stderr.startsWith('x The Eureka engine is not publicly available yet.\n  Why: The setup steps are not open to download, so nothing was installed.'), r.stderr);
    none(r.stderr, 'the 65n message');
  });

  await arm('O7 installer with no flag or --no-eureka: no Eureka text, no question, no run', () => {
    for (const [args, tty, input] of [[[], false, ''], [[], true, 'y\n'], [[], true, ''], [['--no-eureka'], true, 'y\n'], [['--eureka', '--no-eureka'], true, 'y\n']]) {
      const x = h.runInstaller(REPO, args, { tty, input });
      const label = JSON.stringify([args, tty]);
      assert.equal(x.exit, 0, label + x.stderr);
      assert.ok(x.stdout.includes(FINISHED), label + ' the install did not finish');
      assert.ok(!/eureka/i.test(x.stdout + x.stderr), label + ' Eureka text: ' + x.stdout.slice(-400));
      assert.ok(!x.curl && !x.wrote, label + ' the setup ran');
      assert.ok(!/eureka/i.test(x.claude), label + ' a flag reached claude');
    }
  });

  await arm('O8 installer --eureka and --eureka --yes: the sentence once, no card, no question, no run', () => {
    for (const [args, tty, input] of [[['--eureka'], false, ''], [['--eureka'], true, 'y\n'], [['--eureka', '--yes'], false, ''], [['--eureka', '--yes'], true, 'y\n']]) {
      const x = h.runInstaller(REPO, args, { tty, input });
      const label = JSON.stringify([args, tty]);
      assert.equal(x.exit, 0, label + x.stderr);
      assert.equal(x.stdout.split(SENTENCE).length - 1, 1, label + ' ' + x.stdout.slice(-400));
      assert.ok(!x.stdout.includes(QUESTION) && !x.stdout.includes(CARD), label + ' a card or a question was shown');
      none(x.stdout + x.stderr, label);
      assert.ok(x.stdout.includes(FINISHED), label + ' the install did not finish');
      assert.ok(!x.curl && !x.wrote, label + ' the setup ran');
      assert.ok(!/eureka|--yes/i.test(x.claude), label + ' a flag reached claude');
    }
  });

  await arm('O9 the installer usage text does not name the Eureka flags', () => {
    const x = h.runInstaller(REPO, ['not-a-command'], {});
    assert.ok(x.stdout.includes('mindrian-os <install|doctor|update>'));
    assert.ok(!/eureka/i.test(x.stdout), x.stdout);
  });

  await arm('O10 with the constant true, every module text equals 4458d70a3', () => {
    const open = h.loadOpen();
    assert.equal(open.ENGINE_DOWNLOAD_AVAILABLE, true);
    assert.deepEqual(h.captureModule(open, REPO), GOLDEN.module);
    assert.equal(require(MODULE).ENGINE_DOWNLOAD_AVAILABLE, false, 'the switch leaked out of the test copy');
  });

  await arm('O11 with the constant true, every installer run equals 4458d70a3', () => {
    assert.deepEqual(noCursor(h.captureInstaller(REPO, { open: true })), noCursor(GOLDEN.installer));
  });

  await arm('O12 documents: no open offer; both commands ask the module first', () => {
    none(read('README.md'), 'README');
    assert.ok(!/installer can offer engine setup/i.test(read('README.md')), 'README still says that the installer offers the setup');
    assert.ok(/not publicly available yet/.test(read('README.md')), 'README does not give the present state');
    const guide = read('docs/integrations/mindrian-eureka-engine.md');
    assert.ok(!/is now public/.test(guide), 'the engine guide still says that the engine is public');
    assert.ok(guide.includes('ENGINE_DOWNLOAD_AVAILABLE'), 'the engine guide does not name the constant');
    for (const rel of ['commands/setup.md', 'commands/eureka.md', 'skills/setup/SKILL.md', 'skills/eureka/SKILL.md']) {
      const text = read(rel);
      assert.ok(/eureka-engine-enable\.cjs" --setup\n/.test(text), rel + ' does not run the module to learn the state');
      assert.ok(/Exit 1[^\n]*(closed|not offered)/.test(text), rel + ' does not say what exit 1 means');
      assert.ok(/Exit 2/.test(text), rel + ' does not say what exit 2 means');
      assert.ok(!/Offer it once, in one line: it can be set up with|its own public setup script|own public setup/.test(text), rel + ' still holds the open offer');
      assert.ok(!/On FAIL it prints the 3-line error with the step and its Fix\. On Not now/.test(text), rel + ' still says that every failure names a step');
    }
  });

  await arm('O13 doctor and the engine state texts name no --setup', () => {
    const doctor = require(path.join(REPO, 'lib', 'core', 'doctor', 'eureka-engine-readiness-module.cjs'));
    const home = h.tempHome('doc');
    none(JSON.stringify(doctor.check({}, { env: h.cleanEnv(home), spawnSync: h.fakeSpawnSync().spawnSync })), 'doctor');
    const resolver = require(path.join(REPO, 'lib', 'core', 'eureka', 'eureka-engine-resolver.cjs'));
    none(JSON.stringify([null].concat(Array.from(resolver.ENGINE_CAUSES)).map((cause) => resolver.describeEngineState({ state: cause ? 'broken' : 'absent', cause }))), 'an engine state');
  });

  process.stdout.write('\ntest-261223-c3x-engine-offer: ' + passed + ' passed, ' + failed + ' failed\n');
  process.exit(failed === 0 ? 0 : 1);
})();
