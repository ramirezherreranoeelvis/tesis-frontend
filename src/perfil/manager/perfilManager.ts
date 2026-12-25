import { perfilApi as api } from '../api/perfilApi'
import { revisarActual, revisarClaves, type CuerpoClave } from '../service/perfilService'

export const perfilManager = {
  async cambiarClave(cuerpo: CuerpoClave) {
    revisarClaves(cuerpo)
    revisarActual(await api.comprobarClave(await api.correo(), cuerpo.actual))
    await api.cambiarClave(cuerpo.nueva)
  },
}
