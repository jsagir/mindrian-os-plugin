import { roomsHome } from './paths';
// Byte for byte the NO_ROOM_WORDS of lib/core/session-room-truth.cjs (tests/test-416-panel-binding.cjs checks it).
export const NO_ROOM_WORDS = 'No room is bound to this session.';
export const BOUND_HOW = 'bound to this session';
// The sentinel of a session that chose to work with no room (session-binding.cjs NO_ROOM_SLUG).
const NO_ROOM_SLUG = '__no_room__';
const unbound = () => ({ room: null, how: NO_ROOM_WORDS, dir: null });
// isSafeSlug of session-binding.cjs: no '..' anywhere.
const safeSlug = (slug) => typeof slug === 'string' && slug !== '' && !slug.includes('..');
// A session id is a file name: no '..', no slash, no backslash.
const safeId = (id) => safeSlug(id) && !/[\\/]/.test(id);
const DRIVE = /^[A-Za-z]:[\\/]/;
// The engine gives no platform, so the rooms home decides: a home that starts with a drive letter is a
// native Windows process, where a drive path is the normal form. Elsewhere (Linux, macOS, WSL) a drive
// path is not a real path; it maps to its WSL form (the mount root /mnt, then the drive letter in lower
// case, then the rest), as windowsDrivePathToPosix in lib/core/platform.cjs does. Either way the folder
// must then list ($.fs.list), or the room is not found.
const MOUNT_ROOT = '/mnt';
const isWindowsHome = (home) => DRIVE.test(home);
const slashes = (p) => p.replace(/\\/g, '/').replace(/\/+/g, '/').replace(/\/$/, '');
const isAbsolute = (p, windows) => p.startsWith('/') || (windows && (DRIVE.test(p) || p.startsWith('\\')));
function driveForm(dir, windows) {
    if (!DRIVE.test(dir))
        return dir;
    if (windows)
        return slashes(dir);
    return `${MOUNT_ROOT}/${dir.charAt(0).toLowerCase()}/${slashes(dir.slice(3))}`.replace(/\/$/, '');
}
// The registry entry of one room: the array form matches slug or name, the object form matches the key.
function entryOf(registry, slug) {
    const rooms = registry?.rooms;
    if (Array.isArray(rooms))
        return rooms.find(r => r && (r.slug === slug || r.name === slug)) ?? null;
    if (rooms && typeof rooms === 'object')
        return rooms[slug] ?? null;
    return null;
}
// The folder of a room by the registryRoomPath rule: abs_path; else path (absolute as is, relative joined to
// the rooms home); else <rooms home>/<slug>. A drive path follows driveForm above.
export function roomFolder(home, slug, registry) {
    const windows = isWindowsHome(home);
    const entry = entryOf(registry, slug);
    let dir;
    if (entry && typeof entry.abs_path === 'string' && entry.abs_path !== '')
        dir = entry.abs_path;
    else if (entry && typeof entry.path === 'string' && entry.path !== '') {
        dir = isAbsolute(entry.path, windows) ? entry.path : `${home}/${entry.path.replace(/^\.[\\/]/, '')}`;
    }
    else
        dir = `${home}/${slug}`;
    const local = driveForm(dir, windows);
    return local === null ? null : local.replace(/\/+$/, '');
}
export async function boundRoom($) {
    try {
        const id = await $.session.id();
        if (!safeId(id))
            return unbound();
        const home = await roomsHome($);
        if (home === '')
            return unbound();
        const binding = JSON.parse(String(await $.fs.read(`${home}/.rooms/sessions/${id}.json`)));
        const slug = binding?.primary;
        if (!safeSlug(slug) || slug === NO_ROOM_SLUG)
            return unbound();
        // An unreadable registry falls back to the flat default, as the core reader does.
        const registry = await $.fs.read(`${home}/.rooms/registry.json`).then(text => JSON.parse(String(text)), () => null);
        const dir = roomFolder(home, slug, registry);
        if (dir === null)
            return unbound();
        await $.fs.list(dir);
        return { room: slug, how: BOUND_HOW, dir };
    }
    catch {
        return unbound();
    }
}
