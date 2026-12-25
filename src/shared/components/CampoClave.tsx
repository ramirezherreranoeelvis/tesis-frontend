import { useId, useState } from 'react'
import { Icono } from './Icono'

/* Una contraseña que se puede mostrar para revisar lo escrito. nueva: exige 8 caracteres como mínimo. */
export function CampoClave({ titulo, nombre, nueva = false, repite = false }: { titulo: string; nombre: string; nueva?: boolean; repite?: boolean }) {
  const id = useId(), [visible, setVisible] = useState(false)
  return <div className="campo"><label htmlFor={id}>{titulo}</label><div className="con-ver">
    <input id={id} name={nombre} type={visible ? 'text' : 'password'} required minLength={nueva ? 8 : undefined} autoComplete={nueva || repite ? 'new-password' : 'current-password'} autoCapitalize="none" spellCheck={false} aria-describedby={nueva ? `${id}-nota` : undefined} />
    <button type="button" aria-label={visible ? 'Ocultar contraseña' : 'Ver contraseña'} title={visible ? 'Ocultar contraseña' : 'Ver contraseña'} onClick={() => setVisible(!visible)}><Icono nombre={visible ? 'ocultar' : 'ver'} /></button></div>
    {nueva && <small id={`${id}-nota`}>Al menos 8 caracteres.</small>}</div>
}
