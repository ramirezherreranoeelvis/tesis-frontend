import type { SupabaseClientOptions } from '@supabase/supabase-js'

/* Lo que depende de dónde corre la aplicación. La app móvil usa todo lo demás de esta carpeta, pero tiene su propia versión de este archivo. */
const { VITE_SUPABASE_URL, VITE_SUPABASE_KEY, VITE_DOMINIO_USUARIOS } = import.meta.env

export const url: string = VITE_SUPABASE_URL ?? ''
export const clave: string = VITE_SUPABASE_KEY ?? ''
/* Con esto se arma el correo de cada usuario: usuario@dominio. */
export const dominio: string = VITE_DOMINIO_USUARIOS ?? ''
export const opciones: SupabaseClientOptions<'public'> = {}
