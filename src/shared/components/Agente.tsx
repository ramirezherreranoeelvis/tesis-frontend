import type { ReactNode } from 'react'
import type { EstadoEtapa } from '../tipos'
import '../estilos/agente.css'

/* Las piezas que comparten los tutoriales de Matemática y de lectura. */
export const BUSCANDO = 'Déjame buscarlo en tus documentos…'
export type Tono = '' | 'bien' | 'ojo'
const BOCA: Record<Tono, string> = { bien: 'M34 50q9 11 18 0', ojo: 'M36 53h14', '': 'M36 51q7 5 14 0' }
export function Agente({ mensaje, tono, inerte = false }: { mensaje: string; tono: Tono; inerte?: boolean }) {
  return <div className="t-agente" inert={inerte}><svg viewBox="0 0 86 86" aria-hidden="true"><g className="t-cuerpo" key={mensaje}><rect x="13" y="8" width="60" height="22" rx="5" fill="#ffdc2e" /><rect x="13" y="30" width="60" height="32" rx="5" fill="#1e4296" /><rect x="13" y="62" width="28" height="16" rx="5" fill="#dc1f2b" /><rect x="45" y="62" width="28" height="16" rx="5" fill="#dc1f2b" />
    <circle cx="33" cy="41" r="4.5" fill="#fff" /><circle cx="53" cy="41" r="4.5" fill="#fff" /><path d={BOCA[tono]} stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" /></g></svg><div className={`t-globo ${tono && `t-${tono}`}`} role="status">{mensaje}</div></div>
}
export function Preguntar({ ejemplo, inerte = false, children, alPreguntar }: { ejemplo: string; inerte?: boolean; children?: ReactNode; alPreguntar: (t: string) => void }) {
  return <form className="t-pregunta" inert={inerte} onSubmit={e => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get('duda')).trim(); if (t) { alPreguntar(t); e.currentTarget.reset() } }}>
    <input name="duda" aria-label="Escribe tu duda" maxLength={140} autoComplete="off" placeholder={`Escribe tu duda, por ejemplo: ${ejemplo}`} /><button className="btn">Preguntar</button>{children}</form>
}
export function BarraEtapas({ nombres, etapa, etapas, inerte = false, libre = false, alElegir, alVolver }: { nombres: string[]; etapa: number; etapas: EstadoEtapa[]; inerte?: boolean; libre?: boolean; alElegir: (k: number) => void; alVolver: () => void }) {
  return <header className="t-etapas" inert={inerte}><button className="t-volver" onClick={alVolver}>{libre ? 'Volver' : 'Volver a la tarea'}</button>
    <ol>{nombres.map((n, i) => <li key={n}><button aria-current={i + 1 === etapa ? 'step' : undefined} onClick={() => alElegir(i + 1)}><i>{etapas[i] === 'hecho' ? '✓' : i + 1}</i><span>{n}{etapas[i] && <small>{etapas[i] === 'hecho' ? 'Hecho' : 'Saltado'}</small>}</span></button></li>)}</ol></header>
}
/* Lo que se puede hacer al terminar una de las tres primeras etapas. */
export function PieEtapa({ nombres, etapa, hecho, inerte = false, otro = 'Otro más', alOtro, alElegir }: { nombres: string[]; etapa: number; hecho: boolean; inerte?: boolean; otro?: string; alOtro?: () => void; alElegir: (k: number) => void }) {
  if (etapa === 4) return null
  return <div className="t-pie-etapa" inert={inerte}>{alOtro && <button className="btn" onClick={alOtro}>{otro}</button>}
    <button className={`btn ${hecho ? 'pri' : ''}`} onClick={() => alElegir(etapa + 1)}>{`${hecho ? 'Siguiente' : 'Saltar a'}: ${nombres[etapa].toLowerCase()}`}</button></div>
}
