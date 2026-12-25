import { useEffect } from 'react'
import { useLocation } from 'react-router'
import type { Perfil } from '@/shared/tipos'
import { usoManager } from '../manager/usoManager'

const CADA = 60_000, SENALES = ['pointerdown', 'keydown', 'scroll', 'touchmove'] as const
/* Registra cuándo un alumno usa la plataforma: al entrar, al cambiar de página y cada minuto si está haciendo algo.
   Con la ventana escondida o sin tocar nada, no cuenta. */
export function useUso({ id, rol }: Perfil) {
  const { pathname } = useLocation(), alumno = rol === 'alumno'
  useEffect(() => { if (alumno) void usoManager.registrar(id, pathname, 'pagina') }, [alumno, id, pathname])
  useEffect(() => {
    if (!alumno) return
    let hizo = false
    const anotar = () => { hizo = true }, reloj = setInterval(() => { if (hizo && !document.hidden) void usoManager.registrar(id, pathname, 'activo'); hizo = false }, CADA)
    SENALES.forEach(s => addEventListener(s, anotar, { passive: true, capture: true }))
    return () => { clearInterval(reloj); SENALES.forEach(s => removeEventListener(s, anotar, { capture: true })) }
  }, [alumno, id, pathname])
}
