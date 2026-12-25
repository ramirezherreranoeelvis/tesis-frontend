import { Link } from 'react-router'
import { fechaCorta } from '@/shared/lib/fechas'
import { plural } from '@/shared/lib/texto'
import type { PeriodoCurso } from '../service/cursosService'

export function AcordeonPeriodo({ cursoId, periodo: p, abierto }: { cursoId: string; periodo: PeriodoCurso; abierto: boolean }) {
  return <details className="periodo" open={abierto}><summary><b>{p.nombre}</b>{p.inicio && <span>{fechaCorta(p.inicio)} al {fechaCorta(p.fin)}</span>}{p.actual && <em>Vas aquí</em>}<small>{p.sesiones.length} sesiones</small></summary>
    <ol className="sesiones">{p.sesiones.map(s => <li key={s.semana}><Link to={`/curso/${cursoId}/sesion/${s.semana}`} className={s.actual ? 'actual' : ''}><i>{s.semana}</i>
      <span><b>{s.titulo}</b>{s.inicio && <small>Semana del {fechaCorta(s.inicio)}{s.actual && ' (esta semana)'}</small>}</span><small>{s.materiales ? plural(s.materiales, 'material', 'materiales') : ''}</small></Link></li>)}</ol></details>
}
