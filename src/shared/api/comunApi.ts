/* Lecturas que comparten varias features. Los permisos los decide la base: cada quien recibe solo lo suyo. */
import { leerTodo, revisar, supabase } from './supabase'
import type { EstadoCuenta, EstadoTarea, Nota, TipoMaterial, TipoPeriodo } from '../tipos'

export interface CursoFila {
  id: string; nombre: string; periodo: TipoPeriodo; docente_id: string
  secciones: { id: string; anio: number; nombre: string }; docente: { nombre: string } | null
}
export interface AlumnoFila { seccion_id: string; perfiles: { id: string; nombre: string; estado: EstadoCuenta } | null }
export interface SeguimientoFila {
  tarea_id: string; titulo: string; curso_id: string; alumno_id: string; vence: string; con_nota: boolean; entregado_en: string | null
  estado: EstadoTarea; nota: Nota | null; ejercicios: number; ejercicios_bien: number
}
export interface NotasFila {
  curso_id: string
  materiales: { id: string; tipo: TipoMaterial; titulo: string; publicado: boolean
    calificaciones: { alumno_id: string; nota: Nota | null; comentario: string; cambiado_en: string }[] }[]
}
export interface HorarioFila { id: string; dia: number; inicio: string; fin: string; cursos: CursoFila }

export const CURSO = 'id, nombre, periodo, docente_id, secciones(id, anio, nombre), docente:perfiles!cursos_docente_id_fkey(nombre)'
export const SEGUIMIENTO = 'tarea_id, titulo, curso_id, alumno_id, vence, con_nota, entregado_en, estado, nota, ejercicios, ejercicios_bien'

export const comunApi = {
  cursos: async () => revisar<CursoFila[]>(await supabase.from('cursos').select(CURSO).order('nombre')),

  curso: async (id: string) => revisar<CursoFila | null>(await supabase.from('cursos').select(CURSO).eq('id', id).maybeSingle()),

  secciones: async () => revisar<{ id: string; anio: number; nombre: string }[]>(
    await supabase.from('secciones').select('id, anio, nombre').order('anio', { ascending: false }).order('nombre')),

  alumnos: async (secciones: string[]) => !secciones.length ? [] : leerTodo<AlumnoFila>((a, b) =>
    supabase.from('matriculas').select('seccion_id, perfiles!matriculas_alumno_id_fkey(id, nombre, estado)').in('seccion_id', secciones).order('alumno_id').range(a, b)),

  calendario: async (anio: number) => revisar<{ semana: number; inicio: string }[]>(
    await supabase.from('calendario').select('semana, inicio').eq('anio', anio).order('semana')),

  horarios: async () => leerTodo<HorarioFila>((a, b) =>
    supabase.from('horarios').select(`id, dia, inicio, fin, cursos(${CURSO})`).order('dia').order('inicio').order('id').range(a, b)),

  seguimiento: async (cursos: string[], alumno?: string) => !cursos.length ? [] : leerTodo<SeguimientoFila>((a, b) => {
    const pedido = supabase.from('seguimiento').select(SEGUIMIENTO).in('curso_id', cursos)
    return (alumno ? pedido.eq('alumno_id', alumno) : pedido).order('vence').order('tarea_id').order('alumno_id').range(a, b)
  }),

  notas: async (cursos: string[]) => !cursos.length ? [] : leerTodo<NotasFila>((a, b) =>
    supabase.from('sesiones').select('curso_id, materiales(id, tipo, titulo, publicado, calificaciones(alumno_id, nota, comentario, cambiado_en))')
      .in('curso_id', cursos).order('id').range(a, b)),
}
