import type { Pendiente } from './avanceService'

/* Guarda lo que todavía no llegó a la base, por si se va internet. Se borra apenas se envía. */
const clave = (usuario: string, tarea: string) => `agente:tutor:${usuario}:${tarea}`

export const avanceStorage = {
  leer(usuario: string, tarea: string): Pendiente | null {
    try { return JSON.parse(localStorage.getItem(clave(usuario, tarea)) ?? 'null') } catch { return null }
  },
  guardar: (usuario: string, tarea: string, p: Pendiente) => localStorage.setItem(clave(usuario, tarea), JSON.stringify(p)),
  quitar: (usuario: string, tarea: string) => localStorage.removeItem(clave(usuario, tarea)),
}
