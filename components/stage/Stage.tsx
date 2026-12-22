'use client'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { MapPin } from 'lucide-react'
import { routeFor, scenes, type SceneId } from '@/content/scenes'
import { photos, type PhotoId } from '@/content/photos'
import { restaurant } from '@/content/restaurant'
import { canUseWebGL, forcedGL, isPhone } from '@/lib/env'
import { Picture } from '@/components/ui/Picture'
import { FacebookIcon, InstagramIcon, vars } from '@/components/ui/bits'
import { useStage } from './store'
import type { StageRenderer } from './renderer'

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

export function Stage() {
  const path = usePathname()
  const route = routeFor(path)
  const s = useStage(path)
  const panel = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<StageRenderer | null>(null)
  const latest = useRef(s)
  const [gl, setGl] = useState(false)
  useIsoLayout(() => { latest.current = s })

  // Load Three.js only after the page is up, and only where it will run well
  useEffect(() => {
    if (!canUseWebGL() || !canvas.current || !panel.current) return
    let dead = false
    const box = panel.current, node = canvas.current
    const measure = () => {
      const { width: w, height: h } = box.getBoundingClientRect()
      const cap = matchMedia('(pointer: coarse)').matches ? 1.6 : 2
      return [w, h, Math.min(devicePixelRatio, cap, Math.sqrt(3.4e6 / (w * h)))] as const
    }
    const observer = new ResizeObserver(() => engine.current?.setSize(...measure()))
    const stop = () => { setGl(false); observer.disconnect(); engine.current?.dispose(); engine.current = null }
    const lost = (e: Event) => { e.preventDefault(); stop() }
    const boot = async () => {
      try {
        const { StageRenderer } = await import('./renderer')
        if (dead) return
        const r = new StageRenderer(node, isPhone, forcedGL() === 'on' ? undefined : stop)
        r.setSize(...measure())
        await r.start(latest.current.scene)
        if (dead) { r.dispose(); return }
        engine.current = r
        r.setActive(!latest.current.covered)
        void r.show(latest.current.scene, { cut: true })
        observer.observe(box)
        setGl(true)
        // Then fetch the pictures the visitor is most likely to meet next
        const next: PhotoId[] = ['veal-tartare', 'pike-perch', 'room', 'foie-gras', 'veal-schnitzel', 'fondant', 'kitchen', 'window']
        setTimeout(() => { if (!dead) void r.preload(next) }, 1600)
      } catch { setGl(false) }
    }
    node.addEventListener('webglcontextlost', lost)
    const hasIdle = typeof requestIdleCallback === 'function'
    const idle = hasIdle ? requestIdleCallback(boot, { timeout: 1200 }) : Number(setTimeout(boot, 350))
    return () => {
      dead = true; observer.disconnect(); node.removeEventListener('webglcontextlost', lost)
      if (hasIdle) cancelIdleCallback(idle); else clearTimeout(idle)
      engine.current?.dispose(); engine.current = null
    }
  }, [])

  useEffect(() => { void engine.current?.show(s.scene, { dir: s.dir, cut: s.cut }) }, [s.scene, s.dir, s.cut])
  useEffect(() => { engine.current?.setActive(!s.covered) }, [s.covered])

  // The pointer leans the picture and leaves rings on the river
  useEffect(() => {
    let last = 0, lx = 0, ly = 0
    const move = (e: PointerEvent) => {
      const r = engine.current, box = panel.current
      if (!r || !box || latest.current.covered) return
      const b = box.getBoundingClientRect()
      const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height
      const inside = x > 0 && x < 1 && y > 0 && y < 1
      const now = performance.now(), far = Math.hypot(e.clientX - lx, e.clientY - ly) > 46
      const ripple = inside && (e.type === 'pointerdown' || (far && now - last > 170))
      if (ripple) { last = now; lx = e.clientX; ly = e.clientY }
      if (e.pointerType === 'mouse' || ripple) r.point(Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y)), ripple)
    }
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true })
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerdown', move) }
  }, [])

  let letter = 0
  return (
    <div ref={panel} className="stage" data-mode={s.mode} data-gl={gl || undefined} data-cut={s.cut || undefined} data-covered={s.covered || undefined}>
      <Still scene={s.scene} frozen={gl} />
      <canvas ref={canvas} aria-hidden />
      <div className="stage-shade" />
      <div className="stage-dark" />
      <div className="stage-front" data-off={!s.opening || undefined}>
        <h1 key={path} className="stage-title" style={vars({ '--wait': path === '/' ? '.55s' : '.1s' })}>
          <span className="sr-only">{route.title.join(' ')}{route.hidden ? `. ${route.hidden}` : ''}</span>
          {route.title.map((line) => (
            <span key={line} className="ln" aria-hidden>
              {[...line].map((c, i) => <span key={i} className="ch" style={vars({ '--i': letter++ })}>{c === ' ' ? '\u00a0' : c}</span>)}
            </span>
          ))}
        </h1>
        {s.mode === 'home' && (
          <div className="notch max-lg:hidden" style={{ paddingLeft: 10, gap: 8 }}>
            <a className="round" href={restaurant.links.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram (opens in a new tab)"><InstagramIcon /></a>
            <a className="round" href={restaurant.links.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook (opens in a new tab)"><FacebookIcon /></a>
            <a className="round" href={restaurant.links.maps} target="_blank" rel="noopener noreferrer" aria-label="Directions on Google Maps (opens in a new tab)"><MapPin size={16} strokeWidth={1.5} /></a>
          </div>
        )}
      </div>
    </div>
  )
}

/** The plain-image version: first paint, no WebGL, reduced motion, lost context. */
function Still({ scene, frozen }: { scene: SceneId; frozen: boolean }) {
  const [layers, setLayers] = useState<{ id: SceneId; key: number }[]>([{ id: scene, key: 0 }])
  const top = layers[layers.length - 1]
  if (!frozen && top.id !== scene) setLayers([...layers.slice(-1), { id: scene, key: top.key + 1 }])
  useEffect(() => {
    if (layers.length < 2) return
    const t = setTimeout(() => setLayers((l) => l.slice(-1)), 1000)
    return () => clearTimeout(t)
  }, [layers])
  return layers.map(({ id, key }) => {
    const { photo, wide: w, tall: t } = scenes[id]
    return (
      <div key={key} className="still" data-new={key > 0 || undefined} data-lift={(w.lift || t.lift) ? '' : undefined}
        style={vars({ '--wx': w.x, '--wy': w.y, '--wz': w.zoom, '--wl': w.lift, '--tx': t.x, '--ty': t.y, '--tz': t.zoom, '--tl': t.lift })}>
        <Picture id={photo} priority={key === 0} alt={photos[photo].alt} sizes="(min-width: 1100px) 80vw, (min-width: 810px) 100vw, 170vw" />
      </div>
    )
  })
}
