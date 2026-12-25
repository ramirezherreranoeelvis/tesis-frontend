import type { Perfil, Persona } from '@/shared/tipos'
import { authenticationApi as api } from '../api/authenticationApi'
import { authenticationStorage as storage } from '../localstorage/authenticationStorage'
import { alumnoVisto, correoDe, motivoSinAcceso, ordenarHijos, prepararSolicitud, type CuerpoLogin, type CuerpoSolicitud } from '../service/authenticationService'

export interface SesionActual { perfil: Perfil; hijos: Persona[]; hijo: string | null }

export const authenticationManager = {
  async entrar({ usuario, clave }: CuerpoLogin) {
    const motivo = motivoSinAcceso(await api.perfil(await api.entrar(correoDe(usuario), clave)))
    if (motivo) { await api.salir(); throw new Error(motivo) }
  },

  async solicitar(cuerpo: CuerpoSolicitud) {
    const { correo, clave, datos } = prepararSolicitud(cuerpo)
    const usuario = await api.registrar(correo, clave, datos)
    await api.salir()
    if (usuario?.identities?.length === 0) throw new Error('Ese usuario ya existe. Elige otro.')
  },

  async sesionActual(): Promise<{ sesion: SesionActual | null }> {
    const id = await api.usuarioActual()
    if (!id) return { sesion: null }
    const perfil = await api.perfil(id)
    if (!perfil || motivoSinAcceso(perfil)) { await api.salir(); return { sesion: null } }
    return { sesion: { perfil, hijos: perfil.rol === 'padre' ? ordenarHijos(await api.hijos()) : [], hijo: storage.hijo() } }
  },

  async salir() { storage.limpiar(); await api.salir() },
  guardarHijo: storage.guardarHijo,
  alumnoVisto,
  alCerrarse: api.alCerrarse,
}
