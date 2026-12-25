import { Formulario } from '@/shared/components/Formulario'
import type { Envio } from '@/shared/tipos'

export function FormCalendario({ anio, inicios, alGuardar }: { anio: number; inicios: string[]; alGuardar: Envio }) {
  return <Formulario key={anio + inicios.join()} boton="Guardar calendario" alEnviar={alGuardar}>
    <p>Cada bimestre tiene nueve semanas de clase. Escribe el lunes en que empieza cada uno.</p>
    <div className="dos">{inicios.map((f, i) => <label className="campo" key={i}>{i + 1}.º bimestre<input type="date" name="inicio" required defaultValue={f} min={`${anio}-01-01`} max={`${anio}-12-31`} /></label>)}</div></Formulario>
}
