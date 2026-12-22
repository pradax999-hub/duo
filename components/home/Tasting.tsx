'use client'
import { useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { mostPopular as menu } from '@/content/menu'
import { isDesk } from '@/lib/env'
import { crowns } from '@/lib/price'
import { stage } from '@/components/stage/store'
import { useGsap, Window } from '@/components/stage/sections'
import { Lines } from '@/components/ui/Lines'
import { Orn } from '@/components/ui/bits'
import { Go } from '@/components/shell/Go'

/** The tasting menu, one plate per scroll step. The stage changes picture as each course arrives. */
export function Tasting() {
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(-1)

  useGsap(ref, () => {
    // Beside the picture on desktop, under it on smaller screens, where the first plate is there from the start
    const line = isDesk() ? '58%' : '67%', before = isDesk() ? 'pass' : menu.courses[0].scene
    ref.current!.querySelectorAll<HTMLElement>('[data-course]').forEach((el) => {
      const i = Number(el.dataset.course)
      const show = (dir: 1 | -1) => { setAt(i); stage.set({ scene: i < 0 ? before : menu.courses[i].scene, dir }) }
      ScrollTrigger.create({ trigger: el, start: `top ${line}`, end: `bottom ${line}`, onEnter: () => show(1), onEnterBack: () => show(-1) })
    })
  })

  return (
    <Window mode="split" scene="pass" small="veal-tartare" last="fondant" label={`Tasting menu: ${menu.title}`} className="tasting">
      <div className="pane tasting-rail" aria-hidden>
        <ol data-on={at >= 0 || undefined}>{menu.courses.map((c, i) => <li key={c.name} data-done={i <= at || undefined} data-now={i === at || undefined}><i className="dia" /></li>)}</ol>
      </div>
      <div ref={ref} className="under tasting-list">
        <header data-course={-1} className="tasting-step">
          <Orn>{menu.title}</Orn>
          <p className="tasting-big display">Five courses</p>
          <p className="max-w-[36ch]">The plates guests at Mlýnec ask for most, served as one menu. <span className="tasting-price tnum">{crowns(menu.five.price[0])}</span>, order by {menu.five.until}.</p>
        </header>
        {menu.courses.map((c, i) => (
          <article key={c.name} data-course={i} className="tasting-step">
            <p className="tasting-no" aria-label={`Course ${i + 1} of 5`}>{i + 1}</p>
            <Lines as="h3" className="tasting-name">{c.name}</Lines>
            <p className="tasting-with max-w-[36ch]">{c.with}</p>
            {i === menu.courses.length - 1 && (
              <p className="tasting-end">
                <span>Shorter evening? Four courses {menu.four.note}, {crowns(menu.four.price[0])}.</span>
                <Go href="/menu" className="btn">See the whole menu</Go>
              </p>
            )}
          </article>
        ))}
      </div>
    </Window>
  )
}
