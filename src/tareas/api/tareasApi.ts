import { CURSO, type CursoFila } from '@/shared/api/comunApi'
import { revisar, supabase } from '@/shared/api/supabase'
import type { Archivo, EstadoEtapa, Nota, Tema, TipoEntrega } from '@/shared/tipos'

export interface TareaFila {
  id: string; titulo: string; texto: string; archivos: (Archivo & { texto: string })[]; sesiones: { semana: number; cursos: CursoFila }
  tareas: { vence: string; con_nota: boolean; entrega: TipoEntrega; tema: Tema | null; n_ejercicios: number; datos: string[] } | null
  calificaciones: { alumno_id: string; nota: Nota | null; comentario: string }[]
}
export interface EntregaFila {
  id: string; alumno_id: string; texto: string; etapas: EstadoEtapa[]; entregado_en: string | null; archivos: Archivo[]
  ejercicios: { numero: number; enunciado: string; correcto: boolean | null; intentos: number; error: string; respuesta: string }[]
}
export interface DudaFila { id: string; alumno_id: string; texto: string; respuesta: string | null; creada_en: string }

export const tareasApi = {
  tarea: async (id: string) => revisar<TareaFila | null>(await supabase.from('materiales')
    .select(`id, titulo, texto, archivos(id, nombre, tamano, ruta, texto), tareas(vence, con_nota, entrega, tema, n_ejercicios, datos), calificaciones(alumno_id, nota, comentario), sesiones(semana, cursos(${CURSO}))`)
    .eq('id', id).eq('tipo', 'tarea').maybeSingle()),
  entregas: async (tarea: string) => revisar<EntregaFila[]>(await supabase.from('entregas')
    .select('id, alumno_id, texto, etapas, entregado_en, archivos(id, nombre, tamano, ruta), ejercicios(numero, enunciado, correcto, intentos, error, respuesta)').eq('tarea_id', tarea)),
  abrirEntrega: async (tarea: string) => revisar<string>(await supabase.rpc('abrir_entrega', { p_tarea: tarea })),
  entregar: async (tarea: string, texto: string) => revisar<boolean>(await supabase.rpc('entregar_tarea', { p_tarea: tarea, p_texto: texto })),
  calificar: async (material: string, alumno: string, cambio: { nota: Nota | null; comentario: string }) =>
    revisar(await supabase.from('calificaciones').upsert({ material_id: material, alumno_id: alumno, ...cambio }, { onConflict: 'material_id,alumno_id' })),
  dudas: async (tarea: string) => revisar<DudaFila[]>(await supabase.from('dudas').select('id, alumno_id, texto, respuesta, creada_en').eq('tarea_id', tarea).order('creada_en')),
  responderDuda: async (duda: string, respuesta: string) => revisar(await supabase.rpc('responder_duda', { p_duda: duda, p_respuesta: respuesta })),
  dispensas: async (tarea: string) => revisar<{ alumno_id: string }[]>(await supabase.from('dispensas').select('alumno_id').eq('tarea_id', tarea)),
  dispensar: async (tarea: string, alumno: string) => revisar(await supabase.from('dispensas').insert({ tarea_id: tarea, alumno_id: alumno })),
  quitarDispensa: async (tarea: string, alumno: string) => revisar(await supabase.from('dispensas').delete().eq('tarea_id', tarea).eq('alumno_id', alumno)),
  recordar: async (tarea: string) => revisar<number>(await supabase.rpc('recordar_tarea', { p_tarea: tarea })),
}
