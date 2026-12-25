import type { Evento } from '@/shared/agente/avanceService'
import { buscar, buscarEnFuentes, esLaMisma } from '@/shared/agente/busquedaService'
import { origenDe, type Fuente } from '@/shared/agente/fuentesService'
import type { Explicacion } from '@/shared/agente/iaService'
import { sugerir } from '@/shared/agente/sugerenciasService'
import { datosDe, parteDe, partesDe } from '@/shared/lib/lecturas'
import { plural, sinTildes } from '@/shared/lib/texto'
import type { Ejercicio, EstadoEtapa, Pregunta } from '@/shared/tipos'
import type { Accion, Ayuda, Configuracion, EstadoLectura, Paso, TextoFuente } from './lecturaTipos'

/* El agente de lectura: un motor de reglas. La IA, si está encendida, solo intenta lo que las reglas no encontraron (R17).
   Solo puede mostrar tres cosas: frases exactas de la lectura o de los documentos de clase, lo que escribió el docente (preguntas, opciones y pistas)
   y los avisos fijos de este archivo. La respuesta correcta la marca el docente, y lo que el alumno escribe con sus palabras lo califica él. Si algo no está en la lectura, lo dice y se lo envía al docente. */
/* Practica con las preguntas del docente y con las que el agente arma del mismo texto, sin tocar las frases que se evalúan. */
export const prepararLectura = (texto: TextoFuente, fuentes: Fuente[] = []): Configuracion => ({
  texto, partes: partesDe(texto.contenido), practicar: [...texto.preguntas.filter(p => p.uso === 'practicar'), ...sugerir(texto.contenido, texto.preguntas.filter(p => p.cita))], evaluar: texto.preguntas.filter(p => p.uso === 'evaluar'), fuentes, libre: false,
})
const paso = (estado: EstadoLectura, regla = '', detalle: Evento['detalle'] = {}, mas: Partial<Paso> = {}): Paso =>
  ({ estado, eventos: regla ? [{ regla, detalle: { etapa: String(estado.etapa), ...detalle } }] : [], dudas: [], avanzo: false, ...mas })
const decir = (e: EstadoLectura, mensaje: string, tono: EstadoLectura['tono'] = '', ayuda: Ayuda | null = null): EstadoLectura => ({ ...e, mensaje, tono, ayuda })
const marcar = (etapas: EstadoEtapa[], k: number, v: EstadoEtapa) => etapas.map((x, i) => i === k - 1 && x !== 'hecho' ? v : x)
const mezclar = (n: number) => { const l = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[l[i], l[j]] = [l[j], l[i]] } return l }

export const RESPUESTA_MAX = 1000
export const terminado = (e: EstadoLectura) => e.lista.length >= e.config.evaluar.length
/* 0 si la pregunta no está unida a ninguna frase: pasa en algunas abiertas. */
const lugar = (e: EstadoLectura, p: Pregunta) => p.cita ? parteDe(e.config.partes, p.cita) : 0

/* Pone una pregunta nueva. Sus opciones salen siempre en otro orden. */
const poner = (e: EstadoLectura, pregunta: Pregunta | null): EstadoLectura =>
  ({ ...e, pregunta, orden: mezclar(pregunta?.opciones.length ?? 0), fallos: 0, resuelto: false, ayuda: null, conTexto: e.etapa === 2, escena: e.escena + 1 })

