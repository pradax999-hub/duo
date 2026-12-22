'use client'
import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { PhotoId } from '@/content/photos'
import { photos } from '@/content/photos'
import type { SceneId } from '@/content/scenes'
import { stage } from '@/components/stage/store'
import { Picture } from '@/components/ui/Picture'
import { vars } from '@/components/ui/bits'

const shots: { thumb: PhotoId; scene: SceneId; title: string; wide?: boolean; at?: string }[] = [
  { thumb: 'kitchen', scene: 'pass', title: 'At the pass', wide: true, at: '50% 84%' },
  { thumb: 'pour', scene: 'passClose', title: 'Jus, last second' },
  { thumb: 'greenwall', scene: 'roomGreen', title: 'The green wall' },
  { thumb: 'arch', scene: 'bridge', title: 'The bridge from the window', wide: true },
  { thumb: 'candle', scene: 'table', title: 'A table at dusk' },
  { thumb: 'veal-tartare', scene: 'veal-tartare', title: 'Smoked veal tartare' },
  { thumb: 'columns', scene: 'roomColumns', title: 'Columns like trees' },
  { thumb: 'foie-gras', scene: 'foie-gras', title: 'Roasted foie gras' },
  { thumb: 'pike-perch', scene: 'pike-perch', title: 'Butter-poached pike perch' },
  { thumb: 'veal-schnitzel', scene: 'veal-schnitzel', title: 'Veal à la schnitzel' },
  { thumb: 'fondant', scene: 'fondant', title: 'Chocolate fondant' },
  { thumb: 'kulajda', scene: 'kulajda', title: 'Kulajda' },
]

/** The stage is the viewer; the grid is the contact sheet. Arrow keys work too. */
export function GalleryPage() {
  const [at, setAt] = useState(0)
  const open = useCallback((i: number, dir: 1 | -1) => {
    const n = (i + shots.length) % shots.length
    setAt(n); stage.set({ scene: shots[n].scene, dir, opening: false })
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (document.querySelector('[role=dialog]')) return
      if (e.key === 'ArrowRight') open(at + 1, 1)
      if (e.key === 'ArrowLeft') open(at - 1, -1)
    }
    addEventListener('keydown', key); return () => removeEventListener('keydown', key)
  }, [at, open])

  return (
    <div className="split gallery">
      <div className="gallery-cap rise" style={vars({ '--i': 0 })}>
        <p aria-live="polite"><strong className="display">{shots[at].title}</strong></p>
        <div className="flex gap-2">
          <button type="button" className="round" aria-label="Previous picture" onClick={() => open(at - 1, -1)}><ChevronLeft size={18} strokeWidth={1.25} /></button>
          <button type="button" className="round" aria-label="Next picture" onClick={() => open(at + 1, 1)}><ChevronRight size={18} strokeWidth={1.25} /></button>
        </div>
      </div>
      <ul className="gallery-grid">
        {shots.map((s, i) => (
          <li key={s.scene} data-wide={s.wide || undefined} className="rise" style={vars({ '--i': 1 + i * .6 })}>
            <button type="button" className="pic card" aria-pressed={i === at} aria-label={`${s.title}: ${photos[s.thumb].alt}`} onClick={() => open(i, i >= at ? 1 : -1)}>
              <Picture id={s.thumb} className="zoom" alt="" style={{ objectPosition: s.at }} sizes={s.wide ? '(min-width: 1100px) 46vw, (min-width: 810px) 32vw, 48vw' : '(min-width: 1100px) 23vw, (min-width: 810px) 32vw, 48vw'} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
