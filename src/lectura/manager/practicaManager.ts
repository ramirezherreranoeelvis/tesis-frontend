import { fuentesManager } from '@/shared/agente/fuentesManager'
import { iaManager } from '@/shared/agente/iaManager'
import { temasDe } from '@/shared/lib/temas'
import { fuentesDe } from '../service/lecturaService'
import { avanzarPractica, explicarPractica, iniciarPractica, type EstadoPractica } from '../service/practicaService'

export const practicaManager = {
  async abrir(curso: string, semana: number) {
    const { curso: nombre, fuentes } = await fuentesManager.deSesion(curso, semana)
    return { curso: nombre, documentos: fuentes.filter(f => f.practica).length, inicio: iniciarPractica(fuentes), temas: nombre === 'Matemática' ? temasDe(fuentes.map(f => f.contenido)).map(t => t.tema) : [] }
  },
  avanzar: avanzarPractica,
  async consultar(e: EstadoPractica) {
    const r = await iaManager.explicar(e.consulta ?? '', fuentesDe(e.lectura))
    return r ? explicarPractica(e, r) : e
  },
}
