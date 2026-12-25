import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { CabeceraCurso } from './Piezas'
import { cursoConSeccion } from '../lib/comunService'
import type { Curso } from '../tipos'

/* Título del curso y sus pestañas. El docente y el director ven Seguimiento; la familia ve Notas. */
export function EncabezadoCurso({ curso, gestiona, children }: { curso: Curso; gestiona: boolean; children?: ReactNode }) {
  return <><CabeceraCurso curso={curso.nombre} titulo={cursoConSeccion(curso)} sub={`${curso.docente}, ${curso.seccion.anio}`} volver={{ a: '/cursos', texto: 'Cursos' }}>{children}</CabeceraCurso>
    <nav className="pestanas" aria-label="Partes del curso"><NavLink end to={`/curso/${curso.id}`}>Sesiones</NavLink>
      <NavLink to={`/curso/${curso.id}/${gestiona ? 'seguimiento' : 'notas'}`}>{gestiona ? 'Seguimiento' : 'Notas'}</NavLink></nav></>
}
