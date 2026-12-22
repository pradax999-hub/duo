import { Window } from '@/components/stage/sections'
import { Picture } from '@/components/ui/Picture'
import { Arrow, Roll, vars } from '@/components/ui/bits'
import { Go } from '@/components/shell/Go'
import type { PhotoId } from '@/content/photos'

const cards: { href: string; label: string; photo: PhotoId }[] = [
  { href: '/menu', label: 'Menu', photo: 'pike-perch' },
  { href: '/reservation', label: 'Reservation', photo: 'table' },
  { href: '/about', label: 'The restaurant', photo: 'greenwall' },
]

/** First screen, laid out as in the Figma template: one large picture and three doors. */
export function Opening() {
  return (
    <Window mode="home" scene="window" opening label="Welcome" className="opening">
      <div className="opening-cards">
        {cards.map((c, i) => (
          <Go key={c.href} href={c.href} className="card pic rise" style={vars({ '--i': i + 3 })}>
            <Picture id={c.photo} className="zoom" sizes="(min-width: 1100px) 25vw, (min-width: 810px) 33vw, 100vw" alt="" />
            <span className="notch"><Roll>{c.label}</Roll><span className="round"><Arrow /></span></span>
          </Go>
        ))}
      </div>
    </Window>
  )
}
