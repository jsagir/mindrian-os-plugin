import type { JobRecord, Snapshot, StatusLocal } from '../types'
import type { Goal } from './jobs'
import { JOBS } from './jobs'
import { jobShown } from './job'
import { goalCommand } from './status'

type FocusInput = {
  snapshot: Snapshot | null
  room: string | null
  job: { goal: Goal | null; record: JobRecord | null; guess: string | null; isHidden: boolean }
  now: number
  session: string
  busy: boolean
  failed: boolean
  local: StatusLocal | null
}

// Derive the view and its single available action from the same reading.
export function focusOverview({ snapshot, room, job, now, session, busy, failed, local }: FocusInput) {
  const matches = Boolean(room && snapshot?.room?.slug === room)
  const goal = matches && !busy && !job.isHidden ? job.goal : null
  const cue = matches && !busy && !job.isHidden ? JOBS.find(one => one.id === jobShown(job.record, job.guess)) : null
  const old = !snapshot || now < snapshot.at || now - snapshot.at > 300000 || failed
  const selected = goal && !old ? goalCommand(local, session, room, goal.id, now) : null
  const place = room ? `Writes to ${room}` : 'No room bound'
  let title = 'ROOM GOAL'
  let words = 'No goal selected yet.'
  if (busy) words = 'Reading the room...'
  else if (job.isHidden) words = 'Hidden. /mos-job shows it again.'
  else if (!snapshot) words = failed ? 'Room read failed. Open details to refresh.' : 'Reading the room...'
  else if (!matches) words = 'Choose the room for this session.'
  else if (goal) {
    title = 'YOUR ROOM GOAL'
    words = goal.label
  } else if (cue) {
    title = job.record?.manual ? 'CURRENT JOB / SET BY YOU' : 'CURRENT JOB / A GUESS'
    words = `I want to ${cue.want}.`
  }

  let command = '/mos:suggest-next'
  let button = 'Find next moves'
  let reason = 'Ask for options from this room.'
  if (!snapshot || busy) {
    command = ''
    reason = failed ? 'Room details has the last read and refresh control.' : 'Waiting for the room reading.'
  } else if (!matches) {
    command = '/mos:rooms'
    button = 'Choose a room'
    reason = 'Choose where work will be filed.'
  } else if (snapshot.binding && !snapshot.binding.identityReady || local?.postUpdate) {
    command = local?.postUpdate ? '/mos:doctor --fix' : '/mos:doctor --heal-room'
    button = 'Prepare room check'
    reason = local?.postUpdate ? 'The check after the update found a problem.' : 'The room needs an identity check.'
  } else if (selected) {
    command = selected
    button = `Prepare ${selected}`
    reason = 'Chosen for this goal by the room selector.'
  } else if (old) reason = 'Last reading. Refresh in room details.'

  return { room, goal: goal?.id ?? '', place, title, words, sentence: goal?.sentence, command, button, reason }
}
