import { useAvisar } from '@/shared/hooks/useAvisar'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import { recursosManager } from '../manager/recursosManager'
import TemplateRecursos from '../templates/TemplateRecursos'

export default function PageRecursos() {
  const { perfil } = useSesion(), avisar = useAvisar(), { datos, error, recargar } = useCarga(() => recursosManager.lista(perfil.id), [perfil.id])
  useTitulo('Recursos del agente')
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  return <TemplateRecursos grupos={datos} alRetirar={async r => { const mensaje = await intentar(() => recursosManager.retirar(r.id)); await recargar(); if (!mensaje) avisar('Recurso retirado.'); return mensaje }} />
}
