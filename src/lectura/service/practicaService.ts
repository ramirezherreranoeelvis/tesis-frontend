import { origenDe, type Fuente } from '@/shared/agente/fuentesService'
import { preguntasDeFuentes, type PreguntaDeFuente } from '@/shared/agente/sugerenciasService'
import { avanzar, practicarCon } from './lecturaService'
import type { Accion, EstadoLectura } from './lecturaTipos'

/* Práctica libre de una sesión: preguntas que el agente arma solo con los documentos de esa sesión y de las anteriores.
   No lleva nota y no se guarda. */
export interface EstadoPractica { preguntas: PreguntaDeFuente[]; fuentes: Fuente[]; turno: number; lectura: EstadoLectura }

function abrir(e: Pick<EstadoPractica, 'preguntas' | 'fuentes'>, turno: number, escena: number): EstadoPractica {
  const n = turno % e.preguntas.length, { pregunta, fuente } = e.preguntas[n], total = e.preguntas.length
  const mensaje = turno && !n ? 'Ya viste todas. Puedes practicarlas otra vez.' : `Pregunta ${n + 1} de ${total}. Sale de ${origenDe(fuente)}.`
  return { ...e, turno, lectura: practicarCon({ id: '', version: 1, titulo: origenDe(fuente), fuente: '', competencia: '', contenido: fuente.contenido, preguntas: [pregunta] }, e.fuentes, mensaje, escena) }
}
/* null: los documentos no tienen nada que se pueda preguntar. */
export function iniciarPractica(fuentes: Fuente[]): EstadoPractica | null {
  const preguntas = preguntasDeFuentes(fuentes)
  return preguntas.length ? abrir({ preguntas, fuentes }, 0, 1) : null
}
export const avanzarPractica = (e: EstadoPractica, a: Accion): EstadoPractica => a.tipo === 'siguiente' ? abrir(e, e.turno + 1, e.lectura.escena + 1) : { ...e, lectura: avanzar(e.lectura, a).estado }
