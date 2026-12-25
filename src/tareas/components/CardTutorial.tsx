import { Link } from 'react-router'
import { ListaEjercicios } from './ListaEjercicios'
import { CaraAgente } from '@/shared/components/Dibujos'
import { etapasDe, TEMAS } from '@/shared/constantes'
import type { Tema } from '@/shared/tipos'
import { plural } from '@/shared/lib/texto'
import { enlaceAgente, type Entrega, type Tarea } from '../service/tareasService'

export function CardTutorial({ tarea, tema, entrega: e, esAlumno }: { tarea: Tarea; tema: Tema; entrega: Entrega; esAlumno: boolean }) {
  const opcional = tarea.entrega === 'archivo', lectura = tema === 'lectura'
  return <section className="hoja tutorial"><CaraAgente /><h2>{lectura ? 'Lee con el agente' : opcional ? 'Practica antes con el agente' : 'Ejercicios con el agente'}</h2><p>{lectura ? 'Tus preguntas se responden con la misma lectura' : TEMAS[tema]}. {opcional ? 'No es obligatorio.' : 'Solo cuenta la última etapa. Las otras te preparan y puedes saltarlas.'}</p>
    <ol className="etapas">{etapasDe(tema).map((n, i) => <li key={n} className={e.etapas[i]}><i>{e.etapas[i] === 'hecho' ? '✓' : i + 1}</i><span>{n}{e.etapas[i] && <small>{e.etapas[i] === 'hecho' ? 'Hecho' : 'Saltado'}</small>}</span></li>)}</ol>
    {e.marcadas > 0 && <p>{esAlumno ? 'Resolviste' : 'Resolvió'} bien <b>{e.bien} de {e.marcadas}</b>.</p>}
    {e.escritas > 0 && <details><summary>{plural(e.escritas, 'respuesta escrita', 'respuestas escritas')} para el docente</summary><ListaEjercicios ejercicios={e.ejercicios.filter(x => x.ok === null)} /></details>}
    {esAlumno && <Link className="btn pri" to={enlaceAgente(tarea)}>{e.etapas.some(Boolean) ? 'Seguir practicando' : 'Empezar'}</Link>}</section>
}
