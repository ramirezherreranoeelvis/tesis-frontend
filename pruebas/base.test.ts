/* Permisos y reglas de la base, con el SQL real y personas inventadas. */
import { beforeAll, describe, expect, test } from 'bun:test'
import { randomUUID } from 'node:crypto'
import { actuar, crearBase } from './base.mjs'
import { sembrar } from './semilla.mjs'

const TEXTO = 'El Tahuantinsuyo tuvo su capital en el Cusco. Pachacútec fue el noveno inca. Los chasquis llevaban mensajes por el Qhapaq Ñan.'
const pregunta = (uso: string, mas = {}) => ({ enunciado: '¿Cuál fue la capital?', opciones: ['Cusco', 'Lima'], correcta: 0, cita: 'El Tahuantinsuyo tuvo su capital en el Cusco.', pista: 'Mira el inicio.', uso, ...mas })
const BUENAS = [pregunta('practicar'), pregunta('evaluar'), pregunta('evaluar', { enunciado: '¿Quién llevaba mensajes?', opciones: ['Los chasquis', 'Los incas'], cita: 'Los chasquis llevaban mensajes por el Qhapaq Ñan.' })]

let db: Awaited<ReturnType<typeof crearBase>>, U: Record<string, string>, C: Record<string, string>, T: Record<string, string>
const como = <F>(quien: string | null, sql: string, valores: unknown[] = []) => actuar(db, quien && U[quien], async (tx: { query: (s: string, v: unknown[]) => Promise<{ rows: F[] }> }) => (await tx.query(sql, valores)).rows) as Promise<F[]>
const falla = async (p: Promise<unknown>) => p.then(() => 'no falló', (e: Error) => e.message)
const crear = (quien: string, preguntas: unknown[], aprobar = true, id: string | null = null, contenido = TEXTO) => como<{ id: string }>(quien, `select public.guardar_recurso('Personal Social', 'lectura', 'El Tahuantinsuyo', $1, $2, p_competencia => 'Construye interpretaciones históricas', p_fuente => 'Ficha del docente', p_preguntas => $3, p_id => $4) as id`, [contenido, aprobar, JSON.stringify(preguntas), id]).then(r => r[0].id)
const sesion = async (curso: string, semana = 30) => (await db.query<{ id: string }>('select id from public.sesiones where curso_id = $1 and semana = $2', [C[curso], semana])).rows[0].id
const enDias = (n: number) => new Date(Date.now() + n * 864e5 - 5 * 36e5).toISOString().slice(0, 10)

beforeAll(async () => {
  db = await crearBase()
  const registrar = async (email: string, _: string, datos: unknown) => (await db.query<{ id: string }>('insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id', [email, datos])).rows[0]
  const accesos = await sembrar({ db, registrar, guardarArchivo: async (ruta: string) => { await db.query("insert into storage.objects (bucket_id, name) values ('archivos', $1)", [ruta]) } })
  C = accesos.cursos; T = accesos.tareas
  U = Object.fromEntries((await db.query<{ usuario: string; id: string }>('select usuario, id from public.perfiles')).rows.map(p => [p.usuario, p.id]))
}, 60000)

