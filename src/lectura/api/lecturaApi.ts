import { revisar, supabase } from '@/shared/api/supabase'
import type { Pregunta } from '@/shared/tipos'

export interface TareaLecturaFila {
  id: string; titulo: string
  tareas: { recurso_versiones: { recurso_id: string; version: number; titulo: string; fuente: string; competencia: string; contenido: string; preguntas: Pregunta[] } | null } | null
}
export const lecturaApi = {
  /* La versión exacta que tenía la lectura cuando el docente creó la tarea. */
  tarea: async (id: string) => revisar<TareaLecturaFila | null>(await supabase.from('materiales')
    .select('id, titulo, tareas(recurso_versiones(recurso_id, version, titulo, fuente, competencia, contenido, preguntas))').eq('id', id).maybeSingle()),
}
