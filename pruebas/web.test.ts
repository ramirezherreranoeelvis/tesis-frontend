/* Recorre la web por dentro, con cada rol y la base real en memoria: de lo que hace el docente a lo que ve el alumno. */
import { beforeAll, describe, expect, test } from 'bun:test'
import { C, db, entrarComo, internet, perfil, T, U } from './preparar'
import type { EstadoLectura, Paso } from '../src/lectura/service/lecturaTipos'

const { recursosManager } = await import('../src/recursos/manager/recursosManager')
const { sesionesManager } = await import('../src/sesiones/manager/sesionesManager')
const { lecturaManager } = await import('../src/lectura/manager/lecturaManager')
const { tutorManager } = await import('../src/tutor/manager/tutorManager')
const { tareasManager } = await import('../src/tareas/manager/tareasManager')
const { calificacionesManager } = await import('../src/calificaciones/manager/calificacionesManager')
const { separarPreguntas } = await import('../src/shared/agente/preguntasTarea')
const { ayudaManager } = await import('../src/ayuda/manager/ayudaManager')
const { practicaManager } = await import('../src/lectura/manager/practicaManager')
const { archivosManager } = await import('../src/shared/archivos/archivosManager')
const { leerDocumento, unirRenglones } = await import('../src/shared/lib/documentos')
const { usoManager } = await import('../src/uso/manager/usoManager')
const { avanceManager } = await import('../src/shared/agente/avanceManager')
const { hoy, sumarDias } = await import('../src/shared/lib/fechas')

/* Recibe la acción sin ejecutar: algunas fallan antes de llamar a la base. */
const falla = async (hacer: () => Promise<unknown>) => { try { await hacer(); return 'no falló' } catch (e) { return (e as Error).message } }
const HISTORIA = `José de San Martín proclamó la independencia en la Plaza Mayor de Lima el 28 de julio de 1821. Muchas personas celebraron en las calles.
Simón Bolívar llegó en 1823 para continuar la lucha. El 9 de diciembre de 1824, Antonio José de Sucre ganó la batalla de Ayacucho.`
const alumno = perfil('alumno', 'alumno')
const ABIERTA = { enunciado: '¿Qué habrías sentido ese día?', opciones: ['', ''], correcta: 0, cita: '', pista: '', uso: 'practicar', abierta: true }
let lectura = '', tarea = ''

