'use client'
import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
import { Minus, Plus } from 'lucide-react'
import { restaurant as r } from '@/content/restaurant'
import { slots } from '@/lib/hours'

type Fields = { name: string; contact: string; date: string; time: string; guests: number; note: string }
const empty: Fields = { name: '', contact: '', date: '', time: '', guests: 8, note: '' }
const isoToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague' }).format(new Date())
const longDate = (d: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`))

/** Writes an email in the visitor's own mail app. Nothing is sent from this page, and it never claims a booking. */
export function RequestForm() {
  const id = useId()
  const [f, setF] = useState<Fields>(empty)
  const [tried, setTried] = useState(false)
  const [state, setState] = useState<'idle' | 'opened' | 'copied' | 'nocopy'>('idle')
  const [min, setMin] = useState('')
  useEffect(() => setMin(isoToday()), [])
  const times = useMemo(() => slots(f.date), [f.date])
  const set = <K extends keyof Fields>(k: K, v: Fields[K]) => { setF((p) => ({ ...p, [k]: v })); setState('idle') }

  const errors: Partial<Record<keyof Fields, string>> = {
    name: f.name.trim() ? undefined : 'Add your name',
    contact: /.+@.+\..+|[+\d][\d\s()-]{7,}/.test(f.contact.trim()) ? undefined : 'Add an email or a phone number',
    date: !f.date ? 'Pick a date' : min && f.date < min ? 'Pick a date from today on' : undefined,
    time: f.time && times.includes(f.time) ? undefined : f.date ? 'Pick a time' : 'Pick a date first',
  }
  const bad = Object.values(errors).some(Boolean)
  const subject = f.date ? `Table for ${f.guests}, ${longDate(f.date)}, ${f.time}` : ''
  const body = f.date ? [
    'Good day,', '', `I would like to ask for a table for ${f.guests} on ${longDate(f.date)} at ${f.time}.`,
    ...(f.note.trim() ? ['', f.note.trim()] : []), '', 'Kind regards,', f.name.trim(), f.contact.trim(),
  ].join('\n') : ''

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setTried(true)
    if (bad) {
      const first = (['name', 'contact', 'date', 'time'] as const).find((k) => errors[k])
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    location.href = `mailto:${r.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setState('opened')
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${r.email}\n${subject}\n\n${body}`); setState('copied') } catch { setState('nocopy') }
  }
  const err = (k: keyof Fields) => (tried && errors[k] ? <span id={`${id}-${k}-e`} className="form-err">{errors[k]}</span> : null)
  const aria = (k: keyof Fields) => ({ 'aria-invalid': !!(tried && errors[k]), 'aria-describedby': tried && errors[k] ? `${id}-${k}-e` : undefined })

  return (
    <form className="form" onSubmit={send} noValidate>
      <label><span>Name</span><input className="field" name="name" autoComplete="name" placeholder="Jana Nováková" value={f.name} onChange={(e) => set('name', e.target.value)} {...aria('name')} />{err('name')}</label>
      <label><span>Email or phone</span><input className="field" name="contact" autoComplete="email" placeholder="jana@example.com" value={f.contact} onChange={(e) => set('contact', e.target.value)} {...aria('contact')} />{err('contact')}</label>
      <label><span>Date</span><input className="field" type="date" name="date" min={min || undefined} value={f.date} onChange={(e) => set('date', e.target.value)} {...aria('date')} />{err('date')}</label>
      <label><span>Time</span>
        <select className="field" name="time" value={times.includes(f.time) ? f.time : ''} onChange={(e) => set('time', e.target.value)} {...aria('time')}>
          <option value="">{f.date ? 'Choose' : 'Pick a date first'}</option>{times.map((t) => <option key={t}>{t}</option>)}
        </select>{err('time')}
      </label>
      <div className="form-guests" role="group" aria-labelledby={`${id}-g`}>
        <span id={`${id}-g`}>Guests</span>
        <div className="field">
          <button type="button" aria-label="One guest fewer" disabled={f.guests <= 1} onClick={() => set('guests', Math.max(1, f.guests - 1))}><Minus size={16} strokeWidth={1.5} /></button>
          <output className="tnum" aria-live="polite">{f.guests}</output>
          <button type="button" aria-label="One guest more" disabled={f.guests >= 280} onClick={() => set('guests', Math.min(280, f.guests + 1))}><Plus size={16} strokeWidth={1.5} /></button>
        </div>
      </div>
      <label className="form-wide"><span>Message</span><textarea className="field" name="note" rows={3} placeholder="Allergies, a pushchair, a birthday" value={f.note} onChange={(e) => set('note', e.target.value)} /></label>
      <button type="submit" className="btn form-wide">Open the email</button>
      <div className="form-wide form-said" role="status">
        {state !== 'idle' && (
          <>
            <p>{state === 'copied' ? 'Copied. Paste it into an email or a message.' : state === 'nocopy' ? `Copying is blocked here. Write to ${r.email}.`
              : 'Your email app should now show the message. Send it from there. The table is yours once the restaurant replies.'}</p>
            {state === 'opened' && <button type="button" className="link" onClick={copy}>Nothing opened? Copy the text</button>}
          </>
        )}
      </div>
    </form>
  )
}
