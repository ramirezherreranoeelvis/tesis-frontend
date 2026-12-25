import type { TemaMate } from '@/shared/tipos'
import { fr, mcm } from './ejerciciosService'
import type { ClaveRegla, Datos, FichaFormula, Formula, LineaDeFormula, ReglaGeneral, Vista } from './tutorTipos'

/* Todo lo que el agente sabe decir. Son textos aprobados: aquí no hay inteligencia artificial que invente. */
export const VISTAS: Record<TemaMate, Vista[]> = {
  partes: ['barra', 'circulo', 'recta'], comparar: ['barra', 'recta', 'circulo'], suma: ['barra', 'circulo', 'recta'], cantidad: ['grupos', 'barra', 'recta'], ecuacion: ['balanza', 'modelo'],
}
export const NOMBRE_VISTA: Record<Vista, string> = {
  barra: 'Con una tira', circulo: 'Con un círculo', recta: 'En la recta numérica', grupos: 'Repartiendo en grupos', balanza: 'Con una balanza', modelo: 'Con tiras del mismo largo',
}

export function explicar(tema: TemaMate, vista: Vista, e: Datos): string {
  if (tema === 'ecuacion') {
    const v = e.c - e.b
    return vista === 'balanza' ? `Los dos lados pesan lo mismo. Si quito ${e.b} de cada lado, me quedan ${e.a} cajas que pesan ${v}. Cada caja vale ${e.x}.`
      : `Las dos tiras miden ${e.c}. Sin el ${e.b}, las ${e.a} partes x miden ${v} en total. Cada una mide ${e.x}.`
  }
  const [a, b] = e.items
  if (tema === 'suma') return `Al ser distintos los números de abajo, las partes no miden lo mismo. Por eso primero cambio las dos a ${mcm(a.d, b.d)} partes iguales y después sumo.`
  if (tema === 'partes') return vista === 'recta' ? `De 0 a 1 hay ${a.d} saltos iguales. Doy ${a.n} y llego a ${fr(a.n, a.d)}.`
    : `El todo está partido en ${a.d} partes iguales. Tomo ${a.n}: eso es ${fr(a.n, a.d)}.`
  if (tema === 'comparar') return vista === 'recta' ? `Doy el mismo número de saltos, pero los de ${fr(a.n, a.d)} son más largos. Llega más lejos, así que es mayor.`
    : `Los dos enteros miden lo mismo. Al partir en ${b.d}, cada parte queda más pequeña que al partir en ${a.d}. Por eso ${fr(a.n, a.d)} es mayor que ${fr(b.n, b.d)}.`
  const q = e.total / a.d
  return `Para hallar ${fr(a.n, a.d)} de ${e.total}, reparto ${e.total} en ${a.d} grupos iguales: ${q} en cada uno. Tomo ${a.n} grupos y tengo ${a.n * q}.`
}

const ficha = (letra: string, numero?: string | number): FichaFormula => ({ letra, numero })
/* La fórmula del tema con los números del ejemplo debajo de cada letra. */
export function crearFormula(tema: TemaMate, e: Datos): Formula {
  const [a, b] = e.items
  const armar = (lineas: LineaDeFormula[], claves: [string, string][], porque: string, mas: Partial<Formula> = {}): Formula => ({ lineas, aplicada: lineas, despeje: [], claves, porque, ...mas })
  if (tema === 'suma') {
    const m = mcm(a.d, b.d), na = a.n * m / a.d, nb = b.n * m / b.d
    const suma = (x?: string, y?: string, z?: string) => [{ fichas: [ficha(fr('a', 'm'), x), ficha('+'), ficha(fr('b', 'm'), y), ficha('='), ficha(fr('a + b', 'm'), z)] }]
    return armar(suma(), [['a y b', 'los números de arriba'], ['m', 'el mismo número abajo']],
      'Se parece a mi caso, pero pide el mismo número abajo y yo todavía no lo tengo. Por eso primero cambio las fracciones y después sumo.', { aplicada: suma(fr(na, m), fr(nb, m), fr(`${na} + ${nb}`, m)) })
  }
  if (tema === 'ecuacion') {
    const forma = (x: string | number): LineaDeFormula => ({ fichas: [ficha('a', e.a), ficha('×'), ficha('x', x), ficha('+'), ficha('b', e.b), ficha('='), ficha('c', e.c)] })
    return armar([{ ...forma('x'), junto: [[`${e.a}x`, 3], ['+', 1], [e.b, 1], ['=', 1], [e.c, 1]] }], [['a', 'las veces que está x'], ['b', 'el número que acompaña'], ['c', 'el otro lado']],
      'Adapto mi problema a la fórmula: cada letra tiene su número.', {
        aplicada: [forma(e.x)], despeje: [{ fichas: [ficha('x', e.x), ficha('='), ficha('('), ficha('c', e.c), ficha('−'), ficha('b', e.b), ficha(')'), ficha('÷'), ficha('a', e.a)] }],
      })
  }
  if (tema === 'comparar') return armar([{ fichas: [ficha(fr('a', 'b'), fr(a.n, a.d)), ficha('es mayor que'), ficha(fr('a', 'c'), fr(b.n, b.d))] }],
    [['a', 'el mismo número arriba'], ['b', 'el menor abajo'], ['c', 'el mayor abajo']], 'Al partir en menos partes, cada parte queda más grande. Lo voy a comprobar con dos tiras del mismo tamaño.')
  if (tema === 'cantidad') return armar([{ fichas: [ficha(fr('a', 'b'), fr(a.n, a.d)), ficha('de'), ficha('T', e.total), ficha('='), ficha('T', e.total), ficha('÷'), ficha('b', a.d), ficha('×'), ficha('a', a.n)] }],
    [['T', 'el total'], ['b', 'los grupos iguales'], ['a', 'los grupos que tomo']], 'Se parece a mi caso, porque tengo un total y una fracción. Reemplazo cada letra por mi número: primero reparto y después tomo.')
  return armar([{ fichas: [ficha(fr('a', 'b'), fr(a.n, a.d)), ficha('='), ficha(fr('partes que tomo', 'partes iguales'), fr(`${a.n} que pinto`, `${a.d} iguales`))] }],
    [['a', 'las partes que pinto'], ['b', 'las partes en que corto']], 'Me sirve porque tengo un entero y una fracción. Primero miro abajo para partir y después miro arriba para pintar.')
}

