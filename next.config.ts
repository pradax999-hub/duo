import type { NextConfig } from 'next'

/** Static export: `npm run build` writes plain files to /out that any host can serve. */
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
}
export default config
