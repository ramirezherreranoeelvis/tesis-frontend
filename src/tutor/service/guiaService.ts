import type { TemaMate } from '@/shared/tipos'
import { datosDe, fr, mcd, mcm } from './ejerciciosService'
import { crearFormula } from './explicacionService'
import type { Celda, Cuenta, Datos, Fila, Fraccion, Guia, Parte, Pieza } from './tutorTipos'

/* La guía paso a paso: la pizarra con todas las cuentas, y de qué depende cada una. */
const P = (id: string, valor: number, texto: string, de: string[] = [], dibujo: Pieza['dibujo'] = null): Pieza => ({ id, valor, texto, de, dibujo })
const F = (arriba: Pieza, abajo: Pieza) => ({ arriba, abajo })
const celda = (id: string, ...partes: Parte[]): Celda => ({ id, partes })
const fila = (id: string, celdas: (string | Celda)[], ancha = false): Fila => ({ id, celdas, ancha })
const cuenta = (foco: string, dep: string[], texto: string, mas: Partial<Cuenta> = {}): Cuenta => ({ foco, dep, texto, lugar: '', ...mas })
const barra = (...items: Fraccion[]): Pieza['dibujo'] => ({ vista: 'barra', datos: datosDe({ items }) })
type Pizarra = { filas: Fila[]; cuentas: Cuenta[] }

