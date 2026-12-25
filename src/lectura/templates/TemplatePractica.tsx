import { Link } from 'react-router'
import { Agente, BUSCANDO, Preguntar } from '@/shared/components/Agente'
import { CabeceraCurso, Vacio } from '@/shared/components/Piezas'
import { TEMAS_MATE } from '@/shared/constantes'
import type { TemaMate } from '@/shared/tipos'
import { AyudaLectura } from '../components/AyudaLectura'
import { PreguntaLectura } from '../components/PreguntaLectura'
import { PanelLectura } from '../components/TextoLectura'
import { PRACTICA } from '../lecturaPrueba'
import type { Accion } from '../service/lecturaTipos'
import type { EstadoPractica } from '../service/practicaService'
import '../estilos/lectura.css'

interface Props { curso?: string; semana?: number; sesion?: string; documentos?: number; temas?: TemaMate[]; estado?: EstadoPractica | null; pensando?: boolean; alActuar?: (a: Accion) => void }
export default function TemplatePractica({ curso = 'Matemática', semana = 30, sesion = '/', documentos = 1, temas = ['ecuacion'], estado = PRACTICA, pensando = false, alActuar = () => {} }: Props) {
  const e = estado?.lectura, pregunta = e?.pregunta
  return <><CabeceraCurso curso={curso} titulo="Practicar con el agente" sub="Sale de los documentos de esta sesión y de las anteriores. No lleva nota." volver={{ a: sesion, texto: `Sesión ${semana}` }} />
    {temas.length > 0 && <section className="hoja"><h2>Ejercicios de los temas que vieron</h2><div className="acc">{temas.map(t => <Link className="btn" key={t} to={`${sesion}/practica/${t}`}>{TEMAS_MATE[t]}</Link>)}</div></section>}
    {e && pregunta ? <div className="t-tutor l-practica"><Agente mensaje={pensando ? BUSCANDO : e.mensaje} tono={pensando ? '' : e.tono} /><AyudaLectura ayuda={e.ayuda} alCerrar={() => alActuar({ tipo: 'cerrarAyuda' })} />
      <div className={`t-escena ${e.conTexto ? 't-d-dos-paneles' : 't-d-reto'}`}>{e.conTexto && <PanelLectura texto={e.config.texto} partes={e.config.partes} ayuda={e.ayuda} />}
        <PreguntaLectura key={e.escena} pregunta={pregunta} orden={e.orden} resuelto={e.resuelto} acerto={e.resuelto && e.tono === 'bien'} alResponder={opcion => alActuar({ tipo: 'responder', opcion })} alSiguiente={() => alActuar({ tipo: 'siguiente' })} /></div>
      <Preguntar ejemplo="¿quién…?, ¿cuándo…?, ¿por qué…?" inerte={pensando} alPreguntar={texto => alActuar({ tipo: 'preguntar', texto })}>{!e.resuelto && <><button className="btn" type="button" onClick={() => alActuar({ tipo: 'ayuda' })}>Necesito ayuda</button><button className="btn" type="button" onClick={() => alActuar({ tipo: 'siguiente' })}>Otra pregunta</button></>}</Preguntar></div>
      : !temas.length && <Vacio>{documentos ? 'En los documentos de estas sesiones no hay nada que el agente pueda preguntar.' : 'Todavía no hay documentos que el agente pueda leer en esta sesión ni en las anteriores.'}</Vacio>}</>
}
