import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ListaArchivos } from '@/shared/components/Archivos'
import { Icono } from '@/shared/components/Icono'
import { EstadoDeTarea, LetraNota, Parrafo } from '@/shared/components/Piezas'
import { fechaCorta } from '@/shared/lib/fechas'
import type { Archivo } from '@/shared/tipos'
import type { Material } from '../service/sesionesService'

interface Props { material: Material; dueno: boolean; familia: boolean; alAbrirArchivo: (a: Archivo) => void; alEditar: () => void; alQuitar: () => void }
export function MaterialCard({ material: m, dueno, familia, alAbrirArchivo, alEditar, alQuitar }: Props) {
  const { titulo, sub, cuerpo } = contenido(m, familia, alAbrirArchivo)
  return <article className="hoja item"><div className="it-cab"><span className="it-ico"><Icono nombre={m.tipo} /></span><div><h2>{titulo}</h2><small>{sub}</small></div>
    {dueno && <div className="opc">{(m.tipo === 'nota' || m.tipo === 'tarea') && <button onClick={alEditar}>Editar</button>}<button onClick={alQuitar}>Quitar</button></div>}</div>{cuerpo}</article>
}
function contenido(m: Material, familia: boolean, alAbrir: (a: Archivo) => void): { titulo: ReactNode; sub: string; cuerpo: ReactNode } {
  if (m.tipo === 'nota') return { titulo: 'Nota', sub: fechaCorta(m.fecha), cuerpo: <Parrafo>{m.texto}</Parrafo> }
  if (m.tipo === 'archivo') return { titulo: 'Archivos', sub: fechaCorta(m.fecha), cuerpo: <ListaArchivos archivos={m.archivos} alAbrir={alAbrir} /> }
  if (m.tipo === 'calificacion') return {
    titulo: <Link to={`/calificacion/${m.id}`}>{m.titulo}</Link>, sub: familia ? 'Nota directa' : m.publicado ? 'Notas publicadas' : 'Borrador: los alumnos aún no la ven',
    cuerpo: familia && <p>{m.nota ? <LetraNota nota={m.nota} /> : 'Sin nota'}</p>,
  }
  return {
    titulo: <Link to={`/tarea/${m.id}`}>{m.titulo}</Link>, sub: `Tarea ${m.tarea?.conNota ? 'con nota' : 'sin nota'}, hasta el ${fechaCorta(m.tarea?.vence ?? m.fecha)}`,
    cuerpo: <p className="fila-e">{familia ? <>{m.estado && <EstadoDeTarea estado={m.estado} />}<LetraNota nota={m.nota} /></> : `Entregaron ${m.tarea?.entregaron} de ${m.tarea?.total}`}</p>,
  }
}
