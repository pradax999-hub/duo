import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { restaurant as r } from '@/content/restaurant'
import { clock, hours } from '@/lib/hours'
import { Shell } from '@/components/shell/Shell'
import { fontVars } from './fonts'
import { live, siteUrl } from './site'
import './globals.css'

const description = 'Contemporary Czech cooking on the bank of the Vltava, right beside Charles Bridge. Menu, opening hours, directions and table reservations for Restaurant Mlýnec, Novotného lávka 9, Prague.'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl || 'http://localhost:3000'),
  title: { default: 'Mlýnec | Restaurant beside Charles Bridge, Prague', template: '%s | Mlýnec, Prague' },
  description,
  robots: live ? { index: true, follow: true } : { index: false, follow: false },
  ...(live ? { alternates: { canonical: '/' } } : {}),
  openGraph: { type: 'website', siteName: 'Mlýnec', title: 'Mlýnec, a restaurant on the Vltava', description, locale: 'en_GB', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'A table set by the window at dusk with Charles Bridge outside' }] },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
}
export const viewport: Viewport = { themeColor: '#0a0b0a', colorScheme: 'dark', width: 'device-width', initialScale: 1 }

const days = { weekday: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], weekend: ['Saturday', 'Sunday'] }
const schema = {
  '@context': 'https://schema.org', '@type': 'Restaurant', name: 'Mlýnec', url: siteUrl || r.links.official,
  telephone: r.phone, email: r.email, servesCuisine: ['Czech', 'International', 'Modern'], priceRange: '€€€',
  address: { '@type': 'PostalAddress', streetAddress: r.street, postalCode: '110 00', addressLocality: 'Praha 1', addressCountry: 'CZ' },
  geo: { '@type': 'GeoCoordinates', latitude: r.geo.lat, longitude: r.geo.lon },
  hasMenu: r.links.officialMenu, acceptsReservations: r.links.booking, sameAs: [r.links.instagram, r.links.facebook, r.links.michelin],
  openingHoursSpecification: (['weekday', 'weekend'] as const).flatMap((t) => hours[t].map((s) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: days[t], opens: clock(s.from), closes: clock(s.to) }))),
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>
        <Shell>{children}</Shell>
        {live && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />}
      </body>
    </html>
  )
}
