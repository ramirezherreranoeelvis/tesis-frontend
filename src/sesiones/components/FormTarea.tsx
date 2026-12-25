import { useState } from 'react'
import { Link } from 'react-router'
import { CampoArchivos, ListaArchivos } from '@/shared/components/Archivos'
import { Formulario } from '@/shared/components/Formulario'
import { TEMAS_MATE } from '@/shared/constantes'
import type { Archivo, Envio, Persona } from '@/shared/tipos'
import { leerTarea, type Leida } from '@/shared/lib/temas'
import type { Material } from '../service/sesionesService'

function LecturaAgente({ tema, datos }: Leida) {
  if (!tema) return <p role="status">Escribe las indicaciones y buscaré el tema. Si la tarea está en un PDF, una imagen o Word, elige tú el tema.</p>
  return <p role="status">En las indicaciones encontré el tema <b>{TEMAS_MATE[tema].toLowerCase()}</b>{datos.length > 0 && `. No usaré estos ejercicios en los ejemplos: ${datos.join('; ')}`}. Cambia el tema si no es correcto.</p>
}

/* Cualquier curso puede usar una lectura aprobada. Matemática, además, tiene los temas que el agente practica con ejercicios.
   minimo: no se crea una tarea que ya venció. */
interface Props { material: Material | null; curso: string; lecturas: Persona[]; vence: string; minimo: string; alGuardar: Envio; alCancelar: () => void; alAbrirArchivo: (a: Archivo) => void; alQuitarArchivo: (a: Archivo) => void }
export function FormTarea({ material: m, curso, lecturas, vence, minimo, alGuardar, alCancelar, alAbrirArchivo, alQuitarArchivo }: Props) {
  const mate = curso === 'Matemática', [texto, setTexto] = useState(m?.texto ?? ''), [elegido, setElegido] = useState<string | null>(m ? m.tarea?.tema ?? '' : null)
  const leida = leerTarea(texto), tema = elegido ?? (mate ? leida.tema : null) ?? '', actual = m?.tarea?.lectura, opciones = actual && !lecturas.some(l => l.id === actual.id) ? [actual, ...lecturas] : lecturas
  return <Formulario className="hoja form" boton={m ? 'Guardar cambios' : 'Crear tarea'} alEnviar={alGuardar} alCancelar={alCancelar}>
    <label className="campo">Título<input name="titulo" required maxLength={80} defaultValue={m?.titulo} autoFocus /></label>
    <label className="campo">Indicaciones<textarea name="texto" rows={5} required maxLength={3000} value={texto} onChange={e => setTexto(e.target.value)} /></label>
    {m && <ListaArchivos archivos={m.archivos} alAbrir={alAbrirArchivo} alQuitar={alQuitarArchivo} />}
    <CampoArchivos titulo={m?.archivos.length ? 'Agregar archivos' : 'Archivos (opcional)'} deClase />
    <div className="dos"><label className="campo">Se entrega hasta<input type="date" name="vence" required defaultValue={m?.tarea?.vence ?? vence} min={m ? undefined : minimo} /></label>
      <label className="campo">Calificación<select name="conNota" defaultValue={m && !m.tarea?.conNota ? '' : '1'}><option value="1">Con nota</option><option value="">Sin nota</option></select></label></div>
    <fieldset><legend>Ayuda del agente</legend>{mate && tema !== 'lectura' && <LecturaAgente {...leida} />}
      <div className="dos"><label className="campo">El agente ayuda con<select name="tema" value={tema} onChange={e => setElegido(e.target.value)}><option value="">Nada, sin tutorial</option><option value="lectura">Una lectura y sus preguntas</option>
        {mate && Object.entries(TEMAS_MATE).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
        {tema === 'lectura' && opciones.length > 0 && <label className="campo">Lectura<select name="lectura" defaultValue={actual?.id ?? ''} required><option value="">Elige una</option>{opciones.map(l => <option key={l.id} value={l.id}>{l.nombre}</option>)}</select></label>}
        {tema && <label className="campo">El alumno entrega<select name="entrega" defaultValue={m?.tarea?.entrega ?? (tema === 'lectura' ? 'ejercicios' : 'archivo')} key={tema === 'lectura' ? 'l' : 'm'}><option value="archivo">Su trabajo (texto o archivos)</option><option value="ejercicios">{tema === 'lectura' ? 'Las preguntas de la lectura' : 'Los ejercicios del agente'}</option><option value="ambos">{tema === 'lectura' ? 'Su trabajo y las preguntas' : 'Su trabajo y los ejercicios'}</option></select></label>}
        {tema && tema !== 'lectura' && <label className="campo">Número de ejercicios<input type="number" name="ejercicios" min={1} max={10} defaultValue={m?.tarea?.ejercicios ?? 5} /></label>}</div>
      {tema === 'lectura' && <p>{opciones.length ? 'El agente responderá solo con lo que dice esa lectura.' : 'Todavía no tienes lecturas aprobadas para este curso.'} <Link to={`/recurso/nuevo?curso=${encodeURIComponent(curso)}`}>Crear una lectura</Link></p>}</fieldset></Formulario>
}
