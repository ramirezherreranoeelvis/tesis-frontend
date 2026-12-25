import { separarPreguntas, type PreguntaTarea } from '@/shared/agente/preguntasTarea'
import { aCurso } from '@/shared/lib/comunService'
import { diaDe, hoy } from '@/shared/lib/fechas'
import type { Alumno, Archivo, Curso, Ejercicio, EstadoEtapa, EstadoTarea, Nota, Persona, Rol, Tema, TipoEntrega } from '@/shared/tipos'
import type { DudaFila, EntregaFila, TareaFila } from '../api/tareasApi'

export interface Tarea {
  id: string; titulo: string; texto: string; archivos: Archivo[]; curso: Curso; semana: number; vence: string; conNota: boolean; entrega: TipoEntrega; tema: Tema | null; preguntas: PreguntaTarea[]
}
export interface Entrega {
  alumno: Persona; texto: string; archivos: Archivo[]; etapas: EstadoEtapa[]; ejercicios: Ejercicio[]; bien: number; marcadas: number; escritas: number
  entregado: string; estado: EstadoTarea; nota: Nota | null; comentario: string; dispensada: boolean
}
/* marcadas: las que tienen alternativas y el docente ya marcó la correcta. escritas: las que tiene que leer y calificar él. */
export interface Duda { id: string; alumno: string; texto: string; respuesta: string; fecha: string }
export type Filtro = 'todos' | 'calificar' | 'entregaron' | 'tarde' | 'faltan'

export const armarTarea = (f: TareaFila, t: NonNullable<TareaFila['tareas']>): Tarea => ({
  id: f.id, titulo: f.titulo, texto: f.texto, archivos: f.archivos, curso: aCurso(f.sesiones.cursos), semana: f.sesiones.semana, vence: t.vence, conNota: t.con_nota, entrega: t.entrega, tema: t.tema, preguntas: separarPreguntas({ texto: f.texto, archivos: f.archivos, entrega: t.entrega, curso: f.sesiones.cursos.nombre }),
})
const estadoDe = (dia: string, vence: string): EstadoTarea => dia ? (dia <= vence ? 'entregada' : 'tarde') : hoy() > vence ? 'atrasada' : 'pendiente'

export function armarEntrega(alumno: Persona, tarea: Tarea, filas: EntregaFila[], notas: TareaFila['calificaciones'], dispensas: { alumno_id: string }[]): Entrega {
  const e = filas.find(x => x.alumno_id === alumno.id), k = notas.find(x => x.alumno_id === alumno.id), entregado = e?.entregado_en ? diaDe(e.entregado_en) : ''
  const ejercicios = [...(e?.ejercicios ?? [])].sort((a, b) => a.numero - b.numero).map(j => ({ texto: j.enunciado, ok: j.correcto, intentos: j.intentos, error: j.error, respuesta: j.respuesta }))
  return {
    alumno: { id: alumno.id, nombre: alumno.nombre }, texto: e?.texto ?? '', archivos: e?.archivos ?? [], etapas: e?.etapas ?? ['', '', '', ''], ejercicios, bien: ejercicios.filter(j => j.ok).length, marcadas: ejercicios.filter(j => j.ok !== null).length, escritas: ejercicios.filter(j => j.ok === null).length,
    entregado, estado: estadoDe(entregado, tarea.vence), nota: k?.nota ?? null, comentario: k?.comentario ?? '', dispensada: dispensas.some(d => d.alumno_id === alumno.id),
  }
}
/* Las dudas sin responder van primero. */
export const armarDudas = (filas: DudaFila[], alumnos: Persona[]): Duda[] => filas.filter(d => alumnos.some(a => a.id === d.alumno_id))
  .map(d => ({ id: d.id, alumno: alumnos.find(a => a.id === d.alumno_id)!.nombre, texto: d.texto, respuesta: d.respuesta ?? '', fecha: diaDe(d.creada_en) }))
  .sort((a, b) => Number(Boolean(a.respuesta)) - Number(Boolean(b.respuesta)))
/* Dónde está el agente de esta tarea. */
export const enlaceAgente = (t: Tarea) => `/tarea/${t.id}/${t.tema === 'lectura' ? 'lectura' : 'tutor'}`
/* Quiénes salen en la página: toda la sección para el docente y el director; uno solo para la familia.
   Un padre puede abrir desde un aviso la tarea de otro hijo: ahí se muestra el hijo que sí está en esa sección. */
export function quienesVe(rol: Rol, alumnos: Alumno[], alumno: Persona | null): Persona[] {
  if (rol === 'docente' || rol === 'director') return alumnos
  const suyo = alumnos.find(a => a.id === alumno?.id) ?? alumnos[0]
  return suyo ? [suyo] : []
}
export const FILTROS: Record<Filtro, [string, (e: Entrega) => boolean]> = {
  todos: ['Todos', () => true],
  calificar: ['Por calificar', e => Boolean(e.entregado) && !e.nota],
  entregaron: ['Entregaron', e => Boolean(e.entregado)],
  tarde: ['Tarde', e => e.estado === 'tarde'],
  faltan: ['Faltan', e => !e.entregado && !e.dispensada],
}
