import { comunApi } from '@/shared/api/comunApi'
import { archivosManager } from '@/shared/archivos/archivosManager'
import { aSeguimiento } from '@/shared/lib/comunService'
import { intentar } from '@/shared/lib/intentar'
import type { Archivo, Persona } from '@/shared/tipos'
import { sesionesApi as api } from '../api/sesionesApi'
import { armarSesion, prepararTarea, type CamposTarea, type Material } from '../service/sesionesService'

export const sesionesManager = {
  async obtener(curso: string, semana: number, alumno: Persona | null, docente: string | null) {
    const fila = await api.sesion(curso, semana)
    if (!fila) return { sesion: null }
    const [calendario, seguimiento, lecturas] = await Promise.all([comunApi.calendario(fila.cursos.secciones.anio), fila.materiales.some(m => m.tareas) ? comunApi.seguimiento([curso], alumno?.id) : [],
      docente === fila.cursos.docente_id ? api.lecturas(docente, fila.cursos.nombre) : []])
    return { sesion: armarSesion(fila, calendario, seguimiento.map(aSeguimiento), alumno, lecturas) }
  },
  renombrar: (sesion: string, titulo: string) => api.renombrar(sesion, titulo || null),
  guardarNota: (sesion: string, id: string | null, texto: string) => id ? api.cambiarNota(id, texto) : api.crearMaterial({ sesion_id: sesion, tipo: 'nota', texto }),
  crearCalificacion: (sesion: string, titulo: string) => api.crearMaterial({ sesion_id: sesion, tipo: 'calificacion', titulo }),

  async subirArchivos(sesion: string, archivos: File[]) {
    archivosManager.revisar(archivos)
    const id = await api.crearMaterial({ sesion_id: sesion, tipo: 'archivo' })
    return archivosManager.subir('materiales', id, archivos)
  },
  /* La tarea se guarda primero. Si después falla un archivo, la tarea queda y se avisa. */
  async guardarTarea(sesion: string, id: string | null, campos: CamposTarea, archivos: File[]) {
    const cuerpo = prepararTarea(campos)
    archivosManager.revisar(archivos)
    const tarea = await api.guardarTarea(sesion, id, cuerpo)
    return intentar(async () => { await archivosManager.subir('materiales', tarea, archivos) })
  },
  quitarArchivo: (archivo: Archivo) => archivosManager.quitar(archivo),
  async quitar(material: Material) {
    await archivosManager.borrarDeStorage(material.archivos)
    await api.quitarMaterial(material.id)
  },
}
