import { leerTodo, revisar, supabase } from '@/shared/api/supabase'
import type { Perfil } from '@/shared/tipos'

export const accesosApi = {
  cuentas: () => leerTodo<Perfil>((a, b) => supabase.from('perfiles').select('id, usuario, nombre, rol, estado').order('nombre').order('id').range(a, b)),
  familiares: () => leerTodo<{ padre_id: string; alumno_id: string }>((a, b) => supabase.from('familiares').select('padre_id, alumno_id').order('padre_id').order('alumno_id').range(a, b)),
  matriculas: () => leerTodo<{ alumno_id: string; seccion_id: string }>((a, b) => supabase.from('matriculas').select('alumno_id, seccion_id').order('alumno_id').order('anio').range(a, b)),
  validar: async (usuario: string, seccion: string | null, hijos: string[] | null) =>
    revisar(await supabase.rpc('validar_cuenta', { p_usuario: usuario, p_seccion: seccion, p_hijos: hijos })),
  quitar: async (usuario: string, rechazar: boolean) => revisar(await supabase.rpc('quitar_acceso', { p_usuario: usuario, p_rechazar: rechazar })),
}
