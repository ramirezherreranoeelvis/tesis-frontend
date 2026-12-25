import { useAvisar } from '@/shared/hooks/useAvisar'
import { useAvisosNuevos } from '@/shared/hooks/useAvisosNuevos'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import { avisosManager } from '../manager/avisosManager'
import TemplateAvisos from '../templates/TemplateAvisos'

export default function PageAvisos() {
  useTitulo('Notificaciones')
  const { perfil } = useSesion(), avisar = useAvisar(), contarAvisos = useAvisosNuevos()
  const { datos, error, recargar } = useCarga(() => avisosManager.recibidos(perfil), [perfil.id])
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />

  const marcar = async (accion: () => Promise<unknown>) => { const mensaje = await intentar(accion); if (mensaje) avisar(mensaje, true); await Promise.all([recargar(), contarAvisos()]) }
  return <TemplateAvisos avisos={datos} alLeer={a => void marcar(() => avisosManager.marcarLeido(a.id))} alLeerTodo={() => void marcar(avisosManager.marcarTodos)} />
}
