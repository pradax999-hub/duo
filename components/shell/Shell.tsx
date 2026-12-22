'use client'
import type { ReactNode } from 'react'
import { Stage } from '@/components/stage/Stage'
import { SiteProvider, useSite } from './context'
import { SmoothScroll } from './SmoothScroll'
import { Nav } from './Nav'
import { MenuOverlay } from './MenuOverlay'

export function Shell({ children }: { children: ReactNode }) {
  return <SiteProvider><Frame>{children}</Frame></SiteProvider>
}

function Frame({ children }: { children: ReactNode }) {
  const { leaving, menu } = useSite()
  return (
    <div data-leaving={leaving || undefined}>
      <a className="skip" href="#content">Skip to content</a>
      <SmoothScroll />
      <Nav />
      <div inert={menu || undefined}>
        <main id="content" tabIndex={-1} style={{ outline: 'none' }}>
          <Stage />
          {children}
        </main>
      </div>
      <MenuOverlay />
    </div>
  )
}
