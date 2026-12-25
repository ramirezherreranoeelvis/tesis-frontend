import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { TostadaContext, type Avisar } from '../hooks/useAvisar'

/* Mensaje corto al pie de la pantalla. */
export function ProveedorTostada({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<{ texto: string; mal: boolean } | null>(null)
  const avisar = useCallback<Avisar>((texto, mal = false) => setAviso({ texto, mal }), [])
  useEffect(() => { if (!aviso) return; const reloj = setTimeout(() => setAviso(null), 5000); return () => clearTimeout(reloj) }, [aviso])
  return <TostadaContext value={avisar}>{children}<div id="tostada" role="status" className={aviso?.mal ? 'mal' : ''} hidden={!aviso}>{aviso?.texto}</div></TostadaContext>
}
