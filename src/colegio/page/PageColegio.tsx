import { useState } from 'react'
import { useAvisar } from '@/shared/hooks/useAvisar'
import { useCarga } from '@/shared/hooks/useCarga'
import { useTitulo } from '@/shared/hooks/useTitulo'
import { intentar } from '@/shared/lib/intentar'
import { campo } from '@/shared/lib/texto'
import TemplateCarga from '@/shared/templates/TemplateCarga'
import type { TipoPeriodo } from '@/shared/tipos'
import { colegioManager } from '../manager/colegioManager'
import TemplateColegio from '../templates/TemplateColegio'

export default function PageColegio() {
  useTitulo('Colegio')
  const avisar = useAvisar(), [anio, setAnio] = useState<number | null>(null), [elegida, setElegida] = useState('')
  const { datos, error, recargar } = useCarga(() => colegioManager.obtener(anio), [anio])
  if (!datos) return <TemplateCarga error={error} alReintentar={recargar} />
  const seccion = datos.secciones.find(s => s.id === elegida) ?? datos.secciones[0] ?? null

  /* Guarda, vuelve a leer y devuelve el mensaje de error si lo hubo. */
  const guardar = async (accion: () => Promise<unknown>, listo: string) => {
    const mensaje = await intentar(accion)
    await recargar()
    if (!mensaje) avisar(listo)
    return mensaje
  }
  const guardarDirecto = async (accion: () => Promise<unknown>, listo: string) => { const mensaje = await guardar(accion, listo); if (mensaje) avisar(mensaje, true) }

  return <TemplateColegio colegio={datos} seccion={seccion} alElegirAnio={setAnio} alElegirSeccion={setElegida}
    alCrearSeccion={d => guardar(async () => setElegida(await colegioManager.crearSeccion(datos.anio, campo(d, 'nombre'))), 'Sección creada.')}
    alQuitarSeccion={s => guardar(() => colegioManager.quitarSeccion(s.id), 'Sección quitada.')}
    alCrearCurso={d => guardar(() => colegioManager.crearCurso(seccion!.id, { nombre: campo(d, 'nombre'), docente: campo(d, 'docente'), periodo: campo(d, 'periodo') as TipoPeriodo }), 'Curso agregado.')}
    alQuitarCurso={c => guardar(() => colegioManager.quitarCurso(c.id), 'Curso quitado.')}
    alCambiarDocente={(c, docente) => void guardarDirecto(() => colegioManager.cambiarDocente(c, docente, datos.clases), 'Docente cambiado.')}
    alPonerClase={(clase, curso, lugar) => void guardarDirecto(() => colegioManager.ponerClase(clase, curso, lugar), 'Horario guardado.')}
    alGuardarCalendario={d => guardar(() => colegioManager.guardarCalendario(datos.anio, d.getAll('inicio').map(String)), 'Calendario guardado.')} />
}
