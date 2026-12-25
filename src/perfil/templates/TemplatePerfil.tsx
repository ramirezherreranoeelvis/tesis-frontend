import { Cabecera } from '@/shared/components/Piezas'
import { ROLES } from '@/shared/constantes'
import type { Envio, Perfil, Persona } from '@/shared/tipos'
import { CardCuenta } from '../components/CardCuenta'
import { FormClave } from '../components/FormClave'

const PERFIL: Perfil = { id: 'p1', nombre: 'Rosa Silva Núñez', usuario: 'padre', rol: 'padre', estado: 'activo' }
const HIJOS: Persona[] = [{ id: 'a1', nombre: 'Mateo Rojas Silva' }]

interface Props { perfil?: Perfil; hijos?: Persona[]; version?: number; alCambiarClave?: Envio; alSalir?: () => void }
export default function TemplatePerfil({ perfil = PERFIL, hijos = HIJOS, version = 0, alCambiarClave = async () => '', alSalir = () => {} }: Props) {
  return <><Cabecera titulo={perfil.nombre} sub={ROLES[perfil.rol]} />
    <div className="con-lado"><FormClave key={version} usuario={perfil.usuario} alEnviar={alCambiarClave} /><CardCuenta usuario={perfil.usuario} hijos={hijos} alSalir={alSalir} /></div></>
}
