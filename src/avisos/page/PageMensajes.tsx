import { useState } from 'react'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import { campo, plural } from '@/shared/lib/texto'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import { avisosManager } from '../manager/avisosManager'
import TemplateMensajes from '../templates/TemplateMensajes'

export default function PageMensajes() {
  useTitulo('Avisos y reportes')
  const { perfil } = useSesion(), avisar = useAvisar(), [version, setVersion] = useState(0) // al cambiar, el formulario vuelve vacío
  const { datos, error, recargar } = useCarga(() => avisosManager.paraEscribir(perfil), [perfil.id])
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />

  const enviar = (d: FormData) => intentar(async () => {
    const n = await avisosManager.enviar({ para: campo(d, 'para'), titulo: campo(d, 'titulo'), texto: campo(d, 'texto'), conReporte: d.has('reporte') })
    avisar(`Enviado a ${plural(n, 'persona', 'personas')}.`)
    setVersion(v => v + 1)
    await recargar()
  })
  return <TemplateMensajes {...datos} version={version} alEnviar={enviar} />
}
