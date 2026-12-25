import { elegirAnio } from '@/shared/lib/comunService'
import { diaSemana, hoy } from '@/shared/lib/fechas'
import type { Alumno, Clase, Curso, Persona, Seccion, TipoPeriodo } from '@/shared/tipos'

export interface Colegio { anio: number; anios: number[]; secciones: Seccion[]; cursos: Curso[]; alumnos: Alumno[]; clases: Clase[]; docentes: Persona[]; inicios: string[] }
export interface CuerpoCurso { nombre: string; docente: string; periodo: TipoPeriodo }

/* Los años que ya existen, el actual y el siguiente, para poder prepararlo con tiempo. */
export function aniosDisponibles(secciones: Seccion[]) {
  const actual = Number(hoy().slice(0, 4))
  return [...new Set([actual + 1, actual, ...secciones.map(s => s.anio)])].sort((a, b) => b - a)
}
export const anioInicial = (secciones: Seccion[]) => elegirAnio(secciones.map(s => s.anio))
/* Cada bimestre dura nueve semanas: sus lunes de inicio son las semanas 1, 10, 19 y 28. */
export const iniciosDe = (semanas: { semana: number; inicio: string }[]) => [1, 10, 19, 28].map(n => semanas.find(s => s.semana === n)?.inicio ?? '')

export function revisarInicios(anio: number, inicios: string[]) {
  if (inicios.some(i => !i)) throw new Error('Completa las cuatro fechas.')
  if (inicios.some(i => diaSemana(i) !== 1)) throw new Error('Cada bimestre tiene que empezar un lunes.')
  if (inicios.some(i => !i.startsWith(String(anio)))) throw new Error(`Las fechas tienen que ser del año ${anio}.`)
  if (inicios.some((x, i) => i > 0 && (Date.parse(x) - Date.parse(inicios[i - 1])) / 86_400_000 < 63)) throw new Error('Entre un inicio y el siguiente tiene que haber al menos nueve semanas.')
}
export function revisarCurso({ nombre, docente }: CuerpoCurso) {
  if (!nombre) throw new Error('Escribe el nombre del curso.')
  if (!docente) throw new Error('Elige un docente. Si no hay ninguno, valida su cuenta en Accesos.')
}
/* El docente nuevo no puede tener otra clase a la hora de este curso. */
export function revisarDocente(curso: Curso, docente: string, clases: Clase[]) {
  const suyas = clases.filter(c => c.curso.id === curso.id)
  const choque = clases.find(c => c.curso.docenteId === docente && c.curso.id !== curso.id && suyas.some(s => s.dia === c.dia && s.inicio < c.fin && s.fin > c.inicio))
  if (choque) throw new Error(`Ese docente ya dicta ${choque.curso.nombre} (${choque.curso.seccion.nombre}) a esa hora.`)
}
