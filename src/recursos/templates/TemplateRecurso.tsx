import { useState } from 'react'
import { Formulario } from '@/shared/components/Formulario'
import { Cabecera } from '@/shared/components/Piezas'
import { NECESIDADES, TEMAS_MATE, TIPOS_RECURSO } from '@/shared/constantes'
import { SE_LEEN } from '@/shared/lib/documentos'
import type { Envio, Pregunta, TemaMate, TipoRecurso } from '@/shared/tipos'
import { EditorPreguntas } from '../components/EditorPreguntas'
import { CONTENIDO_MAX, PREGUNTA, type Recurso } from '../service/recursosService'
import '../estilos/recursos.css'

const RECURSO: Recurso = { id: 'r1', area: 'Personal Social', tipo: 'lectura', tema: null, necesidad: '', titulo: 'Los chasquis', competencia: 'Construye interpretaciones históricas', fuente: 'Ficha preparada por la docente', estado: 'borrador', version: 0,
  contenido: 'Los chasquis eran los mensajeros del Tahuantinsuyo. Corrían por el Qhapaq Ñan, la gran red de caminos incas.',
  preguntas: [{ enunciado: '¿Por dónde corrían los chasquis?', opciones: ['Por el Qhapaq Ñan', 'Por el río Rímac'], correcta: 0, cita: 'Corrían por el Qhapaq Ñan, la gran red de caminos incas.', pista: '', uso: 'evaluar' }] }
/* Solo Matemática tiene temas que el agente practica con fórmulas. Todos los cursos pueden tener lecturas. */
const AYUDA = 'Escríbelo como lo dirías en clase. Las fracciones como 3/4 se dibujan solas.'

interface Props {
  recurso?: Recurso; areas?: string[]; alGuardar?: Envio; alCancelar?: () => void
  alSugerir?: (contenido: string, ya: Pregunta[]) => Pregunta[]; alLeerArchivo?: (f: File) => Promise<{ texto: string; error: string }>
}
export default function TemplateRecurso({ recurso: r = RECURSO, areas = ['Matemática', 'Personal Social'], alGuardar = async () => '', alCancelar = () => {}, alSugerir = () => [], alLeerArchivo = async () => ({ texto: '', error: '' }) }: Props) {
  const [area, setArea] = useState(r.area), [tipoElegido, setTipo] = useState<TipoRecurso>(r.tipo), [tema, setTema] = useState<TemaMate>(r.tema ?? 'ecuacion'), [contenido, setContenido] = useState(r.contenido), [preguntas, setPreguntas] = useState(r.preguntas), [aviso, setAviso] = useState('')
  const mate = area === 'Matemática', tipo = mate ? tipoElegido : 'lectura', lectura = tipo === 'lectura'
  const cargar = async (f?: File) => { if (!f) return; const { texto, error } = await alLeerArchivo(f); setAviso(error || 'Texto cargado. Revísalo antes de aprobar.'); if (!error) setContenido(texto.slice(0, CONTENIDO_MAX)) }
  const proponer = () => { const nuevas = alSugerir(contenido, preguntas).slice(0, 30 - preguntas.length); setPreguntas([...preguntas, ...nuevas]); setAviso(nuevas.length ? '' : 'No encontré más fechas, nombres ni definiciones en este texto. Escribe tú las preguntas.') }

  return <><Cabecera titulo={r.id ? r.titulo : 'Recurso nuevo'} volver={{ a: '/recursos', texto: 'Recursos del agente' }} sub={r.version ? `Versión ${r.version}. Si lo cambias y lo apruebas, se crea la versión ${r.version + 1}.` : 'Cuando lo apruebes, el agente podrá usarlo.'} />
    <Formulario className="form recurso-form" boton="Aprobar y guardar" segundo={{ nombre: 'borrador', texto: 'Guardar como borrador' }} alEnviar={alGuardar} alCancelar={alCancelar}>
      <section className="hoja form"><div className="dos"><label className="campo">Curso<select name="area" required value={area} onChange={e => setArea(e.target.value)}>{areas.map(a => <option key={a}>{a}</option>)}</select></label>
        <label className="campo">Tipo<select name="tipo" value={tipo} onChange={e => setTipo(e.target.value as TipoRecurso)}>{(Object.keys(TIPOS_RECURSO) as TipoRecurso[]).filter(k => mate || k === 'lectura').map(k => <option key={k} value={k}>{TIPOS_RECURSO[k]}</option>)}</select></label></div>
        <label className="campo">Título<input name="titulo" required maxLength={80} defaultValue={r.titulo} /></label>
        <div className="dos"><label className="campo">Competencia<input name="competencia" maxLength={120} defaultValue={r.competencia} placeholder={mate ? 'Resuelve problemas de cantidad' : 'Lee diversos tipos de textos escritos'} /></label>
          {lectura && <label className="campo">Fuente del texto<input name="fuente" maxLength={200} defaultValue={r.fuente} placeholder="Libro y página, autor o enlace" /></label>}</div>
        {!lectura && <div className="dos"><label className="campo">Tema<select name="tema" value={tema} onChange={e => setTema(e.target.value as TemaMate)}>{Object.entries(TEMAS_MATE).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          <label className="campo">El agente lo recomienda cuando el alumno<select name="necesidad" key={tema} defaultValue={tema === r.tema ? r.necesidad : ''}><option value="">Tiene cualquier dificultad</option>{NECESIDADES[tema].map(n => <option key={n}>{n}</option>)}</select></label></div>}
        <label className="campo">{lectura ? 'Texto de la lectura' : 'Contenido'}<textarea name="contenido" required rows={lectura ? 12 : 7} maxLength={CONTENIDO_MAX} value={contenido} onChange={e => setContenido(e.target.value)} />
          <small>{lectura ? 'Pega aquí el texto de historia, un cuento, una noticia o lo que trabajen en clase. El agente responderá solo con estas frases.' : AYUDA}</small></label>
        {lectura && <label className="campo">O cárgalo de un archivo<input type="file" accept={SE_LEEN} onChange={e => { void cargar(e.target.files?.[0]); e.target.value = '' }} /><small>PDF, Word (.docx), PowerPoint (.pptx) o texto (.txt).</small></label>}
        {aviso && <p role="status">{aviso}</p>}</section>
      {lectura && <EditorPreguntas contenido={contenido} preguntas={preguntas} vacia={PREGUNTA} alCambiar={setPreguntas} alSugerir={proponer} />}
      <input type="hidden" name="preguntas" value={JSON.stringify(preguntas)} /></Formulario></>
}