describe('El docente de letras prepara una lectura', () => {
  beforeAll(() => entrarComo('jparedes'))
  test('el agente propone preguntas, él las aprueba y crea la tarea', async () => {
    const preguntas = recursosManager.sugerir(HISTORIA)
    expect(preguntas.length).toBeGreaterThanOrEqual(3)
    for (const p of preguntas) { expect(HISTORIA).toContain(p.cita); expect(p.cita).toContain(p.opciones[p.correcta]) }
    const campos = { area: 'Comunicación', tipo: 'lectura' as const, titulo: 'La independencia', competencia: 'Lee diversos tipos de textos', fuente: 'Ficha del docente', tema: '', necesidad: '', contenido: HISTORIA, preguntas: JSON.stringify([...preguntas, ABIERTA]) }
    lectura = await recursosManager.guardar(null, { ...campos, aprobar: false })
    entrarComo('alumno'); expect((await recursosManager.abrir(lectura, U.jparedes, '')).recurso).toBeNull(); entrarComo('jparedes')
    await recursosManager.guardar(lectura, { ...campos, aprobar: true })
    const { recurso, areas } = await recursosManager.abrir(lectura, U.jparedes, '')
    expect([recurso?.estado, recurso?.version, areas.sort()]).toEqual(['aprobado', 1, ['Comunicación', 'Personal Social']])
    const { sesion } = await sesionesManager.obtener(C.com6, 30, null, U.jparedes)
    expect(sesion?.lecturas).toEqual([{ id: lectura, nombre: 'La independencia' }])
    const base = { titulo: 'Lee sobre la independencia', texto: 'Lee y responde.', vence: sumarDias(hoy(), 3), conNota: true, entrega: 'ejercicios', tema: 'lectura', ejercicios: 5 }
    expect(await falla(() => sesionesManager.guardarTarea(sesion!.id, null, { ...base, lectura: '' }, []))).toBe('Elige la lectura.')
    await sesionesManager.guardarTarea(sesion!.id, null, { ...base, lectura }, [])
    const creada = (await sesionesManager.obtener(C.com6, 30, null, U.jparedes)).sesion!.materiales.find(m => m.titulo === base.titulo)
    tarea = creada!.id
    expect(creada?.tarea?.lectura).toEqual({ id: lectura, nombre: 'La independencia' })
  })
  test('no aprueba preguntas sin respuesta en el texto', async () => {
    const [p] = recursosManager.sugerir(HISTORIA), campos = { area: 'Comunicación', tipo: 'lectura' as const, titulo: 'x', competencia: '', fuente: '', tema: '', necesidad: '', contenido: HISTORIA, aprobar: true }
    expect(await falla(() => recursosManager.guardar(null, { ...campos, preguntas: JSON.stringify([{ ...p, cita: 'Otra cosa.' }]) }))).toContain('Elige la frase')
    expect(await falla(() => recursosManager.guardar(null, { ...campos, preguntas: JSON.stringify([{ ...p, uso: 'practicar' }]) }))).toContain('al menos una')
    expect(await falla(() => recursosManager.guardar(null, { ...campos, preguntas: JSON.stringify([{ ...p, opciones: ['', ''], uso: 'evaluar' }]) }))).toContain('al menos dos opciones')
  })
})

describe('El alumno lee con el agente', () => {
  beforeAll(() => entrarComo('alumno'))
  test('pregunta, practica, se queda sin internet y termina; la tarea queda entregada', async () => {
    const { inicio } = await lecturaManager.abrir(tarea, alumno)
    let p: Paso = inicio!
    const hacer = async (a: Parameters<typeof lecturaManager.avanzar>[1]) => { p = lecturaManager.avanzar(p.estado, a); await avanceManager.guardar(tarea, alumno, p) }
    await avanceManager.guardar(tarea, alumno, p)
    await hacer({ tipo: 'terminarLectura' })
    await hacer({ tipo: 'preguntar', texto: '¿Cuándo llegó Bolívar?' })
    expect(p.estado.ayuda).toMatchObject({ tipo: 'encontre', frases: [{ frase: 'Simón Bolívar llegó en 1823 para continuar la lucha.' }] })
    await hacer({ tipo: 'preguntar', texto: '¿Quién ganó el mundial?' })
    expect(p.dudas).toEqual(['¿Quién ganó el mundial?'])
    internet(false)
    await hacer({ tipo: 'etapa', etapa: 4 }).catch(() => {})
    const mal = (e: EstadoLectura) => e.orden.find(i => i !== e.pregunta!.correcta)!
    const total = p.estado.config.evaluar.length
    for (let n = 0; n < total; n++) {
      if (n === 0) for (let k = 0; k < 2; k++) await hacer({ tipo: 'responder', opcion: mal(p.estado) }).catch(() => {})
      else if (p.estado.pregunta!.abierta) { await hacer({ tipo: 'responder', opcion: 0 }).catch(() => {}); expect(p.estado.resuelto).toBe(false); await hacer({ tipo: 'escribir', texto: ' Mucha alegría. ' }).catch(() => {}); expect(p.estado.mensaje).not.toMatch(/correcto|bien/i) }
      else await hacer({ tipo: 'responder', opcion: p.estado.pregunta!.correcta }).catch(() => {})
      await hacer({ tipo: 'siguiente' }).catch(() => {})
    }
    expect(p.estado.pregunta).toBeNull()
    expect((await db.query('select 1 from public.ejercicios j join public.entregas e on e.id = j.entrega_id where e.tarea_id = $1', [tarea])).rows).toHaveLength(0)
    internet(true)
    await avanceManager.enviar(tarea, U.alumno)
    const { entregas, dudas } = await tareasManager.obtener(tarea, 'alumno', { id: U.alumno, nombre: '' })
    expect([entregas[0].estado, entregas[0].bien, entregas[0].marcadas, entregas[0].escritas]).toEqual(['entregada', total - 2, total - 1, 1])
    expect(entregas[0].ejercicios.at(-1)).toMatchObject({ ok: null, respuesta: 'Mucha alegría.' })
    expect((await db.query('select ejercicios, ejercicios_bien from public.seguimiento where tarea_id = $1 and alumno_id = $2', [tarea, U.alumno])).rows).toEqual([{ ejercicios: total - 1, ejercicios_bien: total - 2 }])
    expect(entregas[0].ejercicios[0].error).toStartWith('Eligió «')
    expect(dudas.map(d => d.texto)).toEqual(['¿Quién ganó el mundial?'])
    /* Al volver a entrar encuentra su resultado. */
    expect((await lecturaManager.abrir(tarea, alumno)).inicio?.estado.lista).toHaveLength(total)
  })
  test('el tutor de Matemática no abre una lectura, ni al revés', async () => {
    expect((await tutorManager.abrir(tarea, alumno)).inicio).toBeNull()
    expect((await lecturaManager.abrir(T.halla, alumno)).inicio).toBeNull()
    expect((await tutorManager.abrir(T.halla, alumno)).inicio?.estado.config.recursos).toHaveLength(2)
  })
})

