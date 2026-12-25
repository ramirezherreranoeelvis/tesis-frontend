import { Link } from 'react-router'
import { FichaCurso } from '@/shared/components/Dibujos'
import { colorCurso } from '@/shared/lib/colores'
import { EstadoDeTarea, LetraNota, Vacio } from '@/shared/components/Piezas'
import { horas } from '@/shared/lib/fechas'
import type { Ayuda, ClaseHoy, FilaPanel } from '../service/panelService'

export function FilasPanel({ filas, vacio }: { filas: FilaPanel[]; vacio: string }) {
  if (!filas.length) return <Vacio>{vacio}</Vacio>
  return <ul className="filas">{filas.map(f => <li key={f.id}><Link to={f.enlace}><FichaCurso curso={f.curso} /><span><b>{f.titulo}</b><small>{f.detalle}</small></span>
    {f.estado && <EstadoDeTarea estado={f.estado} />}{f.nota && <LetraNota nota={f.nota} />}{f.cuenta && <b className="cuenta">{f.cuenta}</b>}</Link></li>)}</ul>
}
export function ClasesHoy({ clases }: { clases: ClaseHoy[] }) {
  if (!clases.length) return <Vacio>No hay clases.</Vacio>
  return <ol className="clases">{clases.map(c => <li key={c.id} style={colorCurso(c.curso)}><time>{horas(c.inicio, c.fin)}</time><Link to={c.enlace}>{c.texto}</Link></li>)}</ol>
}
export function ListaAyuda({ alumnos }: { alumnos: Ayuda[] }) {
  if (!alumnos.length) return <Vacio>Nadie por ahora.</Vacio>
  return <ul className="filas">{alumnos.map(a => <li key={a.id}><Link to={a.enlace}><span><b>{a.nombre}</b><small>{a.detalle}</small></span></Link></li>)}</ul>
}
