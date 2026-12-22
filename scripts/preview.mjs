// Packs the finished site into one HTML file that opens on any device without a server.
//   npm run preview:file   ->   preview/mlynec-preview.html
// Same components and the same built styles as the real site. Only routing (addresses like #/menu)
// and image loading (one embedded file per photo) are swapped. For showing, not for hosting.
import { build } from 'esbuild'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = 'preview/mlynec-preview.html'
const embed = async (file, type) => `data:${type};base64,${(await readFile(file)).toString('base64')}`

// Styles and fonts exactly as Next built them
const home = await readFile('out/index.html', 'utf8')
const sheets = [...home.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => path.join('out', m[1]))
let css = ''
for (const sheet of sheets) {
  let text = await readFile(sheet, 'utf8')
  for (const url of new Set([...text.matchAll(/url\(([^)"']+\.woff2)\)/g)].map((m) => m[1]))) {
    text = text.replaceAll(url, await embed(path.join(path.dirname(sheet), url), 'font/woff2'))
  }
  css += text
}
const fontClasses = home.match(/<html[^>]*class="([^"]*)"/)[1]

// One file per photo: large for the full-bleed pictures, medium for plates, small for crops
const TARGET = { window: 1800, room: 1800, kitchen: 1800, table: 800, columns: 800, greenwall: 800, pour: 800, arch: 800, candle: 800 }
const files = await readdir('public/photos')
const ids = [...new Set(files.map((f) => f.match(/^(.+)-\d+\.webp$/)?.[1]).filter(Boolean))]
const photos = {}, maps = {}
for (const id of ids) {
  const widths = files.map((f) => f.match(new RegExp(`^${id}-(\\d+)\\.webp$`))?.[1]).filter(Boolean).map(Number).sort((a, b) => a - b)
  const width = widths.find((w) => w >= (TARGET[id] ?? 1200)) ?? widths.at(-1)
  photos[id] = await embed(`public/photos/${id}-${width}.webp`, 'image/webp')
}
for (const f of await readdir('public/maps')) maps[path.parse(f).name] = await embed(`public/maps/${f}`, 'image/webp')

const shims = {
  'next/link': `import { createElement } from 'react'
    export default function Link({ href, ...rest }) { return createElement('a', { href: '#' + href, ...rest }) }`,
  'next/navigation': `import { useSyncExternalStore } from 'react'
    const read = () => (location.hash.startsWith('#/') ? location.hash.slice(1) : '/')
    const subs = new Set(), tell = () => subs.forEach((f) => f())
    let path = read()
    addEventListener('hashchange', () => { if (!location.hash || location.hash.startsWith('#/')) { path = read(); tell() } })
    const router = { push(href) { path = href.split('#')[0]; try { location.hash = path } catch {} tell() } }
    export const useRouter = () => router
    export const usePathname = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => path)`,
  '@/lib/assets': `const photos = ${JSON.stringify(photos)}, maps = ${JSON.stringify(maps)}
    export const photoUrl = (id) => photos[id], bestSource = photoUrl, mapSource = (id) => maps[id], srcSet = () => undefined`,
}
const entry = `import { useEffect } from 'react'
  import { createRoot } from 'react-dom/client'
  import { usePathname } from 'next/navigation'
  import { Shell } from '@/components/shell/Shell'
  import { HomePage } from '@/components/pages/HomePage'
  import { MenuPage } from '@/components/pages/MenuPage'
  import { AboutPage } from '@/components/pages/AboutPage'
  import { GalleryPage } from '@/components/pages/GalleryPage'
  import { ReservationPage } from '@/components/pages/ReservationPage'
  import { ContactPage } from '@/components/pages/ContactPage'
  import NotFound from '@/app/not-found'
  // The address already holds the page name here, so sections of a page must not overwrite it
  history.replaceState = () => {}
  const pages = { '/': [HomePage], '/menu': [MenuPage, 'Menu'], '/about': [AboutPage, 'About'], '/gallery': [GalleryPage, 'Gallery'], '/reservation': [ReservationPage, 'Reservation'], '/contact': [ContactPage, 'Contact'] }
  function App() {
    const path = usePathname().replace(/(.)\\/+$/, '$1')
    const [Page, title] = pages[path] ?? [NotFound, 'Page not found']
    useEffect(() => { document.title = title ? title + ' | Mlýnec, Prague' : 'Mlýnec | Restaurant beside Charles Bridge, Prague' }, [title])
    return <Shell><Page key={path} /></Shell>
  }
  createRoot(document.getElementById('root')).render(<App />)`

const { outputFiles } = await build({
  stdin: { contents: entry, loader: 'tsx', resolveDir: process.cwd() },
  bundle: true, write: false, minify: true, format: 'iife', target: 'es2022', jsx: 'automatic', logLevel: 'error',
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_BASE_PATH': '""', 'process.env.NEXT_PUBLIC_SITE_URL': '""' },
  plugins: [{
    name: 'shims',
    setup(b) {
      b.onResolve({ filter: /^(next\/link|next\/navigation|@\/lib\/assets)$/ }, (a) => ({ path: a.path, namespace: 'shim' }))
      b.onLoad({ filter: /.*/, namespace: 'shim' }, (a) => ({ contents: shims[a.path], loader: 'js', resolveDir: process.cwd() }))
    },
  }],
})
const js = outputFiles[0].text.replaceAll('</script', '<\\/script')

await mkdir(path.dirname(OUT), { recursive: true })
await writeFile(OUT, `<!doctype html>
<html lang="en" class="${fontClasses}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0a0b0a">
<title>Mlýnec | Restaurant beside Charles Bridge, Prague</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<noscript><p style="padding:2rem;color:#efe7d2">This preview needs JavaScript.</p></noscript>
<script>${js}</script>
</body>
</html>
`)
console.log(OUT, `${((css.length + js.length) / 1e6).toFixed(1)} MB`)
