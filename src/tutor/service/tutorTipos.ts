import type { Hallazgo } from '@/shared/agente/busquedaService'
import type { Fuente } from '@/shared/agente/fuentesService'
import type { Tono } from '@/shared/components/Agente'
import type { Paso as PasoAgente } from '@/shared/agente/avanceService'
import type { Ejercicio, EstadoEtapa, TemaMate, TipoRecurso } from '@/shared/tipos'

/* En los textos del tutor, una fracción se escribe [[1/2]]. El componente Texto la dibuja. */
export interface Fraccion { n: number; d: number }
/* Números de un problema. Cada tema usa solo los suyos: fracciones, un total, o la ecuación ax + b = c. */
export interface Datos { items: Fraccion[]; total: number; a: number; b: number; c: number; x: number }

export type Entrada =
  | { tipo: 'pintar'; partes: number }
  | { tipo: 'elegir'; opciones: string[] }
  | { tipo: 'escribir'; antes: string; despues: string }
  | { tipo: 'fraccion' }
export type Respuesta = number | Fraccion
export interface Practica { datos: Datos; entrada: Entrada; correcta: Respuesta; enunciado: string; problema: string }

export type Vista = 'barra' | 'circulo' | 'recta' | 'grupos' | 'balanza' | 'modelo'

/* Una ficha con número es una letra de la fórmula; sin número, es un signo. */
export interface FichaFormula { letra: string; numero?: string | number }
export interface LineaDeFormula { fichas: FichaFormula[]; junto?: [texto: string | number, columnas: number][] }
export interface Formula { lineas: LineaDeFormula[]; aplicada: LineaDeFormula[]; despeje: LineaDeFormula[]; claves: [string, string][]; porque: string }

export type ClaveRegla = 'pegado' | 'balanza' | 'equivalente' | 'partes' | 'tamano'
export interface ReglaGeneral { nombre: string; regla: string; cuando: string; ejemplos: string[]; ojo: string }

/* Pizarra de la guía. Cada pieza sabe de qué otras piezas salió. */
export interface Pieza { id: string; valor: number; texto: string; de: string[]; dibujo: { vista: Vista; datos: Datos } | null }
export type Parte = string | Pieza | { arriba: Pieza; abajo: Pieza } | { tira: Fraccion }
export interface Celda { id: string; partes: Parte[] }
export interface Fila { id: string; celdas: (string | Celda)[]; ancha: boolean }
export interface Cuenta { foco: string; dep: string[]; texto: string; lugar: string; recuerda?: 'aplicada' | 'despeje'; misma?: number; regla?: ClaveRegla }
export interface Guia { filas: Fila[]; pasos: Cuenta[][]; formula: Formula }

/* Material que el docente aprobó. necesidad dice con qué error se recomienda; vacía sirve para cualquiera. */
export interface Recurso { id: string; version: number; tipo: TipoRecurso; titulo: string; necesidad: string; competencia: string; contenido: string }

export type Bloque =
  | { tipo: 'guia'; guia: Guia }
  | { tipo: 'formula'; formula: Formula }
  | { tipo: 'pista'; texto: string }
  | { tipo: 'dibujo'; vista: Vista; datos: Datos; formula: Formula; explicacion: string }
  | { tipo: 'practica'; practica: Practica }
  | { tipo: 'recurso'; recurso: Recurso }
  | { tipo: 'documento'; duda: string; frases: Hallazgo[]; explicacion?: string }
  | { tipo: 'fin'; lista: Ejercicio[]; repasar: Recurso[]; libre: boolean }
export interface Escena { id: number; disposicion: 'dos-paneles' | 'foco' | 'reto'; mensaje: string; tono: Tono; bloques: Bloque[] }

/* fuentes: los documentos de la sesión y de las anteriores. libre: práctica sin tarea, que no se guarda ni avisa al docente. */
export interface Configuracion { tema: TemaMate; ejercicios: number; datos: string[]; recursos: Recurso[]; fuentes?: Fuente[]; libre?: boolean }
export interface EstadoTutor {
  config: Configuracion; etapa: number; etapas: EstadoEtapa[]; lista: Ejercicio[]
  practica: Practica; ejemplo: Datos; vista: number; fallos: number; resuelto: boolean; escena: Escena; recomendados: string[]
}
export type Accion =
  | { tipo: 'etapa'; etapa: number } | { tipo: 'otro' } | { tipo: 'siguiente' } | { tipo: 'guia' } | { tipo: 'guiaCompleta' } | { tipo: 'repetirEjercicios' }
  | { tipo: 'responder'; respuesta: Respuesta } | { tipo: 'preguntar'; texto: string } | { tipo: 'mirar'; que: string }
export type Paso = PasoAgente<EstadoTutor>
