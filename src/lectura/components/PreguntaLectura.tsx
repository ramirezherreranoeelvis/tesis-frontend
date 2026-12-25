import { useState } from 'react'
import type { Pregunta } from '@/shared/tipos'

interface Props { pregunta: Pregunta; orden: number[]; resuelto: boolean; acerto: boolean; alResponder: (opcion: number) => void; alSiguiente: () => void }
/* El alumno escribe con sus palabras. Al enviarla solo se guarda: la califica el docente. */
export function PreguntaAbierta({ pregunta: p, resuelto, maximo, alEscribir, alSiguiente }: { pregunta: Pregunta; resuelto: boolean; maximo: number; alEscribir: (texto: string) => void; alSiguiente: () => void }) {
  const [texto, setTexto] = useState('')
  return <section className="t-zona t-ejercicio" aria-label="Pregunta"><p className="t-enunciado">{p.enunciado}</p>
    <textarea className="l-escribir" aria-label="Tu respuesta" rows={5} maxLength={maximo} value={texto} readOnly={resuelto} placeholder="Escribe aquí tu respuesta" onChange={e => setTexto(e.target.value)} />
    <div className="t-acciones"><button className="btn pri" disabled={!resuelto && !texto.trim()} onClick={() => resuelto ? alSiguiente() : alEscribir(texto)}>{resuelto ? 'Siguiente' : 'Enviar a mi docente'}</button></div></section>
}
export function PreguntaLectura({ pregunta: p, orden, resuelto, acerto, alResponder, alSiguiente }: Props) {
  const [elegida, setElegida] = useState<number | null>(null)
  return <section className={`t-zona t-ejercicio ${acerto ? 't-resuelto' : ''}`} aria-label="Pregunta"><p className="t-enunciado">{p.enunciado}</p>
    <div className="l-opciones" role="group" aria-label="Opciones">{orden.map(i => <button type="button" className="l-opcion" key={i} aria-pressed={i === elegida} disabled={resuelto} onClick={() => setElegida(i)}>{p.opciones[i]}</button>)}</div>
    <div className="t-acciones"><button className="btn pri" disabled={!resuelto && elegida === null} onClick={() => { if (resuelto) alSiguiente(); else if (elegida !== null) alResponder(elegida) }}>{resuelto ? 'Siguiente' : 'Comprobar'}</button></div></section>
}
