import { buscarEnFuentes } from '@/shared/agente/busquedaService'
import type { Evento } from '@/shared/agente/avanceService'
import type { Explicacion } from '@/shared/agente/iaService'
import { plural, sinTildes } from '@/shared/lib/texto'
import type { Ejercicio, EstadoEtapa } from '@/shared/tipos'
import { diagnosticar, enTexto, esCorrecta, nuevaPractica, nuevoEjemplo } from './ejerciciosService'
import { crearFormula, DEFINICIONES, explicar, VISTAS } from './explicacionService'
import { crearGuia } from './guiaService'
import type { Accion, Bloque, Configuracion, EstadoTutor, Escena, Paso, Recurso, Respuesta } from './tutorTipos'

/* El agente: un motor de reglas. La IA, si está encendida, solo intenta las dudas que ellas no resolvieron (R17). Recibe el estado y lo que hizo el alumno, y devuelve el estado nuevo.
   Cada regla tiene su nombre porque queda en la bitácora de la tesis. */
type Vista = Omit<Escena, 'id'>
const vista = (disposicion: Escena['disposicion'], mensaje: string, bloques: Bloque[], tono: Escena['tono'] = ''): Vista => ({ disposicion, mensaje, tono, bloques })

const practica = (e: EstadoTutor): Bloque => ({ tipo: 'practica', practica: e.practica })
const guia = (e: EstadoTutor): Bloque => ({ tipo: 'guia', guia: crearGuia(e.config.tema, e.ejemplo) })
const formula = (e: EstadoTutor): Bloque => ({ tipo: 'formula', formula: crearFormula(e.config.tema, e.ejemplo) })
const dibujo = (e: EstadoTutor): Bloque => {
  const { tema } = e.config, v = VISTAS[tema][e.vista % VISTAS[tema].length]
  return { tipo: 'dibujo', vista: v, datos: e.ejemplo, formula: crearFormula(tema, e.ejemplo), explicacion: explicar(tema, v, e.ejemplo) }
}
/* En la primera etapa solo se mira: ahí nunca aparece un ejercicio. */
const mostrar = (e: EstadoTutor, v: Vista): EstadoTutor => ({ ...e, escena: { ...v, id: e.escena.id + 1, bloques: e.etapa === 1 && v.bloques.length > 1 ? v.bloques.filter(b => b.tipo !== 'practica') : v.bloques } })
const paso = (estado: EstadoTutor, regla: string, detalle: Evento['detalle'] = {}, mas: Partial<Paso> = {}): Paso =>
  ({ estado, eventos: regla ? [{ regla, detalle: { etapa: String(estado.etapa), ...detalle } }] : [], dudas: [], avanzo: false, ...mas })
const juntar = (antes: Paso, despues: Paso): Paso => ({ estado: despues.estado, eventos: [...antes.eventos, ...despues.eventos], dudas: [...antes.dudas, ...despues.dudas], avanzo: antes.avanzo || despues.avanzo })

const terminado = (e: EstadoTutor) => e.lista.length >= e.config.ejercicios
const marcar = (etapas: EstadoEtapa[], k: number, v: EstadoEtapa) => etapas.map((x, i) => i === k - 1 && x !== 'hecho' ? v : x)
const otroProblema = (e: EstadoTutor): EstadoTutor => {
  const { tema, datos } = e.config, p = nuevaPractica(tema, datos)
  return { ...e, practica: p, ejemplo: nuevoEjemplo(tema, datos, p), fallos: 0, resuelto: false }
}

