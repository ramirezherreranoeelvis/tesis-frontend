import { supabase } from '@/shared/api/supabase'

export const marcoApi = {
  sinLeer: async (usuario: string) => (await supabase.from('aviso_destinatarios').select('aviso_id', { count: 'exact', head: true }).eq('usuario_id', usuario).is('leido_en', null)).count,
}
