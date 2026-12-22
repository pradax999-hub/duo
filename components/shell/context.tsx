'use client'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import type Lenis from 'lenis'
import { routeFor } from '@/content/scenes'
import { stage } from '@/components/stage/store'
import { reducedMotion } from '@/lib/env'

type Site = { go: (href: string) => void; leaving: boolean; menu: boolean; setMenu: (on: boolean) => void }
const Ctx = createContext<Site>({ go: () => {}, leaving: false, menu: false, setMenu: () => {} })
export const useSite = () => useContext(Ctx)

/** Shared handle so any component can stop, start or move the smooth scroll. */
export const scroller: { lenis: Lenis | null } = { lenis: null }
const isoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect
const clean = (p: string) => p.replace(/(.)\/+$/, '$1')

export function SiteProvider({ children }: { children: ReactNode }) {
  const router = useRouter(), path = usePathname()
  const [leaving, setLeaving] = useState(false)
  const [menu, setMenuState] = useState(false)
  const timer = useRef(0)

  const setMenu = useCallback((on: boolean) => {
    setMenuState(on)
    if (on) scroller.lenis?.stop(); else scroller.lenis?.start()
    document.documentElement.style.overflow = on ? 'clip' : ''
  }, [])

  /** Leave: panels fade, the title lifts, and the stage already starts moving to the next shot. */
  const go = useCallback((href: string) => {
    const [to, hash] = href.split('#')
    setMenu(false)
    if (clean(to || path) === clean(path)) {
      if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })
      else if (scroller.lenis) scroller.lenis.scrollTo(0, { duration: 1.4 })
      else window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
      return
    }
    const r = routeFor(to)
    setLeaving(true)
    if (!stage.get().covered) stage.set({ mode: r.mode, scene: r.scene, opening: true })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => router.push(href), reducedMotion() ? 0 : 300)
  }, [path, router, setMenu])

  isoLayout(() => {
    const r = routeFor(path)
    stage.set({ mode: r.mode, scene: r.scene, opening: true, covered: false })
    setLeaving(false)
    // Start at the top, unless the address points at a section of this page
    const target = location.hash && document.getElementById(location.hash.slice(1))
    if (!target) { scroller.lenis?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0) }
  }, [path])

  // A failed or cancelled navigation must never leave the page blank
  useEffect(() => { if (!leaving) return; const t = setTimeout(() => setLeaving(false), 4000); return () => clearTimeout(t) }, [leaving])

  return <Ctx.Provider value={useMemo(() => ({ go, leaving, menu, setMenu }), [go, leaving, menu, setMenu])}>{children}</Ctx.Provider>
}
