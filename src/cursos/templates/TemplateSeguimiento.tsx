import { Vacio } from '@/shared/components/Piezas'
import { ALUMNOS, CURSO, SEGUIMIENTO } from '@/shared/datosPrueba'
import type { Curso } from '@/shared/tipos'
import { EncabezadoCurso } from '@/shared/components/EncabezadoCurso'
import { TablaSeguimiento } from '../components/TablaSeguimiento'
import type { Matriz } from '../service/cursosService'

const MATRIZ: Matriz = { tareas: [{ id: 't1', titulo: 'Halla el valor de x' }], filas: ALUMNOS.map((alumno, i) => ({ alumno, celdas: [SEGUIMIENTO[i]], atrasadas: 0 })) }

export default function TemplateSeguimiento({ curso = CURSO, matriz = MATRIZ }: { curso?: Curso; matriz?: Matriz }) {
  return <><EncabezadoCurso curso={curso} gestiona />{matriz.tareas.length ? <><p className="leyenda">Toca el título de una tarea para ver las entregas.</p><TablaSeguimiento {...matriz} /></> : <Vacio>Este curso todavía no tiene tareas.</Vacio>}</>
}