/* Personalización: busca, entre lo que aprobó el docente, el recurso hecho para el error que se detectó. */
const recursoPara = (e: EstadoTutor, error: string) => e.config.recursos.find(r => r.necesidad === error) ?? e.config.recursos.find(r => !r.necesidad)
const recomendacion = (r: Recurso, necesidad: string): Evento => ({ regla: 'R13 · Recomendar un recurso aprobado', detalle: { recurso: r.id, version: String(r.version), titulo: r.titulo, competencia: r.competencia, necesidad } })
/* Lo pone justo antes del ejercicio, y no repite el mismo recurso en la misma visita. */
function recomendar(p: Paso, error: string): Paso {
  const e = p.estado, r = recursoPara(e, error)
  if (!r || e.recomendados.includes(r.id)) return p
  const bloques = e.escena.bloques.flatMap((b): Bloque[] => b.tipo === 'practica' ? [{ tipo: 'recurso', recurso: r }, b] : [b])
  return { ...p, estado: { ...e, recomendados: [...e.recomendados, r.id], escena: { ...e.escena, bloques } }, eventos: [...p.eventos, recomendacion(r, error)] }
}
function fin(e: EstadoTutor): Paso {
  const errores = [...new Set(e.lista.filter(x => !x.ok).map(x => x.error))], pares = errores.flatMap(error => { const r = recursoPara(e, error); return r ? [{ r, error }] : [] })
  const unicos = pares.filter((x, i) => pares.findIndex(y => y.r.id === x.r.id) === i)
  const p = paso(mostrar(e, vista('foco', 'Terminaste los ejercicios.', [{ tipo: 'fin', lista: e.lista, repasar: unicos.map(x => x.r), libre: Boolean(e.config.libre) }], 'bien')), 'T5 · Mostrar el resultado', { bien: `${e.lista.filter(x => x.ok).length} de ${e.lista.length}` })
  return { ...p, eventos: [...p.eventos, ...unicos.map(x => recomendacion(x.r, x.error))] }
}

/* Las cuatro etapas, ninguna obligatoria. */
function abrirEtapa(antes: EstadoTutor): Paso {
  if (antes.etapa === 4 && terminado(antes)) return fin(antes)
  const e = otroProblema(antes), { datos, ejercicios } = e.config
  const [regla, v] = ([
    ['T1 · Enseñar la fórmula', () => vista('foco', datos.length && !e.config.libre ? `En tu tarea vi ${datos[0].replace(/([+=])/g, ' $1 ')}. Esa la resuelves tú. Aquí vemos una parecida.` : 'Mira cómo se usa la fórmula, paso a paso.', [guia(e)])],
    ['T2 · Practicar con la fórmula', () => vista('dos-paneles', 'Ahora resuelve tú. Tienes la fórmula al lado.', [formula(e), practica(e)])],
    ['T3 · Practicar sin la fórmula', () => vista('reto', 'Esta vez sin la fórmula. Si te trabas, pide el paso a paso.', [practica(e)])],
    ['T4 · Resolver ejercicios', () => vista('reto', `Ejercicio ${e.lista.length + 1} de ${ejercicios}. Tienes dos intentos.`, [practica(e)])],
  ] as [string, () => Vista][])[e.etapa - 1]
  return paso(mostrar(e, v()), regla, e.etapa > 1 ? { ejercicio: enTexto(e.practica) } : {})
}
function irEtapa(e: EstadoTutor, etapa: number): Paso {
  const etapas = e.etapas.map((v, i) => i + 1 >= e.etapa && i + 1 < etapa && !v ? 'saltado' as const : v)
  return { ...abrirEtapa({ ...e, etapa, etapas }), avanzo: etapas.some((v, i) => v !== e.etapas[i]) }
}
const anotar = (e: EstadoTutor, ejercicio: Ejercicio): EstadoTutor => {
  const lista = [...e.lista, ejercicio]
  return { ...e, lista, etapas: lista.length >= e.config.ejercicios ? marcar(e.etapas, 4, 'hecho') : e.etapas }
}

