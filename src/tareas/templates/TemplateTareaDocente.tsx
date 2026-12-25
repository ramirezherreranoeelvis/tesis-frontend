import { useState } from 'react'
import { Link } from 'react-router'
import type { ArchivoAbierto } from '@/shared/archivos/archivosManager'
import { ListaArchivos, VisorArchivo } from '@/shared/components/Archivos'
import { Parrafo } from '@/shared/components/Piezas'
import { VentanaLectura } from '@/shared/components/Ventana'
import type { Archivo } from '@/shared/tipos'
import { CardIndicaciones, EncabezadoTarea } from '../components/CardIndicaciones'
import { CardPreguntas } from '../components/CardPreguntas'
import { DudasDocente } from '../components/Dudas'
import { ListaEjercicios } from '../components/ListaEjercicios'
import { TablaEntregas, type Calificar } from '../components/TablaEntregas'
import { enlaceAgente, type Duda, type Entrega, type Tarea } from '../service/tareasService'
import { DUDAS, ENTREGAS, TAREA } from '../tareasPrueba'

/* La tarea como la ven el docente, que califica, y el director, que solo mira. */
interface Props { tarea?: Tarea; entregas?: Entrega[]; dudas?: Duda[]; dueno?: boolean; visor?: ArchivoAbierto | null; alCerrarVisor?: () => void; alAbrirArchivo?: (a: Archivo) => void; alCalificar?: Calificar; alRecordar?: () => void; alDispensar?: (e: Entrega) => void; alResponderDuda?: (duda: string, d: FormData) => Promise<string> }
export default function TemplateTareaDocente({ tarea = TAREA, entregas = ENTREGAS, dudas = DUDAS, dueno = true, visor = null, alCerrarVisor = () => {}, alAbrirArchivo = () => {}, alCalificar = () => {}, alRecordar = () => {}, alDispensar = () => {}, alResponderDuda = async () => '' }: Props) {
  const [trabajo, setTrabajo] = useState<Entrega | null>(null), [ejercicios, setEjercicios] = useState<Entrega | null>(null)
  return <><EncabezadoTarea tarea={tarea} /><div className="lista"><CardIndicaciones tarea={tarea} alAbrirArchivo={alAbrirArchivo} />
    {tarea.tema && <div className="acc"><Link className="btn" to={enlaceAgente(tarea)}>Ver el tutorial como alumno</Link></div>}
    <CardPreguntas tarea={tarea.id} preguntas={tarea.preguntas} docente />
    <DudasDocente dudas={dudas} dueno={dueno} alResponder={alResponderDuda} />
    <TablaEntregas tarea={tarea} entregas={entregas} dueno={dueno} alCalificar={alCalificar} alRecordar={alRecordar} alDispensar={alDispensar} alVerTrabajo={setTrabajo} alVerEjercicios={setEjercicios} /></div>
    {trabajo && <VentanaLectura titulo={`Trabajo de ${trabajo.alumno.nombre}`} alCerrar={() => setTrabajo(null)}><Parrafo>{trabajo.texto}</Parrafo><ListaArchivos archivos={trabajo.archivos} alAbrir={alAbrirArchivo} /></VentanaLectura>}
    {ejercicios && <VentanaLectura titulo={`${tarea.tema === 'lectura' ? 'Respuestas' : 'Ejercicios'} de ${ejercicios.alumno.nombre}`} alCerrar={() => setEjercicios(null)}><ListaEjercicios ejercicios={ejercicios.ejercicios} /></VentanaLectura>}
    <VisorArchivo visor={visor} alCerrar={alCerrarVisor} /></>
}
