import { restaurant as r } from '@/content/restaurant'
import { Cover } from '@/components/stage/sections'
import { Orn, vars } from '@/components/ui/bits'
import { Out } from '@/components/shell/Go'
import { RequestForm } from './RequestForm'

export function ReservationPage() {
  return (
    <Cover edge="full" beside>
      <section className="panel rise res-online" style={vars({ '--i': 1 })} aria-labelledby="res-t">
        <Orn id="res-t">Reservation</Orn>
        <p>The restaurant’s own booking system shows which tables are free and takes you through to the confirmation.</p>
        <Out href={r.links.booking} className="btn" data-solid>Book online</Out>
        <p className="text-[.9375rem]">or call <a className="link tnum" href={r.phoneHref}>{r.phone}</a></p>
      </section>
      <section className="panel rise res-mail" style={vars({ '--i': 2 })} aria-labelledby="req-t">
        <Orn id="req-t">Ask by email</Orn>
        <p>For eight or more, a special diet or a question. Fill this in and your own email app opens with the message ready to send.</p>
        <RequestForm />
      </section>
      <section className="panel res-know" aria-labelledby="know-t">
        <Orn id="know-t">Good to know</Orn>
        <dl>{r.goodToKnow.map((k) => <div key={k.q}><dt>{k.q}</dt><dd>{k.a}</dd></div>)}</dl>
      </section>
    </Cover>
  )
}
