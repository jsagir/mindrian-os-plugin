import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

import { wordsTexts } from '../hooks/advice'
import { NO_ROOM_WORDS, boundRoom } from '../hooks/bind'
import { PANE, RAW, SHIM, bindingFor, recordCalls, takeTurn, turnHooks } from './support'
import type { WorldOptions } from './support'

// Phase 380 plan 19 (D-03, D-04, D-08; gaps 9, 11, 12 and 13 of the first real terminal run).
//
// The words of the panel say only what is true:
//   W1 to W3   the chat text after /mos-advice makes no claim of delivery (gap 9)
//   W4         the load notice is one short line (gap 12)
//   W5 to W8c the ROOM row reads only the room bound to this session (gap 11; Phase 416 R1)
//   P1 to P12  the six folder cases of Phase 416 design 4.5, the unbound cases and the drive paths
//   W9 to W14  NOW does not fail a Theo that was never checked (gap 13)
// Only canary data. Every tool, http and process call is answered from memory by world().

const START = { cwd: '/', surface: 'terminal', isInteractive: true } as never
const SAID = 'the bug keeps happening and the symptom returns after each release.'
const NOT_ALLOWED = 'Theo was not asked: the call was not allowed'
const CLAIMS_DELIVERY = /\b(are|is|were) sent\b/

const json = (value: unknown): string => JSON.stringify(value)
const INSTALL = json({ active_version: '2.0.0-beta.74', installed_plugins_version: '2.0.0-beta.74' })
const PREWARM = json({ ok: true, at: '2026-10-20T00:00:00Z', origin_host: 'theo.example.test' })
// The clock of world() in tests/support.ts; the health files carry a fresh stamp (quick 261118-o1d).
const WORLD_NOW = 1_800_000_000_000
const HEALTH_OK = json({ status: 'ok', at: new Date(WORLD_NOW).toISOString() })
const HEALTH_ERROR = json({ status: 'error', at: new Date(WORLD_NOW).toISOString() })
// The status line's own files without any Theo host record (the fixture home of plan 10 is like this).
const NO_THEO_RECORD: Record<string, string> = { '/.mindrian/install-state.json': INSTALL }

const at = (columns: number, rows = 80) =>
  ({ ...PANE, props: { ...PANE.props, bodyColumns: columns, scroll: { offset: 0, bodyRows: rows } }, surface: 'terminal' }) as never

type Mounted = Awaited<ReturnType<Parameters<TestBody>[0]['ui']['mount']>>
const textsOf = async (ui: Mounted): Promise<string[]> =>
  (await ui.findAll({ type: 'Text' })).map(one => one.text).filter(text => text.trim() !== '')

// The row of one label: a Text that starts with the label, after the heading marker.
const rowOf = (texts: string[], label: string): string | undefined => texts.find(text => new RegExp(`^[▌|]?\\s*${label}\\b`).test(text))

type Opened = { ui: Mounted; statuses: (string | undefined)[]; texts: string[] }

// Start a session in a world that serves these files, wait, and mount the pane at 56 columns.
async function open($: Parameters<TestBody>[0], on: Parameters<TestBody>[1], options: WorldOptions, wait = 200): Promise<Opened> {
  const statuses: (string | undefined)[] = []
  const { clock } = recordCalls(on, { ...options, statuses })
  await $.session.start(START)
  await clock.advance(wait)
  const ui = await $.ui.mount(at(56))

  return { ui, statuses, texts: await textsOf(ui) }
}

// ---- W1 to W3 (gap 9) -----------------------------------------------------------------------------

test('W1 the advice text with the excerpt on claims no delivery and says what goes only if Theo is reached', () => {
  const text = wordsTexts(true).advice

  expect(text.startsWith('Asking Theo.')).toBe(true)
  expect(CLAIMS_DELIVERY.test(text)).toBe(false)
  expect(text).toContain('If Theo is reached')
  expect(text).toContain('framework name')
  expect(text).toContain('problem type')
  expect(text).toContain('excerpt')
  expect(text).toContain('The panel says what went, or that nothing did.')
  expect(text).toContain('Run /mos-words to stop the excerpt.')
})

