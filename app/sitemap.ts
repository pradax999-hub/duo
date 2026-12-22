import type { MetadataRoute } from 'next'
import { live, siteUrl } from './site'
export const dynamic = 'force-static'
export default function sitemap(): MetadataRoute.Sitemap {
  return live ? ['/', '/menu/', '/about/', '/gallery/', '/reservation/', '/contact/'].map((p) => ({ url: siteUrl + p })) : []
}
