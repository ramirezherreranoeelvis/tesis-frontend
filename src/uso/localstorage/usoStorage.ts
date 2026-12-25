import type { SesionUso } from '../service/usoService'

const CLAVE = 'agente:uso'
/* Vive solo en esta pestaña: al cerrarla termina la sesión. */
export const usoStorage = {
  leer(): SesionUso | null { try { return JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null') } catch { return null } },
  guardar: (s: SesionUso) => sessionStorage.setItem(CLAVE, JSON.stringify(s)),
}
