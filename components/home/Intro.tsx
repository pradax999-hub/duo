import { restaurant } from '@/content/restaurant'
import { Lines, Statement } from '@/components/ui/Lines'
import { Go, Out } from '@/components/shell/Go'

export function Intro() {
  return (
    <section className="intro" aria-label="About Mlýnec">
      <Statement className="intro-say">
        The river runs under the windows. Charles Bridge stands right beside them. And the kitchen works in full view of the room.
      </Statement>
      <div className="intro-more">
        <p>
          Mlýnec cooks contemporary Czech food with a wide horizon: kulajda with gnocchi, veal in a schnitzel crust,
          tuna with ponzu and tangerine. Local growers and the season decide what comes next.
        </p>
        <Go href="/about" className="link">About the restaurant</Go>
      </div>
      <ul className="intro-known" aria-label="Recognition">
        {restaurant.recognition.map((r) => (
          <li key={r.name}>
            <Out href={restaurant.links[r.href]}>
              <i className="dia" aria-hidden />
              <Lines as="p" className="display text-[1.75rem] md:text-[1.5rem] lg:text-[2.1rem]">{r.name}</Lines>
              <span>{r.note}</span>
            </Out>
          </li>
        ))}
      </ul>
    </section>
  )
}
