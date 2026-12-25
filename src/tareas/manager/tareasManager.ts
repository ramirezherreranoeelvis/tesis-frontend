import { comunApi } from '@/shared/api/comunApi'
import { archivosManager } from '@/shared/archivos/archivosManager'
import { aAlumnos } from '@/shared/lib/comunService'
import type { Archivo, Nota, Persona, Rol } from '@/shared/tipos'
import { tareasApi as api } from '../api/tareasApi'
import { armarDudas, armarEntrega, armarTarea, quienesVe } from '../service/tareasService'

export const tareasManager = {
  async obtener(id: string, rol: Rol, alumno: Persona | null) {
    const fila = await api.tarea(id)
    if (!fila?.tareas) return { tarea: null, entregas: [], dudas: [] }
    const tarea = armarTarea(fila, fila.tareas)
    const [alumnos, entregas, dudas, dispensas] = await Promise.all([comunApi.alumnos([tarea.curso.seccion.id]), api.entregas(id), api.dudas(id), api.dispensas(id)]), quienes = quienesVe(rol, aAlumnos(alumnos), alumno)
    return { tarea, entregas: quienes.map(a => armarEntrega(a, tarea, entregas, fila.calificaciones, dispensas)), dudas: armarDudas(dudas, quienes) }
  },
  /* Devuelve si quedó entregada, o si faltan los ejercicios del agente. */
  async entregar(id: string, texto: string, archivos: File[]) {
    archivosManager.revisar(archivos)
    if (archivos.length) await archivosManager.subir('entregas', await api.abrirEntrega(id), archivos)
    return api.entregar(id, texto)
  },
  quitarArchivo: (archivo: Archivo) => archivosManager.quitar(archivo),
  calificar: (tarea: string, alumno: string, cambio: { nota: Nota | null; comentario: string }) => api.calificar(tarea, alumno, cambio),
  responderDuda: api.responderDuda,
  dispensar: (tarea: string, alumno: string, dispensada: boolean) => dispensada ? api.quitarDispensa(tarea, alumno) : api.dispensar(tarea, alumno),
  recordar: (tarea: string) => api.recordar(tarea),
}
