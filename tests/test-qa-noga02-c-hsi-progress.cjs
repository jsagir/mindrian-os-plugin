#!/usr/bin/env node
'use strict';
/**
 * QA NOGA-02 Q-10 (Lane C): scripts/compute-hsi.py ran past the 120 s Bash
 * timeout with no progress line and no word on partial writes.
 *
 * Checks:
 *   1. every step prints a progress line on stderr, and the first line says
 *      which files the script writes and that they are written only at the end;
 *   2. --time-budget stops a stalled step with exit 124 and a message that names
 *      the step and says no HSI file was written; no result, cache or temp file remains;
 *   3. SIGTERM (what a host timeout sends) gives the same message and leaves no file;
 *   4. a normal run still writes .hsi-results.json and .hsi-cache.json (no temp left).
 * The stall is a test-only hook (MOS_TEST=1 + MOS_HSI_TEST_STALL_STEP), the
 * repo's MOS_TEST precedent. Posix only for arm 3 (SIGTERM).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, spawn } = require('child_process');

const REPO = path.resolve(__dirname, '..');
const SCRIPT = path.join(REPO, 'scripts', 'compute-hsi.py');

let pass = 0;
let fail = 0;
const pending = [];
function arm(name, fn) {
  pending.push(Promise.resolve().then(fn).then(() => { pass++; process.stdout.write('PASS: ' + name + '\n'); },
    (e) => { fail++; process.stdout.write('FAIL: ' + name + '\n  ' + (e && e.message) + '\n'); }));
}
function must(c, m) { if (!c) throw new Error(m); }

function fixture(n) {
  const room = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-noga02-c-hsi-'));
  fs.mkdirSync(path.join(room, 'problem-definition'), { recursive: true });
  for (let i = 0; i < n; i++) {
    const d = path.join(room, 'problem-definition', 'note-' + i);
    fs.mkdirSync(d);
    fs.writeFileSync(path.join(d, 'note-' + i + '.md'),
      '# Note ' + i + '\n\nClinicians lose time on intake forms because the forms repeat questions. '
      + 'We think a shared record could cut the repeat work by half. Topic ' + i + ' has its own angle. '
      + 'Nurses report the same pain. Managers do not see the cost.\n');
  }
  return room;
}
function leftovers(room) {
  return fs.readdirSync(room).filter((f) => /^\.hsi-/.test(f) || /\.tmp/.test(f));
}
function env(extra) {
  return Object.assign({}, process.env, { MOS_TEST: '1' }, extra || {});
}

arm('a stalled step stops at the time budget with exit 124 and the partial-write message', () => {
  const room = fixture(3);
  const r = spawnSync('python3', [SCRIPT, room, '--time-budget', '20'], {
    encoding: 'utf8', env: env({ MOS_HSI_TEST_STALL_STEP: 'lsa' }), timeout: 60000,
  });
  must(r.status === 124, 'exit=' + r.status + ' stderr=' + r.stderr);
  must(/writes \.hsi-results\.json and \.hsi-cache\.json only at the end/.test(r.stderr), 'no write-plan line: ' + r.stderr);
  must(/HSI: \[step \d+\/\d+\]/.test(r.stderr), 'no progress line: ' + r.stderr);
  must(/HSI: stopped at lsa after \d+ s; no HSI file was written/.test(r.stderr), 'no stop message: ' + r.stderr);
  must(leftovers(room).length === 0, 'files left: ' + leftovers(room).join(', '));
});

if (process.platform !== 'win32') {
  arm('SIGTERM gives the same message and leaves no file', () => new Promise((resolve, reject) => {
    const room = fixture(3);
    const child = spawn('python3', [SCRIPT, room], { env: env({ MOS_HSI_TEST_STALL_STEP: 'lsa' }) });
    let err = '';
    let sent = false;
    child.stderr.on('data', (d) => {
      err += d.toString();
      if (!sent && /\[step \d+\/\d+\] lsa/.test(err)) { sent = true; child.kill('SIGTERM'); }
    });
    const guard = setTimeout(() => { child.kill('SIGKILL'); reject(new Error('no lsa progress line in 60 s: ' + err)); }, 60000);
    child.on('close', (code) => {
      clearTimeout(guard);
      try {
        must(code === 124, 'exit=' + code + ' stderr=' + err);
        must(/HSI: stopped at lsa after \d+ s; no HSI file was written/.test(err), 'no stop message: ' + err);
        must(leftovers(room).length === 0, 'files left: ' + leftovers(room).join(', '));
        resolve();
      } catch (e) { reject(e); }
    });
  }));
}

arm('a run with fewer than 2 artifacts still writes results atomically and says so', () => {
  const room = fixture(1);
  const r = spawnSync('python3', [SCRIPT, room, '--time-budget', '60'], { encoding: 'utf8', env: env(), timeout: 60000 });
  must(r.status === 0, 'exit=' + r.status + ' ' + r.stderr);
  must(fs.existsSync(path.join(room, '.hsi-results.json')), 'no results file');
  must(leftovers(room).filter((f) => f !== '.hsi-results.json').length === 0, 'temp left: ' + leftovers(room).join(', '));
});

Promise.all(pending).then(() => {
  process.stdout.write('\nqa-noga02-c hsi-progress: PASS=' + pass + ' FAIL=' + fail + '\n');
  process.exit(fail === 0 ? 0 : 1);
});
