import { CURSO, type CursoFila } from '@/shared/api/comunApi'
import { revisar, supabase } from '@/shared/api/supabase'
import type { Nota } from '@/shared/tipos'

export interface CalificacionFila { id: string; titulo: string; publicado: boolean; criterios: string[]; sesiones: { semana: number; cursos: CursoFila }; calificaciones: { alumno_id: string; nota: Nota | null; comentario: string; criterios: number[] | null }[] }
export interface CambioNota { nota: Nota | null; comentario: string; criterios?: number[] | null }

export const calificacionesApi = {
  obtener: async (id: string) => revisar<CalificacionFila | null>(await supabase.from('materiales')
    .select(`id, titulo, publicado, criterios, calificaciones(alumno_id, nota, comentario, criterios), sesiones(semana, cursos(${CURSO}))`).eq('id', id).eq('tipo', 'calificacion').maybeSingle()),
  poner: async (material: string, alumno: string, cambio: CambioNota) =>
    revisar(await supabase.from('calificaciones').upsert({ material_id: material, alumno_id: alumno, ...cambio }, { onConflict: 'material_id,alumno_id' })),
  guardarCriterios: async (id: string, criterios: string[]) => revisar(await supabase.from('materiales').update({ criterios }).eq('id', id)),
  publicar: async (id: string) => revisar(await supabase.rpc('publicar_notas', { p_material: id })),
}
