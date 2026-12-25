import { Component, type ReactNode } from 'react'
import TemplateCarga from '../templates/TemplateCarga'

/* Si una página falla, se muestra un mensaje en vez de una pantalla en blanco. */
export class Red extends Component<{ children: ReactNode }, { fallo: boolean }> {
  state = { fallo: false }
  static getDerivedStateFromError() { return { fallo: true } }
  render() { return this.state.fallo ? <main className="vista"><TemplateCarga error="Vuelve a cargarla. Si sigue igual, avisa al docente." alReintentar={() => location.reload()} /></main> : this.props.children }
}