describe('El docente ve qué pasó', () => {
  test('responde la duda y dispensa a un alumno', async () => {
    entrarComo('jparedes')
    const { dudas } = await tareasManager.obtener(tarea, 'docente', null)
    await tareasManager.responderDuda(dudas[0].id, 'Eso no es de esta clase.')
    await tareasManager.dispensar(tarea, U.acampos, false)
    const despues = await tareasManager.obtener(tarea, 'docente', null)
    expect(despues.dudas[0].respuesta).toBe('Eso no es de esta clase.')
    expect(despues.entregas.filter(e => e.dispensada).map(e => e.alumno.id)).toEqual([U.acampos])
    await tareasManager.dispensar(tarea, U.acampos, true)
    expect((await tareasManager.obtener(tarea, 'docente', null)).entregas.some(e => e.dispensada)).toBe(false)
  })
  test('califica con rúbrica, y la entrada del alumno queda registrada', async () => {
    entrarComo('docente')
    const { sesion } = await sesionesManager.obtener(C.mat6, 30, null, U.docente), evaluacion = await sesionesManager.crearCalificacion(sesion!.id, 'Evaluación')
    await calificacionesManager.guardarCriterios(evaluacion, 'Comprende\nRepresenta\nCalcula\nExplica')
    await calificacionesManager.poner(evaluacion, U.alumno, { nota: 'B', comentario: '', criterios: [1, 3] })
    expect((await db.query('select nota, criterios from public.calificaciones where material_id = $1', [evaluacion])).rows).toEqual([{ nota: 'B', criterios: [1, 3] }])
    const visitas = async () => (await db.query('select 1 from public.uso_eventos where alumno_id = $1', [U.alumno])).rows.length, antes = await visitas()
    entrarComo('alumno'); await usoManager.registrar(U.alumno, `/tarea/${T.halla}/tutor`, 'pagina')
    expect(await visitas()).toBeGreaterThan(antes)
  })
})

