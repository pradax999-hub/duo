'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { isDesk } from '@/lib/env'
import { Go } from './Go'
import { useSite } from './context'

const links = [['/menu', 'Menu'], ['/about', 'About']] as const

export function Nav() {
  const path = usePathname().replace(/(.)\/+$/, '$1')
  const { menu, setMenu } = useSite()
  const [away, setAway] = useState(false)
  const [hide, setHide] = useState(false)

  // On Home the bar tucks into the corner once the opening picture is left behind.
  // On small screens it steps aside while you read down and returns when you scroll up.
  useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      setAway(y > window.innerHeight * .3 && (path === '/' || !isDesk()))
      if (Math.abs(y - last) > 6) { setHide(y > last && y > window.innerHeight * .25); last = y }
    }
    setHide(false); on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [path])

  return (
    <header className="nav" data-away={away || undefined} data-hide={hide || undefined} inert={menu || undefined}>
      <button type="button" className="nav-burger" aria-label="Open the full menu" aria-expanded={menu} aria-haspopup="dialog" onClick={() => setMenu(true)}>
        <i /><i /><i />
      </button>
      <Go href="/" className="nav-mark" aria-label="Mlýnec, home">Mlýnec</Go>
      <nav aria-label="Main" className="max-md:hidden">
        <ul className="flex">{links.map(([href, label]) => (
          <li key={href}><Go href={href} aria-current={path === href ? 'page' : undefined} className="nav-link">{label}</Go></li>
        ))}</ul>
      </nav>
      <Go href="/reservation" className="nav-book" aria-current={path === '/reservation' ? 'page' : undefined}>Book a table</Go>
    </header>
  )
}
