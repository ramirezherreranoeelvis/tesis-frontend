import { Barras, Caja, ElegirHijo, Heroe } from '@/shared/components/Piezas'
import type { Persona } from '@/shared/tipos'
import { ClasesHoy, FilasPanel } from '../components/ListasPanel'
import type { PanelFamilia } from '../service/panelService'

const PANEL: PanelFamilia = {
  titulo: 'Hola, Mateo', dia: 'Martes, 3 de noviembre', mensaje: 'Lo siguiente es «Halla el valor de x», de Matemática.', boton: { a: '/tarea/t1', texto: 'Empezar ahora' }, padre: false,
  tareas: [{ id: 't1', enlace: '/tarea/t1', curso: 'Matemática', titulo: 'Halla el valor de x', detalle: 'Matemática, hasta el 6 nov.', estado: 'pendiente' }],
  clases: [{ id: 'h1', inicio: '08:00', fin: '09:30', curso: 'Comunicación', texto: 'Comunicación', enlace: '/curso/com6' }],
  avance: [{ id: 'mat6', nombre: 'Matemática', curso: 'Matemática', enlace: '/curso/mat6', valor: '3 de 4', parte: .75 }],
  notas: [{ id: 'n1', enlace: '/tarea/t0', curso: 'Matemática', titulo: 'Suma de fracciones', detalle: 'Matemática', nota: 'A' }],
}
interface Props { panel?: PanelFamilia; hijos?: Persona[]; hijo?: string; alElegirHijo?: (id: string) => void }
export default function TemplatePanelFamilia({ panel: p = PANEL, hijos = [], hijo = '', alElegirHijo = () => {} }: Props) {
  return <><Heroe titulo={p.titulo} dia={p.dia} mensaje={p.mensaje} boton={p.boton}><ElegirHijo hijos={hijos} elegido={hijo} alElegir={alElegirHijo} /></Heroe><div className="tablero">
    <Caja titulo={p.padre ? 'Tareas sin entregar' : 'Por entregar'}><FilasPanel filas={p.tareas} vacio="No hay tareas por entregar." /></Caja><Caja titulo="Clases de hoy"><ClasesHoy clases={p.clases} /></Caja>
    <Caja titulo="Tareas entregadas por curso"><Barras filas={p.avance} /></Caja><Caja titulo="Últimas notas"><FilasPanel filas={p.notas} vacio="Todavía no hay notas." /></Caja></div></>
}
