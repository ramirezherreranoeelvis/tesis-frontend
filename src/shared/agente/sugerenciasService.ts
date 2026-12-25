import { datosDe, partesDe, type Dato } from '../lib/lecturas'
import type { Pregunta } from '../tipos'
import type { Fuente } from './fuentesService'

/* Propone preguntas con frases de la misma lectura. No usa inteligencia artificial: tapa un dato o el final de una frase.
   Las que llevan nota las revisa el docente antes de aprobar. Las de práctica las usa el agente directamente. */
const OPCIONES = 3, MAXIMO = 8
interface Frase { texto: string; parte: number; datos: Dato[] }

const unicos = (l: string[]) => [...new Set(l)]
/* Fechas y números parecidos, por si en la lectura no hay otros para comparar. */
const parecidos = (t: string, saltos: number[]) => saltos.map(n => t.replace(/\d+(?!.*\d)/, x => String(Math.max(1, Number(x) + n)))).filter(x => x !== t && /\d/.test(t))
const DEFINE = /^((?:(?:El|La|Los|Las|Un|Una) )?[\p{L}\d’' -]{3,60}?) (es|son|era|eran|fue|fueron) (?!que\b|cuando\b)(.{12,120})\.$/u

function deDefinicion(f: Frase, todas: Frase[]): Omit<Pregunta, 'uso'> | null {
  const m = DEFINE.exec(f.texto)
  if (!m) return null
  const plural = /^(son|eran|fueron)$/.test(m[2]), otros = todas.filter(x => x !== f).flatMap(x => { const o = DEFINE.exec(x.texto); return o && /^(son|eran|fueron)$/.test(o[2]) === plural ? [o[3]] : [] })
  if (otros.length < OPCIONES - 1) return null
  return { enunciado: `Según la lectura, ¿cómo termina la frase «${m[1]} ${m[2]}…»?`, opciones: [m[3], ...otros.slice(0, OPCIONES - 1)], correcta: 0, cita: f.texto, pista: '' }
}
const PIDE = { fecha: '¿Qué fecha completa la frase?', nombre: '¿Qué nombre completa la frase?', numero: '¿Qué número completa la frase?' }
function deDato(f: Frase, todas: Frase[], tipo: Dato['tipo']): Omit<Pregunta, 'uso'> | null {
  const d = f.datos.find(x => x.tipo === tipo)
  if (!d) return null
  const deEsta = f.datos.map(x => x.texto), palabras = (t: string) => t.split(' ').length
  const otros = unicos(todas.flatMap(x => x.datos.filter(y => y.tipo === tipo).map(y => y.texto))).filter(t => !deEsta.some(x => x.includes(t) || t.includes(x)) && (tipo === 'nombre' || palabras(t) === palabras(d.texto)))
    /* Primero los de largo parecido: un lugar se compara con lugares y una persona con personas. */
    .sort((x, y) => Math.abs(palabras(x) - palabras(d.texto)) - Math.abs(palabras(y) - palabras(d.texto)))
  const opciones = unicos([d.texto, ...otros, ...tipo === 'fecha' ? parecidos(d.texto, [3, -5]) : tipo === 'numero' ? parecidos(d.texto, [5, 10]) : []]).slice(0, OPCIONES)
  if (opciones.length < 2) return null
  return { enunciado: `${PIDE[tipo]} «${f.texto.slice(0, d.desde)}_____${f.texto.slice(d.desde + d.texto.length)}»`, opciones, correcta: 0, cita: f.texto, pista: '' }
}

export function sugerir(contenido: string, ya: Pregunta[] = []): Pregunta[] {
  const partes = partesDe(contenido), frases = partes.flatMap((p, i) => p.map(texto => ({ texto, parte: i + 1, datos: datosDe(texto) }))).filter(f => f.texto.length >= 30 && f.texto.length <= 220 && !/[?¿]/.test(f.texto))
  const libres = frases.filter(f => !ya.some(p => p.cita.includes(f.texto)))
  const listas = libres.flatMap(f => { const p = deDefinicion(f, frases) ?? deDato(f, frases, 'fecha') ?? deDato(f, frases, 'nombre') ?? deDato(f, frases, 'numero'); return p && p.enunciado.length <= 300 && p.opciones.every(o => o.length <= 200) ? [{ ...p, parte: f.parte }] : [] })
  /* Una por parte, después la segunda de cada parte: así las preguntas recorren toda la lectura. */
  const puesto = new Map<number, number>(), vueltas = listas.map(p => { const v = puesto.get(p.parte) ?? 0; puesto.set(p.parte, v + 1); return { ...p, v } })
  return vueltas.sort((a, b) => a.v - b.v || a.parte - b.parte).slice(0, MAXIMO).map(({ enunciado, opciones, correcta, cita, pista }, i) => ({ enunciado, opciones, correcta, cita, pista, uso: i % 2 ? 'evaluar' : 'practicar' }))
}

/* Preguntas de los documentos de clase. Primero lo de esta sesión. Solo sirven oraciones completas: un título o un renglón suelto no se pregunta. */
export interface PreguntaDeFuente { pregunta: Pregunta; fuente: Fuente }
const POR_DOCUMENTO = 5, EN_TOTAL = 20
export const preguntasDeFuentes = (fuentes: Fuente[]): PreguntaDeFuente[] => fuentes.filter(f => f.practica).flatMap(fuente => sugerir(fuente.contenido).filter(p => /^[\p{Lu}¡«"\d].*\.$/su.test(p.cita)).slice(0, POR_DOCUMENTO).map(p => ({ fuente, pregunta: { ...p, uso: 'practicar' as const } }))).slice(0, EN_TOTAL)
