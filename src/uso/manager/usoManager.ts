import { usoApi } from '../api/usoApi'
import { usoStorage } from '../localstorage/usoStorage'
import { paginaDe, sesionVigente, type EventoUso } from '../service/usoService'

export const usoManager = {
  registrar(usuario: string, ruta: string, evento: Exclude<EventoUso, 'entrar'>) {
    const ahora = Date.now(), vigente = sesionVigente(usoStorage.leer(), usuario, ahora), id = vigente?.id ?? crypto.randomUUID()
    usoStorage.guardar({ usuario, id, ultimo: ahora })
    return usoApi.registrar(id, vigente ? evento : 'entrar', paginaDe(ruta))
  },
}
