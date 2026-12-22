import { restaurant as r } from '@/content/restaurant'
import { hours, span } from '@/lib/hours'
import { Go, Out } from '@/components/shell/Go'

export function Footer() {
  return (
    <footer className="foot">
      <div className="panel foot-main">
        <div>
          <p className="display text-[2rem]">{r.name}</p>
          <address className="not-italic mt-3">{r.street}<br />{r.postal}</address>
        </div>
        <dl>
          <div><dt>Monday to Friday</dt><dd className="tnum">{span(hours.weekday[0])}<br />{span(hours.weekday[1])}</dd></div>
          <div><dt>Saturday, Sunday</dt><dd className="tnum">{span(hours.weekend[0])}<br />{span(hours.weekend[1])}</dd></div>
        </dl>
        <ul>
          <li><a className="link tnum" href={r.phoneHref}>{r.phone}</a></li>
          <li><a className="link" href={`mailto:${r.email}`}>{r.email}</a></li>
        </ul>
        <ul>
          <li><Go className="link" href="/menu">Menu</Go></li>
          <li><Go className="link" href="/gallery">Gallery</Go></li>
          <li><Out className="link" href={r.links.instagram}>Instagram</Out></li>
          <li><Out className="link" href={r.links.vouchers}>Gift vouchers</Out></li>
        </ul>
      </div>
    </footer>
  )
}
