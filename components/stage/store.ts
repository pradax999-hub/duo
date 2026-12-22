import { useSyncExternalStore } from 'react'
import { routeFor, type Mode, type SceneId } from '@/content/scenes'

/** Small external store: any section can move the camera or swap the picture. */
export type StageState = {
  mode: Mode
  scene: SceneId
  /** 1 = the next picture rises, -1 = the current one drains away */
  dir: 1 | -1
  /** Skip the transition (used while the stage is hidden behind content) */
  cut: boolean
  /** The route title and social links are only shown on the opening view */
  opening: boolean
  covered: boolean
}

let state: StageState = { mode: 'home', scene: 'window', dir: 1, cut: true, opening: true, covered: false }
const listeners = new Set<() => void>()

export const stage = {
  get: () => state,
  set(next: Partial<StageState>) {
    const merged = { dir: 1 as const, cut: false, ...pick(state), ...next }
    if (same(merged, state)) return
    state = merged
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } },
}
const pick = ({ mode, scene, opening, covered }: StageState) => ({ mode, scene, opening, covered })
const same = (a: StageState, b: StageState) =>
  a.mode === b.mode && a.scene === b.scene && a.opening === b.opening && a.covered === b.covered

/** On the server and for the first paint the stage is derived from the URL. */
const cache = new Map<string, StageState>()
function initialFor(path: string): StageState {
  if (!cache.has(path)) {
    const r = routeFor(path)
    cache.set(path, { mode: r.mode, scene: r.scene, dir: 1, cut: true, opening: true, covered: false })
  }
  return cache.get(path)!
}
let booted = false
export function useStage(path: string): StageState {
  if (!booted && typeof window !== 'undefined') { state = initialFor(path); booted = true }
  return useSyncExternalStore(stage.subscribe, stage.get, () => initialFor(path))
}
