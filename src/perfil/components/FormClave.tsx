import { CampoClave } from '@/shared/components/CampoClave'
import { Formulario } from '@/shared/components/Formulario'
import type { Envio } from '@/shared/tipos'

export function FormClave({ usuario, alEnviar }: { usuario: string; alEnviar: Envio }) {
  return <Formulario className="hoja form" boton="Cambiar contraseña" alEnviar={alEnviar}><h2>Cambiar contraseña</h2>
    <input className="oculto" tabIndex={-1} aria-hidden="true" autoComplete="username" value={usuario} readOnly />
    <CampoClave titulo="Contraseña actual" nombre="actual" />
    <CampoClave titulo="Contraseña nueva" nombre="nueva" nueva />
    <CampoClave titulo="Repite la contraseña nueva" nombre="repite" repite /></Formulario>
}
