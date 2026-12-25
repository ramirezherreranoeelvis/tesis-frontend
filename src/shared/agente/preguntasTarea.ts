import { frasesDe } from '../lib/lecturas'
import { leerTarea } from '../lib/temas'
import { sinTildes } from '../lib/texto'
import type { TemaMate, TipoEntrega } from '../tipos'

/* Separa las preguntas de una tarea y dice, con reglas, qué ayuda le toca a cada una. Las evaluaciones no pasan por aquí: no llevan ayuda.
   resolver: ejemplos parecidos. investigar: cómo buscar en fuentes confiables. elegir: no se reconoce y decide el alumno. */
export type TipoAyuda = 'resolver' | 'investigar' | 'elegir'
export interface PreguntaTarea { texto: string; tipo: TipoAyuda; tema: TemaMate | null }

const MAXIMO = 20, LARGO = 300
const NUMERADA = /^\s*(?:\d{1,2}[.)]|[a-hA-H]\)|[-•*])\s+/
const INVESTIGA = /\b(investig\w+|averigu\w+|indag\w+|recopil\w+|entrevist\w+|busca(r|n)?\b.{0,25}\b(informacion|datos|noticias?|imagenes|internet|libros?|biblioteca|fuentes?)|consulta(r)?\b.{0,25}\b(fuentes?|libros?|internet))\b/
const RESUELVE = /\b(resuelve|calcula|halla|responde|explica|compara|ordena|identifica|menciona|resume|analiza|indica|senala|subraya|clasifica|define|describe|representa|pinta|colorea|encuentra|di)\b/
const HACE = /\b(escribe|dibuja|elabora|redacta|opina|completa|prepara|crea|inventa|lee|haz)\b/
/* «Resuelve los ejercicios del agente» o «responde las preguntas» no son una pregunta. */
const GENERICA = /\bagente\b|\bresponde\w* (a )?(las|estas|todas las|cada) preguntas?\b|\bsube (una|la|tu) foto\b/

function ayudaPara(texto: string, contexto: string, mate: boolean): PreguntaTarea {
  const t = sinTildes(texto), c = sinTildes(contexto), tema = mate ? leerTarea(texto).tema ?? leerTarea(`${contexto} ${texto}`).tema : null
  return { texto: texto.slice(0, LARGO), tema, tipo: INVESTIGA.test(t) || INVESTIGA.test(c) ? 'investigar' : tema || t.includes('?') || RESUELVE.test(t) || RESUELVE.test(c) ? 'resolver' : 'elegir' }
}
/* deArchivo: en una ficha hay mucho texto que no es pregunta, así que solo cuenta lo numerado como pregunta o lo que lleva «¿». */
function deTexto(texto: string, mate: boolean, deArchivo: boolean): PreguntaTarea[] {
  let contexto = ''
  return texto.split('\n').flatMap(linea => {
    const numerada = NUMERADA.test(linea), limpia = linea.replace(NUMERADA, '').trim()
    if (!limpia) return []
    if (/:$/.test(limpia) && !limpia.includes('?')) { contexto = limpia; return [] }
    const { datos } = mate ? leerTarea(limpia) : { datos: [] }
    /* «Calcula 2/3 de 18 y 3/4 de 20» son dos ejercicios. */
    if (datos.length > 1 && !deArchivo) return datos.map(d => ayudaPara(d.replace(/([+=])/g, ' $1 '), contexto, mate))
    const sirve = (f: string) => f.includes('?') || !GENERICA.test(sinTildes(f)) && (deArchivo ? numerada && (RESUELVE.test(sinTildes(f)) || HACE.test(sinTildes(f)) || INVESTIGA.test(sinTildes(f))) : numerada || datos.length > 0 || [INVESTIGA, RESUELVE, HACE].some(r => r.test(sinTildes(f))))
    return (numerada ? [limpia] : frasesDe(limpia)).filter(sirve).map(f => ayudaPara(f, contexto, mate))
  })
}
/* Si la tarea son los ejercicios del agente, ahí mismo tiene su ayuda. */
export function separarPreguntas(t: { texto: string; archivos: { texto: string }[]; entrega: TipoEntrega; curso: string }): PreguntaTarea[] {
  if (t.entrega === 'ejercicios') return []
  const mate = t.curso === 'Matemática', todas = [...deTexto(t.texto, mate, false), ...t.archivos.flatMap(a => deTexto(a.texto, mate, true))]
  return todas.filter((p, i) => todas.findIndex(q => q.texto === p.texto) === i).slice(0, MAXIMO)
}
/* Matemática abre el tutor con ejemplos del mismo tema. Lo demás abre la página de ayuda. n empieza en 1. */
export const enlaceAyuda = (tarea: string, n: number, p: PreguntaTarea) => `/tarea/${tarea}/ayuda/${n}${p.tema && p.tipo === 'resolver' ? '/ejemplos' : ''}`
