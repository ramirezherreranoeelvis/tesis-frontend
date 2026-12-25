import { aniosDe, cursosDeAlumno, elegirAnio, partirEnPeriodos, porCalificar, semanaActual, tituloSesion, viernes } from '@/shared/lib/comunService'
import { hoy } from '@/shared/lib/fechas'
import { agrupar, plural, porNombre } from '@/shared/lib/texto'
import type { Alumno, Curso, Persona, Rol, Seguimiento } from '@/shared/tipos'
import type { SesionFila } from '../api/cursosApi'

export interface TarjetaCurso { curso: Curso; detalle: string; pie: string; tono: '' | 'falta' | 'listo' }
export interface ListaCursos { anio: number; anios: number[]; grupos: { nombre: string; tarjetas: TarjetaCurso[] }[] }
export interface SesionResumen { semana: number; titulo: string; inicio: string; materiales: number; actual: boolean }
export interface PeriodoCurso { nombre: string; inicio: string; fin: string; actual: boolean; sesiones: SesionResumen[] }
export interface Matriz { tareas: { id: string; titulo: string }[]; filas: { alumno: Persona; celdas: (Seguimiento | null)[]; atrasadas: number }[] }

const enCurso = (anio: number) => anio >= Number(hoy().slice(0, 4))

export function misCursos(rol: Rol, cursos: Curso[], alumnos: Alumno[], alumno: Persona | null) {
  return rol === 'alumno' || rol === 'padre' ? cursosDeAlumno(cursos, alumnos, alumno?.id ?? '') : cursos
}
export const anioDe = (cursos: Curso[], pedido: number | null) => pedido ?? elegirAnio(aniosDe(cursos))

export function armarLista(rol: Rol, todos: Curso[], anio: number, alumnos: Alumno[], seguimiento: Seguimiento[]): ListaCursos {
  const cursos = todos.filter(c => c.seccion.anio === anio), porCurso = agrupar(seguimiento, s => s.cursoId), familia = rol === 'alumno' || rol === 'padre'
  const tarjeta = (curso: Curso): TarjetaCurso => {
    const filas = porCurso.get(curso.id) ?? []
    const detalle = rol === 'docente' ? plural(alumnos.filter(a => a.seccionId === curso.seccion.id).length, 'alumno', 'alumnos') : curso.docente
    if (!enCurso(anio)) return { curso, detalle, pie: 'Curso terminado', tono: '' }
    const n = filas.filter(f => familia ? !f.entregadoEn : porCalificar(f)).length
    if (n) return { curso, detalle, pie: familia ? plural(n, 'tarea por entregar', 'tareas por entregar') : `${n} por calificar`, tono: 'falta' }
    return { curso, detalle, pie: familia ? '✓ Al día' : '✓ Todo calificado', tono: 'listo' }
  }
  const secciones = [...agrupar(cursos, c => c.seccion.id).values()].sort((a, b) => porNombre(a[0].seccion, b[0].seccion))
  return { anio, anios: [...new Set([anio, ...aniosDe(todos)])].sort((a, b) => b - a), grupos: familia ? [{ nombre: '', tarjetas: cursos.map(tarjeta) }] : secciones.map(l => ({ nombre: l[0].seccion.nombre, tarjetas: l.map(tarjeta) })) }
}

export function armarPeriodos(curso: Curso, filas: SesionFila[], calendario: { semana: number; inicio: string }[]): PeriodoCurso[] {
  const actual = semanaActual(calendario.map(c => c.inicio)), lunes = new Map(calendario.map(c => [c.semana, c.inicio])), vigente = curso.seccion.anio === Number(hoy().slice(0, 4))
  return partirEnPeriodos(curso.periodo).map(({ nombre, desde, hasta }) => ({
    nombre, inicio: lunes.get(desde) ?? '', fin: lunes.has(hasta) ? viernes(lunes.get(hasta)!) : '', actual: vigente && actual >= desde && actual <= hasta,
    sesiones: filas.filter(s => s.semana >= desde && s.semana <= hasta).map(s => ({
      semana: s.semana, titulo: tituloSesion(curso.nombre, s.semana, s.titulo), inicio: lunes.get(s.semana) ?? '', materiales: s.materiales.length, actual: vigente && s.semana === actual,
    })),
  }))
}

export function armarMatriz(alumnos: Alumno[], filas: Seguimiento[]): Matriz {
  const tareas = [...new Map(filas.map(f => [f.tareaId, { id: f.tareaId, titulo: f.titulo }])).values()], porAlumno = agrupar(filas, f => f.alumnoId)
  return { tareas, filas: alumnos.map(alumno => {
    const suyas = porAlumno.get(alumno.id) ?? []
    return { alumno, celdas: tareas.map(t => suyas.find(f => f.tareaId === t.id) ?? null), atrasadas: suyas.filter(f => f.estado === 'atrasada').length }
  }) }
}
