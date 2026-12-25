import { Barras, Caja, Heroe } from '@/shared/components/Piezas'
import { ClasesHoy, FilasPanel, ListaAyuda } from '../components/ListasPanel'
import type { PanelDocente } from '../service/panelService'

const PANEL: PanelDocente = {
  titulo: 'Hola, Carmen', dia: 'Martes, 3 de noviembre', mensaje: 'Tienes 2 entregas por calificar.', boton: { a: '/tarea/t1', texto: 'Empezar a calificar' },
  revisar: [{ id: 't1', enlace: '/tarea/t1', curso: 'Matemática', titulo: 'Halla el valor de x', detalle: 'Matemática, 6.º A', cuenta: '2 entregas' }],
  clases: [{ id: 'h1', inicio: '08:00', fin: '09:30', curso: 'Matemática', texto: 'Matemática, 6.º A', enlace: '/curso/mat6' }],
  entregas: [{ id: 't1', nombre: 'Halla el valor de x (6.º A)', curso: 'Matemática', enlace: '/tarea/t1', valor: '2 de 8', parte: .25 }],
  ayuda: [{ id: 'a1', nombre: 'Mateo Rojas Silva', detalle: '2 tareas atrasadas', enlace: '/tarea/t1' }],
}
export default function TemplatePanelDocente({ panel: p = PANEL }: { panel?: PanelDocente }) {
  return <><Heroe titulo={p.titulo} dia={p.dia} mensaje={p.mensaje} boton={p.boton} /><div className="tablero"><Caja titulo="Por calificar"><FilasPanel filas={p.revisar} vacio="No tienes entregas por calificar." /></Caja><Caja titulo="Clases de hoy"><ClasesHoy clases={p.clases} /></Caja>
    <Caja titulo="Entregas por tarea"><Barras filas={p.entregas} /></Caja><Caja titulo="Necesitan ayuda"><ListaAyuda alumnos={p.ayuda} /></Caja></div></>
}