test('W2 the advice text with the excerpt off claims no delivery and names only the framework name and the problem type', () => {
  const text = wordsTexts(false).advice

  expect(text.startsWith('Asking Theo.')).toBe(true)
  expect(CLAIMS_DELIVERY.test(text)).toBe(false)
  expect(text).toContain('If Theo is reached')
  expect(text).toContain('framework name')
  expect(text).toContain('problem type')
  expect(text.includes('excerpt')).toBe(false)
  expect(text).toContain('The panel says what went, or that nothing did.')
})

test('W3 /mos-advice with the shim tool missing and the raw call refused says nothing was sent, and the panel line still says the call was not allowed', async ($, on) => {
  const tool = (e: { tool: string }): unknown => {
    if (e.tool === SHIM) return { result: {}, isError: true, text: `No such tool available: ${SHIM}` }
    if (e.tool === RAW) return { deny: 'blocked in this test' }
    return undefined
  }
  const setup = recordCalls(on, { slug: 'pelican-venture', tool })
  turnHooks(on)
  await $.session.start(START)
  await takeTurn($, setup.clock, 't1', SAID, 'ok')
  const said = ((await $.command.run({ command: 'mos-advice', args: '' } as never)) as { text: string }).text
  await setup.clock.advance(1000)
  const ui = await $.ui.mount(at(56, 40))
  const texts = await textsOf(ui)

  expect(CLAIMS_DELIVERY.test(said)).toBe(false)
  expect(said.startsWith('Asking Theo.')).toBe(true)
  expect(texts.filter(text => text === NOT_ALLOWED)).toHaveLength(1)
  expect(texts.filter(text => /Theo was sent:/.test(text))).toEqual([])
  await ui.unmount()
})

// ---- W4 (gap 12) ----------------------------------------------------------------------------------

test('W4 the load notice at session start is one line of at most 40 characters and names /mos-focus', async ($, on) => {
  const toasts: string[] = []
  const { clock } = recordCalls(on, { toasts })
  await $.session.start(START)
  await clock.advance(200)

  expect(toasts).toHaveLength(1)
  expect(toasts[0]?.length ?? 99).toBeLessThanOrEqual(40)
  expect(toasts[0]).toContain('/mos-focus')
  expect(toasts[0]?.includes('\n')).toBe(false)
})

// ---- W5 to W8 (gap 11) ----------------------------------------------------------------------------

test('W5 a session the tools call not bound shows no room read, and WRITES TO says nothing is bound (Phase 416 R1)', async ($, on) => {
  const { ui, texts } = await open($, on, { files: NO_THEO_RECORD, isBound: false })

  expect(rowOf(texts, 'ROOM')).toMatch(/^ROOM\s+not read$/)
  expect(texts.some(text => text.includes('demo-room'))).toBe(false)
  expect(rowOf(texts, 'WRITES TO')).toContain('nothing - this session is not bound')
  await ui.unmount()
})

test('W6 a bound session keeps the ROOM row as it was, with no qualifier', async ($, on) => {
  const { ui, texts } = await open($, on, { files: NO_THEO_RECORD, isBound: true })

  expect(rowOf(texts, 'ROOM')).toMatch(/^ROOM\s+demo-room, Design stage$/)
  expect(rowOf(texts, 'WRITES TO')).toContain('demo-room')
  await ui.unmount()
})

