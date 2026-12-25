import { datosDe } from './service/ejerciciosService'
import { crearGuia } from './service/guiaService'
import type { EstadoTutor, Practica } from './service/tutorTipos'

/* Una escena fija para ver el template sin conexión: 3x + 4 = 10 explicado paso a paso. */
const ejemplo = datosDe({ a: 3, b: 4, c: 10, x: 2 })
const practica: Practica = { datos: datosDe({ a: 2, b: 5, c: 13, x: 4 }), entrada: { tipo: 'escribir', antes: 'x =', despues: '' }, correcta: 4, enunciado: 'Halla el valor de x:', problema: '2x + 5 = 13' }
export const ESTADO: EstadoTutor = {
  config: { tema: 'ecuacion', ejercicios: 5, datos: [], recursos: [] }, etapa: 2, etapas: ['hecho', '', '', ''], lista: [], practica, ejemplo, vista: 0, fallos: 0, resuelto: false, recomendados: [],
  escena: { id: 1, disposicion: 'foco', mensaje: 'Toca cualquier número de la pizarra para ver cómo se obtuvo.', tono: '', bloques: [{ tipo: 'guia', guia: crearGuia('ecuacion', ejemplo) }, { tipo: 'practica', practica }] },
}
