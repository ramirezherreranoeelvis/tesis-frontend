import type { TemaMate } from '../tipos'
import { sinTildes } from './texto'

export interface Leida { tema: TemaMate | null; datos: string[] }

/* Lee un texto de Matemática con reglas, sin inteligencia artificial.
   Encuentra el tema y los números, para que el tutor nunca use los mismos en sus ejemplos. */
export function leerTarea(texto: string): Leida {
  const t = sinTildes(texto).replace(/−/g, '-')
  const todos = (re: RegExp, f: (m: RegExpMatchArray) => string) => [...t.matchAll(re)].map(f)
  const ecuaciones = todos(/(\d*)\s*x\s*\+\s*(\d+)\s*=\s*(\d+)/g, m => `${m[1] || 1}x+${m[2]}=${m[3]}`)
  if (ecuaciones.length) return { tema: 'ecuacion', datos: ecuaciones }
  const cantidades = todos(/(\d+)\s*\/\s*(\d+)\s+de\s+(\d+)/g, m => `${m[1]}/${m[2]} de ${m[3]}`)
  if (cantidades.length) return { tema: 'cantidad', datos: cantidades }
  const sumas = todos(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/g, m => `${m[1]}/${m[2]}+${m[3]}/${m[4]}`)
  if (sumas.length) return { tema: 'suma', datos: sumas }
  const hayFraccion = /\d+\s*\/\s*\d+|fraccion/.test(t)
  if (hayFraccion && /compar|mayor|menor|ordena/.test(t)) return { tema: 'comparar', datos: [] }
  if (hayFraccion && /pinta|colorea|represent|partes iguales|dibuja/.test(t)) return { tema: 'partes', datos: [] }
  if (hayFraccion && /suma/.test(t)) return { tema: 'suma', datos: [] }
  return { tema: /ecuacion/.test(t) ? 'ecuacion' : null, datos: [] }
}
/* Los temas que trata un documento largo, párrafo por párrafo. Si un tema no está, no se practica. */
export function temasDe(contenidos: string[]): { tema: TemaMate; datos: string[] }[] {
  const temas = new Map<TemaMate, string[]>()
  for (const parrafo of contenidos.flatMap(c => c.split('\n'))) { const { tema, datos } = leerTarea(parrafo); if (tema) temas.set(tema, [...temas.get(tema) ?? [], ...datos]) }
  return [...temas].map(([tema, datos]) => ({ tema, datos: [...new Set(datos)] }))
}
