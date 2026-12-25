import type { ReactNode } from 'react'
import { Dibujo } from '@/shared/components/Dibujos'
import { colorCurso, CURSOS_CONOCIDOS } from '@/shared/lib/colores'

export function Portada({ children }: { children: ReactNode }) {
  return <main className="entrada">
    <section className="portada"><img src="/logo.png" alt="Escudo de la I.E. 2005 Retablo" width="177" height="195" /><h1>Agente académico</h1><p>I.E. 2005 Retablo</p>
      <div className="mosaico" aria-hidden="true">{CURSOS_CONOCIDOS.map(c => <i key={c} style={colorCurso(c)}><Dibujo curso={c} /></i>)}</div></section>
    <section className="puerta">{children}</section></main>
}
