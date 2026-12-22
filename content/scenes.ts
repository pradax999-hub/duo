import type { PhotoId } from './photos'

/** Where the stage camera stands. x and y work like object-position (0 to 1), zoom like scale().
 *  lift keeps the bottom of the panel free for the title: 0.16 means the picture ends 16% early. */
export type Shot = { x: number; y: number; zoom: number; lift: number }
export type Scene = { photo: PhotoId; wide: Shot; tall: Shot }
export type Mode = 'home' | 'split' | 'full'

const s = (x = .5, y = .5, zoom = 1, lift = 0): Shot => ({ x, y, zoom, lift })
const dish = (photo: PhotoId, y = .62): Scene => ({ photo, wide: s(.5, .55), tall: s(.5, y) })

/** The window photograph is one picture with four camera positions, so moving between
 *  Home, Reservation and Contact is a camera move and not a cut. */
export const scenes = {
  window:           { photo: 'window', wide: s(.86, .5),            tall: s(.93, .5, 1, .17) },
  table:            { photo: 'window', wide: s(.90, .9, 1.22, .13), tall: s(.94, .95, 1.2, .12) },
  tableWide:        { photo: 'window', wide: s(1, 1, 1.14),         tall: s(.95, .5, 1, .33) },
  bridge:           { photo: 'window', wide: s(.24, .06, 1.16, .06), tall: s(.42, .1, 1.1, .06) },
  room:             { photo: 'room', wide: s(1, .5),                tall: s(1, .62, 1.05, .06) },
  roomWide:         { photo: 'room', wide: s(.5, .5, 1.02),         tall: s(.62, .5, 1, .20) },
  roomCeiling:      { photo: 'room', wide: s(.46, 0, 1.62),         tall: s(.46, 0, 1.18, .20) },
  roomGreen:        { photo: 'room', wide: s(1, .22, 1.55),         tall: s(1, .3, 1.12, .20) },
  roomColumns:      { photo: 'room', wide: s(0, .30, 1.62),         tall: s(.06, .3, 1.12, .20) },
  pass:             { photo: 'kitchen', wide: s(.5, .5),            tall: s(.52, .7) },
  passClose:        { photo: 'kitchen', wide: s(.55, .92, 1.7),     tall: s(.55, .92, 1.5) },
  'pike-perch':     dish('pike-perch', .58),
  'veal-tartare':   dish('veal-tartare', .56),
  'foie-gras':      dish('foie-gras', .58),
  'veal-schnitzel': dish('veal-schnitzel', .64),
  fondant:          dish('fondant', .62),
  kulajda:          dish('kulajda', .58),
} satisfies Record<string, Scene>

export type SceneId = keyof typeof scenes

export const routes: Record<string, { title: string[]; hidden?: string; mode: Mode; scene: SceneId }> = {
  '/':            { title: ['On the', 'Vltava'], hidden: 'Restaurant Mlýnec, Prague', mode: 'home', scene: 'window' },
  '/menu':        { title: ['Menu'], mode: 'split', scene: 'veal-tartare' },
  '/about':       { title: ['About'], mode: 'split', scene: 'room' },
  '/gallery':     { title: ['Gallery'], mode: 'split', scene: 'pass' },
  '/reservation': { title: ['Book', 'a table'], mode: 'split', scene: 'table' },
  '/contact':     { title: ['Find us'], mode: 'split', scene: 'bridge' },
}
export const notFoundRoute = { title: ['Not here'], mode: 'split' as Mode, scene: 'kulajda' as SceneId }
export const routeFor = (path: string) => routes[path.replace(/(.)\/+$/, '$1')] ?? notFoundRoute
