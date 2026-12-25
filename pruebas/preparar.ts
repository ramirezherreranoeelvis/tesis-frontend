/* Corre los managers de la web contra la base en memoria, sin abrir ningún servidor: lo que saldría a internet se atiende aquí mismo. */
import { actuar, crearBase } from './base.mjs'
import { crearPostgrest } from './postgrest.mjs'
import { sembrar } from './semilla.mjs'
import { textoParaElAgente } from '../src/shared/lib/documentos'

Object.assign(process.env, { VITE_SUPABASE_URL: 'http://base-de-prueba', VITE_SUPABASE_KEY: 'prueba', VITE_DOMINIO_USUARIOS: 'demo.test' })
const memoria = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } }
Object.assign(globalThis, { localStorage: memoria(), sessionStorage: memoria() })

export const db = await crearBase()
const registrar = async (email: string, _: string, datos: unknown) => (await db.query<{ id: string }>('insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id', [email, datos])).rows[0]
const accesos = await sembrar({ db, registrar, guardarArchivo: async (ruta: string) => { await db.query("insert into storage.objects (bucket_id, name) values ('archivos', $1)", [ruta]) }, leerTexto: (datos: Uint8Array<ArrayBuffer>, nombre: string) => textoParaElAgente(new File([datos], nombre)) })
export const C: Record<string, string> = accesos.cursos, T: Record<string, string> = accesos.tareas
export const U: Record<string, string> = Object.fromEntries((await db.query<{ usuario: string; id: string }>('select usuario, id from public.perfiles')).rows.map(p => [p.usuario, p.id]))

const rest = await crearPostgrest(db)
let quien: string | null = null, conRed = true
/* Cambia quién está usando la web, y si tiene internet. */
export const entrarComo = (usuario: string) => { quien = U[usuario] }
export const internet = (hay: boolean) => { conRed = hay }
const responder = (status: number, cuerpo?: unknown, cabeceras = {}) => new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), { status, headers: { 'content-type': 'application/json', ...cabeceras } })
globalThis.fetch = (async (entrada: string | URL | Request, opciones: RequestInit = {}) => {
  if (!conRed) throw new TypeError('fetch failed')
  const url = new URL(String(entrada instanceof Request ? entrada.url : entrada)), ruta = url.pathname.replace('/rest/v1/', ''), metodo = opciones.method ?? 'GET', cabeceras = new Headers(opciones.headers), cuerpo = opciones.body ? JSON.parse(String(opciones.body)) : {}
  try {
    if (ruta.startsWith('rpc/')) { const r = await actuar(db, quien, (tx: unknown) => rest.llamar(tx, ruta.slice(4), cuerpo)); return r === undefined ? responder(204) : responder(200, r) }
    const lee = metodo === 'GET' || metodo === 'HEAD', { filas, total } = await actuar(db, quien, (tx: unknown) => lee ? rest.leer(tx, ruta, url.searchParams, metodo === 'HEAD') : rest.escribir(tx, metodo, ruta, url.searchParams, cuerpo, cabeceras.get('prefer') ?? ''))
    if (total !== undefined) return responder(200, undefined, { 'content-range': `*/${total}` })
    if ((cabeceras.get('accept') ?? '').includes('pgrst.object')) return filas.length === 1 ? responder(200, filas[0]) : responder(406, { code: 'PGRST116', message: `The result contains ${filas.length} rows` })
    return lee || (cabeceras.get('prefer') ?? '').includes('representation') ? responder(200, filas) : responder(204)
  } catch (e) { const { status = 400, code = '', message } = e as { status?: number; code?: string; message: string }; return responder(status, { code, message }) }
}) as typeof fetch

export const perfil = (usuario: string, rol: 'alumno' | 'docente' | 'padre' | 'director') => ({ id: U[usuario], nombre: usuario, usuario, rol, estado: 'activo' as const })
