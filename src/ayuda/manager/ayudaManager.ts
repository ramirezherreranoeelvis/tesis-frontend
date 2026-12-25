import { fuentesManager } from '@/shared/agente/fuentesManager'
import type { Perfil } from '@/shared/tipos'
import { prepararAyuda } from '../service/ayudaService'

export const ayudaManager = {
  async abrir(tarea: string, n: number, perfil: Perfil) {
    const t = await fuentesManager.tareaConPreguntas(tarea), ayuda = t && prepararAyuda(t.preguntas, n, t.fuentes)
    if (ayuda) fuentesManager.registrarAyuda(tarea, perfil, ayuda.pregunta)
    return { tarea: t, ayuda }
  },
}
