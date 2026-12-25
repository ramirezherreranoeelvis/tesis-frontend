import { useLayoutEffect } from 'react'
import { Agente, BarraEtapas, BUSCANDO, PieEtapa, Preguntar } from '@/shared/components/Agente'
import { ETAPAS_LECTURA } from '@/shared/constantes'
import { AyudaLectura, ResultadoLectura } from '../components/AyudaLectura'
import { PreguntaAbierta, PreguntaLectura } from '../components/PreguntaLectura'
import { LeerPorPartes, PanelLectura } from '../components/TextoLectura'
import { ESTADO } from '../lecturaPrueba'
import { RESPUESTA_MAX } from '../service/lecturaService'
import type { Accion, EstadoLectura } from '../service/lecturaTipos'
import '../estilos/lectura.css'

interface Props { titulo?: string; prueba?: boolean; pensando?: boolean; estado?: EstadoLectura; alActuar?: (a: Accion) => void; alVolver?: () => void }
export default function TemplateLectura({ titulo = 'Lee sobre los chasquis', prueba = true, pensando = false, estado: e = ESTADO, alActuar = () => {}, alVolver = () => {} }: Props) {
  const { etapa, etapas, ayuda, pregunta, config } = e, hecho = etapas[etapa - 1] === 'hecho', fin = etapa === 4 && !pregunta
  useLayoutEffect(() => scrollTo(0, 0), [etapa])
  return <div className="t-tutor t-pagina"><BarraEtapas nombres={ETAPAS_LECTURA} etapa={etapa} etapas={etapas} alElegir={k => alActuar({ tipo: 'etapa', etapa: k })} alVolver={alVolver} />
    <main className="t-aula"><h1 className="t-titulo" tabIndex={-1}>{titulo}</h1>{prueba && <p className="t-prueba">Estás viendo la lectura como la ve un alumno. Nada de lo que hagas aquí se guarda.</p>}
      <Agente mensaje={pensando ? BUSCANDO : e.mensaje} tono={pensando ? '' : e.tono} />
      <AyudaLectura ayuda={ayuda} alDerivar={() => alActuar({ tipo: 'derivar' })} alCerrar={() => alActuar({ tipo: 'cerrarAyuda' })} />
      {etapa === 1 && <LeerPorPartes texto={config.texto} partes={config.partes} actual={e.parte} terminada={hecho} alIr={parte => alActuar({ tipo: 'parte', parte })} alTerminar={() => alActuar({ tipo: 'terminarLectura' })} />}
      {pregunta && <div className={`t-escena ${e.conTexto ? 't-d-dos-paneles' : 't-d-reto'}`}>{e.conTexto && <PanelLectura texto={config.texto} partes={config.partes} ayuda={ayuda} />}
        {pregunta.abierta ? <PreguntaAbierta key={e.escena} pregunta={pregunta} resuelto={e.resuelto} maximo={RESPUESTA_MAX} alEscribir={texto => alActuar({ tipo: 'escribir', texto })} alSiguiente={() => alActuar({ tipo: 'siguiente' })} />
        : <PreguntaLectura key={e.escena} pregunta={pregunta} orden={e.orden} resuelto={e.resuelto} acerto={e.resuelto && e.tono === 'bien'} alResponder={opcion => alActuar({ tipo: 'responder', opcion })} alSiguiente={() => alActuar({ tipo: 'siguiente' })} />}</div>}
      {fin && <ResultadoLectura estado={e} alVolver={alVolver} alRepetir={() => alActuar({ tipo: 'repetir' })} />}
      <PieEtapa nombres={ETAPAS_LECTURA} etapa={etapa} hecho={hecho} alElegir={k => alActuar({ tipo: 'etapa', etapa: k })} otro="Otra pregunta" alOtro={etapa === 1 ? undefined : () => alActuar({ tipo: 'siguiente' })} />
      {!fin && <Preguntar ejemplo="¿quién…?, ¿cuándo…?, ¿por qué…?" inerte={pensando} alPreguntar={texto => alActuar({ tipo: 'preguntar', texto })}>
        {!e.resuelto && <button className="btn" type="button" onClick={() => alActuar({ tipo: 'ayuda' })}>Necesito ayuda</button>}
        {etapa === 4 && <button className="btn" type="button" aria-expanded={e.conTexto} onClick={() => alActuar({ tipo: 'verTexto' })}>{e.conTexto ? 'Ocultar la lectura' : 'Mirar la lectura'}</button>}</Preguntar>}</main></div>
}
