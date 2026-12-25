import type { Envio } from '@/shared/tipos'
import { FormSolicitud } from '../components/FormSolicitud'
import { Portada } from '../components/Portada'

export default function TemplateSolicitud({ alEnviar = async () => '' }: { alEnviar?: Envio }) {
  return <Portada><FormSolicitud alEnviar={alEnviar} /></Portada>
}
