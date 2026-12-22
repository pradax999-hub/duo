'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { AnimatePresence, LazyMotion, domAnimation } from 'motion/react'
import * as m from 'motion/react-m'
import { X } from 'lucide-react'
import { restaurant } from '@/content/restaurant'
import { pragueNow, statusAt } from '@/lib/hours'
import { Go, Out } from './Go'
import { useSite } from './context'

const items = [['/', 'Home'], ['/menu', 'Menu'], ['/reservation', 'Reservation'], ['/about', 'About'], ['/gallery', 'Gallery'], ['/contact', 'Contact']] as const
const ease = [0.16, 1, 0.3, 1] as const

export function MenuOverlay() {
  const { menu, setMenu } = useSite()
  const path = usePathname().replace(/(.)\/+$/, '$1')
  const panel = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!menu) return
    setStatus(statusAt(pragueNow()).text)
    const opener = document.querySelector<HTMLElement>('.nav-burger')
    const first = requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('button')?.focus())
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenu(false); return }
      if (e.key !== 'Tab' || !panel.current) return
      const all = [...panel.current.querySelectorAll<HTMLElement>('a[href], button')]
      const [a, z] = [all[0], all[all.length - 1]]
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    addEventListener('keydown', key)
    return () => { cancelAnimationFrame(first); removeEventListener('keydown', key); requestAnimationFrame(() => opener?.focus({ preventScroll: true })) }
  }, [menu, setMenu])

  return (
    <LazyMotion features={domAnimation} strict>
      <AnimatePresence>
        {menu && (
          <m.div
            ref={panel} role="dialog" aria-modal="true" aria-label="Site menu" className="veil" data-lenis-prevent
            initial={{ clipPath: 'inset(-20px -20px 100% -20px)' }} animate={{ clipPath: 'inset(-20px -20px -4% -20px)' }}
            exit={{ clipPath: 'inset(-20px -20px 104% -20px)', transition: { duration: .55, ease: [0.7, 0, 0.3, 1] } }} transition={{ duration: .85, ease }}
          >
            <button type="button" className="veil-close" aria-label="Close the menu" onClick={() => setMenu(false)}><X size={20} strokeWidth={1.25} /></button>
            <nav aria-label="All pages" className="veil-nav">
              <span className="veil-orn" aria-hidden><i className="dia" /><b /><i className="dia" /></span>
              <ul>
                {items.map(([href, label], i) => (
                  <li key={href} className="overflow-clip">
                    <m.div initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: .9, ease, delay: .16 + i * .05 }}>
                      <Go href={href} aria-current={path === href ? 'page' : undefined} onClick={(e) => { if (path === href) { e.preventDefault(); setMenu(false) } }}>
                        <i className="dia" aria-hidden />{label}<i className="dia" aria-hidden />
                      </Go>
                    </m.div>
                  </li>
                ))}
              </ul>
              <span className="veil-orn" aria-hidden><i className="dia" /><b /><i className="dia" /></span>
            </nav>
            <div className="veil-foot">
              <p>{restaurant.street}, {restaurant.postal}</p>
              <p aria-live="polite">{status}</p>
              <p className="flex gap-6"><a className="link" href={restaurant.phoneHref}>{restaurant.phone}</a><Out className="link max-md:hidden" href={restaurant.links.instagram}>Instagram</Out></p>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  )
}