function responder(e: EstadoTutor, respuesta: Respuesta): Paso {
  if (e.resuelto) return paso(e, '')
  const ejercicio = enTexto(e.practica), escrita = typeof respuesta === 'object' ? `${respuesta.n}/${respuesta.d}` : String(respuesta), detalle = { ejercicio, respuesta: escrita }
  if (esCorrecta(e.practica, respuesta)) {
    const bien = { ...e, resuelto: true, escena: { ...e.escena, mensaje: '¡Correcto!', tono: 'bien' as const } }
    const listo = e.etapa === 4 ? anotar(bien, { texto: ejercicio, ok: true, intentos: e.fallos + 1, error: '' }) : { ...bien, etapas: marcar(e.etapas, e.etapa, 'hecho') }
    return paso(listo, 'Respuesta correcta', { ...detalle, intentos: String(e.fallos + 1) }, { avanzo: true })
  }
  const { error, pista: texto } = diagnosticar(e.config.tema, e.practica, respuesta), mal = { ...e, fallos: e.fallos + 1 }, pista: Bloque = { tipo: 'pista', texto }
  const visto = { ...detalle, error }
  if (e.etapa === 4 && mal.fallos > 1) {
    const anotado = paso(anotar(mal, { texto: ejercicio, ok: false, intentos: 2, error }), 'Ejercicio por repasar', visto, { avanzo: true }), sigue = abrirEtapa(anotado.estado), { escena } = sigue.estado
    if (!terminado(sigue.estado)) sigue.estado = { ...sigue.estado, escena: { ...escena, mensaje: `Ese lo dejamos para repasar con tu docente. ${escena.mensaje}`, tono: 'ojo' } }
    return juntar(anotado, sigue)
  }
  if (e.etapa === 4 || mal.fallos === 1) return paso(mostrar(mal, vista('dos-paneles', e.etapa === 4 ? 'Todavía no. Te queda un intento.' : 'Todavía no. Lee la pista e inténtalo otra vez.', [pista, ...e.etapa === 2 ? [formula(e)] : [], practica(e)], 'ojo')), 'R5 · Dar una pista', visto)
  if (mal.fallos === 2) return recomendar(paso(mostrar(mal, vista('dos-paneles', 'Mira este dibujo y prueba otra vez.', [pista, dibujo(e), practica(e)], 'ojo')), 'R6 · Cambiar la representación', visto), error)
  return recomendar(paso(mostrar({ ...mal, fallos: 0 }, vista('foco', 'Vamos despacio, un paso a la vez. Después vuelve a tu ejercicio.', [guia(e), practica(e)], 'ojo')), 'R7 · Ir paso a paso', visto), error)
}

