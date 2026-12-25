import { Cabecera } from '../components/Piezas'

export default function TemplateNoEncontrado() {
  return <Cabecera titulo="No encontramos esta página" sub="Puede que se haya quitado o que tu cuenta no tenga permiso para verla." volver={{ a: '/', texto: 'Volver al panel' }} />
}
