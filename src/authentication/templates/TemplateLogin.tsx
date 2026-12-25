import type { Envio } from '@/shared/tipos'
import { FormLogin } from '../components/FormLogin'
import { Portada } from '../components/Portada'

export default function TemplateLogin({ alEnviar = async () => '' }: { alEnviar?: Envio }) {
  return <Portada><FormLogin alEnviar={alEnviar} /></Portada>
}
