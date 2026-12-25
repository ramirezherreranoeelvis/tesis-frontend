import { Cabecera, Vacio } from '@/shared/components/Piezas'
import { CardAviso } from '../components/CardAviso'
import type { Aviso } from '../service/avisosService'

const AVISOS: Aviso[] = [
  { id: 'v1', de: 'Rosa Medina Torres', fecha: '2026-11-02', titulo: 'Reunión de padres', texto: 'Los esperamos el viernes a las 5 de la tarde.', enlace: '', leido: false, reportes: [{ id: 'a1', alumno: 'Mateo Rojas Silva', fecha: '2026-11-02', cursos: [{ curso: 'Matemática', entregadas: 3, total: 4, atrasadas: 1, notas: ['A', 'B'] }] }] },
  { id: 'v2', de: 'Plataforma', fecha: '2026-11-01', titulo: 'Tarea nueva: Halla el valor de x', texto: 'Matemática. Hasta el 6 de noviembre.', enlace: '/tarea/t1', leido: true, reportes: [] },
]
interface Props { avisos?: Aviso[]; alLeer?: (a: Aviso) => void; alLeerTodo?: () => void }
export default function TemplateAvisos({ avisos = AVISOS, alLeer = () => {}, alLeerTodo = () => {} }: Props) {
  return <><Cabecera titulo="Notificaciones">{avisos.some(a => !a.leido) && <button className="btn" onClick={alLeerTodo}>Marcar todo como leído</button>}</Cabecera>
    {avisos.length ? <div className="lista">{avisos.map(a => <CardAviso key={a.id} aviso={a} alLeer={alLeer} />)}</div> : <Vacio>No tienes notificaciones.</Vacio>}</>
}
