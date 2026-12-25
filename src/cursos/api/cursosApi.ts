import { SEGUIMIENTO, type SeguimientoFila } from '@/shared/api/comunApi'
import { leerTodo, revisar, supabase } from '@/shared/api/supabase'
import type { TipoPeriodo } from '@/shared/tipos'

export interface SesionFila { semana: number; titulo: string | null; materiales: { id: string }[] }

export const cursosApi = {
  /* Solo lo que falta: al alumno, entregar; al docente y al director, calificar. Traer todo el año del colegio son miles de filas. */
  pendientes: async (cursos: string[], alumno?: string) => !cursos.length ? [] : leerTodo<SeguimientoFila>((a, b) => {
    const pedido = supabase.from('seguimiento').select(SEGUIMIENTO).in('curso_id', cursos)
    return (alumno ? pedido.eq('alumno_id', alumno).is('entregado_en', null) : pedido.eq('con_nota', true).not('entregado_en', 'is', null).is('nota', null))
      .order('vence').order('tarea_id').order('alumno_id').range(a, b)
  }),
  sesiones: async (curso: string) => revisar<SesionFila[]>(await supabase.from('sesiones').select('semana, titulo, materiales(id)').eq('curso_id', curso).order('semana')),
  cambiarPeriodo: async (curso: string, periodo: TipoPeriodo) => revisar(await supabase.rpc('cambiar_periodo', { p_curso: curso, p_periodo: periodo })),
}
