import type { ReactNode } from 'react'
import { Barra } from '../components/Barra'
import { menuDe, type Enlace } from '../service/marcoService'

interface Props { menu?: Enlace[]; sinLeer?: number; ruta?: string; nombre?: string; children?: ReactNode }
export default function TemplateMarco({ menu = menuDe('docente', '/'), sinLeer = 3, ruta = '/', nombre = 'Carmen Salas Ríos', children }: Props) {
  return <><a className="saltar" href="#contenido" onClick={e => { e.preventDefault(); document.getElementById('contenido')?.focus() }}>Ir al contenido</a>
    <Barra menu={menu} sinLeer={sinLeer} ruta={ruta} nombre={nombre} /><main className="vista entra" id="contenido" tabIndex={-1} key={ruta}>{children}</main></>
}