test('W7 on the files path registry.sessions and registry.active are ignored: the session file names the room (Phase 416 R1)', async ($, on) => {
  const registry = json({
    active: 'other-room',
    active_session: 'sess-1',
    sessions: { 'sess-1': { room: 'other-room' } },
    root: '~/MindrianRooms',
    rooms: { 'demo-room': { path: 'demo-room' }, 'other-room': { path: 'other-room' } },
  })
  const { ui, texts } = await open($, on, { files: { ...NO_THEO_RECORD, 'registry.json': registry, '/.rooms/sessions/sess-1.json': bindingFor('demo-room') }, mcp: false })

  expect(rowOf(texts, 'ROOM')).toMatch(/^ROOM\s+demo-room, Design stage$/)
  expect(rowOf(texts, 'WRITES TO')).toContain('demo-room')
  expect(texts.some(text => text.includes('other-room'))).toBe(false)
  await ui.unmount()
})

test('W8 on the files path a session with no binding file reads no room, even when the registry names an active room', async ($, on) => {
  const without = await open($, on, { files: NO_THEO_RECORD, mcp: false, isBound: false })

  expect(rowOf(without.texts, 'ROOM')).toMatch(/^ROOM\s+not read$/)
  expect(rowOf(without.texts, 'WRITES TO')).toContain('nothing - this session is not bound')
  await without.ui.unmount()
})

test('W8b on the files path a binding file for this session leaves the ROOM row without a qualifier', async ($, on) => {
  const withRecord = await open($, on, { files: NO_THEO_RECORD, mcp: false, isBound: true })

  expect(rowOf(withRecord.texts, 'ROOM')).toMatch(/^ROOM\s+demo-room, Design stage$/)
  await withRecord.ui.unmount()
})

test('W8c the owner screenshot: a bound session with no registry session record does not say No room bound (Phase 416 R1)', async ($, on) => {
  const registry = json({ root: '~/MindrianRooms', rooms: { 'demo-room': { path: 'demo-room' } } })
  const { ui, texts } = await open($, on, { files: { ...NO_THEO_RECORD, 'registry.json': registry, '/.rooms/sessions/sess-1.json': bindingFor('demo-room') }, mcp: false })

  expect(rowOf(texts, 'WRITES TO')).toContain('demo-room')
  expect(texts.some(text => text.includes('No room bound'))).toBe(false)
  expect(texts.some(text => text.includes('Choose the room for this session'))).toBe(false)
  await ui.unmount()
})

// ---- P1 to P6: the six folder cases of design 4.5 (Phase 416 lane L2) -------------------------------------
// The same table is in tests/test-416-panel-binding.cjs, which runs it through the core registryRoomPath too.

const HOME = '/home/t/MindrianRooms'
const FOLDER_CASES: { id: string; slug: string; entry: Record<string, string> | null; folder: string | null; found: string | null }[] = [
  { id: 'P1 abs_path', slug: 'p1-abs', entry: { slug: 'p1-abs', abs_path: `${HOME}/elsewhere/p1-abs` }, folder: 'elsewhere/p1-abs', found: `${HOME}/elsewhere/p1-abs` },
  { id: 'P2 relative path', slug: 'p2-rel', entry: { name: 'p2-rel', path: 'nest/p2-rel' }, folder: 'nest/p2-rel', found: `${HOME}/nest/p2-rel` },
  { id: 'P3 absolute path field', slug: 'p3-absp', entry: { slug: 'p3-absp', path: `${HOME}/abs/p3-absp` }, folder: 'abs/p3-absp', found: `${HOME}/abs/p3-absp` },
  { id: 'P4 no entry', slug: 'p4-none', entry: null, folder: 'p4-none', found: `${HOME}/p4-none` },
  { id: 'P5 drive path', slug: 'p5-drive', entry: { slug: 'p5-drive', abs_path: 'Z:\\no-such-416\\p5-drive' }, folder: 'p5-drive', found: null },
  { id: 'P6 folder missing', slug: 'p6-gone', entry: { slug: 'p6-gone', path: 'p6-gone' }, folder: null, found: null },
]

