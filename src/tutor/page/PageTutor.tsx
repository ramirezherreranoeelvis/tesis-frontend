import { useParams } from 'react-router'
import { useAgente } from '@/shared/hooks/useAgente'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import { tutorManager } from '../manager/tutorManager'
import TemplateTutor from '../templates/TemplateTutor'

export default function PageTutor() {
  const { tareaId = '' } = useParams(), { perfil } = useSesion()
  const { datos, error, recargar } = useCarga(() => tutorManager.abrir(tareaId, perfil), [tareaId, perfil.id])
  const { estado, prueba, pensando, actuar, volver } = useAgente(tareaId, datos?.inicio, tutorManager)
  useTitulo(datos?.titulo ? `Tutorial: ${datos.titulo}` : 'Tutorial')
  if (!datos) return <main className="vista"><TemplateCarga error={error} alReintentar={recargar} /></main>
  if (!estado) return <main className="vista"><TemplateNoEncontrado /></main>
  return <TemplateTutor titulo={datos.titulo ?? ''} prueba={prueba} pensando={pensando} estado={estado} alActuar={actuar} alVolver={volver} />
}
