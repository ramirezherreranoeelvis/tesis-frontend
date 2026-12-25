import { Cabecera, Caja, Vacio } from '@/shared/components/Piezas'
import { fechaCorta } from '@/shared/lib/fechas'
import { plural } from '@/shared/lib/texto'
import type { Envio } from '@/shared/tipos'
import { FormAviso } from '../components/FormAviso'
import type { Destinos, Enviado } from '../service/avisosService'

const DESTINOS: Destinos = { docentes: true, secciones: [{ valor: 'padres_seccion:s6', texto: 'Padres de 6.º A' }], alumnos: [{ valor: 'padres_alumno:a1', texto: 'Mateo Rojas Silva, 6.º A' }] }
const ENVIADOS: Enviado[] = [{ id: 'v1', titulo: 'Reunión de padres', fecha: '2026-11-02', personas: 8, leyeron: 5, conReporte: true }]

interface Props { destinos?: Destinos; enviados?: Enviado[]; version?: number; alEnviar?: Envio }
export default function TemplateMensajes({ destinos = DESTINOS, enviados = ENVIADOS, version = 0, alEnviar = async () => '' }: Props) {
  const hayDestino = destinos.docentes || destinos.secciones.length > 0
  return <><Cabecera titulo="Avisos y reportes" sub={destinos.docentes ? 'Escribe a los padres o a los docentes.' : 'Escribe a los padres de tus alumnos.'} /><div className="con-lado">
    {hayDestino ? <FormAviso key={version} destinos={destinos} alEnviar={alEnviar} /> : <section className="hoja"><Vacio>Todavía no tienes cursos asignados.</Vacio></section>}
    <Caja titulo="Enviados">{enviados.length ? <ul className="filas">{enviados.map(e => <li key={e.id}><div><span><b>{e.titulo}</b><small>{fechaCorta(e.fecha)}, {plural(e.personas, 'persona', 'personas')}{e.conReporte && ', con reporte'}. {e.leyeron === 1 ? 'Lo leyó 1' : `Lo leyeron ${e.leyeron}`}.</small></span></div></li>)}</ul> : <Vacio>Todavía no has enviado avisos.</Vacio>}</Caja></div></>
}
