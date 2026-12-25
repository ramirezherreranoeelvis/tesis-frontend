import type { Ayuda, EstadoLectura } from '../service/lecturaTipos'

/* La pista del docente, o las frases de la lectura que hablan de lo que preguntó el alumno. */
export function AyudaLectura({ ayuda: a, alDerivar, alCerrar }: { ayuda: Ayuda | null; alDerivar?: () => void; alCerrar: () => void }) {
  if (a?.tipo === 'pista') return <section className="t-zona t-pista"><h2>Pista</h2><p>{a.texto}</p></section>
  if (a?.tipo !== 'encontre') return null
  return <section className="t-zona l-encontre"><h2>Preguntaste: {a.duda}</h2>{a.explicacion && <p>{a.explicacion}</p>}{a.frases.map(f => <blockquote key={f.frase}><p>«{f.frase}»</p><small>{f.origen ?? `Parte ${f.parte} de la lectura`}</small></blockquote>)}
    <div className="t-acciones"><button className="btn" onClick={alCerrar}>Entendido</button>{alDerivar && <button className="btn" onClick={alDerivar}>No es lo que buscaba, preguntar a mi docente</button>}</div></section>
}

/* Al terminar, cada pregunta fallada muestra la frase de la lectura que la responde. */
export function ResultadoLectura({ estado: e, alVolver, alRepetir }: { estado: EstadoLectura; alVolver: () => void; alRepetir: () => void }) {
  const { lista, config } = e, marcadas = lista.filter(x => x.ok !== null)
  return <section className="t-zona"><h2>{marcadas.length ? `Respondiste bien ${marcadas.filter(x => x.ok).length} de ${marcadas.length}` : 'Terminaste las preguntas'}</h2><ol className="t-resumen">{lista.map((x, i) => { const p = config.evaluar.find(q => q.enunciado === x.texto); return x.ok === null ? <li key={i}><span>{x.texto}</span><b>La califica tu docente</b><blockquote><p>{x.respuesta}</p></blockquote></li> : <li key={i}><span>{x.texto}</span>
    <b className={x.ok ? 'si' : 'no'}>{x.ok ? x.intentos > 1 ? 'Bien, al segundo intento' : 'Bien' : 'Por repasar'}</b>{!x.ok && p && <blockquote><p>La lectura dice: «{p.cita}»</p></blockquote>}</li> })}</ol>
    <p className="t-explica">Tu docente puede ver este resultado.</p><div className="t-acciones"><button className="btn pri" onClick={alVolver}>Volver a la tarea</button><button className="btn" onClick={alRepetir}>Responder otra vez</button></div></section>
}