function abrirEtapa(antes: EstadoLectura): Paso {
  const { config: c, etapa } = antes
  if (etapa === 1) return paso(decir(poner(antes, null), `Vamos a leer «${c.texto.titulo}». Son ${plural(c.partes.length, 'parte corta', 'partes cortas')}: lee una a la vez.`), 'L1 · Leer por partes', { recurso: c.texto.id, version: String(c.texto.version), titulo: c.texto.titulo, competencia: c.texto.competencia })
  if (etapa === 4) {
    if (terminado(antes)) return paso(decir(poner(antes, null), 'Terminaste las preguntas.', 'bien'), 'L5 · Mostrar el resultado', { bien: `${antes.lista.filter(x => x.ok).length} de ${antes.lista.filter(x => x.ok !== null).length}` })
    const p = c.evaluar[antes.lista.length]
    return paso(decir(poner(antes, p), `Pregunta ${antes.lista.length + 1} de ${c.evaluar.length}. ${p.abierta ? 'Escribe con tus palabras. Tu docente la leerá y la calificará.' : 'Tienes dos intentos y puedes mirar la lectura.'}`), 'L4 · Responder las preguntas', { pregunta: p.enunciado })
  }
  if (!c.practicar.length) return paso(decir(poner(antes, null), 'Con esta lectura no hay más para practicar. Pasa a la siguiente etapa.'))
  const p = c.practicar[antes.turno % c.practicar.length], e = poner({ ...antes, turno: antes.turno + 1 }, p)
  return etapa === 2 ? paso(decir(e, 'Busca la respuesta en la lectura. Está ahí, no la adivines.'), 'L2 · Practicar con el texto', { pregunta: p.enunciado })
    : paso(decir(e, 'Ahora sin mirar la lectura. Si no te acuerdas, pide ayuda.'), 'L3 · Practicar sin el texto', { pregunta: p.enunciado })
}
function irEtapa(e: EstadoLectura, etapa: number): Paso {
  const etapas = e.etapas.map((v, i) => i + 1 >= e.etapa && i + 1 < etapa && !v ? 'saltado' as const : v)
  return { ...abrirEtapa({ ...e, etapa, etapas }), avanzo: etapas.some((v, i) => v !== e.etapas[i]) }
}

/* Tres ayudas, de menor a mayor: la pista del docente, la parte del texto y la frase exacta. En la última etapa solo hay pista. */
function ayudar(e: EstadoLectura, p: Pregunta, nivel: number, mensaje: string, detalle: Evento['detalle']): Paso {
  const parte = lugar(e, p), pista = p.pista || (!parte ? 'Vuelve a leer y cuenta con tus palabras lo que entendiste.' : `${p.abierta ? 'Te ayuda leer' : 'La respuesta está en'} la parte ${parte} ${e.config.libre ? 'del documento' : 'de la lectura'}.`)
  if (nivel <= 1 || e.etapa === 4) return paso(decir(e, `${mensaje}Lee la pista.`, 'ojo', { tipo: 'pista', texto: pista }), 'R5 · Dar una pista', detalle)
  if (nivel === 2) return paso(decir({ ...e, conTexto: true }, `${mensaje}La respuesta está en la parte marcada.`, 'ojo', { tipo: 'parte', parte }), 'R6 · Señalar la parte de la lectura', { ...detalle, parte: String(parte) })
  return paso(decir({ ...e, conTexto: true }, `${mensaje}Aquí está la frase que lo dice. Léela y elige otra vez.`, 'ojo', { tipo: 'cita', frase: p.cita, parte }), 'R7 · Señalar la frase exacta', { ...detalle, parte: String(parte) })
}
const sumar = (e: EstadoLectura, x: Ejercicio): EstadoLectura => { const lista = [...e.lista, x]; return { ...e, lista, etapas: lista.length >= e.config.evaluar.length ? marcar(e.etapas, 4, 'hecho') : e.etapas } }
/* Guarda lo que escribió el alumno. No lo juzga: eso le toca al docente. */
function escribir(e: EstadoLectura, texto: string): Paso {
  const p = e.pregunta, respuesta = texto.trim().slice(0, RESPUESTA_MAX)
  if (!p?.abierta || e.resuelto || !respuesta) return paso(e)
  return paso(sumar(decir({ ...e, resuelto: true }, 'Guardé tu respuesta. Tu docente la leerá y la calificará.'), { texto: p.enunciado, ok: null, intentos: 1, error: '', respuesta }), 'L6 · Guardar una respuesta escrita', { pregunta: p.enunciado }, { avanzo: true })
}
function responder(e: EstadoLectura, opcion: number): Paso {
  const p = e.pregunta
  if (!p || p.abierta || e.resuelto) return paso(e)
  const elegida = p.opciones[opcion], detalle = { pregunta: p.enunciado, respuesta: elegida }
  const anotar = (x: EstadoLectura, ok: boolean) => sumar(x, { texto: p.enunciado, ok, intentos: ok ? x.fallos + 1 : 2, error: ok ? '' : `Eligió «${elegida}»`.slice(0, 120) })
  if (opcion === p.correcta) {
    const bien = decir({ ...e, resuelto: true, conTexto: true }, `¡Correcto! Mira dónde lo dice ${e.config.libre ? 'el documento' : 'la lectura'}.`, 'bien', { tipo: 'cita', frase: p.cita, parte: lugar(e, p) })
    return paso(e.etapa === 4 ? anotar(bien, true) : { ...bien, etapas: marcar(e.etapas, e.etapa, 'hecho') }, 'Respuesta correcta', { ...detalle, intentos: String(e.fallos + 1) }, { avanzo: true })
  }
  const mal = { ...e, fallos: e.fallos + 1 }
  if (e.etapa === 4 && mal.fallos > 1) {
    /* La respuesta correcta no se dice todavía: sale al final, con la frase de la lectura. */
    const x = anotar(decir({ ...mal, resuelto: true }, 'Esa pregunta la dejamos para repasar con tu docente. Sigue con la próxima.', 'ojo'), false)
    return paso(x, 'Ejercicio por repasar', detalle, { avanzo: true })
  }
  return ayudar(mal, p, mal.fallos, e.etapa === 4 ? 'Todavía no. Te queda un intento. ' : 'Todavía no. ', detalle)
}