describe('Recursos del docente', () => {
  let id = ''
  test('un alumno o un padre no puede crear recursos', async () => {
    for (const quien of ['alumno', 'padre', 'director']) expect(await falla(crear(quien, BUENAS))).toContain('Solo el docente')
    expect(await falla(como(null, `select public.guardar_recurso('a', 'lectura', 'b', 'c')`))).toContain('permission denied')
  })
  test('no se aprueba una lectura con una respuesta que no está en el texto', async () => {
    expect(await falla(crear('jparedes', [pregunta('practicar'), pregunta('evaluar', { cita: 'La capital fue Quito.' })]))).toContain('frase de la lectura')
    expect(await falla(crear('jparedes', [pregunta('practicar')]))).toContain('al menos una')
    expect(await falla(crear('jparedes', [pregunta('practicar'), pregunta('evaluar', { correcta: 5 })]))).toContain('correcta')
    expect(await falla(crear('jparedes', [pregunta('practicar'), pregunta('evaluar', { opciones: ['Cusco', 'cusco '] })]))).toContain('iguales')
  })
  test('el borrador solo lo ve su docente; al aprobarlo lo ven sus alumnos', async () => {
    id = await crear('jparedes', BUENAS, false)
    const veces = async (quien: string) => (await como(quien, 'select id from public.recursos where id = $1', [id])).length
    expect([await veces('jparedes'), await veces('docente'), await veces('alumno')]).toEqual([1, 0, 0])
    await crear('jparedes', BUENAS, true, id)
    expect([await veces('alumno'), await veces('padre'), await veces('docente'), await veces('rnavarro')]).toEqual([1, 1, 0, 0])
  })
  test('cada cambio aprobado crea una versión y la anterior no cambia', async () => {
    await crear('jparedes', BUENAS, true, id)
    expect((await db.query('select version from public.recursos where id = $1', [id])).rows).toEqual([{ version: 1 }])
    await crear('jparedes', BUENAS, true, id, `${TEXTO} Cayó en 1532.`)
    expect((await db.query('select version, contenido like $2 as nuevo from public.recurso_versiones where recurso_id = $1 order by 1', [id, '%1532%'])).rows).toEqual([{ version: 1, nuevo: false }, { version: 2, nuevo: true }])
    expect(await falla(crear('docente', BUENAS, true, id))).toContain('Solo el docente')
    expect(await falla(como('jparedes', "update public.recurso_versiones set titulo = 'x'"))).toContain('permission denied')
  })
  test('la tarea toma el número de preguntas de la lectura y no cambia de versión si ya hay respuestas', async () => {
    const [{ id: tarea }] = await como<{ id: string }>('jparedes', `select public.guardar_tarea($1, 'Lee y responde', 'Lee con calma.', $2, true, 'ejercicios', 'lectura', p_recurso => $3) as id`, [await sesion('ps6'), enDias(5), id])
    const datos = async () => (await db.query('select n_ejercicios, recurso_version from public.tareas where material_id = $1', [tarea])).rows[0]
    expect(await datos()).toEqual({ n_ejercicios: 2, recurso_version: 2 })
    expect((await como<{ contenido: string }>('alumno', 'select v.contenido from public.tareas t join public.recurso_versiones v on v.recurso_id = t.recurso_id and v.version = t.recurso_version where t.material_id = $1', [tarea]))[0].contenido).toContain('1532')
    const [{ listo }] = await como<{ listo: boolean }>('alumno', `select public.guardar_avance($1, '{hecho,hecho,hecho,hecho}', '[{"texto":"a","ok":true,"intentos":1},{"texto":"b","ok":true,"intentos":2,"error":"x"}]') as listo`, [tarea])
    expect(listo).toBe(true)
    await crear('jparedes', BUENAS, true, id, `${TEXTO} Otra versión más.`)
    await como('jparedes', `select public.guardar_tarea($1, 'Lee y responde', 'Lee con calma.', $2, true, 'ejercicios', 'lectura', p_id => $3, p_recurso => $4)`, [await sesion('ps6'), enDias(6), tarea, id])
    expect(await datos()).toEqual({ n_ejercicios: 2, recurso_version: 2 })
    expect(await falla(como('docente', `select public.guardar_tarea($1, 'x', 'y', $2, true, 'ejercicios', 'lectura', p_recurso => $3)`, [await sesion('cie6'), enDias(6), id]))).toContain('no está aprobada')
    expect(await falla(como('jparedes', `select public.guardar_tarea($1, 'x', 'y', $2, true, 'ejercicios', 'lectura')`, [await sesion('ps6'), enDias(6)]))).toContain('Elige la lectura')
  })
  test('al retirarlo ya no se recomienda, pero la tarea que lo usa sigue abierta', async () => {
    expect(await falla(como('alumno', 'select public.retirar_recurso($1)', [id]))).toContain('Solo el docente')
    await como('jparedes', 'select public.retirar_recurso($1)', [id])
    expect(await como('alumno', 'select id from public.recursos where id = $1', [id])).toHaveLength(0)
    expect(await como('alumno', 'select version from public.recurso_versiones where recurso_id = $1', [id])).toEqual([{ version: 2 }])
  })
})

