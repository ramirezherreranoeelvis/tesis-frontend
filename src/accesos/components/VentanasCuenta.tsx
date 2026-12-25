import { VentanaForm } from '@/shared/components/Ventana'
import { ROLES } from '@/shared/constantes'
import type { Envio, Persona, Seccion } from '@/shared/tipos'
import type { Cuenta } from '../service/accesosService'

export function VentanaAcceso({ cuenta, secciones, alumnos, alAceptar, alCerrar }: { cuenta: Cuenta; secciones: Seccion[]; alumnos: Persona[]; alAceptar: Envio; alCerrar: () => void }) {
  const activa = cuenta.estado === 'activo'
  return <VentanaForm titulo={`${activa ? 'Cambiar los datos de' : 'Dar acceso a'} ${cuenta.nombre}`} boton={activa ? 'Guardar' : 'Dar acceso'} alAceptar={alAceptar} alCerrar={alCerrar}>
    {!activa && <p>Podrá entrar como {ROLES[cuenta.rol].toLowerCase()} con el usuario <b>{cuenta.usuario}</b>.</p>}
    {cuenta.rol === 'padre' && <fieldset className="lista-check"><legend>Hijos</legend>{alumnos.length ? alumnos.map(a => <label className="check" key={a.id}>
      <input type="checkbox" name="hijos" value={a.id} defaultChecked={cuenta.hijos.includes(a.id)} /> {a.nombre}</label>) : <p>Primero valida a los alumnos.</p>}</fieldset>}
    {cuenta.rol === 'alumno' && <label className="campo">Sección<select name="seccion" defaultValue={cuenta.seccionId}>{!cuenta.seccionId && <option value="">Elige una sección</option>}
      {secciones.map(s => <option key={s.id} value={s.id}>{s.nombre} ({s.anio})</option>)}</select></label>}</VentanaForm>
}
export function VentanaQuitar({ cuenta, alAceptar, alCerrar }: { cuenta: Cuenta; alAceptar: Envio; alCerrar: () => void }) {
  const rechaza = cuenta.estado === 'pendiente'
  return <VentanaForm titulo={rechaza ? `¿Rechazar a ${cuenta.nombre}?` : `¿Quitar el acceso a ${cuenta.nombre}?`} boton={rechaza ? 'Rechazar' : 'Quitar acceso'} alAceptar={alAceptar} alCerrar={alCerrar}>
    <p>No podrá entrar. Sus datos se conservan y puedes devolverle el acceso cuando quieras.</p></VentanaForm>
}
