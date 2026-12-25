import type { FilaBarra } from '@/shared/components/Piezas'
import { ESCALA, NOTAS, ROLES } from '@/shared/constantes'
import { avanceDe, cursoConSeccion, cursosDeAlumno, elegirAnio, enlaceNota, porCalificar } from '@/shared/lib/comunService'
import { diaSemana, fechaCorta, fechaTitulo, hoy } from '@/shared/lib/fechas'
import { agrupar, plural, primerNombre } from '@/shared/lib/texto'
import type { Alumno, Clase, Curso, EstadoTarea, Nota, NotaPuesta, Perfil, Persona, Rol, Seccion, Seguimiento } from '@/shared/tipos'
import type { CuentaFila } from '../api/panelApi'

export interface Bienvenida { titulo: string; dia: string; mensaje: string; boton: { a: string; texto: string } | null }
export interface FilaPanel { id: string; enlace: string; curso: string; titulo: string; detalle: string; estado?: EstadoTarea; nota?: Nota; cuenta?: string }
export interface ClaseHoy { id: string; inicio: string; fin: string; curso: string; texto: string; enlace: string }
export interface Ayuda { id: string; nombre: string; detalle: string; enlace: string }
export interface PanelFamilia extends Bienvenida { padre: boolean; tareas: FilaPanel[]; clases: ClaseHoy[]; avance: FilaBarra[]; notas: FilaPanel[] }
export interface PanelDocente extends Bienvenida { revisar: FilaPanel[]; clases: ClaseHoy[]; entregas: FilaBarra[]; ayuda: Ayuda[] }
export interface PanelDirector extends Bienvenida { secciones: Seccion[]; seccion: string; avance: FilaBarra[]; accesos: { id: string; nombre: string; rol: string }[]; notas: FilaBarra[]; ayuda: Ayuda[] }

const saludo = (p: Persona) => `Hola, ${primerNombre(p.nombre)}`
export const delAnio = <T,>(lista: T[], anio: (x: T) => number): T[] => { const a = elegirAnio(lista.map(anio)); return lista.filter(x => anio(x) === a) }
export const cursosVistos = (cursos: Curso[], alumnos: Alumno[], alumno: Persona | null) => alumno ? cursosDeAlumno(cursos, alumnos, alumno.id) : cursos
const clasesDeHoy = (clases: Clase[], cursos: Curso[], texto: (c: Curso) => string): ClaseHoy[] => clases
  .filter(c => c.dia === diaSemana(hoy()) && cursos.some(x => x.id === c.curso.id)).sort((a, b) => a.inicio.localeCompare(b.inicio))
  .map(c => ({ id: c.id, inicio: c.inicio, fin: c.fin, curso: c.curso.nombre, texto: texto(c.curso), enlace: `/curso/${c.curso.id}` }))

export function panelSinAlumno(perfil: Perfil): PanelFamilia {
  return { titulo: saludo(perfil), dia: fechaTitulo(hoy()), mensaje: 'El director todavía no ha relacionado tu cuenta con un alumno.', boton: null, padre: true, tareas: [], clases: [], avance: [], notas: [] }
}
export function armarFamilia(perfil: Perfil, alumno: Persona, cursos: Curso[], filas: Seguimiento[], notas: NotaPuesta[], clases: Clase[]): PanelFamilia {
  const padre = perfil.rol === 'padre', quien = primerNombre(alumno.nombre), curso = new Map(cursos.map(c => [c.id, c.nombre])), porCurso = agrupar(filas, f => f.cursoId)
  const faltan = filas.filter(f => !f.entregadoEn), sigue = faltan[0], atrasadas = faltan.filter(f => f.estado === 'atrasada').length
  let mensaje = padre ? `${quien} está al día con sus tareas.` : 'Estás al día. ¡Buen trabajo!'
  if (sigue && padre) mensaje = atrasadas ? `${quien} tiene ${plural(atrasadas, 'tarea atrasada', 'tareas atrasadas')}.` : `${quien} tiene ${plural(faltan.length, 'tarea por entregar', 'tareas por entregar')}.`
  if (sigue && !padre) mensaje = `${atrasadas ? 'Todavía puedes entregar' : 'Lo siguiente es'} «${sigue.titulo}», de ${curso.get(sigue.cursoId)}.`
  return {
    titulo: padre ? `Así va ${quien}` : saludo(perfil), dia: fechaTitulo(hoy()), mensaje, padre, boton: sigue ? { a: `/tarea/${sigue.tareaId}`, texto: padre ? 'Ver la tarea' : 'Empezar ahora' } : null,
    tareas: faltan.map(f => ({ id: f.tareaId, enlace: `/tarea/${f.tareaId}`, curso: curso.get(f.cursoId) ?? '', titulo: f.titulo, detalle: `${curso.get(f.cursoId)}, hasta el ${fechaCorta(f.vence)}`, estado: f.estado })),
    clases: clasesDeHoy(clases, cursos, c => c.nombre),
    avance: cursos.map(c => { const { hechas, total } = avanceDe(porCurso.get(c.id) ?? []); return { id: c.id, nombre: c.nombre, curso: c.nombre, enlace: `/curso/${c.id}`, valor: total ? `${hechas} de ${total}` : 'Sin tareas', parte: total ? hechas / total : 0 } }),
    notas: notas.filter(n => n.alumnoId === alumno.id).slice(0, 5).map(n => ({ id: n.materialId, enlace: enlaceNota(n), curso: curso.get(n.cursoId) ?? '', titulo: n.titulo, detalle: curso.get(n.cursoId) ?? '', nota: n.nota })),
  }
}

