import { useCallback, useEffect, useRef, useState } from 'react'
import { intentar } from '../lib/intentar'

/* Pide datos al abrir la página y cuando cambia alguna de las claves.
   «recargar» los vuelve a pedir sin borrar lo que ya se ve. */
export function useCarga<T>(pedir: () => Promise<T>, claves: unknown[] = []) {
  const clave = JSON.stringify(claves)
  const [estado, setEstado] = useState<{ clave: string; datos: T | null; error: string }>({ clave, datos: null, error: '' })
  const pedirAhora = useRef(pedir), turno = useRef(0)
  useEffect(() => { pedirAhora.current = pedir })

  const recargar = useCallback(async () => {
    const mio = ++turno.current
    let datos: T | null = null
    const error = await intentar(async () => { datos = await pedirAhora.current() })
    /* Si mientras tanto se pidió otra cosa, esta respuesta ya no sirve. */
    if (mio === turno.current) setEstado(antes => ({ clave, datos: error && antes.clave === clave ? antes.datos : datos, error }))
  }, [clave])

  useEffect(() => { const t = turno; void recargar(); return () => { t.current++ } }, [recargar])
  return estado.clave === clave ? { ...estado, recargar } : { datos: null, error: '', recargar }
}
