import type { Pregunta } from '@/shared/tipos'
import { partesDe } from '@/shared/lib/lecturas'

const USOS: [Pregunta['uso'], string][] = [['practicar', 'Practicar'], ['evaluar', 'Evaluar']]
const corta = (t: string) => t.length > 110 ? `${t.slice(0, 108)}…` : t

interface PropsUna { numero: number; pregunta: Pregunta; partes: string[][]; alCambiar: (p: Pregunta) => void; alQuitar: () => void }
function EditorPregunta({ numero: n, pregunta: p, partes, alCambiar, alQuitar }: PropsUna) {
  const poner = (cambio: Partial<Pregunta>) => alCambiar({ ...p, ...cambio }), conCita = partes.some(x => x.includes(p.cita))
  return <fieldset className="e-pregunta"><legend>Pregunta {n}</legend>
    <label className="campo">Pregunta<textarea rows={2} maxLength={300} value={p.enunciado} onChange={e => poner({ enunciado: e.target.value })} /></label>
    <label className="campo">El alumno responde<select value={p.abierta ? 'escribir' : 'marcar'} onChange={e => poner(e.target.value === 'escribir' ? { abierta: true, uso: 'evaluar' } : { abierta: false })}><option value="marcar">Marcando una alternativa</option><option value="escribir">Escribiendo con sus palabras</option></select>
      {p.abierta && <small>Tú lees su respuesta y la calificas. El sistema no dice si está bien o mal.</small>}</label>
    {!p.abierta && <div className="e-opciones" role="radiogroup" aria-label={`Respuesta correcta de la pregunta ${n}`}><p>Opciones. Marca la correcta.</p>{p.opciones.map((o, i) => <div className="e-opcion" key={i}><input type="radio" aria-label={`La opción ${i + 1} es la correcta`} name={`correcta-${n}`} checked={i === p.correcta} onChange={() => poner({ correcta: i })} />
      <input aria-label={`Opción ${i + 1}`} maxLength={200} value={o} onChange={e => poner({ opciones: p.opciones.map((x, k) => k === i ? e.target.value : x) })} /></div>)}
      {p.opciones.length < 4 && <button type="button" className="enlace" onClick={() => poner({ opciones: [...p.opciones, ''] })}>Agregar otra opción</button>}</div>}
    <label className="campo">{p.abierta ? 'Frase de la lectura relacionada (opcional)' : 'Frase de la lectura que la responde'}<select value={conCita ? p.cita : ''} onChange={e => poner({ cita: e.target.value })}><option value="">{p.abierta ? 'Ninguna' : 'Elige la frase'}</option>
      {partes.map((parte, i) => <optgroup key={i} label={`Parte ${i + 1}`}>{parte.map((f, k) => <option key={k} value={f}>{corta(f)}</option>)}</optgroup>)}</select></label>
    <div className="dos"><label className="campo">Pista (opcional)<input maxLength={200} value={p.pista} onChange={e => poner({ pista: e.target.value })} /></label>
      {!p.abierta && <label className="campo">Sirve para<select value={p.uso} onChange={e => poner({ uso: e.target.value as Pregunta['uso'] })}>{USOS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>}</div>
    <button type="button" className="enlace" onClick={alQuitar}>Quitar pregunta {n}</button></fieldset>
}

interface Props { contenido: string; preguntas: Pregunta[]; vacia: Pregunta; alCambiar: (l: Pregunta[]) => void; alSugerir: () => void }
/* Cada pregunta queda unida a una frase del texto: de ahí salen las ayudas del agente. */
export function EditorPreguntas({ contenido, preguntas, vacia, alCambiar, alSugerir }: Props) {
  const partes = partesDe(contenido), evaluar = preguntas.filter(p => p.uso === 'evaluar').length
  return <section className="hoja form"><h2>Preguntas</h2><p>Las de evaluar son las que cuentan. Las de practicar son opcionales: el agente también arma las suyas con este texto. {preguntas.length > 0 && <b>Tienes {preguntas.length - evaluar} para practicar y {evaluar} para evaluar.</b>}</p>
    <div className="acc"><button type="button" className="btn" disabled={contenido.trim().length < 80} onClick={alSugerir}>Proponer preguntas de este texto</button><button type="button" className="btn" disabled={!partes.length || preguntas.length >= 30} onClick={() => alCambiar([...preguntas, vacia])}>Escribir una pregunta</button></div>
    {contenido.trim().length < 80 && <p className="leyenda">Primero escribe o carga la lectura.</p>}
    {preguntas.map((p, i) => <EditorPregunta key={i} numero={i + 1} pregunta={p} partes={partes} alCambiar={x => alCambiar(preguntas.map((y, k) => k === i ? x : y))} alQuitar={() => alCambiar(preguntas.filter((_, k) => k !== i))} />)}</section>
}
