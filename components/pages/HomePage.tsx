import { Cover } from '@/components/stage/sections'
import { Opening } from '@/components/home/Opening'
import { Intro } from '@/components/home/Intro'
import { Tasting } from '@/components/home/Tasting'
import { Hours } from '@/components/home/Hours'
import { Room } from '@/components/home/Room'
import { KitchenAndPlace } from '@/components/home/KitchenAndPlace'
import { Finale } from '@/components/home/Finale'
import { Footer } from '@/components/ui/Footer'

/** Solid blocks (Cover) and gaps (Opening, Tasting, Room, Finale) take turns, so the one
 *  fixed picture behind the page is revealed four times, each time with a new shot. */
export function HomePage() {
  return (
    <div className="fades">
      <Opening />
      <Cover edge="home" className="home-a"><Intro /></Cover>
      <Tasting />
      <Cover edge="split"><Hours /></Cover>
      <Room />
      <Cover edge="full"><KitchenAndPlace /></Cover>
      <Finale />
      <Cover edge="full" className="home-end"><Footer /></Cover>
    </div>
  )
}
