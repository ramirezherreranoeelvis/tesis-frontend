import { frasesDe, palabrasDe } from '../lib/lecturas'
import { sinTildes } from '../lib/texto'
import { coincide, type Hallazgo } from './busquedaService'
import { origenDe, type Fuente } from './fuentesService'
import { unirFrases } from './sinonimosService'

/* Prepara lo que se le manda a la IA y revisa lo que devuelve. La IA entiende y explica; aquí se decide si su respuesta se muestra.
   Si algo no cuadra con los documentos, devuelve null y el agente sigue con sus reglas. */
export type Trabajo = 'duda' | 'guia' | 'ejemplo'
export interface Fragmento { documento: string; texto: string }
export interface Pedido { trabajo: Trabajo; pregunta: string; fragmentos: Fragmento[] }
export interface Explicacion { explicacion: string; frases: Hallazgo[] }
export interface GuiaIa { palabras: string[]; preguntas: string[] }
export interface EjemploIa { pregunta: string; pide: string; frase: string; origen: string; respuesta: string }

/* Unos 3000 tokens. Menos texto cuesta menos y distrae menos. */
const LETRAS = 9000, PREGUNTA = 300
/* Manda solo las partes que más se parecen a la pregunta, en su orden. sin: frases que no se mandan porque responden la tarea. */
export function armarPedido(trabajo: Trabajo, pregunta: string, fuentes: Fuente[], sin: string[] = []): Pedido {
  const palabras = palabrasDe(unirFrases(pregunta))
  const partes = fuentes.flatMap(f => f.partes.map(p => ({ documento: origenDe(f), texto: p.filter(x => !sin.includes(x)).join(' ') }))).filter(p => p.texto).map((p, i) => {
    const tiene = palabrasDe(unirFrases(p.texto))
    return { ...p, i, puntos: palabras.reduce((s, x) => s + Math.max(0, ...tiene.map(t => coincide(x, t))), 0) }
  })
  let quedan = LETRAS
  const elegidas = [...partes].sort((a, b) => b.puntos - a.puntos || a.i - b.i).filter(p => { const cabe = p.texto.length <= quedan; if (cabe) quedan -= p.texto.length; return cabe })
  return { trabajo, pregunta: pregunta.slice(0, PREGUNTA), fragmentos: elegidas.sort((a, b) => a.i - b.i).map(({ documento, texto }) => ({ documento, texto })) }
}

/* ---- El candado: lo que la IA escribe solo pasa si cumple todo esto ---- */
const PERSONAJE = /https?:|www\.|\.(com|org|net)\b|[*#`]|\b(inteligencia artificial|modelo de lenguaje|chatgpt|openai|claude|anthropic|gemini|prompt|mis (instrucciones|reglas)|soy (una?|el|la) (ia|robot|persona|humano|humana))\b/g
const numerosDe = (t: string) => t.match(/\d+(?:[.,\s]\d{3})*(?:[.,]\d+)?/g) ?? []
/* No sale del personaje, no pone enlaces y no trae números que no estén en lo que recibió. */
function enPersonaje(texto: string, p: Pedido): boolean {
  const base = [p.pregunta, ...p.fragmentos.map(f => f.texto)].join(' '), numeros = new Set(numerosDe(base)), conoce = sinTildes(base)
  return numerosDe(texto).every(n => numeros.has(n)) && (sinTildes(texto).match(PERSONAJE) ?? []).every(x => conoce.includes(x))
}
const limpiar = (x: unknown) => typeof x === 'string' ? x.replace(/\s+/g, ' ').trim() : ''
const textos = (x: unknown) => Array.isArray(x) ? [...new Set(x.map(limpiar).filter(Boolean))] : []
const campos = (x: unknown) => (typeof x === 'object' && x ? x : {}) as Record<string, unknown>
/* Dónde está una cita. Tiene que ser una frase exacta de un documento que se le mandó. */
function ubicar(cita: string, p: Pedido, fuentes: Fuente[]): Hallazgo | null {
  const buscada = cita.replace(/^[«"“]+|[»"”]+$/g, '')
  if (buscada.length < 8 || !p.fragmentos.some(f => f.texto.includes(buscada))) return null
  for (const f of fuentes) { const i = f.partes.findIndex(x => x.join(' ').includes(buscada)); if (i >= 0) return { frase: buscada, parte: i + 1, origen: origenDe(f) } }
  return null
}

export function leerExplicacion(x: unknown, p: Pedido, fuentes: Fuente[]): Explicacion | null {
  const r = campos(x), explicacion = limpiar(r.explicacion), frases = textos(r.citas).flatMap(c => ubicar(c, p, fuentes) ?? []).slice(0, 2)
  return r.encontrado === true && explicacion && explicacion.length <= 500 && frases.length && enPersonaje(explicacion, p) ? { explicacion, frases } : null
}
export function leerGuia(x: unknown, p: Pedido): GuiaIa | null {
  const r = campos(x), palabras = textos(r.palabras).filter(t => t.length <= 40).slice(0, 5), preguntas = textos(r.preguntas).filter(t => t.length <= 160 && t.endsWith('?')).slice(0, 3)
  /* Los números se comparan solo con la pregunta: uno sacado de un documento podría ser la respuesta. */
  return r.sirve === true && palabras.length >= 2 && preguntas.length >= 2 && enPersonaje([...palabras, ...preguntas].join(' '), { ...p, fragmentos: [] }) ? { palabras, preguntas } : null
}
export function leerEjemplo(x: unknown, p: Pedido, fuentes: Fuente[]): EjemploIa | null {
  const r = campos(x), [pregunta, pide, respuesta] = [r.pregunta, r.pide, r.respuesta].map(limpiar), lugar = ubicar(limpiar(r.frase), p, fuentes)
  if (r.sirve !== true || !lugar || !pregunta.endsWith('?') || pregunta.length > 200 || !pide || pide.length > 60 || !respuesta || !lugar.frase.includes(respuesta)) return null
  if (sinTildes(pregunta).includes(sinTildes(respuesta)) || sinTildes(pregunta) === sinTildes(p.pregunta) || !enPersonaje(`${pregunta} ${pide}`, p)) return null
  /* Se muestra la oración completa, aunque la IA haya copiado un pedazo. */
  const frase = p.fragmentos.flatMap(f => frasesDe(f.texto)).find(f => f.includes(lugar.frase)) ?? lugar.frase
  return { pregunta, pide: pide.replace(/\.$/, ''), frase, origen: lugar.origen ?? '', respuesta }
}
