import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import { perfilManager } from '../manager/perfilManager'
import TemplatePerfil from '../templates/TemplatePerfil'

export default function PagePerfil() {
  useTitulo('Perfil')
  const { perfil, hijos, salir } = useSesion(), avisar = useAvisar(), ir = useNavigate()
  const [version, setVersion] = useState(0) // al cambiar, el formulario vuelve vacío

  const cambiarClave = (d: FormData) => intentar(async () => {
    await perfilManager.cambiarClave({ actual: String(d.get('actual')), nueva: String(d.get('nueva')), repite: String(d.get('repite')) })
    avisar('Contraseña cambiada.')
    setVersion(v => v + 1)
  })
  /* Quien entre después empieza en su propio panel, no en la última página de esta persona. */
  const cerrarSesion = async () => { await salir(); ir('/entrar', { replace: true }) }
  return <TemplatePerfil perfil={perfil} hijos={hijos} version={version} alCambiarClave={cambiarClave} alSalir={() => void cerrarSesion()} />
}
