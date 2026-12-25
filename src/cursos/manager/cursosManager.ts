import { comunApi } from '@/shared/api/comunApi'
import { aAlumnos, aCurso, aNotas, aSeguimiento } from '@/shared/lib/comunService'
import type { Persona, Rol, TipoPeriodo } from '@/shared/tipos'
import { cursosApi as api } from '../api/cursosApi'
import { anioDe, armarLista, armarMatriz, armarPeriodos, misCursos } from '../service/cursosService'

const traerCurso = async (id: string) => {
  const fila = await comunApi.curso(id)
  return fila && aCurso(fila)
}

export const cursosManager = {
  async lista(rol: Rol, alumno: Persona | null, pedido: number | null) {
    const todos = (await comunApi.cursos()).map(aCurso)
    const alumnos = aAlumnos(await comunApi.alumnos([...new Set(todos.map(c => c.seccion.id))]))
    const mios = misCursos(rol, todos, alumnos, alumno), anio = anioDe(mios, pedido)
    const pendientes = await api.pendientes(mios.filter(c => c.seccion.anio === anio).map(c => c.id), alumno?.id)
    return armarLista(rol, mios, anio, alumnos, pendientes.map(aSeguimiento))
  },
  async curso(id: string) {
    const curso = await traerCurso(id)
    if (!curso) return { curso: null, periodos: [] }
    const [sesiones, calendario] = await Promise.all([api.sesiones(id), comunApi.calendario(curso.seccion.anio)])
    return { curso, periodos: armarPeriodos(curso, sesiones, calendario) }
  },
  async seguimiento(id: string) {
    const curso = await traerCurso(id)
    if (!curso) return { curso: null, matriz: { tareas: [], filas: [] } }
    const [alumnos, filas] = await Promise.all([comunApi.alumnos([curso.seccion.id]), comunApi.seguimiento([id])])
    return { curso, matriz: armarMatriz(aAlumnos(alumnos), filas.map(aSeguimiento)) }
  },
  async notas(id: string, alumno: Persona | null) {
    const curso = await traerCurso(id)
    return { curso, notas: curso ? aNotas(await comunApi.notas([id])).filter(n => n.alumnoId === alumno?.id) : [] }
  },
  cambiarPeriodo: (curso: string, periodo: TipoPeriodo) => api.cambiarPeriodo(curso, periodo),
}
