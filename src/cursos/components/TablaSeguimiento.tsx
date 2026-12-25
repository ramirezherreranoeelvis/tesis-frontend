import { Link } from 'react-router'
import { EstadoDeTarea, LetraNota } from '@/shared/components/Piezas'
import type { Matriz } from '../service/cursosService'

export function TablaSeguimiento({ tareas, filas }: Matriz) {
  return <div className="desliza" tabIndex={0} role="region" aria-label="Seguimiento por alumno"><table className="tabla matriz">
    <thead><tr><th scope="col">Alumno</th>{tareas.map(t => <th scope="col" key={t.id}><Link to={`/tarea/${t.id}`}>{t.titulo}</Link></th>)}<th scope="col">Atrasadas</th></tr></thead>
    <tbody>{filas.map(f => <tr key={f.alumno.id}><th scope="row">{f.alumno.nombre}</th>{f.celdas.map((c, i) => <td key={tareas[i].id}>{c && <><LetraNota nota={c.nota} /><EstadoDeTarea estado={c.estado} />{c.ejercicios > 0 && <small>{c.bien} de {c.ejercicios} bien</small>}</>}</td>)}<td><b>{f.atrasadas}</b></td></tr>)}</tbody></table></div>
}
