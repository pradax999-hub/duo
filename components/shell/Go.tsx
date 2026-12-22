'use client'
import Link from 'next/link'
import type { ComponentProps, MouseEvent } from 'react'
import { useSite } from './context'

/** Internal link with the page transition. Modified clicks and no-JS still behave like a normal link. */
export function Go({ href, onClick, ...rest }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  const { go } = useSite()
  return (
    <Link
      href={href} {...rest}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault(); go(href)
      }}
    />
  )
}

/** External link. Opens in a new tab and says so to screen readers. */
export function Out({ children, ...rest }: ComponentProps<'a'>) {
  return <a target="_blank" rel="noopener noreferrer" {...rest}>{children}<span className="sr-only"> (opens in a new tab)</span></a>
}
