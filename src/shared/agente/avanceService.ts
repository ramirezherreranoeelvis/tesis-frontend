import type { Ejercicio, EstadoEtapa } from '../tipos'
import type { AvanceFila } from './avanceApi'

/* Lo que comparten los dos agentes, el de Matemática y el de lectura: cómo se guarda el avance de un alumno. */
export interface Evento { regla: string; detalle: Record<string, string> }
export interface Avance { etapas: EstadoEtapa[]; lista: Ejercicio[] }
/* Lo que cambia con cada acción y lo que hay que guardar. consulta: una duda que las reglas no pudieron responder y que la IA, si está encendida, puede intentar. */
export interface Paso<E extends Avance = Avance> { estado: E; eventos: Evento[]; dudas: string[]; avanzo: boolean; consulta?: string }
/* Lo que falta enviar a la base. */
export interface Pendiente { avance: Avance | null; dudas: string[]; eventos: Evento[] }
const VACIO: Pendiente = { avance: null, dudas: [], eventos: [] }
/* La base recibe hasta cinco dudas por envío, y 200 eventos sin enviar son más que una clase entera. */
const DUDAS = 5, EVENTOS = 200

export const agregar = (antes: Pendiente | null, { estado, eventos, dudas, avanzo }: Paso): Pendiente => {
  const p = antes ?? VACIO, actual = { etapas: estado.etapas, lista: estado.lista }
  return { avance: avanzo || dudas.length || p.avance ? actual : null, dudas: [...p.dudas, ...dudas], eventos: [...p.eventos, ...eventos].slice(-EVENTOS) }
}
export const dudasAEnviar = (p: Pendiente) => p.dudas.slice(0, DUDAS)
/* Quita solo lo que se envió: mientras viajaba, el alumno pudo avanzar más. */
export const sinAvance = (p: Pendiente, enviado: Pendiente): Pendiente => {
  const dudas = p.dudas.slice(dudasAEnviar(enviado).length)
  return { ...p, dudas, avance: !dudas.length && JSON.stringify(p.avance) === JSON.stringify(enviado.avance) ? null : p.avance }
}
export const sinEvento = (p: Pendiente): Pendiente => ({ ...p, eventos: p.eventos.slice(1) })
export const estaVacio = (p: Pendiente) => !p.avance && !p.eventos.length

/* Une lo que tiene la base con lo que quedó guardado en este equipo. */
export function continuar(fila: AvanceFila | null, p: Pendiente | null): Avance {
  const lista = [...(fila?.ejercicios ?? [])].sort((a, b) => a.numero - b.numero).map(e => ({ texto: e.enunciado, ok: e.correcto, intentos: e.intentos, error: e.error, respuesta: e.respuesta }))
  const etapas = fila?.etapas ?? ['', '', '', '']
  return { etapas: etapas.map((v, i) => v === 'hecho' ? v : p?.avance?.etapas[i] || v), lista: (p?.avance?.lista.length ?? 0) > lista.length ? p!.avance!.lista : lista }
}
