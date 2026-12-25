import { createClient } from '@supabase/supabase-js'

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_KEY: clave, VITE_DOMINIO_USUARIOS: dominio } = import.meta.env

export const hayConexion = Boolean(url && clave && dominio)
export const supabase = createClient(url || 'http://sin-configurar', clave || 'sin-configurar')

const SIN_RED = 'No hay conexión. Revisa tu internet e inténtalo otra vez.'
interface Fallo { message: string; code?: string }
const POR_CODIGO: Record<string, string> = {
  '23505': 'Ya existe uno igual.',
  '23503': 'No se puede quitar porque ya tiene información guardada.',
  '23514': 'Algún dato no es válido. Revísalo.',
  '22P02': 'No encontramos lo que buscas.',
  PGRST116: 'No encontramos lo que buscas.',
  invalid_credentials: 'El usuario o la contraseña no coinciden.',
  email_not_confirmed: 'Falta apagar «Confirm email» en Supabase para que las cuentas puedan entrar.',
  email_provider_disabled: 'Falta encender el proveedor «Email» en Supabase para que las cuentas puedan entrar.',
  user_already_exists: 'Ese usuario ya existe. Elige otro.',
  email_exists: 'Ese usuario ya existe. Elige otro.',
  email_address_invalid: 'Supabase no acepta ese usuario. Prueba con otro.',
  weak_password: 'Esa contraseña es muy fácil de adivinar. Elige otra.',
  same_password: 'La contraseña nueva tiene que ser distinta.',
  over_request_rate_limit: 'Hubo muchos intentos seguidos. Espera unos minutos.',
  over_email_send_rate_limit: 'Falta apagar «Confirm email» en Supabase para poder crear cuentas.',
}
/* Los mensajes que escribimos en el SQL ya están en español. Los demás se traducen. */
export function traducir({ message = '', code = '' }: Fallo): string {
  if (POR_CODIGO[code]) return POR_CODIGO[code]
  if (/fetch|network/i.test(message)) return SIN_RED
  if (/row-level security|permission denied|jwt/i.test(message)) return 'Tu cuenta no tiene permiso para hacer eso.'
  if (code === 'P0001' || code === '42501') return message
  if (/exceeded the maximum|too large/i.test(message)) return 'El archivo pesa más de 20 MB.'
  if (/mime type/i.test(message)) return 'Ese tipo de archivo no está permitido.'
  console.error('Error sin traducir:', code, message)
  return 'Algo salió mal. Inténtalo otra vez.'
}

/* Se distingue de los demás errores para guardar el trabajo del alumno y enviarlo cuando vuelva internet. */
export class SinConexion extends Error {}

/* Devuelve los datos de una respuesta de Supabase, o lanza un error que se puede mostrar. */
export function revisar<T>({ data, error }: { data: unknown; error: Fallo | null }): T {
  if (error) { const mensaje = traducir(error); throw mensaje === SIN_RED ? new SinConexion(mensaje) : new Error(mensaje) }
  return data as T
}

/* Supabase entrega hasta 1000 filas por pedido. Esto pide las que falten. */
const LOTE = 1000
export async function leerTodo<T>(pedir: (desde: number, hasta: number) => PromiseLike<{ data: unknown; error: Fallo | null }>): Promise<T[]> {
  const filas: T[] = []
  for (;;) {
    const lote = revisar<T[]>(await pedir(filas.length, filas.length + LOTE - 1))
    filas.push(...lote)
    if (lote.length < LOTE) return filas
  }
}
