import { useLayoutEffect, useRef, useState } from 'react'
import { Agente, BarraEtapas, BUSCANDO, PieEtapa, Preguntar } from '@/shared/components/Agente'
import { ETAPAS } from '@/shared/constantes'
import { Ejercicio } from '../components/Ejercicio'
import { GuiaPasos, type EnFoco } from '../components/GuiaPasos'
import { ZonaBloque } from '../components/ZonaBloque'
import type { Accion, EstadoTutor } from '../service/tutorTipos'
import { ESTADO } from '../tutorPrueba'
import '../estilos/tutor.css'

const NADA: EnFoco = { paso: null, nube: null }

interface Props { titulo?: string; prueba?: boolean; aviso?: string; pensando?: boolean; estado?: EstadoTutor; alActuar?: (a: Accion) => void; alVolver?: () => void }
export default function TemplateTutor({ titulo = 'Halla el valor de x', prueba = true, aviso = '', pensando = false, estado = ESTADO, alActuar = () => {}, alVolver = () => {} }: Props) {
  const { escena, etapa, etapas } = estado, hayGuia = escena.bloques.some(b => b.tipo === 'guia')
  const [abierto, setAbierto] = useState<{ escena: number; foco: EnFoco } | null>(null)
  /* Una escena con guía empieza siempre en el primer paso. */
  const foco = abierto?.escena === escena.id ? abierto.foco : hayGuia ? { paso: 0, nube: null } : NADA, activo = foco.paso !== null || foco.nube !== null
  const enfocar = (f: EnFoco) => setAbierto({ escena: escena.id, foco: f })
  const salir = (completa: boolean) => { enfocar(NADA); if (completa) alActuar({ tipo: 'guiaCompleta' }) }
  /* Si la guía está abierta, ella decide a qué altura queda la página. */
  useLayoutEffect(() => { if (!document.querySelector('.t-foco')) scrollTo(0, 0) }, [etapa])

  /* Al cerrar la guía, el teclado pasa a lo que sigue: el ejercicio o el botón de la siguiente etapa. */
  const estaba = useRef(activo)
  useLayoutEffect(() => {
    if (activo === estaba.current) return
    estaba.current = activo
    if (!activo && foco.nube === null && document.activeElement === document.body) {
      const e = document.querySelector<HTMLElement>('.t-ejercicio :is(input,button:not(:disabled))') ?? document.querySelector<HTMLElement>('.t-pie-etapa .btn:last-child')
      e?.focus({ preventScroll: true }); e?.closest('section,div')?.scrollIntoView({ block: 'center' })
    }
  }, [activo, foco.nube])

  return <div className={`t-tutor t-pagina ${activo ? 't-guiando' : ''}`}><BarraEtapas nombres={ETAPAS} etapa={etapa} etapas={etapas} inerte={activo} libre={estado.config.libre} alElegir={k => alActuar({ tipo: 'etapa', etapa: k })} alVolver={alVolver} />
    <main className="t-aula"><h1 className="t-titulo" tabIndex={-1}>{titulo}</h1>{prueba && <p className="t-prueba">Estás viendo el tutorial como lo ve un alumno. Nada de lo que hagas aquí se guarda.</p>}{aviso && <p className="t-prueba">{aviso}</p>}
      <Agente mensaje={pensando ? BUSCANDO : escena.mensaje} tono={pensando ? '' : escena.tono} inerte={activo} />
      <div className={`t-escena t-d-${escena.disposicion}`} key={escena.id}>{escena.bloques.map((b, i) => b.tipo === 'practica' ? <Ejercicio key={i} practica={b.practica} resuelto={estado.resuelto} inerte={activo} alResponder={respuesta => alActuar({ tipo: 'responder', respuesta })} alSiguiente={() => alActuar({ tipo: 'siguiente' })} />
        : b.tipo === 'guia' ? <section className="t-zona" key={i}><GuiaPasos guia={b.guia} foco={foco} alEnfocar={enfocar} alSalir={salir} alMirar={que => alActuar({ tipo: 'mirar', que })} /></section>
          : <ZonaBloque key={i} bloque={b} inerte={activo} alGuia={() => alActuar({ tipo: 'guia' })} alVolver={alVolver} alRepetir={() => alActuar({ tipo: 'repetirEjercicios' })} />)}</div>
      <PieEtapa nombres={ETAPAS} etapa={etapa} hecho={etapas[etapa - 1] === 'hecho'} inerte={activo} alOtro={() => alActuar({ tipo: 'otro' })} alElegir={k => alActuar({ tipo: 'etapa', etapa: k })} />
      <Preguntar ejemplo={estado.config.tema === 'ecuacion' ? '¿qué es una ecuación?' : '¿qué es el denominador?'} inerte={activo || pensando} alPreguntar={texto => alActuar({ tipo: 'preguntar', texto })}>
        {!escena.bloques.some(b => b.tipo === 'guia' || b.tipo === 'dibujo' || b.tipo === 'fin') && <button className="btn" type="button" onClick={() => alActuar({ tipo: 'guia' })}>Ver paso a paso</button>}</Preguntar></main></div>
}
