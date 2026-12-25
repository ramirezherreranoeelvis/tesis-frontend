import { comunApi } from '@/shared/api/comunApi'
import { aAlumnos, aCurso } from '@/shared/lib/comunService'
import type { Perfil } from '@/shared/tipos'
import { avisosApi as api } from '../api/avisosApi'
import { armarDestinos, aAviso, aEnviado, prepararAviso, seccionesPropias, type CuerpoAviso } from '../service/avisosService'

export const avisosManager = {
  recibidos: async (perfil: Perfil) => (await api.recibidos(perfil.id)).map(aAviso),
  marcarLeido: (aviso: string) => api.marcarLeidos(aviso),
  marcarTodos: () => api.marcarLeidos(null),

  async paraEscribir(perfil: Perfil) {
    const [secciones, cursos, enviados] = await Promise.all([comunApi.secciones(), comunApi.cursos(), api.enviados(perfil.id)])
    const propias = seccionesPropias(perfil, secciones, cursos.map(aCurso))
    const alumnos = aAlumnos(await comunApi.alumnos(propias.map(s => s.id)))
    return { destinos: armarDestinos(perfil, propias, alumnos), enviados: enviados.map(aEnviado) }
  },
  async enviar(cuerpo: CuerpoAviso) {
    const { destino, id, titulo, texto, conReporte } = prepararAviso(cuerpo)
    return api.enviar(destino, id, titulo, texto, conReporte)
  },
}
