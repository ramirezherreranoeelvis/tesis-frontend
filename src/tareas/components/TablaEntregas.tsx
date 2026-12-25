import { useState } from 'react'
import { CampoComentario, ElegirNota, EstadoDeTarea, LetraNota, Vacio } from '@/shared/components/Piezas'
import { fechaCorta } from '@/shared/lib/fechas'
import { plural } from '@/shared/lib/texto'
import type { Nota } from '@/shared/tipos'
import { FILTROS, type Entrega, type Filtro, type Tarea } from '../service/tareasService'

export type Calificar = (e: Entrega, cambio: { nota: Nota | null; comentario: string }) => void
interface Props { tarea: Tarea; entregas: Entrega[]; dueno: boolean; alCalificar: Calificar; alRecordar: () => void; alDispensar: (e: Entrega) => void; alVerTrabajo: (e: Entrega) => void; alVerEjercicios: (e: Entrega) => void }
export function TablaEntregas({ tarea, entregas, dueno, alCalificar, alRecordar, alDispensar, alVerTrabajo, alVerEjercicios }: Props) {
  const [filtro, setFiltro] = useState<Filtro>('todos'), lista = entregas.filter(FILTROS[filtro][1])
  const conEjercicios = tarea.entrega !== 'archivo' || entregas.some(e => e.ejercicios.length)
  return <section className="hoja"><div className="titulo-acc"><h2>Entregas</h2>{dueno && entregas.some(e => !e.entregado && !e.dispensada) && <button className="btn" onClick={alRecordar}>Recordar a quienes faltan</button>}</div>
    <div className="chips" role="group" aria-label="Filtrar entregas">{(Object.keys(FILTROS) as Filtro[]).filter(k => k !== 'calificar' || tarea.conNota).map(k => <button className="chip" key={k} aria-pressed={k === filtro} onClick={() => setFiltro(k)}>{FILTROS[k][0]} ({entregas.filter(FILTROS[k][1]).length})</button>)}</div>
    {!lista.length ? <Vacio>Ningún alumno en este grupo.</Vacio> : <table className="tabla apila"><thead><tr><th scope="col">Alumno</th><th scope="col">Estado</th>{conEjercicios && <th scope="col">{tarea.tema === 'lectura' ? 'Preguntas' : 'Ejercicios'}</th>}<th scope="col">Trabajo</th>{tarea.conNota && <><th scope="col">Nota</th><th scope="col">Comentario</th></>}</tr></thead>
      <tbody>{lista.map(e => <tr key={e.alumno.id}><th scope="row">{e.alumno.nombre}</th><td data-t="Estado"><EstadoDeTarea estado={e.estado} />{e.entregado && <small>{fechaCorta(e.entregado)}</small>}{e.dispensada && <small>Dispensada: no cuenta</small>}{dueno && (e.dispensada || !e.entregado) && <button className="enlace" aria-label={`${e.dispensada ? 'Quitar la dispensa' : 'Dispensar'} de ${e.alumno.nombre}`} onClick={() => alDispensar(e)}>{e.dispensada ? 'Quitar dispensa' : 'Dispensar'}</button>}</td>
        {conEjercicios && <td data-t={tarea.tema === 'lectura' ? 'Preguntas' : 'Ejercicios'}>{e.ejercicios.length ? <button className="enlace" onClick={() => alVerEjercicios(e)}>{[e.marcadas && `${e.bien} de ${e.marcadas} bien`, e.escritas && `Leer ${plural(e.escritas, 'respuesta', 'respuestas')}`].filter(Boolean).join('. ')}</button> : 'Sin resolver'}</td>}
        <td data-t="Trabajo">{e.texto || e.archivos.length ? <button className="enlace" onClick={() => alVerTrabajo(e)}>Ver trabajo</button> : 'Nada aún'}</td>
        {tarea.conNota && (dueno ? <><td data-t="Nota"><ElegirNota alumno={e.alumno.nombre} nota={e.nota} alCambiar={nota => alCalificar(e, { nota, comentario: e.comentario })} /></td><td data-t="Comentario"><CampoComentario alumno={e.alumno.nombre} comentario={e.comentario} alCambiar={comentario => alCalificar(e, { nota: e.nota, comentario })} /></td></>
          : <><td data-t="Nota">{e.nota ? <LetraNota nota={e.nota} /> : 'Sin nota'}</td><td data-t="Comentario">{e.comentario}</td></>)}</tr>)}</tbody></table>}</section>
}
