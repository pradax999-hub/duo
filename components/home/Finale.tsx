import { restaurant as r } from '@/content/restaurant'
import { Window } from '@/components/stage/sections'
import { Lines } from '@/components/ui/Lines'
import { Go } from '@/components/shell/Go'

/** The page ends where it began, at the window, with the camera now close to a set table. */
export function Finale() {
  return (
    <Window mode="full" scene="tableWide" label="Reservation" className="finale">
      <div className="pane"><div className="finale-in">
        <Lines className="finale-title" by="window">Your table is by the water</Lines>
        <div className="finale-act">
          <Go href="/reservation" className="btn" data-solid>Book a table</Go>
          <a href={r.phoneHref} className="btn tnum">{r.phone}</a>
        </div>
      </div></div>
    </Window>
  )
}
