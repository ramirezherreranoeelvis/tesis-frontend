import { useRef, useState, type KeyboardEvent } from 'react'
import { deColor } from '../service/coloresService'
import type { Practica, Respuesta } from '../service/tutorTipos'
import { Texto } from './Texto'

interface PropsEntrada { bloqueado: boolean; alCambiar: (r: Respuesta | null) => void; alAceptar: () => void }

function Pintar({ partes, bloqueado, alCambiar }: PropsEntrada & { partes: number }) {
  const [pintadas, setPintadas] = useState<number[]>([])
  const tocar = (i: number) => { const n = pintadas.includes(i) ? pintadas.filter(x => x !== i) : [...pintadas, i]; setPintadas(n); alCambiar(n.length || null) }
  return <div className="t-tira t-pintable" style={deColor(partes)}>{Array.from({ length: partes }, (_, i) => <button type="button" key={i} aria-pressed={pintadas.includes(i)} aria-label={`Parte ${i + 1}`} disabled={bloqueado} onClick={() => tocar(i)}>{pintadas.includes(i) && <span className="t-relleno" />}</button>)}</div>
}
function Elegir({ opciones, bloqueado, alCambiar }: PropsEntrada & { opciones: string[] }) {
  const [elegida, setElegida] = useState(-1)
  return <div className="t-opciones">{opciones.map((o, i) => <button type="button" key={o} className={`t-opcion ${o.startsWith('[[') ? '' : 't-lado'}`} aria-pressed={i === elegida} disabled={bloqueado} onClick={() => { setElegida(i); alCambiar(i) }}><Texto>{o}</Texto></button>)}</div>
}
const soloNumeros = (t: string) => t.replace(/\D/g, '')
const conEnter = (hacer: () => void) => (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); hacer() } }

function Escribir({ antes, despues, bloqueado, alCambiar, alAceptar }: PropsEntrada & { antes: string; despues: string }) {
  const [texto, setTexto] = useState('')
  return <div className="t-escribe">{antes && <span className="t-grande">{antes}</span>}<input inputMode="numeric" maxLength={4} autoComplete="off" aria-label={`Tu respuesta${despues && ` en ${despues}`}`} value={texto} disabled={bloqueado}
    onChange={e => { const t = soloNumeros(e.target.value); setTexto(t); alCambiar(t === '' ? null : Number(t)) }} onKeyDown={conEnter(alAceptar)} />{despues && <span>{despues}</span>}</div>
}
function EscribirFraccion({ bloqueado, alCambiar, alAceptar }: PropsEntrada) {
  const [n, setN] = useState(''), [d, setD] = useState(''), abajo = useRef<HTMLInputElement>(null)
  const avisar = (x: string, y: string) => alCambiar(Number(x) && Number(y) ? { n: Number(x), d: Number(y) } : null)
  const comun = { inputMode: 'numeric' as const, maxLength: 3, autoComplete: 'off', disabled: bloqueado }
  return <div className="t-escribe"><span className="t-fr-in"><input {...comun} aria-label="Número de arriba" value={n} onChange={e => { const t = soloNumeros(e.target.value); setN(t); avisar(t, d) }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); abajo.current?.focus() } }} /><hr />
    <input {...comun} ref={abajo} aria-label="Número de abajo" value={d} onChange={e => { const t = soloNumeros(e.target.value); setD(t); avisar(n, t) }} onKeyDown={conEnter(alAceptar)} /></span></div>
}

interface Props { practica: Practica; resuelto: boolean; inerte: boolean; alResponder: (r: Respuesta) => void; alSiguiente: () => void }
export function Ejercicio({ practica: p, resuelto, inerte, alResponder, alSiguiente }: Props) {
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null)
  const comprobar = () => { if (respuesta !== null && !resuelto) alResponder(respuesta) }
  const comun = { bloqueado: resuelto, alCambiar: setRespuesta, alAceptar: comprobar }, { entrada } = p
  return <section className={`t-zona t-ejercicio ${resuelto ? 't-resuelto' : ''}`} aria-label="Ejercicio" inert={inerte}><p className="t-enunciado"><Texto>{p.enunciado}</Texto>{p.problema && <> <span className="t-grande">{p.problema}</span></>}</p>
    {entrada.tipo === 'pintar' && <Pintar {...comun} partes={entrada.partes} />}{entrada.tipo === 'elegir' && <Elegir {...comun} opciones={entrada.opciones} />}
    {entrada.tipo === 'escribir' && <Escribir {...comun} antes={entrada.antes} despues={entrada.despues} />}{entrada.tipo === 'fraccion' && <EscribirFraccion {...comun} />}
    <div className="t-acciones"><button className="btn pri" disabled={!resuelto && respuesta === null} onClick={resuelto ? alSiguiente : comprobar}>{resuelto ? 'Siguiente' : 'Comprobar'}</button></div></section>
}
