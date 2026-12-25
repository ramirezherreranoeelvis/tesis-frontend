import { Navigate, useLocation } from 'react-router'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import { campo } from '@/shared/lib/texto'
import { authenticationManager } from '../manager/authenticationManager'
import TemplateLogin from '../templates/TemplateLogin'

/* Al entrar, vuelve a la página que la persona quería abrir. */
export default function PageLogin({ conSesion, alEntrar }: { conSesion: boolean; alEntrar: () => Promise<void> }) {
  useTitulo('Entrar')
  const desde = (useLocation().state as { desde?: string } | null)?.desde ?? '/'
  if (conSesion) return <Navigate to={desde} replace />

  const enviar = (d: FormData) => intentar(async () => {
    const cuerpo = { usuario: campo(d, 'usuario'), clave: String(d.get('clave')) }
    await authenticationManager.entrar(cuerpo)
    await alEntrar()
  })
  return <TemplateLogin alEnviar={enviar} />
}
