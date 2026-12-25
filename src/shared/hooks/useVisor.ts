import { useState } from 'react'
import { archivosManager, type ArchivoAbierto } from '../archivos/archivosManager'
import { useAvisar } from './useAvisar'
import { intentar } from '../lib/intentar'
import type { Archivo } from '../tipos'

/* Abre un archivo privado con un enlace que dura una hora. */
export function useVisor() {
  const [visor, setVisor] = useState<ArchivoAbierto | null>(null), avisar = useAvisar()
  return {
    visor,
    alAbrirArchivo: async (a: Archivo) => { const error = await intentar(async () => setVisor(await archivosManager.abrir(a))); if (error) avisar(error, true) },
    alCerrarVisor: () => setVisor(null),
  }
}
