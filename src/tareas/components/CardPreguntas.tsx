import { Link } from 'react-router'
import { enlaceAyuda, type PreguntaTarea } from '@/shared/agente/preguntasTarea'

const DA = { resolver: 'Ejemplos parecidos', investigar: 'Cómo buscar información', elegir: 'El alumno elige: ejemplos o cómo buscar' }
/* Cada pregunta con su botón de ayuda. El docente ve lo mismo, y además qué ayuda sale. */
export function CardPreguntas({ tarea, preguntas, docente = false }: { tarea: string; preguntas: PreguntaTarea[]; docente?: boolean }) {
  if (!preguntas.length) return null
  return <section className="hoja preguntas"><h2>{docente ? 'Preguntas con ayuda del agente' : 'Preguntas de la tarea'}</h2><p>{docente ? 'El agente no resuelve la tarea: da ejemplos parecidos o enseña a investigar. Si falta una pregunta, escríbela en las indicaciones, una por línea.' : 'Si te trabas en una, pide ayuda. El agente te enseña con ejemplos y tú la resuelves.'}</p>
    <ol>{preguntas.map((p, i) => <li key={p.texto}><span>{p.texto}{docente && <small>{DA[p.tipo]}</small>}</span><Link className="btn" to={enlaceAyuda(tarea, i + 1, p)} aria-label={`${docente ? 'Ver la ayuda' : 'Ayuda'} de la pregunta ${i + 1}`}>{docente ? 'Ver ayuda' : 'Ayuda'}</Link></li>)}</ol></section>
}
