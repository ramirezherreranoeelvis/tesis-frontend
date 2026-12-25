import { useEffect, useRef, type ReactNode } from 'react'
import { datosDe } from '@/shared/lib/lecturas'
import type { Ayuda, TextoFuente } from '../service/lecturaTipos'

/* Marca las fechas, los números y los nombres. No cambia ninguna palabra. */
function FraseConDatos({ children }: { children: string }) {
  const trozos: ReactNode[] = []
  let desde = 0
  for (const d of datosDe(children)) { trozos.push(children.slice(desde, d.desde), <b key={d.desde} className={d.tipo === 'nombre' ? 'l-nombre' : 'l-dato'}>{d.texto}</b>); desde = d.desde + d.texto.length }
  return <>{trozos}{children.slice(desde)}</>
}
export function Fuente({ texto: t }: { texto: TextoFuente }) {
  return t.fuente ? <p className="l-fuente">Fuente: {t.fuente}</p> : null
}

interface PropsLeer { texto: TextoFuente; partes: string[][]; actual: number; terminada: boolean; alIr: (parte: number) => void; alTerminar: () => void }
/* Una parte a la vez: las demás se ven apagadas para que la vista no se pierda. */
export function LeerPorPartes({ texto, partes, actual, terminada, alIr, alTerminar }: PropsLeer) {
  const caja = useRef<HTMLLIElement>(null), primera = useRef(true)
  useEffect(() => { if (primera.current) { primera.current = false; return } caja.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); caja.current?.focus({ preventScroll: true }) }, [actual])
  return <section className="t-zona l-leer" aria-label={`Lectura: ${texto.titulo}`}><h2>{texto.titulo}</h2>
    <ol>{partes.map((p, i) => i + 1 === actual
      ? <li key={i} ref={caja} tabIndex={-1} className="l-parte l-actual" aria-current="step"><small>Parte {i + 1} de {partes.length}</small><p>{p.map((f, k) => <span className="l-frase" key={k}><FraseConDatos>{f}</FraseConDatos> </span>)}</p>
        <div className="t-acciones">{i > 0 && <button className="btn" onClick={() => alIr(i)}>Anterior</button>}
          {i + 1 < partes.length ? <button className="btn pri" onClick={() => alIr(i + 2)}>Siguiente parte</button> : <button className="btn pri" disabled={terminada} onClick={alTerminar}>{terminada ? 'Ya la leíste' : 'Terminé de leer'}</button>}</div></li>
      : <li key={i}><button className="l-parte" onClick={() => alIr(i + 1)}><small>Parte {i + 1}</small><span>{p.join(' ')}</span></button></li>)}</ol><Fuente texto={texto} /></section>
}

/* La lectura completa al lado de la pregunta. Marca la parte o la frase que señaló el agente y la pone a la vista. */
export function PanelLectura({ texto, partes, ayuda }: { texto: TextoFuente; partes: string[][]; ayuda: Ayuda | null }) {
  const caja = useRef<HTMLDivElement>(null), parte = ayuda?.tipo === 'parte' || ayuda?.tipo === 'cita' ? ayuda.parte : 0, cita = ayuda?.tipo === 'cita' ? ayuda.frase : ''
  useEffect(() => { const c = caja.current, m = c?.querySelector<HTMLElement>('mark') ?? c?.querySelector<HTMLElement>('.l-senalada'); if (c && m) c.scrollTo({ top: m.offsetTop - c.clientHeight / 3, behavior: 'smooth' }) }, [parte, cita])
  return <section className="t-zona l-panel" aria-label={`Lectura: ${texto.titulo}`}><h2>{texto.titulo}</h2><div className="l-desliza" ref={caja} tabIndex={0} role="group" aria-label="Texto de la lectura">
    {partes.map((p, i) => <p key={i} className={parte === i + 1 && !cita ? 'l-senalada' : ''}><small>Parte {i + 1}</small>{p.map((f, k) => <span key={k}>{cita && (cita.includes(f) || f.includes(cita)) ? <mark>{f}</mark> : f} </span>)}</p>)}<Fuente texto={texto} /></div></section>
}
