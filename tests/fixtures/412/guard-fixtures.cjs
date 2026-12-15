'use strict';
/*
 * Copyright (c) 2026 Mindrian. BSL 1.1.
 *
 * Phase 412 plan 01: shared guard test helpers. Plans 04, 07, 11, 12, 14 and
 * 15 reuse this file. Do not add plan-specific helpers here; each later plan
 * owns its own fixture file.
 *
 * Generic methodology handles only. No room text.
 */

const fs = require('node:fs');
const path = require('node:path');

// The pin contract fixture: data/theo-method-pin.json plus nest_contract and
// persona_enums in the design 5.6 shape, with Theo's names and order.
const PIN_FIXTURE = path.join(__dirname, 'pin-nest-contract.json');

// Write a mos.part8-activations/3 file with the two given booleans into dir.
// Returns the absolute path of the file.
function writeActivations(dir, bits) {
  const b = bits || {};
  const doc = {
    schema: 'mos.part8-activations/3',
    job_key_channel: b.job_key_channel === true,
    words_leg: b.words_leg === true,
  };
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'part8-activations.json');
  fs.writeFileSync(file, JSON.stringify(doc, null, 2) + '\n');
  return file;
}

// Point the guard's two file readers at test files and clear their caches.
// An argument that is not a string restores that reader's default path.
function useSeams(guard, seams) {
  const s = seams || {};
  guard._resetActivationsForTest(s.activationsPath);
  guard._resetMethodPinForTest(s.pinPath);
}

module.exports = { PIN_FIXTURE, writeActivations, useSeams };
