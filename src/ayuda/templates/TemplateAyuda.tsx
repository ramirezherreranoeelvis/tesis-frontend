import { useState } from 'react'
import { Caja, CabeceraCurso } from '@/shared/components/Piezas'
import { AYUDA } from '../ayudaPrueba'
import { EjemploResuelto } from '../components/EjemploResuelto'
import { GuiaInvestigar } from '../components/GuiaInvestigar'
import type { Ayuda } from '../service/ayudaService'
import '../estilos/ayuda.css'

interface Props { curso?: string; titulo?: string; volver?: string; practica?: string; ayuda?: Ayuda }
export default function TemplateAyuda({ curso = 'Personal Social', titulo = 'Exploradores del Perú', volver = '/', practica = '/', ayuda: a = AYUDA }: Props) {
  const [tipo, setTipo] = useState(a.pregunta.tipo)
  return <><CabeceraCurso curso={curso} titulo="Ayuda del agente" sub="El agente te enseña cómo. La respuesta la pones tú." volver={{ a: volver, texto: titulo }} />
    <div className="lista"><Caja titulo="Tu pregunta"><p className="a-pregunta">{a.pregunta.texto}</p>
      {tipo === 'elegir' ? <><p>¿Qué ayuda necesitas?</p><div className="acc"><button className="btn" onClick={() => setTipo('resolver')}>Ver un ejemplo</button><button className="btn" onClick={() => setTipo('investigar')}>Aprender a buscar información</button></div></>
        : <button className="enlace" onClick={() => setTipo(tipo === 'resolver' ? 'investigar' : 'resolver')}>{tipo === 'resolver' ? 'Mejor quiero aprender a buscar información' : 'Mejor quiero ver un ejemplo'}</button>}</Caja>
      {tipo === 'resolver' && <EjemploResuelto ayuda={a} practica={practica} />}{tipo === 'investigar' && <GuiaInvestigar claves={a.claves} preguntas={a.preguntas} revisar={a.revisar} />}</div></>
}
