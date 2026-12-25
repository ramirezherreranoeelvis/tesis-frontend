/* Tipos que usan varias features. */
export type Rol = 'alumno' | 'docente' | 'padre' | 'director'
export type EstadoCuenta = 'pendiente' | 'activo' | 'bloqueado' | 'rechazado'
export type TipoPeriodo = 'mes' | 'bimestre' | 'trimestre'
export type Nota = 'AD' | 'A' | 'B' | 'C'
/* Los temas de Matemática que el agente sabe enseñar. «lectura» sirve para cualquier curso, con el texto del docente. */
export type TemaMate = 'partes' | 'comparar' | 'suma' | 'cantidad' | 'ecuacion'
export type Tema = TemaMate | 'lectura'
export type TipoRecurso = 'lectura' | 'explicacion' | 'ejemplo' | 'practica'
export type TipoEntrega = 'archivo' | 'ejercicios' | 'ambos'
export type TipoMaterial = 'nota' | 'archivo' | 'tarea' | 'calificacion'
export type EstadoTarea = 'entregada' | 'tarde' | 'atrasada' | 'pendiente'
export type EstadoEtapa = '' | 'hecho' | 'saltado'

export interface Persona { id: string; nombre: string }
export interface Perfil extends Persona { usuario: string; rol: Rol; estado: EstadoCuenta }
export interface Seccion { id: string; anio: number; nombre: string }
export interface Curso { id: string; nombre: string; periodo: TipoPeriodo; seccion: Seccion; docenteId: string; docente: string }
export interface Archivo { id: string; nombre: string; tamano: number; ruta: string }
export interface Alumno extends Persona { seccionId: string }
/* Una clase del horario. dia: 1 es lunes y 5 es viernes. */
export interface Clase { id: string; dia: number; inicio: string; fin: string; curso: Curso }
/* Una pregunta sobre una lectura. cita es la frase exacta del texto donde está la respuesta. */
/* abierta: el alumno escribe con sus palabras. No tiene opciones ni respuesta correcta: la califica el docente. */
export interface Pregunta { enunciado: string; opciones: string[]; correcta: number; cita: string; pista: string; uso: 'practicar' | 'evaluar'; abierta?: boolean }
/* ok es null cuando el alumno escribió una respuesta que revisa el docente. */
export interface Ejercicio { texto: string; ok: boolean | null; intentos: number; error: string; respuesta?: string }

/* Una fila por alumno y tarea, tal como la da la vista «seguimiento». */
export interface Seguimiento {
  tareaId: string; titulo: string; cursoId: string; alumnoId: string; vence: string; conNota: boolean
  entregadoEn: string | null; estado: EstadoTarea; nota: Nota | null; ejercicios: number; bien: number
}
export interface NotaPuesta {
  materialId: string; tipo: TipoMaterial; titulo: string; cursoId: string; alumnoId: string; nota: Nota; comentario: string; fecha: string
}
/* Resultado de un formulario: vacío si salió bien, o el mensaje que se muestra. */
export type Envio = (datos: FormData) => Promise<string>
