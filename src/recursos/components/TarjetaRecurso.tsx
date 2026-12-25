import { Link } from 'react-router'
import { Etiqueta } from '@/shared/components/Piezas'
import { TEMAS_MATE, TIPOS_RECURSO } from '@/shared/constantes'
import { plural } from '@/shared/lib/texto'
import type { EstadoRecurso, Resumen } from '../service/recursosService'

const ESTADOS: Record<EstadoRecurso, [string, string]> = { aprobado: ['Aprobado', 'bien'], borrador: ['Borrador', 'ojo'], retirado: ['Retirado', ''] }
export function TarjetaRecurso({ recurso: r, alRetirar }: { recurso: Resumen; alRetirar: () => void }) {
  const [estado, tono] = ESTADOS[r.estado]
  return <li className="recurso"><div><h3><Link to={`/recurso/${r.id}`}>{r.titulo}</Link></h3><p>{TIPOS_RECURSO[r.tipo]}{r.tema ? `, ${TEMAS_MATE[r.tema].toLowerCase()}` : `, ${plural(r.preguntas, 'pregunta', 'preguntas')}`}</p>
    {r.tema && <p><small>{r.necesidad ? `Se recomienda cuando: ${r.necesidad.charAt(0).toLowerCase()}${r.necesidad.slice(1)}` : 'Se recomienda ante cualquier dificultad del tema'}</small></p>}</div>
    <p className="fila-e"><Etiqueta tono={tono}>{estado}</Etiqueta>{r.version > 0 && <small>Versión {r.version}</small>}</p>
    <div className="opc"><Link className="enlace" to={`/recurso/${r.id}`}>Editar</Link>{r.estado === 'aprobado' && <button onClick={alRetirar}>Retirar</button>}</div></li>
}
