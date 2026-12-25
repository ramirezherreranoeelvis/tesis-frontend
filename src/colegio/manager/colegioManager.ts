import { comunApi } from '@/shared/api/comunApi'
import { aAlumnos, aClase, aCurso } from '@/shared/lib/comunService'
import type { Clase, Curso } from '@/shared/tipos'
import { colegioApi as api } from '../api/colegioApi'
import { aniosDisponibles, anioInicial, iniciosDe, revisarCurso, revisarDocente, revisarInicios, type Colegio, type CuerpoCurso } from '../service/colegioService'

export const colegioManager = {
  async obtener(pedido: number | null): Promise<Colegio> {
    const [todas, cursos, clases, docentes] = await Promise.all([comunApi.secciones(), comunApi.cursos(), comunApi.horarios(), api.docentes()])
    const anio = pedido ?? anioInicial(todas), secciones = todas.filter(s => s.anio === anio)
    const [alumnos, semanas] = await Promise.all([comunApi.alumnos(secciones.map(s => s.id)), comunApi.calendario(anio)])
    return {
      anio, anios: aniosDisponibles(todas), secciones, docentes, alumnos: aAlumnos(alumnos), inicios: iniciosDe(semanas),
      cursos: cursos.map(aCurso).filter(c => c.seccion.anio === anio), clases: clases.map(aClase).filter(c => c.curso.seccion.anio === anio),
    }
  },
  crearSeccion: api.crearSeccion,
  quitarSeccion: api.quitarSeccion,
  async crearCurso(seccion: string, cuerpo: CuerpoCurso) {
    revisarCurso(cuerpo)
    await api.crearCurso({ seccion_id: seccion, docente_id: cuerpo.docente, nombre: cuerpo.nombre, periodo: cuerpo.periodo })
  },
  async cambiarDocente(curso: Curso, docente: string, clases: Clase[]) {
    revisarDocente(curso, docente, clases)
    await api.cambiarDocente(curso.id, docente)
  },
  quitarCurso: api.quitarCurso,
  async ponerClase(clase: Clase | null, curso: string, lugar: { dia: number; inicio: string; fin: string }) {
    if (!clase) return api.crearClase({ curso_id: curso, ...lugar })
    return curso ? api.cambiarClase(clase.id, curso) : api.quitarClase(clase.id)
  },
  async guardarCalendario(anio: number, inicios: string[]) {
    revisarInicios(anio, inicios)
    await api.guardarCalendario(anio, inicios)
  },
}
