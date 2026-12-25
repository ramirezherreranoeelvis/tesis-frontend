import { datosDe, frasesDe, palabrasDe, parecidas } from '../lib/lecturas'
import { sinTildes } from '../lib/texto'
import { origenDe, type Fuente } from './fuentesService'
import { sonSinonimos, unirFrases } from './sinonimosService'

/* Una frase exacta. parte se cuenta desde 1; origen es el documento de clase donde está. */
export interface Hallazgo { frase: string; parte: number; origen?: string }

/* Busca en la lectura las frases que hablan de lo que pregunta el alumno. No redacta nada: devuelve frases del texto o nada. */
const PIDE: [RegExp, (frase: string) => boolean][] = [
  [/\b(cuando|en que (ano|fecha|dia|mes|siglo|epoca))\b/, f => datosDe(f).some(d => d.tipo === 'fecha')],
  [/\b(cuant[oa]s?)\b/, f => datosDe(f).some(d => d.tipo === 'numero')],
  [/\b(quien(es)?)\b/, f => datosDe(f).some(d => d.tipo === 'nombre') || /^\p{Lu}/u.test(f)],
  [/\b(donde|en que (lugar|ciudad|pais|region))\b/, f => /\b(en|desde|hasta|hacia|cerca de|entre)\b/.test(sinTildes(f))],
  [/\b(por que|para que)\b/, f => /\b(porque|debido|pues|ya que|para|por eso|gracias a|causa)\b/.test(sinTildes(f))],
]
const MAXIMO = 2
/* La misma palabra vale más que un sinónimo. */
export const coincide = (a: string, b: string) => parecidas(a, b) ? 1 : sonSinonimos(a, b) ? .9 : 0

export function buscar(partes: string[][], duda: string): Hallazgo[] {
  const palabras = palabrasDe(unirFrases(duda)), pide = PIDE.find(([r]) => r.test(sinTildes(duda)))?.[1]
  if (!palabras.length) return []
  const frases = partes.flatMap((p, i) => p.map(frase => ({ frase, parte: i + 1, tiene: palabrasDe(unirFrases(frase)) })))
  const encuentra = palabras.map(p => frases.map(f => Math.max(0, ...f.tiene.map(t => coincide(p, t)))))
  /* Una palabra que sale en pocas frases dice más que una que sale en todas. */
  const peso = encuentra.map(e => { const n = e.filter(Boolean).length; return n ? 1 + 1 / n : 1.5 })
  /* Si alguna palabra no está en toda la lectura, hacen falta otras dos que sí estén juntas en la frase. */
  const falta = encuentra.some(e => !e.some(Boolean)), total = peso.reduce((s, p) => s + p, 0)
  const puntos = frases.map((f, i) => {
    const cubre = encuentra.reduce((s, e, k) => s + e[i] * peso[k], 0) / total, cumple = pide?.(f.frase) ?? false, tiene = encuentra.filter(e => e[i]).length
    return { ...f, cubre: falta && tiene < 2 ? 0 : cubre, cumple, puntos: cubre + (cumple ? .25 : 0) }
  })
  /* Se muestra algo solo si la frase tiene más de la mitad de lo que se pregunta, o la mitad y además el dato que pide. */
  const sirven = puntos.filter(p => p.cubre > .55 || (p.cubre >= .4 && p.cumple)).sort((a, b) => b.puntos - a.puntos)
  return sirven.filter(p => p.puntos >= sirven[0].puntos - .15).slice(0, MAXIMO).sort((a, b) => a.parte - b.parte).map(({ frase, parte }) => ({ frase, parte }))
}
/* Busca en todos los documentos de clase a la vez y dice en cuál está cada frase. */
export function buscarEnFuentes(fuentes: Fuente[], duda: string): Hallazgo[] {
  const lugares = fuentes.flatMap(f => f.partes.map((parte, i) => ({ f, parte, n: i + 1 })))
  return buscar(lugares.map(l => l.parte), duda).map(h => { const l = lugares[h.parte - 1]; return { frase: h.frase, parte: l.n, origen: origenDe(l.f) } })
}
/* Una cita puede ocupar varias frases. */
export const esLaMisma = (cita: string, frase: string) => cita.includes(frase) || frase.includes(cita) || frasesDe(cita).includes(frase)
