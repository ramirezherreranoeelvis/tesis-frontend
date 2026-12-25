import { ListaArchivos } from '@/shared/components/Archivos'
import { Caja, CabeceraCurso, Parrafo } from '@/shared/components/Piezas'
import { fechaLarga } from '@/shared/lib/fechas'
import type { Archivo } from '@/shared/tipos'
import type { Tarea } from '../service/tareasService'

export function EncabezadoTarea({ tarea: t }: { tarea: Tarea }) {
  return <CabeceraCurso curso={t.curso.nombre} titulo={t.titulo} sub={`Hasta el ${fechaLarga(t.vence)}. ${t.conNota ? 'Con nota' : 'Sin nota'}.`} volver={{ a: `/curso/${t.curso.id}/sesion/${t.semana}`, texto: `${t.curso.nombre}, sesión ${t.semana}` }} />
}
export function CardIndicaciones({ tarea, alAbrirArchivo }: { tarea: Tarea; alAbrirArchivo: (a: Archivo) => void }) {
  return <Caja titulo="Indicaciones"><Parrafo>{tarea.texto}</Parrafo><ListaArchivos archivos={tarea.archivos} alAbrir={alAbrirArchivo} /></Caja>
}
