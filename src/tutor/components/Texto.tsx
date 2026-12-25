import { resaltar, separar } from '../service/lecturaService'

export function Fraccion({ texto }: { texto: string }) {
  const [n, d] = texto.split('/')
  return <span className="t-fr" role="img" aria-label={`${n} sobre ${d}`}><b>{n}</b><b>{d}</b></span>
}
const FraccionConSigno = ({ texto, cola }: { texto: string; cola?: string }) => cola ? <span className="t-junto"><Fraccion texto={texto} />{cola}</span> : <Fraccion texto={texto} />

/* Texto con sus fracciones dibujadas, sin resaltar nada. */
export function Texto({ children }: { children: string | number }) {
  return <>{separar(String(children)).map((t, i) => t.tipo === 'fraccion' ? <FraccionConSigno key={i} {...t} /> : t.texto)}</>
}
/* Texto con ayuda de lectura: una oración por línea, con la acción, los números y la idea clave marcados. */
export function Lectura({ children }: { children: string }) {
  return <>{resaltar(children).map((frase, i) => <span className="t-frase" key={i}>{frase.map((t, j) => {
    if (t.tipo === 'fraccion') return <FraccionConSigno key={j} {...t} />
    if (t.tipo === 'accion') return <mark key={j}>{t.texto}</mark>
    return t.tipo === 'texto' ? t.texto : <b key={j} className={t.tipo === 'num' ? 't-cuenta' : 't-idea'}>{t.texto}</b>
  })}</span>)}</>
}
