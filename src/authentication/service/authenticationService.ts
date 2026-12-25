import { DOMINIO } from '@/shared/constantes'
import { porNombre } from '@/shared/lib/texto'
import type { EstadoCuenta, Perfil, Persona, Rol } from '@/shared/tipos'

export interface CuerpoLogin { usuario: string; clave: string }
export interface CuerpoSolicitud extends CuerpoLogin { nombre: string; rol: string }

const SIN_ACCESO: Partial<Record<EstadoCuenta, string>> = {
  pendiente: 'El director todavía no valida tu cuenta.',
  bloqueado: 'Tu cuenta no tiene acceso. Consulta con el director.',
  rechazado: 'Tu cuenta no tiene acceso. Consulta con el director.',
}
/* Supabase pide un correo: se arma con el usuario. */
export const correoDe = (usuario: string) => `${usuario.trim().toLowerCase()}@${DOMINIO}`

export const motivoSinAcceso = (perfil: Perfil | null) => perfil ? SIN_ACCESO[perfil.estado] ?? '' : 'No encontramos tu perfil. Consulta con el director.'

export function prepararSolicitud({ nombre, usuario, clave, rol }: CuerpoSolicitud) {
  if (!nombre) throw new Error('Escribe tu nombre.')
  if (!/^[a-z0-9][a-z0-9_.-]{1,28}[a-z0-9]$/i.test(usuario) || usuario.includes('..'))
    throw new Error('El usuario lleva de 3 a 30 letras o números, sin espacios, tildes ni ñ.')
  if (clave.length < 8) throw new Error('La contraseña necesita al menos 8 caracteres.')
  const permitido: Rol = rol === 'alumno' || rol === 'docente' ? rol : 'padre'
  return { correo: correoDe(usuario), clave, datos: { nombre, rol: permitido } }
}
/* A quién se está mirando: el alumno se ve a sí mismo y el padre ve al hijo que eligió. */
export function alumnoVisto(perfil: Perfil, hijos: Persona[], elegido: string | null): Persona | null {
  if (perfil.rol === 'alumno') return { id: perfil.id, nombre: perfil.nombre }
  return perfil.rol === 'padre' ? hijos.find(h => h.id === elegido) ?? hijos[0] ?? null : null
}
export const ordenarHijos = (filas: { alumno: Persona }[]) => filas.map(f => f.alumno).sort(porNombre)
