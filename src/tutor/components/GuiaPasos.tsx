import { useEffect, useState } from 'react'
import { piezasDe } from '../service/guiaService'
import { REGLAS } from '../service/explicacionService'
import type { ClaveRegla, Cuenta, Formula, Guia } from '../service/tutorTipos'
import { Comentario } from './Comentario'
import { FormulaCompleta, FormulaCorta, MismaCosa } from './CuadroFormula'
import { Dibujo } from './Dibujo'
import { Foco } from './Foco'
import { Pizarra } from './Pizarra'
import { Lectura } from './Texto'

/* Qué parte de la guía está abierta: un paso, la nube de un número, o nada. */
export interface EnFoco { paso: number | null; nube: string | null }

function ContenidoPaso({ cuentas, primero, formula, regla, alAbrirRegla }: { cuentas: Cuenta[]; primero: boolean; formula: Formula; regla: ClaveRegla | null; alAbrirRegla: (r: ClaveRegla) => void }) {
  const reglas = [...new Set(cuentas.flatMap(c => c.regla ?? []))]
  return <>{cuentas.length > 1 ? <><p className="t-a-la-vez">Puedo hacer estos dos <strong>a la vez</strong>, porque ninguno necesita al otro.</p>
    <div className="t-pares">{cuentas.map((c, i) => <div key={c.foco}><strong><span className="t-letra">{'AB'[i]}</span>{c.lugar}</strong><Lectura>{c.texto}</Lectura></div>)}</div></>
    : <><p className="t-texto"><Lectura>{cuentas[0].texto}</Lectura></p>{cuentas[0].misma && <MismaCosa n={cuentas[0].misma} />}</>}
    {reglas.map(r => <button type="button" key={r} className="t-etiqueta" data-regla={r} aria-expanded={r === regla} onClick={() => alAbrirRegla(r)}><b>Sirve siempre</b>{REGLAS[r].nombre}</button>)}
    {primero && <FormulaCompleta formula={formula} />}
    {cuentas.flatMap(c => c.recuerda ? [<FormulaCorta key={c.foco} titulo={c.recuerda === 'despeje' ? 'Todo lo que hice, en una fórmula' : 'Aquí uso la fórmula'} lineas={formula[c.recuerda]} />] : [])}</>
}

interface Props { guia: Guia; foco: EnFoco; alEnfocar: (f: EnFoco) => void; alSalir: (completa: boolean) => void; alMirar: (que: string) => void }
export function GuiaPasos({ guia, foco: { paso, nube }, alEnfocar, alSalir, alMirar }: Props) {
  const [regla, setRegla] = useState<ClaveRegla | null>(null), pieza = nube === null ? undefined : piezasDe(guia).find(p => p.id === nube)
  const cuentas = paso === null ? [] : guia.pasos[paso], total = guia.pasos.length, activo = paso !== null || nube !== null
  const irA = (k: number) => { setRegla(null); alEnfocar({ paso: k, nube: null }) }
  const cerrarRegla = () => { document.querySelector<HTMLElement>(`[data-regla="${regla}"]`)?.focus({ preventScroll: true }); setRegla(null) }
  const cerrarNube = () => { document.querySelector<HTMLElement>(`[data-pieza="${nube}"]`)?.focus({ preventScroll: true }); alEnfocar({ paso, nube: null }) }
  const abrirRegla = (r: ClaveRegla) => { if (r === regla) return cerrarRegla(); setRegla(r); alMirar(`Abrió la regla general: ${REGLAS[r].nombre}`) }
  const abrirNube = (id: string) => { setRegla(null); alEnfocar({ paso, nube: id }); alMirar(`Abrió la nube del número ${piezasDe(guia).find(p => p.id === id)?.valor}`) }

  useEffect(() => {
    if (!activo) return
    const escapar = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; if (regla) cerrarRegla(); else if (nube !== null) cerrarNube(); else alSalir(false) }
    addEventListener('keydown', escapar)
    return () => removeEventListener('keydown', escapar)
  })

  return <><h2>Paso a paso</h2><Pizarra guia={guia} paso={paso} abierta={nube} alTocar={abrirNube} />
    <div className="t-pasos-nav" inert={activo}><button className="btn" onClick={() => irA(0)}>Ver los pasos otra vez</button><span>Toca un número para ver cómo se obtuvo.</span></div>
    {pieza ? <Foco nube letras={false} doble={false} nombre="Cómo se obtuvo este número" selectores={[pieza.id, ...pieza.de].map(id => `[data-pieza="${id}"]`)}>
      <h2>¿De dónde sale el {pieza.valor}?</h2><p><Lectura>{pieza.texto}</Lectura></p>{pieza.dibujo && <div className="t-visual"><Dibujo {...pieza.dibujo} /></div>}<div className="t-acciones"><button className="btn pri" onClick={cerrarNube}>Entendido</button></div></Foco>
      : paso !== null && <Foco nube={false} letras={cuentas.length > 1} doble={cuentas.length > 1 || !paso} nombre="Guía paso a paso" selectores={cuentas.map(c => `[data-foco="${c.foco}"]`)}>
        <div className="t-av-cab">Paso {paso + 1} de {total}{paso ? '' : ': identifico'}<span className="t-puntos">{guia.pasos.map((_, i) => <i key={i} className={i <= paso ? 't-ya' : ''} />)}</span></div>
        <ContenidoPaso cuentas={cuentas} primero={!paso} formula={guia.formula} regla={regla} alAbrirRegla={abrirRegla} />
        <div className="t-acciones"><button className="btn" disabled={!paso} onClick={() => irA(paso - 1)}>Anterior</button><button className="btn pri" onClick={() => paso + 1 < total ? irA(paso + 1) : alSalir(true)}>{paso + 1 < total ? 'Siguiente' : 'Ahora me toca a mí'}</button><button className="btn" onClick={() => alSalir(false)}>Salir</button></div></Foco>}
    {regla && paso !== null && !pieza && <Comentario regla={regla} alCerrar={cerrarRegla} />}</>
}
