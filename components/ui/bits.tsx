import type { ReactNode, ElementType, CSSProperties } from 'react'

export const vars = (v: Record<string, string | number>) => v as CSSProperties

export function Orn({ children, as: T = 'h2', id, className = '' }: { children: ReactNode; as?: ElementType; id?: string; className?: string }) {
  return <T id={id} className={`orn ${className}`}><i aria-hidden /><span>{children}</span><i aria-hidden /></T>
}

/** Two copies of a label; the second rolls in on hover. */
export function Roll({ children }: { children: string }) {
  return <span className="roll"><span>{children}</span><span aria-hidden>{children}</span></span>
}

export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg className={className} width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" aria-hidden>
      <path d="M0 5h12.4M7.6 .8 12.6 5 7.6 9.2Z" strokeLinejoin="round" />
    </svg>
  )
}

/* Lucide no longer ships brand marks, so these three are drawn to match its line weight. */
const line = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, 'aria-hidden': true } as const
export const InstagramIcon = () => <svg {...line}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></svg>
export const FacebookIcon = () => <svg {...line}><path d="M14.5 21v-7.2h2.7l.6-3.3h-3.3V8.4c0-1 .5-1.9 2-1.9h1.4V3.6c-.6-.1-1.4-.2-2.3-.2-2.6 0-4.3 1.6-4.3 4.4v2.7H8.6v3.3h2.7V21" strokeLinejoin="round" /></svg>
