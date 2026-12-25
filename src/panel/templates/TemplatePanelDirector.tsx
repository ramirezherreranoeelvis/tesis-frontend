import { Link } from 'react-router'
import { Barras, Caja, Heroe, Vacio } from '@/shared/components/Piezas'
import { ListaAyuda } from '../components/ListasPanel'
import type { PanelDirector } from '../service/panelService'

const PANEL: PanelDirector = {
  titulo: 'Hola, Rosa', dia: 'Martes, 3 de noviembre', mensaje: 'Hay 28 alumnos, 4 docentes y 25 padres y madres con acceso.', boton: { a: '/accesos', texto: 'Validar 1 acceso' }, secciones: [{ id: 's6', anio: 2026, nombre: '6.º A' }, { id: 's5', anio: 2026, nombre: '5.º A' }], seccion: 's6',
  avance: [{ id: 'mat6', nombre: 'Matemática', curso: 'Matemática', enlace: '/curso/mat6', valor: '75 %', parte: .75 }], accesos: [{ id: 'p9', nombre: 'Julia Campos Díaz', rol: 'Padre o madre' }],
  notas: [{ id: 'A', nombre: 'A, logro esperado', valor: '12', parte: 1 }, { id: 'B', nombre: 'B, en proceso', valor: '6', parte: .5 }], ayuda: [],
}
export default function TemplatePanelDirector({ panel: p = PANEL, alElegirSeccion = () => {} }: { panel?: PanelDirector; alElegirSeccion?: (id: string) => void }) {
  return <><Heroe titulo={p.titulo} dia={p.dia} mensaje={p.mensaje} boton={p.boton}>{p.secciones.length > 1 && <label className="campo corto">Sección<select value={p.seccion} onChange={e => alElegirSeccion(e.target.value)}>{p.secciones.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></label>}</Heroe>
    <div className="tablero"><Caja titulo="Tareas entregadas por curso"><Barras filas={p.avance} /></Caja>
      <Caja titulo="Accesos por validar">{p.accesos.length ? <ul className="filas">{p.accesos.map(a => <li key={a.id}><Link to="/accesos"><span><b>{a.nombre}</b><small>{a.rol}</small></span></Link></li>)}</ul> : <Vacio>No hay solicitudes.</Vacio>}</Caja>
      <Caja titulo="Notas de la sección">{p.notas.length ? <Barras filas={p.notas} /> : <Vacio>Todavía no hay notas.</Vacio>}</Caja><Caja titulo="Necesitan ayuda"><ListaAyuda alumnos={p.ayuda} /></Caja></div></>
}
