import { CURSO, type CursoFila } from '@/shared/api/comunApi'
import { revisar, supabase } from '@/shared/api/supabase'
import type { Archivo, Nota, Persona, Tema, TipoEntrega, TipoMaterial } from '@/shared/tipos'

export interface MaterialFila {
  id: string; tipo: TipoMaterial; titulo: string | null; texto: string | null; publicado: boolean; creado_en: string; archivos: Archivo[]
  tareas: { vence: string; con_nota: boolean; entrega: TipoEntrega; tema: Tema | null; n_ejercicios: number; recurso_id: string | null; recurso_versiones: { titulo: string } | null } | null
  calificaciones: { alumno_id: string; nota: Nota | null }[]
}
export interface SesionFila { id: string; semana: number; titulo: string | null; cursos: CursoFila; materiales: MaterialFila[] }
export interface CuerpoTarea { titulo: string; texto: string; vence: string; conNota: boolean; entrega: TipoEntrega; tema: Tema | null; ejercicios: number; datos: string[]; lectura: string | null }

const MATERIAL = 'id, tipo, titulo, texto, publicado, creado_en, archivos(id, nombre, tamano, ruta), tareas(vence, con_nota, entrega, tema, n_ejercicios, recurso_id, recurso_versiones(titulo)), calificaciones(alumno_id, nota)'

export const sesionesApi = {
  sesion: async (curso: string, semana: number) => revisar<SesionFila | null>(await supabase.from('sesiones')
    .select(`id, semana, titulo, cursos(${CURSO}), materiales(${MATERIAL})`).eq('curso_id', curso).eq('semana', semana).maybeSingle()),
  renombrar: async (id: string, titulo: string | null) => revisar(await supabase.from('sesiones').update({ titulo }).eq('id', id)),
  crearMaterial: async (fila: { sesion_id: string; tipo: TipoMaterial; titulo?: string; texto?: string }) =>
    revisar<{ id: string }>(await supabase.from('materiales').insert(fila).select('id').single()).id,
  cambiarNota: async (id: string, texto: string) => revisar(await supabase.from('materiales').update({ texto }).eq('id', id)),
  quitarMaterial: async (id: string) => revisar(await supabase.from('materiales').delete().eq('id', id)),
  /* Las lecturas que este docente ya aprobó para el curso. */
  lecturas: async (docente: string, area: string) => revisar<Persona[]>(await supabase.from('recursos').select('id, nombre:titulo').eq('docente_id', docente).eq('area', area).eq('tipo', 'lectura').eq('estado', 'aprobado').order('titulo')),
  guardarTarea: async (sesion: string, id: string | null, t: CuerpoTarea) => revisar<string>(await supabase.rpc('guardar_tarea', {
    p_sesion: sesion, p_titulo: t.titulo, p_texto: t.texto, p_vence: t.vence, p_con_nota: t.conNota, p_entrega: t.entrega, p_tema: t.tema, p_n_ejercicios: t.ejercicios, p_datos: t.datos, p_id: id, p_recurso: t.lectura,
  })),
}
