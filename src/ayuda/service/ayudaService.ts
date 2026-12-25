import { buscarEnFuentes } from '@/shared/agente/busquedaService'
import { origenDe, type Fuente } from '@/shared/agente/fuentesService'
import type { PreguntaTarea } from '@/shared/agente/preguntasTarea'
import { preguntasDeFuentes } from '@/shared/agente/sugerenciasService'
import { datosDe, palabrasDe, type TipoDato } from '@/shared/lib/lecturas'
import { sinTildes } from '@/shared/lib/texto'

/* Un ejemplo resuelto con un documento de clase. Nunca usa las frases que responden la tarea. */
export interface Ejemplo { pregunta: string; pide: string; frase: string; origen: string; respuesta: string }
export interface Ayuda { pregunta: PreguntaTarea; ejemplos: Ejemplo[]; revisar: string[]; claves: string[] }

const PIDE: Record<TipoDato, string> = { fecha: 'una fecha', nombre: 'un nombre', numero: 'un número' }
const loQuePide = (t: string): TipoDato | null => /\b(cuando|en que (ano|fecha|siglo))\b/.test(t) ? 'fecha' : /\bquien(es)?\b/.test(t) ? 'nombre' : /\bcuant[oa]s?\b/.test(t) ? 'numero' : null
const ORDENES = /^(investig|dibuj|elabor|redact|compon|haz|prepar|resuelv|orden|indic|paso$|averigu|indag|busca|consult|respond|explic|menciona|escrib|describ|compar|resum|inform|fuente|libro|internet)/

export function prepararAyuda(preguntas: PreguntaTarea[], n: number, fuentes: Fuente[]): Ayuda | null {
  const pregunta = preguntas[n - 1]
  if (!pregunta) return null
  const mia = buscarEnFuentes(fuentes, pregunta.texto), prohibidas = new Set([...mia, ...preguntas.flatMap(p => buscarEnFuentes(fuentes, p.texto))].map(h => h.frase)), quiere = loQuePide(sinTildes(pregunta.texto))
  const ejemplos = preguntasDeFuentes(fuentes).filter(x => ![...prohibidas].some(f => x.pregunta.cita.includes(f) || f.includes(x.pregunta.cita))).map(({ pregunta: p, fuente }) => {
    const respuesta = p.opciones[p.correcta], tipo = datosDe(p.cita).find(d => d.texto === respuesta)?.tipo ?? null
    return { tipo, ejemplo: { pregunta: p.enunciado, pide: tipo ? PIDE[tipo] : 'cómo sigue una idea', frase: p.cita, origen: origenDe(fuente), respuesta } }
  }).sort((a, b) => Number(b.tipo === quiere) - Number(a.tipo === quiere)).map(x => x.ejemplo)
  const palabras = pregunta.texto.match(/[\p{L}\d]+/gu) ?? []
  return { pregunta, ejemplos, revisar: [...new Set(mia.map(h => h.origen ?? ''))].filter(Boolean), claves: [...new Set(palabras.filter(p => palabrasDe(p).length && !ORDENES.test(sinTildes(p))))].slice(0, 5) }
}
