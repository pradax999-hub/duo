'use client'
import { useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { carte, menuDate, setMenus, type Dish } from '@/content/menu'
import type { SceneId } from '@/content/scenes'
import { scenes } from '@/content/scenes'
import { restaurant as r } from '@/content/restaurant'
import { crowns, euros } from '@/lib/price'
import { finePointer, isDesk } from '@/lib/env'
import { stage } from '@/components/stage/store'
import { Cover, useGsap } from '@/components/stage/sections'
import { Orn, vars } from '@/components/ui/bits'
import { Picture } from '@/components/ui/Picture'
import { Go, Out } from '@/components/shell/Go'

const sections = [['starters', 'Starters'], ['warm-starters', 'Warm'], ['mains', 'Mains'], ['steaks', 'Steaks'], ['desserts', 'Desserts'], ['set-menus', 'Set menus']].map(([id, title]) => ({ id, title }))
type Money = 'czk' | 'eur'

export function MenuPage() {
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(sections[0].id)
  const [money, setMoney] = useState<Money>('czk')
  const home = useRef<SceneId>('veal-tartare')
  const back = useRef(0)
  const price = ([czk, eur]: readonly [number, number | null]) => (money === 'eur' && eur ? euros(eur) : crowns(czk))

  // Scrolling the list turns the picture beside it to the matching course
  useGsap(ref, () => {
    ref.current!.querySelectorAll<HTMLElement>('[data-sec]').forEach((el) => {
      const show = (dir: 1 | -1) => {
        setAt(el.id); home.current = el.dataset.sec as SceneId
        if (isDesk()) stage.set({ scene: home.current, dir })
        const tab = ref.current?.querySelector<HTMLElement>(`[data-tab="${el.id}"]`), row = tab?.parentElement
        if (tab && row) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
      }
      ScrollTrigger.create({ trigger: el, start: 'top 38%', end: 'bottom 38%', onEnter: () => show(1), onEnterBack: () => show(-1) })
    })
  })

  // Pointing at a photographed dish shows it; leaving returns to the course
  const look = (d: Dish) => {
    if (!d.scene || !finePointer() || !isDesk()) return
    clearTimeout(back.current); stage.set({ scene: d.scene, dir: 1 })
  }
  const away = () => { clearTimeout(back.current); back.current = window.setTimeout(() => stage.set({ scene: home.current, dir: -1 }), 650) }

  return (
    <Cover edge="full" beside>
      <div ref={ref} className="panel rise menu" style={vars({ '--i': 1 })}>
        <div className="menu-bar">
          <nav aria-label="Courses" className="menu-tabs">
            {sections.map((s) => <a key={s.id} data-tab={s.id} href={`#${s.id}`} className="pill" aria-current={at === s.id}
              onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', `#${s.id}`) }}>{s.title}</a>)}
          </nav>
          <div className="menu-money" role="group" aria-label="Currency">
            <button type="button" aria-pressed={money === 'czk'} onClick={() => setMoney('czk')}>Kč</button>
            <button type="button" aria-pressed={money === 'eur'} onClick={() => setMoney('eur')}>€</button>
          </div>
        </div>

        {carte.map((c) => (
          <section key={c.id} id={c.id} data-sec={c.scene} className="menu-sec" aria-labelledby={`${c.id}-t`}>
            <div className="pic menu-pic"><Picture id={scenes[c.scene].photo} sizes="(min-width: 810px) 90vw, 100vw" alt="" /></div>
            <Orn id={`${c.id}-t`}>{c.title}</Orn>
            {c.note && <p className="menu-note">{c.note}</p>}
            <ul onMouseLeave={away}>
              {c.dishes.map((d) => (
                <li key={d.name} className="dish" data-look={d.scene || undefined} onMouseEnter={() => (d.scene ? look(d) : away())}>
                  <h3>{d.name}</h3><i aria-hidden /><span className="dish-price tnum">{price(d.price)}</span>
                  {(d.with || d.tag) && <p>{d.with}{d.tag && <em>{d.tag}</em>}</p>}
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section id="set-menus" data-sec="foie-gras" className="menu-sec" aria-labelledby="set-t">
          <div className="pic menu-pic"><Picture id="foie-gras" sizes="100vw" alt="" /></div>
          <Orn id="set-t">Set menus</Orn>
          <ul className="sets">
            {setMenus.map((m) => (
              <li key={m.name}>
                <div className="dish"><h3>{m.name}</h3><i aria-hidden /><span className="dish-price tnum">{price(m.price)}</span><p>{m.meta}</p></div>
                <ol>{m.lines.map((l) => <li key={l}><i className="dia" aria-hidden />{l}</li>)}</ol>
                {'extra' in m && <p className="sets-extra">{m.extra}: <span className="tnum">{price(m.extraPrice)}</span></p>}
              </li>
            ))}
          </ul>
        </section>

        <div className="menu-end">
          <p>Menu as published on {menuDate}. It changes with the season. Tables of eight or more pay a 10% service charge.</p>
          <p>Also at the restaurant: a <Out className="link" href={r.links.vegetarian}>vegetarian menu</Out> and a <Out className="link" href={r.links.lunch}>weekly lunch menu</Out>.</p>
          <Go href="/reservation" className="btn" data-solid>Book a table</Go>
        </div>
      </div>
    </Cover>
  )
}
