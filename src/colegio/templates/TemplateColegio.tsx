import { useState } from 'react'
import { Cabecera, Caja, Vacio } from '@/shared/components/Piezas'
import { VentanaForm } from '@/shared/components/Ventana'
import { ALUMNOS, CLASES, CURSOS } from '@/shared/datosPrueba'
import { plural } from '@/shared/lib/texto'
import type { Clase, Curso, Envio, Seccion } from '@/shared/tipos'
import { CursosSeccion } from '../components/CursosSeccion'
import { EditorHorario } from '../components/EditorHorario'
import { FormCalendario } from '../components/FormCalendario'
import type { Colegio } from '../service/colegioService'

const COLEGIO: Colegio = { anio: 2026, anios: [2027, 2026], secciones: [CURSOS[0].seccion], cursos: CURSOS, alumnos: ALUMNOS, clases: CLASES, docentes: [{ id: 'd1', nombre: 'Carmen Salas Ríos' }, { id: 'd2', nombre: 'Jorge Paredes Luna' }], inicios: ['2026-03-16', '2026-05-25', '2026-08-10', '2026-10-19'] }
const nada = () => {}, bien = async () => ''

interface Props {
  colegio?: Colegio; seccion?: Seccion | null; alElegirAnio?: (anio: number) => void; alElegirSeccion?: (id: string) => void
  alCrearSeccion?: Envio; alQuitarSeccion?: (s: Seccion) => Promise<string>; alCrearCurso?: Envio; alCambiarDocente?: (c: Curso, docente: string) => void
  alQuitarCurso?: (c: Curso) => Promise<string>; alPonerClase?: (clase: Clase | null, curso: string, lugar: { dia: number; inicio: string; fin: string }) => void; alGuardarCalendario?: Envio
}
export default function TemplateColegio({ colegio = COLEGIO, seccion = COLEGIO.secciones[0], alElegirAnio = nada, alElegirSeccion = nada, alCrearSeccion = bien, alQuitarSeccion = bien, alCrearCurso = bien, alCambiarDocente = nada, alQuitarCurso = bien, alPonerClase = nada, alGuardarCalendario = bien }: Props) {
  const [ventana, setVentana] = useState<'nueva' | 'quitar' | Curso | null>(null), cerrar = () => setVentana(null)
  const cursos = colegio.cursos.filter(c => c.seccion.id === seccion?.id), alumnos = colegio.alumnos.filter(a => a.seccionId === seccion?.id)
  return <><Cabecera titulo="Colegio" sub="Arma las secciones, los cursos y el horario de cada año.">
    <label className="campo corto">Año<select value={colegio.anio} onChange={e => alElegirAnio(Number(e.target.value))}>{colegio.anios.map(a => <option key={a}>{a}</option>)}</select></label></Cabecera>
    <div className="chips" role="group" aria-label="Secciones">{colegio.secciones.map(s => <button className="chip" key={s.id} aria-pressed={s.id === seccion?.id} onClick={() => alElegirSeccion(s.id)}>{s.nombre}</button>)}
      <button className="btn" onClick={() => setVentana('nueva')}>Crear sección</button></div>
    <div className="lista">
      {seccion ? <><Caja titulo={`Cursos de ${seccion.nombre}`}><div className="titulo-acc"><p>{alumnos.length ? plural(alumnos.length, 'alumno', 'alumnos') : 'Sin alumnos. Se asignan al validar su cuenta en Accesos.'}</p><button className="btn" onClick={() => setVentana('quitar')}>Quitar sección</button></div>
        <CursosSeccion cursos={cursos} docentes={colegio.docentes} alCrear={alCrearCurso} alCambiarDocente={alCambiarDocente} alQuitar={setVentana} /></Caja>
        <Caja titulo={`Horario de ${seccion.nombre}`}><EditorHorario clases={colegio.clases.filter(c => c.curso.seccion.id === seccion.id)} cursos={cursos} alPoner={alPonerClase} /></Caja></>
        : <section className="hoja"><Vacio>Todavía no hay secciones en {colegio.anio}. Crea la primera, por ejemplo «6.º A».</Vacio></section>}
      <Caja titulo={`Calendario de ${colegio.anio}`}><FormCalendario anio={colegio.anio} inicios={colegio.inicios} alGuardar={alGuardarCalendario} /></Caja></div>
    {ventana === 'nueva' && <VentanaForm titulo={`Crear una sección en ${colegio.anio}`} boton="Crear" alAceptar={alCrearSeccion} alCerrar={cerrar}><label className="campo">Nombre<input name="nombre" required maxLength={20} placeholder="6.º A" /></label></VentanaForm>}
    {ventana === 'quitar' && seccion && <VentanaForm titulo={`¿Quitar la sección ${seccion.nombre}?`} boton="Quitar" alAceptar={() => alQuitarSeccion(seccion)} alCerrar={cerrar}><p>Solo se puede quitar si no tiene cursos ni alumnos.</p></VentanaForm>}
    {ventana && typeof ventana === 'object' && <VentanaForm titulo={`¿Quitar ${ventana.nombre} de ${ventana.seccion.nombre}?`} boton="Quitar" alAceptar={() => alQuitarCurso(ventana)} alCerrar={cerrar}><p>También se quita del horario. Si el docente ya subió material, no se podrá quitar.</p></VentanaForm>}</>
}
