import type { CSSProperties, ReactElement } from 'react'
import { color, deColor } from '../service/coloresService'
import type { Datos, Fraccion as F, Vista } from '../service/tutorTipos'
import { Fraccion } from './Texto'

/* Las formas de dibujar una misma idea. */
const orden = (i: number) => ({ '--i': i }) as CSSProperties
const veces = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))

export function Tira({ n, d, total = 0 }: F & { total?: number }) {
  return <div className="t-tira" style={deColor(d)}>{veces(d, i => <div key={i}>{i < n && <span className="t-relleno" style={orden(i)} />}{total > 0 && <span className="t-num">{total / d}</span>}</div>)}</div>
}
const Barras = ({ items, total }: Datos) => <>{items.map(({ n, d }, i) => <div className="t-fila-barra" key={i}><Fraccion texto={`${n}/${d}`} /><Tira n={n} d={d} total={total} /></div>)}</>

const Circulos = ({ items }: Datos) => <div className="t-circulos">{items.map(({ n, d }, k) => {
  const p = (i: number) => { const a = i / d * 2 * Math.PI - Math.PI / 2; return `${100 + 90 * Math.cos(a)} ${100 + 90 * Math.sin(a)}` }
  return <figure key={k}><svg viewBox="0 0 200 200" aria-hidden="true">{veces(d, i => <g key={i}><path d={`M100 100L${p(i)}A90 90 0 0 1 ${p(i + 1)}Z`} fill="#fff" stroke="#14213f" strokeWidth="3" />
    {i < n && <path className="t-sector" style={orden(i)} d={`M100 100L${p(i)}A90 90 0 0 1 ${p(i + 1)}Z`} fill={color(d)} stroke="#14213f" strokeWidth="3" />}</g>)}</svg><Fraccion texto={`${n}/${d}`} /></figure>
})}</div>

const Rectas = ({ items, total }: Datos) => <>{items.map(({ n, d }, k) => {
  const x = (i: number) => 30 + i / d * 360, rotulo = (i: number) => total ? total / d * i : i === 0 ? '0' : i === d ? '1' : i === n ? `${n}/${d}` : ''
  return <svg className="t-recta" key={k} viewBox="0 0 420 118" role="img" aria-label={`Recta con ${n} saltos de ${d}`}>
    {veces(n, i => <path key={i} className="t-salto" pathLength="1" style={orden(i)} stroke={color(d)} d={`M${x(i)} 72Q${(x(i) + x(i + 1)) / 2} ${72 - Math.min(100, 360 / d)} ${x(i + 1)} 72`} />)}
    <path d="M20 74H400" stroke="#14213f" strokeWidth="4" strokeLinecap="round" />{veces(d + 1, i => <g key={i}><path d={`M${x(i)} 64V84`} stroke="#14213f" strokeWidth="3" /><text x={x(i)} y="107">{rotulo(i)}</text></g>)}
    <circle cx={x(n)} cy="74" r="8" fill={color(d)} stroke="#fff" strokeWidth="2" /></svg>
})}</>

const Grupos = ({ items: [{ n, d }], total }: Datos) => <div className="t-grupos" style={deColor(d)}>{veces(d, g => <div key={g} className={`t-grupo ${g < n ? 't-toma' : ''}`}>{veces(total / d, i => <span key={i} className="t-ficha" style={orden(g * total / d + i)} />)}</div>)}</div>

function Balanza({ a, b, c }: Datos) {
  const fichas = (x: number, y: number, n: number) => veces(n, i => <circle key={i} className="t-sector" style={orden(i % 6)} cx={x + i % 10 * 15} cy={y - Math.floor(i / 10) * 15} r="6" fill="#4f5d7a" />)
  return <svg className="t-balanza" viewBox="0 0 420 200" role="img" aria-label={`Balanza: ${a} cajas x y ${b} fichas pesan lo mismo que ${c} fichas`}>
    {veces(a, i => <g key={i}><rect x={28 + i * 39} y="96" width="35" height="35" rx="6" fill="#1e4296" /><text x={45.5 + i * 39} y="120">x</text></g>)}{fichas(36, 84, b)}{fichas(242, 124, c)}
    <path d="M18 135H192M228 135H402" stroke="#14213f" strokeWidth="7" strokeLinecap="round" /><path d="M105 137V152H315V137M210 152V186M165 188H255" stroke="#14213f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
}
const Modelo = ({ a, b, c, x }: Datos) => <div role="img" aria-label={`${a} partes x y ${b} miden lo mismo que ${c}`}><div className="t-tira t-arriba">{veces(a, i => <div key={i} className="t-caja-x" style={{ flex: x }}>x</div>)}<div className="t-fijo" style={{ flex: b }}>{b}</div></div><div className="t-tira"><div className="t-fijo">{c}</div></div></div>

const PIEZAS: Record<Vista, (d: Datos) => ReactElement> = { barra: Barras, circulo: Circulos, recta: Rectas, grupos: Grupos, balanza: Balanza, modelo: Modelo }
export function Dibujo({ vista, datos }: { vista: Vista; datos: Datos }) {
  const Pieza = PIEZAS[vista]
  return <Pieza {...datos} />
}
