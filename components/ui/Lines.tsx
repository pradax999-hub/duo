'use client'
import { useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGsap } from '@/components/stage/sections'
import { reducedMotion } from '@/lib/env'

gsap.registerPlugin(SplitText)

/** A heading whose lines rise from behind their own baseline when it scrolls into view.
 *  Pinned headings do not scroll, so they wait for the window they belong to. */
export function Lines({ children, className = '', as: T = 'h2', id, by }: { children: ReactNode; className?: string; as?: 'h2' | 'h3' | 'p'; id?: string; by?: 'window' }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useGsap(ref, () => {
    if (reducedMotion() || !ref.current) return
    SplitText.create(ref.current, {
      type: 'lines', mask: 'lines', autoSplit: true, aria: T === 'p' ? 'none' : 'auto', linesClass: 'pt-[.08em] -mt-[.08em]',
      onSplit: (s) => gsap.from(s.lines, { yPercent: 108, duration: 1.15, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: by ? ref.current!.closest('.win') : ref.current, start: by ? 'top 64%' : 'top 94%', once: true } }),
    })
  })
  return <T ref={ref} id={id} className={className}>{children}</T>
}

/** A statement read at the pace of the scroll: each word comes up like a lamp being turned.
 *  Screen readers get one unbroken copy. */
export function Statement({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useGsap(ref, () => {
    if (reducedMotion() || !ref.current) return
    SplitText.create(ref.current, {
      type: 'words', autoSplit: true, aria: 'none',
      onSplit: (s) => gsap.fromTo(s.words, { opacity: .38 }, { opacity: 1, ease: 'none', stagger: .5, scrollTrigger: { trigger: ref.current, start: 'top 82%', end: 'bottom 48%', scrub: .6 } }),
    })
  })
  return (
    <>
      <p className="sr-only">{children}</p>
      <p ref={ref} aria-hidden className={`display ${className}`} style={{ textTransform: 'none' }}>{children}</p>
    </>
  )
}
