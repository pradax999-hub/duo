import type { NextConfig } from 'next'

/** Static export: `npm run build` writes plain files to /out that any host can serve. */
const config: NextConfig = {
  output: 'export',
  // Set when the site lives in a subfolder, e.g. /duo on GitHub Pages.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
}
export default config
