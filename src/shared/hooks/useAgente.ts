import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { avanceManager } from '../agente/avanceManager'
import type { Avance, Paso } from '../agente/avanceService'
import { intentar } from '../lib/intentar'
import { useAvisar } from './useAvisar'
import { useConsulta } from './useConsulta'
import { useSesion } from './useSesion'

/* Lo que cada agente pone: sus reglas y cómo consulta a la IA lo que ellas no resolvieron. */
interface Motor<E extends Avance, A> { avanzar: (estado: E, accion: A) => Paso<E>; consultar: (paso: Paso<E>) => Promise<Paso<E>> }
/* Lleva la conversación con un agente: aplica cada acción y guarda lo que cambió, también si se va internet. Sin tarea es práctica libre: no se guarda nada. */
export function useAgente<E extends Avance, A>(tarea: string | null, inicio: Paso<E> | null | undefined, { avanzar, consultar }: Motor<E, A>, volverA = `/tarea/${tarea}`) {
  const { perfil } = useSesion(), avisar = useAvisar(), ir = useNavigate(), alumno = perfil.rol === 'alumno'
  const [propio, setPropio] = useState<{ inicio: Paso<E>; estado: E } | null>(null), estado = propio && propio.inicio === inicio ? propio.estado : inicio?.estado ?? null

  const { pensando, consultarSi } = useConsulta()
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

  const actuar = (accion: A) => { if (!estado || !inicio || pensando) return; consultarSi(avanzar(estado, accion), consultar, paso => { setPropio({ inicio, estado: paso.estado }); void guardar(paso) }) }
  const volver = async () => { if (alumno && tarea) await intentar(() => avanceManager.enviar(tarea, perfil.id)); ir(volverA) }
  return { estado, prueba: !alumno, pensando, actuar, volver: () => void volver() }
}
