import { Etiqueta, Vacio } from '@/shared/components/Piezas'
import { ESTADOS_CUENTA, ROLES } from '@/shared/constantes'
import type { Cuenta } from '../service/accesosService'

interface Props { cuentas: Cuenta[]; yo: string; alValidar: (c: Cuenta) => void; alQuitar: (c: Cuenta) => void }
export function TablaCuentas({ cuentas, yo, alValidar, alQuitar }: Props) {
  if (!cuentas.length) return <Vacio>Nadie coincide con esa búsqueda.</Vacio>
  return <table className="tabla apila"><thead><tr><th scope="col">Nombre</th><th scope="col">Usuario</th><th scope="col">Perfil</th><th scope="col">Estado</th><th scope="col">Acción</th></tr></thead>
    <tbody>{cuentas.map(c => <tr key={c.id}><th scope="row">{c.nombre}<small>{c.detalle}</small></th><td data-t="Usuario">{c.usuario}</td><td data-t="Perfil">{ROLES[c.rol]}</td>
      <td data-t="Estado"><Etiqueta tono={ESTADOS_CUENTA[c.estado][1]}>{ESTADOS_CUENTA[c.estado][0]}</Etiqueta></td>
      <td data-t="Acción"><div className="acc">{c.id === yo ? 'Tu cuenta' : c.estado === 'pendiente' ? <><button className="btn pri" onClick={() => alValidar(c)}>Validar</button><button className="btn" onClick={() => alQuitar(c)}>Rechazar</button></>
        : c.estado === 'activo' ? <>{(c.rol === 'alumno' || c.rol === 'padre') && <button className="btn" onClick={() => alValidar(c)}>{c.rol === 'alumno' ? 'Cambiar sección' : 'Cambiar hijos'}</button>}<button className="btn" onClick={() => alQuitar(c)}>Quitar acceso</button></>
          : <button className="btn" onClick={() => alValidar(c)}>Dar acceso</button>}</div></td></tr>)}</tbody></table>
}