describe('Los documentos de clase son la fuente del agente', () => {
  const FICHA = 'El Titicaca es un lago muy alto. El biólogo Augusto Weberbauer llegó al Perú en 1901. María Reiche estudió las líneas de Nasca desde 1946. Antonio Raimondi recorrió el país durante 19 años.'
  const poner = async (semana: number, tipo: string, nombre: string, texto: string) => {
    const { rows: [m] } = await db.query<{ id: string }>("insert into public.materiales (sesion_id, tipo, titulo, publicado) select id, $3::public.tipo_material, 'x', $3 <> 'calificacion' from public.sesiones where curso_id = $1 and semana = $2 returning id", [C.cie6, semana, tipo])
    await db.query('insert into public.archivos (material_id, ruta, nombre, tamano, texto) values ($1, $2, $3, 10, $4)', [m.id, `materiales/${m.id}/${nombre}`, nombre, texto])
  }
  test('lee el texto de PDF, Word y texto; una foto no se puede leer', async () => {
    const abrir = async (n: string) => leerDocumento(new File([await Bun.file(new URL(`archivos/${n}`, import.meta.url)).arrayBuffer()], n))
    expect(await abrir('guia-ecuaciones.pdf')).toContain('Ejemplo: 2x + 5 = 11')
    expect((await abrir('ficha-de-lectura.docx')).length).toBeGreaterThan(20)
    expect(await falla(() => abrir('balanza.png'))).toContain('Usa un archivo')
    expect(unirRenglones(['Los chasquis llevaban men-', 'sajes por los caminos de', 'los incas.', '1. Otra cosa'])).toBe('Los chasquis llevaban mensajes por los caminos de los incas.\n1. Otra cosa')
  })
  test('practica solo con esta sesión y las anteriores, nunca con las que siguen ni con evaluaciones', async () => {
    await poner(20, 'archivo', 'exploradores.pdf', FICHA)
    await poner(24, 'archivo', 'despues.pdf', 'Hipólito Unanue fundó la escuela de medicina en 1811. José Casimiro Ulloa fundó una gaceta en 1856.')
    await poner(20, 'calificacion', 'examen.pdf', 'Julio César Tello descubrió Chavín en 1919. Federico Kauffmann estudió Kuélap en 1980.')
    entrarComo('alumno')
    const { inicio, temas, curso } = await practicaManager.abrir(C.cie6, 20)
    expect([curso, temas]).toEqual(['Ciencia y Tecnología', []])
    expect(inicio!.preguntas.length).toBeGreaterThanOrEqual(2)
    for (const { pregunta: p } of inicio!.preguntas) { expect(FICHA).toContain(p.cita); expect(p.cita).toContain(p.opciones[p.correcta]) }
    const duda = (texto: string) => practicaManager.avanzar(inicio!, { tipo: 'preguntar', texto }).lectura
    expect(duda('¿Cuándo llegó Weberbauer?').ayuda).toMatchObject({ frases: [{ frase: 'El biólogo Augusto Weberbauer llegó al Perú en 1901.' }] })
    for (const fuera of ['¿Quién fundó la escuela de medicina?', '¿Quién descubrió Chavín?']) { expect(duda(fuera).ayuda).toBeNull(); expect(duda(fuera).mensaje).toContain('no lo voy a inventar') }
    expect((await practicaManager.abrir(C.cie6, 24)).inicio!.preguntas.some(x => x.fuente.titulo === 'despues.pdf')).toBe(true)
    expect((await practicaManager.abrir(C.cie6, 19)).inicio).toBeNull()
    entrarComo('zcaceres'); expect((await practicaManager.abrir(C.cie6, 20)).curso).toBeNull()
  })
  test('responde, pasa a otra pregunta y no guarda nada', async () => {
    entrarComo('alumno')
    const contar = async () => (await db.query('select (select count(*) from public.ejercicios) + (select count(*) from public.bitacora) + (select count(*) from public.dudas) as n')).rows, antes = await contar()
    let e = (await practicaManager.abrir(C.cie6, 20)).inicio!
    const mal = e.lectura.orden.find(i => i !== e.lectura.pregunta!.correcta)!
    e = practicaManager.avanzar(e, { tipo: 'responder', opcion: mal }); expect([e.lectura.resuelto, e.lectura.ayuda?.tipo]).toEqual([false, 'pista'])
    e = practicaManager.avanzar(e, { tipo: 'responder', opcion: e.lectura.pregunta!.correcta }); expect(e.lectura.resuelto).toBe(true)
    const primera = e.lectura.pregunta; e = practicaManager.avanzar(e, { tipo: 'siguiente' }); expect(e.lectura.pregunta).not.toBe(primera)
    expect(await contar()).toEqual(antes)
  })
  test('en Matemática solo practica los temas que están en los documentos', async () => {
    entrarComo('alumno')
    expect((await practicaManager.abrir(C.mat6, 30)).temas).toEqual(['ecuacion'])
    expect((await tutorManager.practicar(C.mat6, 30, 'ecuacion')).inicio?.estado.config).toMatchObject({ libre: true, tema: 'ecuacion' })
    expect((await tutorManager.practicar(C.mat6, 30, 'suma')).inicio).toBeNull()
    expect((await tutorManager.practicar(C.mat6, 29, 'ecuacion')).inicio).toBeNull()
  })
  test('en una tarea, busca en los documentos lo que no está en la lectura', async () => {
    await db.query("insert into public.archivos (material_id, ruta, nombre, tamano, texto) select id, 'materiales/' || id || '/f.pdf', 'ficha.pdf', 10, $2 from public.materiales where id = $1", [tarea, FICHA])
    entrarComo('alumno')
    const { inicio } = await lecturaManager.abrir(tarea, alumno), p = lecturaManager.avanzar({ ...inicio!.estado, etapa: 1, pregunta: null }, { tipo: 'preguntar', texto: '¿Quién estudió las líneas de Nasca?' })
    expect(p.eventos[0].regla).toStartWith('R15'); expect(p.dudas).toEqual([])
    expect(p.estado.ayuda).toMatchObject({ tipo: 'encontre', frases: [{ origen: 'ficha.pdf, sesión 30' }] })
  })
  test('el texto se guarda al subir el archivo del docente', async () => {
    const { archivosApi } = await import('../src/shared/archivos/archivosApi'), subidos: unknown[] = [], { subir, registrar } = archivosApi
    Object.assign(archivosApi, { subir: async () => {}, registrar: async (f: unknown) => { subidos.push(f) } })
    expect(await archivosManager.subir('materiales', 'm1', [new File([FICHA], 'a.txt'), new File(['x'], 'foto.png')])).toEqual(['foto.png'])
    await archivosManager.subir('entregas', 'e1', [new File([FICHA], 'a.txt')])
    Object.assign(archivosApi, { subir, registrar })
    expect(subidos).toMatchObject([{ material_id: 'm1', texto: FICHA }, { material_id: 'm1', texto: '' }, { entrega_id: 'e1' }]); expect(subidos[2]).not.toHaveProperty('texto')
  })
})

