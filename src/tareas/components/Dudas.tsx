import { Formulario } from '@/shared/components/Formulario'
import { Caja } from '@/shared/components/Piezas'
import { fechaCorta } from '@/shared/lib/fechas'
import type { Duda } from '../service/tareasService'

/* Lo que el agente no supo responder. Lo responde el docente y le llega al alumno como aviso. */
export function DudasDocente({ dudas, dueno, alResponder }: { dudas: Duda[]; dueno: boolean; alResponder: (duda: string, d: FormData) => Promise<string> }) {
  if (!dudas.length) return null
  return <Caja titulo="Dudas que envió el agente"><ul className="dudas">{dudas.map(d => <li key={d.id}><p><b>{d.alumno}</b> <small>{fechaCorta(d.fecha)}</small></p><p>{d.texto}</p>
    {d.respuesta ? <p className="comenta"><b>Respuesta</b>{d.respuesta}</p> : dueno ? <Formulario boton="Responder" alEnviar={x => alResponder(d.id, x)}><label className="campo"><span className="oculto">Respuesta para {d.alumno}</span><textarea name="respuesta" rows={2} required maxLength={1000} placeholder="Escribe la respuesta" /></label></Formulario> : <p>Sin responder.</p>}</li>)}</ul></Caja>
}
export function DudasFamilia({ dudas }: { dudas: Duda[] }) {
  if (!dudas.length) return null
  return <Caja titulo="Dudas enviadas al docente"><ul className="dudas">{dudas.map(d => <li key={d.id}><p>{d.texto}</p>{d.respuesta ? <p className="comenta"><b>Respuesta del docente</b>{d.respuesta}</p> : <p><small>Tu docente todavía no responde.</small></p>}</li>)}</ul></Caja>
}
