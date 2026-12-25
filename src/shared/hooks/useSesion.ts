import { createContext, useContext } from 'react'
import type { Perfil, Persona } from '../tipos'

export interface Sesion {
  perfil: Perfil
  hijos: Persona[]
  /* De quién se ven las notas: el propio alumno, o el hijo que eligió el padre. Docente y director: nadie. */
  alumno: Persona | null
  elegirHijo: (id: string) => void
  salir: () => Promise<void>
}
export const SesionContext = createContext<Sesion | null>(null)
export function useSesion(): Sesion {
  const sesion = useContext(SesionContext)
  if (!sesion) throw new Error('Esta página necesita una sesión iniciada.')
  return sesion
}