describe('Cada pregunta de una tarea tiene su ayuda', () => {
  const separar = (curso: string, texto: string, ficha = '', entrega: 'archivo' | 'ejercicios' = 'archivo') => separarPreguntas({ curso, texto, archivos: [{ texto: ficha }], entrega }).map(p => [p.texto, p.tipo, p.tema])
  test('separa las preguntas y reconoce qué ayuda necesitan', () => {
    expect(separar('Matemática', 'Resuelve en tu cuaderno y sube una foto:\n3x + 4 = 10\n5x + 2 = 17')).toEqual([['3x + 4 = 10', 'resolver', 'ecuacion'], ['5x + 2 = 17', 'resolver', 'ecuacion']])
    expect(separar('Matemática', 'Calcula 2/3 de 18, 3/4 de 20 y 2/5 de 30. Después haz los ejercicios del agente.').map(x => x[0])).toEqual(['2/3 de 18', '3/4 de 20', '2/5 de 30'])
    expect(separar('Personal Social', '1. ¿Quién fue Túpac Amaru II?\n2. Investiga qué comían los incas.\n3. Dibuja un mapa del Tahuantinsuyo.\nTrae tu cuaderno.')).toEqual([['¿Quién fue Túpac Amaru II?', 'resolver', null], ['Investiga qué comían los incas.', 'investigar', null], ['Dibuja un mapa del Tahuantinsuyo.', 'elegir', null]])
    expect(separar('Ciencia y Tecnología', 'Busca información en libros o internet:\n- Los volcanes del Perú\n- Los sismos')).toEqual([['Los volcanes del Perú', 'investigar', null], ['Los sismos', 'investigar', null]])
    expect(separar('Comunicación', 'Lee la ficha y responde las preguntas.', 'El río\nEl río nace en los Andes.\n1. ¿Dónde nace el río?\n2. Explica por qué es importante.\n3. Bibliografía')).toEqual([['¿Dónde nace el río?', 'resolver', null], ['Explica por qué es importante.', 'resolver', null]])
    expect(separar('Matemática', 'Resuelve los cinco ejercicios que te deja el agente.')).toEqual([])
    expect(separar('Matemática', '3x + 4 = 10', '', 'ejercicios')).toEqual([])
  })
  test('en Matemática da ejemplos del tema sin usar los números de la tarea', async () => {
    entrarComo('alumno')
    expect((await tareasManager.obtener(T.halla, 'alumno', { id: U.alumno, nombre: '' })).tarea?.preguntas.map(p => p.texto)).toEqual(['3x + 4 = 10', '5x + 2 = 17', '2x + 9 = 21'])
    const { inicio, pregunta } = await tutorManager.ayudar(T.halla, 2, alumno)
    expect(pregunta).toBe('5x + 2 = 17'); expect(inicio?.estado.config.datos).toEqual(expect.arrayContaining(['3x+4=10', '5x+2=17', '2x+9=21']))
    expect((await tutorManager.ayudar(T.halla, 9, alumno)).inicio).toBeNull()
  })
  test('en letras da un ejemplo resuelto que no es la respuesta, y queda en la bitácora', async () => {
    const { rows: [m] } = await db.query<{ id: string }>("insert into public.materiales (sesion_id, tipo, titulo, texto) select id, 'tarea', 'Exploradores', '¿Quién estudió las líneas de Nasca?' from public.sesiones where curso_id = $1 and semana = 20 returning id", [C.cie6])
    await db.query("insert into public.tareas (material_id, vence, con_nota, entrega) values ($1, $2, true, 'archivo')", [m.id, sumarDias(hoy(), 3)])
    entrarComo('alumno')
    const { ayuda } = await ayudaManager.abrir(m.id, 1, alumno)
    expect(ayuda!.ejemplos.length).toBeGreaterThan(0); expect(ayuda!.ejemplos[0].pide).toBe('un nombre')
    expect(JSON.stringify(ayuda!.ejemplos)).not.toContain('Nasca')
    expect(ayuda!.revisar).toEqual(['exploradores.pdf, sesión 20'])
    await avanceManager.enviar(m.id, U.alumno)
    expect((await db.query('select regla from public.bitacora where tarea_id = $1', [m.id])).rows).toEqual([{ regla: 'R16 · Ayudar en una pregunta de la tarea' }])
    expect((await ayudaManager.abrir(m.id, 5, alumno)).ayuda).toBeNull()
  })
  test('una evaluación no tiene ayuda', async () => {
    const { rows: [m] } = await db.query<{ id: string }>("select m.id from public.materiales m join public.sesiones s on s.id = m.sesion_id where m.tipo = 'calificacion' and s.curso_id = $1 limit 1", [C.mat6])
    expect((await ayudaManager.abrir(m.id, 1, alumno)).ayuda).toBeNull(); expect((await tutorManager.ayudar(m.id, 1, alumno)).inicio).toBeNull()
  })
})