/* Lo que se puede decir de una parte sin explicar nada: qué datos trae. */
function datosDeParte(e: EstadoLectura): string {
  const datos = [...new Set(e.config.partes[e.parte - 1].flatMap(datosDe).map(d => d.texto))].slice(0, 4)
  return datos.length ? `Lee otra vez esta parte y fíjate en: ${datos.join(', ')}.` : 'Lee otra vez esta parte, despacio y en voz alta.'
}
function pedirAyuda(e: EstadoLectura): Paso {
  if (e.etapa === 1) return paso(decir(e, datosDeParte(e)), 'R9 · Volver a leer una parte', { parte: String(e.parte) })
  if (!e.pregunta || e.resuelto) return paso(e)
  const dada = e.ayuda?.tipo === 'pista' ? 1 : e.ayuda?.tipo === 'parte' ? 2 : 0
  return ayudar(e, e.pregunta, dada + 1, '', { pregunta: e.pregunta.enunciado, pedida: 'sí' })
}
const derivar = (e: EstadoLectura, duda: string, mensaje: string): Paso => paso(decir(e, mensaje, 'ojo'), 'R11 · Derivar una pregunta', { duda }, { dudas: [duda] })

function preguntar(e: EstadoLectura, duda: string): Paso {
  const frases = buscar(e.config.partes, duda), p = e.pregunta
  /* En las preguntas que cuentan, el agente no adelanta la respuesta. */
  if (e.etapa === 4 && p && !e.resuelto && p.cita && frases.some(f => esLaMisma(p.cita, f.frase))) return paso(decir(e, `Eso es justo lo que te pide esta pregunta. Búscalo tú en la parte ${lugar(e, p)} de la lectura.`, 'ojo'), 'R14 · No adelantar la respuesta', { duda })
  if (frases.length) return paso(decir(e, e.config.libre ? 'Esto dice el documento sobre lo que preguntas.' : 'Esto dice la lectura sobre lo que preguntas.', '', { tipo: 'encontre', duda, frases }), 'R10 · Responder con la lectura', { duda, parte: frases.map(f => f.parte).join(', '), cita: frases[0].frase.slice(0, 200) })
  /* Si no está en la lectura, busca en los documentos de la sesión y de las anteriores. No lo hace mientras hay una pregunta que cuenta por marcar. */
  const deClase = e.etapa === 4 && p && !p.abierta && !e.resuelto ? [] : buscarEnFuentes(e.config.fuentes, duda)
  if (deClase.length) return paso(decir(e, e.config.libre ? 'Esto dicen los documentos de tu curso.' : 'Eso no está en esta lectura, pero sí en un documento de tu curso.', '', { tipo: 'encontre', duda, frases: deClase }), 'R15 · Responder con un documento de clase', { duda, documento: deClase[0].origen ?? '', cita: deClase[0].frase.slice(0, 200) })
  if (/^\W*(ayuda|no entiend|no se\b|no me acuerdo|una? pista|explica|como (es|se hace))/.test(sinTildes(duda))) return pedirAyuda(e)
  /* Mientras hay una pregunta que cuenta por responder, tampoco se le consulta a la IA. */
  const consulta = e.etapa === 4 && p && !e.resuelto ? undefined : duda
  if (e.config.libre) return paso(decir(e, 'Eso no está en los documentos de tu curso y no lo voy a inventar. Pregúntale a tu docente.', 'ojo'), '', {}, { consulta })
  return { ...derivar(e, duda, 'Eso no está en la lectura y no lo voy a inventar. Le envié tu pregunta a tu docente.'), consulta }
}
/* Todo lo que la IA puede leer: esta lectura y los documentos del curso. */
const comoFuente = ({ texto, partes }: Configuracion): Fuente => ({ titulo: texto.titulo, semana: 0, contenido: texto.contenido, partes, practica: false })
export const fuentesDe = ({ config }: EstadoLectura): Fuente[] => [comoFuente(config), ...config.fuentes.filter(f => f.contenido !== config.texto.contenido)]
/* Cambia el «no lo encontré» por la explicación de la IA, siempre con la frase del documento que la respalda. */
export function explicarConIa({ estado: e, consulta: duda = '' }: Paso, { explicacion, frases }: Explicacion): Paso {
  const lectura = origenDe(comoFuente(e.config)), citas = frases.map(f => f.origen === lectura ? { frase: f.frase, parte: f.parte } : f)
  return paso(decir(e, e.config.libre ? 'Te lo explico con los documentos de tu curso.' : 'Te lo explico con lo que dice el texto.', '', { tipo: 'encontre', duda, frases: citas, explicacion }), 'R17 · Explicar con IA un documento de clase', { duda, explicacion, documento: frases[0].origen ?? '', cita: frases[0].frase.slice(0, 200) })
}

