'use client'
import { useRef } from 'react'
import gsap from 'gsap'
import { useGsap } from '@/components/stage/sections'
import { reducedMotion } from '@/lib/env'
import type { PhotoId } from '@/content/photos'
import { Picture } from './Picture'

/** A picture that opens like a shutter, then drifts slower than the page. */
export function Drift({ id, sizes, className = '', amount = 9, alt }: { id: PhotoId; sizes: string; className?: string; amount?: number; alt?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useGsap(ref, () => {
    if (reducedMotion() || !ref.current) return
    const img = ref.current.querySelector('img')
    gsap.fromTo(img, { yPercent: -amount / 2 }, { yPercent: amount / 2, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    gsap.fromTo(ref.current, { clipPath: 'inset(18% 0% 18% 0% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.3, ease: 'expo.out', clearProps: 'clipPath', scrollTrigger: { trigger: ref.current, start: 'top 84%', once: true } })
  })
  return (
    <div ref={ref} className={`pic ${className}`}>
      <Picture id={id} sizes={sizes} alt={alt} style={{ height: `${100 + amount * 1.2}%`, marginTop: `-${amount * .6}%` }} />
    </div>
  )
}
