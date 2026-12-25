import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { REGLAS } from '../service/explicacionService'
import type { ClaveRegla } from '../service/tutorTipos'
import { Texto } from './Texto'

/* Una idea que sirve siempre, en un comentario que sale de su etiqueta. */
export function Comentario({ regla, alCerrar }: { regla: ClaveRegla; alCerrar: () => void }) {
  const caja = useRef<HTMLDivElement>(null), r = REGLAS[regla]
  useLayoutEffect(() => {
    let cuadro = 0
    const seguir = () => {
      const c = caja.current, e = document.querySelector(`[data-regla="${regla}"]`)?.getBoundingClientRect()
      if (c && e) {
        const h = c.offsetHeight, abajo = e.bottom + 14 + h <= innerHeight - 8, x = Math.max(12, Math.min(e.left, innerWidth - c.offsetWidth - 12))
        c.classList.toggle('t-sobre', !abajo)
        Object.assign(c.style, { left: `${x}px`, top: `${Math.max(8, abajo ? e.bottom + 14 : e.top - 14 - h)}px` })
        c.style.setProperty('--pico', `${Math.max(24, Math.min(e.left + 44 - x, c.offsetWidth - 24))}px`)
      }
      cuadro = requestAnimationFrame(seguir)
    }
    seguir(); caja.current?.querySelector('button')?.focus({ preventScroll: true })
    return () => cancelAnimationFrame(cuadro)
  }, [regla])
  return createPortal(<div className="t-tutor"><div ref={caja} className="t-comentario" role="dialog" aria-label="Regla que sirve siempre"><strong>{r.regla}</strong><p>{r.cuando}</p><ul>{r.ejemplos.map(x => <li key={x}><Texto>{x}</Texto></li>)}</ul>
    <p className="t-cuidado"><b>Ojo:</b> {r.ojo}</p><button className="btn pri" onClick={alCerrar}>Entendido</button></div></div>, document.body)
}