export function avanzar(e: EstadoLectura, a: Accion): Paso {
  switch (a.tipo) {
    case 'etapa': return irEtapa(e, a.etapa)
    case 'parte': return paso({ ...decir(e, `Parte ${a.parte} de ${e.config.partes.length}.`), parte: a.parte })
    case 'terminarLectura': return paso(decir({ ...e, etapas: marcar(e.etapas, 1, 'hecho') }, 'Terminaste de leer. Ahora practica con algunas preguntas.', 'bien'), 'Terminó de leer', {}, { avanzo: true })
    case 'responder': return responder(e, a.opcion)
    case 'escribir': return escribir(e, a.texto)
    case 'siguiente': return abrirEtapa(e)
    case 'ayuda': return pedirAyuda(e)
    case 'verTexto': return paso({ ...e, conTexto: !e.conTexto }, e.conTexto ? '' : 'Consultó la lectura')
    case 'cerrarAyuda': return paso({ ...e, ayuda: null })
    case 'preguntar': return preguntar(e, a.texto)
    case 'derivar': return e.ayuda?.tipo === 'encontre' ? derivar(e, e.ayuda.duda, 'Le envié tu pregunta a tu docente. Verás su respuesta en la tarea.') : paso(e)
    case 'repetir': return abrirEtapa({ ...e, lista: [] })
  }
}
/* Empieza en la primera etapa que falta y conserva las preguntas ya respondidas. */
export function iniciar(texto: TextoFuente, etapas: EstadoEtapa[] = ['', '', '', ''], lista: EstadoLectura['lista'] = [], fuentes: Fuente[] = []): Paso {
  const libre = etapas.slice(0, 3).findIndex(v => !v)
  return abrirEtapa({ config: prepararLectura(texto, fuentes), etapas, lista, etapa: libre < 0 ? 4 : libre + 1, parte: 1, turno: 0, pregunta: null, orden: [], fallos: 0, resuelto: false, conTexto: false, mensaje: '', tono: '', ayuda: null, escena: 0 })
}
/* Una sola pregunta de práctica sobre un documento de clase. */
export const practicarCon = (texto: TextoFuente, fuentes: Fuente[], mensaje: string, escena: number): EstadoLectura => decir(poner({
  config: { ...prepararLectura(texto, fuentes), practicar: texto.preguntas, libre: true }, etapas: ['', '', '', ''], lista: [], etapa: 3, parte: 1, turno: 0, pregunta: null, orden: [], fallos: 0, resuelto: false, conTexto: false, mensaje: '', tono: '', ayuda: null, escena: escena - 1,
}, texto.preguntas[0]), mensaje)
