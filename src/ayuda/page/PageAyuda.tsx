import { useParams } from 'react-router'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import { ayudaManager } from '../manager/ayudaManager'
import TemplateAyuda from '../templates/TemplateAyuda'

export default function PageAyuda() {
  const { tareaId = '', n = '' } = useParams(), { perfil } = useSesion()
  const { datos, error, recargar } = useCarga(() => ayudaManager.abrir(tareaId, Number(n) || 0, perfil), [tareaId, n, perfil.id])
  useTitulo('Ayuda del agente')
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  if (!datos.tarea || !datos.ayuda) return <TemplateNoEncontrado />
  const { tarea } = datos
  return <TemplateAyuda key={n} curso={tarea.curso} titulo={tarea.titulo} volver={`/tarea/${tareaId}`} practica={`/curso/${tarea.cursoId}/sesion/${tarea.semana}/practica`} ayuda={datos.ayuda} />
}
