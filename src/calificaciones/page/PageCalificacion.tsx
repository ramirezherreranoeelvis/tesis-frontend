import { useParams } from 'react-router'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import { campo } from '@/shared/lib/texto'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import { calificacionesManager } from '../manager/calificacionesManager'
import TemplateCalificacion from '../templates/TemplateCalificacion'

export default function PageCalificacion() {
  const { calificacionId = '' } = useParams(), { perfil, alumno } = useSesion(), avisar = useAvisar()
  const { datos, error, recargar } = useCarga(() => calificacionesManager.obtener(calificacionId, perfil.rol, alumno), [calificacionId, perfil.rol, alumno?.id])
  useTitulo(datos?.calificacion?.titulo ?? 'Notas')
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  if (!datos.calificacion) return <TemplateNoEncontrado />

  const hacer = async (accion: () => Promise<unknown>, listo: string) => { const mensaje = await intentar(accion); await recargar(); avisar(mensaje || listo, Boolean(mensaje)) }
  return <TemplateCalificacion calificacion={datos.calificacion} dueno={datos.calificacion.curso.docenteId === perfil.id} familia={perfil.rol === 'alumno' || perfil.rol === 'padre'}
    alPoner={(f, cambio) => void hacer(() => calificacionesManager.poner(calificacionId, f.alumno.id, cambio), cambio.nota !== f.nota ? 'Nota guardada.' : cambio.criterios ? 'Rúbrica guardada.' : 'Comentario guardado.')}
    alGuardarCriterios={d => intentar(async () => { await calificacionesManager.guardarCriterios(calificacionId, campo(d, 'criterios')); await recargar(); avisar('Rúbrica guardada.') })}
    alPublicar={() => void hacer(() => calificacionesManager.publicar(calificacionId), 'Notas publicadas.')} />
}
