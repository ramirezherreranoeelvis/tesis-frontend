import { useParams } from 'react-router'
import { useAgente } from '@/shared/hooks/useAgente'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import { lecturaManager } from '../manager/lecturaManager'
import TemplateLectura from '../templates/TemplateLectura'

export default function PageLectura() {
  const { tareaId = '' } = useParams(), { perfil } = useSesion()
  const { datos, error, recargar } = useCarga(() => lecturaManager.abrir(tareaId, perfil), [tareaId, perfil.id])
  const { estado, prueba, pensando, actuar, volver } = useAgente(tareaId, datos?.inicio, lecturaManager)
  useTitulo(datos?.titulo ? `Lectura: ${datos.titulo}` : 'Lectura')
  if (!datos) return <main className="vista"><TemplateCarga error={error} alReintentar={recargar} /></main>
  if (!estado) return <main className="vista"><TemplateNoEncontrado /></main>
  return <TemplateLectura titulo={datos.titulo ?? ''} prueba={prueba} pensando={pensando} estado={estado} alActuar={actuar} alVolver={volver} />
}
