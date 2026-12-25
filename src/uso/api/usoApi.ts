import { supabase } from '@/shared/api/supabase'
import type { EventoUso } from '../service/usoService'

/* Si falla no se avisa: el alumno no tiene nada que hacer con ese error. */
export const usoApi = { registrar: async (sesion: string, evento: EventoUso, pagina: string) => { await supabase.rpc('registrar_uso', { p_sesion: sesion, p_evento: evento, p_pagina: pagina }) } }