describe('Dudas', () => {
  test('la duda llega al docente, él responde y el alumno recibe el aviso', async () => {
    await como('alumno', `select public.guardar_avance($1, '{"","","",""}', '[]', array['¿Por qué se resta?'])`, [T.halla])
    const [duda] = await como<{ id: string; texto: string }>('docente', 'select id, texto from public.dudas')
    expect(duda.texto).toBe('¿Por qué se resta?')
    expect(await como('jparedes', 'select id from public.dudas')).toHaveLength(0)
    expect(await como('acampos', 'select id from public.dudas')).toHaveLength(0)
    expect(await falla(como('alumno', "select public.responder_duda($1, 'yo mismo')", [duda.id]))).toContain('Solo el docente')
    await como('docente', "select public.responder_duda($1, 'Para dejar sola a la x.')", [duda.id])
    expect(await como('alumno', 'select respuesta from public.dudas')).toEqual([{ respuesta: 'Para dejar sola a la x.' }])
    expect(await como('alumno', "select titulo from public.avisos where titulo like 'Tu docente%'")).toHaveLength(1)
  })
})

describe('Alertas automáticas', () => {
  test('avisa lo que vence y lo atrasado una sola vez, y lo deja en la bitácora', async () => {
    const corre = async () => (await db.query<{ n: number }>('select privado.revisar_plazos() as n')).rows[0].n
    const primera = await corre()
    expect(primera).toBeGreaterThan(0)
    expect(await corre()).toBe(0)
    const repetidos = await db.query("select clave from public.avisos where clave is not null group by 1 having count(*) > 1")
    expect(repetidos.rows).toHaveLength(0)
    expect((await db.query<{ n: number }>("select count(*)::int as n from public.bitacora where regla like 'A_ ·%'")).rows[0].n).toBe(primera)
    const mal = await db.query(`select 1 from public.avisos a join public.aviso_destinatarios d on d.aviso_id = a.id join public.entregas e on e.alumno_id = d.usuario_id and a.enlace = '/tarea/' || e.tarea_id
      where a.clave ~ '^(vence|atraso)-' and e.entregado_en is not null`)
    expect(mal.rows).toHaveLength(0)
  })
  test('una tarea dispensada no genera alertas, y solo dispensa el docente del curso', async () => {
    const dispensar = (quien: string) => como(quien, 'insert into public.dispensas (tarea_id, alumno_id) values ($1, $2)', [T.halla, U.bmedina])
    expect(await falla(dispensar('bmedina'))).toContain('row-level security')
    expect(await falla(dispensar('jparedes'))).toContain('row-level security')
    await dispensar('docente')
    await db.query("update public.tareas set vence = (now() at time zone 'America/Lima')::date where material_id = $1", [T.halla])
    await db.query('select privado.revisar_plazos()')
    expect((await db.query("select 1 from public.avisos where clave like 'vence-' || $1 || '-' || $2 || '%'", [T.halla, U.bmedina])).rows).toHaveLength(0)
    expect((await db.query("select 1 from public.avisos where clave like 'vence-' || $1 || '-' || $2 || '%'", [T.halla, U.dnavarro])).rows).toHaveLength(1)
  })
  test('nadie puede lanzar la revisión desde la web', async () => expect(await falla(como('alumno', 'select privado.revisar_plazos()'))).toContain('permission denied'))
})

