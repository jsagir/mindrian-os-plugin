import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import { ASSET_TEXT } from './face-fixture'
import { PANE, recordCalls } from './support'

const NOW = 1_800_000_000_000
const goal = 'model-finances'
const command = '/mos:diagnose'
const room = 'demo-room'
const goalFile = '/.mindrian/jtbd-state.json'
const moveFile = '/.mindrian/next-move/sess-1.json'
type Host = Parameters<TestBody>[0]
type Hooks = Parameters<TestBody>[1]

const mount = ($: Host, bodyRows = 40) => $.ui.mount({
  ...PANE, requestId: 'mos-focus', props: { ...PANE.props, scroll: { offset: 0, bodyRows } }, surface: 'terminal',
} as never)
const run = ($: Host, name: string) => $.command.run({ command: name, args: '' } as never)
async function view(ui: Awaited<ReturnType<typeof mount>>) {
  const words = (await ui.findAll({ type: 'Text' })).map(row => row.text).join('\n')
  const buttons = (await ui.findAll({ type: 'Button' })).map(row => row.text)
  return { words, buttons }
}

async function start($: Host, on: Hooks, opts: { bound?: boolean; goal?: string | null; plain?: boolean } = {}) {
  const current = { jtbd: 'find-problem', entered_at: new Date(NOW).toISOString(), manual_set: false }
  const goalId = opts.goal === undefined ? goal : opts.goal
  const files = {
    [goalFile]: JSON.stringify({ current, goal: goalId && { jtbd: goalId, parent_question: 'PRIVATE-GOAL-TEXT' } }),
    [moveFile]: JSON.stringify({ version: 2, session_id: 'sess-1', room, job_id: goal, command, source: 'selector', ts: NOW, next_move: 'diagnose' }),
    'asset-fa8504998f.json': ASSET_TEXT,
  }
  const opened: string[] = []
  const reads: string[] = []
  const { calls, clock } = recordCalls(on, { files, reads, opened, isBound: opts.bound !== false, env: opts.plain ? { NO_COLOR: '1' } : {} })
  const fills: string[] = []
  const submitted: string[] = []
  const draft = { text: '' }
  on('prompt.read', () => ({ value: { text: draft.text, cursor: draft.text.length } }))
  on('prompt.fill', (_, e) => {
    draft.text = String(e.text)
    fills.push(draft.text)
    return { isFilled: true }
  })
  on('prompt.submit', (_, e) => {
    submitted.push(e.text)
    return { text: e.text }
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true } as never)
  await clock.advance(200)
  return { calls, clock, reads, files, fills, submitted, opened, draft }
}

test('focus leads with the ratified goal, prepares its scoped selector and preserves a draft', async ($, on) => {
  const { calls, reads, fills, submitted, opened, draft } = await start($, on)
  const callCount = calls.length
  const readCount = reads.length
  await run($, 'mos-focus')
  const ui = await mount($)
  const { words, buttons } = await view(ui)
  expect(words).toContain('YOUR ROOM GOAL')
  expect(words).toContain('Hold the numbers')
  expect(words).toContain('When I need to know whether the money side')
  expect(words).not.toContain('PRIVATE-GOAL-TEXT')
  expect(words).not.toContain('find the problem')
  expect(buttons).toContain('Prepare ' + command)
  await ui.press({ key: 'prepare' } as never)
  expect(fills).toEqual([command])
  draft.text = 'Keep this unfinished thought.'
  await ui.press({ key: 'prepare' } as never)
  expect(draft.text).toBe('Keep this unfinished thought.')
  expect(fills).toEqual([command])
  await ui.press({ key: 'details' } as never)
  expect(opened.slice(-2)).toEqual(['mos-focus', 'mos-state'])
  expect(submitted).toEqual([])
  expect(calls.length).toBe(callCount)
  expect(reads.length).toBe(readCount)
  await ui.unmount()
})

test('an unbound session offers room selection even when the visible room has a goal', async ($, on) => {
  const { fills } = await start($, on, { bound: false })
  const ui = await mount($)
  const { words, buttons } = await view(ui)
  expect(words).toContain('No room bound')
  expect(words).not.toContain('Hold the numbers')
  expect(buttons).toContain('Choose a room')
  await ui.press({ key: 'prepare' } as never)
  expect(fills).toEqual(['/mos:rooms'])
  await ui.unmount()
})

test('a cue without a goal stays labelled as a guess and the selector cannot authorize a move', async ($, on) => {
  const { fills } = await start($, on, { goal: null })
  const ui = await mount($)
  const { words, buttons } = await view(ui)
  expect(words).toMatch(/guess/i)
  expect(words).toContain('find the problem')
  expect(buttons).toContain('Find next moves')
  await ui.press({ key: 'prepare' } as never)
  expect(fills).toEqual(['/mos:suggest-next'])
  await ui.unmount()
})

test('plain focus shows its purpose in words and respects the job visibility control', async ($, on) => {
  await start($, on, { plain: true })
  let ui = await mount($)
  const visible = await view(ui)
  expect(visible.words).not.toContain('▀')
  expect(visible.words).toContain('Hold the numbers')
  await ui.unmount()
  await run($, 'mos-job')
  ui = await mount($)
  const hidden = await view(ui)
  expect(hidden.words).toContain('/mos-job')
  expect(hidden.words).not.toContain('Hold the numbers')
  expect(hidden.buttons).not.toContain('Prepare ' + command)
  await ui.unmount()
})

test('line style and short focus keep the goal and its action available without a tile', async ($, on) => {
  await start($, on)
  let ui = await mount($, 8)
  const short = await view(ui)
  expect(short.words).not.toContain('▀')
  expect(short.words).toContain('Hold the numbers')
  expect(short.words).not.toContain('When I need to know whether the money side')
  expect(short.buttons).toContain('Prepare ' + command)
  await ui.unmount()

  await run($, 'mos-style')
  await run($, 'mos-style')
  ui = await mount($)
  const line = await view(ui)
  expect(line.words).not.toContain('▀')
  expect(line.words).toContain('Hold the numbers')
  expect(line.buttons).toContain('Prepare ' + command)
  await ui.unmount()
})
