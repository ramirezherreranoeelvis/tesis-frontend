/* Datos inventados para probar. Ninguna persona, nota o cuenta es real.
   Las fechas se calculan desde hoy: la semana actual siempre es la 30 de 36. */
import { readFileSync } from 'node:fs'

const CLAVE = 'prueba2026'
const PERSONAS = [
  ['director', 'director', 'Víctor León Cárdenas'], ['docente', 'docente', 'Carmen Salas Ríos'], ['jparedes', 'docente', 'Jorge Paredes Luna'], ['evega', 'docente', 'Elena Vega Montes'],
  ...[['alumno', 'Mateo Rojas Silva'], ['acampos', 'Ariana Campos Díaz'], ['bmedina', 'Bruno Medina Paz'], ['cflores', 'Camila Flores Soto'], ['dnavarro', 'Diego Navarro Cruz'], ['fortiz', 'Fernanda Ortiz Vela'],
    ['gtorres', 'Gael Torres Peña'], ['ireyes', 'Ivanna Reyes Mora'], ['vrojas', 'Valeria Rojas Silva'], ['tluna', 'Thiago Luna Prado'], ['zcaceres', 'Zoe Cáceres Gil'], ['aponce', 'Adrián Ponce Lara']].map(([u, n]) => [u, 'alumno', n]),
  ['padre', 'padre', 'Rosa Silva Núñez'], ['lcampos', 'padre', 'Luis Campos Vera'], ['mpaz', 'padre', 'Marta Paz Quiroz'], ['rnavarro', 'padre', 'Raúl Navarro Tello'], ['sramos', 'docente', 'Silvia Ramos Ibarra'],
]
const SEXTO = ['alumno', 'acampos', 'bmedina', 'cflores', 'dnavarro', 'fortiz', 'gtorres', 'ireyes'], TERCERO = ['vrojas', 'tluna', 'zcaceres', 'aponce']
const BLOQUES = [['08:00', '09:30'], ['09:30', '10:15'], ['10:45', '12:15'], ['12:15', '13:00']]
const HORARIO = {
  sexto: [['mat6', 'cie6', 'com6', 'ps6'], ['com6', 'ing6', 'mat6', 'art6'], ['mat6', 'ps6', 'cie6', 'com6'], ['com6', 'mat6', 'art6', 'ing6'], ['ps6', 'com6', 'mat6', 'cie6']],
  tercero: [['com3', 'ing3', 'mat3', 'cie3'], ['mat3', 'com3', 'ing3', 'com3'], ['ing3', 'mat3', 'com3', 'cie3'], ['mat3', 'com3', 'cie3', 'com3'], ['mat3', 'ing3', 'com3', 'com3']],
}
const TITULOS = { mat6: { 22: 'Suma de fracciones', 26: 'Fracción de una cantidad', 28: 'Ecuaciones', 29: 'Ecuaciones', 30: 'Ecuaciones' }, com6: { 28: 'Textos expositivos', 30: 'El resumen' }, mat3: { 30: 'Partes de un todo' } }

