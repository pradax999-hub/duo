import type { CSSProperties } from 'react'
import { photos, photoSize, type PhotoId } from '@/content/photos'
import { photoUrl, srcSet } from '@/lib/assets'

type Props = { id: PhotoId; sizes: string; className?: string; priority?: boolean; alt?: string; style?: CSSProperties }

/** Responsive picture: AVIF first, WebP next, blurred preview while it loads. */
export function Picture({ id, sizes, className, priority, alt, style }: Props) {
  const { w, h, widths, blur } = photoSize(id)
  const mid = widths[Math.min(1, widths.length - 1)]
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcSet(id, 'avif')} sizes={sizes} />
      <img
        src={photoUrl(id, mid, 'webp')} srcSet={srcSet(id, 'webp')} sizes={sizes} width={w} height={h}
        alt={alt ?? photos[id].alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}
        decoding="async" draggable={false} style={{ backgroundImage: `url(${blur})`, backgroundSize: 'cover', ...style }}
      />
    </picture>
  )
}
