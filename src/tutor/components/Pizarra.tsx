import type { Celda, Cuenta, Guia, Parte, Pieza } from '../service/tutorTipos'
import { Tira } from './Dibujo'

interface PropsParte { abierta: string | null; alTocar: (id: string) => void }
function BotonPieza({ pieza: p, abierta, alTocar }: PropsParte & { pieza: Pieza }) {
  return <button type="button" className={`t-pieza ${p.id === abierta ? 't-abierta' : ''}`} data-pieza={p.id} aria-label={`${p.valor}. Ver cómo se obtuvo`} onClick={() => alTocar(p.id)}>{p.valor}</button>
}
/* visible cambia la clave del dibujo: así se anima otra vez cuando llega su paso. */
function DibujarParte({ parte, visible, ...r }: PropsParte & { parte: Parte; visible: boolean }) {
  if (typeof parte === 'string') return <span>{parte}</span>
  if ('tira' in parte) return <div className="t-visual"><Tira key={String(visible)} {...parte.tira} /></div>
  if ('arriba' in parte) return <span className="t-fr-g"><BotonPieza pieza={parte.arriba} {...r} /><BotonPieza pieza={parte.abajo} {...r} /></span>
  return <BotonPieza pieza={parte} {...r} />
}
/* Si hay un paso abierto, tapa lo que todavía no toca. paso nulo: se ve todo. */
export function Pizarra({ guia, paso, ...r }: PropsParte & { guia: Guia; paso: number | null }) {
  const vistas = new Set((paso === null ? guia.pasos : guia.pasos.slice(0, paso + 1)).flat().map((c: Cuenta) => c.foco))
  return <div className="t-pizarra">{guia.filas.map(f => {
    const toda = paso === null || vistas.has(f.id), ve = (c: Celda) => toda || vistas.has(c.id), alguna = f.celdas.some(c => typeof c !== 'string' && ve(c))
    return <div key={f.id} data-foco={f.id} className={`t-fila-g ${f.ancha ? 't-ancha' : f.celdas.includes('=') ? 't-igual' : ''}`}>{f.celdas.map((c, i) => typeof c === 'string'
      ? <span key={i} className={alguna ? '' : 't-tapado'}>{c}</span>
      : <div key={c.id} data-foco={c.id} className={`t-celda ${ve(c) ? '' : 't-tapado'}`}>{c.partes.map((p, j) => <DibujarParte key={j} parte={p} visible={ve(c)} {...r} />)}</div>)}</div>
  })}</div>
}
