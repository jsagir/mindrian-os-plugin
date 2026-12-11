'use strict';
// QA-02 Q-18: the meeting tool says plainly that it files one claim per call, never a whole transcript, and
// a transcript section with no declared job gets the one step to declare it. The wording is the same family as
// the filing receipt for an undeclared section (Q-22): "No job is declared for the section ...", then the step.
// Read only: the declaration stays a navigator act, nothing here writes it. No em-dashes.
const sectionRegistry = require('../core/section-registry.cjs');

const MEETING_SECTION = 'meetings';
const ONE_CLAIM_LINE = 'This tool files one claim per call, never a whole transcript. To keep the whole transcript, '
  + 'file it with artifact_file (for example into the ' + MEETING_SECTION + ' section).';
const CLAIM_ONLY_LINE = 'One claim was written. The transcript itself was not filed; to keep it, file it with artifact_file.';

// Quick 261211-n4v (N1): the claim line follows the provenance. Root cause: CLAIM_ONLY_LINE was pushed whatever
// writeResult.provenance said. Only a link via meeting_artifact changes the line; every other case keeps it byte-equal.
function claimLine(provenance) {
  if (provenance && typeof provenance === 'object' && provenance.status === 'linked' && provenance.via === 'meeting_artifact'
    && typeof provenance.target_id === 'string' && provenance.target_id.length > 0) {
    return 'One claim was written and linked to the filed meeting artifact ' + provenance.target_id + '. '
      + 'This call did not file or change the transcript.';
  }
  return CLAIM_ONLY_LINE;
}

function undeclaredSectionLine(section, roomDir) {
  let job;
  try { job = sectionRegistry.getSectionJob(section, roomDir); } catch (_e) { job = null; }
  if (job && typeof job.job_id === 'string' && job.job_id.length > 0) return null;
  return 'No job is declared for the section "' + section + '", so a transcript filed there gets no job link. '
    + 'To give the section its own job, add sections.' + section + ' with job_id, ratified_by and ratified_at to '
    + sectionRegistry.ROOM_SECTION_JOBS_REL + ' in this room; the person picks the job.';
}

function meetingReferenceNotice(roomDir) {
  const lines = [ONE_CLAIM_LINE];
  const sectionLine = undeclaredSectionLine(MEETING_SECTION, roomDir);
  if (sectionLine) lines.push(sectionLine);
  return lines;
}

module.exports = { MEETING_SECTION, ONE_CLAIM_LINE, CLAIM_ONLY_LINE, claimLine, undeclaredSectionLine, meetingReferenceNotice };