const LECTURA = {
  texto: `Los chasquis eran los mensajeros del Tahuantinsuyo. Corrían por el Qhapaq Ñan, la gran red de caminos incas. Cada chasqui corría un tramo corto y le pasaba el mensaje al siguiente.
En el camino había pequeñas casas llamadas chasquiwasi. Ahí descansaban y esperaban al otro mensajero. Antes de llegar, el chasqui tocaba el pututo, una trompeta hecha con una concha marina.
Los chasquis llevaban noticias, encargos y quipus. Los quipus eran cuerdas de colores con nudos que servían para guardar cuentas. Así, el Inca sabía lo que pasaba en lugares muy lejanos.`,
  preguntas: [
    { enunciado: '¿Qué hacía el chasqui antes de llegar a la casa del camino?', opciones: ['Tocaba el pututo', 'Encendía una fogata', 'Gritaba su nombre'], correcta: 0, cita: 'Antes de llegar, el chasqui tocaba el pututo, una trompeta hecha con una concha marina.', pista: 'Era un instrumento que se escuchaba de lejos.', uso: 'practicar' },
    { enunciado: '¿Dónde descansaban los chasquis?', opciones: ['En un barco', 'En pequeñas casas del camino', 'En la plaza del Cusco'], correcta: 1, cita: 'En el camino había pequeñas casas llamadas chasquiwasi.', pista: '', uso: 'practicar' },
    { enunciado: '¿Para qué servían los quipus?', opciones: ['Para guardar cuentas', 'Para correr más rápido', 'Para adornar las casas'], correcta: 0, cita: 'Los quipus eran cuerdas de colores con nudos que servían para guardar cuentas.', pista: 'Mira la última parte de la lectura.', uso: 'evaluar' },
    { enunciado: '¿Por dónde corrían los chasquis?', opciones: ['Por el río Rímac', 'Por la orilla del mar', 'Por el Qhapaq Ñan'], correcta: 2, cita: 'Corrían por el Qhapaq Ñan, la gran red de caminos incas.', pista: '', uso: 'evaluar' },
    { enunciado: '¿Por qué el Inca sabía lo que pasaba lejos?', opciones: ['Porque viajaba todos los días', 'Porque los chasquis le llevaban noticias', 'Porque tenía un mapa'], correcta: 1, cita: 'Los chasquis llevaban noticias, encargos y quipus.', pista: 'Piensa en qué llevaban los mensajeros.', uso: 'evaluar' },
  ],
}

const iso = f => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
const dia = n => { const f = new Date(); f.setDate(f.getDate() + n); return iso(f) }
const lunes = (semanas, base = new Date()) => { const f = new Date(base); f.setDate(f.getDate() - (f.getDay() + 6) % 7 + semanas * 7); return iso(f) }

