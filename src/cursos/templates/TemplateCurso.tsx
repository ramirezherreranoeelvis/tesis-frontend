import { CURSO } from '@/shared/datosPrueba'
import type { Curso, TipoPeriodo } from '@/shared/tipos'
import { AcordeonPeriodo } from '../components/AcordeonPeriodo'
import { EncabezadoCurso } from '@/shared/components/EncabezadoCurso'
import type { PeriodoCurso } from '../service/cursosService'

const PERIODOS: PeriodoCurso[] = [{ nombre: 'Bimestre 1', inicio: '2026-03-16', fin: '2026-05-15', actual: true, sesiones: [
  { semana: 1, titulo: 'Números de seis cifras', inicio: '2026-03-16', materiales: 2, actual: true }, { semana: 2, titulo: 'Suma y resta', inicio: '2026-03-23', materiales: 0, actual: false }] }]

interface Props { curso?: Curso; periodos?: PeriodoCurso[]; gestiona?: boolean; alCambiarPeriodo?: (p: TipoPeriodo) => void }
export default function TemplateCurso({ curso = CURSO, periodos = PERIODOS, gestiona = true, alCambiarPeriodo = () => {} }: Props) {
  const hayActual = periodos.some(p => p.actual)
  return <><EncabezadoCurso curso={curso} gestiona={gestiona}>{gestiona && <label className="campo corto">El curso se organiza por<select value={curso.periodo} onChange={e => alCambiarPeriodo(e.target.value as TipoPeriodo)}>
    <option value="mes">Mes</option><option value="bimestre">Bimestre</option><option value="trimestre">Trimestre</option></select></label>}</EncabezadoCurso>
    {periodos.map((p, i) => <AcordeonPeriodo key={p.nombre} cursoId={curso.id} periodo={p} abierto={hayActual ? p.actual : !i} />)}</>
}