function deCantidad({ items: [a], total }: Datos): Pizarra {
  const q = total / a.d, r = q * a.n, grupos = (n: number): Pieza['dibujo'] => ({ vista: 'grupos', datos: datosDe({ items: [{ n, d: a.d }], total }) })
  return {
    filas: [
      fila('f1', [celda('c1', F(P('n', a.n, 'Viene del problema. Es el numerador: dice cuántos grupos tomo.'), P('d', a.d, 'Viene del problema. Es el denominador: dice en cuántos grupos iguales reparto.')), 'de', P('t', total, 'Viene del problema. Es todo lo que hay para repartir.'))]),
      fila('f2', [celda('c2', P('t2', total, 'Es el total del problema.', ['t']), '÷', P('d2', a.d, 'Es el número de abajo de la fracción.', ['d']), '=', P('q', q, `Reparto ${total} en ${a.d} grupos iguales. A cada grupo le tocan ${q}.`, ['t2', 'd2'], grupos(0)))]),
      fila('f3', [celda('c3', P('q2', q, 'Es lo que hay en cada grupo. Lo hallé en la división.', ['q']), '×', P('n2', a.n, 'Es el número de arriba de la fracción.', ['n']), '=', P('r', r, `Tomo ${a.n} grupos de ${q}: ${Array(a.n).fill(q).join(' + ')} = ${r}.`, ['q2', 'n2'], grupos(a.n)))]),
    ],
    cuentas: [cuenta('f1', [], `Quiero hallar ${fr(a.n, a.d)} de ${total}.`),
      cuenta('c2', ['f1'], `Como el número de abajo es ${a.d}, reparto ${total} en ${a.d} grupos iguales. En cada grupo hay ${q}.`, { regla: 'partes' }),
      cuenta('c3', ['c2'], `Como el número de arriba es ${a.n}, tomo ${a.n} de esos grupos. Me da ${r}.`, { recuerda: 'aplicada' })],
  }
}
function deSuma({ items: [a, b] }: Datos): Pizarra {
  const m = mcm(a.d, b.d), ka = m / a.d, kb = m / b.d, na = a.n * ka, nb = b.n * kb, s = na + nb, g = mcd(s, m)
  const tabla = (d: number) => Array.from({ length: m / d }, (_, i) => d * (i + 1)).join(', ')
  const cambio = (x: Fraccion, k: number) => k === 1 ? `${fr(x.n, x.d)} ya tiene ${m} abajo. No cambia.` : `Abajo multiplico por ${k}: ${x.d} × ${k} = ${m}. Para que valga lo mismo, arriba también: ${x.n} × ${k} = ${x.n * k}.`
  const convertir = (id: string, x: Fraccion, k: number, i: number) => celda(id,
    F(P(`v${i}`, x.n, 'Es el número de arriba de la fracción original.', [`n${i}`]), P(`w${i}`, x.d, 'Es el número de abajo de la fracción original.', [`d${i}`])), '=',
    F(P(`nn${i}`, x.n * k, k === 1 ? 'No cambia, porque esta fracción ya tenía las partes que necesito.' : `Abajo multiplico por ${k}, así que arriba también: ${x.n} × ${k} = ${x.n * k}. La fracción vale lo mismo.`, [`v${i}`, `w${i}`], barra(x, { n: x.n * k, d: m })), P(`mm${i}`, m, 'Es el número de partes iguales que elegí para las dos.', ['m'])))
  const filas = [
    fila('f1', [celda('c1', F(P('n1', a.n, 'Viene del problema: partes que se toman de la primera fracción.'), P('d1', a.d, 'Viene del problema: en cuántas partes está dividida la primera.')), '+', F(P('n2', b.n, 'Viene del problema: partes que se toman de la segunda fracción.'), P('d2', b.d, 'Viene del problema: en cuántas partes está dividida la segunda.')))]),
    fila('f2', [celda('c2', 'Partes iguales:', P('m', m, `Es el primer número que está en las dos tablas. Tabla del ${a.d}: ${tabla(a.d)}. Tabla del ${b.d}: ${tabla(b.d)}.`, ['d1', 'd2']))]),
    fila('f3', [convertir('A', a, ka, 1), convertir('B', b, kb, 2)]),
    fila('f4', [celda('c4', F(P('x1', na, 'Es la primera fracción, ya cambiada.', ['nn1']), P('y1', m, 'Partes iguales de la primera.', ['mm1'])), '+', F(P('x2', nb, 'Es la segunda fracción, ya cambiada.', ['nn2']), P('y2', m, 'Partes iguales de la segunda.', ['mm2'])), '=',
      F(P('s', s, `Junto las partes: ${na} + ${nb} = ${s}.`, ['x1', 'x2'], barra({ n: s, d: m })), P('ms', m, 'No se suma. El tamaño de las partes sigue siendo el mismo.', ['y1', 'y2'])))]),
  ]
  const cuentas = [cuenta('f1', [], `Quiero sumar ${fr(a.n, a.d)} y ${fr(b.n, b.d)}. Al ser distintos los números de abajo, las partes no miden lo mismo.`),
    cuenta('c2', ['f1'], `Busco el primer número que esté en la tabla del ${a.d} y en la del ${b.d}. Es ${m}, así que ese será mi número de abajo.`),
    cuenta('A', ['c2'], cambio(a, ka), { lugar: 'Primera fracción', regla: 'equivalente' }), cuenta('B', ['c2'], cambio(b, kb), { lugar: 'Segunda fracción' }),
    cuenta('c4', ['A', 'B'], `Como las partes ya son iguales, puedo usar la fórmula. Sumo solo los números de arriba: ${na} + ${nb} = ${s}.`, { recuerda: 'aplicada' })]
  if (g > 1) {
    filas.push(fila('f5', [celda('c5', F(P('s2', s, 'Es el resultado de la suma.', ['s']), P('m2', m, 'Es el resultado de la suma.', ['ms'])), '=', F(P('sf', s / g, `Divido entre ${g}: ${s} ÷ ${g} = ${s / g}.`, ['s2']), P('mf', m / g, `Divido entre el mismo número: ${m} ÷ ${g} = ${m / g}.`, ['m2'])))]))
    cuentas.push(cuenta('c5', ['c4'], `Puedo escribirla más simple: divido arriba y abajo entre ${g}. Vale lo mismo.`, { regla: 'equivalente' }))
  }
  return { filas, cuentas }
}
function deEcuacion(e: Datos): Pizarra {
  const { a: k, b: w, c, x } = e, v = c - w, izq = 'Lado izquierdo', der = 'Lado derecho'
  return {
    filas: [
      fila('f1', [celda('I1', P('k', k, `Viene del problema. ${k}x es lo mismo que ${k} × x: ${Array(k).fill('x').join(' + ')}.`), 'x', '+', P('w', w, 'Viene del problema. Es el número que acompaña a las x.')), '=', celda('D1', P('c', c, 'Viene del problema. Es lo que vale todo el otro lado.'))]),
      fila('f2', [celda('I2', P('k2', k, 'Es el mismo de arriba. Todavía no cambia.', ['k']), 'x', '+', P('w2', w, 'Es el número que quiero quitar.', ['w']), '−', P('w3', w, `Resto ${w} para que ${w} − ${w} sea 0 y la x quede más sola.`, ['w'])), '=', celda('D2', P('c2', c, 'Es el mismo de arriba.', ['c']), '−', P('w4', w, `Si resto ${w} en un lado, también lo resto en el otro. Así los dos siguen valiendo igual.`, ['w']))]),
      fila('f3', [celda('I3', P('k3', k, `${w} − ${w} = 0, así que solo queda ${k}x.`, ['k2', 'w2', 'w3']), 'x'), '=', celda('D3', P('v', v, `${c} − ${w} = ${v}.`, ['c2', 'w4']))]),
      fila('f4', [celda('I4', P('k4', k, 'Son las x que quedaron.', ['k3']), 'x', '÷', P('k5', k, `Divido entre ${k} para quedarme con una sola x.`, ['k3'])), '=', celda('D4', P('v2', v, 'Es el resultado de la resta.', ['v']), '÷', P('k6', k, 'Divido entre lo mismo en los dos lados para que sigan iguales.', ['k3']))]),
      fila('f5', [celda('I5', 'x'), '=', celda('D5', P('x', x, `${v} ÷ ${k} = ${x}, porque ${k} × ${x} = ${v}.`, ['v2', 'k6'], { vista: 'balanza', datos: e }))]),
      fila('f6', [celda('c6', P('k7', k, 'Viene de la ecuación del inicio.', ['k']), '×', P('x2', x, 'Es el valor de x que encontré.', ['x']), '+', P('w5', w, 'Viene de la ecuación del inicio.', ['w']), '=', P('c3', c, `${k} × ${x} = ${v}, y ${v} + ${w} = ${c}. Es igual al número del inicio.`, ['k7', 'x2', 'w5']))]),
    ],
    cuentas: [cuenta('f1', [], `Quiero saber cuánto vale la x. El ${k} está pegado a la x: eso quiere decir que la multiplica.`, { misma: k, regla: 'pegado' }),
      cuenta('I2', ['f1'], `Resto ${w}, porque así se va el + ${w}.`, { lugar: izq, regla: 'balanza' }), cuenta('D2', ['f1'], `Al ser iguales los dos lados, aquí también resto ${w}.`, { lugar: der }),
      cuenta('I3', ['I2'], `Me queda solo ${k}x.`, { lugar: izq }), cuenta('D3', ['D2'], `${c} − ${w} = ${v}.`, { lugar: der }),
      cuenta('I4', ['I3'], `Divido entre ${k}, porque quiero una sola x.`, { lugar: izq, regla: 'balanza' }), cuenta('D4', ['D3'], `Aquí también divido entre ${k}, para que sigan iguales.`, { lugar: der }),
      cuenta('I5', ['I4'], 'La x ya está sola.', { lugar: izq }), cuenta('D5', ['D4'], `${v} ÷ ${k} = ${x}.`, { lugar: der, recuerda: 'despeje' }),
      cuenta('c6', ['I5', 'D5'], `Compruebo: reemplazo la x por ${x}. Me da ${c}, igual que al inicio.`, { recuerda: 'aplicada' })],
  }
}
const ARRIBA = 'Dice cuántas partes pintar.', ABAJO = 'Dice en cuántas partes iguales se divide la tira.'
function deComparar({ items: [a, b] }: Datos): Pizarra {
  return {
    filas: [
      fila('f1', [celda('c1', F(P('n1', a.n, ARRIBA), P('d1', a.d, ABAJO)), 'y', F(P('n2', b.n, ARRIBA), P('d2', b.d, ABAJO)))]),
      fila('f2', [celda('A2', P('p1', a.d, `La tira se parte en ${a.d}, por el número de abajo.`, ['d1']), { tira: { n: 0, d: a.d } }), celda('B2', P('p2', b.d, `La tira se parte en ${b.d}, por el número de abajo.`, ['d2']), { tira: { n: 0, d: b.d } })], true),
      fila('f3', [celda('A3', P('q1', a.n, `Se pintan ${a.n}, por el número de arriba.`, ['n1']), { tira: a }), celda('B3', P('q2', b.n, `Se pintan ${b.n}, por el número de arriba.`, ['n2']), { tira: b })], true),
      fila('f4', [celda('c4', F(P('g1', a.n, 'Es la fracción cuya tira quedó más pintada.', ['q1']), P('g2', a.d, `Con ${a.d} partes, cada una es más grande.`, ['p1'])), 'es mayor que', F(P('h1', b.n, 'Es la fracción cuya tira quedó menos pintada.', ['q2']), P('h2', b.d, `Con ${b.d} partes, cada una es más pequeña.`, ['p2'])))]),
    ],
    cuentas: [cuenta('f1', [], 'Quiero saber cuál es mayor. Las dos tienen el mismo número arriba, así que me fijo en el de abajo.'),
      cuenta('A2', ['f1'], `Parto esta tira en ${a.d}, su número de abajo.`, { lugar: 'Primera tira', regla: 'tamano' }), cuenta('B2', ['f1'], `Parto esta tira en ${b.d}, su número de abajo.`, { lugar: 'Segunda tira' }),
      cuenta('A3', ['A2'], `Pinto ${a.n}, su número de arriba.`, { lugar: 'Primera tira' }), cuenta('B3', ['B2'], `Pinto ${b.n}, su número de arriba.`, { lugar: 'Segunda tira' }),
      cuenta('c4', ['A3', 'B3'], `La primera tira quedó más pintada, así que ${fr(a.n, a.d)} es mayor. Se cumple la fórmula.`, { recuerda: 'aplicada' })],
  }
}
function dePartes({ items: [a] }: Datos): Pizarra {
  return {
    filas: [fila('f1', [celda('c1', F(P('n', a.n, ARRIBA), P('d', a.d, ABAJO)))]), fila('f2', [celda('c2', P('p', a.d, 'Es el número de abajo de la fracción.', ['d']), { tira: { n: 0, d: a.d } })], true),
      fila('f3', [celda('c3', P('q', a.n, 'Es el número de arriba de la fracción.', ['n']), { tira: a })], true)],
    cuentas: [cuenta('f1', [], `Quiero mostrar ${fr(a.n, a.d)} en una tira.`), cuenta('c2', ['f1'], `Como el número de abajo es ${a.d}, parto la tira en ${a.d} partes iguales.`, { regla: 'partes' }), cuenta('c3', ['c2'], `Como el número de arriba es ${a.n}, pinto ${a.n} partes.`, { recuerda: 'aplicada' })],
  }
}
const PIZARRAS: Record<TemaMate, (e: Datos) => Pizarra> = { cantidad: deCantidad, suma: deSuma, ecuacion: deEcuacion, comparar: deComparar, partes: dePartes }

/* Las cuentas que ya tienen todo lo que necesitan salen juntas: así nace un paso que se puede hacer a la vez. */
export function planificar(cuentas: Cuenta[]): Cuenta[][] {
  const pasos: Cuenta[][] = [], hechas = new Set<string>()
  for (let faltan = cuentas; faltan.length;) {
    const listas = faltan.filter(c => c.dep.every(d => hechas.has(d)))
    if (!listas.length) throw new Error('La guía tiene dependencias circulares.')
    pasos.push(listas); listas.forEach(c => hechas.add(c.foco)); faltan = faltan.filter(c => !listas.includes(c))
  }
  return pasos
}
export function crearGuia(tema: TemaMate, e: Datos): Guia {
  const { filas, cuentas } = PIZARRAS[tema](e)
  return { filas, pasos: planificar(cuentas), formula: crearFormula(tema, e) }
}
export const piezasDe = (guia: Guia): Pieza[] => guia.filas.flatMap(f => f.celdas).flatMap(c => typeof c === 'string' ? [] : c.partes)
  .flatMap(p => typeof p === 'string' || 'tira' in p ? [] : 'arriba' in p ? [p.arriba, p.abajo] : [p])
