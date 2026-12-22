'use client'
import { useEffect, useLayoutEffect, useRef, type FocusEvent, type ReactNode, type RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Mode, SceneId } from '@/content/scenes'
import { isDesk } from '@/lib/env'
import { stage } from './store'

gsap.registerPlugin(ScrollTrigger)
export const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Runs GSAP work scoped to an element and cleans it up. */
export function useGsap(scope: RefObject<HTMLElement | null>, work: () => void, deps: unknown[] = []) {
  useIso(() => { const ctx = gsap.context(work, scope.current ?? undefined); return () => ctx.revert() }, deps)
}

/** Opaque content that slides over the stage. While it fills the screen the canvas rests.
 *  "beside" is for inner pages: on desktop that content stands next to the picture and never hides it. */
export function Cover({ children, edge, beside = false, className = '', id }: { children: ReactNode; edge?: 'home' | 'split' | 'full'; beside?: boolean; className?: string; id?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useGsap(ref, () => {
    gsap.matchMedia().add(beside ? '(max-width: 1099.98px)' : 'all', () => {
      ScrollTrigger.create({ trigger: ref.current, start: 'top top', end: 'bottom bottom', onToggle: (t) => stage.set({ covered: t.isActive }) })
      return () => stage.set({ covered: false })
    })
  })
  return <div ref={ref} id={id} className={`cover ${beside ? 'split' : ''} ${className}`} data-edge={edge}>{children}</div>
}

/** A gap in the page through which the stage is seen. The shot is set while still hidden.
 *  Children with the class "pane" are pinned to the picture, so covers reveal and hide both together. */
export function Window({ children, mode, scene, small, opening = false, last, className = '', id, label }: {
  children: ReactNode; mode: Mode; scene: SceneId; small?: SceneId; last?: SceneId; opening?: boolean; className?: string; id?: string; label?: string
}) {
  const ref = useRef<HTMLElement>(null)
  useGsap(ref, () => {
    const show = (s: SceneId) => stage.set({ mode, scene: s, opening, cut: true, covered: false })
    const first = () => (small && !isDesk() ? small : scene)
    ScrollTrigger.create({
      trigger: ref.current, start: 'top bottom', end: 'bottom top',
      onToggle: (t) => ref.current?.toggleAttribute('data-live', t.isActive),
      onEnter: () => { if (!opening) show(first()) }, onEnterBack: () => show(last ?? first()),
    })
  })
  // Pinned links do not scroll into view by themselves when reached with the keyboard
  const reach = (e: FocusEvent<HTMLElement>) => {
    if (e.target.closest('.pane') && !ref.current?.hasAttribute('data-live')) ref.current?.scrollIntoView()
  }
  return <section ref={ref} id={id} aria-label={label} className={`win ${className}`} onFocus={reach}>{children}</section>
}
