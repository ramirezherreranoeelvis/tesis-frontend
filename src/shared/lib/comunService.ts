/* Reglas del colegio que comparten varias features: sin pantallas y sin llamadas. */
import type { AlumnoFila, CursoFila, HorarioFila, NotasFila, SeguimientoFila } from '../api/comunApi'
import { BLOQUES, PERIODOS, SEMANAS, TEMARIO } from '../constantes'
import type { Alumno, Clase, Curso, NotaPuesta, Seguimiento, TipoPeriodo } from '../tipos'
import { hoy, sumarDias } from './fechas'
import { porNombre } from './texto'

export const aCurso = (f: CursoFila): Curso => ({
  id: f.id, nombre: f.nombre, periodo: f.periodo, seccion: f.secciones, docenteId: f.docente_id, docente: f.docente?.nombre ?? 'Sin docente',
})
export const aAlumnos = (filas: AlumnoFila[]): Alumno[] => filas
  .flatMap(f => f.perfiles && f.perfiles.estado !== 'rechazado' ? [{ id: f.perfiles.id, nombre: f.perfiles.nombre, seccionId: f.seccion_id }] : [])
  .sort(porNombre)
export const aSeguimiento = (f: SeguimientoFila): Seguimiento => ({
  tareaId: f.tarea_id, titulo: f.titulo, cursoId: f.curso_id, alumnoId: f.alumno_id, vence: f.vence, conNota: f.con_nota,
  entregadoEn: f.entregado_en, estado: f.estado, nota: f.nota, ejercicios: f.ejercicios, bien: f.ejercicios_bien,
})
/* Solo las notas que el alumno ya puede ver, de la más nueva a la más antigua. */
export const aNotas = (filas: NotasFila[]): NotaPuesta[] => filas
  .flatMap(s => s.materiales.filter(m => m.publicado).flatMap(m => m.calificaciones.flatMap(k => k.nota ? [{
    materialId: m.id, tipo: m.tipo, titulo: m.titulo, cursoId: s.curso_id, alumnoId: k.alumno_id, nota: k.nota, comentario: k.comentario, fecha: k.cambiado_en,
  }] : [])))
  .sort((a, b) => b.fecha.localeCompare(a.fecha))
export const aClase = (f: HorarioFila): Clase => ({ id: f.id, dia: f.dia, inicio: f.inicio, fin: f.fin, curso: aCurso(f.cursos) })

/* El año en curso si ya tiene secciones; si no, el más reciente. */
export function elegirAnio(anios: number[]): number {
  const actual = Number(hoy().slice(0, 4))
  return anios.includes(actual) || !anios.length ? actual : Math.max(...anios)
}
export const aniosDe = (cursos: Curso[]) => [...new Set(cursos.map(c => c.seccion.anio))].sort((a, b) => b - a)
export const cursoConSeccion = (c: Curso) => `${c.nombre}, ${c.seccion.nombre}`
export const enlaceCurso = (c: Curso) => ({ a: `/curso/${c.id}`, texto: cursoConSeccion(c) })
export const enlaceNota = (n: NotaPuesta) => `/${n.tipo === 'tarea' ? 'tarea' : 'calificacion'}/${n.materialId}`
export const porCalificar = (s: Seguimiento) => s.conNota && Boolean(s.entregadoEn) && !s.nota

export const tituloSesion = (curso: string, semana: number, titulo: string | null) =>
  titulo || TEMARIO[curso]?.[Math.floor((semana - 1) / 3)] || `Sesión ${semana}`
/* La semana en la que va el curso: la última que ya empezó. */
export const semanaActual = (inicios: string[]) => Math.max(1, inicios.filter(i => i <= hoy()).length)
export const viernes = (lunes: string) => sumarDias(lunes, 4)
export const partirEnPeriodos = (periodo: TipoPeriodo) => {
  const { uno, semanas } = PERIODOS[periodo]
  return Array.from({ length: SEMANAS / semanas }, (_, i) => ({ nombre: `${uno} ${i + 1}`, desde: i * semanas + 1, hasta: (i + 1) * semanas }))
}
/* Cuántas entregó de las que ya vencieron o ya entregó. */
export function avanceDe(filas: Seguimiento[]) {
  const cuentan = filas.filter(f => f.entregadoEn || f.vence <= hoy())
  return { hechas: cuentan.filter(f => f.entregadoEn).length, total: cuentan.length }
}
/* Los cursos de las secciones donde está matriculado un alumno. */
export function cursosDeAlumno(cursos: Curso[], alumnos: Alumno[], alumnoId: string) {
  const suyas = new Set(alumnos.filter(a => a.id === alumnoId).map(a => a.seccionId))
  return cursos.filter(c => suyas.has(c.seccion.id))
}

export interface FilaHorario { inicio: string; fin: string; recreo: boolean; dias: Clase[][] }
/* Arma la semana: las horas que ya tienen clase, los bloques libres del colegio y los recreos entre ellos. */
export function armarHorario(clases: Clase[]): FilaHorario[] {
  const horas = new Map(clases.map(c => [c.inicio.slice(0, 5) + c.fin.slice(0, 5), [c.inicio.slice(0, 5), c.fin.slice(0, 5)] as [string, string]]))
  const usadas = [...horas.values()]
  for (const [a, b] of BLOQUES) if (!usadas.some(([x, y]) => x < b && y > a)) horas.set(a + b, [a, b])
  const filas = [...horas.values()].sort((x, y) => x[0].localeCompare(y[0]) || x[1].localeCompare(y[1]))
  return filas.flatMap(([inicio, fin], i) => {
    const antes = filas[i - 1]?.[1], fila = { inicio, fin, recreo: false, dias: [1, 2, 3, 4, 5].map(d => clases.filter(c => c.dia === d && c.inicio.startsWith(inicio) && c.fin.startsWith(fin))) }
    return antes && antes < inicio ? [{ inicio: antes, fin: inicio, recreo: true, dias: [] }, fila] : [fila]
  })
}
