import { SinConexion } from '../api/supabase'
import type { Perfil } from '../tipos'
import { avanceApi as api } from './avanceApi'
import { agregar, continuar, dudasAEnviar, estaVacio, sinAvance, sinEvento, type Paso, type Pendiente } from './avanceService'
import { avanceStorage as storage } from './avanceStorage'

/* Los envíos van uno detrás de otro para que un avance viejo nunca llegue después de uno nuevo. */
let cola: Promise<void> = Promise.resolve()

/* Si la base rechaza algo, se descarta y se avisa. Si solo falta internet, se queda guardado. */
async function enviarParte(usuario: string, tarea: string, enviar: () => Promise<unknown>, quitar: (p: Pendiente) => Pendiente) {
  let rechazo: unknown = null
  try { await enviar() } catch (e) { if (e instanceof SinConexion) throw e; rechazo = e }
  const queda = quitar(storage.leer(usuario, tarea)!)
  if (estaVacio(queda)) storage.quitar(usuario, tarea); else storage.guardar(usuario, tarea, queda)
  if (rechazo) throw rechazo
}
async function vaciar(usuario: string, tarea: string) {
  for (let p = storage.leer(usuario, tarea); p; p = storage.leer(usuario, tarea)) {
    const { avance, eventos } = p, enviado = p
    if (avance) await enviarParte(usuario, tarea, () => api.guardar(tarea, avance.etapas, avance.lista, dudasAEnviar(enviado)), q => sinAvance(q, enviado))
    else if (eventos.length) await enviarParte(usuario, tarea, () => api.registrarEvento(tarea, eventos[0]), sinEvento)
    else storage.quitar(usuario, tarea)
  }
}

export const avanceManager = {
  /* Solo el alumno guarda. El docente ve el mismo tutorial como prueba. */
  async leer(tarea: string, { id, rol }: Perfil) {
    const guarda = rol === 'alumno'
    return continuar(guarda ? await api.leer(tarea, id) : null, guarda ? storage.leer(id, tarea) : null)
  },
  guardar(tarea: string, { id, rol }: Perfil, paso: Paso): Promise<void> {
    if (rol !== 'alumno' || !(paso.avanzo || paso.eventos.length || paso.dudas.length)) return Promise.resolve()
    storage.guardar(id, tarea, agregar(storage.leer(id, tarea), paso))
    return avanceManager.enviar(tarea, id)
  },
  enviar(tarea: string, usuario: string): Promise<void> {
    const envio = cola.then(() => vaciar(usuario, tarea))
    cola = envio.catch(() => {})
    return envio
  },
}
