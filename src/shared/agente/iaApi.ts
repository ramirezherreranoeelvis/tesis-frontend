import { revisar, supabase } from '../api/supabase'
import type { Pedido } from './iaService'

const ESPERA = 12000
export const iaApi = {
  /* Llama a la función agente-ia de Supabase. Ahí están la clave y los prompts, no en la web. */
  pedir: async (pedido: Pedido) => revisar<{ respuesta: unknown }>(await supabase.functions.invoke('agente-ia', { body: pedido, timeout: ESPERA })).respuesta,
}