// An engine with only the calls boundRoom makes: a session id, the rooms home, file reads and folder lists.
const engineFor = (id: string, files: Record<string, string>, dirs: string[], home = HOME) =>
  ({
    session: { id: async () => id },
    env: { get: async (name: string) => (name === 'MINDRIAN_ROOMS_HOME' ? home : undefined) },
    fs: {
      read: async (path: string) => {
        if (path in files) return files[path]
        throw new Error('missing')
      },
      list: async (path: string) => {
        if (dirs.includes(path)) return []
        throw new Error('missing')
      },
    },
  }) as never

const REGISTRY_416 = json({
  root: '~/MindrianRooms',
  active: 'p4-none',
  active_session: 'sess-1',
  sessions: { 'sess-1': { room: 'p4-none' } },
  rooms: FOLDER_CASES.map(c => c.entry).filter(Boolean),
})
const DIRS_416 = FOLDER_CASES.filter(c => c.folder !== null).map(c => `${HOME}/${c.folder}`)

// One test( per declaration: tests/test-380-engine-tests.cjs compares the pass count with the declarations.
test('P1 to P6: the panel reader finds the folder the core reader finds, case by case', async () => {
  for (const c of FOLDER_CASES) {
    const files = { [`${HOME}/.rooms/registry.json`]: REGISTRY_416, [`${HOME}/.rooms/sessions/sess-1.json`]: bindingFor(c.slug) }
    const got = await boundRoom(engineFor('sess-1', files, DIRS_416))

    expect({ id: c.id, ...got }).toEqual({
      id: c.id,
      dir: c.found,
      room: c.found === null ? null : c.slug,
      how: c.found === null ? NO_ROOM_WORDS : 'bound to this session',
    })
  }
})

// ---- P8 to P12: drive paths (Phase 416 L2, Windows). The engine gives no platform, so a rooms home with a
// drive letter means native Windows, where a drive path is the normal form. Elsewhere a drive path maps to its
// WSL form /mnt/<drive>/..., as windowsDrivePathToPosix of lib/core/platform.cjs does. The folder must list.

test('P8 on Linux or WSL a drive path maps to /mnt/<drive>/... and is found when that folder lists', async () => {
  const registry = json({ rooms: [{ slug: 'p8-wsl', abs_path: 'D:\\rooms\\p8-wsl' }] })
  const files = { [`${HOME}/.rooms/registry.json`]: registry, [`${HOME}/.rooms/sessions/sess-1.json`]: bindingFor('p8-wsl') }
  const got = await boundRoom(engineFor('sess-1', files, ['/mnt/d/rooms/p8-wsl']))
  expect(got).toEqual({ room: 'p8-wsl', how: 'bound to this session', dir: '/mnt/d/rooms/p8-wsl' })
  const missing = await boundRoom(engineFor('sess-1', files, ['D:/rooms/p8-wsl']))
  expect(missing.room).toBe(null)
})

const WIN = 'C:/Users/t/MindrianRooms'
const WIN_CASES: { id: string; slug: string; entry: Record<string, string> | null; found: string | null }[] = [
  { id: 'P9 Windows abs_path with a drive letter', slug: 'p9-win', entry: { slug: 'p9-win', abs_path: 'C:\\rooms\\p9-win' }, found: 'C:/rooms/p9-win' },
  { id: 'P10 Windows relative path with backslashes', slug: 'p10-rel', entry: { slug: 'p10-rel', path: 'nest\\p10-rel' }, found: `${WIN}/nest/p10-rel` },
  { id: 'P11 Windows absolute path field on another drive', slug: 'p11-abs', entry: { slug: 'p11-abs', path: 'E:\\work\\p11-abs' }, found: 'E:/work/p11-abs' },
  { id: 'P12 Windows no entry', slug: 'p12-none', entry: null, found: `${WIN}/p12-none` },
]

