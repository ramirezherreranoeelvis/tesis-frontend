import { elegirAnio } from '@/shared/lib/comunService'
import type { Alumno, Clase, Persona, Rol, Seccion } from '@/shared/tipos'

export interface Horario { clases: Clase[]; secciones: Seccion[]; seccion: Seccion | null }

/* Docente: todas sus clases. Los demás: las de una sección. */
export function armarVista(rol: Rol, clases: Clase[], secciones: Seccion[], alumnos: Alumno[], alumno: Persona | null, elegida: string): Horario {
  const anio = elegirAnio(secciones.map(s => s.anio)), delAnio = secciones.filter(s => s.anio === anio)
  if (rol === 'docente') return { clases: clases.filter(c => c.curso.seccion.anio === anio), secciones: [], seccion: null }
  const suya = alumnos.find(a => a.id === alumno?.id && delAnio.some(s => s.id === a.seccionId))?.seccionId
  const seccion = delAnio.find(s => s.id === (rol === 'director' ? elegida || delAnio[0]?.id : suya)) ?? null
  return { clases: clases.filter(c => c.curso.seccion.id === seccion?.id), secciones: rol === 'director' ? delAnio : [], seccion }
}
