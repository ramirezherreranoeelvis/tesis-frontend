import { useState } from 'react'
import { Link } from 'react-router'
import type { Ayuda } from '../service/ayudaService'

/* Un ejemplo parecido, resuelto paso a paso. Cada paso sale cuando el alumno lo pide. */
export function EjemploResuelto({ ayuda: a, practica }: { ayuda: Ayuda; practica: string }) {
  const [cual, setCual] = useState(0), [paso, setPaso] = useState(1), e = a.ejemplos[cual], ultimo = paso === 4
  const otro = () => { setCual((cual + 1) % a.ejemplos.length); setPaso(1) }
  return <section className="hoja a-ejemplo"><h2>{e ? 'Mira cómo se resuelve una parecida' : 'Cómo resolverla'}</h2>
    {e ? <><p className="a-pregunta">{e.pregunta}</p><ol aria-live="polite"><li><b>Mira qué te piden.</b> Aquí piden {e.pide}.</li>
      {paso > 1 && <li><b>Busca la frase que habla de eso.</b> Está en {e.origen}.</li>}
      {paso > 2 && <li><b>Lee la frase completa.</b><blockquote>{e.frase.split(e.respuesta).flatMap((t, i) => i ? [<mark key={i}>{e.respuesta}</mark>, t] : [t])}</blockquote></li>}
      {paso > 3 && <li><b>Responde con ese dato.</b> La respuesta es: {e.respuesta}.</li>}</ol>
      <div className="acc">{!ultimo && <button className="btn pri" onClick={() => setPaso(paso + 1)}>Siguiente paso</button>}{ultimo && a.ejemplos.length > 1 && <button className="btn" onClick={otro}>Ver otro ejemplo</button>}{ultimo && <Link className="btn" to={practica}>Practicar más</Link>}</div></>
      : <><p>En los documentos de clase no encontré un ejemplo parecido. Estos pasos te sirven igual:</p><ol><li>Subraya en la pregunta qué te piden.</li><li>Busca en tus documentos la parte que habla de eso.</li><li>Lee la oración completa, no solo una palabra.</li><li>Responde con tus palabras y revisa que contestes lo que te piden.</li></ol></>}
    {(!e || ultimo) && <p className="a-ahora"><b>Ahora tú.</b> {a.revisar.length ? `Para tu pregunta, revisa: ${a.revisar.join('; ')}.` : 'Tu pregunta no aparece en los documentos de clase. Si te trabas, pregúntale a tu docente.'}</p>}</section>
}
