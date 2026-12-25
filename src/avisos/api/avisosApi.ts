import { leerTodo, revisar, supabase } from '@/shared/api/supabase'
import type { Nota } from '@/shared/tipos'

export interface ReporteFila { alumno_id: string; perfiles: { nombre: string } | null; datos: { fecha: string; cursos: { curso: string; entregadas: number; total: number; atrasadas: number; notas: Nota[] }[] } }
export interface AvisoFila {
  id: string; origen: 'persona' | 'agente' | 'sistema'; titulo: string; texto: string; enlace: string | null; creado_en: string
  remitente: { nombre: string } | null; aviso_destinatarios: { leido_en: string | null }[]; aviso_reportes: ReporteFila[]
}
export interface EnviadoFila { id: string; titulo: string; creado_en: string; aviso_destinatarios: { leido_en: string | null }[]; aviso_reportes: { alumno_id: string }[] }
export type Destino = 'padres_seccion' | 'padres_alumno' | 'docentes'

const ULTIMOS = 100
export const avisosApi = {
  recibidos: async (usuario: string) => revisar<AvisoFila[]>(await supabase.from('avisos')
    .select('id, origen, titulo, texto, enlace, creado_en, remitente:perfiles!avisos_remitente_id_fkey(nombre), aviso_destinatarios!inner(leido_en), aviso_reportes(alumno_id, datos, perfiles(nombre))')
    .eq('aviso_destinatarios.usuario_id', usuario).order('creado_en', { ascending: false }).limit(ULTIMOS)),
  enviados: async (usuario: string) => leerTodo<EnviadoFila>((a, b) => supabase.from('avisos')
    .select('id, titulo, creado_en, aviso_destinatarios(leido_en), aviso_reportes(alumno_id)').eq('remitente_id', usuario).order('creado_en', { ascending: false }).order('id').range(a, b)),
  marcarLeidos: async (aviso: string | null) => revisar(await supabase.rpc('marcar_leidos', { p_aviso: aviso })),
  enviar: async (destino: Destino, id: string | null, titulo: string, texto: string, conReporte: boolean) =>
    revisar<number>(await supabase.rpc('enviar_aviso', { p_destino: destino, p_id: id, p_titulo: titulo, p_texto: texto, p_con_reporte: conReporte })),
}
