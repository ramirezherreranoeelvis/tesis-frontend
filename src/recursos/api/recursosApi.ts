import { revisar, supabase } from '@/shared/api/supabase'
import type { CuerpoRecurso, Recurso } from '../service/recursosService'

const LISTA = 'id, area, tipo, tema, necesidad, titulo, competencia, preguntas, estado, version'
export const recursosApi = {
  mios: async (docente: string) => revisar<Omit<Recurso, 'contenido' | 'fuente'>[]>(await supabase.from('recursos').select(LISTA).eq('docente_id', docente).order('area').order('titulo')),
  uno: async (id: string, docente: string) => revisar<Recurso | null>(await supabase.from('recursos').select(`${LISTA}, fuente, contenido`).eq('id', id).eq('docente_id', docente).maybeSingle()),
  guardar: async (id: string | null, r: CuerpoRecurso) => revisar<string>(await supabase.rpc('guardar_recurso', {
    p_area: r.area, p_tipo: r.tipo, p_titulo: r.titulo, p_contenido: r.contenido, p_aprobar: r.aprobar, p_tema: r.tema, p_necesidad: r.necesidad, p_competencia: r.competencia, p_fuente: r.fuente, p_preguntas: r.preguntas, p_id: id,
  })),
  retirar: async (id: string) => revisar(await supabase.rpc('retirar_recurso', { p_id: id })),
}
