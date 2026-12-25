import type { ArchivoAbierto } from '@/shared/archivos/archivosManager'
import { VisorArchivo } from '@/shared/components/Archivos'
import type { Archivo, Envio } from '@/shared/tipos'
import { CardEntrega } from '../components/CardEntrega'
import { CardIndicaciones, EncabezadoTarea } from '../components/CardIndicaciones'
import { CardPreguntas } from '../components/CardPreguntas'
import { CardTutorial } from '../components/CardTutorial'
import { DudasFamilia } from '../components/Dudas'
import type { Duda, Entrega, Tarea } from '../service/tareasService'
import { DUDAS, ENTREGAS, TAREA } from '../tareasPrueba'

/* La tarea como la ven el alumno, que entrega, y su padre o madre, que solo mira. */
interface Props { tarea?: Tarea; entrega?: Entrega; dudas?: Duda[]; esAlumno?: boolean; visor?: ArchivoAbierto | null; alCerrarVisor?: () => void; alAbrirArchivo?: (a: Archivo) => void; alQuitarArchivo?: (a: Archivo) => void; alEntregar?: Envio }
export default function TemplateTareaFamilia({ tarea = TAREA, entrega = ENTREGAS[0], dudas = DUDAS.slice(1), esAlumno = true, visor = null, alCerrarVisor = () => {}, alAbrirArchivo = () => {}, alQuitarArchivo = () => {}, alEntregar = async () => '' }: Props) {
  return <><EncabezadoTarea tarea={tarea} /><div className="con-lado"><div><CardIndicaciones tarea={tarea} alAbrirArchivo={alAbrirArchivo} />{esAlumno && <CardPreguntas tarea={tarea.id} preguntas={tarea.preguntas} />}{tarea.tema && <CardTutorial tarea={tarea} tema={tarea.tema} entrega={entrega} esAlumno={esAlumno} />}<DudasFamilia dudas={dudas} /></div>
    <CardEntrega tarea={tarea} entrega={entrega} esAlumno={esAlumno} alEntregar={alEntregar} alAbrirArchivo={alAbrirArchivo} alQuitarArchivo={alQuitarArchivo} /></div><VisorArchivo visor={visor} alCerrar={alCerrarVisor} /></>
}
