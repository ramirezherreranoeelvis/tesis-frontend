import type { TemaMate } from '@/shared/tipos'
import type { Datos, Fraccion, Practica, Respuesta } from './tutorTipos'

/* Crea ejercicios y ejemplos con números al azar, y reconoce qué error cometió el alumno. */
const azar = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
const elegir = <T,>(l: T[]) => l[azar(0, l.length - 1)]
export const fr = (n: number | string, d: number | string) => `[[${n}/${d}]]`
export const mcd = (a: number, b: number): number => b ? mcd(b, a % b) : a
export const mcm = (a: number, b: number) => a * b / mcd(a, b)
export const datosDe = (d: Partial<Datos>): Datos => ({ items: [], total: 0, a: 0, b: 0, c: 0, x: 0, ...d })
const igual = (x: Fraccion, y: Fraccion) => x.n === y.n && x.d === y.d

const CASOS = [['Rosa', 'figuritas'], ['Mateo', 'canicas'], ['Lucía', 'mandarinas'], ['Diego', 'chapitas'], ['Killa', 'stickers'], ['Andrés', 'lápices']]
const PARES = [[2, 4], [3, 6], [2, 6], [2, 8], [4, 8]], PARES_EJEMPLO = [...PARES, [2, 3], [3, 4], [2, 5]]

/* Dos fracciones con distinto número abajo que juntas no pasan de un entero. */
function dosFracciones(pares: number[][]): Fraccion[] {
  const [p, q] = elegir(pares)
  for (;;) {
    const a = { n: azar(1, p - 1), d: p }, b = { n: azar(1, q - 1), d: q }
    if (a.n / p + b.n / q <= 1) return Math.random() < .5 ? [a, b] : [b, a]
  }
}
function crearPractica(tema: TemaMate): Practica {
  if (tema === 'suma') {
    const items = dosFracciones(PARES), [a, b] = items, d = mcm(a.d, b.d), suma = `${fr(a.n, a.d)} + ${fr(b.n, b.d)}`
    return { datos: datosDe({ items }), entrada: { tipo: 'fraccion' }, correcta: { n: a.n * d / a.d + b.n * d / b.d, d }, enunciado: `¿Cuánto es ${suma}?`, problema: '' }
  }
  if (tema === 'ecuacion') {
    const a = azar(2, 5), x = azar(2, 9), b = azar(1, 9), c = a * x + b
    return { datos: datosDe({ a, b, c, x }), entrada: { tipo: 'escribir', antes: 'x =', despues: '' }, correcta: x, enunciado: 'Halla el valor de x:', problema: `${a}x + ${b} = ${c}` }
  }
  if (tema === 'partes') {
    const d = azar(3, 8), n = azar(1, d - 1)
    return { datos: datosDe({ items: [{ n, d }] }), entrada: { tipo: 'pintar', partes: d }, correcta: n, enunciado: `Pinta ${fr(n, d)} de la tira.`, problema: '' }
  }
  if (tema === 'comparar') {
    const n = azar(1, 2), d = azar(3, 5), par = [{ n, d }, { n, d: d + azar(1, 4) }], items = Math.random() < .5 ? par : [par[1], par[0]]
    return { datos: datosDe({ items }), entrada: { tipo: 'elegir', opciones: [...items.map(i => fr(i.n, i.d)), 'Son iguales'] }, correcta: items[0].d < items[1].d ? 0 : 1, enunciado: '¿Cuál de estas fracciones es mayor?', problema: '' }
  }
  /* Siempre quedan dos grupos o más: así, tomar un solo grupo y dar lo que queda son números distintos. */
  const [quien, cosa] = elegir(CASOS), d = azar(4, 6), n = azar(2, d - 2), q = azar(2, 6), total = d * q
  return { datos: datosDe({ items: [{ n, d }], total }), entrada: { tipo: 'escribir', antes: '', despues: cosa }, correcta: n * q, enunciado: `${quien} tiene ${total} ${cosa} y regala ${fr(n, d)}. ¿Cuántas unidades regala?`, problema: '' }
}
function crearDatosEjemplo(tema: TemaMate): Datos {
  if (tema === 'suma') return datosDe({ items: dosFracciones(PARES_EJEMPLO) })
  if (tema === 'ecuacion') { const a = azar(2, 4), b = azar(1, 5), x = azar(2, 5); return datosDe({ a, b, x, c: a * x + b }) }
  if (tema === 'comparar') { const n = azar(1, 2), d = azar(3, 4); return datosDe({ items: [{ n, d }, { n, d: d + azar(2, 4) }] }) }
  const d = azar(3, 6), n = azar(2, d - 1)
  return datosDe({ items: [{ n, d }], total: tema === 'cantidad' ? d * azar(2, 4) : 0 })
}
/* Las formas en que el docente pudo escribir este mismo problema en su tarea. */
function firmas(tema: TemaMate, { items: [p, q], total, a, b, c }: Datos): string[] {
  if (tema === 'suma') return [`${p.n}/${p.d}+${q.n}/${q.d}`, `${q.n}/${q.d}+${p.n}/${p.d}`]
  if (tema === 'ecuacion') return [`${a}x+${b}=${c}`]
  return tema === 'cantidad' ? [`${p.n}/${p.d} de ${total}`] : []
}
/* Los números de la tarea real nunca salen ni en la práctica ni en los ejemplos. */
function sinLosDeLaTarea<T>(tema: TemaMate, reales: string[], crear: () => T, datos: (x: T) => Datos): T {
  let x = crear()
  for (let i = 0; i < 200 && firmas(tema, datos(x)).some(f => reales.includes(f)); i++) x = crear()
  return x
}
export const nuevaPractica = (tema: TemaMate, reales: string[]) => sinLosDeLaTarea(tema, reales, () => crearPractica(tema), p => p.datos)
/* El ejemplo tampoco repite los números del ejercicio: explica sin regalar la respuesta. */
export function nuevoEjemplo(tema: TemaMate, reales: string[], { datos }: Practica): Datos {
  const choca = (e: Datos) => tema === 'ecuacion' ? e.x === datos.x : e.items.some(i => datos.items.some(j => igual(i, j)))
  return sinLosDeLaTarea(tema, reales, () => { let e = crearDatosEjemplo(tema); while (choca(e)) e = crearDatosEjemplo(tema); return e }, e => e)
}

