import { restaurant as r } from '@/content/restaurant'
import { Cover } from '@/components/stage/sections'
import { Orn, vars } from '@/components/ui/bits'
import { Picture } from '@/components/ui/Picture'
import { Go, Out } from '@/components/shell/Go'

export function AboutPage() {
  return (
    <Cover edge="full" beside>
      <div className="about">
        <div className="panel rise about-lead" style={vars({ '--i': 1 })}>
          <h2>River on one side, kitchen on the other</h2>
          <p>
            Mlýnec stands on Novotného lávka, right beside Charles Bridge. From the tables you look out at the Vltava and the
            castle; turn around and you are looking at the cooks.
          </p>
        </div>
        <div className="pic rise about-pic-a" style={vars({ '--i': 2 })}><Picture id="columns" sizes="(min-width: 1100px) 22vw, 100vw" /></div>

        {r.recognition.map((k, i) => (
          <Out key={k.name} href={r.links[k.href]} className="panel rise about-known" style={vars({ '--i': 3 + i })}>
            <span className="about-known-orn" aria-hidden><i className="dia" /><b /><i className="dia" /></span>
            <strong className="display">{k.name}</strong><span>{k.note}</span>
          </Out>
        ))}

        <div className="pic rise about-pic-b" style={vars({ '--i': 6 })}><Picture id="kitchen" sizes="(min-width: 1100px) 22vw, 100vw" /></div>
        <div className="panel rise about-card" style={vars({ '--i': 7 })}>
          <Orn>The chef</Orn>
          <p>
            Láďa Vaníček joined Mlýnec in 2014 and worked his way up from the cold section to head chef. His menu starts
            from Czech tradition and stays curious: respect for the ingredient, small local producers, nothing thrown away.
          </p>
        </div>

        <div className="panel rise about-wide" style={vars({ '--i': 8 })}>
          <Orn>The people</Orn>
          <ul className="people">{r.people.map((p) => <li key={p.name}><strong className="display">{p.name}</strong><span>{p.role}</span><span>{p.note}</span></li>)}</ul>
        </div>

        <div className="panel about-wide">
          <Orn>Private rooms</Orn>
          <ul className="rooms">{r.rooms.map((x) => (
            <li key={x.name}><h3>{x.name}</h3><p>{x.note}</p><span className="display tnum" aria-label={`Up to ${x.guests} guests`}>{x.guests}</span></li>
          ))}</ul>
          <p className="mt-6">
            Planning something? {r.eventsContact.name}, {r.eventsContact.role}, answers at{' '}
            <a className="link break-words" href={`mailto:${r.eventsContact.email}`}>{r.eventsContact.email}</a>.
          </p>
        </div>

        <div className="panel about-wide about-group">
          <p>
            Mlýnec belongs to <Out className="link" href={r.links.group}>{r.group}</Out>, in gastronomy for more than 35 years. The group has been a certified B Corp since 2026.
          </p>
          <Go href="/reservation" className="btn" data-solid>Book a table</Go>
        </div>
      </div>
    </Cover>
  )
}
