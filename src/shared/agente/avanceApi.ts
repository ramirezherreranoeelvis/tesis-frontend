import type { Ejercicio, EstadoEtapa } from '../tipos'
import { revisar, supabase } from '../api/supabase'
import type { Evento } from './avanceService'

export interface AvanceFila { etapas: EstadoEtapa[]; ejercicios: { numero: number; enunciado: string; correcto: boolean | null; intentos: number; error: string; respuesta: string }[] }

export const avanceApi = {
  leer: async (tarea: string, alumno: string) => revisar<AvanceFila | null>(await supabase.from('entregas')
    .select('etapas, ejercicios(numero, enunciado, correcto, intentos, error, respuesta)').eq('tarea_id', tarea).eq('alumno_id', alumno).maybeSingle()),
  guardar: async (tarea: string, etapas: EstadoEtapa[], ejercicios: Ejercicio[], dudas: string[]) =>
    revisar<boolean>(await supabase.rpc('guardar_avance', { p_tarea: tarea, p_etapas: etapas, p_ejercicios: ejercicios, p_dudas: dudas })),
  registrarEvento: async (tarea: string, { regla, detalle }: Evento) => revisar(await supabase.rpc('registrar_evento', { p_tarea: tarea, p_regla: regla, p_detalle: detalle })),
}
