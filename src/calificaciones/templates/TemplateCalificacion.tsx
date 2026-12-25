import { useState } from 'react'
import { CabeceraCurso, LetraNota, Vacio } from '@/shared/components/Piezas'
import { VentanaForm } from '@/shared/components/Ventana'
import { ESCALA } from '@/shared/constantes'
import { ALUMNOS, CURSO } from '@/shared/datosPrueba'
import type { Envio } from '@/shared/tipos'
import { TablaNotas, type Poner } from '../components/TablaNotas'
import type { Calificacion } from '../service/calificacionesService'

const CALIFICACION: Calificacion = { id: 'k1', titulo: 'Participación en clase', publicada: false, curso: CURSO, semana: 28, criterios: ['Comprende el problema', 'Representa las cantidades', 'Calcula con orden'], filas: ALUMNOS.map((alumno, i) => ({ alumno, nota: i ? 'A' : null, comentario: '', criterios: i ? [1, 3] : null })) }

interface Props { calificacion?: Calificacion; dueno?: boolean; familia?: boolean; alPoner?: Poner; alPublicar?: () => void; alGuardarCriterios?: Envio }
export default function TemplateCalificacion({ calificacion: k = CALIFICACION, dueno = true, familia = false, alPoner = () => {}, alPublicar = () => {}, alGuardarCriterios = async () => '' }: Props) {
  const suya = k.filas[0], [editando, setEditando] = useState(false)
  return <><CabeceraCurso curso={k.curso.nombre} titulo={k.titulo} volver={{ a: `/curso/${k.curso.id}/sesion/${k.semana}`, texto: `${k.curso.nombre}, sesión ${k.semana}` }}
    sub={familia ? 'Nota directa, sin entrega' : k.publicada ? 'Los alumnos y sus padres ya ven estas notas.' : 'Borrador: los alumnos aún no ven estas notas.'}>{dueno && <div className="acc">{!k.publicada && <button className="btn pri" onClick={alPublicar}>Publicar notas</button>}<button className="btn" onClick={() => setEditando(true)}>{k.criterios.length ? 'Cambiar rúbrica' : 'Agregar rúbrica'}</button></div>}</CabeceraCurso>
    <section className="hoja">{!suya ? <Vacio>Esta sección todavía no tiene alumnos.</Vacio> : familia ? <><p className="fila-e"><LetraNota nota={suya.nota} /> {suya.nota ? ESCALA[suya.nota] : 'Sin nota'}</p>{k.criterios.length > 0 && suya.criterios && <ul className="logros">{k.criterios.map((c, i) => <li key={c}>{suya.criterios!.includes(i + 1) ? '✓ Logrado' : 'Por lograr'}: {c}</li>)}</ul>}<p>{suya.comentario}</p></> : <TablaNotas filas={k.filas} criterios={k.criterios} dueno={dueno} alPoner={alPoner} />}</section>
    {editando && <VentanaForm titulo="Rúbrica" boton="Guardar" alAceptar={alGuardarCriterios} alCerrar={() => setEditando(false)}><label className="campo">Criterios, uno por línea<textarea name="criterios" rows={6} maxLength={1200} defaultValue={k.criterios.join('\n')} /><small>Hasta 10. Si cambias el orden después de evaluar, revisa lo que ya marcaste.</small></label></VentanaForm>}</>
}
