import { useNavigate, useParams, useSearchParams } from 'react-router'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import { campo } from '@/shared/lib/texto'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import type { TipoRecurso } from '@/shared/tipos'
import { recursosManager } from '../manager/recursosManager'
import TemplateRecurso from '../templates/TemplateRecurso'

export default function PageRecurso() {
  const { recursoId = '' } = useParams(), [params] = useSearchParams(), id = recursoId === 'nuevo' ? null : recursoId, { perfil } = useSesion(), avisar = useAvisar(), ir = useNavigate()
  const { datos, error, recargar } = useCarga(() => recursosManager.abrir(id, perfil.id, params.get('curso') ?? ''), [recursoId, perfil.id])
  useTitulo(datos?.recurso?.titulo || 'Recurso nuevo')
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  if (!datos.recurso) return <TemplateNoEncontrado />

  const guardar = (d: FormData) => intentar(async () => {
    const aprobar = !d.has('borrador')
    await recursosManager.guardar(id, {
      aprobar, area: campo(d, 'area'), tipo: campo(d, 'tipo') as TipoRecurso, titulo: campo(d, 'titulo'), competencia: campo(d, 'competencia'), fuente: campo(d, 'fuente'),
      tema: campo(d, 'tema'), necesidad: campo(d, 'necesidad'), contenido: campo(d, 'contenido').replace(/\r\n/g, '\n'), preguntas: campo(d, 'preguntas'),
    })
    avisar(aprobar ? 'Recurso aprobado. El agente ya puede usarlo.' : 'Borrador guardado.')
    ir('/recursos')
  })
  const leerArchivo = async (f: File) => { let texto = ''; const mensaje = await intentar(async () => { texto = await recursosManager.leerDocumento(f) }); return { texto, error: mensaje } }
  return <TemplateRecurso key={recursoId} recurso={datos.recurso} areas={datos.areas} alGuardar={guardar} alCancelar={() => ir('/recursos')} alSugerir={recursosManager.sugerir} alLeerArchivo={leerArchivo} />
}
