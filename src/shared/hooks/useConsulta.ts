import { useState } from 'react'
import { iaManager } from '../agente/iaManager'

/* Espera a la IA solo cuando está encendida y las reglas no encontraron la respuesta. Si no, sigue al instante. */
export function useConsulta() {
  const [pensando, setPensando] = useState(false)
  function consultarSi<P extends { consulta?: string }>(paso: P, consultar: (paso: P) => Promise<P>, seguir: (paso: P) => void) {
    if (!paso.consulta || !iaManager.encendida()) { seguir(paso); return }
    setPensando(true)
    void consultar(paso).then(seguir).finally(() => setPensando(false))
  }
  return { pensando, consultarSi }
}
