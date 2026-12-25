import { avanceManager } from '@/shared/agente/avanceManager'
import { fuentesManager } from '@/shared/agente/fuentesManager'
import { iaManager } from '@/shared/agente/iaManager'
import { temasDe } from '@/shared/lib/temas'
import type { Perfil } from '@/shared/tipos'
import { tutorApi as api } from '../api/tutorApi'
import { avanzar, explicarConIa, iniciar } from '../service/tutorService'
import type { Paso } from '../service/tutorTipos'

export const tutorManager = {
  async abrir(tarea: string, perfil: Perfil) {
    const fila = await api.tarea(tarea)
    if (!fila?.tareas?.tema || fila.tareas.tema === 'lectura') return { titulo: null, inicio: null }
    const { tema, n_ejercicios: ejercicios, datos } = fila.tareas, [{ etapas, lista }, recursos, fuentes] = await Promise.all([avanceManager.leer(tarea, perfil), api.recursos(tema), fuentesManager.deTarea(tarea)])
    return { titulo: fila.titulo, inicio: iniciar({ tema, ejercicios, datos, recursos, fuentes }, etapas, lista) }
  },
  /* Práctica libre: solo de un tema que esté en los documentos de la sesión o de las anteriores. */
  async practicar(curso: string, semana: number, pedido: string) {
    const { curso: nombre, fuentes } = await fuentesManager.deSesion(curso, semana), hallado = nombre === 'Matemática' ? temasDe(fuentes.map(f => f.contenido)).find(t => t.tema === pedido) : undefined
    return { inicio: hallado ? iniciar({ tema: hallado.tema, ejercicios: 5, datos: hallado.datos, recursos: await api.recursos(hallado.tema), fuentes, libre: true }) : null }
  },
  /* Ayuda de una pregunta de la tarea: el mismo tema, con otros números. */
  async ayudar(tarea: string, n: number, perfil: Perfil) {
    const t = await fuentesManager.tareaConPreguntas(tarea), p = t?.preguntas[n - 1]
    if (!t || !p?.tema) return { pregunta: '', inicio: null }
    fuentesManager.registrarAyuda(tarea, perfil, p)
    const datos = temasDe([t.texto, ...t.archivos.map(a => a.texto)]).find(x => x.tema === p.tema)?.datos ?? []
    return { pregunta: p.texto, inicio: iniciar({ tema: p.tema, ejercicios: 3, datos, recursos: await api.recursos(p.tema), fuentes: t.fuentes, libre: true }) }
  },
  avanzar,
  /* Lo que las reglas no encontraron. Si la IA tampoco puede, queda el paso de siempre. */
  async consultar(paso: Paso) {
    const r = await iaManager.explicar(paso.consulta ?? '', paso.estado.config.fuentes ?? [])
    return r ? explicarConIa(paso, r) : paso
  },
}
