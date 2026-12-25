import type { ReactNode } from 'react'
import { Cabecera, ElegirHijo, Vacio } from '@/shared/components/Piezas'
import { CLASES } from '@/shared/datosPrueba'
import type { Clase, Persona, Rol, Seccion } from '@/shared/tipos'
import { TablaHorario } from '../components/TablaHorario'

interface Props { rol?: Rol; clases?: Clase[]; secciones?: Seccion[]; seccion?: Seccion | null; diaHoy?: number; hijos?: Persona[]; hijo?: string; alElegirSeccion?: (id: string) => void; alElegirHijo?: (id: string) => void }
export default function TemplateHorario({ rol = 'alumno', clases = CLASES, secciones = [], seccion = CLASES[0].curso.seccion, diaHoy = 1, hijos = [], hijo = '', alElegirSeccion = () => {}, alElegirHijo = () => {} }: Props) {
  const docente = rol === 'docente'
  let filtro: ReactNode = <ElegirHijo hijos={hijos} elegido={hijo} alElegir={alElegirHijo} />
  if (secciones.length > 1) filtro = <label className="campo corto">Sección<select value={seccion?.id} onChange={e => alElegirSeccion(e.target.value)}>{secciones.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></label>
  return <><Cabecera titulo="Horario" sub={docente ? 'Tus clases de la semana' : seccion?.nombre}>{filtro}</Cabecera>
    {docente || seccion ? <TablaHorario clases={clases} diaHoy={diaHoy} conSeccion={docente} /> : <Vacio>Todavía no hay un horario.</Vacio>}</>
}
