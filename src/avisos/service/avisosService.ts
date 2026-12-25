import { elegirAnio } from '@/shared/lib/comunService'
import { diaDe } from '@/shared/lib/fechas'
import type { Alumno, Curso, Nota, Perfil, Seccion } from '@/shared/tipos'
import type { AvisoFila, Destino, EnviadoFila } from '../api/avisosApi'

export interface Reporte { id: string; alumno: string; fecha: string; cursos: { curso: string; entregadas: number; total: number; atrasadas: number; notas: Nota[] }[] }
export interface Aviso { id: string; de: string; fecha: string; titulo: string; texto: string; enlace: string; leido: boolean; reportes: Reporte[] }
export interface Enviado { id: string; titulo: string; fecha: string; personas: number; leyeron: number; conReporte: boolean }
/* A quién se puede escribir. valor: «destino:id». */
export interface Destinos { secciones: Opcion[]; alumnos: Opcion[]; docentes: boolean }
interface Opcion { valor: string; texto: string }
export interface CuerpoAviso { para: string; titulo: string; texto: string; conReporte: boolean }

const DE = { persona: 'Alguien del colegio', agente: 'Agente académico', sistema: 'Plataforma' }
export const aAviso = (f: AvisoFila): Aviso => ({
  id: f.id, de: f.remitente?.nombre ?? DE[f.origen], fecha: diaDe(f.creado_en), titulo: f.titulo, texto: f.texto, enlace: f.enlace ?? '', leido: f.aviso_destinatarios.every(d => d.leido_en),
  reportes: f.aviso_reportes.map(r => ({ id: r.alumno_id, alumno: r.perfiles?.nombre ?? 'Alumno', ...r.datos })),
})
export const aEnviado = (f: EnviadoFila): Enviado => ({
  id: f.id, titulo: f.titulo, fecha: diaDe(f.creado_en), personas: f.aviso_destinatarios.length, leyeron: f.aviso_destinatarios.filter(d => d.leido_en).length, conReporte: f.aviso_reportes.length > 0,
})
/* El docente escribe a los padres de sus secciones; el director, a todos. */
export function seccionesPropias(perfil: Perfil, secciones: Seccion[], cursos: Curso[]) {
  const anio = elegirAnio(secciones.map(s => s.anio))
  return secciones.filter(s => s.anio === anio && (perfil.rol === 'director' || cursos.some(c => c.seccion.id === s.id && c.docenteId === perfil.id)))
}
export function armarDestinos(perfil: Perfil, secciones: Seccion[], alumnos: Alumno[]): Destinos {
  return {
    docentes: perfil.rol === 'director', secciones: secciones.map(s => ({ valor: `padres_seccion:${s.id}`, texto: `Padres de ${s.nombre}` })),
    alumnos: alumnos.map(a => ({ valor: `padres_alumno:${a.id}`, texto: `${a.nombre}, ${secciones.find(s => s.id === a.seccionId)?.nombre}` })),
  }
}
export function prepararAviso({ para, titulo, texto, conReporte }: CuerpoAviso) {
  const [destino, id] = para.split(':')
  if (!destino) throw new Error('Elige a quién va el aviso.')
  if (!titulo || !texto) throw new Error('Completa el título y el mensaje.')
  if (conReporte && destino === 'docentes') throw new Error('El reporte de avance solo se envía a los padres.')
  return { destino: destino as Destino, id: id ?? null, titulo, texto, conReporte }
}
