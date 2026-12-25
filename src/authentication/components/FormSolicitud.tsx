import { Link } from 'react-router'
import { CampoClave } from '@/shared/components/CampoClave'
import { Formulario } from '@/shared/components/Formulario'
import type { Envio } from '@/shared/tipos'

export function FormSolicitud({ alEnviar }: { alEnviar: Envio }) {
  return <Formulario alEnviar={alEnviar} boton="Enviar solicitud" pie={<Link className="enlace" to="/entrar">Ya tengo una cuenta</Link>}>
    <h2>Solicitar acceso</h2>
    <label className="campo">Nombre completo<input name="nombre" required maxLength={60} autoComplete="name" /></label>
    <label className="campo">Soy<select name="rol" defaultValue="padre"><option value="padre">Padre o madre</option><option value="alumno">Alumno</option><option value="docente">Docente</option></select></label>
    <label className="campo">Usuario<input name="usuario" required maxLength={30} autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
    <CampoClave titulo="Contraseña" nombre="clave" nueva />
  </Formulario>
}
