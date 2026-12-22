import { photoSize, type PhotoId } from '@/content/photos'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
export const photoUrl = (id: PhotoId, w: number, ext: 'avif' | 'webp') => `${base}/photos/${id}-${w}.${ext}`
export const srcSet = (id: PhotoId, ext: 'avif' | 'webp') => photoSize(id).widths.map((w) => `${photoUrl(id, w, ext)} ${w}w`).join(', ')

/** For textures: the smallest file that still covers the panel. */
export function bestSource(id: PhotoId, px: number) {
  const { widths, w, h } = photoSize(id)
  const need = px * Math.max(1, w / h) * .72
  return photoUrl(id, widths.find((x) => x >= need) ?? widths[widths.length - 1], 'webp')
}
export const mapSource = (id: PhotoId) => `${base}/maps/${id}.webp`
