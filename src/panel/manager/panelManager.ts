import { comunApi } from '@/shared/api/comunApi'
import { aAlumnos, aClase, aCurso, aNotas, aSeguimiento } from '@/shared/lib/comunService'
import type { Perfil, Persona } from '@/shared/tipos'
import { panelApi } from '../api/panelApi'
import { armarDirector, armarDocente, armarFamilia, cursosVistos, delAnio, panelSinAlumno } from '../service/panelService'

export const panelManager = {
  async familia(perfil: Perfil, alumno: Persona | null) {
    if (!alumno) return panelSinAlumno(perfil)
    const [todos, clases] = await Promise.all([comunApi.cursos(), comunApi.horarios()])
    const cursos = delAnio(todos.map(aCurso), c => c.seccion.anio), alumnos = await comunApi.alumnos([...new Set(cursos.map(c => c.seccion.id))])
    const suyos = cursosVistos(cursos, aAlumnos(alumnos), alumno), ids = suyos.map(c => c.id)
    const [filas, notas] = await Promise.all([comunApi.seguimiento(ids, alumno.id), comunApi.notas(ids)])
    return armarFamilia(perfil, alumno, suyos, filas.map(aSeguimiento), aNotas(notas), clases.map(aClase))
  },
  async docente(perfil: Perfil) {
    const [todos, clases] = await Promise.all([comunApi.cursos(), comunApi.horarios()])
    const cursos = delAnio(todos.map(aCurso), c => c.seccion.anio)
    const [alumnos, filas] = await Promise.all([comunApi.alumnos([...new Set(cursos.map(c => c.seccion.id))]), comunApi.seguimiento(cursos.map(c => c.id))])
    return armarDocente(perfil, cursos, aAlumnos(alumnos), filas.map(aSeguimiento), clases.map(aClase))
  },
  async director(perfil: Perfil, elegida: string) {
    const [todas, cursos, cuentas] = await Promise.all([comunApi.secciones(), comunApi.cursos(), panelApi.cuentas()])
    const secciones = delAnio(todas, s => s.anio), seccion = secciones.find(s => s.id === elegida)?.id ?? secciones[0]?.id ?? ''
    const suyos = cursos.map(aCurso).filter(c => c.seccion.id === seccion), ids = suyos.map(c => c.id)
    const [alumnos, filas, notas] = await Promise.all([comunApi.alumnos(seccion ? [seccion] : []), comunApi.seguimiento(ids), comunApi.notas(ids)])
    return armarDirector(perfil, secciones, seccion, suyos, aAlumnos(alumnos), filas.map(aSeguimiento), aNotas(notas), cuentas)
  },
}
