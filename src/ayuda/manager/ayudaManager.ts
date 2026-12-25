import { fuentesManager } from '@/shared/agente/fuentesManager'
import type { Fuente } from '@/shared/agente/fuentesService'
import { iaManager } from '@/shared/agente/iaManager'
import type { PreguntaTarea } from '@/shared/agente/preguntasTarea'
import type { Perfil } from '@/shared/tipos'
import { conEjemplo, conGuia, pideEjemplo, pideGuia, prepararAyuda, respuestasDe, type Ayuda } from '../service/ayudaService'

/* Si la IA está apagada o no puede, devuelve la ayuda tal como la armaron las reglas. */
async function mejorar(a: Ayuda, preguntas: PreguntaTarea[], fuentes: Fuente[]): Promise<Ayuda> {
  if (!iaManager.encendida()) return a
  const guia = pideGuia(a) ? await iaManager.guiar(a.pregunta.texto, fuentes) : null, ejemplo = pideEjemplo(a) && fuentes.length ? await iaManager.ejemplificar(a.pregunta.texto, fuentes, respuestasDe(preguntas, fuentes)) : null
  return guia ? conGuia(a, guia) : ejemplo ? conEjemplo(a, ejemplo) : a
}
export const ayudaManager = {
  async abrir(tarea: string, n: number, perfil: Perfil) {
    const t = await fuentesManager.tareaConPreguntas(tarea), base = t && prepararAyuda(t.preguntas, n, t.fuentes), ayuda = base && await mejorar(base, t.preguntas, t.fuentes)
    if (ayuda) fuentesManager.registrarAyuda(tarea, perfil, ayuda.pregunta, ayuda !== base)
    return { tarea: t, ayuda }
  },
}
