import type { ArchivoAbierto } from '../archivos/archivosManager'
import { ACEPTA, comoSeVe } from '../archivos/archivosService'
import { extension, peso } from '../lib/texto'
import type { Archivo } from '../tipos'
import { VentanaLectura } from './Ventana'

export function ListaArchivos({ archivos, alAbrir, alQuitar }: { archivos: Archivo[]; alAbrir: (a: Archivo) => void; alQuitar?: (a: Archivo) => void }) {
  if (!archivos.length) return null
  return <ul className="archs">{archivos.map(a => <li key={a.id}><button type="button" className="arch" onClick={() => alAbrir(a)}>
    <span className="ext">{extension(a.nombre).slice(0, 4) || '?'}</span><span>{a.nombre}<small>{peso(a.tamano)}</small></span></button>
    {alQuitar && <button type="button" className="enlace" aria-label={`Quitar ${a.nombre}`} onClick={() => alQuitar(a)}>Quitar</button>}</li>)}</ul>
}
export function CampoArchivos({ titulo, obligatorio, deClase }: { titulo: string; obligatorio?: boolean; deClase?: boolean }) {
  return <label className="campo">{titulo}<input type="file" name="archivos" multiple required={obligatorio} accept={ACEPTA} />
    <small>PDF, imagen, Word, Excel, PowerPoint o texto. Hasta 20 MB cada uno.{deClase && ' El agente solo puede leer PDF, Word (.docx), PowerPoint (.pptx) y texto; no lee fotos ni escaneos.'}</small></label>
}
export function VisorArchivo({ visor, alCerrar }: { visor: ArchivoAbierto | null; alCerrar: () => void }) {
  if (!visor) return null
  const { archivo: { nombre }, url, descarga } = visor, modo = comoSeVe(nombre)
  return <VentanaLectura titulo={nombre} alCerrar={alCerrar}>
    {modo === 'imagen' ? <img src={url} alt={nombre} /> : modo === 'documento' ? <iframe src={url} title={nombre} /> : <p>Este tipo de archivo se abre en su programa. Descárgalo para verlo.</p>}
    <p><a className="btn" href={descarga} download={nombre}>Descargar</a></p></VentanaLectura>
}
