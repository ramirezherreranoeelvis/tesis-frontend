import { useState } from 'react'
import { Link } from 'react-router'
import { Cabecera, Vacio } from '@/shared/components/Piezas'
import { VentanaForm } from '@/shared/components/Ventana'
import { TarjetaRecurso } from '../components/TarjetaRecurso'
import type { Resumen } from '../service/recursosService'
import '../estilos/recursos.css'

const BASE: Resumen = { id: 'r1', area: 'Personal Social', tipo: 'lectura', tema: null, necesidad: '', titulo: 'Los chasquis', competencia: 'Construye interpretaciones históricas', preguntas: 6, estado: 'aprobado', version: 2 }
const GRUPOS = [{ area: 'Matemática', recursos: [{ ...BASE, id: 'r2', area: 'Matemática', tipo: 'explicacion' as const, tema: 'ecuacion' as const, titulo: 'Por qué se resta en los dos lados', necesidad: 'Repitió la operación en vez de usar la contraria', preguntas: 0, version: 1 }] },
  { area: 'Personal Social', recursos: [BASE, { ...BASE, id: 'r3', titulo: 'La batalla de Ayacucho', estado: 'borrador' as const, version: 0 }] }]

interface Props { grupos?: { area: string; recursos: Resumen[] }[]; alRetirar?: (r: Resumen) => Promise<string> }
export default function TemplateRecursos({ grupos = GRUPOS, alRetirar = async () => '' }: Props) {
  const [retira, setRetira] = useState<Resumen | null>(null)
  return <><Cabecera titulo="Recursos del agente" sub="El agente solo usa lo que apruebas aquí. No inventa contenido."><Link className="btn pri" to="/recurso/nuevo">Crear recurso</Link></Cabecera>
    {!grupos.length && <section className="hoja"><Vacio>Todavía no tienes recursos. Crea una lectura con preguntas para cualquier curso, o una explicación para Matemática.</Vacio></section>}
    {grupos.map(g => <section className="hoja" key={g.area}><h2>{g.area}</h2><ul className="recursos">{g.recursos.map(r => <TarjetaRecurso key={r.id} recurso={r} alRetirar={() => setRetira(r)} />)}</ul></section>)}
    {retira && <VentanaForm titulo={`¿Retirar «${retira.titulo}»?`} boton="Retirar" alAceptar={() => alRetirar(retira)} alCerrar={() => setRetira(null)}><p>El agente dejará de usarlo. Las tareas que ya lo tienen siguen igual, y puedes aprobarlo otra vez cuando quieras.</p></VentanaForm>}</>
}
