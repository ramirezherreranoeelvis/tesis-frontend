import { Cabecera, ElegirHijo, Vacio } from '@/shared/components/Piezas'
import { CURSOS } from '@/shared/datosPrueba'
import type { Persona } from '@/shared/tipos'
import { CardCurso } from '../components/CardCurso'
import type { ListaCursos } from '../service/cursosService'

const LISTA: ListaCursos = { anio: 2026, anios: [2026, 2025], grupos: [{ nombre: '', tarjetas: CURSOS.map((curso, i) => ({ curso, detalle: curso.docente, pie: i ? '✓ Al día' : '1 tarea por entregar', tono: i ? 'listo' : 'falta' })) }] }

interface Props { lista?: ListaCursos; hijos?: Persona[]; hijo?: string; alElegirAnio?: (anio: number) => void; alElegirHijo?: (id: string) => void }
export default function TemplateCursos({ lista = LISTA, hijos = [], hijo = '', alElegirAnio = () => {}, alElegirHijo = () => {} }: Props) {
  return <><Cabecera titulo="Cursos"><div className="filtros"><ElegirHijo hijos={hijos} elegido={hijo} alElegir={alElegirHijo} />
    {lista.anios.length > 1 && <label className="campo corto">Año<select value={lista.anio} onChange={e => alElegirAnio(Number(e.target.value))}>{lista.anios.map(a => <option key={a}>{a}</option>)}</select></label>}</div></Cabecera>
    {lista.grupos.some(g => g.tarjetas.length) ? lista.grupos.map(g => <section key={g.nombre}>{g.nombre && <h2 className="grupo">{g.nombre}</h2>}<ul className="cursos">{g.tarjetas.map(t => <CardCurso key={t.curso.id} {...t} />)}</ul></section>) : <Vacio>No hay cursos en {lista.anio}.</Vacio>}</>
}
