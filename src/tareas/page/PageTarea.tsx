import { useParams } from 'react-router'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { useCarga } from '@/shared/hooks/useCarga'
import { useSesion } from '@/shared/hooks/useSesion'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { useVisor } from '@/shared/hooks/useVisor'
import { intentar } from '@/shared/lib/intentar'
import { archivosDe, campo, plural } from '@/shared/lib/texto'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import TemplateNoEncontrado from '@/shared/templates/TemplateNoEncontrado'
import type { Archivo, Nota } from '@/shared/tipos'
import { tareasManager } from '../manager/tareasManager'
import type { Entrega } from '../service/tareasService'
import TemplateTareaDocente from '../templates/TemplateTareaDocente'
import TemplateTareaFamilia from '../templates/TemplateTareaFamilia'

export default function PageTarea() {
  const { tareaId = '' } = useParams(), { perfil, alumno } = useSesion(), avisar = useAvisar(), visor = useVisor()
  const { datos, error, recargar } = useCarga(() => tareasManager.obtener(tareaId, perfil.rol, alumno), [tareaId, perfil.rol, alumno?.id])
  useTitulo(datos?.tarea?.titulo ?? 'Tarea')
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  const { tarea, entregas, dudas } = datos
  if (!tarea) return <TemplateNoEncontrado />

  /* Hace algo, vuelve a leer la tarea y muestra el resultado al pie. */
  const hacer = async (accion: () => Promise<string>) => {
    let listo = ''
    const mensaje = await intentar(async () => { listo = await accion() })
    await recargar()
    avisar(mensaje || listo, Boolean(mensaje))
  }
  if (perfil.rol === 'docente' || perfil.rol === 'director') return <TemplateTareaDocente tarea={tarea} entregas={entregas} dudas={dudas} dueno={tarea.curso.docenteId === perfil.id} {...visor}
    alCalificar={(e: Entrega, cambio: { nota: Nota | null; comentario: string }) => void hacer(async () => { await tareasManager.calificar(tareaId, e.alumno.id, cambio); return cambio.nota === e.nota ? 'Comentario guardado.' : 'Nota guardada.' })}
    alResponderDuda={(duda, d) => intentar(async () => { await tareasManager.responderDuda(duda, campo(d, 'respuesta')); await recargar(); avisar('Respuesta enviada.') })}
    alDispensar={(e: Entrega) => void hacer(async () => { await tareasManager.dispensar(tareaId, e.alumno.id, e.dispensada); return e.dispensada ? 'La tarea vuelve a contar para este alumno.' : 'La tarea ya no cuenta para este alumno.' })}
    alRecordar={() => void hacer(async () => `Recordatorio enviado a ${plural(await tareasManager.recordar(tareaId), 'alumno', 'alumnos')} y a sus padres.`)} />

  if (!entregas.length) return <TemplateNoEncontrado />
  const entregar = (d: FormData) => intentar(async () => {
    const lista = await tareasManager.entregar(tareaId, campo(d, 'texto'), archivosDe(d))
    await recargar()
    avisar(lista ? 'Tarea entregada.' : 'Guardado. Te faltan los ejercicios del agente.')
  })
  return <TemplateTareaFamilia tarea={tarea} entrega={entregas[0]} dudas={dudas} esAlumno={perfil.rol === 'alumno'} {...visor} alEntregar={entregar}
    alQuitarArchivo={(a: Archivo) => void hacer(async () => { await tareasManager.quitarArchivo(a); return 'Archivo quitado.' })} />
}
