import { useNavigate } from 'react-router'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import { campo } from '@/shared/lib/texto'
import { authenticationManager } from '../manager/authenticationManager'
import TemplateSolicitud from '../templates/TemplateSolicitud'

export default function PageSolicitud() {
  useTitulo('Solicitar acceso')
  const ir = useNavigate(), avisar = useAvisar()

  const enviar = (d: FormData) => intentar(async () => {
    const cuerpo = { nombre: campo(d, 'nombre'), rol: campo(d, 'rol'), usuario: campo(d, 'usuario'), clave: String(d.get('clave')) }
    await authenticationManager.solicitar(cuerpo)
    avisar('Solicitud enviada. Podrás entrar cuando el director la valide.')
    ir('/entrar')
  })
  return <TemplateSolicitud alEnviar={enviar} />
}
