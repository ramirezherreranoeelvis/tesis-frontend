import { Link } from 'react-router'
import { CampoClave } from '@/shared/components/CampoClave'
import { Formulario } from '@/shared/components/Formulario'
import type { Envio } from '@/shared/tipos'

export function FormLogin({ alEnviar }: { alEnviar: Envio }) {
  return <Formulario alEnviar={alEnviar} boton="Entrar" pie={<Link className="enlace" to="/solicitar-acceso">No tengo cuenta, solicitar acceso</Link>}>
    <h2>Iniciar sesión</h2>
    <label className="campo">Usuario<input name="usuario" required maxLength={30} autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
    <CampoClave titulo="Contraseña" nombre="clave" />
  </Formulario>
}
