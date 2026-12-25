import { useParams } from 'react-router'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import { cursosManager } from '../manager/cursosManager'
import TemplateNotasCurso from '../templates/TemplateNotasCurso'

export default function PageNotasCurso() {
  useTitulo('Notas')
  const { cursoId = '' } = useParams(), { alumno } = useSesion()
  const { datos, error, recargar } = useCarga(() => cursosManager.notas(cursoId, alumno), [cursoId, alumno?.id])
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  if (!datos.curso) return <TemplateNoEncontrado />
  return <TemplateNotasCurso curso={datos.curso} notas={datos.notas} />
}
