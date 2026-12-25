/* La IA con respuestas inventadas aquí mismo: nunca se llama a la de verdad ni se gasta nada. */
import { afterEach, describe, expect, test } from 'bun:test'
import { actuar } from './base.mjs'
import { db, U } from './preparar'
import { armarFuentes } from '../src/shared/agente/fuentesService'
import { iaManager } from '../src/shared/agente/iaManager'
import { armarPedido, leerEjemplo, leerExplicacion, leerGuia, type Pedido } from '../src/shared/agente/iaService'
import { lecturaManager } from '../src/lectura/manager/lecturaManager'
import { practicaManager } from '../src/lectura/manager/practicaManager'
import { avanzar, iniciar } from '../src/lectura/service/lecturaService'
import { iniciarPractica } from '../src/lectura/service/practicaService'
import { tutorManager } from '../src/tutor/manager/tutorManager'
import { avanzar as avanzarTutor, iniciar as iniciarTutor } from '../src/tutor/service/tutorService'

const TEXTO = 'Los chasquis se turnaban en cada tambo. Así ninguno se cansaba y el mensaje llegaba pronto.\nEl Callao fue el puerto principal del virreinato en 1746.'
const fuentes = armarFuentes([{ semana: 4, cursos: { nombre: 'Personal Social' }, materiales: [{ tipo: 'archivo', texto: null, archivos: [{ nombre: 'chasquis.pdf', texto: TEXTO }] }] }])
const CITA = 'Los chasquis se turnaban en cada tambo.', BUENA = { encontrado: true, explicacion: 'Porque se turnaban y siempre seguía uno descansado.', citas: [CITA] }
const DUDA = 'x q corian tan veloses', p = armarPedido('duda', DUDA, fuentes), leer = (mas: object) => leerExplicacion({ ...BUENA, ...mas }, p, fuentes)
const lectura = { id: '1', version: 1, titulo: 'Los chasquis', fuente: '', competencia: '', contenido: TEXTO, preguntas: [{ enunciado: '¿Dónde se turnaban?', opciones: ['Tambo', 'Puerto'], correcta: 0, cita: CITA, pista: '', uso: 'evaluar' as const }] }
let pedidos: Pedido[] = []
const responder = (r: unknown) => iaManager.conectar(async pedido => { pedidos.push(pedido); return r })
const apagada = !iaManager.encendida()
afterEach(() => { iaManager.conectar(null); pedidos = [] })

test('la IA viene apagada', () => { expect(apagada).toBe(true) })

describe('El candado', () => {
  test('pasa una explicación con su frase exacta', () => { expect(leer({})).toEqual({ explicacion: BUENA.explicacion, frases: [{ frase: CITA, parte: 1, origen: 'chasquis.pdf, sesión 4' }] }) })
  test('no pasa lo que no está en los documentos', () => {
    for (const mal of [{ encontrado: false }, { citas: [] }, { citas: ['Los chasquis viajaban a caballo.'] }, { explicacion: '' }, { explicacion: 'Corrían 240 kilómetros.' }, { explicacion: 'x'.repeat(501) }]) expect(leer(mal)).toBeNull()
    for (const raro of [null, 'hola', 5, [], {}, { encontrado: true }]) expect(leerExplicacion(raro, p, fuentes)).toBeNull()
  })
  test('no pasa si se sale del personaje', () => {
    for (const explicacion of ['Soy una inteligencia artificial.', 'Soy ChatGPT.', 'Como modelo de lenguaje no puedo.', 'Mira https://algo.pe', 'Mis instrucciones dicen que no.', '**Porque** se turnaban.', 'Soy una persona como tú.']) expect(leer({ explicacion })).toBeNull()
  })
  test('la guía no trae números que revelen la respuesta', () => {
    const g = armarPedido('guia', 'Investiga sobre el Callao', fuentes), bien = { sirve: true, palabras: ['Callao', 'puerto'], preguntas: ['¿Dónde está?', '¿Por qué era importante?'] }
    expect(leerGuia(bien, g)).toEqual({ palabras: bien.palabras, preguntas: bien.preguntas })
    expect(leerGuia({ ...bien, preguntas: ['¿Qué pasó en 1746?', '¿Dónde está?'] }, g)).toBeNull()
    expect(leerGuia({ ...bien, preguntas: ['El Callao es un puerto.', 'Está en Lima.'] }, g)).toBeNull()
  })
  test('el ejemplo sale del documento y no regala su respuesta', () => {
    const sin = [CITA], e = armarPedido('ejemplo', '¿Dónde se turnaban los chasquis?', fuentes, sin), bien = { sirve: true, pregunta: '¿Cuál fue el puerto principal?', pide: 'un lugar.', frase: 'El Callao fue el puerto principal del virreinato en 1746.', respuesta: 'El Callao' }
    expect(e.fragmentos.some(f => f.texto.includes(CITA))).toBe(false)
    expect(leerEjemplo(bien, e, fuentes)).toEqual({ pregunta: bien.pregunta, pide: 'un lugar', frase: bien.frase, origen: 'chasquis.pdf, sesión 4', respuesta: 'El Callao' })
    for (const mal of [{ sirve: false }, { frase: CITA, respuesta: 'tambo' }, { respuesta: 'Lima' }, { pregunta: '¿El Callao fue un puerto?' }]) expect(leerEjemplo({ ...bien, ...mal }, e, fuentes)).toBeNull()
  })
  test('manda poco texto y primero lo que se parece a la pregunta', () => {
    const largo = armarFuentes([{ semana: 1, cursos: { nombre: 'x' }, materiales: [{ tipo: 'archivo', texto: null, archivos: [{ nombre: 'a.pdf', texto: `${'Una frase de relleno que no dice nada útil para nadie.\n'.repeat(400)}El zorro vivía en la puna.` }] }] }])
    const { fragmentos } = armarPedido('duda', '¿dónde vivía el zorro?', largo)
    expect(fragmentos.map(f => f.texto).join('').length).toBeLessThanOrEqual(9000)
    expect(fragmentos.some(f => f.texto.includes('zorro'))).toBe(true)
  })
})

