import { comunApi } from '@/shared/api/comunApi'
import { accesosApi as api } from '../api/accesosApi'
import { armarAccesos, filtrarCuentas, prepararAcceso, type Cuenta } from '../service/accesosService'

export const accesosManager = {
  async obtener() {
    const [cuentas, familiares, matriculas, secciones] = await Promise.all([api.cuentas(), api.familiares(), api.matriculas(), comunApi.secciones()])
    return armarAccesos(cuentas, familiares, matriculas, secciones)
  },
  filtrar: filtrarCuentas,
  async darAcceso(cuenta: Cuenta, cuerpo: { seccion: string; hijos: string[] }) {
    const { seccion, hijos } = prepararAcceso(cuenta, cuerpo)
    await api.validar(cuenta.id, seccion, hijos)
  },
  quitarAcceso: (cuenta: Cuenta) => api.quitar(cuenta.id, cuenta.estado === 'pendiente'),
}
