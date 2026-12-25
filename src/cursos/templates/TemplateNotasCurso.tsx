import { Link } from 'react-router'
import { LetraNota, Vacio } from '@/shared/components/Piezas'
import { ESCALA } from '@/shared/constantes'
import { CURSO } from '@/shared/datosPrueba'
import { enlaceNota } from '@/shared/lib/comunService'
import type { Curso, NotaPuesta } from '@/shared/tipos'
import { EncabezadoCurso } from '@/shared/components/EncabezadoCurso'

const NOTAS: NotaPuesta[] = [{ materialId: 't1', tipo: 'tarea', titulo: 'Suma de fracciones', cursoId: 'mat6', alumnoId: 'a1', nota: 'A', comentario: 'Muy ordenado.', fecha: '2026-09-12T12:00:00Z' }]

export default function TemplateNotasCurso({ curso = CURSO, notas = NOTAS }: { curso?: Curso; notas?: NotaPuesta[] }) {
  return <><EncabezadoCurso curso={curso} gestiona={false} />{notas.length ? <ul className="hoja filas">{notas.map(n => <li key={n.materialId}><Link to={enlaceNota(n)}><span><b>{n.titulo}</b><small>{n.comentario || ESCALA[n.nota]}</small></span><LetraNota nota={n.nota} /></Link></li>)}</ul> : <Vacio>Todavía no hay notas en este curso.</Vacio>}</>
}
