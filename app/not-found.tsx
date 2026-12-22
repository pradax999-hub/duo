import type { Metadata } from 'next'
import { Orn } from '@/components/ui/bits'
import { Go } from '@/components/shell/Go'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } }
export default function NotFound() {
  return (
    <div className="split">
      <section className="panel rise res-online" style={{ flex: 1, alignContent: 'center' }}>
        <Orn>Nothing at this address</Orn>
        <p>The page may have moved. The soup is still warm, though.</p>
        <Go href="/" className="btn" data-solid>Go to the home page</Go>
        <Go href="/menu" className="link">See the menu</Go>
      </section>
    </div>
  )
}