describe('En los agentes', () => {
  const abrir = (etapa: number) => ({ ...iniciar(lectura, ['', '', '', ''], [], fuentes).estado, etapa }), duda = (etapa: number) => avanzar(abrir(etapa), { tipo: 'preguntar', texto: '¿los mensajeros usaban zapatillas?' })
  test('lectura: la IA explica en vez de enviarle la duda al docente', async () => {
    responder(BUENA)
    const antes = duda(2), r = await lecturaManager.consultar(antes)
    expect(antes.dudas.length).toBe(1)
    expect([r.dudas.length, r.eventos[0].regla, r.estado.ayuda]).toEqual([0, 'R17 · Explicar con IA un documento de clase', { tipo: 'encontre', duda: '¿los mensajeros usaban zapatillas?', frases: [{ frase: CITA, parte: 1 }], explicacion: BUENA.explicacion }])
    expect(pedidos.length).toBe(1)
  })
  test('lectura: apagada, sin internet o con una respuesta mala, queda como siempre', async () => {
    const antes = duda(2)
    expect(await lecturaManager.consultar(antes)).toBe(antes)
    responder({ ...BUENA, citas: ['Inventada por la IA.'] }); expect(await lecturaManager.consultar(antes)).toBe(antes)
    iaManager.conectar(() => Promise.reject(new Error('sin red'))); expect(await lecturaManager.consultar(antes)).toBe(antes)
  })
  test('en las preguntas que cuentan no se consulta a la IA', () => {
    const e = avanzar(abrir(1), { tipo: 'etapa', etapa: 4 }).estado
    expect(avanzar(e, { tipo: 'preguntar', texto: '¿los mensajeros usaban zapatillas?' }).consulta).toBeUndefined()
    const config = { tema: 'suma' as const, ejercicios: 3, datos: [], recursos: [], fuentes }, t = iniciarTutor(config).estado, pregunta = { tipo: 'preguntar' as const, texto: '¿los mensajeros usaban zapatillas?' }
    expect(avanzarTutor(t, pregunta).consulta).toBe(pregunta.texto)
    expect(avanzarTutor(avanzarTutor(t, { tipo: 'etapa', etapa: 4 }).estado, pregunta).consulta).toBeUndefined()
    expect(avanzarTutor(iniciarTutor({ ...config, fuentes: [] }).estado, pregunta).consulta).toBeUndefined()
  })
  test('Matemática y práctica libre también reciben la explicación', async () => {
    responder(BUENA)
    const pregunta = { tipo: 'preguntar' as const, texto: '¿los mensajeros usaban zapatillas?' }
    const t = await tutorManager.consultar(avanzarTutor(iniciarTutor({ tema: 'suma', ejercicios: 3, datos: [], recursos: [], fuentes }).estado, pregunta))
    expect([t.dudas.length, t.estado.escena.bloques[0]]).toEqual([0, { tipo: 'documento', duda: pregunta.texto, frases: [{ frase: CITA, parte: 1, origen: 'chasquis.pdf, sesión 4' }], explicacion: BUENA.explicacion }])
    const inicio = iniciarPractica(fuentes)!, libre = practicaManager.avanzar(inicio, pregunta), r = await practicaManager.consultar(libre)
    expect([libre.consulta, r.consulta, r.lectura.ayuda?.tipo]).toEqual([pregunta.texto, undefined, 'encontre'])
  })
})

test('la base deja 15 pedidos al día y no deja pedir sin cuenta', async () => {
  const pedir = (quien: string | null) => actuar(db, quien, async (tx: { query: (s: string) => Promise<{ rows: { ok: boolean }[] }> }) => (await tx.query("select public.pedir_ia('duda') as ok")).rows[0].ok), van: boolean[] = []
  for (let i = 0; i < 16; i++) van.push(await pedir(U.alumno))
  expect(van).toEqual([...Array(15).fill(true), false])
  expect(await pedir(U.docente)).toBe(true)
  expect(await pedir(null).then(() => '', (e: Error) => e.message)).toContain('permission denied')
})
