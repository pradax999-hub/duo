// Builds every responsive image the site uses from the masters in /photos.
//   npm run images            everything
//   npm run images -- --maps  only the motion maps (seconds)
// Replace a master (same file name) and run it again to swap in the restaurant's own photography.
import sharp from 'sharp'
import { readdir, mkdir, writeFile, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

const SRC = 'photos', OUT = 'public/photos', MAPS = 'public/maps'
const WIDTHS = [480, 800, 1200, 1800, 2400]

// Crops cut from a master. Box is [x, y, width, height] as fractions of the frame.
const CROPS = {
  'table':     { from: 'room',    box: [0.500, 0.655, 0.330, 0.345] },
  'columns':   { from: 'room',    box: [0.135, 0.090, 0.430, 0.500] },
  'greenwall': { from: 'room',    box: [0.600, 0.020, 0.400, 0.596] },
  'pour':      { from: 'kitchen', box: [0.395, 0.545, 0.340, 0.390] },
  'arch':      { from: 'window',  box: [0.415, 0.010, 0.340, 0.500] },
  'candle':    { from: 'window',  box: [0.600, 0.590, 0.360, 0.400] },
}

/* Motion maps: one small texture per photo, read by the shader in components/stage.
   red   = moving medium (river ripples, or rising smoke and steam)
   green = depth, 0 far to 1 near, used for the pointer parallax
   blue  = live light (candle, lamp), used for the flicker
   Shapes are SVG in the photo's own pixel space, so they are easy to redraw. */
const p = (pts, f = '#fff') => `<polygon points="${pts}" fill="${f}"/>`
const e = (cx, cy, rx, ry, f = '#fff') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"/>`
const ramp = (y0, y1, a = 0, b = 1) =>
  `<defs><linearGradient id="r" x1="0" x2="0" y1="${y0}" y2="${y1}" gradientUnits="userSpaceOnUse"><stop stop-color="${g(a)}"/><stop offset="1" stop-color="${g(b)}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#r)"/>`
const g = (v) => { const h = Math.round(v * 255); return `rgb(${h},${h},${h})` }
const plate = (y0) => ramp(y0, 1152, 0, 1)

const MAPSPEC = {
  window: { size: [1264, 848], fluid: 'water',
    r: [3.2, p('243,386 252,386 252,684 246,686') + p('279,386 454,384 454,652 281,676')
        + p('545,388 768,388 768,395 545,398') + p('545,435 768,421 768,556 704,562 648,588 628,630 625,643 545,643')
        + p('798,418 944,410 944,592 887,598 865,581 824,563 798,560') + p('887,311 945,310 945,387 887,384')
        + p('1016,310 1080,312 1078,400 1060,432 1066,508 1130,539 1130,561 1088,574 1082,542 1052,524 1016,534')],
    g: [16, p('0,0 1264,0 1264,848 0,848', g(0)) + p('0,0 240,0 240,848 0,848', g(.42)) + p('460,0 536,0 536,690 460,690', g(.36))
        + p('950,0 1010,0 1010,610 950,610', g(.36)) + p('0,700 640,640 640,848 0,848', g(.46))
        + p('612,664 1000,600 1264,640 1264,848 1120,848 612,700', g(.82)) + e(752, 620, 128, 60, g(.6)) + p('548,730 800,790 820,848 560,848', g(.95)) + p('1140,848 1264,770 1264,848', g(1))
        + e(1041, 180, 152, 88, g(.9))],
    b: [10, e(1113, 640, 120, 74, g(.30)) + e(1113, 655, 40, 44, g(.95)) + e(1041, 251, 146, 13, g(.62)) + e(940, 690, 210, 56, g(.13))] },
  kitchen: { size: [1200, 896], fluid: 'smoke',
    r: [12, p('604,420 626,336 716,290 806,306 812,360 742,396 690,436 640,470')],
    g: [22, ramp(690, 896, .35, 1) + p('0,0 1200,0 1200,730 0,730', g(0)) + p('180,250 880,250 900,700 330,700', g(.34)) + p('440,0 760,0 780,260 430,260', g(.3)) + e(310, 130, 204, 118, g(.86)) + e(970, 130, 206, 120, g(.86)) + e(622, 770, 284, 86, g(.78))],
    b: [12, e(310, 230, 196, 14, g(.6)) + e(970, 233, 196, 14, g(.6)) + e(640, 750, 170, 46, g(.2))] },
  room: { size: [1264, 848], fluid: 'none',
    r: null,
    g: [40, `<defs><radialGradient id="v" cx=".53" cy=".47" r=".72"><stop stop-color="${g(0)}"/><stop offset=".25" stop-color="${g(.10)}"/><stop offset=".62" stop-color="${g(.55)}"/><stop offset="1" stop-color="${g(1)}"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#v)"/>`],
    b: [9, e(944, 683, 60, 46, g(.32)) + e(944, 684, 24, 26, g(.95)) + e(785, 531, 14, 14, g(.8)) + e(310, 521, 13, 12, g(.8)) + e(782, 43, 24, 13, g(.35)) + e(388, 193, 16, 10, g(.35))] },
  'pike-perch':     { size: [928, 1152], fluid: 'none',  r: null, g: [34, plate(330)], b: [22, e(722, 196, 52, 52, g(.55)) + e(536, 160, 66, 40, g(.3))] },
  'veal-tartare':   { size: [928, 1152], fluid: 'smoke',
    r: [16, p('556,330 610,292 690,206 790,150 928,84 928,300 820,318 700,328') + p('128,560 176,512 262,470 300,520 262,580 246,650 176,664 128,620')], g: [34, plate(320)], b: null },
  'foie-gras':      { size: [928, 1152], fluid: 'none',  r: null, g: [34, plate(420)], b: [22, e(553, 232, 44, 44, g(.6))] },
  'veal-schnitzel': { size: [928, 1152], fluid: 'none',  r: null, g: [34, plate(400)], b: [18, e(571, 252, 48, 62, g(.8))] },
  'fondant':        { size: [928, 1152], fluid: 'none',  r: null, g: [34, plate(520)], b: [22, e(648, 318, 46, 46, g(.5))] },
  'kulajda':        { size: [928, 1152], fluid: 'smoke',
    r: [18, p('214,60 330,0 480,60 536,200 520,392 330,392 214,404 196,230')], g: [34, plate(420)], b: [20, e(588, 256, 42, 42, g(.6))] },
}

const mapsOnly = process.argv.includes('--maps')
await mkdir(OUT, { recursive: true }); await mkdir(MAPS, { recursive: true })
if (!mapsOnly) for (const f of await readdir(OUT)) await rm(path.join(OUT, f))

const masters = (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
const manifest = {}

async function emit(name, img, w, h) {
  const widths = WIDTHS.filter((x) => x < w * 0.92).concat(w).filter((x, i, a) => a.indexOf(x) === i).slice(0, 5)
  for (const x of widths) {
    const r = img.clone().resize({ width: x, kernel: 'lanczos3' })
    if (!existsSync(`${OUT}/${name}-${x}.avif`)) await r.clone().avif({ quality: x > 1300 ? 50 : 56, effort: 5 }).toFile(`${OUT}/${name}-${x}.avif`)
    if (!existsSync(`${OUT}/${name}-${x}.webp`)) await r.clone().webp({ quality: x > 1300 ? 74 : 80, effort: 5 }).toFile(`${OUT}/${name}-${x}.webp`)
  }
  const tiny = await img.clone().resize({ width: 18 }).webp({ quality: 40 }).toBuffer()
  manifest[name] = { w, h, widths, blur: `data:image/webp;base64,${tiny.toString('base64')}` }
}

for (const f of mapsOnly ? [] : masters) {
  const name = path.parse(f).name
  const img = sharp(await sharp(`${SRC}/${f}`).removeAlpha().png().toBuffer())
  const { width, height } = await img.metadata()
  await emit(name, img, width, height)
  for (const [crop, c] of Object.entries(CROPS)) if (c.from === name) {
    const [x, y, w, h] = c.box
    const b = { left: Math.round(x * width), top: Math.round(y * height), width: Math.round(w * width), height: Math.round(h * height) }
    b.width = Math.min(b.width, width - b.left); b.height = Math.min(b.height, height - b.top)
    await emit(crop, sharp(await img.clone().extract(b).png().toBuffer()), b.width, b.height)
  }
  console.log('photo', name, `${width}x${height}`)
}

for (const [name, m] of Object.entries(MAPSPEC)) {
  const [W, H] = m.size, w = 400, h = Math.round((400 * H) / W)
  const channel = async (c) => {
    const [blur, body] = c ?? [0, '']
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#000"/>${body}</svg>`
    let s = sharp(Buffer.from(svg)).removeAlpha(); if (blur) s = s.blur(blur)
    return sharp(await s.png().toBuffer()).resize(w, h).toColourspace('b-w').extractChannel(0).raw().toBuffer()
  }
  const [r, gr, b] = await Promise.all([channel(m.r), channel(m.g), channel(m.b)])
  const px = Buffer.alloc(w * h * 3)
  for (let i = 0; i < w * h; i++) { px[i * 3] = r[i] & 0xfc; px[i * 3 + 1] = gr[i] & 0xfc; px[i * 3 + 2] = b[i] & 0xfc }
  await sharp(px, { raw: { width: w, height: h, channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile(`${MAPS}/${name}.webp`)
}

if (!mapsOnly) await writeFile('content/photos.generated.ts',
  `// Generated by scripts/images.mjs. Do not edit.\nexport const generated = ${JSON.stringify(manifest, null, 2)} as const\n`)
console.log('maps', Object.keys(MAPSPEC).length)
