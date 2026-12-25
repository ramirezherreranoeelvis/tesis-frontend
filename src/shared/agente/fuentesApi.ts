import { revisar, supabase } from '../api/supabase'
import type { TipoEntrega, TipoMaterial } from '../tipos'

export interface SesionConDocumentos { semana: number; cursos: { nombre: string }; materiales: { tipo: TipoMaterial; texto: string | null; archivos: { nombre: string; texto: string }[] }[] }
export interface TareaConTexto { titulo: string; texto: string | null; archivos: { texto: string }[]; tareas: { entrega: TipoEntrega } | null; sesiones: { curso_id: string; semana: number; cursos: { nombre: string } } }
export const fuentesApi = {
  tarea: async (id: string) => revisar<TareaConTexto | null>(await supabase.from('materiales').select('titulo, texto, archivos(texto), tareas(entrega), sesiones(curso_id, semana, cursos(nombre))').eq('id', id).eq('tipo', 'tarea').maybeSingle()),
  /* Lo publicado en esta sesión y en las anteriores del mismo curso. Qué puede ver cada uno lo decide la base. */
  documentos: async (curso: string, semana: number) => revisar<SesionConDocumentos[]>(await supabase.from('sesiones')
    .select('semana, cursos(nombre), materiales(tipo, texto, archivos(nombre, texto))').eq('curso_id', curso).lte('semana', semana)),
}
