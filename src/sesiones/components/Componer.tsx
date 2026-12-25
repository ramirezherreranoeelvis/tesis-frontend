import { CampoArchivos } from '@/shared/components/Archivos'
import { Formulario } from '@/shared/components/Formulario'
import { Icono } from '@/shared/components/Icono'
import type { Archivo, Persona, TipoMaterial } from '@/shared/tipos'
import type { Material } from '../service/sesionesService'
import { FormTarea } from './FormTarea'

const BOTONES: [TipoMaterial, string][] = [['nota', 'Escribir nota'], ['archivo', 'Subir archivos'], ['tarea', 'Crear tarea'], ['calificacion', 'Poner notas']]
export interface Abierto { tipo: TipoMaterial; material: Material | null }
export type Guardar = (tipo: TipoMaterial, id: string | null, d: FormData) => Promise<string>

/* Lo que el docente agrega a una sesión. Solo un formulario abierto a la vez. */
interface Props { abierto: Abierto | null; curso: string; lecturas: Persona[]; vence: string; minimo: string; alAlternar: (a: Abierto | null) => void; alGuardar: Guardar; alAbrirArchivo: (a: Archivo) => void; alQuitarArchivo: (a: Archivo) => void }
export function Componer({ abierto, curso, lecturas, vence, minimo, alAlternar, alGuardar, alAbrirArchivo, alQuitarArchivo }: Props) {
  const cerrar = () => alAlternar(null), m = abierto?.material ?? null, comun = { className: 'hoja form', alCancelar: cerrar }
  const guardar = async (d: FormData) => { const error = await alGuardar(abierto!.tipo, m?.id ?? null, d); if (!error) cerrar(); return error }
  return <div className="componer"><div className="acc">{BOTONES.map(([tipo, texto]) => <button className="btn" key={tipo} aria-expanded={abierto?.tipo === tipo && !m} onClick={() => abierto?.tipo === tipo && !m ? cerrar() : alAlternar({ tipo, material: null })}><Icono nombre={tipo} tamano={20} />{texto}</button>)}</div>
    {abierto?.tipo === 'nota' && <Formulario key={m?.id ?? 'nueva'} {...comun} boton={m ? 'Guardar cambios' : 'Publicar nota'} alEnviar={guardar}><label className="campo">Nota para la clase<textarea name="texto" rows={4} required maxLength={3000} defaultValue={m?.texto} autoFocus /></label></Formulario>}
    {abierto?.tipo === 'archivo' && <Formulario {...comun} boton="Subir archivos" alEnviar={guardar}><CampoArchivos titulo="Archivos" obligatorio deClase /></Formulario>}
    {abierto?.tipo === 'calificacion' && <Formulario {...comun} boton="Continuar" alEnviar={guardar}><label className="campo">¿Qué vas a calificar?<input name="titulo" required maxLength={80} placeholder="Exposición, participación, examen" autoFocus /></label><p>Los alumnos no entregan nada. Tú escribes las notas directamente.</p></Formulario>}
    {abierto?.tipo === 'tarea' && <FormTarea key={m?.id ?? 'nueva'} material={m} curso={curso} lecturas={lecturas} vence={vence} minimo={minimo} alGuardar={guardar} alCancelar={cerrar} alAbrirArchivo={alAbrirArchivo} alQuitarArchivo={alQuitarArchivo} />}</div>
}
