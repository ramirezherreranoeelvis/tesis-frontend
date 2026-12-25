import { comunApi } from '@/shared/api/comunApi'
import { aAlumnos } from '@/shared/lib/comunService'
import type { Persona, Rol } from '@/shared/tipos'
import { calificacionesApi as api } from '../api/calificacionesApi'
import { armarCalificacion, leerCriterios } from '../service/calificacionesService'

export const calificacionesManager = {
  async obtener(id: string, rol: Rol, alumno: Persona | null) {
    const fila = await api.obtener(id)
    if (!fila) return { calificacion: null }
    return { calificacion: armarCalificacion(fila, aAlumnos(await comunApi.alumnos([fila.sesiones.cursos.secciones.id])), rol, alumno) }
  },
  poner: api.poner,
  guardarCriterios: (id: string, texto: string) => api.guardarCriterios(id, leerCriterios(texto)),
  publicar: api.publicar,
}
