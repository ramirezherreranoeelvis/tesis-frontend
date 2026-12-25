import type { CSSProperties, ReactNode } from 'react'
import type { Formula, LineaDeFormula } from '../service/tutorTipos'
import { Lectura, Texto } from './Texto'

/* Tres filas alineadas: la fórmula, el problema tal como aparece y la adaptación con sus números. */
function Linea({ fichas, junto }: LineaDeFormula) {
  const conNumeros = fichas.some(f => f.numero !== undefined)
  const fila = (nombre: string, celdas: ReactNode) => <><span className="t-nom">{nombre}</span>{celdas}</>
  return <div className={`t-linea-f ${conNumeros ? 't-con' : ''}`} style={{ '--n': fichas.length } as CSSProperties}>
    {fila('Fórmula', fichas.map((f, i) => /\p{L}/u.test(f.letra) && f.letra !== 'de' && f.letra !== 'es mayor que' ? <b key={i}><Texto>{f.letra}</Texto></b> : <span key={i} className="t-op">{f.letra}</span>))}
    {junto && fila('Mi problema', junto.map(([t, n], i) => <span key={i} className={n > 1 ? 't-llave' : 't-op'} style={{ gridColumn: `span ${n}` }}>{t}</span>))}
    {conNumeros && fila('Adaptación', fichas.map((f, i) => f.numero !== undefined ? <b key={i} className="t-mio"><Texto>{f.numero}</Texto></b> : <span key={i} className="t-op">{f.letra}</span>))}</div>
}
const Claves = ({ claves }: Pick<Formula, 'claves'>) => <ul>{claves.map(([k, v]) => <li key={k}><b>{k}</b>{v}</li>)}</ul>

export function FormulaCompleta({ formula: f }: { formula: Formula }) {
  return <><div className="t-formula"><strong>Voy a usar esta fórmula</strong>{f.lineas.map((l, i) => <Linea key={i} {...l} />)}<Claves claves={f.claves} /></div><p className="t-texto"><Lectura>{f.porque}</Lectura></p></>
}
export function FormulaCorta({ titulo, lineas }: { titulo: string; lineas: LineaDeFormula[] }) {
  return <div className="t-formula t-corta"><strong>{titulo}</strong>{lineas.map((l, i) => <Linea key={i} {...l} />)}</div>
}
/* Solo las letras: el alumno pone sus propios números. */
export function FormulaALaVista({ formula: f }: { formula: Formula }) {
  const letras = [...f.lineas, ...f.despeje].map(l => l.fichas.map(({ letra }) => ({ letra })))
  return <><h2>Tu fórmula</h2><div className="t-formula">{letras.map((fichas, i) => <Linea key={i} fichas={fichas} />)}<Claves claves={f.claves} /></div><p className="t-explica">Reemplaza cada letra por el número de tu ejercicio.</p></>
}
export function MismaCosa({ n }: { n: number }) {
  return <div className="t-misma"><b>{n}x</b><span>es lo mismo que</span><b>{n} × x</b></div>
}
