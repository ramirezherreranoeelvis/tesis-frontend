import { useState, type FormEvent, type ReactNode } from 'react'
import type { Envio } from '../tipos'

interface Props { alEnviar: Envio; boton: string; className?: string; alCancelar?: () => void; children?: ReactNode; pie?: ReactNode; segundo?: { nombre: string; texto: string } }

/* Entrega lo escrito a la página. Si vuelve un mensaje, lo muestra y no borra nada.
   segundo es otro botón que también envía: la página sabe cuál se usó porque su nombre llega en los datos. */
export function Formulario({ alEnviar, boton, className = 'form', alCancelar, children, pie, segundo }: Props) {
  const [error, setError] = useState(''), [enviando, setEnviando] = useState(false)
  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (enviando) return
    setEnviando(true); setError('')
    const mensaje = await alEnviar(new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter))
    setEnviando(false); setError(mensaje)
  }
  return <form className={className} onSubmit={enviar}>{children}<p className="error" role="alert">{error}</p>
    <div className="acc"><button className="btn pri" disabled={enviando}>{enviando ? 'Un momento…' : boton}</button>
      {segundo && <button className="btn" name={segundo.nombre} value="1" disabled={enviando} formNoValidate>{segundo.texto}</button>}
      {alCancelar && <button className="btn" type="button" onClick={alCancelar}>Cancelar</button>}</div>{pie}</form>
}
