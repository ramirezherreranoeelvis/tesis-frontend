import { elegirAnio } from '@/shared/lib/comunService'
import { agrupar, porNombre, sinTildes } from '@/shared/lib/texto'
import type { EstadoCuenta, Perfil, Persona, Rol, Seccion } from '@/shared/tipos'

export interface Cuenta extends Perfil { detalle: string; seccionId: string; hijos: string[] }
export interface Accesos { cuentas: Cuenta[]; secciones: Seccion[]; alumnos: Persona[] }
export interface FiltroCuentas { busca: string; rol: Rol | 'todos'; estado: EstadoCuenta | 'todos' }

const ORDEN: EstadoCuenta[] = ['pendiente', 'activo', 'bloqueado', 'rechazado']

export function armarAccesos(perfiles: Perfil[], familiares: { padre_id: string; alumno_id: string }[], matriculas: { alumno_id: string; seccion_id: string }[], todas: Seccion[]): Accesos {
  const anio = elegirAnio(todas.map(s => s.anio)), secciones = todas.filter(s => s.anio === anio)
  const seccion = new Map(secciones.map(s => [s.id, s])), nombre = new Map(perfiles.map(p => [p.id, p.nombre]))
  const de = new Map(matriculas.filter(m => seccion.has(m.seccion_id)).map(m => [m.alumno_id, seccion.get(m.seccion_id)!]))
  const hijos = agrupar(familiares, f => f.padre_id)
  return {
    secciones,
    alumnos: perfiles.filter(p => p.rol === 'alumno' && p.estado === 'activo').sort(porNombre).map(p => ({ id: p.id, nombre: de.has(p.id) ? `${p.nombre}, ${de.get(p.id)!.nombre}` : p.nombre })),
    cuentas: perfiles.map(p => {
      const suyos = (hijos.get(p.id) ?? []).map(f => f.alumno_id)
      return { ...p, hijos: suyos, seccionId: de.get(p.id)?.id ?? '', detalle: p.rol === 'padre' ? suyos.map(h => nombre.get(h)).join(', ') : p.rol === 'alumno' ? de.get(p.id)?.nombre ?? 'Sin sección' : '' }
    }).sort((a, b) => ORDEN.indexOf(a.estado) - ORDEN.indexOf(b.estado) || porNombre(a, b)),
  }
}
export const filtrarCuentas = (cuentas: Cuenta[], { busca, rol, estado }: FiltroCuentas) => cuentas.filter(c =>
  (rol === 'todos' || c.rol === rol) && (estado === 'todos' || c.estado === estado) && sinTildes(`${c.nombre} ${c.usuario}`).includes(sinTildes(busca.trim())))

export function prepararAcceso(cuenta: Cuenta, { seccion, hijos }: { seccion: string; hijos: string[] }) {
  if (cuenta.rol === 'alumno' && !seccion) throw new Error('Elige la sección del alumno. Si no hay ninguna, créala en Colegio.')
  if (cuenta.rol === 'padre' && !hijos.length) throw new Error('Elige al menos un hijo.')
  return { seccion: cuenta.rol === 'alumno' ? seccion : null, hijos: cuenta.rol === 'padre' ? hijos : null }
}