/* Quién necesita ayuda: dos o más atrasos, o la mitad o más de los ejercicios de una tarea por repasar. */
function necesitanAyuda(alumnos: Alumno[], filas: Seguimiento[]): Ayuda[] {
  const nombre = new Map(alumnos.map(a => [a.id, a.nombre]))
  return [...agrupar(filas, f => f.alumnoId)].flatMap(([id, suyas]) => {
    const atrasadas = suyas.filter(f => f.estado === 'atrasada'), repasar = suyas.filter(f => f.ejercicios && f.bien * 2 <= f.ejercicios)
    if ((atrasadas.length < 2 && !repasar.length) || !nombre.has(id)) return []
    const detalle = [repasar.length ? `Por repasar: «${repasar[0].titulo}»` : '', atrasadas.length ? plural(atrasadas.length, 'tarea atrasada', 'tareas atrasadas') : ''].filter(Boolean).join('. ')
    return [{ id, nombre: nombre.get(id)!, detalle, enlace: `/tarea/${(repasar[0] ?? atrasadas[0]).tareaId}`, peso: repasar.length * 100 + atrasadas.length }]
  }).sort((a, b) => b.peso - a.peso).slice(0, 6)
}
export function armarDocente(perfil: Perfil, cursos: Curso[], alumnos: Alumno[], filas: Seguimiento[], clases: Clase[]): PanelDocente {
  const curso = new Map(cursos.map(c => [c.id, c])), tareas = [...agrupar(filas, f => f.tareaId).values()]
  const revisar = tareas.map(l => ({ l, n: l.filter(porCalificar).length })).filter(x => x.n), total = revisar.reduce((s, x) => s + x.n, 0)
  return {
    titulo: saludo(perfil), dia: fechaTitulo(hoy()), mensaje: total ? `Tienes ${plural(total, 'entrega', 'entregas')} por calificar.` : 'No tienes entregas por calificar.',
    boton: total ? { a: `/tarea/${revisar[0].l[0].tareaId}`, texto: 'Empezar a calificar' } : null,
    revisar: revisar.map(({ l: [t], n }) => { const c = curso.get(t.cursoId)!; return { id: t.tareaId, enlace: `/tarea/${t.tareaId}`, curso: c.nombre, titulo: t.titulo, detalle: cursoConSeccion(c), cuenta: plural(n, 'entrega', 'entregas') } }),
    clases: clasesDeHoy(clases, cursos, cursoConSeccion),
    entregas: tareas.sort((a, b) => b[0].vence.localeCompare(a[0].vence)).slice(0, 5).map(l => { const c = curso.get(l[0].cursoId)!, n = l.filter(f => f.entregadoEn).length; return { id: l[0].tareaId, nombre: `${l[0].titulo} (${c.seccion.nombre})`, curso: c.nombre, enlace: `/tarea/${l[0].tareaId}`, valor: `${n} de ${l.length}`, parte: n / l.length } }),
    ayuda: necesitanAyuda(alumnos, filas),
  }
}
export function armarDirector(perfil: Perfil, secciones: Seccion[], seccion: string, cursos: Curso[], alumnos: Alumno[], filas: Seguimiento[], notas: NotaPuesta[], cuentas: CuentaFila[]): PanelDirector {
  const activos = (r: Rol) => cuentas.filter(c => c.rol === r && c.estado === 'activo').length, pendientes = cuentas.filter(c => c.estado === 'pendiente'), porCurso = agrupar(filas, f => f.cursoId)
  const cuantas = NOTAS.map(k => ({ k, n: notas.filter(x => x.nota === k).length })), mayor = Math.max(1, ...cuantas.map(x => x.n))
  return {
    titulo: saludo(perfil), dia: fechaTitulo(hoy()), secciones, seccion,
    mensaje: `Hay ${plural(activos('alumno'), 'alumno', 'alumnos')}, ${plural(activos('docente'), 'docente', 'docentes')} y ${plural(activos('padre'), 'padre o madre', 'padres y madres')} con acceso.`,
    boton: pendientes.length ? { a: '/accesos', texto: `Validar ${plural(pendientes.length, 'acceso', 'accesos')}` } : secciones.length ? null : { a: '/colegio', texto: 'Crear la primera sección' },
    avance: cursos.map(c => { const { hechas, total } = avanceDe(porCurso.get(c.id) ?? []); return { id: c.id, nombre: c.nombre, curso: c.nombre, enlace: `/curso/${c.id}`, valor: total ? `${Math.round(hechas / total * 100)} %` : 'Sin tareas', parte: total ? hechas / total : 0 } }),
    accesos: pendientes.slice(0, 6).map(c => ({ id: c.id, nombre: c.nombre, rol: ROLES[c.rol] })),
    notas: notas.length ? cuantas.map(({ k, n }) => ({ id: k, nombre: `${k}, ${ESCALA[k].toLowerCase()}`, valor: String(n), parte: n / mayor })) : [],
    ayuda: necesitanAyuda(alumnos, filas),
  }
}
