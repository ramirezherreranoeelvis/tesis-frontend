import { aCurso } from '@/shared/lib/comunService'
import type { Alumno, Curso, Nota, Persona, Rol } from '@/shared/tipos'
import type { CalificacionFila } from '../api/calificacionesApi'

export interface FilaNota { alumno: Persona; nota: Nota | null; comentario: string; criterios: number[] | null }
export interface Calificacion { id: string; titulo: string; publicada: boolean; curso: Curso; semana: number; criterios: string[]; filas: FilaNota[] }

export function armarCalificacion(f: CalificacionFila, alumnos: Alumno[], rol: Rol, alumno: Persona | null): Calificacion {
  const gestiona = rol === 'docente' || rol === 'director', visto = alumnos.find(a => a.id === alumno?.id) ?? alumnos[0]
  return {
    id: f.id, titulo: f.titulo, publicada: f.publicado, curso: aCurso(f.sesiones.cursos), semana: f.sesiones.semana, criterios: f.criterios,
    filas: (gestiona ? alumnos : alumnos.filter(a => a === visto)).map(a => { const k = f.calificaciones.find(x => x.alumno_id === a.id); return { alumno: a, nota: k?.nota ?? null, comentario: k?.comentario ?? '', criterios: k?.criterios ?? null } }),
  }
}

export const MAXIMO_CRITERIOS = 10
/* Un criterio por línea. */
export function leerCriterios(texto: string): string[] {
  const lista = texto.split('\n').map(x => x.trim()).filter(Boolean)
  if (lista.length > MAXIMO_CRITERIOS) throw new Error(`Una rúbrica puede tener hasta ${MAXIMO_CRITERIOS} criterios.`)
  if (new Set(lista).size < lista.length) throw new Error('Hay dos criterios iguales.')
  return lista
}
