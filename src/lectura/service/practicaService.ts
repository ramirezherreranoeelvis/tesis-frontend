import { origenDe, type Fuente } from '@/shared/agente/fuentesService'
import type { Explicacion } from '@/shared/agente/iaService'
import { preguntasDeFuentes, type PreguntaDeFuente } from '@/shared/agente/sugerenciasService'
import { avanzar, explicarConIa, practicarCon } from './lecturaService'
import type { Accion, EstadoLectura, Paso } from './lecturaTipos'

/* Práctica libre de una sesión: preguntas que el agente arma solo con los documentos de esa sesión y de las anteriores.
   No lleva nota y no se guarda. */
export interface EstadoPractica { preguntas: PreguntaDeFuente[]; fuentes: Fuente[]; turno: number; lectura: EstadoLectura; consulta?: string }

function abrir(e: Pick<EstadoPractica, 'preguntas' | 'fuentes'>, turno: number, escena: number): EstadoPractica {
  const n = turno % e.preguntas.length, { pregunta, fuente } = e.preguntas[n], total = e.preguntas.length
  const mensaje = turno && !n ? 'Ya viste todas. Puedes practicarlas otra vez.' : `Pregunta ${n + 1} de ${total}. Sale de ${origenDe(fuente)}.`
  return { ...e, turno, consulta: undefined, lectura: practicarCon({ id: '', version: 1, titulo: origenDe(fuente), fuente: '', competencia: '', contenido: fuente.contenido, preguntas: [pregunta] }, e.fuentes, mensaje, escena) }
}
/* null: los documentos no tienen nada que se pueda preguntar. */
export function iniciarPractica(fuentes: Fuente[]): EstadoPractica | null {
  const preguntas = preguntasDeFuentes(fuentes)
  return preguntas.length ? abrir({ preguntas, fuentes }, 0, 1) : null
}
const conPaso = (e: EstadoPractica, { estado, consulta }: Paso): EstadoPractica => ({ ...e, lectura: estado, consulta })
export const explicarPractica = (e: EstadoPractica, r: Explicacion): EstadoPractica => conPaso(e, explicarConIa({ estado: e.lectura, eventos: [], dudas: [], avanzo: false, consulta: e.consulta }, r))
export const avanzarPractica = (e: EstadoPractica, a: Accion): EstadoPractica => a.tipo === 'siguiente' ? abrir(e, e.turno + 1, e.lectura.escena + 1) : conPaso(e, avanzar(e.lectura, a))
