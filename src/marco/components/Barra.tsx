import { Link } from 'react-router'
import { Icono } from '@/shared/components/Icono'
import type { Enlace } from '../service/marcoService'

export function Barra({ menu, sinLeer, ruta, nombre }: { menu: Enlace[]; sinLeer: number; ruta: string; nombre: string }) {
  const actual = (a: string) => ruta === a ? 'page' as const : undefined
  return <header className="barra"><Link className="marca" to="/"><img src="/logo.png" alt="" width="177" height="195" /><span><b>Agente académico</b><small>I.E. 2005 Retablo</small></span></Link>
    <nav className={`menu ${menu.length > 5 ? 'lleno' : ''}`} aria-label="Principal">{menu.map(e => <Link key={e.a} to={e.a} aria-current={e.actual ? 'page' : undefined}><Icono nombre={e.icono} tamano={22} /><span>{e.texto}</span></Link>)}</nav>
    <div className="iconos"><Link to="/avisos" aria-label={`Notificaciones${sinLeer ? `, ${sinLeer} sin leer` : ''}`} aria-current={actual('/avisos')}><Icono nombre="campana" />{sinLeer > 0 && <i>{sinLeer > 99 ? '99+' : sinLeer}</i>}</Link>
      <Link to="/perfil" aria-label={`Perfil de ${nombre}`} aria-current={actual('/perfil')}><Icono nombre="perfil" /></Link></div></header>
}
