import { useParams } from 'react-router'
import { useCarga } from '@/shared/hooks/useCarga'
import { useTitulo } from '@/shared/hooks/useTitulo'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import { cursosManager } from '../manager/cursosManager'
import TemplateSeguimiento from '../templates/TemplateSeguimiento'

export default function PageSeguimiento() {
  useTitulo('Seguimiento')
  const { cursoId = '' } = useParams()
  const { datos, error, recargar } = useCarga(() => cursosManager.seguimiento(cursoId), [cursoId])
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  if (!datos.curso) return <TemplateNoEncontrado />
  return <TemplateSeguimiento curso={datos.curso} matriz={datos.matriz} />
}