/* Si ya resolvió, pedir ayuda trae otro ejercicio para no contar dos veces el mismo. */
const refrescar = (e: EstadoTutor) => e.resuelto ? otroProblema(e) : e
function pedirGuia(antes: EstadoTutor): Paso {
  if (antes.etapa === 4 && terminado(antes)) return fin(antes)
  const e = refrescar(antes), g = crearGuia(e.config.tema, e.ejemplo), par = g.pasos.filter(p => p.length > 1).length
  return paso(mostrar(e, vista('foco', 'Toca cualquier número de la pizarra para ver cómo se obtuvo.', [{ tipo: 'guia', guia: g }, practica(e)])), 'R12 · Guiar paso a paso', { pasos: `${plural(g.pasos.length, 'paso', 'pasos')}, ${par} a la vez` })
}
function preguntar(antes: EstadoTutor, duda: string): Paso {
  if (antes.etapa === 4 && terminado(antes)) return fin(antes)
  const e = refrescar(antes), t = sinTildes(duda), definicion = DEFINICIONES.find(([r]) => r.test(t))
  if (definicion) return paso(mostrar(e, vista('dos-paneles', definicion[1], [dibujo(e), practica(e)])), 'R10 · Responder una duda', { duda })
  if (/paso|como se (hace|resuelve)/.test(t)) return pedirGuia(e)
  if (/otra (forma|manera)|no entiend|ayuda|ejemplo|explica/.test(t)) {
    const otra = { ...e, vista: e.vista + 1, ejemplo: nuevoEjemplo(e.config.tema, e.config.datos, e.practica) }
    return paso(mostrar(otra, vista('dos-paneles', 'Claro. Aquí va otro ejemplo, con otro dibujo.', [dibujo(otra), practica(otra)])), 'R9 · Explicar de otra forma', { duda })
  }
  const frases = buscarEnFuentes(e.config.fuentes ?? [], duda)
  if (frases.length) return paso(mostrar(e, vista('dos-paneles', 'Esto dicen los documentos de tu curso.', [{ tipo: 'documento', duda, frases }, practica(e)])), 'R15 · Responder con un documento de clase', { duda, documento: frases[0].origen ?? '', cita: frases[0].frase.slice(0, 200) })
  /* No hay una respuesta aprobada: no inventa, se la envía al docente. */
  const bloques = antes.resuelto ? [practica(e)] : e.escena.bloques
  /* En los ejercicios que cuentan no se le consulta a la IA. Tampoco si no hay documentos que pueda leer. */
  const consulta = e.etapa === 4 || !e.config.fuentes?.length ? undefined : duda
  if (e.config.libre) return paso(mostrar(e, { ...e.escena, bloques, mensaje: 'Eso no está en los documentos de tu curso y no lo voy a inventar. Pregúntale a tu docente.', tono: 'ojo' }), '', {}, { consulta })
  return paso(mostrar(e, { ...e.escena, bloques, mensaje: 'No tengo una respuesta segura para eso, así que se la envié a tu docente.', tono: 'ojo' }), 'R11 · Derivar una pregunta', { duda }, { dudas: [duda], consulta })
}
/* Cambia el «no tengo una respuesta» por la explicación de la IA, siempre con la frase del documento que la respalda. */
export const explicarConIa = ({ estado: e, consulta: duda = '' }: Paso, { explicacion, frases }: Explicacion): Paso =>
  paso(mostrar(e, vista('dos-paneles', 'Te lo explico con los documentos de tu curso.', [{ tipo: 'documento', duda, frases, explicacion }, practica(e)])), 'R17 · Explicar con IA un documento de clase', { duda, explicacion, documento: frases[0].origen ?? '', cita: frases[0].frase.slice(0, 200) })

export function avanzar(e: EstadoTutor, accion: Accion): Paso {
  switch (accion.tipo) {
    case 'etapa': return irEtapa(e, accion.etapa)
    case 'otro': return abrirEtapa(e)
    case 'siguiente': return e.etapa < 4 ? irEtapa(e, e.etapa + 1) : abrirEtapa(e)
    case 'responder': return responder(e, accion.respuesta)
    case 'guia': return pedirGuia(e)
    case 'preguntar': return preguntar(e, accion.texto)
    case 'guiaCompleta': return paso(e.etapa === 1 ? { ...e, etapas: marcar(e.etapas, 1, 'hecho') } : e, 'Completó la guía paso a paso', {}, { avanzo: e.etapa === 1 })
    case 'repetirEjercicios': return abrirEtapa({ ...e, lista: [] })
    case 'mirar': return paso(e, accion.que)
  }
}
/* Empieza en la primera etapa que falta y conserva los ejercicios ya resueltos. */
export function iniciar(config: Configuracion, etapas: EstadoEtapa[] = ['', '', '', ''], lista: Ejercicio[] = []): Paso {
  const libre = etapas.slice(0, 3).findIndex(v => !v), p = nuevaPractica(config.tema, config.datos)
  return abrirEtapa({ config, etapas, lista, etapa: libre < 0 ? 4 : libre + 1, practica: p, ejemplo: nuevoEjemplo(config.tema, config.datos, p), vista: 0, fallos: 0, resuelto: false, recomendados: [], escena: { id: 0, disposicion: 'foco', mensaje: '', tono: '', bloques: [] } })
}
