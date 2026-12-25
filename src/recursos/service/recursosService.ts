import { TEMAS_MATE } from '@/shared/constantes'
import { agrupar } from '@/shared/lib/texto'
import type { Curso, Pregunta, TemaMate, TipoRecurso } from '@/shared/tipos'

export type EstadoRecurso = 'borrador' | 'aprobado' | 'retirado'
export interface Recurso {
  id: string; area: string; tipo: TipoRecurso; tema: TemaMate | null; necesidad: string; titulo: string; competencia: string; fuente: string
  contenido: string; preguntas: Pregunta[]; estado: EstadoRecurso; version: number
}
export type Resumen = Omit<Recurso, 'contenido' | 'preguntas' | 'fuente'> & { preguntas: number }
export interface CuerpoRecurso { area: string; tipo: TipoRecurso; tema: TemaMate | null; necesidad: string; titulo: string; competencia: string; fuente: string; contenido: string; preguntas: Pregunta[]; aprobar: boolean }

export const CONTENIDO_MAX = 20000
export const PREGUNTA: Pregunta = { enunciado: '', opciones: ['', '', ''], correcta: 0, cita: '', pista: '', uso: 'practicar' }
export const nuevo = (area: string, tipo: TipoRecurso = 'lectura'): Recurso => ({ id: '', area, tipo, tema: tipo === 'lectura' ? null : 'ecuacion', necesidad: '', titulo: '', competencia: '', fuente: '', contenido: '', preguntas: [], estado: 'borrador', version: 0 })

/* Los cursos que dicta, sin repetir los que tiene en varias secciones. */
export const areasDe = (cursos: Curso[], docente: string) => [...new Set(cursos.filter(c => c.docenteId === docente).map(c => c.nombre))]
export const porArea = (lista: Resumen[]) => [...agrupar(lista, r => r.area)].map(([area, recursos]) => ({ area, recursos }))

/* Lo mismo que revisa la base, pero con el mensaje antes de enviar. */
export function prepararRecurso(c: Omit<CuerpoRecurso, 'preguntas' | 'tema'> & { tema: string; preguntas: string }): CuerpoRecurso {
  const esLectura = c.tipo === 'lectura', tema = c.tema in TEMAS_MATE ? c.tema as TemaMate : null
  if (!c.area) throw new Error('Elige el curso.')
  if (!c.titulo || !c.contenido) throw new Error('Completa el título y el contenido.')
  if (c.contenido.length > CONTENIDO_MAX) throw new Error('El texto es muy largo. Divídelo en dos lecturas.')
  if (!esLectura && !tema) throw new Error('Elige para qué tema sirve.')
  const preguntas = esLectura ? (JSON.parse(c.preguntas || '[]') as Pregunta[]).map(p => limpiarPregunta(p, c.contenido)) : []
  if (c.aprobar && esLectura) revisarPreguntas(c.contenido, preguntas)
  return { ...c, tema: esLectura ? null : tema, necesidad: esLectura ? '' : c.necesidad, preguntas }
}
/* Quita las opciones vacías sin perder cuál es la correcta. */
function limpiarPregunta(p: Pregunta, contenido: string): Pregunta {
  if (p.abierta) return { enunciado: p.enunciado.trim(), pista: p.pista.trim(), cita: contenido.includes(p.cita) ? p.cita : '', opciones: [], correcta: 0, uso: 'evaluar', abierta: true }
  const correcta = p.opciones[p.correcta], opciones = p.opciones.map(o => o.trim()).filter(Boolean)
  return { ...p, enunciado: p.enunciado.trim(), pista: p.pista.trim(), opciones, correcta: Math.max(0, opciones.indexOf(correcta?.trim() ?? '')) }
}
function revisarPreguntas(contenido: string, preguntas: Pregunta[]) {
  for (const [i, p] of preguntas.entries()) {
    if (!p.enunciado) throw new Error(`Escribe la pregunta ${i + 1} o quítala.`)
    if (p.abierta) continue
    if (p.opciones.length < 2) throw new Error(`La pregunta ${i + 1} necesita al menos dos opciones.`)
    if (new Set(p.opciones.map(o => o.toLowerCase())).size < p.opciones.length) throw new Error(`La pregunta ${i + 1} tiene dos opciones iguales.`)
    if (!p.cita || !contenido.includes(p.cita)) throw new Error(`Elige la frase de la lectura que responde la pregunta ${i + 1}.`)
  }
  const evaluar = preguntas.filter(p => p.uso === 'evaluar').length
  if (!evaluar) throw new Error('Para aprobar la lectura necesitas al menos una pregunta para evaluar.')
  if (evaluar > 10) throw new Error('Puede haber hasta 10 preguntas para evaluar.')
}
