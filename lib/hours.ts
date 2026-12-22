/** Opening hours from mlynec.cz. Minutes since midnight, Prague time. */
const at = (h: number, m = 0) => h * 60 + m
export type Span = { name: string; from: number; to: number; last?: number }
export type DayType = 'weekday' | 'weekend'

export const hours: Record<DayType, readonly [Span, Span]> = {
  weekday: [{ name: 'Lunch', from: at(11, 30), to: at(15), last: at(13, 30) }, { name: 'Dinner', from: at(17), to: at(22) }],
  weekend: [{ name: 'Brunch', from: at(11, 30), to: at(15), last: at(13) }, { name: 'Dinner', from: at(17, 30), to: at(22) }],
}
export const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
export const span = (s: Span) => `${clock(s.from)} – ${clock(s.to)}`
export const typeOf = (day: number): DayType => (day === 0 || day === 6 ? 'weekend' : 'weekday')

/** What time it is at the restaurant, wherever the visitor is. */
export function pragueNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Prague', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

export function statusAt({ day, minutes }: { day: number; minutes: number }) {
  const today = hours[typeOf(day)]
  const now = today.find((s) => minutes >= s.from && minutes < s.to)
  if (now) return { open: true, text: `Open now, until ${clock(now.to)}` }
  const next = today.find((s) => minutes < s.from)
  if (next) return { open: false, text: `Closed now, opens at ${clock(next.from)}` }
  return { open: false, text: `Closed now, opens tomorrow at ${clock(hours[typeOf((day + 1) % 7)][0].from)}` }
}

/** Half-hour slots a guest can ask for, up to the last booking. */
export function slots(date: string): string[] {
  if (!date) return []
  const day = new Date(`${date}T12:00:00Z`).getUTCDay()
  const [first, dinner] = hours[typeOf(day)]
  const out: string[] = []
  for (let t = first.from; t <= (first.last ?? first.to); t += 30) out.push(clock(t))
  for (let t = dinner.from; t <= at(21, 30); t += 30) out.push(clock(t))
  return out
}
