import { sinTildes } from './texto'

/* Trata el texto de una lectura solo con reglas. Nunca agrega ni cambia palabras: siempre devuelve pedazos exactos del texto. */

/* Un punto que no termina la oración: «Sr.», «a. C.», «J. Basadre», «N.º». */
const ABREVIATURA = /(?:(?<!\p{L})(?:Sr|Sra|Srta|Dr|Dra|Ud|Uds|art|núm|pág|aprox|gral|cap|Sto|Sta|San|Av|Jr|vs)|(?<!\p{L})\p{Lu}|(?<!\p{L})[ad]\. ?C|(?<!\p{L})[ad])\.$/iu
const CORTE = /(?<=[.!?…][»"”)]?)\s+(?=[\p{Lu}¿¡«"“—(\d-])/gu

/* Las oraciones de un párrafo, tal como están escritas. */
export function frasesDe(parrafo: string): string[] {
  const frases: string[] = []
  let desde = 0
  for (const m of parrafo.matchAll(CORTE)) {
    if (ABREVIATURA.test(parrafo.slice(desde, m.index))) continue
    frases.push(parrafo.slice(desde, m.index)); desde = m.index + m[0].length
  }
  return [...frases, parrafo.slice(desde)].map(f => f.trim()).filter(Boolean)
}
/* Divide la lectura en partes cortas para leerlas de una en una. Un título corto se queda con el párrafo que sigue. */
const LARGO = 520, CORTO = 160
export function partesDe(contenido: string): string[][] {
  const partes: string[][] = [], mide = (p: string[]) => p.join(' ').length
  for (const parrafo of contenido.split(/\r?\n+/)) {
    let actual: string[] = []
    for (const f of frasesDe(parrafo)) {
      if (actual.length && mide(actual) + f.length > LARGO) { partes.push(actual); actual = [] }
      actual.push(f)
    }
    if (!actual.length) continue
    const antes = partes.at(-1)
    if (antes && mide(antes) < CORTO && mide(antes) + mide(actual) <= LARGO) antes.push(...actual); else partes.push(actual)
  }
  return partes
}
/* En qué parte está una frase. Las partes se cuentan desde 1; 0 es que no está. */
export const parteDe = (partes: string[][], cita: string) => partes.findIndex(p => p.some(f => f.includes(cita) || cita.includes(f))) + 1

export type TipoDato = 'fecha' | 'numero' | 'nombre'
export interface Dato { tipo: TipoDato; texto: string; desde: number }
const MES = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|setiembre|septiembre|octubre|noviembre|diciembre'
const FECHA = new RegExp(`(?<![\\p{L}\\d])(?:\\d{1,2} de (?:${MES})(?: del? \\d{3,4})?|(?:${MES}) del? \\d{3,4}|siglos? [IVX]+|\\d{1,4} [ad]\\. ?C\\.?|(?:1\\d{3}|20\\d{2})(?![\\d,.]\\d| ?(?:metros|km|soles|personas|años|kil)))(?![\\p{L}\\d])`, 'giu')
const NUMERO = /(?<![\p{L}\d.,])\d+(?:[.,\s]\d{3})*(?:[.,]\d+)?(?: ?%| (?:mil|millones))?(?![\p{L}\d])/gu
const NOMBRE = /(?<![\p{L}])\p{Lu}[\p{L}’'-]+(?: (?:(?:de|del|de la|de los|y) )?\p{Lu}[\p{L}’'-]+)*/gu
const COMUNES = new Set('el la los las un una unos unas en de del al a con por para pero y o si no se su sus es fue era son eran este esta estos estas ese esa esos esas aquel aquella cuando donde como que quien cada entre sobre desde hasta tras segun sin ademas tambien asi luego despues antes entonces durante mientras aunque porque sin embargo muchos muchas algunos algunas todos todas otro otra otros otras hoy ayer nunca siempre allí ahi aqui lo le les ya mas todo nada'.split(' ').map(sinTildes))

const TITULOS = new Set(['Dr', 'Dra', 'Sr', 'Sra', 'Srta', 'Ud', 'Uds', 'Av', 'Jr'])
/* Fechas, números y nombres propios de una frase. La primera palabra solo cuenta como nombre si no es una palabra común. */
export function datosDe(frase: string): Dato[] {
  const datos: Dato[] = []
  const agregar = (tipo: TipoDato, texto: string, desde: number) => { if (!datos.some(d => desde < d.desde + d.texto.length && d.desde < desde + texto.length)) datos.push({ tipo, texto, desde }) }
  for (const m of frase.matchAll(FECHA)) agregar('fecha', m[0], m.index)
  for (const m of frase.matchAll(NUMERO)) agregar('numero', m[0], m.index)
  for (const m of frase.matchAll(NOMBRE)) {
    const [primera, ...resto] = m[0].split(' ')
    const inicio = m.index === 0 || /[«"“(¿¡—]\s*$/.test(frase.slice(0, m.index)), enlace = /^(?:de la|de los|del|de|y) /.exec(resto.join(' '))?.[0]
    /* Al empezar la frase, «Venía de Chile» no es un nombre, pero «Chile» sí. */
    if (!COMUNES.has(sinTildes(primera)) && !(inicio && (enlace || !resto.length))) { if (!TITULOS.has(m[0])) agregar('nombre', m[0], m.index) }
    else if (resto.length) { const nombre = resto.join(' ').slice(enlace?.length ?? 0); if (!TITULOS.has(nombre)) agregar('nombre', nombre, m.index + m[0].length - nombre.length) }
  }
  return datos.sort((a, b) => a.desde - b.desde)
}

/* Palabras con significado, sin tildes ni palabras de relleno. */
const RELLENO = new Set([...COMUNES, ...'que cual cuales quien quienes cuando cuanto cuanta cuantos cuantas donde adonde como porque ha han hay habia fueron ser sido estar esta estaba tiene tenia tuvo hace hizo hacia dice decir significa llama llamaba llamo me mi mis te tu tus nos eso esto muy tan puede podia lectura texto historia cuento leccion pregunta respuesta favor lugar ano fecha dia epoca quiero saber sabes dime explica explicame'.split(' ')])
export const palabrasDe = (texto: string) => [...new Set(sinTildes(texto).match(/[\p{L}\d]+/gu) ?? [])].filter(p => (p.length > 2 || /\d/.test(p)) && !RELLENO.has(p))
/* «mensaje» y «mensajeros» cuentan como la misma palabra: comparten el inicio. */
export function parecidas(a: string, b: string) {
  if (a === b) return true
  if (/\d/.test(a + b)) return false
  const corta = Math.min(a.length, b.length)
  let iguales = 0
  while (iguales < corta && a[iguales] === b[iguales]) iguales++
  return iguales >= Math.max(4, corta - (corta > 9 ? 3 : 2)) && Math.max(a.length, b.length) - iguales <= 5
}
