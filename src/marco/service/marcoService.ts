import type { NombreIcono } from '@/shared/components/Icono'
import type { Rol } from '@/shared/tipos'

export interface Enlace { a: string; texto: string; icono: NombreIcono; actual: boolean }
const ENLACES: Record<string, [string, string, NombreIcono]> = {
  panel: ['/', 'Panel', 'panel'], cursos: ['/cursos', 'Cursos', 'cursos'], recursos: ['/recursos', 'Recursos', 'recursos'], horario: ['/horario', 'Horario', 'horario'], mensajes: ['/mensajes', 'Avisos', 'mensajes'], colegio: ['/colegio', 'Colegio', 'colegio'], accesos: ['/accesos', 'Accesos', 'accesos'],
}
const MENU: Record<Rol, string[]> = {
  alumno: ['panel', 'cursos', 'horario'], padre: ['panel', 'cursos', 'horario'], docente: ['panel', 'cursos', 'recursos', 'horario', 'mensajes'], director: ['panel', 'cursos', 'horario', 'mensajes', 'colegio', 'accesos'],
}
/* Un curso, una sesión, una tarea y una calificación son parte de Cursos. */
const DE_CURSOS = /^\/(curso|tarea|calificacion)\//
export const menuDe = (rol: Rol, ruta: string): Enlace[] => MENU[rol].map(k => {
  const [a, texto, icono] = ENLACES[k]
  return { a, texto, icono, actual: ruta === a || (k === 'cursos' && DE_CURSOS.test(ruta)) || (k === 'recursos' && ruta.startsWith('/recurso/')) }
})
