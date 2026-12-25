import { Formulario } from '@/shared/components/Formulario'
import type { Envio } from '@/shared/tipos'
import type { Destinos } from '../service/avisosService'

export function FormAviso({ destinos: d, alEnviar }: { destinos: Destinos; alEnviar: Envio }) {
  return <Formulario className="hoja form" boton="Enviar" alEnviar={alEnviar}>
    <label className="campo">Para<select name="para">{d.secciones.map(s => <option key={s.valor} value={s.valor}>{s.texto}</option>)}{d.docentes && <option value="docentes">Todos los docentes</option>}
      {d.alumnos.length > 0 && <optgroup label="Padres de un alumno">{d.alumnos.map(a => <option key={a.valor} value={a.valor}>{a.texto}</option>)}</optgroup>}</select></label>
    <label className="campo">Título<input name="titulo" required maxLength={90} /></label><label className="campo">Mensaje<textarea name="texto" rows={4} required maxLength={2000} /></label>
    <label className="check"><input type="checkbox" name="reporte" />Adjuntar el reporte de avance de cada hijo</label></Formulario>
}
