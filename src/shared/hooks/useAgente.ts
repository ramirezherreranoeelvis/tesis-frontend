import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { avanceManager } from '../agente/avanceManager'
import type { Avance, Paso } from '../agente/avanceService'
import { intentar } from '../lib/intentar'
import { useAvisar } from './useAvisar'
import { useSesion } from './useSesion'

/* Sin tarea es práctica libre: no se guarda nada. */
/* Lleva la conversación con un agente: aplica cada acción y guarda lo que cambió, también si se va internet. */
export function useAgente<E extends Avance, A>(tarea: string | null, inicio: Paso<E> | null | undefined, avanzar: (estado: E, accion: A) => Paso<E>, volverA = `/tarea/${tarea}`) {
  const { perfil } = useSesion(), avisar = useAvisar(), ir = useNavigate(), alumno = perfil.rol === 'alumno'
  const [propio, setPropio] = useState<{ inicio: Paso<E>; estado: E } | null>(null), estado = propio && propio.inicio === inicio ? propio.estado : inicio?.estado ?? null

  const guardar = async (paso: Paso<E>) => { if (!tarea) return; const mensaje = await intentar(() => avanceManager.guardar(tarea, perfil, paso)); if (mensaje) avisar(`${mensaje} Tu avance queda guardado en este equipo.`, true) }
  const alAbrir = useRef(guardar)
  useEffect(() => { alAbrir.current = guardar })
  useEffect(() => { if (inicio) void alAbrir.current(inicio) }, [inicio])
  /* Cuando vuelve internet, se envía lo que quedó pendiente. */
  useEffect(() => {
    if (!alumno || !tarea) return
    const enviar = () => void intentar(() => avanceManager.enviar(tarea, perfil.id))
    addEventListener('online', enviar)
    return () => removeEventListener('online', enviar)
  }, [alumno, tarea, perfil.id])

  const actuar = (accion: A) => { if (!estado || !inicio) return; const paso = avanzar(estado, accion); setPropio({ inicio, estado: paso.estado }); void guardar(paso) }
  const volver = async () => { if (alumno && tarea) await intentar(() => avanceManager.enviar(tarea, perfil.id)); ir(volverA) }
  return { estado, prueba: !alumno, actuar, volver: () => void volver() }
}
