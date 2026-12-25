import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import type { ContextoMarco } from '@/shared/hooks/useAvisosNuevos'
import { useSesion } from '@/shared/hooks/useSesion'
import { marcoManager } from '../manager/marcoManager'
import TemplateMarco from '../templates/TemplateMarco'

const CADA = 60_000
/* Lo que rodea a todas las páginas: el menú y los avisos sin leer. */
export default function PageMarco() {
  const { perfil } = useSesion(), { pathname } = useLocation(), [sinLeer, setSinLeer] = useState(0), antes = useRef(pathname)
  const contarAvisos = useCallback(async () => { const n = await marcoManager.sinLeer(perfil.id); if (n !== null) setSinLeer(n) }, [perfil.id])

  /* Cuenta al cambiar de página, al volver a la ventana y cada minuto. */
  useEffect(() => {
    const contar = () => { if (!document.hidden) void contarAvisos() }
    contar()
    const reloj = setInterval(contar, CADA)
    document.addEventListener('visibilitychange', contar)
    return () => { clearInterval(reloj); document.removeEventListener('visibilitychange', contar) }
  }, [contarAvisos, pathname])
  useEffect(() => {
    if (antes.current === pathname) return
    antes.current = pathname
    scrollTo(0, 0); document.getElementById('contenido')?.focus({ preventScroll: true })
  }, [pathname])

  return <TemplateMarco menu={marcoManager.menuDe(perfil.rol, pathname)} sinLeer={sinLeer} ruta={pathname} nombre={perfil.nombre}><Outlet context={{ contarAvisos } satisfies ContextoMarco} /></TemplateMarco>
}
