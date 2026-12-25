import type { Perfil } from '../tipos'
import { avanceManager } from './avanceManager'
import { fuentesApi as api } from './fuentesApi'
import { armarFuentes } from './fuentesService'
import { separarPreguntas, type PreguntaTarea } from './preguntasTarea'

export const fuentesManager = {
  async deSesion(curso: string, semana: number) {
    const sesiones = await api.documentos(curso, semana)
    return { curso: sesiones[0]?.cursos.nombre ?? null, fuentes: armarFuentes(sesiones) }
  },
  async tareaConPreguntas(id: string) {
    const f = await api.tarea(id)
    if (!f?.tareas) return null
    const { curso_id: cursoId, semana, cursos: { nombre: curso } } = f.sesiones, texto = f.texto ?? ''
    return { titulo: f.titulo, texto, archivos: f.archivos, cursoId, semana, curso, preguntas: separarPreguntas({ texto, archivos: f.archivos, entrega: f.tareas.entrega, curso }), fuentes: (await fuentesManager.deSesion(cursoId, semana)).fuentes }
  },
  deTarea: async (id: string) => (await fuentesManager.tareaConPreguntas(id))?.fuentes ?? [],
  /* Queda en la bitácora qué ayuda pidió. Si falla, la ayuda se muestra igual. */
  registrarAyuda: (tarea: string, perfil: Perfil, p: PreguntaTarea, conIa = false) =>
    void avanceManager.guardar(tarea, perfil, { estado: { etapas: ['', '', '', ''], lista: [] }, eventos: [{ regla: 'R16 · Ayudar en una pregunta de la tarea', detalle: { pregunta: p.texto, ayuda: p.tipo, ...conIa && { ia: 'sí' } } }], dudas: [], avanzo: false }).catch(() => {}),
}
