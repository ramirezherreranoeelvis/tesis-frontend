import { textoParaElAgente } from '../lib/documentos'
import type { Archivo } from '../tipos'
import { archivosApi } from './archivosApi'
import { prepararSubida, revisarArchivos } from './archivosService'

export interface ArchivoAbierto { archivo: Archivo; url: string; descarga: string }

export const archivosManager = {
  revisar: revisarArchivos,

  /* De los documentos de clase guarda también el texto, para el agente. Devuelve los que no se pudieron leer. */
  async subir(carpeta: 'materiales' | 'entregas', id: string, archivos: File[]) {
    revisarArchivos(archivos)
    const sinLeer: string[] = []
    for (const f of archivos) {
      const { ruta, tipo, nombre, tamano } = prepararSubida(carpeta, id, f)
      await archivosApi.subir(ruta, f, tipo)
      const texto = carpeta === 'materiales' ? await textoParaElAgente(f) : ''
      await archivosApi.registrar({ ...(carpeta === 'materiales' ? { material_id: id, texto } : { entrega_id: id }), ruta, nombre, tamano })
      if (carpeta === 'materiales' && !texto) sinLeer.push(nombre)
    }
    return sinLeer
  },
  async quitar(archivo: Archivo) {
    await archivosApi.borrar([archivo.ruta])
    await archivosApi.quitarRegistro(archivo.id)
  },
  async borrarDeStorage(archivos: Archivo[]) {
    if (archivos.length) await archivosApi.borrar(archivos.map(a => a.ruta))
  },
  async abrir(archivo: Archivo): Promise<ArchivoAbierto> {
    const [url, descarga] = await Promise.all([archivosApi.enlace(archivo.ruta), archivosApi.enlaceDescarga(archivo.ruta, archivo.nombre)])
    return { archivo, url, descarga }
  },
}