test('the panel on native Windows accepts the drive path, case by case', async () => {
  for (const c of WIN_CASES) {
    const registry = json({ rooms: WIN_CASES.map(one => one.entry).filter(Boolean) })
    const files = { [`${WIN}/.rooms/registry.json`]: registry, [`${WIN}/.rooms/sessions/sess-1.json`]: bindingFor(c.slug) }
    const dirs = WIN_CASES.map(one => one.found ?? '')
    const got = await boundRoom(engineFor('sess-1', files, dirs, WIN))
    expect({ id: c.id, ...got }).toEqual({ id: c.id, room: c.slug, how: 'bound to this session', dir: c.found })
    const gone = await boundRoom(engineFor('sess-1', files, [], WIN))
    expect(gone.room).toBe(null)
  }
})

test('P7 no binding file, __no_room__ and an unsafe session id read no room, and the registry session fields never bind', async () => {
  const registryOnly = { [`${HOME}/.rooms/registry.json`]: REGISTRY_416 }
  const none = await boundRoom(engineFor('sess-1', registryOnly, DIRS_416))
  expect(none).toEqual({ room: null, how: NO_ROOM_WORDS, dir: null })
  const chose = await boundRoom(engineFor('sess-1', { ...registryOnly, [`${HOME}/.rooms/sessions/sess-1.json`]: bindingFor('__no_room__') }, DIRS_416))
  expect(chose.room).toBe(null)
  for (const bad of ['../x', 'a/b', 'a\\b']) expect((await boundRoom(engineFor(bad, registryOnly, DIRS_416))).how).toBe(NO_ROOM_WORDS)
  expect(NO_ROOM_WORDS).toBe('No room is bound to this session.')
})

// ---- W9 to W14 (gap 13) ---------------------------------------------------------------------------

test('W9 with no Theo host recorded and a local health file that says ok, NOW does not say Theo is not answering and the THEO row says on', async ($, on) => {
  const { ui, texts } = await open($, on, { files: { ...NO_THEO_RECORD, '/.mindrian/bridge/brain-health.json': HEALTH_OK } })

  expect(rowOf(texts, 'NOW')).not.toMatch(/not answering/)
  expect(rowOf(texts, 'THEO')).toMatch(/^THEO\s+on$/)
  await ui.unmount()
})

test('W10 with the Theo host recorded and the health check answering 503, NOW says Theo is not answering', async ($, on) => {
  const { ui, texts } = await open($, on, {
    files: { ...NO_THEO_RECORD, '/.mindrian/brain-prewarm.json': PREWARM, '/.mindrian/bridge/brain-health.json': HEALTH_OK },
    httpStatus: 503,
  })

  expect(rowOf(texts, 'NOW')).toContain('Theo is not answering its health check')
  await ui.unmount()
})

test('W11 with the local health file saying error and no host recorded, NOW says Theo is not answering and the THEO row says off', async ($, on) => {
  const { ui, texts } = await open($, on, { files: { ...NO_THEO_RECORD, '/.mindrian/bridge/brain-health.json': HEALTH_ERROR } })

  expect(rowOf(texts, 'NOW')).toContain('Theo is not answering its health check')
  expect(rowOf(texts, 'THEO')).toMatch(/^THEO\s+off$/)
  await ui.unmount()
})

test('W12 with the host recorded, the check cut off and no local health file, NOW says Theo is not answering', async ($, on) => {
  const { ui, texts } = await open(
    $,
    on,
    { files: { ...NO_THEO_RECORD, '/.mindrian/brain-prewarm.json': PREWARM }, httpStatus: 'hang' },
    20000,
  )

  expect(rowOf(texts, 'NOW')).toContain('Theo is not answering its health check')
  await ui.unmount()
})

test('W13 with no host recorded and no local health file, the THEO row says not read and NOW does not mention Theo', async ($, on) => {
  const { ui, texts } = await open($, on, { files: NO_THEO_RECORD })

  expect(rowOf(texts, 'THEO')).toMatch(/^THEO\s+not read$/)
  expect(rowOf(texts, 'NOW')).not.toMatch(/Theo/)
  await ui.unmount()
})

