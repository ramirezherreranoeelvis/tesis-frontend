/* Servidor de prueba: la base de datos en memoria, con el SQL real del proyecto y datos inventados.
   Uso: bun run demo. Al cerrarlo se borra todo. No es Supabase: no lo uses para publicar. */
import { createHmac, randomBytes, randomUUID, scryptSync } from 'node:crypto'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { actuar, crearBase } from './base.mjs'
import { crearPostgrest, Rechazo } from './postgrest.mjs'
import { sembrar } from './semilla.mjs'

const PUERTO = 54321

const db = await crearBase(), como = (usuario, hacer) => actuar(db, usuario, hacer)
const rest = await crearPostgrest(db)

/* ---- Cuentas ---- */
const secreto = randomBytes(32), claves = new Map(), sesiones = new Map(), archivos = new Map()
const b64 = x => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url')
const firmar = cuerpo => { const t = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(cuerpo)}`; return `${t}.${createHmac('sha256', secreto).update(t).digest('base64url')}` }
function leerToken(token = '') {
  const [a, b, c] = token.split('.')
  if (!c || createHmac('sha256', secreto).update(`${a}.${b}`).digest('base64url') !== c) return null
  const d = JSON.parse(Buffer.from(b, 'base64url')); return d.exp > Date.now() / 1000 ? d : null
}
const cifrar = (clave, sal = randomBytes(16)) => ({ sal, hash: scryptSync(clave, sal, 32).toString('hex') })
const coincide = (clave, c) => c && scryptSync(clave, c.sal, 32).toString('hex') === c.hash
const persona = u => ({ id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, app_metadata: { provider: 'email' }, user_metadata: {}, identities: [{ id: u.id, provider: 'email' }], created_at: new Date().toISOString() })
const iniciar = u => {
  const refresco = randomUUID(), exp = Math.floor(Date.now() / 1000) + 3600
  sesiones.set(refresco, u)
  return { access_token: firmar({ sub: u.id, email: u.email, role: 'authenticated', aud: 'authenticated', exp }), token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: refresco, user: persona(u) }
}
const buscar = async email => (await db.query('select id, email from auth.users where email = $1', [email])).rows[0]
async function registrar(email, clave, datos) {
  if (await buscar(email)) throw new Rechazo(422, 'user_already_exists', 'User already registered')
  const u = await db.transaction(async tx => { await tx.exec('set local role supabase_auth_admin'); return (await tx.query('insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id, email', [email, datos])).rows[0] })
  claves.set(u.id, cifrar(clave))
  return u
}
async function cuentas(ruta, metodo, params, cuerpo, yo) {
  if (ruta === 'signup') return iniciar(await registrar(cuerpo.email, cuerpo.password, cuerpo.data ?? {}))
  if (ruta === 'token' && params.get('grant_type') === 'password') {
    const u = await buscar(cuerpo.email)
    if (!u || !coincide(cuerpo.password, claves.get(u.id))) throw new Rechazo(400, 'invalid_credentials', 'Invalid login credentials')
    return iniciar(u)
  }
  if (ruta === 'token') { const u = sesiones.get(cuerpo.refresh_token); if (!u) throw new Rechazo(400, 'refresh_token_not_found', 'Invalid Refresh Token'); sesiones.delete(cuerpo.refresh_token); return iniciar(u) }
  if (ruta === 'logout') return undefined
  if (ruta === 'user') {
    if (!yo) throw new Rechazo(401, 'bad_jwt', 'invalid JWT')
    const u = { id: yo.sub, email: yo.email }
    if (metodo === 'PUT' && cuerpo.password) { if (coincide(cuerpo.password, claves.get(u.id))) throw new Rechazo(422, 'same_password', 'New password should be different'); claves.set(u.id, cifrar(cuerpo.password)) }
    return persona(u)
  }
  throw new Rechazo(404, '', `No existe auth/${ruta}`)
}

/* ---- Archivos ---- */
const existe = (yo, nombre) => como(yo?.sub, async tx => (await tx.query("select 1 from storage.objects where bucket_id = 'archivos' and name = $1", [nombre])).rows.length > 0)
async function guardados(pedido, ruta, params, crudo, yo) {
  const [, accion, nombre] = /^object\/(?:(sign)\/)?archivos\/?(.*)$/.exec(decodeURIComponent(ruta)) ?? []
  if (pedido.method === 'GET' && accion) {
    const t = leerToken(params.get('token')), a = archivos.get(nombre)
    if (t?.archivo !== nombre || !a) throw new Rechazo(400, '', 'El enlace ya no sirve')
    return { crudo: a.datos, tipo: a.tipo, nombre: params.get('download') }
  }
  if (accion) { if (!await existe(yo, nombre)) throw new Rechazo(404, '', 'Object not found'); return { signedURL: `/object/sign/archivos/${encodeURI(nombre)}?token=${firmar({ archivo: nombre, exp: Date.now() / 1000 + JSON.parse(crudo).expiresIn })}` } }
  if (pedido.method === 'DELETE') {
    const { prefixes } = JSON.parse(crudo), { rows } = await como(yo?.sub, tx => tx.query("delete from storage.objects where bucket_id = 'archivos' and name = any($1) returning name", [prefixes]))
    rows.forEach(r => archivos.delete(r.name))
    return rows
  }
  const tipo = pedido.headers['content-type'] ?? '', parte = tipo.startsWith('multipart/') ? (await new Response(crudo, { headers: { 'content-type': tipo } }).formData()).get('') : new Blob([crudo], { type: tipo })
  const { rows: [cubo] } = await db.query("select file_size_limit::int as limite, allowed_mime_types as tipos from storage.buckets where id = 'archivos'")
  if (parte.size > cubo.limite) throw new Rechazo(413, '', 'The object exceeded the maximum allowed size')
  if (cubo.tipos && !cubo.tipos.some(t => t === parte.type || (t.endsWith('/*') && parte.type.startsWith(t.slice(0, -1))))) throw new Rechazo(415, '', `mime type ${parte.type} is not supported`)
  await como(yo?.sub, tx => tx.query("insert into storage.objects (bucket_id, name) values ('archivos', $1)", [nombre]))
  archivos.set(nombre, { datos: Buffer.from(await parte.arrayBuffer()), tipo: parte.type })
  return { Id: randomUUID(), Key: `archivos/${nombre}` }
}

/* ---- Respuestas ---- */
async function guardarArchivo(ruta, datos, tipo) {
  await db.query("insert into storage.objects (bucket_id, name) values ('archivos', $1)", [ruta])
  archivos.set(ruta, { datos, tipo })
}
const ESTADO = { 23505: 409, 23503: 409, 42501: 403 }
const servidor = createServer(async (pedido, respuesta) => {
  const cabeceras = { 'access-control-allow-origin': '*', 'access-control-allow-headers': pedido.headers['access-control-request-headers'] ?? '*', 'access-control-allow-methods': 'GET,HEAD,POST,PUT,PATCH,DELETE', 'access-control-expose-headers': 'content-range,x-supabase-api-version' }
  const enviar = (status, cuerpo, mas = {}) => { respuesta.writeHead(status, { ...cabeceras, 'content-type': 'application/json', ...mas }); respuesta.end(cuerpo === undefined || pedido.method === 'HEAD' ? undefined : Buffer.isBuffer(cuerpo) ? cuerpo : JSON.stringify(cuerpo)) }
  if (pedido.method === 'OPTIONS') return enviar(204)
  try {
    const partes = []; for await (const p of pedido) partes.push(p)
    const crudo = Buffer.concat(partes), url = new URL(pedido.url, 'http://localhost'), [, parte, , ruta] = /^\/(auth|rest|storage)\/(v1)\/(.*)$/.exec(url.pathname) ?? []
    const yo = leerToken((pedido.headers.authorization ?? '').replace('Bearer ', '')), prefer = pedido.headers.prefer ?? ''
    if (parte === 'auth') { const r = await cuentas(ruta, pedido.method, url.searchParams, crudo.length ? JSON.parse(crudo) : {}, yo); return enviar(r === undefined ? 204 : 200, r) }
    if (parte === 'storage') { const r = await guardados(pedido, ruta, url.searchParams, crudo, yo); return r.crudo ? enviar(200, r.crudo, { 'content-type': r.tipo, ...(r.nombre ? { 'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(r.nombre)}` } : {}) }) : enviar(200, r) }
    if (parte !== 'rest') return enviar(404, { message: 'No existe' })
    if (ruta.startsWith('rpc/')) { const r = await como(yo?.sub, tx => rest.llamar(tx, ruta.slice(4), crudo.length ? JSON.parse(crudo) : {})); return enviar(r === undefined ? 204 : 200, r) }
    const lee = pedido.method === 'GET' || pedido.method === 'HEAD'
    const { filas, total } = await como(yo?.sub, tx => lee ? rest.leer(tx, ruta, url.searchParams, pedido.method === 'HEAD') : rest.escribir(tx, pedido.method, ruta, url.searchParams, crudo.length ? JSON.parse(crudo) : {}, prefer))
    if (total !== undefined) return enviar(200, undefined, { 'content-range': `*/${total}` })
    if ((pedido.headers.accept ?? '').includes('pgrst.object')) return filas.length === 1 ? enviar(200, filas[0]) : enviar(406, { code: 'PGRST116', message: `The result contains ${filas.length} rows` })
    return lee || prefer.includes('representation') ? enviar(200, filas) : enviar(pedido.method === 'POST' ? 201 : 204)
  } catch (e) {
    const { status = ESTADO[e.code] ?? 400, code = '', message } = e
    if (!(e instanceof Rechazo) && !/^[0-9A-Z]{5}$/.test(code)) console.error('Falla del servidor de prueba:', e)
    enviar(status, { code, error_code: code, message, msg: message, error: message, statusCode: String(status) }, code ? { 'x-supabase-api-version': '2024-01-01' } : {})
  }
})

const accesos = await sembrar({ db, registrar, guardarArchivo })
servidor.listen(PUERTO, 'localhost', async () => {
  console.log(`\nBase de prueba lista. Contraseña de todas las cuentas: ${accesos.clave}\n${accesos.lista.map(([u, quien]) => `  ${u.padEnd(12)} ${quien}`).join('\n')}\n`)
  if (process.argv.includes('--solo-base')) return
  const { createServer: crearWeb } = await import('vite')
  const web = await crearWeb({ root: fileURLToPath(new URL('..', import.meta.url)), mode: 'demo' })
  await web.listen(); web.printUrls()
})