/* Ideas que no dependen del tema. Se marcan con la etiqueta «Sirve siempre». */
export const REGLAS: Record<ClaveRegla, ReglaGeneral> = {
  pegado: { nombre: 'número pegado a una letra', regla: 'Un número pegado a una letra siempre la multiplica.', cuando: 'La uso en cualquier problema donde vea un número junto a una letra.', ejemplos: ['5x = 5 × x', '2a = 2 × a', '7n = 7 × n'], ojo: 'Con dos números juntos no pasa: 35 es treinta y cinco, no 3 × 5.' },
  balanza: { nombre: 'lo mismo en los dos lados', regla: 'Si hago lo mismo en los dos lados de un signo =, siguen siendo iguales.', cuando: 'La uso en cualquier igualdad, tenga x o no.', ejemplos: ['8 = 8', '8 − 3 = 8 − 3', '8 ÷ 2 = 8 ÷ 2'], ojo: 'Si lo hago en un solo lado, dejan de ser iguales.' },
  equivalente: { nombre: 'fracciones que valen lo mismo', regla: 'Si multiplico o divido arriba y abajo por el mismo número, la fracción vale lo mismo.', cuando: 'La uso con cualquier fracción y con cualquier número que no sea 0.', ejemplos: [`${fr(1, 2)} = ${fr(2, 4)}`, `${fr(2, 3)} = ${fr(4, 6)}`, `${fr(6, 8)} = ${fr(3, 4)}`], ojo: 'Con la suma no funciona: si sumo 1 arriba y abajo, la mitad deja de ser la mitad.' },
  partes: { nombre: 'qué dice cada número de la fracción', regla: 'El número de abajo dice en cuántas partes iguales reparto. El de arriba dice cuántas tomo.', cuando: 'La uso en cualquier fracción: de una tira, de una pizza o de una cantidad.', ejemplos: [`${fr(3, 4)}: reparto en 4 y tomo 3`, `${fr(2, 5)}: reparto en 5 y tomo 2`], ojo: 'Las partes tienen que ser iguales.' },
  tamano: { nombre: 'más partes, partes más pequeñas', regla: 'Si parto lo mismo en más partes, cada parte es más pequeña.', cuando: 'La uso siempre que compare partes de cosas del mismo tamaño.', ejemplos: [`${fr(1, 8)} es menor que ${fr(1, 4)}`, `${fr(1, 10)} es menor que ${fr(1, 3)}`], ojo: 'Si una cosa es más grande que la otra, no se pueden comparar así.' },
}
/* Respuestas ya aprobadas a las dudas más comunes. Lo que no está aquí va al docente. */
export const DEFINICIONES: [RegExp, string][] = [
  [/que (es|significa) (la |una )?(ecuacion|igualdad)/, 'Una ecuación es una igualdad en la que falta un número. Resolverla es hallar ese número.'],
  [/que (es|significa) (la )?(x|letra|incognita)\b/, 'La x está en el lugar del número que buscas. Sabes cuánto vale al resolver la ecuación.'],
  [/que (es|significa) una fraccion/, 'Una fracción dice cuántas partes iguales tomas de un todo, como 1/2 o 3/4.'],
  [/denominador|numero de abajo/, 'El denominador es el número de abajo. Dice en cuántas partes iguales se divide el todo.'],
  [/numerador|numero de arriba/, 'El numerador es el número de arriba. Dice cuántas partes tomamos.'],
  [/equivalente|iguales/, 'Dos fracciones son equivalentes si valen lo mismo aunque se escriban distinto, como 1/2 y 2/4.'],
]
