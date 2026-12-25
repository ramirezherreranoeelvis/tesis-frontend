/* Imita la parte de la API de Supabase (PostgREST) que usa la web, sobre la base real en memoria.
   Sirve para probar sin internet: los permisos y las reglas son los del SQL de verdad. */
const MAXIMO = 1000
const q = n => `"${n.replace(/"/g, '""')}"`

export class Rechazo extends Error {
  constructor(status, code, message) { super(message); Object.assign(this, { status, code }) }
}
/* Separa por comas sin romper los paréntesis: «id, cursos(id, nombre)». */
function partir(texto) {
  const partes = []; let nivel = 0, actual = ''
  for (const c of texto) { if (c === '(') nivel++; if (c === ')') nivel--; if (c === ',' && !nivel) { partes.push(actual); actual = '' } else actual += c }
  return [...partes, actual].map(x => x.trim()).filter(Boolean)
}
const leerSelect = texto => partir(texto).map(p => {
  const m = /^(?:(\w+):)?(\w+)((?:!\w+)*)\((.*)\)$/s.exec(p)
  if (!m) { const [a, b] = p.split(':'); return b ? { columna: b, alias: a } : { columna: p } }
  const marcas = m[3].split('!').filter(Boolean)
  return { alias: m[1] ?? m[2], tabla: m[2], interno: marcas.includes('inner'), pista: marcas.find(x => x !== 'inner'), dentro: leerSelect(m[4]) }
})

