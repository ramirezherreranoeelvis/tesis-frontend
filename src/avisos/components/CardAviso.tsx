import { Link } from 'react-router'
import { LetraNota, Parrafo } from '@/shared/components/Piezas'
import { fechaCorta } from '@/shared/lib/fechas'
import type { Aviso, Reporte } from '../service/avisosService'

function TablaReporte({ alumno, fecha, cursos }: Reporte) {
  return <div className="reporte"><h3>Reporte de {alumno} al {fechaCorta(fecha)}</h3><table className="tabla apila"><thead><tr><th scope="col">Curso</th><th scope="col">Entregadas</th><th scope="col">Atrasadas</th><th scope="col">Últimas notas</th></tr></thead>
    <tbody>{cursos.map(c => <tr key={c.curso}><th scope="row">{c.curso}</th><td data-t="Entregadas">{c.entregadas} de {c.total}</td><td data-t="Atrasadas">{c.atrasadas}</td><td data-t="Últimas notas">{c.notas.length ? <span className="fila-e">{c.notas.map((n, i) => <LetraNota key={i} nota={n} />)}</span> : 'Sin notas'}</td></tr>)}</tbody></table></div>
}
export function CardAviso({ aviso: a, alLeer }: { aviso: Aviso; alLeer: (a: Aviso) => void }) {
  return <article className={`hoja aviso ${a.leido ? '' : 'nuevo'}`}><h2>{!a.leido && <span className="punto">Nuevo</span>}{a.titulo}</h2><small>{a.de}, {fechaCorta(a.fecha)}</small>{a.texto && <Parrafo>{a.texto}</Parrafo>}{a.reportes.map(r => <TablaReporte key={r.id} {...r} />)}
    <div className="acc">{a.enlace && <Link className="btn" to={a.enlace} onClick={() => { if (!a.leido) alLeer(a) }}>Abrir</Link>}{!a.leido && <button className="btn" onClick={() => alLeer(a)}>Marcar como leído</button>}</div></article>
}
