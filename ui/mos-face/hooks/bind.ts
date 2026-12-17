import type { EngineInterface } from 'claude-code'

import { roomsHome } from './paths'

// Which room is this session bound to? Phase 416 ruling R1: one room truth. The plugin writes the binding of
// each session to <rooms home>/.rooms/sessions/<session id>.json, and every surface reads it from there
// (lib/core/session-room-truth.cjs). The panel cannot load that module, so this file holds the same rule:
// the primary room of the binding file, its folder found by the registryRoomPath rule of
// lib/core/resolve-active-room.cjs, and the folder must exist. The session and active fields of the
// registry are never read: they name another session's room or none.

export type Binding = { room: string | null; how: string; dir: string | null }

// Byte for byte the NO_ROOM_WORDS of lib/core/session-room-truth.cjs (tests/test-416-panel-binding.cjs checks it).
export const NO_ROOM_WORDS = 'No room is bound to this session.'
export const BOUND_HOW = 'bound to this session'

// The sentinel of a session that chose to work with no room (session-binding.cjs NO_ROOM_SLUG).
const NO_ROOM_SLUG = '__no_room__'

const unbound = (): Binding => ({ room: null, how: NO_ROOM_WORDS, dir: null })

// isSafeSlug of session-binding.cjs: no '..' anywhere.
const safeSlug = (slug: unknown): slug is string => typeof slug === 'string' && slug !== '' && !slug.includes('..')

// A session id is a file name: no '..', no slash, no backslash.
const safeId = (id: unknown): id is string => safeSlug(id) && !/[\\/]/.test(id)

const DRIVE = /^[A-Za-z]:[\\/]/

// The engine gives no platform, so the rooms home decides: a home that starts with a drive letter is a
// native Windows process, where a drive path is the normal form. Elsewhere (Linux, macOS, WSL) a drive
// path is not a real path; it maps to its WSL form (the mount root /mnt, then the drive letter in lower
// case, then the rest), as windowsDrivePathToPosix in lib/core/platform.cjs does. Either way the folder
// must then list ($.fs.list), or the room is not found.
const MOUNT_ROOT = '/mnt'
const isWindowsHome = (home: string): boolean => DRIVE.test(home)
const slashes = (p: string): string => p.replace(/\\/g, '/').replace(/\/+/g, '/').replace(/\/$/, '')
const isAbsolute = (p: string, windows: boolean): boolean => p.startsWith('/') || (windows && (DRIVE.test(p) || p.startsWith('\\')))

function driveForm(dir: string, windows: boolean): string | null {
  if (!DRIVE.test(dir)) return dir
  if (windows) return slashes(dir)

  return `${MOUNT_ROOT}/${dir.charAt(0).toLowerCase()}/${slashes(dir.slice(3))}`.replace(/\/$/, '')
}

type Entry = { slug?: unknown; name?: unknown; abs_path?: unknown; path?: unknown }

// The registry entry of one room: the array form matches slug or name, the object form matches the key.
function entryOf(registry: unknown, slug: string): Entry | null {
  const rooms = (registry as { rooms?: unknown } | null)?.rooms
  if (Array.isArray(rooms)) return (rooms.find(r => r && ((r as Entry).slug === slug || (r as Entry).name === slug)) as Entry | undefined) ?? null
  if (rooms && typeof rooms === 'object') return ((rooms as Record<string, Entry>)[slug] as Entry | undefined) ?? null

  return null
}

// The folder of a room by the registryRoomPath rule: abs_path; else path (absolute as is, relative joined to
// the rooms home); else <rooms home>/<slug>. A drive path follows driveForm above.
export function roomFolder(home: string, slug: string, registry: unknown): string | null {
  const windows = isWindowsHome(home)
  const entry = entryOf(registry, slug)
  let dir: string
  if (entry && typeof entry.abs_path === 'string' && entry.abs_path !== '') dir = entry.abs_path
  else if (entry && typeof entry.path === 'string' && entry.path !== '') {
    dir = isAbsolute(entry.path, windows) ? entry.path : `${home}/${entry.path.replace(/^\.[\\/]/, '')}`
  } else dir = `${home}/${slug}`
  const local = driveForm(dir, windows)

  return local === null ? null : local.replace(/\/+$/, '')
}

export async function boundRoom($: EngineInterface): Promise<Binding> {
  try {
    const id = await $.session.id()
    if (!safeId(id)) return unbound()
    const home = await roomsHome($)
    if (home === '') return unbound()
    const binding = JSON.parse(String(await $.fs.read(`${home}/.rooms/sessions/${id}.json`))) as { primary?: unknown }
    const slug = binding?.primary
    if (!safeSlug(slug) || slug === NO_ROOM_SLUG) return unbound()
    // An unreadable registry falls back to the flat default, as the core reader does.
    const registry = await $.fs.read(`${home}/.rooms/registry.json`).then(text => JSON.parse(String(text)) as unknown, () => null)
    const dir = roomFolder(home, slug, registry)
    if (dir === null) return unbound()
    await $.fs.list(dir)

    return { room: slug, how: BOUND_HOW, dir }
  } catch {
    return unbound()
  }
}
