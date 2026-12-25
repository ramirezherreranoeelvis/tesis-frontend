import { useNavigate, useParams } from 'react-router'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { SEMANAS } from '@/shared/constantes'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { useVisor } from '@/shared/hooks/useVisor'
import { hoy, sumarDias } from '@/shared/lib/fechas'
import { intentar } from '@/shared/lib/intentar'
import { archivosDe, campo } from '@/shared/lib/texto'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import type { Archivo, TipoMaterial } from '@/shared/tipos'
import { sesionesManager } from '../manager/sesionesManager'
import type { Material } from '../service/sesionesService'
import TemplateSesion from '../templates/TemplateSesion'

const LISTO = { nota: 'Nota publicada.', archivo: 'Archivos subidos.', tarea: 'Tarea guardada.', calificacion: '' }

export default function PageSesion() {
  const { cursoId = '', semana = '' } = useParams(), { perfil, alumno } = useSesion(), avisar = useAvisar(), ir = useNavigate(), visor = useVisor()
  const n = Number(semana), valida = Number.isInteger(n) && n >= 1 && n <= SEMANAS
  const { datos, error, recargar } = useCarga(async () => valida ? sesionesManager.obtener(cursoId, n, alumno, perfil.rol === 'docente' ? perfil.id : null) : { sesion: null }, [cursoId, n, alumno?.id, perfil.id])
  useTitulo(datos?.sesion?.titulo ?? 'Sesión')
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  const { sesion } = datos
  if (!sesion) return <TemplateNoEncontrado />

  const guardar = async (tipo: TipoMaterial, id: string | null, d: FormData) => {
    let aviso = '', sinLeer: string[] = []
    const mensaje = await intentar(async () => {
      if (tipo === 'nota') await sesionesManager.guardarNota(sesion.id, id, campo(d, 'texto'))
      if (tipo === 'archivo') sinLeer = await sesionesManager.subirArchivos(sesion.id, archivosDe(d))
      if (tipo === 'calificacion') ir(`/calificacion/${await sesionesManager.crearCalificacion(sesion.id, campo(d, 'titulo'))}`)
      if (tipo === 'tarea') aviso = await sesionesManager.guardarTarea(sesion.id, id, {
        titulo: campo(d, 'titulo'), texto: campo(d, 'texto'), vence: campo(d, 'vence'), conNota: campo(d, 'conNota') !== '', entrega: campo(d, 'entrega'), tema: campo(d, 'tema'), ejercicios: Number(d.get('ejercicios')), lectura: campo(d, 'lectura'),
      }, archivosDe(d))
    })
    if (tipo !== 'calificacion') await recargar()
    if (!mensaje) { if (aviso) avisar(`La tarea se guardó, pero faltan archivos. ${aviso}`, true); else if (sinLeer.length) avisar(`Archivos subidos. El agente no puede leer: ${sinLeer.join(', ')}.`); else if (LISTO[tipo]) avisar(LISTO[tipo]) }
    return mensaje
  }
  const quitar = async (m: Material) => { const mensaje = await intentar(() => sesionesManager.quitar(m)); await recargar(); return mensaje }
  const quitarArchivo = async (a: Archivo) => { const mensaje = await intentar(() => sesionesManager.quitarArchivo(a)); await recargar(); avisar(mensaje || 'Archivo quitado.', Boolean(mensaje)) }

  return <TemplateSesion sesion={sesion} dueno={perfil.rol === 'docente' && sesion.curso.docenteId === perfil.id} familia={perfil.rol === 'alumno' || perfil.rol === 'padre'} minimo={hoy()} vence={sumarDias(hoy(), 7)}
    {...visor} alGuardar={guardar} alQuitar={quitar} alQuitarArchivo={quitarArchivo}
    alRenombrar={d => intentar(async () => { await sesionesManager.renombrar(sesion.id, campo(d, 'titulo')); await recargar() })} />
}
