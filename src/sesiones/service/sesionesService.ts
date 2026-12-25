import { aCurso, tituloSesion } from '@/shared/lib/comunService'
import { diaDe } from '@/shared/lib/fechas'
import { agrupar } from '@/shared/lib/texto'
import type { Archivo, Curso, EstadoTarea, Nota, Persona, Seguimiento, Tema, TipoEntrega, TipoMaterial } from '@/shared/tipos'
import type { CuerpoTarea, MaterialFila, SesionFila } from '../api/sesionesApi'
import { leerTarea } from '@/shared/lib/temas'

export interface Material {
  id: string; tipo: TipoMaterial; titulo: string; texto: string; publicado: boolean; fecha: string; archivos: Archivo[]
  /* Lo que ve la familia: cómo va su tarea y su nota. */
  estado: EstadoTarea | null; nota: Nota | null
  tarea: { vence: string; conNota: boolean; entrega: TipoEntrega; tema: Tema | null; ejercicios: number; lectura: Persona | null; entregaron: number; total: number } | null
}
export interface SesionCurso { id: string; curso: Curso; semana: number; titulo: string; inicio: string; materiales: Material[]; lecturas: Persona[] }
export interface CamposTarea { titulo: string; texto: string; vence: string; conNota: boolean; entrega: string; tema: string; ejercicios: number; lectura: string }

function armarMaterial(f: MaterialFila, filas: Seguimiento[], alumno: Persona | null): Material {
  const suya = alumno && filas.find(s => s.alumnoId === alumno.id), directa = f.calificaciones.find(k => k.alumno_id === alumno?.id)
  return {
    id: f.id, tipo: f.tipo, titulo: f.titulo ?? '', texto: f.texto ?? '', publicado: f.publicado, fecha: diaDe(f.creado_en), archivos: f.archivos,
    estado: suya?.estado ?? null, nota: directa?.nota ?? null,
    tarea: f.tareas && { vence: f.tareas.vence, conNota: f.tareas.con_nota, entrega: f.tareas.entrega, tema: f.tareas.tema, ejercicios: f.tareas.n_ejercicios, lectura: f.tareas.recurso_id ? { id: f.tareas.recurso_id, nombre: f.tareas.recurso_versiones?.titulo ?? 'Lectura' } : null, entregaron: filas.filter(s => s.entregadoEn).length, total: filas.length },
  }
}
export function armarSesion(fila: SesionFila, calendario: { semana: number; inicio: string }[], seguimiento: Seguimiento[], alumno: Persona | null, lecturas: Persona[] = []): SesionCurso {
  const curso = aCurso(fila.cursos), porTarea = agrupar(seguimiento, s => s.tareaId)
  return {
    lecturas, id: fila.id, curso, semana: fila.semana, titulo: tituloSesion(curso.nombre, fila.semana, fila.titulo), inicio: calendario.find(c => c.semana === fila.semana)?.inicio ?? '',
    materiales: [...fila.materiales].sort((a, b) => b.creado_en.localeCompare(a.creado_en)).map(m => armarMaterial(m, porTarea.get(m.id) ?? [], alumno)),
  }
}
export function prepararTarea(c: CamposTarea): CuerpoTarea {
  if (!c.titulo || !c.texto) throw new Error('Completa el título y las indicaciones.')
  const tema = (c.tema || null) as Tema | null, entrega = (c.entrega || 'archivo') as TipoEntrega, leida = leerTarea(c.texto)
  if (entrega !== 'archivo' && !tema) throw new Error('Elige con qué ayuda el agente.')
  if (tema === 'lectura' && !c.lectura) throw new Error('Elige la lectura.')
  return { titulo: c.titulo, texto: c.texto, vence: c.vence, conNota: c.conNota, entrega, tema, ejercicios: Math.min(10, Math.max(1, Math.round(c.ejercicios) || 5)), datos: leida.tema === tema ? leida.datos : [], lectura: tema === 'lectura' ? c.lectura : null }
}
