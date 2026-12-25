import { Vacio } from '@/shared/components/Piezas'
import { DIAS } from '@/shared/constantes'
import { armarHorario } from '@/shared/lib/comunService'
import { horas } from '@/shared/lib/fechas'
import type { Clase, Curso } from '@/shared/tipos'

interface Props { clases: Clase[]; cursos: Curso[]; alPoner: (clase: Clase | null, curso: string, lugar: { dia: number; inicio: string; fin: string }) => void }
export function EditorHorario({ clases, cursos, alPoner }: Props) {
  if (!cursos.length) return <Vacio>Primero agrega los cursos de esta sección.</Vacio>
  return <div className="desliza" tabIndex={0} role="region" aria-label="Horario de la sección"><table className="tabla editor-horario"><thead><tr><th scope="col">Hora</th>{DIAS.map(d => <th scope="col" key={d}>{d}</th>)}</tr></thead>
    <tbody>{armarHorario(clases).map(f => <tr key={f.inicio + f.fin}><th scope="row">{horas(f.inicio, f.fin)}</th>{f.recreo ? <td colSpan={5}>Recreo</td> : f.dias.map((cs, d) => <td key={d}>
      <select aria-label={`${DIAS[d]}, ${horas(f.inicio, f.fin)}`} value={cs[0]?.curso.id ?? ''} onChange={e => alPoner(cs[0] ?? null, e.target.value, { dia: d + 1, inicio: f.inicio, fin: f.fin })}>
        <option value="">Libre</option>{cursos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></td>)}</tr>)}</tbody></table></div>
}
