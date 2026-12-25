import { leerTodo, supabase } from '@/shared/api/supabase'
import type { EstadoCuenta, Rol } from '@/shared/tipos'

export interface CuentaFila { id: string; nombre: string; rol: Rol; estado: EstadoCuenta }
export const panelApi = {
  cuentas: async () => leerTodo<CuentaFila>((a, b) => supabase.from('perfiles').select('id, nombre, rol, estado').in('estado', ['activo', 'pendiente']).order('nombre').order('id').range(a, b)),
}
