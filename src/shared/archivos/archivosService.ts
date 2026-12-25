import { extension } from '../lib/texto'

const LIMITE = 20 * 1024 * 1024
const OFFICE = 'application/vnd.openxmlformats-officedocument.'
const TIPOS: Record<string, string> = {
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', txt: 'text/plain',
  doc: 'application/msword', docx: `${OFFICE}wordprocessingml.document`, xls: 'application/vnd.ms-excel', xlsx: `${OFFICE}spreadsheetml.sheet`,
  ppt: 'application/vnd.ms-powerpoint', pptx: `${OFFICE}presentationml.presentation`,
}
export const ACEPTA = Object.keys(TIPOS).map(e => `.${e}`).join(',')

/* Revisa todos los archivos antes de subir el primero. */
export function revisarArchivos(archivos: File[]) {
  for (const f of archivos) {
    if (!TIPOS[extension(f.name)]) throw new Error(`«${f.name}» no se puede subir. Usa PDF, imagen, Word, Excel, PowerPoint o texto.`)
    if (f.size > LIMITE) throw new Error(`«${f.name}» pesa más de 20 MB.`)
    if (!f.size) throw new Error(`«${f.name}» está vacío.`)
  }
}
/* La ruta usa un código; el nombre original, con tildes y espacios, se guarda aparte. */
export const prepararSubida = (carpeta: 'materiales' | 'entregas', id: string, f: File) => {
  const ext = extension(f.name)
  return { ruta: `${carpeta}/${id}/${crypto.randomUUID()}.${ext}`, tipo: TIPOS[ext], nombre: f.name.slice(-200), tamano: f.size }
}
export const comoSeVe = (nombre: string) => {
  const ext = extension(nombre)
  return ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext) ? 'imagen' : ['pdf', 'txt'].includes(ext) ? 'documento' : 'otro'
}
