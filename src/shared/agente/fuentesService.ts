import { partesDe } from '../lib/lecturas'
import type { TipoMaterial } from '../tipos'
import type { SesionConDocumentos } from './fuentesApi'

/* practica: sirve para armar preguntas. Un aviso corto como «traigan colores» solo sirve para responder dudas.
   Un documento de clase. Es la fuente de verdad del agente: lo que no está en ninguno, no lo pregunta ni lo responde. */
export interface Fuente { titulo: string; semana: number; contenido: string; partes: string[][]; practica: boolean }

/* Una evaluación no es material de estudio, y las indicaciones de una tarea son lo que el alumno debe resolver solo. */
const CON_TEXTO: TipoMaterial[] = ['nota'], CON_ARCHIVOS: TipoMaterial[] = ['nota', 'archivo', 'tarea'], MINIMO = 30, NOTA_LARGA = 200
export const armarFuentes = (sesiones: SesionConDocumentos[]): Fuente[] => sesiones.flatMap(({ semana, materiales }) => materiales.flatMap(m => [
  ...CON_ARCHIVOS.includes(m.tipo) ? m.archivos.map(a => ({ titulo: a.nombre, contenido: a.texto, practica: true })) : [],
  ...CON_TEXTO.includes(m.tipo) ? [{ titulo: 'Nota del docente', contenido: m.texto ?? '', practica: (m.texto ?? '').length >= NOTA_LARGA }] : [],
]).filter(f => f.contenido.trim().length >= MINIMO).map(f => ({ ...f, semana, partes: partesDe(f.contenido) }))).sort((a, b) => b.semana - a.semana)
export const origenDe = (f: Fuente) => `${f.titulo}, sesión ${f.semana}`
