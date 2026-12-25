/* Datos inventados para ver los templates sin conexión. La plataforma real nunca los usa: cada página pasa los suyos. */
import type { Alumno, Clase, Curso, Seguimiento } from './tipos'

export const CURSO: Curso = { id: 'mat6', nombre: 'Matemática', periodo: 'bimestre', seccion: { id: 's6', anio: 2026, nombre: '6.º A' }, docenteId: 'd1', docente: 'Carmen Salas Ríos' }
export const CURSOS: Curso[] = [CURSO,
  { ...CURSO, id: 'com6', nombre: 'Comunicación', periodo: 'trimestre', docenteId: 'd2', docente: 'Jorge Paredes Luna' },
  { ...CURSO, id: 'cie6', nombre: 'Ciencia y Tecnología', periodo: 'mes' }]
export const ALUMNOS: Alumno[] = [{ id: 'a1', nombre: 'Mateo Rojas Silva', seccionId: 's6' }, { id: 'a2', nombre: 'Ariana Campos Díaz', seccionId: 's6' }]
export const SEGUIMIENTO: Seguimiento[] = [
  { tareaId: 't1', titulo: 'Halla el valor de x', cursoId: 'mat6', alumnoId: 'a1', vence: '2026-11-06', conNota: true, entregadoEn: null, estado: 'pendiente', nota: null, ejercicios: 0, bien: 0 },
  { tareaId: 't1', titulo: 'Halla el valor de x', cursoId: 'mat6', alumnoId: 'a2', vence: '2026-11-06', conNota: true, entregadoEn: '2026-11-03T15:00:00Z', estado: 'entregada', nota: 'A', ejercicios: 5, bien: 4 },
]
export const CLASES: Clase[] = [{ id: 'h1', dia: 1, inicio: '08:00', fin: '09:30', curso: CURSO }, { id: 'h2', dia: 2, inicio: '09:30', fin: '10:15', curso: CURSOS[1] }]
