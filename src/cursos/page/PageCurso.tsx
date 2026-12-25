import { useParams } from 'react-router'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { PERIODOS } from '@/shared/constantes'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import type { TipoPeriodo } from '@/shared/tipos'
import { cursosManager } from '../manager/cursosManager'
import TemplateCurso from '../templates/TemplateCurso'

export default function PageCurso() {
  const { cursoId = '' } = useParams(), { perfil } = useSesion(), avisar = useAvisar()
  const { datos, error, recargar } = useCarga(() => cursosManager.curso(cursoId), [cursoId])
  useTitulo(datos?.curso?.nombre ?? 'Curso')
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  if (!datos.curso) return <TemplateNoEncontrado />

  const cambiarPeriodo = async (periodo: TipoPeriodo) => {
    const mensaje = await intentar(() => cursosManager.cambiarPeriodo(cursoId, periodo)), { varios, semanas } = PERIODOS[periodo]
    await recargar()
    avisar(mensaje || `Ahora hay ${36 / semanas} ${varios} de ${semanas} sesiones.`, Boolean(mensaje))
  }
  return <TemplateCurso curso={datos.curso} periodos={datos.periodos} gestiona={perfil.rol === 'docente' || perfil.rol === 'director'} alCambiarPeriodo={cambiarPeriodo} />
}
