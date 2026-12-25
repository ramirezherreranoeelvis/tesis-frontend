import { revisar, supabase } from '@/shared/api/supabase'
import type { Tema } from '@/shared/tipos'
import type { Recurso } from '../service/tutorTipos'

export interface TareaTutorFila { id: string; titulo: string; tareas: { tema: Tema | null; n_ejercicios: number; datos: string[] } | null }

export const tutorApi = {
  tarea: async (id: string) => revisar<TareaTutorFila | null>(await supabase.from('materiales').select('id, titulo, tareas(tema, n_ejercicios, datos)').eq('id', id).maybeSingle()),
  /* Solo lo aprobado por los docentes del alumno: lo decide la base. */
  recursos: async (tema: Tema) => revisar<Recurso[]>(await supabase.from('recursos').select('id, version, tipo, titulo, necesidad, competencia, contenido').eq('tema', tema).eq('estado', 'aprobado').order('cambiado_en', { ascending: false }).limit(50)),
}
