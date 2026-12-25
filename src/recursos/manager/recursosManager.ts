import { comunApi } from '@/shared/api/comunApi'
import { aCurso } from '@/shared/lib/comunService'
import { recursosApi as api } from '../api/recursosApi'
import { leerDocumento } from '@/shared/lib/documentos'
import { areasDe, nuevo, porArea, prepararRecurso } from '../service/recursosService'
import { sugerir } from '@/shared/agente/sugerenciasService'

const areas = async (docente: string) => areasDe((await comunApi.cursos()).map(aCurso), docente)
export const recursosManager = {
  lista: async (docente: string) => porArea((await api.mios(docente)).map(r => ({ ...r, preguntas: r.preguntas.length }))),
  async abrir(id: string | null, docente: string, area: string) {
    const [mias, recurso] = await Promise.all([areas(docente), id ? api.uno(id, docente) : null]), elegida = mias.includes(area) ? area : mias[0] ?? ''
    return { areas: recurso && !mias.includes(recurso.area) ? [...mias, recurso.area] : mias, recurso: id ? recurso : nuevo(elegida) }
  },
  guardar: (id: string | null, campos: Parameters<typeof prepararRecurso>[0]) => api.guardar(id, prepararRecurso(campos)),
  retirar: api.retirar,
  leerDocumento,
  sugerir,
}
