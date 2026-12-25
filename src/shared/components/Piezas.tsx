import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ESCALA, ESTADOS_TAREA, NOTAS } from '../constantes'
import type { EstadoTarea, Nota, Persona } from '../tipos'
import { colorCurso } from '../lib/colores'
import { CaraAgente, Dibujo } from './Dibujos'

/* Piezas pequeñas que se repiten en todas las pantallas. */
export function Etiqueta({ tono = '', children }: { tono?: string; children: ReactNode }) {
  return <span className={`marca-e ${tono}`}>{children}</span>
}
export function EstadoDeTarea({ estado }: { estado: EstadoTarea }) {
  const [texto, tono] = ESTADOS_TAREA[estado]
  return <Etiqueta tono={tono}>{texto}</Etiqueta>
}
export function LetraNota({ nota }: { nota: Nota | null }) {
  return nota && <span className="nota" title={ESCALA[nota]}>{nota}</span>
}
export function Vacio({ children }: { children: ReactNode }) {
  return <p className="vacio">{children}</p>
}
export function Caja({ titulo, className = '', children }: { titulo: ReactNode; className?: string; children: ReactNode }) {
  return <section className={`hoja ${className}`}><h2>{titulo}</h2>{children}</section>
}
export function Parrafo({ children }: { children: string }) {
  return <p className="saltos">{children}</p>
}

export interface Volver { a: string; texto: string }
function EnlaceVolver({ a, texto }: Volver) {
  return <Link className="volver" to={a}>← {texto}</Link>
}
export function Cabecera({ titulo, sub, volver, children }: { titulo: string; sub?: string; volver?: Volver; children?: ReactNode }) {
  return <header className="cab"><div>{volver && <EnlaceVolver {...volver} />}<h1 tabIndex={-1}>{titulo}</h1>{sub && <p>{sub}</p>}</div>{children}</header>
}
export function CabeceraCurso({ curso, titulo, sub, volver, children }: { curso: string; titulo: string; sub: string; volver: Volver; children?: ReactNode }) {
  return <><EnlaceVolver {...volver} /><header className="cab de-curso" style={colorCurso(curso)}>
    <div className="c-txt"><h1 tabIndex={-1}>{titulo}</h1><p>{sub}</p>{children}</div><Dibujo curso={curso} /></header></>
}
export function Heroe({ titulo, dia, mensaje, boton, children }: { titulo: string; dia: string; mensaje: string; boton?: Volver | null; children?: ReactNode }) {
  return <header className="heroe"><CaraAgente /><div className="h-txt"><p>{dia}</p><h1 tabIndex={-1}>{titulo}</h1><p className="h-msj">{mensaje}</p>
    {boton && <Link className="btn ama" to={boton.a}>{boton.texto}</Link>}</div>{children}</header>
}

export interface FilaBarra { id: string; nombre: string; curso?: string; enlace?: string; valor: string; parte: number }
export function Barras({ filas }: { filas: FilaBarra[] }) {
  if (!filas.length) return <Vacio>Todavía no hay datos.</Vacio>
  return <ul className="barras">{filas.map(f => <li key={f.id}><span>{f.enlace ? <Link to={f.enlace}>{f.nombre}</Link> : f.nombre}</span>
    <span className="riel" style={f.curso ? colorCurso(f.curso) : undefined}><i style={{ width: `${Math.round(f.parte * 100)}%` }} /></span><b>{f.valor}</b></li>)}</ul>
}

export function ElegirHijo({ hijos, elegido, alElegir }: { hijos: Persona[]; elegido: string; alElegir: (id: string) => void }) {
  if (hijos.length < 2) return null
  return <label className="campo corto">Hijo o hija<select value={elegido} onChange={e => alElegir(e.target.value)}>{hijos.map(h => <option key={h.id} value={h.id}>{h.nombre}</option>)}</select></label>
}
export function ElegirNota({ alumno, nota, alCambiar }: { alumno: string; nota: Nota | null; alCambiar: (nota: Nota | null) => void }) {
  return <select aria-label={`Nota de ${alumno}`} value={nota ?? ''} onChange={e => alCambiar((e.target.value || null) as Nota | null)}>
    <option value="">Sin nota</option>{NOTAS.map(n => <option key={n}>{n}</option>)}</select>
}
/* Guarda el comentario al salir de la casilla, solo si cambió. */
export function CampoComentario({ alumno, comentario, alCambiar }: { alumno: string; comentario: string; alCambiar: (texto: string) => void }) {
  return <input key={comentario} aria-label={`Comentario para ${alumno}`} defaultValue={comentario} maxLength={200}
    onBlur={e => { const t = e.target.value.trim(); if (t !== comentario) alCambiar(t) }} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} />
}
