import { avanceManager } from '@/shared/agente/avanceManager'
import { fuentesManager } from '@/shared/agente/fuentesManager'
import { iaManager } from '@/shared/agente/iaManager'
import type { Perfil } from '@/shared/tipos'
import { lecturaApi as api } from '../api/lecturaApi'
import { avanzar, explicarConIa, fuentesDe, iniciar } from '../service/lecturaService'
import type { Paso } from '../service/lecturaTipos'

export const lecturaManager = {
  async abrir(tarea: string, perfil: Perfil) {
    const fila = await api.tarea(tarea), texto = fila?.tareas?.recurso_versiones
    if (!texto) return { titulo: null, inicio: null }
    const [{ etapas, lista }, fuentes] = await Promise.all([avanceManager.leer(tarea, perfil), fuentesManager.deTarea(tarea)])
    return { titulo: fila.titulo, inicio: iniciar({ ...texto, id: texto.recurso_id }, etapas, lista, fuentes) }
  },
  avanzar,
  /* Lo que las reglas no encontraron. Si la IA tampoco puede, queda el paso de siempre. */
  async consultar(paso: Paso) {
    const r = await iaManager.explicar(paso.consulta ?? '', fuentesDe(paso.estado))
    return r ? explicarConIa(paso, r) : paso
  },
}
