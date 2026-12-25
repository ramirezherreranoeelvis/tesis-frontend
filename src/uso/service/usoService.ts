export type EventoUso = 'entrar' | 'pagina' | 'activo'
export interface SesionUso { usuario: string; id: string; ultimo: number }

/* Después de media hora sin hacer nada, lo que sigue es otra sesión. */
const PAUSA = 30 * 60_000
export const sesionVigente = (s: SesionUso | null, usuario: string, ahora: number) => s && s.usuario === usuario && ahora - s.ultimo < PAUSA ? s : null

/* Solo el tipo de página, nunca cuál tarea ni qué se escribió. */
const PAGINAS: [RegExp, string][] = [[/^\/$/, 'panel'], [/^\/tarea\/[^/]+\/tutor$/, 'tutor'], [/^\/tarea\/[^/]+\/lectura$/, 'lectura'], [/^\/tarea\//, 'tarea'], [/^\/calificacion\//, 'nota'], [/^\/curso\/[^/]+\/sesion\//, 'sesion'], [/^\/curso\/[^/]+\/notas$/, 'notas'], [/^\/curso\//, 'curso'], [/^\/(cursos|horario|avisos|perfil)$/, '$1']]
export function paginaDe(ruta: string): string {
  const regla = PAGINAS.find(([r]) => r.test(ruta))
  return regla ? ruta.match(regla[0])?.[1] ?? regla[1] : 'otra'
}
