import type { Metadata } from 'next'

/** Set NEXT_PUBLIC_SITE_URL to the real domain at launch. Until then search engines are asked to stay out,
 *  because this is a concept and must not compete with the restaurant's own website. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? ''
export const live = siteUrl !== ''

export const page = (title: string, description: string, path: string): Metadata => ({
  title, description,
  ...(live ? { alternates: { canonical: path } } : {}),
  openGraph: { title: `${title} | Mlýnec`, description, url: live ? path : undefined, images: ['/og.jpg'] },
})
