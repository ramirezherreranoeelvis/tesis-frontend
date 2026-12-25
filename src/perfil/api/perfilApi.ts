import { revisar, supabase } from '@/shared/api/supabase'

export const perfilApi = {
  correo: async () => (await supabase.auth.getSession()).data.session?.user.email ?? '',
  comprobarClave: async (email: string, password: string) => (await supabase.auth.signInWithPassword({ email, password })).error?.code ?? '',
  cambiarClave: async (password: string) => revisar(await supabase.auth.updateUser({ password })),
}