test('W14 the pinned status line follows NOW: with no host recorded and a health file that says ok it holds no words about Theo not answering', async ($, on) => {
  const { ui, statuses } = await open($, on, { files: { ...NO_THEO_RECORD, '/.mindrian/bridge/brain-health.json': HEALTH_OK } })

  const last = String(statuses.at(-1) ?? '')
  expect(last).not.toMatch(/not answering/)
  await ui.unmount()
})

// The same root cause shows in two more places (found while fixing gap 13, Rule 1): the light row and the
// plain text of /mos-text. A Theo that was not checked is not a Theo that is down.

const buttonsOf = async (ui: Mounted): Promise<string[]> =>
  (await ui.findAll({ type: 'Button' })).map(one => one.text).filter(text => text.trim() !== '')

test('W15 with no host recorded the Theo light says it is not known, and with the local health file saying ok it says ok; a failed check still says down', async ($, on) => {
  const unknown = await open($, on, { files: NO_THEO_RECORD })
  const lightsUnknown = (await buttonsOf(unknown.ui)).filter(text => /Theo (\?|ok|down)/.test(text))
  await unknown.ui.unmount()

  expect(lightsUnknown).toHaveLength(1)
  expect(lightsUnknown[0]).toContain('Theo ?')
})

test('W15b the Theo light says ok when no host is recorded and the local health file says ok', async ($, on) => {
  const known = await open($, on, { files: { ...NO_THEO_RECORD, '/.mindrian/bridge/brain-health.json': HEALTH_OK } })
  const lights = (await buttonsOf(known.ui)).filter(text => /Theo (\?|ok|down)/.test(text))
  await known.ui.unmount()

  expect(lights).toHaveLength(1)
  expect(lights[0]).toContain('Theo ok')
})

test('W15c the Theo light still says down when the host is recorded and the check is refused', async ($, on) => {
  const down = await open($, on, { files: { ...NO_THEO_RECORD, '/.mindrian/brain-prewarm.json': PREWARM }, httpStatus: 503 })
  const lights = (await buttonsOf(down.ui)).filter(text => /Theo (\?|ok|down)/.test(text))
  await down.ui.unmount()

  expect(lights).toHaveLength(1)
  expect(lights[0]).toContain('Theo down')
})

test('W16 the plain text of /mos-text says Theo was not checked when no host is recorded, and never "unknown - no answer"', async ($, on) => {
  const { clock } = recordCalls(on, { files: NO_THEO_RECORD })
  await $.session.start(START)
  await clock.advance(200)
  const text = ((await $.command.run({ command: 'mos-text', args: '' } as never)) as { text: string }).text

  expect(text).toContain('THEO: health not checked')
  expect(text.includes('unknown - no answer')).toBe(false)
})

// ---- Quick 261118-o1d: an old or unstamped health file does not pin Theo off --------------------------------------
// (named W17 and W18 because W16 above is the /mos-text test)

test('W17 with the host recorded, the health check answering 200 and an error health file 16 minutes old, the THEO row says on and NOW does not say not answering', async ($, on) => {
  const old = json({ status: 'error', at: new Date(WORLD_NOW - 16 * 60 * 1000).toISOString() })
  const { ui, texts } = await open($, on, {
    files: { ...NO_THEO_RECORD, '/.mindrian/brain-prewarm.json': PREWARM, '/.mindrian/bridge/brain-health.json': old },
    httpStatus: 200,
  })

  expect(rowOf(texts, 'THEO')).toMatch(/^THEO\s+on$/)
  expect(rowOf(texts, 'NOW')).not.toMatch(/not answering/)
  await ui.unmount()
})

test('W18 with no host recorded and an error health file with no stamp, the THEO row says not read', async ($, on) => {
  const { ui, texts } = await open($, on, { files: { ...NO_THEO_RECORD, '/.mindrian/bridge/brain-health.json': json({ status: 'error' }) } })

  expect(rowOf(texts, 'THEO')).toMatch(/^THEO\s+not read$/)
  await ui.unmount()
})
