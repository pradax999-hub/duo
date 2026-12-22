'use client'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { clock, hours, pragueNow, statusAt, typeOf, type DayType } from '@/lib/hours'
import { reducedMotion } from '@/lib/env'
import { crowns } from '@/lib/price'
import { restaurant } from '@/content/restaurant'
import { useGsap } from '@/components/stage/sections'
import { vars } from '@/components/ui/bits'
import { Lines } from '@/components/ui/Lines'
import { Out } from '@/components/shell/Go'

const DAY = [11 * 60, 22 * 60 + 30] as const
const pos = (m: number) => ((m - DAY[0]) / (DAY[1] - DAY[0])) * 100

/** The day drawn with the template's own ornament: a diamond opens the doors, a diamond closes them. */
export function Hours() {
  const ref = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState<ReturnType<typeof pragueNow> | null>(null)
  const [type, setType] = useState<DayType>('weekday')

  useEffect(() => {
    const read = () => setNow(pragueNow())
    const first = pragueNow(); setNow(first); setType(typeOf(first.day))
    const t = setInterval(read, 20_000)
    return () => clearInterval(t)
  }, [])

  useGsap(ref, () => {
    if (reducedMotion()) return
    gsap.from('.day-span b', { scaleX: 0, duration: 1.5, ease: 'expo.inOut', stagger: .18, scrollTrigger: { trigger: '.day', start: 'top 82%', once: true } })
    gsap.from('.day-span .dia', { scale: 0, duration: .7, ease: 'back.out(2)', stagger: .12, scrollTrigger: { trigger: '.day', start: 'top 82%', once: true } })
  })

  const today = now && typeOf(now.day) === type
  const showNow = today && now.minutes >= DAY[0] && now.minutes <= DAY[1]
  const [first, dinner] = hours[type]
  return (
    <section ref={ref} className="hours" aria-labelledby="hours-title">
      <div className="hours-head">
        <Lines id="hours-title" className="text-[clamp(2.6rem,6.4vw,5.75rem)]">Opening hours</Lines>
        <div>
          <p className="hours-now" data-open={(now && statusAt(now).open) || undefined}><i className="dia" aria-hidden />{now ? statusAt(now).text : 'Open every day, lunch and dinner'}</p>
          <div className="hours-pick" role="group" aria-label="Show hours for">
            {(['weekday', 'weekend'] as const).map((t) => (
              <button key={t} type="button" className="pill" aria-pressed={type === t} onClick={() => setType(t)}>{t === 'weekday' ? 'Monday – Friday' : 'Saturday, Sunday'}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="day" role="img" aria-label={`${type === 'weekday' ? 'Monday to Friday' : 'Saturday and Sunday'}: ${first.name} ${clock(first.from)} to ${clock(first.to)}, last booking ${clock(first.last!)}. ${dinner.name} ${clock(dinner.from)} to ${clock(dinner.to)}.`}>
        <div className="day-ticks" aria-hidden>{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: `${pos(660 + i * 60)}%` }} />)}</div>
        {[first, dinner].map((s) => (
          <div key={s.name === 'Dinner' ? 'd' : 'l'} className="day-span" aria-hidden style={{ left: `${pos(s.from)}%`, width: `${pos(s.to) - pos(s.from)}%` }}>
            <strong className="display">{s.name}</strong>
            <i className="dia" /><b />{s.name === 'Dinner' && <b className="early" style={{ right: `${100 - ((19 * 60 - s.from) / (s.to - s.from)) * 100}%` }} />}<i className="dia" />
            <span>{clock(s.from)}</span><span>{clock(s.to)}</span>
            {s.last && <em style={{ left: `${((s.last - s.from) / (s.to - s.from)) * 100}%` }}>last booking {clock(s.last)}</em>}
            {s.name === 'Dinner' && <em style={{ left: `${((19 * 60 - s.from) / (s.to - s.from)) * 100}%` }}>5 to 7 menu until 19:00</em>}
          </div>
        ))}
        {showNow && <div className="day-now" aria-hidden style={vars({ left: `${pos(now.minutes)}%` })}><i className="dia" /><span className="tnum">{clock(now.minutes)} in Prague</span></div>}
      </div>

      <dl className="ways">
        <div><dt>Lunch</dt><dd>Monday to Friday, last booking 13:30. The set lunch changes every week. <Out className="link" href={restaurant.links.lunch}>This week’s lunch</Out></dd></div>
        <div><dt>Brunch</dt><dd>Saturday and Sunday only, last booking 13:00. One set menu, brought to the table course by course and new each weekend.</dd></div>
        <div><dt>5 to 7</dt><dd>An early dinner every day: three courses and water for {crowns(1190)}, with the table free again by 19:00.</dd></div>
        <div><dt>Private days</dt><dd>Some dates close for events. <Out className="link" href={restaurant.links.booking}>The booking page</Out> always shows the real calendar.</dd></div>
      </dl>
    </section>
  )
}
