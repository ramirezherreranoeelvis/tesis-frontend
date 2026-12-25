import { CampoArchivos, ListaArchivos } from '@/shared/components/Archivos'
import { Formulario } from '@/shared/components/Formulario'
import { EstadoDeTarea, Etiqueta, LetraNota, Parrafo } from '@/shared/components/Piezas'
import { ESCALA } from '@/shared/constantes'
import { primerNombre } from '@/shared/lib/texto'
import type { Archivo, Envio } from '@/shared/tipos'
import type { Entrega, Tarea } from '../service/tareasService'

interface Props { tarea: Tarea; entrega: Entrega; esAlumno: boolean; alEntregar: Envio; alAbrirArchivo: (a: Archivo) => void; alQuitarArchivo: (a: Archivo) => void }
export function CardEntrega({ tarea, entrega: e, esAlumno, alEntregar, alAbrirArchivo, alQuitarArchivo }: Props) {
  const pideTrabajo = tarea.entrega !== 'ejercicios', conAgente = tarea.tema === 'lectura' ? 'las preguntas de la lectura' : 'los ejercicios del agente', editable = esAlumno && pideTrabajo && !e.nota
  return <section className="hoja entrega"><h2>{esAlumno ? 'Tu entrega' : `Entrega de ${primerNombre(e.alumno.nombre)}`}</h2><p className="fila-e"><EstadoDeTarea estado={e.estado} /><LetraNota nota={e.nota} />{e.dispensada && <Etiqueta>Dispensada: no cuenta</Etiqueta>}</p>
    {e.nota && <p>{ESCALA[e.nota]}.</p>}{e.comentario && <p className="comenta"><b>Comentario del docente</b>{e.comentario}</p>}
    {!editable && e.texto && <Parrafo>{e.texto}</Parrafo>}<ListaArchivos archivos={e.archivos} alAbrir={alAbrirArchivo} alQuitar={editable ? alQuitarArchivo : undefined} />
    {editable && <Formulario key={e.archivos.map(a => a.id).join()} boton={e.entregado ? 'Volver a entregar' : 'Entregar'} alEnviar={alEntregar}>
      <label className="campo">{e.texto ? 'Tu respuesta' : 'Escribe tu respuesta'}<textarea name="texto" rows={4} maxLength={3000} defaultValue={e.texto} /></label><CampoArchivos titulo={e.archivos.length ? 'Agregar más archivos' : 'O sube tus archivos'} /></Formulario>}
    {!pideTrabajo && !e.entregado && <p>{esAlumno ? `Se entrega sola cuando termines ${conAgente}.` : `Todavía no termina ${conAgente}.`}</p>}
    {tarea.entrega === 'ambos' && !e.entregado && <p>Se marca como entregada cuando están tu trabajo y {conAgente}.</p>}</section>
}
