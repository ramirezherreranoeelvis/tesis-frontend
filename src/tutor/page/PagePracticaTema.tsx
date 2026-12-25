import { useParams } from 'react-router'
import { TEMAS_MATE } from '@/shared/constantes'
import { useAgente } from '@/shared/hooks/useAgente'
import { useCarga } from '@/shared/hooks/useCarga'
import { useTitulo } from '@/shared/hooks/useTitulo'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import type { TemaMate } from '@/shared/tipos'
import { tutorManager } from '../manager/tutorManager'
import TemplateTutor from '../templates/TemplateTutor'

/* Práctica libre de un tema que está en los documentos de la sesión. No se guarda. */
export default function PagePracticaTema() {
  const { cursoId = '', semana = '', tema = '' } = useParams(), titulo = TEMAS_MATE[tema as TemaMate] ?? ''
  const { datos, error, recargar } = useCarga(() => tutorManager.practicar(cursoId, Number(semana) || 0, tema), [cursoId, semana, tema])
  const { estado, pensando, actuar, volver } = useAgente(null, datos?.inicio, tutorManager, `/curso/${cursoId}/sesion/${semana}/practica`)
  useTitulo(titulo ? `Practicar: ${titulo}` : 'Practicar')
  if (!datos) return <main className="vista"><TemplateCarga error={error} alReintentar={recargar} /></main>
  if (!estado) return <main className="vista"><TemplateNoEncontrado /></main>
  return <TemplateTutor titulo={titulo} prueba={false} pensando={pensando} estado={estado} alActuar={actuar} alVolver={volver} />
}
