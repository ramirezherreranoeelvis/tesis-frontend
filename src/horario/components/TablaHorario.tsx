import { useState } from 'react'
import { Link } from 'react-router'
import { colorCurso } from '@/shared/lib/colores'
import { DIAS } from '@/shared/constantes'
import { armarHorario } from '@/shared/lib/comunService'
import { horas } from '@/shared/lib/fechas'
import type { Clase } from '@/shared/tipos'

/* En pantalla ancha es una tabla con toda la semana. En el celular, la agenda de un solo día. diaHoy: 1 es lunes; sábado y domingo no se marcan. */
export function TablaHorario({ clases, diaHoy, conSeccion }: { clases: Clase[]; diaHoy: number; conSeccion: boolean }) {
  const [dia, setDia] = useState(diaHoy <= 5 ? diaHoy - 1 : 0), hoy = (i: number) => i === diaHoy - 1 ? 'hoy' : ''
  const cuantas = clases.filter(c => c.dia === dia + 1).length
  return <section className="hoja panel-horario"><div className="dias" role="group" aria-label="Día">{DIAS.map((n, i) => <button className={hoy(i)} key={n} aria-pressed={i === dia} aria-label={hoy(i) ? `${n}, hoy` : n} onClick={() => setDia(i)}>{n.slice(0, 3)}</button>)}</div>
    <h2 className="dia-elegido" aria-live="polite">{DIAS[dia]}{hoy(dia) && ', hoy'} <small>{cuantas ? `${cuantas} ${cuantas === 1 ? 'clase' : 'clases'}` : 'Sin clases'}</small></h2>
    <table className="horario" data-dia={dia}><thead><tr><th scope="col">Hora</th>{DIAS.map((n, i) => <th scope="col" key={n} className={hoy(i)}><span>{n}</span></th>)}</tr></thead>
      <tbody>{armarHorario(clases).map(f => { const [de, a] = horas(f.inicio, f.fin).split(' – '); return <tr key={f.inicio + f.fin} className={f.recreo ? 'recreo' : ''}><th scope="row"><b>{de}</b> <span>a {a}</span></th>
        {f.recreo ? <td colSpan={5}>Recreo</td> : f.dias.map((cs, d) => <td key={d} className={`d${d} ${hoy(d)}`}>{cs.length ? cs.map(c => <Link key={c.id} to={`/curso/${c.curso.id}`} style={colorCurso(c.curso.nombre)}><b>{c.curso.nombre}</b><small>{conSeccion ? c.curso.seccion.nombre : c.curso.docente}</small></Link>) : <span className="libre">Libre</span>}</td>)}</tr> })}</tbody></table></section>
}
