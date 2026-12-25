import { revisar, supabase } from '@/shared/api/supabase'
import type { Perfil, Persona, Rol } from '@/shared/tipos'

export const authenticationApi = {
  entrar: async (email: string, password: string) => revisar<{ user: { id: string } }>(await supabase.auth.signInWithPassword({ email, password })).user.id,

  registrar: async (email: string, password: string, datos: { nombre: string; rol: Rol }) =>
    revisar<{ user: { identities?: unknown[] } | null }>(await supabase.auth.signUp({ email, password, options: { data: datos } })).user,

  salir: async () => { await supabase.auth.signOut({ scope: 'local' }) },

  usuarioActual: async () => (await supabase.auth.getSession()).data.session?.user.id ?? null,

  perfil: async (id: string) => revisar<Perfil | null>(await supabase.from('perfiles').select('id, usuario, nombre, rol, estado').eq('id', id).maybeSingle()),

  hijos: async () => revisar<{ alumno: Persona }[]>(await supabase.from('familiares').select('alumno:perfiles!familiares_alumno_id_fkey(id, nombre)')),

  /* Avisa cuando la sesión se cierra, también si fue en otra pestaña. */
  alCerrarse: (hacer: () => void) => {
    const { data } = supabase.auth.onAuthStateChange(evento => { if (evento === 'SIGNED_OUT') hacer() })
    return () => data.subscription.unsubscribe()
  },
}
