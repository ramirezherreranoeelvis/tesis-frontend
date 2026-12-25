import { Caja } from '@/shared/components/Piezas'
import type { Persona } from '@/shared/tipos'

export function CardCuenta({ usuario, hijos, alSalir }: { usuario: string; hijos: Persona[]; alSalir: () => void }) {
  return <Caja titulo="Tu cuenta"><p>Usuario: <b>{usuario}</b></p>{hijos.length > 0 && <p>Hijos: <b>{hijos.map(h => h.nombre).join(', ')}</b></p>}
    <div className="acc suelta"><button className="btn" onClick={alSalir}>Cerrar sesión</button></div></Caja>
}
