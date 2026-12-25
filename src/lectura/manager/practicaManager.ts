import { fuentesManager } from '@/shared/agente/fuentesManager'
import { temasDe } from '@/shared/lib/temas'
import { avanzarPractica, iniciarPractica } from '../service/practicaService'

export const practicaManager = {
  async abrir(curso: string, semana: number) {
    const { curso: nombre, fuentes } = await fuentesManager.deSesion(curso, semana)
    return { curso: nombre, documentos: fuentes.filter(f => f.practica).length, inicio: iniciarPractica(fuentes), temas: nombre === 'Matemática' ? temasDe(fuentes.map(f => f.contenido)).map(t => t.tema) : [] }
  },
  avanzar: avanzarPractica,
}
