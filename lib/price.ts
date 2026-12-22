const group = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
export const crowns = (n: number) => `${group(n)}\u00a0Kč`
export const euros = (n: number) => `€${n}`
