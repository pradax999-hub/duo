'use client'
import { useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { SceneId } from '@/content/scenes'
import { stage } from '@/components/stage/store'
import { useGsap, Window } from '@/components/stage/sections'

const views: { scene: SceneId; title: string; text: string }[] = [
  { scene: 'roomWide', title: 'The room', text: 'Look around. Almost everything in it answers the water outside.' },
  { scene: 'roomCeiling', title: 'A ceiling that ripples', text: 'Folded overhead like the surface of the river, it catches the light the way the Vltava does at night.' },
  { scene: 'roomGreen', title: 'A wall that grows', text: 'Living greenery beside the bar, within sight of the open kitchen.' },
  { scene: 'roomColumns', title: 'Columns like trees', text: 'Curved stems climb the pillars and branch out where they meet the ceiling.' },
]

/** One photograph, four camera positions. Scrolling walks the camera through the room. */
export function Room() {
  const ref = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  useGsap(ref, () => {
    ref.current!.querySelectorAll<HTMLElement>('[data-view]').forEach((el, i) => {
      const show = () => { setAt(i); stage.set({ scene: views[i].scene }) }
      ScrollTrigger.create({ trigger: el, start: 'top 45%', end: 'bottom 45%', onEnter: show, onEnterBack: show })
    })
  })
  return (
    <Window mode="full" scene="roomWide" last="roomColumns" label="The room">
      <div ref={ref}>
        <div className="pane room-view">
          {views.map((v, i) => (
            <div key={v.scene} data-on={i === at || undefined} data-past={i < at || undefined}>
              <h2>{v.title}</h2>
              <p>{v.text}</p>
            </div>
          ))}
          <ol aria-hidden>{views.map((v, i) => <li key={v.scene} data-now={i === at || undefined}><i className="dia" /></li>)}</ol>
        </div>
        <div className="room-track" aria-hidden>{views.map((v) => <div key={v.scene} data-view />)}</div>
      </div>
    </Window>
  )
}
