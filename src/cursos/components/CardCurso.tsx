import { Link } from 'react-router'
import { Dibujo } from '@/shared/components/Dibujos'
import { colorCurso } from '@/shared/lib/colores'
import type { TarjetaCurso } from '../service/cursosService'

export function CardCurso({ curso, detalle, pie, tono }: TarjetaCurso) {
  return <li><Link to={`/curso/${curso.id}`} style={colorCurso(curso.nombre)}><span className="c-dib"><Dibujo curso={curso.nombre} /></span><b>{curso.nombre}</b><span>{detalle}</span><small className={tono}>{pie}</small></Link></li>
}
