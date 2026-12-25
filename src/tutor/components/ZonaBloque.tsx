import { useState } from 'react'
import { TIPOS_RECURSO } from '@/shared/constantes'
import type { Ejercicio } from '@/shared/tipos'
import { NOMBRE_VISTA } from '../service/explicacionService'
import type { Bloque, Recurso } from '../service/tutorTipos'
import { FormulaALaVista, FormulaCorta } from './CuadroFormula'
import { Dibujo } from './Dibujo'
import { Lectura, Texto } from './Texto'

function DibujoExplicado({ bloque: b, alGuia }: { bloque: Extract<Bloque, { tipo: 'dibujo' }>; alGuia: () => void }) {
  const [vez, setVez] = useState(0)
  return <><h2>{NOMBRE_VISTA[b.vista]}</h2><Dibujo key={vez} vista={b.vista} datos={b.datos} /><FormulaCorta titulo="Fórmula que uso" lineas={b.formula.lineas} /><p className="t-explica"><Lectura>{b.explicacion}</Lectura></p>
    <div className="t-pasos-nav"><button className="btn pri" onClick={alGuia}>Ver paso a paso</button><button className="btn" onClick={() => setVez(vez + 1)}>Ver de nuevo</button></div></>
}
/* El docente escribe 3/4 y el alumno la ve dibujada. */
const conFracciones = (t: string) => t.replace(/(?<![\d/[])(\d{1,2})\/(\d{1,2})(?![\d/\]])/g, '[[$1/$2]]')
/* Se abre solo si el alumno quiere, para no llenar la pantalla de texto. */
function RecursoDelDocente({ recurso: r }: { recurso: Recurso }) {
  return <details className="t-recurso"><summary><b>{r.titulo}</b><span>{TIPOS_RECURSO[r.tipo]} de tu docente</span></summary><p className="saltos"><Texto>{conFracciones(r.contenido)}</Texto></p></details>
}
function Resultado({ lista, repasar, libre, alVolver, alRepetir }: { lista: Ejercicio[]; repasar: Recurso[]; libre: boolean; alVolver: () => void; alRepetir: () => void }) {
  return <><h2>Resolviste bien {lista.filter(x => x.ok).length} de {lista.length}</h2><ol className="t-resumen">{lista.map((x, i) => <li key={i}><span>{x.texto}</span><b className={x.ok ? 'si' : 'no'}>{x.ok ? x.intentos > 1 ? 'Bien, al segundo intento' : 'Bien' : 'Por repasar'}</b></li>)}</ol>
    {repasar.length > 0 && <><h2 className="t-repasa">Para repasar</h2>{repasar.map(r => <RecursoDelDocente key={r.id} recurso={r} />)}</>}
    <p className="t-explica">{libre ? 'Es práctica: no lleva nota y no se guarda.' : 'Tu docente puede ver este resultado.'}</p><div className="t-acciones"><button className="btn pri" onClick={alVolver}>{libre ? 'Volver' : 'Volver a la tarea'}</button><button className="btn" onClick={alRepetir}>Resolver otros ejercicios</button></div></>
}
interface Props { bloque: Exclude<Bloque, { tipo: 'guia' | 'practica' }>; inerte: boolean; alGuia: () => void; alVolver: () => void; alRepetir: () => void }
export function ZonaBloque({ bloque: b, inerte, alGuia, alVolver, alRepetir }: Props) {
  return <section className={`t-zona ${b.tipo === 'pista' ? 't-pista' : ''}`} inert={inerte}>
    {b.tipo === 'pista' && <><h2>Pista</h2><p><Lectura>{b.texto}</Lectura></p></>}{b.tipo === 'formula' && <FormulaALaVista formula={b.formula} />}
    {b.tipo === 'dibujo' && <DibujoExplicado bloque={b} alGuia={alGuia} />}{b.tipo === 'recurso' && <RecursoDelDocente recurso={b.recurso} />}{b.tipo === 'documento' && <><h2>Preguntaste: {b.duda}</h2>{b.explicacion && <p>{b.explicacion}</p>}{b.frases.map(f => <blockquote key={f.frase}><p>«{f.frase}»</p><small>{f.origen}</small></blockquote>)}</>}{b.tipo === 'fin' && <Resultado lista={b.lista} repasar={b.repasar} libre={b.libre} alVolver={alVolver} alRepetir={alRepetir} />}</section>
}
