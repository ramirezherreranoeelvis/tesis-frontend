import { ALUMNOS, CURSO } from '@/shared/datosPrueba'
import type { Duda, Entrega, Tarea } from './service/tareasService'

/* Datos inventados para ver los templates de esta feature sin conexión. */
export const TAREA: Tarea = { id: 't1', titulo: 'Halla el valor de x', texto: 'Resuelve en tu cuaderno y sube una foto:\n3x + 4 = 10\n5x + 2 = 17', archivos: [{ id: 'f1', nombre: 'guia-ecuaciones.pdf', tamano: 48000, ruta: '' }], curso: CURSO, semana: 30, vence: '2026-11-06', conNota: true, entrega: 'archivo', tema: 'ecuacion', preguntas: [{ texto: '3x + 4 = 10', tipo: 'resolver', tema: 'ecuacion' }, { texto: '5x + 2 = 17', tipo: 'resolver', tema: 'ecuacion' }] }
export const ENTREGAS: Entrega[] = [
  { alumno: ALUMNOS[0], texto: '', archivos: [], etapas: ['hecho', 'saltado', '', ''], ejercicios: [], bien: 0, marcadas: 0, escritas: 0, entregado: '', estado: 'pendiente', nota: null, comentario: '', dispensada: false },
  { alumno: ALUMNOS[1], texto: 'x = 2, x = 3', archivos: [], etapas: ['hecho', 'hecho', 'hecho', 'hecho'], ejercicios: [{ texto: 'Halla el valor de x: 2x + 3 = 9', ok: true, intentos: 1, error: '' }, { texto: '¿Cómo comprobaste tu respuesta?', ok: null, intentos: 1, error: '', respuesta: 'Puse el 3 en lugar de la x y me salió 9.' }], bien: 1, marcadas: 1, escritas: 1, entregado: '2026-11-03', estado: 'entregada', nota: 'A', comentario: 'Muy ordenado.', dispensada: false },
]
export const DUDAS: Duda[] = [
  { id: 'q1', alumno: ALUMNOS[0].nombre, texto: '¿Puedo usar calculadora?', respuesta: '', fecha: '2026-11-03' },
  { id: 'q2', alumno: ALUMNOS[0].nombre, texto: '¿Va en el cuaderno o en hoja aparte?', respuesta: 'En el cuaderno está bien.', fecha: '2026-11-02' },
]