export async function crearPostgrest(db) {
  const { rows: fks } = await db.query(`select c.conname as nombre, a.relname as de, b.relname as a,
    (select array_agg(x.attname::text order by k.i) from unnest(c.conkey) with ordinality k(n, i) join pg_attribute x on x.attrelid = c.conrelid and x.attnum = k.n) as cols,
    (select array_agg(x.attname::text order by k.i) from unnest(c.confkey) with ordinality k(n, i) join pg_attribute x on x.attrelid = c.confrelid and x.attnum = k.n) as refs,
    exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indisunique and i.indpred is null and i.indkey::int2[] <@ c.conkey) as unico
    from pg_constraint c join pg_class a on a.oid = c.conrelid join pg_class b on b.oid = c.confrelid where c.contype = 'f' and c.connamespace = 'public'::regnamespace`)
  const { rows: claves } = await db.query(`select r.relname as tabla, array_agg(x.attname::text) as cols from pg_constraint c join pg_class r on r.oid = c.conrelid
    join pg_attribute x on x.attrelid = c.conrelid and x.attnum = any(c.conkey) where c.contype = 'p' and c.connamespace = 'public'::regnamespace group by 1`)
  const pk = Object.fromEntries(claves.map(c => [c.tabla, c.cols]))

  /* Igual que PostgREST: si dos tablas se unen por más de un camino, hay que decir cuál. */
  function relacion(de, { tabla, pista }) {
    const caminos = [...fks.filter(f => f.de === de && f.a === tabla).map(f => ({ nombre: f.nombre, uno: true, mias: f.cols, suyas: f.refs })),
      ...fks.filter(f => f.a === de && f.de === tabla).map(f => ({ nombre: f.nombre, uno: f.unico, mias: f.refs, suyas: f.cols }))]
    const puentes = fks.filter(f => f.a === de && f.de !== tabla && f.de !== de).flatMap(f => fks.filter(g => g.de === f.de && g.a === tabla && g !== f && [...f.cols, ...g.cols].every(c => pk[f.de]?.includes(c))).map(g => ({ nombre: g.de, puente: true })))
    const quedan = [...caminos, ...puentes].filter(c => !pista || c.nombre === pista)
    if (!quedan.length) throw new Rechazo(400, 'PGRST200', `No hay relación entre ${de} y ${tabla}`)
    if (quedan.length > 1) throw new Rechazo(300, 'PGRST201', `Hay varias relaciones entre ${de} y ${tabla}: ${quedan.map(c => c.nombre).join(', ')}`)
    if (quedan[0].puente) throw new Error(`El servidor de prueba no une ${de} y ${tabla} por ${quedan[0].nombre}`)
    return quedan[0]
  }
  let n = 0
  function columnas(tabla, alias, items, filtros, valores) {
    return items.map(i => {
      if (i.columna === '*') return `${alias}.*`
      if (i.columna) return `${alias}.${q(i.columna)}${i.alias ? ` as ${q(i.alias)}` : ''}`
      const r = relacion(tabla, i), b = `t${++n}`, une = r.mias.map((c, k) => `${b}.${q(r.suyas[k])} = ${alias}.${q(c)}`).join(' and ')
      const consulta = `select ${columnas(i.tabla, b, i.dentro, filtros, valores)} from public.${q(i.tabla)} ${b} where ${[une, ...condiciones(b, filtros[i.alias] ?? [], valores)].join(' and ')}`
      return r.uno ? `(select row_to_json(x) from (${consulta}) x) as ${q(i.alias)}` : `(select coalesce(json_agg(x), '[]') from (${consulta}) x) as ${q(i.alias)}`
    }).join(', ')
  }
  const OPS = { eq: '=', neq: '<>', lt: '<', lte: '<=', gt: '>', gte: '>=' }
  function condiciones(alias, filtros, valores) {
    return filtros.map(([col, texto]) => {
      const no = texto.startsWith('not.'), t = no ? texto.slice(4) : texto, op = t.slice(0, t.indexOf('.')), v = t.slice(t.indexOf('.') + 1), c = `${alias}.${q(col)}`
      let sql
      if (op === 'is' && /^(null|true|false)$/.test(v)) sql = `${c} is ${v}`
      else if (op === 'in') sql = `${c}::text in (${v.slice(1, -1).split(',').filter(Boolean).map(x => `$${valores.push(x.replace(/^"|"$/g, ''))}::text`).join(', ') || 'null'})`
      else if (OPS[op]) sql = `${c} ${OPS[op]} $${valores.push(v)}`
      else throw new Error(`El servidor de prueba no conoce el filtro ${texto}`)
      return no ? `not (${sql})` : sql
    })
  }
  const NO_SON_FILTROS = ['select', 'order', 'limit', 'offset', 'on_conflict', 'columns']
  function separarFiltros(params) {
    const propios = [], ajenos = {}
    for (const [k, v] of params) {
      if (NO_SON_FILTROS.includes(k)) continue
      const [a, b] = k.split('.')
      if (b) (ajenos[a] ??= []).push([b, v]); else propios.push([k, v])
    }
    return { propios, ajenos }
  }

  async function leer(tx, tabla, params, contar) {
    const valores = [], items = leerSelect(params.get('select') ?? '*'), { propios, ajenos } = separarFiltros(params)
    const cond = condiciones('t', propios, valores)
    const internos = items.filter(i => i.interno).map(i => { const r = relacion(tabla, i), b = `t${++n}`; return `exists (select 1 from public.${q(i.tabla)} ${b} where ${[...r.mias.map((c, k) => `${b}.${q(r.suyas[k])} = t.${q(c)}`), ...condiciones(b, ajenos[i.alias] ?? [], valores)].join(' and ')})` })
    const donde = [...cond, ...internos].length ? ` where ${[...cond, ...internos].join(' and ')}` : ''
    if (contar) return { total: (await tx.query(`select count(*)::int as n from public.${q(tabla)} t${donde}`, valores)).rows[0].n, filas: [] }
    const orden = (params.get('order') ?? '').split(',').filter(Boolean).map(o => { const [c, ...m] = o.split('.'); return `t.${q(c)} ${m.includes('desc') ? 'desc' : 'asc'}` })
    const limite = Math.min(MAXIMO, Number(params.get('limit') ?? MAXIMO)), cols = columnas(tabla, 't', items, ajenos, valores)
    const { rows: [{ filas }] } = await tx.query(`select coalesce(json_agg(x), '[]') as filas from (select ${cols} from public.${q(tabla)} t${donde}${orden.length ? ` order by ${orden.join(', ')}` : ''} limit ${limite} offset ${Number(params.get('offset') ?? 0)}) x`, valores)
    return { filas }
  }
  async function escribir(tx, metodo, tabla, params, cuerpo, prefer) {
    const valores = [], { propios } = separarFiltros(params), t = `public.${q(tabla)}`
    let sql
    if (metodo === 'POST') {
      const filas = [cuerpo].flat(), cols = [...new Set(filas.flatMap(Object.keys))].map(q).join(', ')
      valores.push(JSON.stringify(filas))
      sql = `insert into ${t} (${cols}) select ${cols} from json_populate_recordset(null::${t}, $1::json)`
      if (prefer.includes('merge-duplicates')) { const llave = (params.get('on_conflict') ?? '').split(','); sql += ` on conflict (${llave.map(q).join(', ')}) do update set ${Object.keys(filas[0]).map(c => `${q(c)} = excluded.${q(c)}`).join(', ')}` }
    } else {
      if (!propios.length) throw new Rechazo(400, '21000', `${metodo} necesita un filtro`)
      if (metodo === 'PATCH') { valores.push(JSON.stringify(cuerpo)); sql = `update ${t} t set ${Object.keys(cuerpo).map(c => `${q(c)} = (select ${q(c)} from json_populate_record(null::${t}, $1::json))`).join(', ')}` } else sql = `delete from ${t} t`
      sql += ` where ${condiciones('t', propios, valores).join(' and ')}`
    }
    if (!prefer.includes('return=representation')) { await tx.query(sql, valores); return { filas: [] } }
    const { rows } = await tx.query(`${sql} returning ${(params.get('select') ?? '*').split(',').map(c => c === '*' ? c : q(c.trim())).join(', ')}`, valores)
    return { filas: rows }
  }
  async function llamar(tx, funcion, cuerpo) {
    const { rows } = await tx.query(`select proargnames as nombres, array(select format_type(x, null) from unnest(proargtypes) with ordinality u(x, i) order by i) as tipos, pronargs - pronargdefaults as minimo, format_type(prorettype, null) as devuelve
      from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace`, [funcion])
    const f = rows[0], llaves = Object.keys(cuerpo), nombres = f?.nombres ?? []
    if (!f || llaves.some(k => !nombres.includes(k)) || nombres.slice(0, f.minimo).some(k => !llaves.includes(k))) throw new Rechazo(404, 'PGRST202', `No existe la función ${funcion}(${llaves.join(', ')})`)
    const args = llaves.map(k => `${q(k)} => x.${q(k)}`).join(', ')
    const { rows: [r] } = await tx.query(llaves.length ? `select to_json(public.${q(funcion)}(${args})) as r from json_to_record($1::json) as x(${llaves.map(k => `${q(k)} ${f.tipos[nombres.indexOf(k)]}`).join(', ')})`.replace(f.devuelve === 'void' ? 'to_json(' : '\0', f.devuelve === 'void' ? '(' : '') : `select ${f.devuelve === 'void' ? '' : 'to_json'}(public.${q(funcion)}()) as r`, llaves.length ? [JSON.stringify(cuerpo)] : [])
    return f.devuelve === 'void' ? undefined : r.r
  }
  return { leer, escribir, llamar }
}