export const esCorrecta = ({ correcta: c }: Practica, r: Respuesta) =>
  typeof c === 'object' && typeof r === 'object' ? r.n * c.d === c.n * r.d : r === c

/* Cómo lee el ejercicio el docente en su resumen: «1/2» en vez de [[1/2]]. */
export function enTexto({ entrada, enunciado, problema }: Practica) {
  const texto = entrada.tipo === 'elegir' ? `¿Cuál es mayor: ${entrada.opciones.slice(0, 2).join(' o ')}?` : `${enunciado} ${problema}`.trim()
  return texto.replace(/\[\[(.*?)\]\]/g, '$1')
}

export function diagnosticar(tema: TemaMate, { datos, correcta }: Practica, r: Respuesta): { error: string; pista: string } {
  const [a, b] = datos.items, que = (error: string, pista: string) => ({ error, pista })
  if (typeof r === 'object') {
    if (r.n === a.n + b.n && r.d === a.d + b.d) return que('Sumó también los números de abajo', 'Los números de abajo no se suman: dicen de qué tamaño son las partes.')
    if (r.n === a.n + b.n) return que('Sumó sin igualar las partes', 'Las partes no miden lo mismo. Cambia las dos fracciones para que tengan el mismo número abajo.')
    return que('Suma de fracciones incorrecta', 'Primero consigue el mismo número abajo en las dos. Después suma los de arriba.')
  }
  if (tema === 'ecuacion') {
    if (r === datos.c - datos.b) return que('Despejó el número suelto, pero no dividió', `Vas bien, pero ese es el valor de ${datos.a}x. Falta hallar una sola x.`)
    if (r === datos.c + datos.b || r === (datos.c + datos.b) / datos.a) return que('Repitió la operación en vez de usar la contraria', 'Para quitar un número que suma, hay que restarlo en los dos lados.')
    return que('Ecuación mal resuelta', 'Haz lo mismo en los dos lados hasta que la x quede sola.')
  }
  if (tema === 'cantidad') {
    if (r === datos.total / a.d) return que('Repartió, pero tomó un solo grupo', 'Repartiste bien. Ahora mira el número de arriba: te dice cuántos grupos tomar.')
    if (r === datos.total - (correcta as number)) return que('Dio lo que queda, no lo que regala', 'Ese número es lo que le queda. La pregunta pide lo que regala.')
    if (r === datos.total * a.n) return que('Multiplicó sin repartir', 'Antes de multiplicar, reparte el total en grupos iguales. El número de abajo dice cuántos grupos.')
    return que('Cálculo distinto del esperado', 'Reparte el total según el número de abajo. Después toma los grupos que dice el número de arriba.')
  }
  if (tema === 'comparar') {
    if (r === 2) return que('Cree que valen lo mismo por tener el mismo número arriba', 'Imagina dos tiras iguales y piensa cuál quedaría más pintada.')
    return que('Cree que un denominador mayor hace mayor la fracción', 'Un número grande abajo significa más partes, y cada parte es más pequeña.')
  }
  if (r === a.d - a.n) return que('Contó las partes que sobran', 'Contaste las partes que quedan fuera. El número de arriba dice cuántas tomar.')
  return que('Conteo de partes incorrecto', 'Mira el número de arriba: dice cuántas partes tomar desde el inicio.')
}
