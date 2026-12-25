import { CampoComentario, ElegirNota, LetraNota } from '@/shared/components/Piezas'
import type { CambioNota } from '../api/calificacionesApi'
import type { FilaNota } from '../service/calificacionesService'

export type Poner = (f: FilaNota, cambio: CambioNota) => void
/* Marca qué criterios de la rúbrica logró. Mientras no se marque nada, el alumno queda sin evaluar. */
function Rubrica({ fila: f, criterios, dueno, alPoner }: { fila: FilaNota; criterios: string[]; dueno: boolean; alPoner: Poner }) {
  const logrados = f.criterios ?? [], cambiar = (nuevos: number[] | null) => alPoner(f, { nota: f.nota, comentario: f.comentario, criterios: nuevos })
  const resumen = f.criterios ? `${logrados.length} de ${criterios.length}` : 'Sin evaluar'
  if (!dueno) return <>{resumen}</>
  return <details className="rubrica"><summary aria-label={`Rúbrica de ${f.alumno.nombre}: ${resumen}`}>{resumen}</summary>{criterios.map((c, i) => <label className="check" key={c}><input type="checkbox" checked={logrados.includes(i + 1)} onChange={e => cambiar(e.target.checked ? [...logrados, i + 1].sort((a, b) => a - b) : logrados.filter(x => x !== i + 1))} />{c}</label>)}
    {f.criterios ? <button className="enlace" onClick={() => cambiar(null)}>Dejar sin evaluar</button> : <button className="enlace" onClick={() => cambiar([])}>No logró ninguno</button>}</details>
}
export function TablaNotas({ filas, criterios, dueno, alPoner }: { filas: FilaNota[]; criterios: string[]; dueno: boolean; alPoner: Poner }) {
  return <table className="tabla apila"><thead><tr><th scope="col">Alumno</th><th scope="col">Nota</th>{criterios.length > 0 && <th scope="col">Criterios logrados</th>}<th scope="col">Comentario</th></tr></thead><tbody>{filas.map(f => <tr key={f.alumno.id}><th scope="row">{f.alumno.nombre}</th>
    <td data-t="Nota">{dueno ? <ElegirNota alumno={f.alumno.nombre} nota={f.nota} alCambiar={nota => alPoner(f, { nota, comentario: f.comentario })} /> : f.nota ? <LetraNota nota={f.nota} /> : 'Sin nota'}</td>
    {criterios.length > 0 && <td data-t="Criterios"><Rubrica fila={f} criterios={criterios} dueno={dueno} alPoner={alPoner} /></td>}
    <td data-t="Comentario">{dueno ? <CampoComentario alumno={f.alumno.nombre} comentario={f.comentario} alCambiar={comentario => alPoner(f, { nota: f.nota, comentario })} /> : f.comentario}</td></tr>)}</tbody></table>
}
