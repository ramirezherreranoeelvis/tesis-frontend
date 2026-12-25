import { useEffect, useRef, type ReactNode } from 'react'
import type { Envio } from '../tipos'
import { Formulario } from './Formulario'

export function Ventana({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  const caja = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = caja.current; if (d && !d.open) d.showModal(); return () => d?.close() }, [])
  return <dialog className="ventana" ref={caja} aria-label={titulo} onCancel={e => { e.preventDefault(); alCerrar() }}><h2>{titulo}</h2>{children}</dialog>
}
/* Ventana para leer: solo tiene el botón de cerrar. */
export function VentanaLectura({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  return <Ventana titulo={titulo} alCerrar={alCerrar}><div className="v-cuerpo">{children}</div><div className="acc"><button className="btn pri" type="button" onClick={alCerrar}>Cerrar</button></div></Ventana>
}
/* Ventana que pregunta algo. Se cierra sola cuando todo sale bien. */
export function VentanaForm({ titulo, boton, alAceptar, alCerrar, children }: { titulo: string; boton: string; alAceptar: Envio; alCerrar: () => void; children?: ReactNode }) {
  return <Ventana titulo={titulo} alCerrar={alCerrar}><Formulario boton={boton} alCancelar={alCerrar}
    alEnviar={async d => { const error = await alAceptar(d); if (!error) alCerrar(); return error }}><div className="v-cuerpo">{children}</div></Formulario></Ventana>
}
