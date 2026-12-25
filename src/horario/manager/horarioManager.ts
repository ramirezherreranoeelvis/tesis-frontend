import { comunApi } from '@/shared/api/comunApi'
import { aAlumnos, aClase } from '@/shared/lib/comunService'
import type { Persona, Rol } from '@/shared/tipos'
import { armarVista } from '../service/horarioService'

export const horarioManager = {
  async obtener(rol: Rol, alumno: Persona | null, elegida: string) {
    const [clases, secciones] = await Promise.all([comunApi.horarios(), comunApi.secciones()])
    const alumnos = alumno ? aAlumnos(await comunApi.alumnos(secciones.map(s => s.id))) : []
    return armarVista(rol, clases.map(aClase), secciones, alumnos, alumno, elegida)
  },
}
