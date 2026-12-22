import { restaurant as r } from '@/content/restaurant'
import type { PhotoId } from '@/content/photos'
import { hours, span } from '@/lib/hours'
import { Cover } from '@/components/stage/sections'
import { Arrow, FacebookIcon, InstagramIcon, Orn, vars } from '@/components/ui/bits'
import { Picture } from '@/components/ui/Picture'
import { RiverMap } from '@/components/ui/RiverMap'
import { Go, Out } from '@/components/shell/Go'

const four: PhotoId[] = ['fondant', 'veal-tartare', 'pour', 'greenwall']

export function ContactPage() {
  const rows = [
    ['Monday to Friday', hours.weekday], ['Saturday, Sunday', hours.weekend],
  ] as const
  return (
    <Cover edge="full" beside>
      <div className="contact">
        <section className="panel rise contact-hours" style={vars({ '--i': 1 })} aria-labelledby="c-h">
          <Orn id="c-h">Opening</Orn>
          {rows.map(([day, [a, b]]) => (
            <div key={day}>
              <h3>{day}</h3>
              <p className="dish-row"><span>{a.name}</span><i aria-hidden /><span className="tnum">{span(a)}</span></p>
              <p className="dish-row"><span>{b.name}</span><i aria-hidden /><span className="tnum">{span(b)}</span></p>
            </div>
          ))}
          <p className="text-[.9375rem]">Last lunch booking 13:30 on weekdays, 13:00 at weekends. Private events close some dates.</p>
        </section>
        <Go href="/gallery" className="contact-pics rise" style={vars({ '--i': 2 })} aria-label="Open the gallery">
          {four.map((p) => <span key={p} className="pic zoom"><Picture id={p} sizes="(min-width: 1100px) 12vw, 48vw" alt="" /></span>)}
        </Go>
        <div className="pic rise contact-map" style={vars({ '--i': 3 })}>
          <RiverMap />
          <a href={r.links.maps} target="_blank" rel="noopener noreferrer" className="notch notch-link"><span className="display text-[1.05rem]">Directions</span><span className="round"><Arrow /></span></a>
        </div>
        <section className="panel rise contact-card" style={vars({ '--i': 4 })} aria-labelledby="c-c">
          <Orn id="c-c">Contact</Orn>
          <dl>
            <div><dt>Address</dt><dd>{r.street}<br />{r.postal}</dd></div>
            <div><dt>Phone</dt><dd><a className="link tnum" href={r.phoneHref}>{r.phone}</a></dd></div>
            <div><dt>Email</dt><dd><a className="link" href={`mailto:${r.email}`}>{r.email}</a></dd></div>
            <div><dt>Follow</dt><dd className="flex gap-2 justify-end">
              <Out className="round" href={r.links.instagram}><InstagramIcon /><span className="sr-only">Instagram</span></Out>
              <Out className="round" href={r.links.facebook}><FacebookIcon /><span className="sr-only">Facebook</span></Out>
            </dd></div>
          </dl>
        </section>
        <section className="panel contact-way" aria-labelledby="c-w">
          <Orn id="c-w">Getting here</Orn>
          <dl>
            <div><dt>Tram</dt><dd>Karlovy lázně, around the corner from the door.</dd></div>
            <div><dt>On foot</dt><dd>Leave Charles Bridge at the Old Town end. Mlýnec is less than 100 metres south along the river.</dd></div>
            <div><dt>Car</dt><dd>There is no parking at the restaurant. Use the car parks at Rudolfinum or the National Theatre, each about ten minutes away on foot.</dd></div>
            <div><dt>Steps</dt><dd>The historic entrance has a few. Staff will help you in; the rest of the restaurant is accessible.</dd></div>
          </dl>
        </section>
      </div>
    </Cover>
  )
}