export async function sembrar({ db, registrar, guardarArchivo, leerTexto = async () => '' }) {
  const uno = async (sql, valores) => (await db.query(sql, valores)).rows[0], U = {}, C = {}, T = {}, anio = new Date().getFullYear()
  const pasado = new Date(); pasado.setFullYear(anio - 1)

  for (const [usuario, rol, nombre] of PERSONAS) U[usuario] = (await registrar(`${usuario}@demo.test`, CLAVE, { rol, nombre })).id
  await db.query("update public.perfiles set rol = 'director' where usuario = 'director'")
  await db.query("update public.perfiles set estado = 'activo' where usuario not in ('rnavarro', 'sramos')")
  for (const [padre, hijo] of [['padre', 'alumno'], ['padre', 'vrojas'], ['lcampos', 'acampos'], ['mpaz', 'bmedina']]) await db.query('insert into public.familiares values ($1, $2)', [U[padre], U[hijo]])

  await db.query('delete from public.calendario')
  for (const [a, base] of [[anio, new Date()], [anio - 1, pasado]]) for (let s = 1; s <= 36; s++) await db.query('insert into public.calendario values ($1, $2, $3)', [a, s, lunes(s - 30, base)])
  const seccion = async (a, nombre, alumnos) => {
    const { id } = await uno('insert into public.secciones (anio, nombre) values ($1, $2) returning id', [a, nombre])
    for (const x of alumnos) await db.query('insert into public.matriculas values ($1, $2, $3)', [U[x], id, a])
    return id
  }
  const s6 = await seccion(anio, '6.º A', SEXTO), s3 = await seccion(anio, '3.º B', TERCERO), s5 = await seccion(anio - 1, '5.º A', SEXTO)
  for (const [k, s, nombre, docente, periodo] of [
    ['mat6', s6, 'Matemática', 'docente', 'bimestre'], ['com6', s6, 'Comunicación', 'jparedes', 'trimestre'], ['cie6', s6, 'Ciencia y Tecnología', 'docente', 'mes'], ['ps6', s6, 'Personal Social', 'jparedes', 'bimestre'], ['ing6', s6, 'Inglés', 'evega', 'trimestre'], ['art6', s6, 'Arte y Cultura', 'evega', 'mes'],
    ['mat3', s3, 'Matemática', 'docente', 'bimestre'], ['com3', s3, 'Comunicación', 'jparedes', 'trimestre'], ['cie3', s3, 'Ciencia y Tecnología', 'docente', 'mes'], ['ing3', s3, 'Inglés', 'evega', 'trimestre'],
    ['mat5', s5, 'Matemática', 'docente', 'bimestre'], ['com5', s5, 'Comunicación', 'jparedes', 'bimestre'],
  ]) C[k] = (await uno('insert into public.cursos (seccion_id, nombre, docente_id, periodo) values ($1, $2, $3, $4) returning id', [s, nombre, U[docente], periodo])).id
  for (const semana of Object.values(HORARIO)) for (const [d, clases] of semana.entries()) for (const [b, curso] of clases.entries()) await db.query('insert into public.horarios (curso_id, dia, inicio, fin) values ($1, $2, $3, $4)', [C[curso], d + 1, ...BLOQUES[b]])
  for (const [curso, semanas] of Object.entries(TITULOS)) for (const [semana, titulo] of Object.entries(semanas)) await db.query('update public.sesiones set titulo = $3 where curso_id = $1 and semana = $2', [C[curso], semana, titulo])

  const material = async (curso, semana, tipo, titulo, texto, hace) => (await uno(`insert into public.materiales (sesion_id, tipo, titulo, texto, creado_en)
    select id, $3, $4, $5, now() + $6 * interval '1 day' from public.sesiones where curso_id = $1 and semana = $2 returning id`, [C[curso], semana, tipo, titulo, texto, hace])).id
  const archivo = async (id, nombre, tipo) => {
    const datos = readFileSync(new URL(`archivos/${nombre}`, import.meta.url)), ruta = `materiales/${id}/${nombre}`
    await guardarArchivo(ruta, datos, tipo)
    await db.query('insert into public.archivos (material_id, ruta, nombre, tamano, texto) values ($1, $2, $3, $4, $5)', [id, ruta, nombre, datos.length, await leerTexto(datos, nombre)])
  }
  const tarea = async (k, curso, semana, hace, vence, titulo, texto, { tema = null, entrega = 'archivo', conNota = true, datos = [] } = {}) => {
    T[k] = await material(curso, semana, 'tarea', titulo, texto, hace)
    await db.query('insert into public.tareas (material_id, vence, con_nota, entrega, tema, datos) values ($1, $2, $3, $4, $5, $6)', [T[k], dia(vence), conNota, entrega, tema, datos])
  }
  const entrego = async (k, quien, hace, texto = 'Aquí está mi trabajo.', { nota, comentario = '', mal = null } = {}) => {
    const { id } = await uno("insert into public.entregas (tarea_id, alumno_id, texto, etapas, entregado_en) values ($1, $2, $3, $4, now() + $5 * interval '1 day') returning id", [T[k], U[quien], texto, mal === null ? ['', '', '', ''] : ['hecho', 'hecho', 'saltado', 'hecho'], hace])
    if (mal !== null) for (let n = 1; n <= 5; n++) await db.query('insert into public.ejercicios values ($1, $2, $3, $4, $5, $6)', [id, n, `${n + 1}x + ${n} = ${(n + 1) * 3 + n}`, n > mal, n <= mal ? 2 : 1, n <= mal ? 'Ecuación mal resuelta' : ''])
    if (nota) await db.query('insert into public.calificaciones (material_id, alumno_id, nota, comentario) values ($1, $2, $3, $4)', [T[k], U[quien], nota, comentario])
  }
  const notas = async (k, quienes, lista, hace) => { for (const [i, nota] of lista.entries()) if (nota) await entrego(k, quienes[i], hace, undefined, { nota, comentario: nota === 'C' ? 'Repasa cómo dividir entre el número de abajo.' : '' }) }

  await material('mat6', 30, 'nota', null, 'Esta semana usamos la balanza para entender las ecuaciones. Trae tu cuaderno y colores.', -2)
  await archivo(await material('mat6', 30, 'archivo', null, null, -2), 'balanza.png', 'image/png')
  await tarea('halla', 'mat6', 30, -2, 2, 'Halla el valor de x', 'Resuelve en tu cuaderno y sube una foto:\n3x + 4 = 10\n5x + 2 = 17\n2x + 9 = 21', { tema: 'ecuacion', datos: ['3x+4=10', '5x+2=17', '2x+9=21'] })
  await archivo(T.halla, 'guia-ecuaciones.pdf', 'application/pdf')
  await entrego('halla', 'acampos', -1, 'Profesora, aquí están mis respuestas: x = 2, x = 3, x = 6.')
  await entrego('halla', 'cflores', 0, 'x = 2, x = 3 y x = 6.')
  await tarea('practica', 'mat6', 29, -9, -1, 'Practica ecuaciones', 'Resuelve los cinco ejercicios que te deja el agente.', { tema: 'ecuacion', entrega: 'ejercicios', conNota: false })
  for (const [quien, mal, hace] of [['acampos', 0, -7], ['cflores', 1, -5], ['dnavarro', 4, 0], ['fortiz', 0, -2], ['ireyes', 2, -1]]) await entrego('practica', quien, hace, '', { mal })
  await tarea('cantidad', 'mat6', 26, -30, -26, 'Problemas con fracciones de una cantidad', 'Calcula 2/3 de 18, 3/4 de 20 y 2/5 de 30.', { tema: 'cantidad', datos: ['2/3 de 18', '3/4 de 20', '2/5 de 30'] })
  await notas('cantidad', SEXTO, ['A', 'AD', 'B', 'A', 'C', 'A', '', 'AD'], -27)
  await tarea('suma', 'mat6', 22, -58, -54, 'Suma de fracciones', 'Resuelve 1/2 + 1/4 y 2/3 + 1/6.', { tema: 'suma', datos: ['1/2+1/4', '2/3+1/6'] })
  await notas('suma', SEXTO, ['B', 'A', 'B', 'AD', 'C', 'A', 'B', 'A'], -55)
  const participa = await material('mat6', 28, 'calificacion', 'Participación en clase', null, -13)
  for (const [i, nota] of ['A', 'AD', 'A', 'A', 'B', 'A', 'B', 'AD'].entries()) await db.query('insert into public.calificaciones (material_id, alumno_id, nota) values ($1, $2, $3)', [participa, U[SEXTO[i]], nota])

  await tarea('resumen', 'com6', 30, -2, 1, 'Resumen de la lectura', 'Lee la ficha y escribe un resumen de cinco líneas.')
  await archivo(T.resumen, 'ficha-de-lectura.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
  await entrego('resumen', 'fortiz', -1, 'La lectura cuenta cómo el río cambió la vida del pueblo.')
  await tarea('expositivo', 'com6', 28, -16, -12, 'Texto expositivo', 'Escribe un texto sobre un animal del Perú.')
  await notas('expositivo', SEXTO, ['A', 'A', 'B', 'AD', 'B', 'A', 'C', 'A'], -13)
  await tarea('registro', 'cie6', 29, -9, -5, 'Registro de lo que como', 'Completa la hoja con lo que comes en tres días.')
  await archivo(T.registro, 'registro-de-nutrientes.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  await entrego('registro', 'acampos', -6, 'Listo.', { nota: 'AD' }); await entrego('registro', 'cflores', -5, 'Listo.', { nota: 'A' }); await entrego('registro', 'fortiz', -2, 'Disculpe la demora.')
  await tarea('hobbies', 'ing6', 29, -9, -5, 'My hobbies', 'Write five sentences about your hobbies.')
  await notas('hobbies', SEXTO, ['A', 'A', 'B', 'A', '', 'AD', 'B', 'A'], -6)
  await tarea('pinta', 'mat3', 30, -2, 2, 'Pinta las fracciones', 'Pinta 2/4 de una tira de papel. Fíjate que las partes iguales tengan el mismo tamaño.', { tema: 'partes', datos: ['2/4'] })
  await entrego('pinta', 'zcaceres', -1, 'Ya lo hice.')
  await tarea('comparar', 'mat3', 30, -1, 3, '¿Cuál es mayor?', 'Compara 2/3 y 3/4.', { tema: 'comparar', entrega: 'ambos', datos: ['2/3', '3/4'] })
  await tarea('cuento', 'com3', 29, -9, -5, 'Mi cuento favorito', 'Cuenta en un párrafo tu cuento favorito.')
  await notas('cuento', TERCERO, ['A', 'B', 'AD', ''], -6)
  await tarea('viejo', 'mat5', 30, -365, -361, 'Repaso de fracciones', 'Compara 2/3 y 3/4.', { tema: 'comparar' })
  await notas('viejo', SEXTO, ['A', 'A', 'B', 'A', 'B', 'A', 'B', 'AD'], -362)

  /* Recursos aprobados y una tarea de lectura para un curso de letras. Se crean como lo haría el docente, con sus permisos. */
  const comoDocente = async (quien, sql, valores) => {
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [U[quien]])
    try { return (await db.query(sql, valores)).rows[0].id } finally { await db.query("select set_config('request.jwt.claim.sub', '', false)") }
  }
  const recurso = (quien, area, tipo, titulo, contenido, { tema = null, necesidad = '', competencia = '', fuente = '', preguntas = [], aprobar = true } = {}) =>
    comoDocente(quien, 'select public.guardar_recurso($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) as id', [area, tipo, titulo, contenido, aprobar, tema, necesidad, competencia, fuente, JSON.stringify(preguntas)])
  const chasquis = await recurso('jparedes', 'Personal Social', 'lectura', 'Los chasquis', LECTURA.texto, { competencia: 'Construye interpretaciones históricas', fuente: 'Texto preparado para la prueba', preguntas: LECTURA.preguntas })
  await recurso('docente', 'Matemática', 'explicacion', 'Por qué se resta en los dos lados', 'Una ecuación es como una balanza en equilibrio. Si quitas 4 de un lado, tienes que quitar 4 del otro para que siga pareja. Por eso, para sacar un número que suma, se resta en los dos lados.', { tema: 'ecuacion', necesidad: 'Repitió la operación en vez de usar la contraria', competencia: 'Resuelve problemas de regularidad, equivalencia y cambio' })
  await recurso('docente', 'Matemática', 'ejemplo', 'Hallar una sola x', 'Si 3x = 12, hay tres x que juntas valen 12. Reparte 12 en 3 grupos iguales: cada x vale 4.', { tema: 'ecuacion', necesidad: 'Despejó el número suelto, pero no dividió', competencia: 'Resuelve problemas de regularidad, equivalencia y cambio' })
  await recurso('docente', 'Matemática', 'practica', 'Reparte con objetos', 'Junta 12 tapitas. Sepáralas en 4 grupos iguales y toma 3 grupos. ¿Cuántas tomaste? Eso es 3/4 de 12.', { tema: 'cantidad', competencia: 'Resuelve problemas de cantidad' })
  T.lectura = await comoDocente('jparedes', `select public.guardar_tarea((select id from public.sesiones where curso_id = $1 and semana = 30), 'Los mensajeros del Inca', 'Lee la lectura con el agente y responde las preguntas.', $2, true, 'ejercicios', 'lectura', p_recurso => $3) as id`, [C.ps6, dia(3), chasquis])

  /* Los avisos que crearon solas las reglas de la base se cambian por unos pocos, más fáciles de leer. */
  await db.query('delete from public.avisos')
  const aviso = async (origen, de, para, titulo, texto, enlace, hace) => {
    const { id } = await uno("insert into public.avisos (origen, remitente_id, titulo, texto, enlace, creado_en) values ($1, $2, $3, $4, $5, now() + $6 * interval '1 day') returning id", [origen, de && U[de], titulo, texto, enlace, hace])
    for (const x of para) await db.query('insert into public.aviso_destinatarios (aviso_id, usuario_id) values ($1, $2)', [id, U[x]])
  }
  await aviso('sistema', 'docente', SEXTO, 'Nueva tarea: Halla el valor de x', 'Matemática.', `/tarea/${T.halla}`, -2)
  await aviso('persona', 'director', ['padre', 'lcampos', 'mpaz', 'docente', 'jparedes', 'evega'], 'Reunión de padres', 'Nos reunimos el viernes a las 6:00 p. m. en el patio.', null, -1)
  await aviso('agente', null, ['docente'], 'Diego necesita ayuda', 'Resolvió bien 1 de 5 ejercicios en «Practica ecuaciones».', `/tarea/${T.practica}`, 0)
  await aviso('sistema', null, ['director'], 'Raúl Navarro Tello pide acceso', 'Revisa la solicitud en Accesos.', '/accesos', 0)

  return { clave: CLAVE, tareas: T, cursos: C, lista: [['alumno', 'Alumno de 6.º A'], ['padre', 'Madre con dos hijos'], ['docente', 'Docente de Matemática y Ciencia'], ['director', 'Director'], ['rnavarro', 'Padre sin validar']] }
}
