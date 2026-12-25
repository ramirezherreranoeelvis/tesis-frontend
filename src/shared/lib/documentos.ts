import { extension } from './texto'

/* Saca el texto de un archivo en la misma computadora, sin enviarlo a ninguna parte. Una foto o un escaneo no tienen texto. */
const LIMITE = 20 * 1024 * 1024
const NO_SE_PUDO = 'No pude leer ese archivo. Ábrelo, copia el texto y pégalo aquí.'
export const SE_LEEN = '.pdf,.docx,.pptx,.txt'

/* Un .docx y un .pptx son un zip con archivos de texto adentro. */
async function textosDelZip(datos: ArrayBuffer, sirve: RegExp): Promise<string[]> {
  const v = new DataView(datos), nombre = (desde: number, largo: number) => new TextDecoder().decode(new Uint8Array(datos, desde, largo)), hallados: [string, Promise<string>][] = []
  let fin = v.byteLength - 22
  while (fin >= 0 && v.getUint32(fin, true) !== 0x06054b50) fin--
  if (fin < 0) throw new Error(NO_SE_PUDO)
  for (let i = 0, p = v.getUint32(fin + 16, true); i < v.getUint16(fin + 10, true); i++) {
    const largo = v.getUint16(p + 28, true), ruta = nombre(p + 46, largo)
    if (sirve.test(ruta)) {
      const inicio = v.getUint32(p + 42, true), desde = inicio + 30 + v.getUint16(inicio + 26, true) + v.getUint16(inicio + 28, true), trozo = new Blob([new Uint8Array(datos, desde, v.getUint32(p + 20, true))])
      hallados.push([ruta, v.getUint16(p + 10, true) === 8 ? new Response(trozo.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : trozo.text()])
    }
    p += 46 + largo + v.getUint16(p + 30, true) + v.getUint16(p + 32, true)
  }
  if (!hallados.length) throw new Error(NO_SE_PUDO)
  return Promise.all(hallados.sort(([a], [b]) => a.localeCompare(b, 'es', { numeric: true })).map(([, t]) => t))
}
const SIGNOS: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }
const sinXml = (t: string) => t.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (todo, hex, dec, n) => hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : SIGNOS[n] ?? todo)
const deWord = (xml: string) => [...xml.matchAll(/<w:p[ >].*?<\/w:p>/gs)].map(([p]) => [...p.matchAll(/<w:t(?: [^>]*)?>(.*?)<\/w:t>|<w:(tab|br)\b[^>]*\/>/gs)].map(m => m[2] ? ' ' : sinXml(m[1])).join('')).join('\n')
const deDiapositiva = (xml: string) => [...xml.matchAll(/<a:p>.*?<\/a:p>/gs)].map(([p]) => [...p.matchAll(/<a:t>(.*?)<\/a:t>|<a:(br)\b[^>]*\/>/gs)].map(m => m[2] ? ' ' : sinXml(m[1])).join('')).join('\n')

/* Un PDF guarda renglones, no párrafos: une el renglón que quedó cortado con el que sigue. */
export function unirRenglones(renglones: string[]): string {
  const largo = Math.max(0, ...renglones.map(r => r.length)), parrafos: string[] = []
  let antes = ''
  for (const r of renglones.map(x => x.trim())) {
    const sigue = antes && r && !/[.!?:]["»”)]?$/.test(antes) && (/^[\p{Ll}\d(,;]/u.test(r) || antes.length > largo * .75) && !/^\d+[.)] /.test(r)
    if (sigue) parrafos.push(/\p{Ll}-$/u.test(antes) && /^\p{Ll}/u.test(r) ? parrafos.pop()!.slice(0, -1) + r : `${parrafos.pop()!} ${r}`); else parrafos.push(r)
    antes = r
  }
  return parrafos.join('\n')
}
/* El lector de PDF pesa: solo se descarga cuando hace falta. */
async function dePdf(datos: ArrayBuffer): Promise<string> {
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  if (typeof document !== 'undefined') GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).toString()
  const tarea = getDocument({ data: new Uint8Array(datos), verbosity: 0 }), pdf = await tarea.promise, paginas: string[] = []
  for (let n = 1; n <= pdf.numPages; n++) {
    const renglones = ['']
    for (const x of (await (await pdf.getPage(n)).getTextContent()).items) if ('str' in x) { renglones[renglones.length - 1] += x.str; if (x.hasEOL) renglones.push('') }
    paginas.push(unirRenglones(renglones))
  }
  await tarea.destroy()
  return paginas.join('\n')
}

/* Quita los espacios repetidos, las líneas en blanco de más y los signos que la base no acepta. */
// oxlint-disable-next-line no-control-regex
export const limpiar = (t: string) => t.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim()

export async function leerDocumento(archivo: File): Promise<string> {
  if (archivo.size > LIMITE) throw new Error('El archivo pesa más de 20 MB.')
  const tipo = extension(archivo.name)
  let texto = ''
  try {
    if (tipo === 'txt') texto = await archivo.text()
    else if (tipo === 'docx') texto = (await textosDelZip(await archivo.arrayBuffer(), /^word\/document\.xml$/)).map(deWord).join('\n')
    else if (tipo === 'pptx') texto = (await textosDelZip(await archivo.arrayBuffer(), /^ppt\/slides\/slide\d+\.xml$/)).map(deDiapositiva).join('\n\n')
    else if (tipo === 'pdf') texto = await dePdf(await archivo.arrayBuffer())
    else throw null
  } catch (e) { throw new Error(e === null ? 'Usa un archivo PDF, de Word (.docx), de PowerPoint (.pptx) o de texto (.txt), o pega el texto.' : NO_SE_PUDO) }
  const limpio = limpiar(texto)
  if (!limpio) throw new Error('Ese archivo no tiene texto. Si es una foto o un escaneo, escribe el texto aquí.')
  return limpio
}
/* Para los archivos de clase: si no se puede leer, el archivo se sube igual y el agente no lo usa. */
const MAXIMO = 30000
export const textoParaElAgente = async (archivo: File) => { try { return (await leerDocumento(archivo)).slice(0, MAXIMO) } catch { return '' } }
