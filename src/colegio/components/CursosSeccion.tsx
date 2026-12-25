import { FichaCurso } from '@/shared/components/Dibujos'
import { CURSOS_CONOCIDOS } from '@/shared/lib/colores'
import { Formulario } from '@/shared/components/Formulario'
import { Vacio } from '@/shared/components/Piezas'
import type { Curso, Envio, Persona } from '@/shared/tipos'

interface Props { cursos: Curso[]; docentes: Persona[]; alCrear: Envio; alCambiarDocente: (curso: Curso, docente: string) => void; alQuitar: (curso: Curso) => void }
export function CursosSeccion({ cursos, docentes, alCrear, alCambiarDocente, alQuitar }: Props) {
  return <>{cursos.length ? <table className="tabla apila"><thead><tr><th scope="col">Curso</th><th scope="col">Docente</th><th scope="col">Acción</th></tr></thead><tbody>{cursos.map(c => <tr key={c.id}>
    <th scope="row"><span className="fila-e"><FichaCurso curso={c.nombre} />{c.nombre}</span></th>
    <td data-t="Docente"><select aria-label={`Docente de ${c.nombre}`} value={c.docenteId} onChange={e => alCambiarDocente(c, e.target.value)}>
      {!docentes.some(d => d.id === c.docenteId) && <option value={c.docenteId}>{c.docente}</option>}{docentes.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}</select></td>
    <td data-t="Acción"><button className="btn" onClick={() => alQuitar(c)}>Quitar</button></td></tr>)}</tbody></table> : <Vacio>Esta sección todavía no tiene cursos.</Vacio>}
    <Formulario key={cursos.length} className="form suelta" boton="Agregar curso" alEnviar={alCrear}><h3>Agregar un curso</h3><div className="dos">
      <label className="campo">Curso<input name="nombre" list="cursos-conocidos" required maxLength={60} /></label>
      <label className="campo">Docente<select name="docente" defaultValue=""><option value="">Elige un docente</option>{docentes.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}</select></label>
      <label className="campo">Se organiza por<select name="periodo" defaultValue="bimestre"><option value="mes">Mes</option><option value="bimestre">Bimestre</option><option value="trimestre">Trimestre</option></select></label></div>
      <datalist id="cursos-conocidos">{CURSOS_CONOCIDOS.filter(n => !cursos.some(c => c.nombre === n)).map(n => <option key={n} value={n} />)}</datalist></Formulario></>
}
