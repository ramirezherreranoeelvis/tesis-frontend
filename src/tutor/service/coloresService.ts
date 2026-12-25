import type { CSSProperties } from 'react'

/* Cada fracción tiene siempre el color de su denominador. */
const COLOR: Record<number, string> = { 1: '#8a94a6', 2: '#dc1f2b', 3: '#57a83a', 4: '#7d4fb5', 5: '#e0a800', 6: '#1f7a4d', 7: '#4a5568', 8: '#9a6240', 9: '#2463c9' }
export const color = (d: number) => COLOR[d] ?? '#e5702a'
export const deColor = (d: number) => ({ '--c': color(d) }) as CSSProperties