describe('Registro de uso', () => {
  test('suma solo los intervalos de hasta cinco minutos', async () => {
    const s = randomUUID()
    for (const [evento, minuto] of [['entrar', 0], ['pagina', 3], ['activo', 7], ['pagina', 30], ['activo', 32]] as const) await db.query("insert into public.uso_eventos (alumno_id, sesion, evento, creado_en) values ($1, $2, $3, now() - interval '2 hours' + $4 * interval '1 minute')", [U.alumno, s, evento, minuto])
    expect(await como('docente', 'select eventos, segundos from public.uso_sesiones where sesion = $1', [s])).toEqual([{ eventos: 5, segundos: 9 * 60 }])
    expect(await como('alumno', 'select 1 from public.uso_sesiones')).toHaveLength(0)
    expect(await como('padre', 'select 1 from public.uso_eventos')).toHaveLength(0)
  })
  test('solo guarda a los alumnos y nadie escribe directo en la tabla', async () => {
    const s = randomUUID()
    await como('docente', "select public.registrar_uso($1, 'entrar', 'inicio')", [s]); await como('alumno', "select public.registrar_uso($1, 'entrar', 'inicio')", [s])
    expect((await db.query('select alumno_id from public.uso_eventos where sesion = $1', [s])).rows).toEqual([{ alumno_id: U.alumno }])
    expect(await falla(como('alumno', "insert into public.uso_eventos (alumno_id, sesion, evento) values ($1, $2, 'activo')", [U.alumno, s]))).toContain('permission denied')
  })
})

describe('Rúbricas', () => {
  test('la rúbrica la llena solo el docente', async () => {
    await como('docente', "update public.materiales set criterios = '{Comprende,Representa,Calcula}' where id = $1", [T.cantidad])
    await como('docente', 'insert into public.calificaciones (material_id, alumno_id, criterios) values ($1, $2, $3) on conflict (material_id, alumno_id) do update set criterios = excluded.criterios', [T.cantidad, U.alumno, [1, 3]])
    expect(await como('alumno', 'select criterios from public.calificaciones where material_id = $1', [T.cantidad])).toEqual([{ criterios: [1, 3] }])
    expect(await falla(como('alumno', 'insert into public.calificaciones (material_id, alumno_id, criterios) values ($1, $2, $3)', [T.halla, U.alumno, [1]]))).toContain('row-level security')
    expect(await falla(como('docente', 'update public.calificaciones set criterios = $1 where material_id = $2', [[11], T.cantidad]))).toContain('check')
  })
})
test('una pregunta para escribir no lleva opciones, y su respuesta queda sin marcar como buena o mala', async () => {
  const abierta = { enunciado: '¿Qué opinas?', opciones: [], correcta: 0, cita: '', pista: '', uso: 'evaluar', abierta: true }
  const id = await crear('jparedes', [abierta])
  expect(await falla(crear('jparedes', [{ ...abierta, uso: 'practicar' }]))).toContain('solo puede ser de evaluar')
  const [{ id: tarea }] = await como<{ id: string }>('jparedes', `select public.guardar_tarea($1, 'Opina', 'Escribe.', $2, true, 'ejercicios', 'lectura', p_recurso => $3) as id`, [await sesion('ps6'), enDias(5), id])
  await como('alumno', `select public.guardar_avance($1, '{hecho,hecho,hecho,hecho}', '[{"texto":"¿Qué opinas?","ok":true,"respuesta":"Me gustó."}]')`, [tarea])
  expect(await como('jparedes', 'select j.correcto, j.respuesta from public.ejercicios j join public.entregas e on e.id = j.entrega_id where e.tarea_id = $1', [tarea])).toEqual([{ correcto: null, respuesta: 'Me gustó.' }])
  expect((await db.query("select 1 from public.avisos where clave like 'ayuda-%' and enlace = $1", ['/tarea/' + tarea])).rows).toHaveLength(0)
})
test('los documentos y preguntas se pueden ejecutar dos veces', async () => {
  await db.exec(await Bun.file(new URL('../../supabase/migrations/20261225010000_documentos_y_preguntas.sql', import.meta.url)).text())
})
test('la actualización no se puede ejecutar dos veces por error', async () => {
  const sql = await Bun.file(new URL('../../supabase/migrations/20261225000000_actualizacion.sql', import.meta.url)).text()
  expect(await falla(db.exec(sql))).toContain('ya se ejecutó')
  await db.exec('rollback')
})
