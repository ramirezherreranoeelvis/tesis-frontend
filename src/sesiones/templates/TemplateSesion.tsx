import { useState } from 'react'
import { Link } from 'react-router'
import type { ArchivoAbierto } from '@/shared/archivos/archivosManager'
import { VisorArchivo } from '@/shared/components/Archivos'
import { CabeceraCurso, Vacio } from '@/shared/components/Piezas'
import { VentanaForm } from '@/shared/components/Ventana'
import { CURSO } from '@/shared/datosPrueba'
import { enlaceCurso } from '@/shared/lib/comunService'
import { fechaCorta } from '@/shared/lib/fechas'
import type { Archivo, Envio } from '@/shared/tipos'
import { Componer, type Abierto, type Guardar } from '../components/Componer'
import { MaterialCard } from '../components/MaterialCard'
import type { Material, SesionCurso } from '../service/sesionesService'

const BASE: Material = { id: 'm1', tipo: 'nota', titulo: '', texto: 'Trae tu cuaderno y colores.', publicado: true, fecha: '2026-11-02', archivos: [], estado: null, nota: null, tarea: null }
const SESION: SesionCurso = { id: 's30', curso: CURSO, semana: 30, titulo: 'Ecuaciones', inicio: '2026-11-02', lecturas: [{ id: 'r1', nombre: 'Los chasquis' }], materiales: [BASE,
  { ...BASE, id: 't1', tipo: 'tarea', titulo: 'Halla el valor de x', estado: 'pendiente', tarea: { vence: '2026-11-06', conNota: true, entrega: 'archivo', tema: 'ecuacion', ejercicios: 5, lectura: null, entregaron: 2, total: 8 } }] }
const NOMBRE = { nota: 'esta nota', archivo: 'estos archivos', tarea: '', calificacion: '' }
const nada = () => {}, bien = async () => ''

interface Props {
  sesion?: SesionCurso; dueno?: boolean; familia?: boolean; vence?: string; minimo?: string; visor?: ArchivoAbierto | null; alCerrarVisor?: () => void; alAbrirArchivo?: (a: Archivo) => void
  alGuardar?: Guardar; alRenombrar?: Envio; alQuitar?: (m: Material) => Promise<string>; alQuitarArchivo?: (a: Archivo) => void
}
export default function TemplateSesion({ sesion = SESION, dueno = false, familia = true, vence = '', minimo = '', visor = null, alCerrarVisor = nada, alAbrirArchivo = nada, alGuardar = bien, alRenombrar = bien, alQuitar = bien, alQuitarArchivo = nada }: Props) {
  const [abierto, setAbierto] = useState<Abierto | null>(null), [quita, setQuita] = useState<Material | null>(null), [renombra, setRenombra] = useState(false)
  const { curso, materiales } = sesion
  /* Al quitar un archivo la sesión se vuelve a leer: el formulario usa siempre el material más nuevo. */
  const vigente = abierto?.material ? { ...abierto, material: materiales.find(m => m.id === abierto.material?.id) ?? abierto.material } : abierto
  const editar = (m: Material) => { setAbierto({ tipo: m.tipo, material: m }); scrollTo({ top: 0, behavior: 'smooth' }) }
  return <><CabeceraCurso curso={curso.nombre} titulo={sesion.titulo} sub={`Sesión ${sesion.semana}${sesion.inicio && `, semana del ${fechaCorta(sesion.inicio)}`}`} volver={enlaceCurso(curso)}>
    <Link className="btn" to={`/curso/${curso.id}/sesion/${sesion.semana}/practica`}>Practicar con el agente</Link>{dueno && <button className="btn" onClick={() => setRenombra(true)}>Cambiar título</button>}</CabeceraCurso>
    {dueno && <Componer abierto={vigente} curso={curso.nombre} lecturas={sesion.lecturas} vence={vence} minimo={minimo} alAlternar={setAbierto} alGuardar={alGuardar} alAbrirArchivo={alAbrirArchivo} alQuitarArchivo={alQuitarArchivo} />}
    {materiales.length ? <div className="lista">{materiales.map(m => <MaterialCard key={m.id} material={m} dueno={dueno} familia={familia} alAbrirArchivo={alAbrirArchivo} alEditar={() => editar(m)} alQuitar={() => setQuita(m)} />)}</div>
      : <Vacio>{dueno ? 'Esta sesión está vacía. Agrega algo con los botones de arriba.' : 'El docente todavía no ha subido material a esta sesión.'}</Vacio>}
    {renombra && <VentanaForm titulo="Cambiar título" boton="Guardar" alAceptar={alRenombrar} alCerrar={() => setRenombra(false)}><label className="campo">Título de la sesión<input name="titulo" maxLength={80} defaultValue={sesion.titulo} /><small>Si lo dejas vacío, vuelve el título del temario.</small></label></VentanaForm>}
    {quita && <VentanaForm titulo={`¿Quitar ${quita.titulo ? `«${quita.titulo}»` : NOMBRE[quita.tipo]}?`} boton="Quitar" alAceptar={() => alQuitar(quita)} alCerrar={() => setQuita(null)}>
      <p>{quita.tarea?.entregaron ? 'También se borran las entregas y las notas de los alumnos. ' : quita.tipo === 'calificacion' ? 'También se borran las notas que pusiste. ' : ''}No se puede deshacer.</p></VentanaForm>}
    <VisorArchivo visor={visor} alCerrar={alCerrarVisor} /></>
}
