import type { MetadataRoute } from 'next'
import { live, siteUrl } from './site'
export const dynamic = 'force-static'
export default function robots(): MetadataRoute.Robots {
  return live ? { rules: { userAgent: '*', allow: '/' }, sitemap: `${siteUrl}/sitemap.xml` } : { rules: { userAgent: '*', disallow: '/' } }
}
