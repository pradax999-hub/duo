import { restaurant as r } from '@/content/restaurant'
import { Drift } from '@/components/ui/Drift'
import { Orn } from '@/components/ui/bits'
import { RiverMap } from '@/components/ui/RiverMap'
import { Go, Out } from '@/components/shell/Go'

export function KitchenAndPlace() {
  return (
    <section className="bento" aria-label="Kitchen and location">
      <Drift id="kitchen" sizes="(min-width: 1100px) 58vw, 100vw" className="bento-kitchen" />
      <div className="panel bento-card">
        <Orn>The kitchen</Orn>
        <p>
          Láďa Vaníček came to Mlýnec in 2014 and started at the cold section. Today he leads the whole team as head
          chef. He cooks from Czech roots, buys from small local growers and wastes as little as he can.
        </p>
        <p>There is no wall between the cooks and the room, so you can watch your plate being finished.</p>
        <Go href="/about" className="btn">Meet the team</Go>
      </div>
      <div className="panel bento-card">
        <Orn>Find us</Orn>
        <address className="not-italic">
          {r.street}<br />{r.postal}, {r.district}
        </address>
        <p>Tram stop Karlovy lázně is around the corner. The Old Town end of Charles Bridge is less than 100 metres away.</p>
        <Out href={r.links.maps} className="btn">Get directions</Out>
      </div>
      <div className="pic bento-map"><RiverMap /></div>
    </section>
  )
}
