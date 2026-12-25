import type { Avance, Paso as PasoAgente } from '@/shared/agente/avanceService'
import type { Hallazgo } from '@/shared/agente/busquedaService'
import type { Fuente } from '@/shared/agente/fuentesService'
import type { Tono } from '@/shared/components/Agente'
import type { Pregunta } from '@/shared/tipos'

/* La lectura que aprobó el docente. Es lo único que sabe el agente. */
export interface TextoFuente { id: string; version: number; titulo: string; fuente: string; competencia: string; contenido: string; preguntas: Pregunta[] }
/* fuentes: los documentos de la sesión y de las anteriores. libre: práctica sin tarea, que no se guarda ni avisa al docente. */
export interface Configuracion { texto: TextoFuente; partes: string[][]; practicar: Pregunta[]; evaluar: Pregunta[]; fuentes: Fuente[]; libre: boolean }
/* Lo que el agente muestra además del texto y la pregunta. explicacion solo viene cuando respondió la IA. */
export type Ayuda =
  | { tipo: 'pista'; texto: string }
  | { tipo: 'parte'; parte: number }
  | { tipo: 'cita'; frase: string; parte: number }
  | { tipo: 'encontre'; duda: string; frases: Hallazgo[]; explicacion?: string }

/* pregunta y orden dicen qué pregunta sigue y en qué orden salen sus opciones. parte es la que se lee, desde 1. */
export interface EstadoLectura extends Avance {
  config: Configuracion; etapa: number; parte: number; turno: number; pregunta: Pregunta | null; orden: number[]
  fallos: number; resuelto: boolean; conTexto: boolean; mensaje: string; tono: Tono; ayuda: Ayuda | null; escena: number
}
export type Accion =
  | { tipo: 'etapa'; etapa: number } | { tipo: 'parte'; parte: number } | { tipo: 'terminarLectura' }
  | { tipo: 'responder'; opcion: number } | { tipo: 'escribir'; texto: string } | { tipo: 'siguiente' } | { tipo: 'ayuda' } | { tipo: 'verTexto' } | { tipo: 'repetir' }
  | { tipo: 'preguntar'; texto: string } | { tipo: 'derivar' } | { tipo: 'cerrarAyuda' }
export type Paso = PasoAgente<EstadoLectura>
