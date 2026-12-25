import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { altoMaximo, cuantoBajar, trazar, ubicar, type Medida, type Rect } from '../service/geometriaService'

const rect = (e: Element): Rect => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }

/* Oscurece todo menos lo que importa, y pone el mensaje al lado. Mientras está abierto sigue a la cuenta,
   aunque la página se mueva o cambie de tamaño. selectores: qué partes de la pizarra se iluminan; la primera es la principal. */
interface Props { selectores: string[]; nube: boolean; letras: boolean; doble: boolean; nombre: string; children: ReactNode }
export function Foco({ selectores, nube, letras, doble, nombre, children }: Props) {
  const aviso = useRef<HTMLDivElement>(null), clave = selectores.join()
  const [m, setM] = useState<(Medida & { clave: string; quieto: boolean }) | null>(null)

  useLayoutEffect(() => {
    let cuadro = 0, antes = ''
    const medir = (): Medida | null => {
      const a = aviso.current, iluminados = clave.split(',').map(s => document.querySelector(`.t-pizarra ${s}`)).filter(e => e !== null).map(rect)
      if (!a || !iluminados.length) return null
      const maximo = altoMaximo(iluminados, innerHeight), largo = !nube && a.scrollHeight > maximo
      a.style.maxHeight = largo ? `${maximo}px` : ''; a.style.overflowY = largo ? 'auto' : ''
      return { iluminados, aviso: { w: a.offsetWidth, h: a.offsetHeight }, ancho: innerWidth, alto: innerHeight }
    }
    const seguir = () => {
      const medida = medir(), huella = JSON.stringify(medida)
      if (medida && huella !== antes) { antes = huella; setM(x => ({ ...medida, clave, quieto: x?.clave === clave })) }
      cuadro = requestAnimationFrame(seguir)
    }
    const primera = medir()
    if (primera) scrollBy(0, cuantoBajar(primera))
    seguir()
    return () => cancelAnimationFrame(cuadro)
  }, [clave, nube])
  useEffect(() => { aviso.current?.querySelector<HTMLElement>('.pri')?.focus({ preventScroll: true }) }, [clave])

  const borde = nube ? 5 : 8, sitio = m && ubicar(m, nube), trazos = m && sitio && nube ? trazar(m, sitio.top) : null
  const marcos = (clase: string) => m?.iluminados.map((r, i) => <rect key={i} className={clase} rx="14" fill={clase === 't-hoyo' ? '#000' : undefined} style={{ x: r.x - borde, y: r.y - borde, width: r.w + 2 * borde, height: r.h + 2 * borde }} />)
  return createPortal(<div className="t-tutor">
    <svg className={`t-foco ${m?.quieto ? 't-quieto' : ''}`} aria-hidden="true"><defs><mask id="t-huecos" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff" />{marcos('t-hoyo')}</mask></defs>
      <rect width="100%" height="100%" fill="#071130" opacity=".8" mask="url(#t-huecos)" />{marcos('t-aro')}
      {trazos?.lineas.map((d, i) => <path key={i} className="t-origen" d={d} />)}{trazos?.burbujas.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.radio} fill="#fff" />)}</svg>
    {!nube && m?.iluminados.map((r, i) => <div key={i} className="t-senal" aria-hidden="true" style={{ left: r.x + r.w / 2, top: r.y - 60 }}><svg viewBox="0 0 44 56"><path d="M22 54L5 34H14V4H30V34H39Z" fill="#ffdc2e" stroke="#14213f" strokeWidth="2.5" strokeLinejoin="round" />
      {letras && <text x="22" y="26" textAnchor="middle" fontSize="17" fontWeight="700" fill="#14213f">{'AB'[i]}</text>}</svg></div>)}
    <div ref={aviso} role="dialog" aria-label={nombre} className={`t-aviso ${nube ? 't-nube' : doble ? 't-doble' : ''}`} style={sitio ?? { visibility: 'hidden' }}>{children}</div></div>, document.body)
}
